/* =========================================================
   SPEAK UP! Picture-book library — original A1–A2 stories written for
   the club (free to use, no copyright restrictions). Pictures are drawn
   with StoryArt (assets/js/storyart.js).
   ========================================================= */
(function () {
  const BY = 'SPEAK UP! зурагт номын сан';
  const B = (id, o) => Object.assign({ id, kind: 'picturebook', status: 'published', author: BY, audioUrl: '', text: '', teacherId: 't-anna', library: true }, o);

  window.LIBRARY_BOOKS = [
    B('bk-bobo', {
      title: "Where Is Bobo's Ball?", emoji: '🐶', cover: 0, level: 'A1', xp: 20,
      intro: 'Bobo the little dog cannot find his red ball. Can you help him?',
      coverArt: { bg: 'meadow', items: [['flower', 70, 230, 1.1, { color: '#ff8ab8' }], ['dog', 210, 228, 1.6, { mood: 'happy' }], ['ball', 300, 228, 1.4, {}], ['flower', 350, 236, 1, { color: '#ffd34d' }]] },
      pages: [
        { text: 'This is Bobo. Bobo is a little brown dog. He has a red ball.', art: { bg: 'meadow', items: [['dog', 180, 230, 1.6, { mood: 'happy' }], ['ball', 280, 230, 1.4, {}], ['flower', 60, 236, 1, { color: '#ff8ab8' }]] } },
        { text: 'Oh no! Where is the red ball? Bobo is sad.', art: { bg: 'meadow', items: [['dog', 200, 230, 1.7, { mood: 'sad' }], ['flower', 330, 236, 1, { color: '#ffd34d' }]] } },
        { text: 'Is it under the tree? No, it is not. A bird is in the tree.', art: { bg: 'park', items: [['tree', 110, 225, 1.5, {}], ['bird', 120, 105, 1.2, {}], ['dog', 280, 232, 1.4, { mood: 'wow' }]] } },
        { text: 'Is it in the flowers? No! The flowers are yellow and pink.', art: { bg: 'meadow', items: [['flower', 90, 236, 1.4, { color: '#ffd34d' }], ['flower', 130, 240, 1.2, { color: '#ff8ab8' }], ['flower', 170, 236, 1.3, { color: '#ffd34d' }], ['dog', 290, 232, 1.4, { mood: 'sad' }]] } },
        { text: 'Is it under the bed? Yes! Here it is!', art: { bg: 'room', items: [['bed', 150, 230, 1.6, {}], ['ball', 150, 226, 1.1, {}], ['dog', 300, 232, 1.4, { mood: 'wow' }]] } },
        { text: 'Bobo is happy. He plays with Tuya in the sun. Woof, woof!', art: { bg: 'meadow', items: [['kid', 130, 236, 1.3, { color: '#ff7a8a', wave: true }], ['ball', 205, 200, 1.2, {}], ['dog', 280, 232, 1.4, { mood: 'happy' }], ['heart', 210, 120, 1, {}]] } },
      ],
      vocab: [{ word: 'little', mn: 'жижиг, бяцхан' }, { word: 'sad', mn: 'гунигтай' }, { word: 'under', mn: '… доор' }, { word: 'tree', mn: 'мод' }, { word: 'flowers', mn: 'цэцэгс' }, { word: 'bed', mn: 'ор' }, { word: 'happy', mn: 'баяртай' }],
      quiz: [
        { q: "What colour is Bobo's ball?", options: ['Red', 'Blue', 'Green', 'Yellow'], answer: 0 },
        { q: 'Where is the ball?', options: ['Under the tree', 'In the flowers', 'Under the bed', 'In a box'], answer: 2 },
        { q: 'What is in the tree?', options: ['A cat', 'A bird', 'A ball', 'Tuya'], answer: 1 },
        { q: 'Who plays with Bobo?', options: ['Grandma', 'A bird', 'Tuya', 'A robot'], answer: 2 },
      ],
      questions: ['Do you have a pet? What is it like?', 'What do you like to play with?'],
    }),

    B('bk-camel', {
      title: 'The Little Camel in the Gobi', emoji: '🐫', cover: 5, level: 'A1+', xp: 20,
      intro: 'Meet Tumee, a little Bactrian camel who lives in the Gobi Desert.',
      coverArt: { bg: 'gobi', items: [['camel', 150, 236, 1.2, {}], ['camel', 280, 236, .8, { mood: 'happy' }]] },
      pages: [
        { text: 'Tumee is a little camel. He lives in the Gobi Desert with his mother.', art: { bg: 'gobi', items: [['camel', 140, 236, 1.25, {}], ['camel', 290, 236, .8, { mood: 'happy' }]] } },
        { text: 'The Gobi is big and hot in summer. There is a lot of sand.', art: { bg: 'gobi', items: [['camel', 220, 236, .9, { mood: 'wow' }]] } },
        { text: 'Tumee has two humps. His mother has two humps too. They are Bactrian camels.', art: { bg: 'gobi', items: [['camel', 150, 236, 1.25, { mood: 'happy' }], ['camel', 300, 236, .85, { mood: 'happy' }], ['star', 300, 120, 1, {}]] } },
        { text: 'Every morning, a girl called Saraa gives Tumee water.', art: { bg: 'gobi', items: [['ger', 80, 226, 1, {}], ['kid', 200, 236, 1.2, { color: '#2f8be4' }], ['bowl', 232, 180, 1.1, {}], ['camel', 330, 236, .85, { mood: 'happy', flip: true }]] } },
        { text: 'At night, the desert is cold. Tumee looks at the stars.', art: { bg: 'gobinight', items: [['camel', 200, 236, .95, { mood: 'wow' }]] } },
        { text: "Tumee is strong. One day he will carry things for Saraa's family.", art: { bg: 'gobi', items: [['kid', 120, 236, 1.2, { color: '#2f8be4', wave: true }], ['camel', 270, 236, 1.1, { mood: 'happy' }], ['heart', 190, 110, .9, {}]] } },
      ],
      vocab: [{ word: 'desert', mn: 'цөл' }, { word: 'hot', mn: 'халуун' }, { word: 'sand', mn: 'элс' }, { word: 'humps', mn: 'бөх (тэмээний)' }, { word: 'cold', mn: 'хүйтэн' }, { word: 'strong', mn: 'хүчтэй' }, { word: 'carry', mn: 'зөөх, үүрэх' }],
      quiz: [
        { q: 'Where does Tumee live?', options: ['In the Gobi Desert', 'In the city', 'In the forest', 'In the sea'], answer: 0 },
        { q: 'How many humps does Tumee have?', options: ['One', 'Two', 'Three', 'None'], answer: 1 },
        { q: 'What does Saraa give Tumee?', options: ['Milk', 'Water', 'A ball', 'A book'], answer: 1 },
        { q: 'What does Tumee look at at night?', options: ['The sun', 'The stars', 'The TV', 'The river'], answer: 1 },
      ],
      questions: ['Have you ever seen a camel? Where?', 'What animals live in Mongolia? Name three.'],
    }),

    B('bk-tuya', {
      title: "Tuya's Busy Day", emoji: '⏰', cover: 0, level: 'A1+', xp: 20,
      intro: 'From morning to night — follow Tuya through her busy school day.',
      coverArt: { bg: 'school', items: [['kid', 200, 238, 1.4, { color: '#ff7a8a', wave: true }], ['book', 300, 236, 1.2, {}]] },
      pages: [
        { text: "Tuya gets up at seven o'clock. She brushes her teeth and washes her face.", art: { bg: 'room', items: [['clock', 300, 120, 1.2, {}], ['kid', 170, 238, 1.4, { color: '#ff7a8a', mood: 'wow' }]] } },
        { text: 'She has breakfast with her family. She drinks milk tea and eats bread.', art: { bg: 'room', items: [['grandma', 110, 238, 1.2, { mood: 'happy' }], ['kid', 230, 238, 1.3, { color: '#ff7a8a' }], ['bowl', 300, 196, 1.3, {}]] } },
        { text: "At eight o'clock, she goes to school. Her favourite lesson is English.", art: { bg: 'school', items: [['kid', 200, 238, 1.4, { color: '#ff7a8a', wave: true }]] } },
        { text: 'After school, she plays basketball with her friend Bat.', art: { bg: 'park', items: [['kid', 120, 238, 1.3, { color: '#ff7a8a' }], ['ball', 200, 160, 1.3, { color: '#ff7a1a' }], ['kid', 280, 238, 1.3, { boy: true, color: '#2f8be4', wave: true }]] } },
        { text: 'In the evening, she does her homework and reads a book.', art: { bg: 'room', items: [['kid', 170, 238, 1.4, { color: '#ff7a8a' }], ['book', 250, 200, 1.4, {}]] } },
        { text: "At ten o'clock, she goes to bed. Good night, Tuya!", art: { bg: 'night', items: [['bed', 200, 236, 1.7, {}], ['kid', 150, 196, .55, { color: '#ff7a8a', closed: true }], ['star', 90, 120, .9, {}]] } },
      ],
      vocab: [{ word: 'gets up', mn: 'босох' }, { word: 'brushes', mn: '(шүдээ) угаах' }, { word: 'breakfast', mn: 'өглөөний цай' }, { word: 'favourite', mn: 'хамгийн дуртай' }, { word: 'homework', mn: 'гэрийн даалгавар' }, { word: 'evening', mn: 'орой' }],
      quiz: [
        { q: 'What time does Tuya get up?', options: ['Six', 'Seven', 'Eight', 'Ten'], answer: 1 },
        { q: 'What does she drink for breakfast?', options: ['Juice', 'Milk tea', 'Coffee', 'Water'], answer: 1 },
        { q: 'What is her favourite lesson?', options: ['Maths', 'Art', 'English', 'Music'], answer: 2 },
        { q: 'What does she do in the evening?', options: ['Plays football', 'Watches TV', 'Does her homework and reads', 'Goes shopping'], answer: 2 },
      ],
      questions: ['What time do you get up?', 'Tell us about your day in 3 sentences.'],
    }),

    B('bk-grandma', {
      title: "Grandma's Ger", emoji: '🏕️', cover: 3, level: 'A2', xp: 25,
      intro: 'Every summer Anu visits her grandma in the countryside.',
      coverArt: { bg: 'steppe', items: [['ger', 130, 226, 1.3, {}], ['grandma', 260, 236, 1.2, { mood: 'happy' }], ['kid', 320, 236, 1, { color: '#7a3ee6', wave: true }]] },
      pages: [
        { text: 'Every summer, Anu visits her grandma in the countryside. Grandma lives in a white ger.', art: { bg: 'steppe', items: [['ger', 140, 226, 1.3, {}], ['grandma', 270, 236, 1.2, { mood: 'happy' }], ['kid', 330, 236, 1, { color: '#7a3ee6', wave: true }]] } },
        { text: 'Inside the ger, it is warm and cosy. There is a stove in the middle.', art: { bg: 'gerin', items: [['stove', 200, 232, 1.3, {}], ['grandma', 100, 238, 1.1, {}], ['kid', 300, 238, 1.1, { color: '#7a3ee6' }]] } },
        { text: 'In the morning, Anu helps Grandma with the sheep and goats.', art: { bg: 'steppe', items: [['sheep', 90, 232, 1.2, {}], ['sheep', 170, 238, 1, {}], ['kid', 250, 238, 1.15, { color: '#7a3ee6', wave: true }], ['grandma', 330, 238, 1.1, {}]] } },
        { text: 'Grandma makes delicious milk tea and buuz. Anu loves her cooking.', art: { bg: 'gerin', items: [['grandma', 130, 238, 1.2, { mood: 'happy' }], ['bowl', 210, 200, 1.4, {}], ['kid', 290, 238, 1.15, { color: '#7a3ee6', mood: 'wow' }], ['heart', 290, 110, .8, {}]] } },
        { text: '"The sky is so big here!" says Anu. At night, they look at the stars together.', art: { bg: 'night', items: [['ger', 110, 228, 1.1, {}], ['grandma', 250, 238, 1.05, {}], ['kid', 310, 238, .95, { color: '#7a3ee6', mood: 'wow' }]] } },
        { text: 'At the end of summer, Anu hugs Grandma. "I\'ll come back next year!"', art: { bg: 'steppe', items: [['grandma', 170, 238, 1.2, { mood: 'happy' }], ['kid', 230, 238, 1.05, { color: '#7a3ee6', wave: true }], ['heart', 200, 100, 1.1, {}]] } },
      ],
      vocab: [{ word: 'countryside', mn: 'хөдөө' }, { word: 'warm', mn: 'дулаан' }, { word: 'cosy', mn: 'тухтай, жаргалтай' }, { word: 'stove', mn: 'зуух' }, { word: 'sheep', mn: 'хонь' }, { word: 'delicious', mn: 'амттай' }, { word: 'hugs', mn: 'тэврэх' }],
      quiz: [
        { q: 'Where does Grandma live?', options: ['In a flat', 'In a ger', 'In a hotel', 'In a school'], answer: 1 },
        { q: 'What is in the middle of the ger?', options: ['A TV', 'A stove', 'A tree', 'A car'], answer: 1 },
        { q: 'What does Anu help with?', options: ['The sheep and goats', 'The car', 'Homework', 'Shopping'], answer: 0 },
        { q: 'When does Anu visit Grandma?', options: ['Every winter', 'Every summer', 'Every week', 'Never'], answer: 1 },
      ],
      questions: ['Do you visit the countryside? What do you do there?', 'What is your favourite food that your family makes?'],
    }),

    B('bk-leopard', {
      title: 'The Snow Leopard and the Moon', emoji: '🐆', cover: 4, level: 'A2', xp: 25,
      intro: 'High in the Altai Mountains, a shy snow leopard dreams of catching the moon.',
      coverArt: { bg: 'snownight', items: [['leopard', 200, 236, 1.4, { mood: 'wow' }]] },
      pages: [
        { text: 'High in the Altai Mountains lives a snow leopard called Irbis. Her fur is grey with black spots.', art: { bg: 'snow', items: [['leopard', 200, 236, 1.45, { mood: 'happy' }]] } },
        { text: 'Snow leopards are very shy. People rarely see them.', art: { bg: 'snow', items: [['leopard', 300, 236, 1.05, { mood: 'wow', flip: true }]] } },
        { text: 'Irbis has a long, thick tail. She wraps it around her body to stay warm.', art: { bg: 'snow', items: [['leopard', 200, 232, 1.5, { pose: 'sleep' }]] } },
        { text: 'One night, Irbis sees a big, round moon. "Can I catch it?" she wonders.', art: { bg: 'snownight', items: [['leopard', 180, 236, 1.4, { mood: 'wow' }]] } },
        { text: 'She jumps from rock to rock, higher and higher. But the moon is always far away.', art: { bg: 'snownight', items: [['leopard', 230, 190, 1.2, { mood: 'happy' }], ['star', 120, 90, .8, {}]] } },
        { text: 'Finally, she curls up and smiles. "The moon is my night light," she says.', art: { bg: 'snownight', items: [['leopard', 190, 234, 1.5, { pose: 'sleep' }], ['heart', 280, 130, .8, { color: '#fff6c8' }]] } },
      ],
      vocab: [{ word: 'mountains', mn: 'уулс' }, { word: 'fur', mn: 'үс, ноос (амьтны)' }, { word: 'spots', mn: 'толбо' }, { word: 'shy', mn: 'ичимхий' }, { word: 'rarely', mn: 'ховор, бараг үгүй' }, { word: 'tail', mn: 'сүүл' }, { word: 'wonders', mn: 'гайхан бодох' }],
      quiz: [
        { q: 'Where does Irbis live?', options: ['In the Gobi', 'In the Altai Mountains', 'In the sea', 'In the city'], answer: 1 },
        { q: 'What colour is her fur?', options: ['Orange', 'Grey with black spots', 'All white', 'Brown'], answer: 1 },
        { q: 'Why does she wrap her tail around her body?', options: ['To stay warm', 'To play', 'To run fast', 'To swim'], answer: 0 },
        { q: 'What does Irbis want to catch?', options: ['A fish', 'The sun', 'The moon', 'A bird'], answer: 2 },
      ],
      questions: ['Why do you think snow leopards are shy?', 'What would you like to "catch" one day? (your dream)'],
    }),

    B('bk-robot', {
      title: 'The Robot Who Wanted to Sing', emoji: '🤖', cover: 1, level: 'A2', xp: 25,
      intro: 'Beep the school robot has a secret dream — and good friends to help him.',
      coverArt: { bg: 'stage', items: [['robot', 200, 238, 1.5, { wave: true }], ['notes', 290, 130, 1.2, { color: '#ffd34d' }]] },
      pages: [
        { text: 'In a small school there is a robot called Beep. Beep can count, clean and carry books.', art: { bg: 'school', items: [['robot', 200, 238, 1.5, {}], ['book', 290, 200, 1.1, {}]] } },
        { text: 'But Beep has a secret dream. He wants to sing!', art: { bg: 'school', items: [['robot', 200, 238, 1.5, { mood: 'wow' }], ['notes', 290, 120, 1, {}], ['heart', 120, 110, .8, {}]] } },
        { text: 'When Beep tries to sing, he only says "Beep! Boop! Beep!" The children laugh.', art: { bg: 'school', items: [['kid', 90, 238, 1.15, { color: '#ff7a8a' }], ['robot', 200, 238, 1.4, { mood: 'sad' }], ['kid', 310, 238, 1.15, { boy: true, color: '#2f8be4' }]] } },
        { text: 'Tuya says, "Don\'t give up, Beep. Let\'s practise together every day."', art: { bg: 'school', items: [['kid', 140, 238, 1.3, { color: '#ff7a8a', wave: true }], ['robot', 260, 238, 1.4, { mood: 'happy' }]] } },
        { text: 'On the school concert day, Beep stands on the stage. He is nervous.', art: { bg: 'stage', items: [['robot', 200, 238, 1.5, { mood: 'wow' }]] } },
        { text: 'Beep sings, "Hello, friends!" Everyone claps. Practice makes progress!', art: { bg: 'stage', items: [['robot', 200, 238, 1.5, { wave: true }], ['notes', 290, 120, 1.1, { color: '#ffd34d' }], ['heart', 110, 120, 1, {}], ['kid', 330, 245, .9, { color: '#ff7a8a', wave: true }]] } },
      ],
      vocab: [{ word: 'count', mn: 'тоолох' }, { word: 'secret', mn: 'нууц' }, { word: 'dream', mn: 'мөрөөдөл' }, { word: 'laugh', mn: 'инээх' }, { word: 'give up', mn: 'бууж өгөх' }, { word: 'nervous', mn: 'сандарсан, догдолсон' }, { word: 'claps', mn: 'алга ташах' }],
      quiz: [
        { q: 'What is Beep?', options: ['A dog', 'A robot', 'A teacher', 'A bird'], answer: 1 },
        { q: "What is Beep's dream?", options: ['To sing', 'To fly', 'To swim', 'To cook'], answer: 0 },
        { q: 'Who helps Beep?', options: ['Tuya', 'Grandma', 'A camel', 'Nobody'], answer: 0 },
        { q: 'What does everyone do at the end?', options: ['Laugh', 'Cry', 'Clap', 'Sleep'], answer: 2 },
      ],
      questions: ['What is your secret dream?', 'When did a friend help you? What happened?'],
    }),
  ];

  // Free online libraries (checked October 2026)
  window.FREE_LIBRARIES = [
    { title: 'StoryWeaver', url: 'https://storyweaver.org.in/', note: 'Pratham Books · мянга мянган зурагт ном · Level 1–4 · CC BY 4.0 нээлттэй лиценз' },
    { title: 'LearnEnglish Kids — Short stories', url: 'https://learnenglishkids.britishcouncil.org/listen-watch/short-stories', note: 'British Council · англи хэл суралцагч хүүхдэд зориулсан видео өгүүллэг, дасгал' },
    { title: 'Global Digital Library', url: 'https://digitallibrary.io/', note: 'Нээлттэй лицензтэй анхан шатны уншлагын номууд · онлайн / PDF' },
    { title: 'Oxford Owl — Free eBook Library', url: 'https://home.oxfordowl.co.uk/books/free-ebooks', note: '100+ үнэгүй eBook · 3–11 нас · үнэгүй бүртгэл шаардана' },
    { title: 'Unite for Literacy', url: 'https://www.uniteforliteracy.com/', note: 'Энгийн зурагт номууд · чангаар уншиж өгдөг' },
  ];
})();
