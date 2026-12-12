/* =========================================================
   Demo (simulated) lesson templates.
   These are used ONLY when no real AI connection is available.
   The UI always labels them as "Загварчилсан жишээ (demo)".
   ========================================================= */
(function () {
  const T = {};

  T['my dream school'] = {
    emoji: '🏫', cover: 4,
    goal: 'Students can describe their ideal school using "There is / There are", "I would like" and school vocabulary.',
    description: 'Сурагчид өөрсдийн мөрөөдлийн сургуулийг англиар тайлбарлаж, яагаад ийм сургууль хүсэж байгаагаа хэлж сурна.',
    intro: 'Imagine you can build your own school! 🏫 What does it look like? Is there a swimming pool, a big library or a robot teacher? Today we will design our dream school and share our ideas in English.',
    vocab: [
      { word: 'classroom', mn: 'анги танхим', def: 'a room where students learn', example: 'Our classroom is bright and big.' },
      { word: 'library', mn: 'номын сан', def: 'a place with many books', example: 'There is a huge library in my dream school.' },
      { word: 'playground', mn: 'тоглоомын талбай', def: 'an outdoor place to play', example: 'We play football on the playground.' },
      { word: 'canteen', mn: 'хоолны газар', def: 'a place where students eat', example: 'The canteen serves healthy food.' },
      { word: 'subject', mn: 'хичээл', def: 'something you study, like Maths', example: 'My favourite subject is English.' },
      { word: 'uniform', mn: 'дүрэмт хувцас', def: 'special clothes for school', example: 'In my dream school there is no uniform.' },
      { word: 'timetable', mn: 'хичээлийн хуваарь', def: 'a list of lessons and times', example: 'Our timetable has two art lessons a week.' },
      { word: 'comfortable', mn: 'тухтай, эвтэйхэн', def: 'nice and relaxing', example: 'The chairs are very comfortable.' },
    ],
    questions: [
      'What is the name of your dream school?',
      'What rooms are there in your dream school?',
      'What subjects would you like to study?',
      'What time do lessons start and finish?',
      'What do students eat for lunch?',
      'Who are the teachers? Are there any robot teachers?',
      'Why is your school better than other schools?',
    ],
    starters: [
      'In my dream school, there is / there are …',
      'I would like to study … because …',
      'Lessons start at … and finish at …',
      'The best thing about my school is …',
      'Students can … every day.',
    ],
    game: {
      title: 'School Quiz Challenge',
      instructions: 'Choose the correct answer. Try to get 4 or more correct!',
      items: [
        { q: 'A place with many books is a …', options: ['canteen', 'library', 'playground', 'uniform'], answer: 1 },
        { q: 'There ___ two computers in my classroom.', options: ['is', 'am', 'are', 'be'], answer: 2 },
        { q: 'Where do students eat lunch?', options: ['In the canteen', 'In the library', 'On the timetable', 'In the uniform'], answer: 0 },
        { q: '"Хичээлийн хуваарь" in English is …', options: ['subject', 'timetable', 'classroom', 'homework'], answer: 1 },
        { q: 'I would like ___ study robotics.', options: ['to', 'for', 'at', 'in'], answer: 0 },
      ],
    },
    pairWork: {
      title: 'Interview your partner',
      instructions: 'Work in pairs. Read the dialogue together, then change the blue words with your own ideas.',
      lines: [
        { speaker: 'A', text: 'What is your dream school like?' },
        { speaker: 'B', text: 'It is big and colourful. There is a swimming pool on the roof!' },
        { speaker: 'A', text: 'Wow! What subjects can you study there?' },
        { speaker: 'B', text: 'We can study robotics, art and space science.' },
        { speaker: 'A', text: 'What time do lessons start?' },
        { speaker: 'B', text: 'They start at ten o\'clock, so we can sleep more!' },
      ],
    },
    rolePlay: {
      title: 'School Open Day',
      scenario: 'Your dream school has an Open Day. One student is a tour guide, the other is a new student visiting the school.',
      roles: [
        { name: 'Tour guide', task: 'Welcome the visitor and show 3 places in the school. Say what students do there.' },
        { name: 'New student', task: 'Ask at least 3 questions about lessons, food and clubs.' },
      ],
      phrases: ['Welcome to …!', 'This is our …', 'Here students can …', 'Can I ask a question?', 'That sounds amazing!'],
    },
    shadowing: {
      instructions: 'Listen to each sentence, then say it at the same time as the speaker. Copy the speed and the music of the voice.',
      lines: [
        'Welcome to my dream school!',
        'There is a big library with thousands of books.',
        'We have art and music lessons every day.',
        'The teachers are kind and funny.',
        'I would love to study here!',
      ],
      mediaUrl: '',
    },
    creative: {
      title: 'Design a poster',
      instructions: 'Draw or describe a poster for your dream school. Write 5–6 sentences: the name, the places, the subjects and one special rule. Then record yourself presenting it.',
    },
    instructions: '1) Learn the new words. 2) Answer the speaking questions with the sentence starters. 3) Play the quiz. 4) Practise with a partner. 5) Record your presentation in the Speaking Lab.',
    criteria: [
      'I can say at least 5 sentences about my dream school.',
      'I use "there is / there are" correctly.',
      'I use at least 4 new words.',
      'I speak clearly and give one reason ("because …").',
    ],
  };

  T['my hobbies'] = {
    emoji: '🎨', cover: 0,
    goal: 'Students can talk about their hobbies and free time using "like / love / enjoy + -ing" and frequency words.',
    description: 'Сурагчид чөлөөт цагаараа юу хийх дуртай, хэр олон удаа хийдэг тухайгаа англиар ярьж сурна.',
    intro: 'What do you do after school? 🎨⚽🎮 Some people draw, some play football, and some cook delicious food! Today we will talk about our hobbies and find classmates with the same hobby.',
    vocab: [
      { word: 'hobby', mn: 'хобби, сонирхол', def: 'something you enjoy doing in free time', example: 'My hobby is drawing.' },
      { word: 'free time', mn: 'чөлөөт цаг', def: 'time when you do not work or study', example: 'In my free time I read comics.' },
      { word: 'enjoy', mn: 'таашаах, дуртай байх', def: 'to like doing something', example: 'I enjoy playing basketball.' },
      { word: 'collect', mn: 'цуглуулах', def: 'to get and keep many things of one kind', example: 'My brother collects stamps.' },
      { word: 'practise', mn: 'дадлага хийх', def: 'to do something again and again to get better', example: 'I practise the piano every day.' },
      { word: 'team', mn: 'баг', def: 'a group of people who play together', example: 'I am in the school football team.' },
      { word: 'often', mn: 'ихэвчлэн, байнга', def: 'many times', example: 'I often go swimming on Sundays.' },
      { word: 'interesting', mn: 'сонирхолтой', def: 'not boring', example: 'Chess is very interesting.' },
    ],
    questions: [
      'What is your favourite hobby?',
      'When did you start this hobby?',
      'How often do you do it?',
      'Who do you do it with?',
      'Why do you like this hobby?',
      'What new hobby would you like to try?',
    ],
    starters: [
      'My favourite hobby is …',
      'I enjoy … because …',
      'I usually … on weekends.',
      'I started … when I was … years old.',
      'I would like to try … in the future.',
    ],
    game: {
      title: 'Hobby Quiz',
      instructions: 'Choose the correct answer for each question.',
      items: [
        { q: 'I enjoy ___ books.', options: ['read', 'reading', 'reads', 'to reading'], answer: 1 },
        { q: '"Цуглуулах" in English is …', options: ['practise', 'collect', 'enjoy', 'team'], answer: 1 },
        { q: 'A group of people who play together is a …', options: ['hobby', 'team', 'free time', 'stamp'], answer: 1 },
        { q: 'She ___ volleyball every Saturday.', options: ['play', 'playing', 'plays', 'to play'], answer: 2 },
        { q: 'Which one is a hobby?', options: ['homework', 'painting', 'breakfast', 'Monday'], answer: 1 },
      ],
    },
    pairWork: {
      title: 'Find a hobby friend',
      instructions: 'Ask your partner about their hobbies. Find one hobby you both like.',
      lines: [
        { speaker: 'A', text: 'What do you like doing in your free time?' },
        { speaker: 'B', text: 'I love playing chess. What about you?' },
        { speaker: 'A', text: 'I enjoy drawing animals.' },
        { speaker: 'B', text: 'Cool! How often do you draw?' },
        { speaker: 'A', text: 'I draw almost every day after school.' },
        { speaker: 'B', text: 'Maybe you can teach me one day!' },
      ],
    },
    rolePlay: {
      title: 'Join our club!',
      scenario: 'One student is the leader of a hobby club. The other student wants to join the club.',
      roles: [
        { name: 'Club leader', task: 'Explain what the club does, when it meets and why it is fun.' },
        { name: 'New member', task: 'Ask about the time, the place and what you need to bring.' },
      ],
      phrases: ['Our club meets on …', 'You need to bring …', 'It is fun because …', 'Can beginners join?', 'I would love to join!'],
    },
    shadowing: {
      instructions: 'Listen and repeat at the same time. Focus on the "-ing" sounds.',
      lines: [
        'In my free time, I love drawing.',
        'I usually play football with my friends.',
        'My sister enjoys cooking and baking.',
        'I practise the guitar every evening.',
        'What do you like doing on weekends?',
      ],
      mediaUrl: '',
    },
    creative: {
      title: 'My Hobby Show',
      instructions: 'Prepare a 1-minute "Hobby Show". Show or describe something from your hobby (a drawing, a ball, a book) and explain it in 5 sentences. Record it in the Speaking Lab.',
    },
    instructions: 'Learn the words, answer the questions, play the quiz and then record your Hobby Show.',
    criteria: [
      'I can name my hobby and say how often I do it.',
      'I use like / love / enjoy + -ing.',
      'I give at least one reason.',
      'I ask my partner 2 questions.',
    ],
  };

  T['my best friend'] = {
    emoji: '🤝', cover: 1,
    goal: 'Students can describe a friend\'s appearance and personality using adjectives and "has got / is".',
    description: 'Сурагчид хамгийн сайн найзынхаа гадаад төрх, зан чанар, хамтдаа хийдэг зүйлсийн тухай англиар ярина.',
    intro: 'Who is your best friend? 🤝 What does he or she look like? What do you do together? Good friends make our life happy. Let\'s describe our best friends in English!',
    vocab: [
      { word: 'kind', mn: 'эелдэг, сайхан сэтгэлтэй', def: 'nice and helpful to other people', example: 'My best friend is very kind.' },
      { word: 'funny', mn: 'хөгжилтэй, инээдтэй', def: 'makes people laugh', example: 'He tells funny jokes.' },
      { word: 'honest', mn: 'үнэнч шударга', def: 'always tells the truth', example: 'A good friend is honest.' },
      { word: 'curly', mn: 'буржгар', def: 'not straight (hair)', example: 'She has got curly hair.' },
      { word: 'tall', mn: 'өндөр', def: 'higher than most people', example: 'My friend is taller than me.' },
      { word: 'share', mn: 'хуваалцах', def: 'to give part of something to others', example: 'We share our snacks.' },
      { word: 'trust', mn: 'итгэх', def: 'to believe someone is good and honest', example: 'I trust my best friend.' },
      { word: 'together', mn: 'хамтдаа', def: 'with each other', example: 'We walk to school together.' },
    ],
    questions: [
      'What is your best friend\'s name?',
      'How did you meet?',
      'What does your friend look like?',
      'What is your friend like? (personality)',
      'What do you like doing together?',
      'Why is he or she a good friend?',
    ],
    starters: [
      'My best friend\'s name is …',
      'We met when …',
      'He / She has got … hair and … eyes.',
      'He / She is very … because …',
      'We often … together.',
    ],
    game: {
      title: 'Friendship Quiz',
      instructions: 'Choose the best answer.',
      items: [
        { q: 'Someone who makes you laugh is …', options: ['honest', 'funny', 'tall', 'curly'], answer: 1 },
        { q: 'She ___ got long black hair.', options: ['have', 'has', 'is', 'are'], answer: 1 },
        { q: '"Итгэх" in English is …', options: ['share', 'trust', 'kind', 'together'], answer: 1 },
        { q: 'My friend is ___ than me.', options: ['tall', 'taller', 'tallest', 'more tall'], answer: 1 },
        { q: 'Which word describes personality?', options: ['curly', 'tall', 'kind', 'blue'], answer: 2 },
      ],
    },
    pairWork: {
      title: 'Guess who!',
      instructions: 'Describe a classmate (looks and personality) without saying the name. Your partner guesses who it is.',
      lines: [
        { speaker: 'A', text: 'This person has got short black hair.' },
        { speaker: 'B', text: 'Is this person tall or short?' },
        { speaker: 'A', text: 'Quite tall. And this person is very funny.' },
        { speaker: 'B', text: 'Does this person like football?' },
        { speaker: 'A', text: 'Yes! Every day!' },
        { speaker: 'B', text: 'I know! It\'s …!' },
      ],
    },
    rolePlay: {
      title: 'Meet my friend',
      scenario: 'You introduce your best friend to a new student from another country.',
      roles: [
        { name: 'Student A', task: 'Introduce your friend: name, age, looks, personality, hobbies.' },
        { name: 'New student', task: 'Say hello, ask 2 questions and tell something about yourself.' },
      ],
      phrases: ['This is my friend …', 'Nice to meet you!', 'He / She likes …', 'Where are you from?', 'Do you want to play with us?'],
    },
    shadowing: {
      instructions: 'Listen and say each sentence together with the speaker.',
      lines: [
        'This is my best friend.',
        'She has got long curly hair.',
        'He is kind, funny and honest.',
        'We always share our snacks.',
        'A true friend is always there for you.',
      ],
      mediaUrl: '',
    },
    creative: {
      title: 'Friendship card',
      instructions: 'Write a "Thank you" card to your best friend (5 sentences). Say why he or she is special. Read your card aloud and record it.',
    },
    instructions: 'Learn the adjectives, describe your friend with the starters, play Guess Who with a partner, then record your friendship card.',
    criteria: [
      'I describe looks AND personality.',
      'I use "has got" and "is" correctly.',
      'I use at least 3 new adjectives.',
      'I say why my friend is special.',
    ],
  };

  T['my favorite movie'] = {
    emoji: '🎬', cover: 2,
    goal: 'Students can talk about a film: type, characters, story and their opinion, using past simple for the story.',
    description: 'Сурагчид дуртай киноныхоо төрөл, дүр, үйл явдал, өөрийн сэтгэгдлийг англиар ярьж сурна.',
    intro: 'Lights, camera, action! 🎬 Everyone has a favourite movie. Is it an animation, an adventure or a comedy? Today we will become film reviewers and tell our classmates about a great movie.',
    vocab: [
      { word: 'cartoon', mn: 'хүүхэлдэйн кино', def: 'a film with drawings that move', example: 'I watched a funny cartoon yesterday.' },
      { word: 'character', mn: 'дүр', def: 'a person or animal in a story', example: 'My favourite character is the little robot.' },
      { word: 'hero', mn: 'баатар', def: 'the main good character', example: 'The hero saves the city.' },
      { word: 'scary', mn: 'аймшигтай', def: 'makes you afraid', example: 'The dragon was a bit scary.' },
      { word: 'exciting', mn: 'сэтгэл хөдөлгөм', def: 'makes you feel very interested', example: 'The ending was really exciting.' },
      { word: 'adventure', mn: 'адал явдал', def: 'an exciting journey', example: 'It is an adventure film about the ocean.' },
      { word: 'ending', mn: 'төгсгөл', def: 'the last part of a story', example: 'I loved the happy ending.' },
      { word: 'recommend', mn: 'санал болгох', def: 'to say something is good for others', example: 'I recommend this movie to everyone.' },
    ],
    questions: [
      'What is your favourite movie?',
      'What kind of movie is it? (cartoon, comedy, adventure…)',
      'Who is the main character?',
      'What happens in the story? (no spoilers!)',
      'What is your favourite scene?',
      'Who would you recommend it to? Why?',
    ],
    starters: [
      'My favourite movie is …',
      'It is a(n) … film about …',
      'The main character is …',
      'My favourite part is when …',
      'I recommend it because …',
    ],
    game: {
      title: 'Movie Quiz',
      instructions: 'Answer the movie questions.',
      items: [
        { q: 'The main good character in a film is the …', options: ['ending', 'hero', 'cartoon', 'scene'], answer: 1 },
        { q: 'Yesterday I ___ a great film.', options: ['watch', 'watched', 'watching', 'watches'], answer: 1 },
        { q: '"Адал явдал" in English is …', options: ['adventure', 'character', 'scary', 'ending'], answer: 0 },
        { q: 'A film that makes you laugh is a …', options: ['horror', 'comedy', 'documentary', 'news'], answer: 1 },
        { q: 'I ___ this movie to my friends.', options: ['recommend', 'scary', 'exciting', 'hero'], answer: 0 },
      ],
    },
    pairWork: {
      title: 'Movie talk',
      instructions: 'Talk about a movie you both know OR tell your partner about a movie they don\'t know.',
      lines: [
        { speaker: 'A', text: 'Have you seen any good movies recently?' },
        { speaker: 'B', text: 'Yes! I watched an animation about a brave girl and the ocean.' },
        { speaker: 'A', text: 'Was it good?' },
        { speaker: 'B', text: 'It was amazing. The songs were great!' },
        { speaker: 'A', text: 'Who is your favourite character?' },
        { speaker: 'B', text: 'The funny chicken! He made me laugh a lot.' },
      ],
    },
    rolePlay: {
      title: 'Movie critic TV show',
      scenario: 'You are on a TV show for kids. One student is the TV host, the other is a young movie critic.',
      roles: [
        { name: 'TV host', task: 'Welcome the critic and ask 4 questions about the movie.' },
        { name: 'Movie critic', task: 'Talk about the movie and give it stars from 1 to 5.' },
      ],
      phrases: ['Welcome to the show!', 'What is the movie about?', 'I give it … stars.', 'The best part is …', 'Thank you for coming!'],
    },
    shadowing: {
      instructions: 'Listen and shadow. Sound excited like a movie trailer!',
      lines: [
        'This summer, one brave hero …',
        'will start an amazing adventure!',
        'It\'s funny, exciting and a little bit scary.',
        'Don\'t miss the ending!',
        'Coming soon to a cinema near you!',
      ],
      mediaUrl: '',
    },
    creative: {
      title: 'Make a trailer',
      instructions: 'Write a 30-second trailer script for your favourite movie (4–6 short sentences). Use exciting words! Record it with an exciting voice.',
    },
    instructions: 'Learn the movie words, answer the questions, then record your movie review or trailer.',
    criteria: [
      'I say the type of the movie and the main character.',
      'I describe the story with 3+ sentences (past simple).',
      'I give my opinion with a reason.',
      'I use at least 3 new words.',
    ],
  };

  T['my future dream'] = {
    emoji: '🚀', cover: 5,
    goal: 'Students can talk about future plans and dream jobs using "want to / would like to / will / be going to".',
    description: 'Сурагчид ирээдүйн мөрөөдөл, хүсэж буй мэргэжил, түүндээ хүрэхийн тулд юу хийх тухайгаа англиар ярина.',
    intro: 'Close your eyes and imagine yourself in 15 years. 🚀 Where are you? What is your job? Maybe you are a doctor, a game designer or an astronaut! Today we will share our future dreams and plans.',
    vocab: [
      { word: 'dream', mn: 'мөрөөдөл', def: 'something you really want in the future', example: 'My dream is to travel around the world.' },
      { word: 'job', mn: 'ажил, мэргэжил', def: 'the work you do to earn money', example: 'I want a job with animals.' },
      { word: 'engineer', mn: 'инженер', def: 'a person who designs machines or buildings', example: 'She wants to be an engineer.' },
      { word: 'goal', mn: 'зорилго', def: 'something you try to achieve', example: 'My goal is to learn three languages.' },
      { word: 'achieve', mn: 'хүрэх, биелүүлэх', def: 'to succeed in doing something', example: 'Work hard and you will achieve your dream.' },
      { word: 'university', mn: 'их сургууль', def: 'a place to study after school', example: 'I would like to study at a university abroad.' },
      { word: 'skill', mn: 'ур чадвар', def: 'an ability to do something well', example: 'Coding is an important skill.' },
      { word: 'confident', mn: 'өөртөө итгэлтэй', def: 'sure about yourself', example: 'I feel confident when I speak English.' },
    ],
    questions: [
      'What is your dream job?',
      'Why do you want this job?',
      'What skills do you need for this job?',
      'Where would you like to live in the future?',
      'What will you do to achieve your dream?',
      'How can English help you with your dream?',
    ],
    starters: [
      'In the future, I want to be …',
      'I would like to … because …',
      'To achieve my dream, I will …',
      'I need to be good at …',
      'English will help me to …',
    ],
    game: {
      title: 'Future Quiz',
      instructions: 'Choose the correct answer.',
      items: [
        { q: 'I want ___ a doctor.', options: ['be', 'to be', 'being', 'am'], answer: 1 },
        { q: '"Ур чадвар" in English is …', options: ['goal', 'skill', 'job', 'dream'], answer: 1 },
        { q: 'A person who designs machines is an …', options: ['artist', 'engineer', 'actor', 'author'], answer: 1 },
        { q: 'Next year I ___ learn to swim.', options: ['will', 'am', 'was', 'did'], answer: 0 },
        { q: 'Feeling sure about yourself = …', options: ['confident', 'tired', 'scary', 'honest'], answer: 0 },
      ],
    },
    pairWork: {
      title: 'Future interview',
      instructions: 'Interview your partner about their future dream. Write down one interesting fact.',
      lines: [
        { speaker: 'A', text: 'What do you want to be in the future?' },
        { speaker: 'B', text: 'I want to be a game designer.' },
        { speaker: 'A', text: 'Why do you want to be a game designer?' },
        { speaker: 'B', text: 'Because I love games and drawing.' },
        { speaker: 'A', text: 'What will you do to achieve your dream?' },
        { speaker: 'B', text: 'I will learn coding and practise English every day.' },
      ],
    },
    rolePlay: {
      title: 'Job interview in 2040',
      scenario: 'It is the year 2040. One student is a boss, the other is applying for their dream job.',
      roles: [
        { name: 'Boss', task: 'Ask 4 questions: name, skills, experience, why this job.' },
        { name: 'Job applicant', task: 'Answer confidently and say 2 skills you have.' },
      ],
      phrases: ['Tell me about yourself.', 'Why do you want this job?', 'I am good at …', 'I can …', 'You\'ve got the job!'],
    },
    shadowing: {
      instructions: 'Listen and repeat with confidence. Stand up and speak strongly!',
      lines: [
        'I have a big dream.',
        'In the future, I want to be an engineer.',
        'I will study hard and never give up.',
        'English will open many doors for me.',
        'I believe in myself!',
      ],
      mediaUrl: '',
    },
    creative: {
      title: 'Letter to my future self',
      instructions: 'Write a short letter to yourself in 2040 (5–7 sentences). What do you hope you achieved? Read it aloud and record it.',
    },
    instructions: 'Learn the words, answer the questions, do the interview, then record your letter to your future self.',
    criteria: [
      'I say my dream job and give a reason.',
      'I use want to / would like to / will.',
      'I say 2 steps to achieve my dream.',
      'I speak with confidence and clear voice.',
    ],
  };

  T['getting to know each other'] = {
    emoji: '👋', cover: 1,
    goal: 'Students can greet classmates, introduce themselves and ask simple questions to get to know each other.',
    description: 'Клубын анхны уулзалт: сурагчид англиар мэндэлж, өөрсдийгөө танилцуулж, бие биеэсээ энгийн асуулт асууж танилцана.',
    intro: 'Welcome to the SPEAK UP! English Speaking Club! 👋 This is our first meeting. Today we will say hello, learn our classmates\' names and find out fun facts about each other. Everybody speaks, nobody is perfect — and that\'s OK!',
    vocab: [
      { word: 'introduce', mn: 'танилцуулах', def: 'to tell someone your name and information', example: 'Let me introduce myself.' },
      { word: 'nice to meet you', mn: 'танилцсандаа таатай байна', def: 'a polite phrase when you meet someone', example: 'Hi, I\'m Tuya. Nice to meet you!' },
      { word: 'classmate', mn: 'ангийн хүүхэд', def: 'a student in the same class', example: 'My classmate sits next to me.' },
      { word: 'favourite', mn: 'хамгийн дуртай', def: 'the one you like the most', example: 'My favourite colour is green.' },
      { word: 'in common', mn: 'нийтлэг (зүйл)', def: 'the same for two people', example: 'We have a lot in common!' },
      { word: 'fun fact', mn: 'сонирхолтой баримт', def: 'an interesting thing about you', example: 'Fun fact: I can ride a horse.' },
      { word: 'shy', mn: 'ичимхий', def: 'a little nervous with new people', example: 'I am a bit shy, but I want to speak.' },
      { word: 'friendly', mn: 'нөхөрсөг', def: 'kind and nice to others', example: 'Our club is very friendly.' },
    ],
    questions: [
      'What\'s your name? How do you spell it?',
      'How old are you and when is your birthday?',
      'What is your favourite colour, food or animal?',
      'What do you like doing after school?',
      'Can you tell us one fun fact about you?',
      'What do you want to learn in our English club?',
    ],
    starters: ['Hi! My name is …', 'I am … years old.', 'My favourite … is …', 'Fun fact: I can …', 'In this club, I want to …'],
    game: {
      title: 'Find Someone Who… Quiz',
      instructions: 'Choose the correct answer. Then play "Find someone who…" with your classmates!',
      items: [
        { q: 'When you meet a new person, you say …', options: ['Goodbye!', 'Nice to meet you!', 'Sorry!', 'Good night!'], answer: 1 },
        { q: '___ is your name?', options: ['Who', 'Where', 'What', 'When'], answer: 2 },
        { q: '"Ангийн хүүхэд" in English is …', options: ['teacher', 'classmate', 'parent', 'neighbour'], answer: 1 },
        { q: 'I ___ eleven years old.', options: ['is', 'are', 'am', 'be'], answer: 2 },
        { q: 'We both like football. We have it …', options: ['in common', 'in shy', 'in fact', 'in time'], answer: 0 },
      ],
    },
    pairWork: {
      title: 'First conversation',
      instructions: 'Practise the dialogue with a partner. Then change partners and use your own information.',
      lines: [
        { speaker: 'A', text: 'Hi! I\'m Saraa. What\'s your name?' },
        { speaker: 'B', text: 'Hi, Saraa! I\'m Temuulen. Nice to meet you.' },
        { speaker: 'A', text: 'Nice to meet you too! How old are you?' },
        { speaker: 'B', text: 'I\'m twelve. What do you like doing?' },
        { speaker: 'A', text: 'I like dancing and reading comics.' },
        { speaker: 'B', text: 'Cool! I like comics too. We have something in common!' },
      ],
    },
    rolePlay: {
      title: 'New student at school',
      scenario: 'A new student from another country joins your class. Welcome them and help them feel at home.',
      roles: [
        { name: 'Class helper', task: 'Say hello, introduce yourself and ask 3 questions about the new student.' },
        { name: 'New student', task: 'Introduce yourself, say where you are from and ask about the school.' },
      ],
      phrases: ['Welcome to our class!', 'Where are you from?', 'Do you want to sit with me?', 'Let me show you …', 'Thank you, you are very friendly!'],
    },
    shadowing: {
      instructions: 'Listen and say each sentence together with the speaker. Smile while you speak!',
      lines: ['Hello, everyone!', 'My name is Ana and I\'m eleven.', 'Nice to meet you!', 'My favourite subject is art.', 'I\'m happy to be in this club!'],
      mediaUrl: '',
    },
    creative: { title: 'Me in 5 objects', instructions: 'Choose 5 objects (or pictures) that show who you are. Present them in 5 sentences: "This is my … because …". Record your presentation.' },
    instructions: '1) Learn the greeting words. 2) Answer the questions with the starters. 3) Play the quiz. 4) Talk to 3 different classmates. 5) Record your self-introduction.',
    criteria: ['I can greet people and say "Nice to meet you".', 'I can introduce myself in 3–5 sentences.', 'I can ask a classmate 3 questions.', 'I can find one thing we have in common.'],
  };

  T['all about me'] = {
    emoji: '🙋', cover: 0,
    goal: 'Students can describe themselves — appearance, personality, likes and dislikes — using "I am / I have got / I like".',
    description: 'Сурагчид өөрийн гадаад төрх, зан чанар, дуртай, дургүй зүйлсээ англиар тайлбарлана.',
    intro: 'Who are you? 🙋 Everyone is special! Today you will talk about yourself: what you look like, what you are like and what you love (or hate!). Let\'s make an "All About Me" profile.',
    vocab: [
      { word: 'personality', mn: 'зан чанар', def: 'what kind of person you are', example: 'My personality is calm and kind.' },
      { word: 'hard-working', mn: 'хөдөлмөрч', def: 'works a lot and tries hard', example: 'I am hard-working at school.' },
      { word: 'creative', mn: 'бүтээлч', def: 'good at making new things or ideas', example: 'I am creative — I love making videos.' },
      { word: 'height', mn: 'өндөр (биеийн)', def: 'how tall you are', example: 'I am of medium height.' },
      { word: 'dislike', mn: 'дургүй байх', def: 'not like', example: 'I dislike cold weather.' },
      { word: 'good at', mn: '…-д сайн', def: 'able to do something well', example: 'I am good at maths.' },
      { word: 'dream', mn: 'мөрөөдөл', def: 'something you really want', example: 'My dream is to visit Japan.' },
      { word: 'unique', mn: 'өвөрмөц, давтагдашгүй', def: 'different from everyone else', example: 'Every person is unique.' },
    ],
    questions: [
      'How would you describe yourself in three words?',
      'What do you look like?',
      'What are you good at?',
      'What do you like and what do you dislike?',
      'What makes you happy?',
      'What is something unique about you?',
    ],
    starters: ['I am … and …', 'I have got … hair and … eyes.', 'I am good at …', 'I like … but I don\'t like …', 'Something unique about me is …'],
    game: {
      title: 'All About Me Quiz',
      instructions: 'Choose the correct answer.',
      items: [
        { q: 'I ___ got brown eyes.', options: ['has', 'have', 'am', 'is'], answer: 1 },
        { q: '"Бүтээлч" in English is …', options: ['creative', 'shy', 'tall', 'lazy'], answer: 0 },
        { q: 'I am good ___ drawing.', options: ['in', 'on', 'at', 'for'], answer: 2 },
        { q: 'Which word is about personality?', options: ['curly', 'tall', 'kind', 'blue'], answer: 2 },
        { q: 'She ___ like spiders.', options: ['don\'t', 'doesn\'t', 'isn\'t', 'aren\'t'], answer: 1 },
      ],
    },
    pairWork: {
      title: 'Guess the student',
      instructions: 'Write 3 facts about yourself on a card. Your partner reads them and asks questions.',
      lines: [
        { speaker: 'A', text: 'Tell me three things about you.' },
        { speaker: 'B', text: 'I\'m creative, I\'ve got a little brother and I hate onions!' },
        { speaker: 'A', text: 'Ha ha! What are you good at?' },
        { speaker: 'B', text: 'I\'m good at making short videos. And you?' },
        { speaker: 'A', text: 'I\'m good at basketball. I\'m quite tall.' },
        { speaker: 'B', text: 'Cool! You\'re unique!' },
      ],
    },
    rolePlay: {
      title: 'Talk show guest',
      scenario: 'You are a guest on a TV talk show called "Meet the Star". The host asks you about your life.',
      roles: [
        { name: 'Talk show host', task: 'Welcome the guest and ask 4 questions about personality, hobbies and dreams.' },
        { name: 'Guest star', task: 'Answer with full sentences and share one surprising fact.' },
      ],
      phrases: ['Welcome to the show!', 'Tell us about yourself.', 'What are you good at?', 'That\'s amazing!', 'Thank you for coming!'],
    },
    shadowing: {
      instructions: 'Listen and repeat at the same time. Stress the important words.',
      lines: ['I am creative and friendly.', 'I have got long black hair.', 'I am good at drawing.', 'I don\'t like spicy food.', 'Every person is unique!'],
      mediaUrl: '',
    },
    creative: { title: 'My profile poster', instructions: 'Make an "All About Me" poster (name, looks, personality, likes, dislikes, dream). Present it in 6 sentences and record yourself.' },
    instructions: 'Learn the words, describe yourself with the starters, play the quiz, talk with a partner and record your profile presentation.',
    criteria: ['I can describe my looks and personality.', 'I can say what I am good at.', 'I can talk about likes and dislikes.', 'I speak for about 1 minute about myself.'],
  };

  T['my family and friends'] = {
    emoji: '👨‍👩‍👧', cover: 3,
    goal: 'Students can talk about their family members and friends, saying who they are, what they are like and what they do together.',
    description: 'Сурагчид гэр бүлийн гишүүд, найз нөхдийнхөө тухай, тэдэнтэй хамт юу хийдэг тухайгаа англиар ярина.',
    intro: 'Who are the most important people in your life? 👨‍👩‍👧 Today we will talk about our families and friends — who they are, what they are like and the fun things we do together.',
    vocab: [
      { word: 'parents', mn: 'эцэг эх', def: 'your mother and father', example: 'My parents are teachers.' },
      { word: 'siblings', mn: 'ах дүү, эгч дүү', def: 'brothers and sisters', example: 'I have two siblings.' },
      { word: 'grandparents', mn: 'өвөө эмээ', def: 'the parents of your mother or father', example: 'My grandparents live in the countryside.' },
      { word: 'cousin', mn: 'үеэл', def: 'the child of your aunt or uncle', example: 'My cousin is my best friend.' },
      { word: 'take care of', mn: 'асрах, халамжлах', def: 'to look after someone', example: 'I take care of my little sister.' },
      { word: 'get on well', mn: 'сайн ойлголцох', def: 'to have a good relationship', example: 'I get on well with my brother.' },
      { word: 'support', mn: 'дэмжих', def: 'to help and encourage', example: 'My friends always support me.' },
      { word: 'spend time', mn: 'цагийг өнгөрөөх', def: 'to be together doing something', example: 'We spend time together on Sundays.' },
    ],
    questions: [
      'How many people are there in your family?',
      'Who do you get on well with? Why?',
      'What do you do together with your family at weekends?',
      'Who is your best friend? What is he or she like?',
      'How do your friends support you?',
      'What is a special family tradition you have?',
    ],
    starters: ['There are … people in my family.', 'I get on well with … because …', 'At weekends, we usually …', 'My best friend is …', 'A special tradition in my family is …'],
    game: {
      title: 'Family Quiz',
      instructions: 'Choose the correct answer.',
      items: [
        { q: 'My mother\'s mother is my …', options: ['aunt', 'grandmother', 'cousin', 'sister'], answer: 1 },
        { q: '"Ах дүү, эгч дүү" in English is …', options: ['parents', 'siblings', 'cousins', 'friends'], answer: 1 },
        { q: 'There ___ five people in my family.', options: ['is', 'am', 'are', 'be'], answer: 2 },
        { q: 'My brother ___ football every day.', options: ['play', 'plays', 'playing', 'to play'], answer: 1 },
        { q: 'A friend who helps you ___ you.', options: ['supports', 'forgets', 'shouts', 'loses'], answer: 0 },
      ],
    },
    pairWork: {
      title: 'Family tree talk',
      instructions: 'Draw a simple family tree. Explain it to your partner and answer their questions.',
      lines: [
        { speaker: 'A', text: 'How many people are there in your family?' },
        { speaker: 'B', text: 'There are five: my parents, my two sisters and me.' },
        { speaker: 'A', text: 'Are you the oldest?' },
        { speaker: 'B', text: 'No, I\'m the youngest! What about you?' },
        { speaker: 'A', text: 'I\'m an only child, but my cousin is like my brother.' },
        { speaker: 'B', text: 'That\'s nice. What do you do together?' },
      ],
    },
    rolePlay: {
      title: 'Tsagaan Sar visit',
      scenario: 'It is Tsagaan Sar. A friend visits your family for the first time. Introduce your family members and talk together.',
      roles: [
        { name: 'Host', task: 'Introduce 3 family members and say something about each person.' },
        { name: 'Guest friend', task: 'Greet everyone politely and ask 2 questions about the family.' },
      ],
      phrases: ['This is my grandmother.', 'Nice to meet you!', 'Please come in.', 'What does your father do?', 'Your family is so kind!'],
    },
    shadowing: {
      instructions: 'Listen and repeat each sentence with the speaker.',
      lines: ['There are four people in my family.', 'My grandparents live in the countryside.', 'I get on well with my sister.', 'My friends always support me.', 'Family and friends make me happy.'],
      mediaUrl: '',
    },
    creative: { title: 'Thank-you message', instructions: 'Write a short thank-you message (5–6 sentences) to a family member or a friend. Say why they are important to you. Read it aloud and record it.' },
    instructions: 'Learn the family words, answer the questions, talk about your family tree with a partner and record your thank-you message.',
    criteria: ['I can name family members in English.', 'I can describe a family member or friend.', 'I can say what we do together.', 'I can explain why they are important to me.'],
  };

  // aliases
  T['my favourite movie'] = T['my favorite movie'];
  T['my hobbies and interests'] = T['my hobbies'];
  T['my future dreams'] = T['my future dream'];

  function generic(title, level) {
    const t = title.trim() || 'Our Topic';
    const low = t.replace(/^my\s+/i, '').toLowerCase();
    return {
      emoji: '💬', cover: 3,
      goal: 'Students can speak for 1 minute about "' + t + '" using topic words and full sentences.',
      description: '"' + t + '" сэдвийн хүрээнд сурагчид шинэ үг сурч, асуултад бүтэн өгүүлбэрээр хариулж, хосоороо ярилцана.',
      intro: 'Today\'s topic is "' + t + '"! 💬 Think about your own life: what do you know, what do you like and what is interesting about ' + low + '? Let\'s learn some useful words and share our ideas in English.',
      vocab: [
        { word: 'favourite', mn: 'хамгийн дуртай', def: 'the one you like the most', example: 'My favourite thing about ' + low + ' is …' },
        { word: 'describe', mn: 'тайлбарлах, дүрслэх', def: 'to say what something is like', example: 'Can you describe it?' },
        { word: 'because', mn: 'учир нь', def: 'used to give a reason', example: 'I like it because it is fun.' },
        { word: 'important', mn: 'чухал', def: 'it matters a lot', example: 'It is important for me.' },
        { word: 'experience', mn: 'туршлага', def: 'something that happened to you', example: 'I had a great experience.' },
        { word: 'opinion', mn: 'санал бодол', def: 'what you think', example: 'In my opinion, it is interesting.' },
      ],
      questions: [
        'What do you know about ' + low + '?',
        'What do you like about ' + low + '? Why?',
        'Can you describe one example?',
        'Tell us about your own experience.',
        'What is your opinion about ' + low + '?',
      ],
      starters: ['I think …', 'I like … because …', 'For example, …', 'In my opinion, …', 'One day I …'],
      game: {
        title: 'Quick Quiz',
        instructions: 'Choose the correct answer.',
        items: [
          { q: '"Учир нь" in English is …', options: ['because', 'but', 'and', 'so'], answer: 0 },
          { q: 'In my ___, it is interesting.', options: ['opinion', 'describe', 'because', 'favourite'], answer: 0 },
          { q: 'I ___ it very much.', options: ['likes', 'like', 'liking', 'to like'], answer: 1 },
          { q: '"Чухал" in English is …', options: ['important', 'experience', 'favourite', 'describe'], answer: 0 },
        ],
      },
      pairWork: {
        title: 'Talk with a partner',
        instructions: 'Ask and answer the speaking questions with your partner.',
        lines: [
          { speaker: 'A', text: 'What do you think about ' + low + '?' },
          { speaker: 'B', text: 'I think it is very interesting.' },
          { speaker: 'A', text: 'Why?' },
          { speaker: 'B', text: 'Because I can learn new things. What about you?' },
        ],
      },
      rolePlay: {
        title: 'Radio interview',
        scenario: 'A radio host interviews a student about "' + t + '".',
        roles: [
          { name: 'Radio host', task: 'Ask 3 questions about the topic.' },
          { name: 'Guest', task: 'Answer with full sentences and give examples.' },
        ],
        phrases: ['Welcome to our show!', 'Can you tell us about …?', 'That\'s interesting!', 'For example, …'],
      },
      shadowing: {
        instructions: 'Listen and repeat each sentence together with the speaker.',
        lines: ['Today we are talking about ' + low + '.', 'I think it is really interesting.', 'Let me tell you why.', 'Thank you for listening!'],
        mediaUrl: '',
      },
      creative: { title: 'Mini presentation', instructions: 'Prepare a 1-minute mini presentation about "' + t + '". Use 3 new words and give one example from your life. Record it.' },
      instructions: 'Learn the words, answer the questions, practise with a partner and record your mini presentation.',
      criteria: ['I speak for about 1 minute.', 'I use full sentences.', 'I give a reason and an example.', 'I use 3 new words.'],
    };
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  window.AITemplates = {
    has(title) { return !!T[String(title || '').trim().toLowerCase()]; },
    get(title, level) {
      const key = String(title || '').trim().toLowerCase();
      return clone(T[key] || generic(title, level));
    },
    examples: ['My Dream School', 'My Hobbies', 'My Best Friend', 'My Favorite Movie', 'My Future Dream'],
    keys() { return Object.keys(T); },
  };
})();
