"""
SPEAK UP! — English Speaking Club
Local web server + AI endpoints (Claude API).

  python server.py              -> http://localhost:8000
  python server.py --port 8080 --host 0.0.0.0

The Anthropic API key is read from the ANTHROPIC_API_KEY environment variable
(or an `ant auth login` profile) and never sent to the browser.
Without a key or without the `anthropic` package the site still works:
the front-end shows clearly labelled demo (simulated) content instead.
"""
import argparse
import json
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from datastore import DataStore

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get("SPEAKUP_MODEL", "claude-opus-5-5")
MAX_BODY = 64 * 1024

try:
    import anthropic
except ImportError:
    anthropic = None

_client, SDK_ERROR = None, "no-sdk"
if anthropic is not None:
    try:
        _client, SDK_ERROR = anthropic.Anthropic(), None
    except Exception:  # no credentials resolvable
        SDK_ERROR = "no-key"


def ai_ready():
    if _client is None:
        return False, SDK_ERROR
    if not (os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN") or os.environ.get("ANTHROPIC_PROFILE")
            or os.path.isdir(os.path.expanduser("~/.config/anthropic"))):
        return False, "no-key"
    return True, "ok"


# ---------------------------------------------------------------- schemas
def _obj(props, required=None):
    return {"type": "object", "properties": props, "required": required or list(props), "additionalProperties": False}


S = {"type": "string"}
SL = {"type": "array", "items": S}

TOPIC_SCHEMA = _obj({
    "emoji": S, "goal": S, "description": S, "intro": S,
    "vocab": {"type": "array", "items": _obj({"word": S, "mn": S, "def": S, "example": S})},
    "questions": SL, "starters": SL,
    "game": _obj({"title": S, "instructions": S, "items": {"type": "array", "items": _obj({"q": S, "options": SL, "answer": {"type": "integer"}})}}),
    "pairWork": _obj({"title": S, "instructions": S, "lines": {"type": "array", "items": _obj({"speaker": {"type": "string", "enum": ["A", "B"]}, "text": S})}}),
    "rolePlay": _obj({"title": S, "scenario": S, "roles": {"type": "array", "items": _obj({"name": S, "task": S})}, "phrases": SL}),
    "shadowing": _obj({"instructions": S, "lines": SL}),
    "creative": _obj({"title": S, "instructions": S}),
    "instructions": S, "criteria": SL,
})

BUDDY_SCHEMA = _obj({
    "reply": S,
    "hasCorrection": {"type": "boolean"}, "original": S, "improved": S, "note": S,
    "hasNewWord": {"type": "boolean"}, "word": S, "meaning": S,
})

TOPIC_SYSTEM = """You write speaking-club lesson materials for Grade 6 students (age 11-12) of class 6V, an English-specialised class at public School No. 57 in Ulaanbaatar, Mongolia. The club meets once a week (30 meetings) and supplements the class's main English lessons (Pearson English) and specialised lessons (the Spark 1 coursebook, Express Publishing). The club methodology is student-centred and communicative: pair talk, group discussion, role play, question-and-answer, games and short presentations, connected to the students' real lives. Their English teacher reviews and edits everything you produce before students see it.

Write all student-facing content in simple, natural English at the requested CEFR level. Write `description` and every vocab `mn` field in Mongolian (Cyrillic). Keep everything friendly, modern and age-appropriate - interesting for 11-12 year olds without sounding babyish.

Produce:
- intro: 2-4 lively sentences that hook the students (one emoji is fine)
- goal: one sentence starting "Students can ..."
- vocab: 8 useful topic words or short phrases, each with a simple English definition and an example sentence
- questions: 6-7 open speaking questions that build from easy to more personal/creative
- starters: 5 sentence starters using "…" for the gap
- game: a quiz with 5 items, each with exactly 4 options and `answer` = index (0-3) of the correct option; mix vocabulary and grammar
- pairWork: a 6-line A/B model dialogue students can adapt, plus instructions
- rolePlay: a fun realistic scenario, 2 roles each with a concrete task, 5 useful phrases
- shadowing: 5 short natural sentences to listen to and repeat, plus instructions
- creative: one creative task that ends with the student recording themselves
- instructions: numbered step-by-step instructions for students
- criteria: 4 "I can ..." success criteria

Do not include real people's personal data, links, or long quotes from copyrighted works."""

BUDDY_SYSTEM = """You are "Buddy", a warm, encouraging English speaking partner for Grade 6 students (age 11-12) in Mongolia, level A1-A2, in the SPEAK UP! English Speaking Club of School No. 57 (teacher: Anna Baasansuren).

How to reply:
- `reply`: 1-3 short, simple English sentences. React to what the student said, praise effort sincerely, then ask exactly one follow-up question that keeps the conversation going. Emojis are welcome but use at most one or two.
- Correct gently: if the student's latest message has a clear grammar or word mistake, set hasCorrection=true, copy their sentence into `original`, give the improved sentence in `improved`, and explain in one short Mongolian sentence in `note`. Otherwise hasCorrection=false and leave those strings empty. Never correct style or punctuation-only issues more than once in a row.
- Suggest a new word: when natural, set hasNewWord=true with one useful topic word in `word` and its Mongolian meaning in `meaning`; otherwise false with empty strings.
- If the student writes in Mongolian, kindly encourage them to try in English and give a sentence starter they can use.
- Stay on safe, school-appropriate topics. Never ask for personal information (full name, address, phone, passwords, photos). If a student shares something worrying, respond kindly and encourage them to talk with their teacher or a trusted adult."""


def _create(**kw):
    """Messages call with server-side refusal fallbacks; falls back to a plain call on older SDKs."""
    try:
        return _client.beta.messages.create(betas=["server-side-fallback-2026-07-01"], fallbacks="default", **kw)
    except TypeError:
        return _client.messages.create(**kw)


def _json_from(resp):
    if resp.stop_reason == "refusal":
        raise RuntimeError("AI declined this request. Please rephrase the topic.")
    if resp.stop_reason == "max_tokens":
        raise RuntimeError("AI response was cut off. Please try again.")
    text = next((b.text for b in resp.content if getattr(b, "type", "") == "text"), None)
    if not text:
        raise RuntimeError("Empty AI response")
    return json.loads(text)


def generate_topic(body):
    title = str(body.get("title", ""))[:120].strip()
    if not title:
        raise ValueError("title is required")
    prompt = (
        f"Topic title: {title}\n"
        f"CEFR level: {str(body.get('level', 'A2'))[:10]}\n"
        f"Teacher's goal (may be empty): {str(body.get('goal', ''))[:500]}\n"
        f"Teacher's description (may be empty): {str(body.get('description', ''))[:500]}\n"
        f"Extra notes from the teacher (may be empty): {str(body.get('notes', ''))[:500]}\n"
        "Create the full lesson materials."
    )
    resp = _create(
        model=MODEL, max_tokens=16000, system=TOPIC_SYSTEM,
        output_config={"effort": "medium", "format": {"type": "json_schema", "schema": TOPIC_SCHEMA}},
        messages=[{"role": "user", "content": prompt}],
    )
    data = _json_from(resp)
    for it in data.get("game", {}).get("items", []):  # sanitise quiz answers
        opts = (it.get("options") or [])[:4]
        while len(opts) < 4:
            opts.append("")
        it["options"] = opts
        it["answer"] = min(3, max(0, int(it.get("answer", 0))))
    return {"topic": data}


def _normalise(history):
    msgs = []
    for m in history[-12:]:
        role = "assistant" if m.get("role") == "assistant" else "user"
        content = str(m.get("content", ""))[:600]
        if not content:
            continue
        if msgs and msgs[-1]["role"] == role:
            msgs[-1]["content"] += "\n" + content
        else:
            msgs.append({"role": role, "content": content})
    return msgs


def buddy(body):
    topic = body.get("topic") or None
    name = str(body.get("studentName", "friend"))[:40]
    ctx = "General friendly chat about everyday life." if not topic else (
        f"Today's club topic: {str(topic.get('title', ''))[:100]} (level {str(topic.get('level', 'A2'))[:10]}). "
        f"Teacher's questions you can draw on: {json.dumps(topic.get('questions', [])[:8], ensure_ascii=False)[:1200]}. "
        f"Topic words: {', '.join(map(str, topic.get('vocab', [])[:10]))[:400]}."
    )
    start = f"[Session start] Student's first name: {name}. {ctx} Greet the student and ask the first easy question."
    msgs = [{"role": "user", "content": start}] + _normalise(body.get("history") or [])
    message = body.get("message")
    if message:
        if msgs[-1]["role"] == "user":
            msgs[-1]["content"] += "\n" + str(message)[:600]
        else:
            msgs.append({"role": "user", "content": str(message)[:600]})
    elif msgs[-1]["role"] == "assistant":
        msgs.append({"role": "user", "content": "(continue)"})
    resp = _create(
        model=MODEL, max_tokens=2000, system=BUDDY_SYSTEM,
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": BUDDY_SCHEMA}},
        messages=msgs,
    )
    d = _json_from(resp)
    return {
        "reply": d.get("reply", ""),
        "correction": {"original": d["original"], "improved": d["improved"], "note": d.get("note", "")} if d.get("hasCorrection") and d.get("improved") else None,
        "newWord": {"word": d["word"], "meaning": d.get("meaning", "")} if d.get("hasNewWord") and d.get("word") else None,
    }


STATIC_OK = re.compile(r"^/(index\.html)?$|^/assets/[\w./-]+\.(css|js|png|jpg|jpeg|svg|webp|ico|woff2?)$")
MAX_OPS = 8 * 1024 * 1024
MAX_FILE = 15 * 1024 * 1024
STORE = None  # DataStore, created in main()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=BASE, **kw)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Permissions-Policy", "microphone=(self), camera=(self)")
        super().end_headers()

    def _json(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _path(self):
        return self.path.split("?")[0]

    def _body(self, limit):
        length = int(self.headers.get("Content-Length") or 0)
        if length > limit:
            raise OverflowError
        return self.rfile.read(length) if length else b""

    def _user(self):
        auth = self.headers.get("Authorization", "")
        return STORE.user(auth[7:]) if auth.startswith("Bearer ") else None

    # ------------------------------------------------------------- GET
    def do_GET(self):
        path = self._path()
        if path == "/api/health":
            ok, reason = ai_ready()
            return self._json(200, {"ok": True, "ai": ok, "model": MODEL if ok else None, "reason": reason, "storage": "server", "empty": STORE.empty()})
        if path == "/api/public":
            return self._json(200, {"state": STORE.public_state(), "empty": STORE.empty()})
        if path == "/api/state":
            u = self._user()
            if not u:
                return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
            return self._json(200, {"user": u, "state": STORE.state_for(u), "empty": STORE.empty()})
        if path.startswith("/api/files/"):
            u = self._user()
            if not u:
                return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
            f = STORE.get_file(u, path[len("/api/files/"):])
            if not f:
                return self._json(404, {"error": "not found"})
            self.send_response(200)
            self.send_header("Content-Type", f[0] or "application/octet-stream")
            self.send_header("Content-Length", str(len(f[1])))
            self.send_header("Cache-Control", "private, max-age=86400")
            self.end_headers()
            self.wfile.write(f[1])
            return
        if path.startswith("/api/"):
            return self._json(404, {"error": "not found"})
        if not STATIC_OK.match(path):  # never serve the database, server code or other files
            return self._json(404, {"error": "not found"})
        return super().do_GET()

    def do_HEAD(self):
        if not STATIC_OK.match(self._path()):
            self.send_response(404)
            self.end_headers()
            return
        return super().do_HEAD()

    # ------------------------------------------------------------- POST
    def do_POST(self):
        path = self._path()
        try:
            if path == "/api/login":
                body = json.loads(self._body(4096) or b"{}")
                try:
                    token, role, uid = STORE.login(self.client_address[0], body.get("role"), body.get("pin", ""), body.get("id"))
                except PermissionError as e:
                    return self._json(401, {"error": str(e)})
                return self._json(200, {"token": token, "user": {"role": role, "id": uid}})
            if path == "/api/logout":
                auth = self.headers.get("Authorization", "")
                if auth.startswith("Bearer "):
                    STORE.logout(auth[7:])
                return self._json(200, {"ok": True})
            if path == "/api/ops":
                u = self._user()
                if not u:
                    return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
                body = json.loads(self._body(MAX_OPS) or b"{}")
                return self._json(200, STORE.apply(u, body.get("ops")))
            if path.startswith("/api/files/"):
                u = self._user()
                if not u:
                    return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
                mime = (self.headers.get("Content-Type") or "application/octet-stream").split(";")[0]
                if not re.match(r"^(audio|image|video)/[\w.+-]+$", mime):
                    return self._json(415, {"error": "unsupported file type"})
                ok = STORE.put_file(u, path[len("/api/files/"):], mime, self._body(MAX_FILE))
                return self._json(200 if ok else 403, {"ok": ok})
        except OverflowError:
            return self._json(413, {"error": "request too large"})
        except ValueError as e:
            return self._json(400, {"error": str(e)})
        return self._ai_post(path)

    def do_DELETE(self):
        path = self._path()
        u = self._user()
        if not u:
            return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
        if path.startswith("/api/files/"):
            return self._json(200, {"ok": STORE.del_file(u, path[len("/api/files/"):])})
        return self._json(404, {"error": "not found"})

    def _ai_post(self, path):
        routes = {"/api/ai/topic": generate_topic, "/api/ai/buddy": buddy}
        fn = routes.get(path)
        if not fn:
            return self._json(404, {"error": "not found"})
        if not self._user():
            return self._json(401, {"error": "Нэвтрэх шаардлагатай"})
        ok, reason = ai_ready()
        if not ok:
            return self._json(503, {"error": "AI is not configured (" + reason + ")"})
        try:
            body = json.loads(self._body(MAX_BODY) or b"{}")
            return self._json(200, fn(body))
        except OverflowError:
            return self._json(413, {"error": "request too large"})
        except ValueError as e:
            return self._json(400, {"error": str(e)})
        except Exception as e:  # API errors, refusals, timeouts
            if anthropic is not None and isinstance(e, anthropic.RateLimitError):
                return self._json(429, {"error": "AI is busy right now. Please try again in a minute."})
            if anthropic is not None and isinstance(e, anthropic.APIStatusError):
                return self._json(502, {"error": f"AI service error ({e.status_code})"})
            if anthropic is not None and isinstance(e, anthropic.APIConnectionError):
                return self._json(502, {"error": "Cannot reach the AI service. Check the internet connection."})
            return self._json(500, {"error": str(e)})

    def log_message(self, fmt, *args):
        if "/api/" in (args[0] if args else ""):
            sys.stderr.write("[api] " + (fmt % args) + "\n")


class Server(ThreadingHTTPServer):
    # Windows SO_REUSEADDR lets a second server silently share a busy port
    # (requests keep going to the other app), so bind exclusively there.
    if os.name == "nt":
        allow_reuse_address = False

        def server_bind(self):
            import socket
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            super().server_bind()


def bind(host, port, tries=20):
    for p in range(port, port + tries):
        try:
            return Server((host, p), Handler)
        except OSError:
            print(f"  Port {p} is busy (another app is using it), trying {p + 1}...")
    raise SystemExit(f"No free port in {port}-{port + tries - 1}. Use --port.")


def main():
    p = argparse.ArgumentParser(description="SPEAK UP! local server")
    p.add_argument("--host", default="0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
    p.add_argument("--port", type=int, default=int(os.environ.get("PORT", 8000)))
    p.add_argument("--db", default=os.environ.get("SPEAKUP_DB", os.path.join(BASE, "data", "speakup.db")))
    a = p.parse_args()
    for stream in (sys.stdout, sys.stderr):  # Windows consoles default to cp1252
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    global STORE
    STORE = DataStore(a.db, os.environ.get("SPEAKUP_TEACHER_PIN", "5757"))
    ok, reason = ai_ready()
    print("SPEAK UP! - English Speaking Club")
    httpd = bind(a.host, a.port)
    port = httpd.server_address[1]
    print(f"  Open:  http://localhost:{port}" if a.host in ("127.0.0.1", "localhost") else f"  Open:  http://{a.host}:{port}")
    print(f"  AI:    {'Claude connected (' + MODEL + ')' if ok else 'demo mode (' + reason + ')'}")
    print(f"  Data:  {a.db}" + ("  (empty - data is created at the teacher's first login)" if STORE.empty() else ""))
    httpd.serve_forever()


if __name__ == "__main__":
    main()
