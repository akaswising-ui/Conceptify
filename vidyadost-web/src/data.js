export const featuredCourses = [
  {
    id: 'ai',
    title: 'Intro to AI',
    subtitle: 'Understand how intelligent systems learn.',
    detail: 'Explore models, patterns and responsible AI.',
    progressKey: 'ai',
    icon: '✳',
    tone: 'violet',
    duration: '8 lessons'
  },
  {
    id: 'math',
    title: 'Advanced Maths',
    subtitle: 'Build confidence with numbers and patterns.',
    detail: 'Practice algebra, geometry and problem solving.',
    progressKey: 'math',
    icon: '∑',
    tone: 'blue',
    duration: '12 lessons'
  },
  {
    id: 'chinese',
    title: 'Chinese Level HSK1',
    subtitle: 'Learn your first Mandarin words and phrases.',
    detail: 'Characters, pronunciation and everyday greetings.',
    progressKey: 'chinese',
    icon: '文',
    tone: 'rose',
    duration: '10 lessons'
  },
  {
    id: 'python',
    title: 'Python Basics',
    subtitle: 'Learn to think like a programmer.',
    detail: 'Variables, conditions, loops and functions.',
    progressKey: 'python',
    icon: '</>',
    tone: 'green',
    duration: '9 lessons'
  }
];

export const languageTracks = [
  { id: 'chinese', name: 'Chinese', level: 'HSK 1', native: '中文', tone: 'rose', description: 'Characters and everyday phrases.' },
  { id: 'english', name: 'English', level: 'Starter', native: 'EN', tone: 'blue', description: 'Useful words and sentence patterns.' },
  { id: 'spanish', name: 'Spanish', level: 'A1', native: 'ES', tone: 'amber', description: 'Greetings, people and places.' },
  { id: 'french', name: 'French', level: 'A1', native: 'FR', tone: 'violet', description: 'First phrases and pronunciation.' },
  { id: 'japanese', name: 'Japanese', level: 'Starter', native: '日本語', tone: 'rose', description: 'Hiragana-friendly starter phrases.' },
  { id: 'hindi', name: 'Hindi & Sanskrit', level: 'Basics', native: 'हिंदी', tone: 'green', description: 'Hindi fluency and Sanskrit basics.' }
];

export const languageDrills = {
  chinese: [
    {
      type: 'tiles',
      prompt: 'Build the Mandarin greeting for “Hello”.',
      answer: '你好',
      tiles: ['你', '好', '我', '是'],
      explanation: '你好 (nǐ hǎo) is a common way to say hello.'
    },
    {
      type: 'choice',
      prompt: 'What does 谢谢 (xièxie) mean?',
      options: ['Goodbye', 'Thank you', 'Good night', 'Please'],
      answer: 'Thank you',
      explanation: '谢谢 means “thank you”.'
    },
    {
      type: 'choice',
      prompt: 'Choose the Mandarin word for “I”.',
      options: ['你', '他', '我', '她'],
      answer: '我',
      explanation: '我 (wǒ) means “I” or “me”.'
    }
  ],
  english: [
    {
      type: 'choice',
      prompt: 'Choose the correct past tense of “go”.',
      options: ['Goed', 'Went', 'Going', 'Goes'],
      answer: 'Went',
      explanation: '“Went” is the simple past form of “go”.'
    },
    {
      type: 'choice',
      prompt: 'Which sentence is a question?',
      options: ['I like books.', 'The sky is blue.', 'Where are you going?', 'She is reading.'],
      answer: 'Where are you going?',
      explanation: 'A question asks for information and ends with a question mark.'
    }
  ],
  spanish: [
    {
      type: 'choice',
      prompt: 'How do you say “Hello” in Spanish?',
      options: ['Gracias', 'Hola', 'Adiós', 'Por favor'],
      answer: 'Hola',
      explanation: 'Hola means “hello”.'
    },
    {
      type: 'choice',
      prompt: 'What does “gracias” mean?',
      options: ['Please', 'Good morning', 'Thank you', 'Goodbye'],
      answer: 'Thank you',
      explanation: 'Gracias means “thank you”.'
    }
  ],
  french: [
    {
      type: 'choice',
      prompt: 'Choose the French word for “Thank you”.',
      options: ['Bonjour', 'Merci', 'Bonsoir', 'Salut'],
      answer: 'Merci',
      explanation: 'Merci means “thank you”.'
    },
    {
      type: 'choice',
      prompt: 'What does “bonjour” mean?',
      options: ['Hello / good day', 'Please', 'Goodbye', 'Sorry'],
      answer: 'Hello / good day',
      explanation: 'Bonjour is a common daytime greeting.'
    }
  ],
  japanese: [
    {
      type: 'tiles',
      prompt: 'Build the Japanese phrase for “Thank you”.',
      answer: 'ありがとう',
      tiles: ['あり', 'が', 'とう', 'こんにちは'],
      explanation: 'ありがとう (arigatō) means “thank you”.'
    },
    {
      type: 'choice',
      prompt: 'What does “こんにちは” mean?',
      options: ['Good night', 'Hello', 'Thank you', 'Goodbye'],
      answer: 'Hello',
      explanation: 'こんにちは (konnichiwa) is a daytime greeting.'
    }
  ],
  hindi: [
    {
      type: 'choice',
      prompt: 'Which Sanskrit greeting is commonly used for “I bow to you”?',
      options: ['विद्या', 'नमस्ते', 'जलम्', 'गुरुः'],
      answer: 'नमस्ते',
      explanation: 'नमस्ते is a respectful greeting.'
    },
    {
      type: 'choice',
      prompt: 'What does “विद्या” mean?',
      options: ['Water', 'Knowledge', 'Friend', 'Book'],
      answer: 'Knowledge',
      explanation: 'विद्या means knowledge or learning.'
    }
  ]
};

export const codingTracks = ['Python', 'JavaScript', 'HTML / CSS', 'Logic'];

export const starterCode = {
  Python: 'def add(a, b):\n    return a + b\n\nprint(add(3, 4))',
  JavaScript: 'function add(a, b) {\n  return a + b;\n}\n\nconsole.log("add(3, 4) =", add(3, 4));',
  'HTML / CSS': '<main class="card">\n  <h1>Hello, learner!</h1>\n  <p>My first web card.</p>\n  <button>Keep learning</button>\n</main>',
  Logic: 'START\n  READ a, b\n  IF a + b > 5\n    PRINT "Large sum"\n  ELSE\n    PRINT "Small sum"\n  END IF\nEND'
};

export const boardOptions = [
  'CBSE',
  'ICSE / ISC',
  'Haryana Board (HBSE)',
  'UP Board',
  'Maharashtra Board',
  'Rajasthan Board'
];

export const classOptions = ['6', '7', '8', '9', '10', '11', '12'];

export const subjectOptions = [
  'Maths',
  'Physics',
  'Chemistry',
  'Biology',
  'Social Science',
  'English',
  'Hindi',
  'Computer Science'
];

export const studyContent = {
  Maths: {
    chapters: ['Number Systems', 'Fractions & Decimals', 'Algebra Basics', 'Geometry'],
    notes: 'Work from a known value, write each operation clearly, and check the result using the reverse operation.',
    formula: ['Rectangle area = length × breadth', 'Rectangle perimeter = 2 × (length + breadth)', 'Speed = distance ÷ time'],
    question: {
      prompt: 'What is 3/4 + 1/4?',
      options: ['1/2', '1', '2', '3/8'],
      answer: '1',
      explanation: 'The denominators are equal, so add the numerators: (3 + 1) / 4 = 1.'
    }
  },
  Physics: {
    chapters: ['Motion', 'Force and Laws of Motion', 'Light', 'Electricity'],
    notes: 'Describe a physical quantity with its value and unit. Draw a labelled diagram when a question describes a process.',
    formula: ['Speed = distance ÷ time', 'Force = mass × acceleration', 'Work = force × displacement'],
    question: {
      prompt: 'What is the SI unit of force?',
      options: ['Joule', 'Watt', 'Newton', 'Pascal'],
      answer: 'Newton',
      explanation: 'Force is measured in newtons (N).'
    }
  },
  Chemistry: {
    chapters: ['Matter and Its Nature', 'Atoms and Molecules', 'Elements and Compounds', 'Chemical Reactions'],
    notes: 'A chemical equation represents a reaction. Count each type of atom on both sides when checking whether it is balanced.',
    formula: ['Water: H₂O', 'Carbon dioxide: CO₂', 'Common salt: NaCl'],
    question: {
      prompt: 'What is the chemical formula of water?',
      options: ['CO₂', 'H₂O', 'O₂', 'NaCl'],
      answer: 'H₂O',
      explanation: 'A water molecule contains two hydrogen atoms and one oxygen atom.'
    }
  },
  Biology: {
    chapters: ['Cell Structure', 'Life Processes', 'Plant Tissues', 'Human Body Systems'],
    notes: 'A cell is the basic structural and functional unit of life. Use labelled diagrams to revise organelles and their roles.',
    formula: ['Photosynthesis: carbon dioxide + water → glucose + oxygen', 'Cell → tissue → organ → organ system'],
    question: {
      prompt: 'Which organelle is known as the powerhouse of the cell?',
      options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Cell wall'],
      answer: 'Mitochondrion',
      explanation: 'Mitochondria release usable energy during cellular respiration.'
    }
  },
  'Social Science': {
    chapters: ['Maps and Globes', 'Our Constitution', 'Resources', 'Early Societies'],
    notes: 'Separate facts, causes and effects in your notes. Use dates and map labels only when they support the explanation.',
    formula: ['History: event → cause → change', 'Geography: place → feature → effect'],
    question: {
      prompt: 'Which document lays down the basic rules of government in India?',
      options: ['A novel', 'The Constitution', 'A newspaper', 'A timetable'],
      answer: 'The Constitution',
      explanation: 'The Constitution establishes the framework and basic principles of government.'
    }
  },
  English: {
    chapters: ['Parts of Speech', 'Reading Comprehension', 'Tenses', 'Writing Skills'],
    notes: 'Read the full sentence before choosing a tense. In writing, keep one main idea in each paragraph and check punctuation.',
    formula: ['Simple present: subject + base verb (with agreement)', 'A complete sentence expresses a full thought.'],
    question: {
      prompt: 'Which word is an adjective in “The bright star shines”?',
      options: ['star', 'shines', 'bright', 'the'],
      answer: 'bright',
      explanation: 'Bright describes the noun “star”, so it is an adjective.'
    }
  },
  Hindi: {
    chapters: ['संज्ञा और सर्वनाम', 'क्रिया और काल', 'अपठित गद्यांश', 'लेखन कौशल'],
    notes: 'वाक्य का अर्थ समझकर व्याकरण पहचानें। उत्तर लिखते समय मात्रा, विराम-चिह्न और वाक्य-क्रम जाँचें।',
    formula: ['संज्ञा: किसी व्यक्ति, वस्तु, स्थान या भाव का नाम', 'क्रिया: काम या अवस्था बताने वाला शब्द'],
    question: {
      prompt: '“सुंदर” शब्द किसका उदाहरण है?',
      options: ['संज्ञा', 'क्रिया', 'विशेषण', 'सर्वनाम'],
      answer: 'विशेषण',
      explanation: 'सुंदर किसी संज्ञा की विशेषता बताता है, इसलिए यह विशेषण है।'
    }
  },
  'Computer Science': {
    chapters: ['Algorithms', 'Data and Variables', 'Conditions', 'Loops'],
    notes: 'An algorithm is a finite sequence of clear steps. Trace variables one line at a time to understand program flow.',
    formula: ['Input → Process → Output', 'Boolean values: true / false', 'Loop: initialise → condition → update'],
    question: {
      prompt: 'Which structure repeats a block while a condition is true?',
      options: ['Comment', 'Loop', 'Constant', 'String'],
      answer: 'Loop',
      explanation: 'A loop repeats instructions while its condition permits it.'
    }
  }
};

export const achievementCatalog = [
  { id: 'first-step', title: 'First Step', description: 'Complete your first learning activity.', icon: '◈', unlocked: (s) => s.completedActivities >= 1 },
  { id: 'streak-3', title: 'Three-day Spark', description: 'Build a three-day learning streak.', icon: '✦', unlocked: (s) => s.streak >= 3 },
  { id: 'xp-100', title: 'Century Club', description: 'Earn 100 XP.', icon: '⚡', unlocked: (s) => s.xp >= 100 },
  { id: 'code-1', title: 'Code Starter', description: 'Complete a coding challenge.', icon: '</>', unlocked: (s) => s.codingCompleted >= 1 },
  { id: 'language-1', title: 'Word Collector', description: 'Complete a language drill.', icon: '文', unlocked: (s) => s.languageCompleted >= 1 },
  { id: 'board-1', title: 'Quiz Ready', description: 'Complete a school-board quiz.', icon: '✓', unlocked: (s) => s.boardCompleted >= 1 }
];