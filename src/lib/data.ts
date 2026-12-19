export type Course = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  accent: string;
  category: "featured" | "language" | "coding" | "school" | "science";
  lessons: number;
};

export const courses: Course[] = [
  { id: "intro-ai", title: "Intro to AI", subtitle: "Artificial Intelligence", description: "Understand AI, machine learning and how intelligent systems work.", icon: "brain", accent: "violet", category: "featured", lessons: 12 },
  { id: "advanced-maths", title: "Advanced Maths", subtitle: "Mathematics", description: "Build confidence with concepts, worked examples and practice.", icon: "calculator", accent: "blue", category: "featured", lessons: 18 },
  { id: "chinese-hsk1", title: "Chinese Level HSK1", subtitle: "Mandarin Chinese", description: "Learn essential vocabulary, Pinyin, tones, listening and reading.", icon: "languages", accent: "cyan", category: "featured", lessons: 15 },
  { id: "python-basics", title: "Python Basics", subtitle: "Programming", description: "Learn Python through short lessons and practical challenges.", icon: "code", accent: "amber", category: "featured", lessons: 16 },
  { id: "english", title: "English Foundations", subtitle: "Language learning", description: "Vocabulary, grammar, reading and sentence building.", icon: "languages", accent: "cyan", category: "language", lessons: 20 },
  { id: "japanese", title: "Japanese Starter", subtitle: "Language learning", description: "Hiragana, basic expressions and beginner grammar.", icon: "languages", accent: "rose", category: "language", lessons: 20 },
  { id: "spanish", title: "Spanish Starter", subtitle: "Language learning", description: "Everyday words, listening and useful conversations.", icon: "languages", accent: "amber", category: "language", lessons: 20 },
  { id: "javascript", title: "JavaScript Basics", subtitle: "Programming", description: "Variables, conditions, loops and browser fundamentals.", icon: "code", accent: "amber", category: "coding", lessons: 14 },
  { id: "html-css", title: "HTML & CSS", subtitle: "Web development", description: "Build accessible pages and style responsive layouts.", icon: "code", accent: "blue", category: "coding", lessons: 14 },
  { id: "physics", title: "Physics Foundations", subtitle: "Science", description: "Motion, forces, energy, light and electricity.", icon: "flask", accent: "cyan", category: "science", lessons: 16 },
  { id: "chemistry", title: "Chemistry Foundations", subtitle: "Science", description: "Atoms, elements, reactions, acids and the periodic table.", icon: "flask", accent: "violet", category: "science", lessons: 16 },
  { id: "biology", title: "Biology Foundations", subtitle: "Science", description: "Cells, life processes, plants, genetics and ecology.", icon: "flask", accent: "green", category: "science", lessons: 16 }
];

export const boards = ["CBSE", "ICSE", "ISC", "HBSE / Haryana Board", "UP Board", "Maharashtra Board", "Rajasthan Board", "Other State Board"];
export const classes = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];
export const subjects = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "Social Science", "History", "Geography", "Civics", "English", "Hindi", "Sanskrit", "Computer Science"];
export const languages = ["Chinese", "English", "Spanish", "French", "Japanese", "Hindi", "Sanskrit"];
export const sampleDrills = [
  { prompt: "你好 (nǐ hǎo) का अर्थ क्या है?", options: ["धन्यवाद", "नमस्ते", "अलविदा", "कृपया"], answer: 1, explanation: "你好 का अर्थ नमस्ते या hello होता है।" },
  { prompt: "谢谢 (xièxie) का अर्थ क्या है?", options: ["माफ़ कीजिए", "हाँ", "धन्यवाद", "पानी"], answer: 2, explanation: "谢谢 का अर्थ धन्यवाद होता है।" },
  { prompt: "再见 (zàijiàn) का अर्थ क्या है?", options: ["अलविदा", "नमस्ते", "दोस्त", "किताब"], answer: 0, explanation: "再见 का अर्थ फिर मिलेंगे या goodbye है।" }
];
export const starterChallenges = [
  { id: "print", title: "Print a message", prompt: "Write a Python program that prints Hello, Vidyadost!", starter: "print(\"Hello, Vidyadost!\")", expected: "Hello, Vidyadost!" },
  { id: "sum", title: "Add two numbers", prompt: "Create two variables a = 7 and b = 5, then print their sum.", starter: "a = 7\nb = 5\nprint(a + b)", expected: "12" },
  { id: "loop", title: "Count to three", prompt: "Use a loop to print the numbers 1, 2 and 3 on separate lines.", starter: "for number in range(1, 4):\n    print(number)", expected: "1\n2\n3" }
];