"""
SPEAK UP! data API — SQLite storage with role-based access.

Documents:
  entities  students, topics, clips, readings, submissions, works   (coll, id) -> JSON
  progress  one document per student                                 ('progress', sid)
  meta      settings, teachers, classes, attendance, sessionDates    ('meta', key)
Files (audio recordings, photos of student work) are stored as BLOBs.

Teachers can read and write everything. Students receive only what they are allowed
to see (own class, published material, own work) and may only write their own
progress, their own submissions / works and likes. Review fields are always kept
from the server copy when a student writes.
"""
import json
import os
import re
import secrets
import sqlite3
import threading
import time

ENTITY = ("students", "topics", "clips", "readings", "submissions", "works")
META = ("settings", "teachers", "classes", "attendance", "sessionDates")
ID_RE = re.compile(r"^[\w-]{1,80}$")
REVIEW_FIELDS = ("status", "feedback", "bonusXP", "rubric", "feedbackAudioId", "feedbackAudioDur", "reviewedAt")
SESSION_TTL = 30 * 24 * 3600
PUBLIC_SETTINGS = ("teacherBio", "teacherPhoto", "logo", "links", "clubStart", "xp", "preventDuplicateXP", "aiMode", "libraryVersion")


class DataStore:
    def __init__(self, path, teacher_pin="5757"):
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        self.path = path
        self.lock = threading.RLock()
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS docs (coll TEXT, id TEXT, data TEXT, updated REAL, PRIMARY KEY (coll, id));
            CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, mime TEXT, data BLOB, owner TEXT, created REAL);
            CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, role TEXT, uid TEXT, created REAL);
        """)
        self.db.commit()
        self.fails = {}
        if self._get("meta", "teachers") is None:  # bootstrap the teacher account
            self._put("meta", "teachers", [{"id": "t-anna", "name": "Anna Baasansuren", "title": "English Teacher", "pin": teacher_pin}])
            self.db.commit()

    # ---------------------------------------------------------------- low level
    def _get(self, coll, id_):
        row = self.db.execute("SELECT data FROM docs WHERE coll=? AND id=?", (coll, id_)).fetchone()
        return json.loads(row[0]) if row else None

    def _put(self, coll, id_, data):
        self.db.execute("INSERT OR REPLACE INTO docs (coll, id, data, updated) VALUES (?,?,?,?)", (coll, id_, json.dumps(data, ensure_ascii=False), time.time()))

    def _del(self, coll, id_):
        self.db.execute("DELETE FROM docs WHERE coll=? AND id=?", (coll, id_))

    def _all(self, coll):
        return [json.loads(r[0]) for r in self.db.execute("SELECT data FROM docs WHERE coll=?", (coll,))]

    def _progress(self):
        return {r[0]: json.loads(r[1]) for r in self.db.execute("SELECT id, data FROM docs WHERE coll='progress'")}

    def empty(self):
        with self.lock:
            return self._get("meta", "classes") is None

    # ---------------------------------------------------------------- auth
    def login(self, ip, role, pin, sid=None):
        with self.lock:
            now = time.time()
            recent = [t for t in self.fails.get(ip, []) if now - t < 300]
            self.fails[ip] = recent
            if len(recent) >= 10:
                raise PermissionError("Хэт олон буруу оролдлого. 5 минутын дараа дахин оролдоно уу.")
            user = None
            if role == "teacher":
                t = (self._get("meta", "teachers") or [{}])[0]
                if t.get("pin") and secrets.compare_digest(str(t["pin"]), str(pin)):
                    user = ("teacher", t["id"])
            elif role == "student" and sid and ID_RE.match(sid):
                s = self._get("students", sid)
                if s and secrets.compare_digest(str(s.get("pin", "")), str(pin)):
                    user = ("student", sid)
            if not user:
                self.fails[ip].append(now)
                raise PermissionError("Код буруу байна.")
            token = secrets.token_urlsafe(32)
            self.db.execute("INSERT INTO sessions VALUES (?,?,?,?)", (token, user[0], user[1], now))
            self.db.execute("DELETE FROM sessions WHERE created < ?", (now - SESSION_TTL,))
            self.db.commit()
            return token, user[0], user[1]

    def user(self, token):
        if not token:
            return None
        with self.lock:
            row = self.db.execute("SELECT role, uid, created FROM sessions WHERE token=?", (token,)).fetchone()
            if not row or time.time() - row[2] > SESSION_TTL:
                return None
            if row[0] == "student" and self._get("students", row[1]) is None:
                return None  # student removed by the teacher
            return {"role": row[0], "id": row[1]}

    def logout(self, token):
        with self.lock:
            self.db.execute("DELETE FROM sessions WHERE token=?", (token,))
            self.db.commit()

    # ---------------------------------------------------------------- read
    def _public_students(self, students, class_id=None):
        keep = ("id", "name", "short", "classId", "color")
        return [{k: s.get(k) for k in keep} for s in students if class_id is None or s.get("classId") == class_id]

    def public_state(self):
        with self.lock:
            settings = self._get("meta", "settings") or {}
            return {
                "version": 2,
                "settings": {k: settings[k] for k in PUBLIC_SETTINGS if k in settings},
                "teachers": [{k: t.get(k) for k in ("id", "name", "title")} for t in (self._get("meta", "teachers") or [])],
                "classes": self._get("meta", "classes") or [],
                "students": self._public_students(self._all("students")),
                "topics": [t for t in self._all("topics") if t.get("status") == "published"],
                "clips": [], "readings": [], "submissions": [], "works": [], "progress": {},
                "attendance": {}, "sessionDates": self._get("meta", "sessionDates") or {},
            }

    def state_for(self, user):
        with self.lock:
            if user["role"] == "teacher":
                st = {"version": 2, "progress": self._progress()}
                for k in META:
                    st[k] = self._get("meta", k) or ({} if k in ("attendance", "sessionDates", "settings") else [])
                for c in ENTITY:
                    st[c] = self._all(c)
                return st
            sid = user["id"]
            me = self._get("students", sid)
            cls = me.get("classId")
            pub = lambda items: [x for x in items if x.get("status") == "published" and cls in (x.get("classIds") or [])]
            settings = self._get("meta", "settings") or {}
            att = self._get("meta", "attendance") or {}
            prog = self._get("progress", sid)
            return {
                "version": 2,
                "settings": {k: settings[k] for k in PUBLIC_SETTINGS if k in settings},
                "teachers": [{k: t.get(k) for k in ("id", "name", "title")} for t in (self._get("meta", "teachers") or [])],
                "classes": self._get("meta", "classes") or [],
                "students": self._public_students(self._all("students"), cls),  # classmates, no PINs
                "topics": pub(self._all("topics")),
                "clips": pub(self._all("clips")),
                "readings": pub(self._all("readings")),
                "submissions": [s for s in self._all("submissions") if s.get("studentId") == sid],
                "works": [w for w in self._all("works") if w.get("studentId") == sid or (w.get("status") == "approved" and w.get("classId") == cls)],
                "progress": {sid: prog} if prog else {},
                # only whether *this* student attended each meeting
                "attendance": {n: {"present": [sid] if sid in (a.get("present") or []) else [], "at": a.get("at")} for n, a in att.items()},
                "sessionDates": self._get("meta", "sessionDates") or {},
            }

    # ---------------------------------------------------------------- write
    @staticmethod
    def _merge_progress(old, new):
        """Union-merge so a teacher's and a student's concurrent writes never drop XP or work."""
        if not old:
            return new
        m = dict(old)
        m.update(new)
        m["completed"] = {**(old.get("completed") or {}), **(new.get("completed") or {})}
        seen, log = set(), []
        for e in (old.get("xpLog") or []) + (new.get("xpLog") or []):
            k = (e.get("key"), e.get("at"), e.get("amount"), e.get("reason"))
            if k not in seen:
                seen.add(k)
                log.append(e)
        m["xpLog"] = sorted(log, key=lambda e: e.get("at") or "")
        removed_b = set(new.get("_removedBadges") or [])
        badges = {b["id"]: b for b in (old.get("badges") or []) if b.get("id") not in removed_b}
        for b in new.get("badges") or []:
            badges[b["id"]] = b
        m["badges"] = list(badges.values())
        removed_l = set(new.get("_removedLogs") or [])
        logs = {l["id"]: l for l in (old.get("readingLog") or []) if l.get("id") not in removed_l}
        for l in new.get("readingLog") or []:
            logs[l["id"]] = l
        m["readingLog"] = list(logs.values())
        act = dict(old.get("activity") or {})
        for d, v in (new.get("activity") or {}).items():
            act[d] = max(act.get(d, 0), v)
        m["activity"] = act
        for k in ("answers", "selfAssess"):
            m[k] = {**(old.get(k) or {}), **(new.get(k) or {})}
        m["buddyCount"] = max(old.get("buddyCount") or 0, new.get("buddyCount") or 0)
        return m

    def apply(self, user, ops):
        applied = rejected = 0
        with self.lock:
            for op in ops or []:
                try:
                    ok = self._apply_one(user, op)
                except Exception:
                    ok = False
                applied += ok
                rejected += not ok
            self.db.commit()
        return {"applied": applied, "rejected": rejected}

    def _apply_one(self, user, op):
        kind, coll, id_ = op.get("op"), op.get("coll"), str(op.get("id") or "")
        data = op.get("data")
        if not ID_RE.match(id_):
            return False
        teacher = user["role"] == "teacher"
        uid = user["id"]
        if coll == "meta":
            if not teacher or id_ not in META:
                return False
            if kind == "put":
                if id_ == "teachers":  # never let a client blank the PIN
                    cur = self._get("meta", "teachers") or []
                    for t in data or []:
                        if not t.get("pin"):
                            t["pin"] = next((c.get("pin") for c in cur if c.get("id") == t.get("id")), "5757")
                self._put("meta", id_, data)
                return True
            return False
        if coll == "progress":
            if kind != "put" or not isinstance(data, dict) or (not teacher and id_ != uid):
                return False
            self._put("progress", id_, self._merge_progress(self._get("progress", id_), data))
            return True
        if coll not in ENTITY:
            return False
        cur = self._get(coll, id_)
        if teacher:
            if kind == "del":
                self._del(coll, id_)
                if coll == "works" and cur:
                    for f in cur.get("imageIds") or []:
                        self.db.execute("DELETE FROM files WHERE id=?", (f,))
                return True
            if not isinstance(data, dict) or data.get("id") != id_:
                return False
            if coll == "works" and cur:
                data["likes"] = cur.get("likes") or []  # likes belong to students
            self._put(coll, id_, data)
            return True
        # ---- student rules
        if coll == "submissions" and kind == "put" and isinstance(data, dict) and data.get("studentId") == uid and data.get("id") == id_:
            if cur and cur.get("studentId") != uid:
                return False
            base = cur or {"status": "submitted", "feedback": "", "bonusXP": 0, "reviewedAt": None}
            for f in REVIEW_FIELDS:
                if f in base:
                    data[f] = base[f]
                else:
                    data.pop(f, None)
            data["status"] = base.get("status", "submitted")
            self._put(coll, id_, data)
            return True
        if coll == "works":
            me = self._get("students", uid) or {}
            if kind == "del":
                if cur and cur.get("studentId") == uid and cur.get("status") != "approved":
                    self._del(coll, id_)
                    for f in cur.get("imageIds") or []:
                        self.db.execute("DELETE FROM files WHERE id=?", (f,))
                    return True
                return False
            if kind != "put" or not isinstance(data, dict) or data.get("id") != id_:
                return False
            if not cur:  # new work by this student
                if data.get("studentId") != uid:
                    return False
                data.update({"status": "pending", "feedback": "", "reviewedAt": None, "likes": [], "classId": me.get("classId")})
                self._put(coll, id_, data)
                return True
            if cur.get("studentId") == uid:  # own work: keep review fields
                for f in ("status", "feedback", "reviewedAt", "likes", "classId", "studentId"):
                    data[f] = cur.get(f)
                self._put(coll, id_, data)
                return True
            # someone else's approved work in my class: only toggle my own like
            if cur.get("status") != "approved" or cur.get("classId") != me.get("classId"):
                return False
            old, new = set(cur.get("likes") or []), set(data.get("likes") or [])
            if (old ^ new) - {uid}:
                return False
            cur["likes"] = sorted(new)
            self._put(coll, id_, cur)
            return True
        return False

    # ---------------------------------------------------------------- files
    def put_file(self, user, id_, mime, blob):
        if not ID_RE.match(id_):
            return False
        with self.lock:
            row = self.db.execute("SELECT owner FROM files WHERE id=?", (id_,)).fetchone()
            if row and user["role"] != "teacher" and row[0] != user["id"]:
                return False
            self.db.execute("INSERT OR REPLACE INTO files VALUES (?,?,?,?,?)", (id_, mime, sqlite3.Binary(blob), user["id"], time.time()))
            self.db.commit()
            return True

    def get_file(self, user, id_):
        if not ID_RE.match(id_):
            return None
        with self.lock:
            row = self.db.execute("SELECT mime, data, owner FROM files WHERE id=?", (id_,)).fetchone()
            if not row:
                return None
            if user["role"] == "teacher" or row[2] == user["id"]:
                return row[0], bytes(row[1])
            uid = user["id"]
            me = self._get("students", uid) or {}
            for s in self._all("submissions"):  # teacher's voice feedback on my own work
                if s.get("studentId") == uid and s.get("feedbackAudioId") == id_:
                    return row[0], bytes(row[1])
            for w in self._all("works"):  # photos in my class gallery
                if w.get("status") == "approved" and w.get("classId") == me.get("classId") and id_ in (w.get("imageIds") or []):
                    return row[0], bytes(row[1])
            return None

    def del_file(self, user, id_):
        with self.lock:
            if user["role"] == "teacher":
                self.db.execute("DELETE FROM files WHERE id=?", (id_,))
            else:
                self.db.execute("DELETE FROM files WHERE id=? AND owner=?", (id_, user["id"]))
            self.db.commit()
            return True
