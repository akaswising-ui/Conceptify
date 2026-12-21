import { extendedLanguageTracks } from './languages/extendedCatalog.js';

export const featuredCourses = [
  { id: 'ai', title: 'Intro to AI', subtitle: 'Understand how intelligent systems learn.', detail: 'Explore models, patterns and responsible AI.', progressKey: 'ai', icon: '✳', tone: 'violet', duration: '8 lessons' },
  { id: 'math', title: 'Advanced Maths', subtitle: 'Build confidence with numbers and patterns.', detail: 'Practice algebra, geometry and problem solving.', progressKey: 'math', icon: '∑', tone: 'blue', duration: '12 lessons' },
  { id: 'chinese', title: 'Chinese Level HSK1', subtitle: 'Learn your first Mandarin words and phrases.', detail: 'Characters, pronunciation and everyday greetings.', progressKey: 'chinese', icon: '文', tone: 'rose', duration: '10 lessons' },
  { id: 'python', title: 'Python Basics', subtitle: 'Learn to think like a programmer.', detail: 'Variables, conditions, loops and functions.', progressKey: 'python', icon: '</>', tone: 'green', duration: '9 lessons' }
];

const baseLanguageTracks = [
  { id: 'chinese', name: 'Chinese (Simplified)', level: 'HSK 1', native: '简体中文', tone: 'rose', description: 'Mandarin vocabulary, simplified Hanzi, pinyin and tones.' },
  { id: 'chinese-traditional', name: 'Chinese (Traditional)', level: 'HSK 1', native: '繁體中文', tone: 'rose', description: 'Mandarin vocabulary, traditional Hanzi, pinyin and tones.' },
  { id: 'english', name: 'English', level: 'Starter', native: 'EN', tone: 'blue', description: 'Useful words, grammar and everyday sentence patterns.' },
  { id: 'hindi', name: 'Hindi', level: 'Basics', native: 'हिंदी', tone: 'green', description: 'Vocabulary, Devanagari reading and sentence practice.' },
  { id: 'japanese', name: 'Japanese', level: 'Starter', native: '日本語', tone: 'rose', description: 'Hiragana, useful phrases and beginner sentence patterns.' },
  { id: 'korean', name: 'Korean', level: 'Starter', native: '한국어', tone: 'violet', description: 'Hangul, greetings, vocabulary and basic sentences.' },
  { id: 'spanish', name: 'Spanish', level: 'A1', native: 'ES', tone: 'amber', description: 'Greetings, people, places and everyday phrases.' },
  { id: 'french', name: 'French', level: 'A1', native: 'FR', tone: 'violet', description: 'First phrases, vocabulary and pronunciation.' },
  { id: 'sanskrit', name: 'Sanskrit', level: 'Basics', native: 'संस्कृतम्', tone: 'amber', description: 'Foundational vocabulary, grammar and meanings.' },
  { id: 'urdu', name: 'Urdu', level: 'Starter', native: 'اردو', tone: 'green', description: 'Urdu script, useful phrases and everyday vocabulary.' },
  { id: 'bengali', name: 'Bengali', level: 'Starter', native: 'বাংলা', tone: 'amber', description: 'Bengali script, greetings and sentence practice.' },
  { id: 'tai', name: 'Central Thai', level: 'Starter', native: 'ไทย', tone: 'blue', description: 'A beginner Central Thai course covering Thai script, tones and everyday phrases.' },
  { id: 'marathi', name: 'Marathi', level: 'Starter', native: 'मराठी', tone: 'green', description: 'Marathi vocabulary, Devanagari reading and daily phrases.' }
];

const allLanguageTracks = new Map(
  [...baseLanguageTracks, ...extendedLanguageTracks].map((track) => [track.id, track])
);

export const languageCatalogOrder = Object.freeze([
  'english', 'hindi', 'chinese', 'chinese-traditional',
  'japanese', 'korean', 'spanish', 'french', 'german', 'italian',
  'portuguese', 'russian', 'arabic', 'dutch', 'turkish', 'greek',
  'hebrew', 'vietnamese', 'indonesian', 'swahili', 'ukrainian',
  'polish', 'irish', 'welsh', 'danish', 'swedish', 'norwegian',
  'finnish', 'czech', 'hungarian', 'romanian', 'sanskrit', 'urdu',
  'bengali', 'tai', 'marathi', 'tamil', 'telugu', 'gujarati', 'punjabi'
]);

export const languageTracks = languageCatalogOrder.map((id, index) => {
  const track = allLanguageTracks.get(id);
  if (!track) {
    throw new Error('Language catalogue is missing required course: ' + id);
  }
  return { ...track, catalogNumber: index + 1 };
});

if (languageTracks.length !== allLanguageTracks.size) {
  throw new Error('Language catalogue order does not include every available course.');
}

export const languageDrills = {
  chinese: [
    { type: 'tiles', prompt: 'Build the Mandarin greeting for “Hello”.', answer: '你好', tiles: ['你', '好', '我', '是'], explanation: '你好 (nǐ hǎo) is a common greeting. The third tone on nǐ changes the pitch contour.' },
    { type: 'choice', prompt: 'What does 谢谢 (xièxie) mean?', options: ['Goodbye', 'Thank you', 'Good night', 'Please'], answer: 'Thank you', explanation: '谢谢 means “thank you”.' },
    { type: 'choice', prompt: 'Choose the Mandarin word for “I”.', options: ['你', '他', '我', '她'], answer: '我', explanation: '我 (wǒ) means “I” or “me”.' }
  ],
  english: [
    { type: 'choice', prompt: 'Choose the correct past tense of “go”.', options: ['Goed', 'Went', 'Going', 'Goes'], answer: 'Went', explanation: '“Went” is the simple past form of “go”.' },
    { type: 'choice', prompt: 'Which sentence is a question?', options: ['I like books.', 'The sky is blue.', 'Where are you going?', 'She is reading.'], answer: 'Where are you going?', explanation: 'A question asks for information and ends with a question mark.' }
  ],
  spanish: [
    { type: 'choice', prompt: 'How do you say “Hello” in Spanish?', options: ['Gracias', 'Hola', 'Adiós', 'Por favor'], answer: 'Hola', explanation: 'Hola means “hello”.' },
    { type: 'choice', prompt: 'What does “gracias” mean?', options: ['Please', 'Good morning', 'Thank you', 'Goodbye'], answer: 'Thank you', explanation: 'Gracias means “thank you”.' }
  ],
  french: [
    { type: 'choice', prompt: 'Choose the French word for “Thank you”.', options: ['Bonjour', 'Merci', 'Bonsoir', 'Salut'], answer: 'Merci', explanation: 'Merci means “thank you”.' },
    { type: 'choice', prompt: 'What does “bonjour” mean?', options: ['Hello / good day', 'Please', 'Goodbye', 'Sorry'], answer: 'Hello / good day', explanation: 'Bonjour is a common daytime greeting.' }
  ],
  japanese: [
    { type: 'tiles', prompt: 'Build the Japanese phrase for “Thank you”.', answer: 'ありがとう', tiles: ['あり', 'が', 'とう', 'こんにちは'], explanation: 'ありがとう (arigatō) means “thank you”.' },
    { type: 'choice', prompt: 'What does “こんにちは” mean?', options: ['Good night', 'Hello', 'Thank you', 'Goodbye'], answer: 'Hello', explanation: 'こんにちは (konnichiwa) is a daytime greeting.' }
  ],
  hindi: [
    { type: 'choice', prompt: 'Which word means “knowledge” in Hindi?', options: ['जल', 'ज्ञान', 'घर', 'फल'], answer: 'ज्ञान', explanation: 'ज्ञान means knowledge or understanding.' },
    { type: 'choice', prompt: 'Choose the plural pronoun for “we”.', options: ['मैं', 'तुम', 'हम', 'वह'], answer: 'हम', explanation: 'हम means “we” or “us”.' }
  ],
  sanskrit: [
    { type: 'choice', prompt: 'What does “विद्या” mean?', options: ['Water', 'Knowledge', 'Friend', 'Book'], answer: 'Knowledge', explanation: 'विद्या means knowledge or learning.' },
    { type: 'choice', prompt: 'Choose the Sanskrit word for “water”.', options: ['फलम्', 'जलम्', 'गृहम्', 'पुस्तकम्'], answer: 'जलम्', explanation: 'जलम् is a Sanskrit word for water.' }
  ]
};

export const codingTracks = ['Python', 'JavaScript', 'HTML', 'CSS', 'Java', 'Logic'];
export const starterCode = {
  Python: 'def add(a, b):\n    return a + b\n\nprint(add(3, 4))',
  JavaScript: 'function add(a, b) {\n  return a + b;\n}\n\nconsole.log("add(3, 4) =", add(3, 4));',
  HTML: '<main class="card">\n  <h1>Hello, learner!</h1>\n  <p>My first web card.</p>\n  <button>Keep learning</button>\n</main>',
  CSS: '.card {\n  padding: 24px;\n  border-radius: 16px;\n  background: #ffffff;\n  color: #14253a;\n}',
  Java: 'public class Main {\n    public static void main(String[] args) {\n        int first = 3;\n        int second = 4;\n        System.out.println(first + second);\n    }\n}',
  Logic: 'START\n  READ a, b\n  IF a + b > 5\n    PRINT "Large sum"\n  ELSE\n    PRINT "Small sum"\n  END IF\nEND'
};

export const boardOptions = ['CBSE', 'ICSE', 'ISC', 'Haryana Board (HBSE)', 'UP Board', 'Maharashtra Board', 'Rajasthan Board', 'Other State Board'];
export const classOptions = ['6', '7', '8', '9', '10', '11', '12'];
export const subjectOptions = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Science', 'Social Science', 'History', 'Geography', 'Civics', 'Economics', 'English', 'Hindi', 'Sanskrit', 'Computer Science'];

const basicQuestions = {
  Mathematics: { prompt: 'What is 3/4 + 1/4?', options: ['1/2', '1', '2', '3/8'], answer: '1', explanation: 'The denominators are equal, so add the numerators: (3 + 1) / 4 = 1.' },
  Physics: { prompt: 'What is the SI unit of force?', options: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 'Newton', explanation: 'Force is measured in newtons (N).' },
  Chemistry: { prompt: 'What is the chemical formula of water?', options: ['CO₂', 'H₂O', 'O₂', 'NaCl'], answer: 'H₂O', explanation: 'A water molecule contains two hydrogen atoms and one oxygen atom.' },
  Biology: { prompt: 'Which organelle is known as the powerhouse of the cell?', options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Cell wall'], answer: 'Mitochondrion', explanation: 'Mitochondria release usable energy during cellular respiration.' },
  Science: { prompt: 'Which state of matter has a fixed volume and fixed shape?', options: ['Gas', 'Liquid', 'Solid', 'Plasma'], answer: 'Solid', explanation: 'A solid has a definite shape and volume.' },
  'Social Science': { prompt: 'Which document lays down the basic rules of government in India?', options: ['A novel', 'The Constitution', 'A newspaper', 'A timetable'], answer: 'The Constitution', explanation: 'The Constitution establishes the framework and basic principles of government.' },
  History: { prompt: 'Which source can help historians study the past?', options: ['Only guesses', 'Coins and inscriptions', 'Weather forecast', 'Traffic signs'], answer: 'Coins and inscriptions', explanation: 'Material sources such as coins and inscriptions provide evidence about earlier societies.' },
  Geography: { prompt: 'What does a map scale show?', options: ['The map title', 'The relation between map distance and ground distance', 'Only directions', 'The weather'], answer: 'The relation between map distance and ground distance', explanation: 'A map scale relates a measured distance on the map to the actual distance on the ground.' },
  Civics: { prompt: 'What is the main role of a constitution?', options: ['Set basic rules for governance', 'Predict rainfall', 'List sports scores', 'Describe planets'], answer: 'Set basic rules for governance', explanation: 'A constitution sets out core rules, institutions and rights in a political system.' },
  Economics: { prompt: 'What is a budget?', options: ['A plan for income and expenditure', 'A map', 'A poem', 'A type of soil'], answer: 'A plan for income and expenditure', explanation: 'A budget plans expected income and spending over a period.' },
  English: { prompt: 'Which word is an adjective in “The bright star shines”?', options: ['star', 'shines', 'bright', 'the'], answer: 'bright', explanation: 'Bright describes the noun “star”, so it is an adjective.' },
  Hindi: { prompt: '“सुंदर” शब्द किसका उदाहरण है?', options: ['संज्ञा', 'क्रिया', 'विशेषण', 'सर्वनाम'], answer: 'विशेषण', explanation: 'सुंदर किसी संज्ञा की विशेषता बताता है, इसलिए यह विशेषण है।' },
  Sanskrit: { prompt: 'What does “विद्या” mean?', options: ['Water', 'Knowledge', 'Friend', 'Book'], answer: 'Knowledge', explanation: 'विद्या means knowledge or learning.' },
  'Computer Science': { prompt: 'Which structure repeats a block while a condition is true?', options: ['Comment', 'Loop', 'Constant', 'String'], answer: 'Loop', explanation: 'A loop repeats instructions while its condition permits it.' }
};

const studyContent = Object.fromEntries(Object.entries(basicQuestions).map(([subject, question]) => {
  const generic = {
    chapters: subject === 'Mathematics' ? ['Number Systems', 'Fractions & Decimals', 'Algebra Basics', 'Geometry'] :
      subject === 'Physics' ? ['Motion', 'Force and Laws of Motion', 'Light', 'Electricity'] :
      subject === 'Chemistry' ? ['Matter and Its Nature', 'Atoms and Molecules', 'Elements and Compounds', 'Chemical Reactions'] :
      subject === 'Biology' ? ['Cell Structure', 'Life Processes', 'Plant Tissues', 'Human Body Systems'] :
      subject === 'English' ? ['Parts of Speech', 'Reading Comprehension', 'Tenses', 'Writing Skills'] :
      subject === 'Hindi' ? ['संज्ञा और सर्वनाम', 'क्रिया और काल', 'अपठित गद्यांश', 'लेखन कौशल'] :
      subject === 'Computer Science' ? ['Algorithms', 'Data and Variables', 'Conditions', 'Loops'] :
      ['Introduction', 'Key ideas', 'Examples', 'Revision questions'],
    notes: subject === 'Mathematics' ? 'Work from a known value, write each operation clearly, and check the result using the reverse operation.' :
      subject === 'Physics' ? 'Describe a physical quantity with its value and unit. Draw a labelled diagram when a question describes a process.' :
      subject === 'Chemistry' ? 'A chemical equation represents a reaction. Count each type of atom on both sides when checking whether it is balanced.' :
      subject === 'Biology' ? 'A cell is the basic structural and functional unit of life. Use labelled diagrams to revise organelles and their roles.' :
      'Read the chapter, identify its central idea, note important terms and compare examples. Match the material with your current board textbook.',
    formula: subject === 'Mathematics' ? ['Rectangle area = length × breadth', 'Rectangle perimeter = 2 × (length + breadth)', 'Speed = distance ÷ time'] :
      subject === 'Physics' ? ['Speed = distance ÷ time', 'Force = mass × acceleration', 'Work = force × displacement'] :
      subject === 'Chemistry' ? ['Water: H₂O', 'Carbon dioxide: CO₂', 'Common salt: NaCl'] :
      subject === 'Biology' ? ['Photosynthesis: carbon dioxide + water → glucose + oxygen', 'Cell → tissue → organ → organ system'] :
      ['Review key terms and definitions', 'Write one worked example', 'Summarise the chapter in your own words'],
    question
  };
  return [subject, generic];
}));

export { studyContent };

export const achievementCatalog = [
  { id: 'first-step', title: 'First Step', description: 'Complete your first learning activity.', icon: '◈', unlocked: (s) => s.completedActivities >= 1 },
  { id: 'streak-3', title: 'Three-day Spark', description: 'Build a three-day learning streak.', icon: '✦', unlocked: (s) => s.streak >= 3 },
  { id: 'xp-100', title: 'Century Club', description: 'Earn 100 XP.', icon: '⚡', unlocked: (s) => s.xp >= 100 },
  { id: 'code-1', title: 'Code Starter', description: 'Complete a coding challenge.', icon: '</>', unlocked: (s) => s.codingCompleted >= 1 },
  { id: 'language-1', title: 'Word Collector', description: 'Complete a language lesson.', icon: '文', unlocked: (s) => s.languageCompleted >= 1 },
  { id: 'board-1', title: 'Quiz Ready', description: 'Complete a school-board practice question.', icon: '✓', unlocked: (s) => s.boardCompleted >= 1 }
];
