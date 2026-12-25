import { extendedLanguageSeeds } from './extendedCatalog.js';

export const languageSeeds = {
  english: {
    locale: 'en-US', phrases: [
      { native: 'Hello', roman: 'hello', meaning: 'Hello' },
      { native: 'Thank you', roman: 'thank you', meaning: 'Thank you' },
      { native: 'Water', roman: 'water', meaning: 'Water' },
      { native: 'Good morning', roman: 'good morning', meaning: 'Good morning' }
    ],
    sentence: { native: 'I am a learner.', roman: 'I am a learner', meaning: 'I am a learner' }
  },
  hindi: {
    locale: 'hi-IN', phrases: [
      { native: 'नमस्ते', roman: 'namaste', meaning: 'Hello' },
      { native: 'धन्यवाद', roman: 'dhanyavaad', meaning: 'Thank you' },
      { native: 'पानी', roman: 'paani', meaning: 'Water' },
      { native: 'सुप्रभात', roman: 'suprabhaat', meaning: 'Good morning' }
    ],
    sentence: { native: 'मैं एक विद्यार्थी हूँ।', roman: 'main ek vidyaarthi hoon', meaning: 'I am a learner' }
  },
  chinese: {
    locale: 'zh-CN', phrases: [
      { native: '你好', roman: 'nǐ hǎo', meaning: 'Hello' },
      { native: '谢谢', roman: 'xièxie', meaning: 'Thank you' },
      { native: '水', roman: 'shuǐ', meaning: 'Water' },
      { native: '早上好', roman: 'zǎoshang hǎo', meaning: 'Good morning' }
    ],
    sentence: { native: '我是学生。', roman: 'wǒ shì xuéshēng', meaning: 'I am a student' }
  },
  'chinese-traditional': {
    locale: 'zh-TW', phrases: [
      { native: '你好', roman: 'nǐ hǎo', meaning: 'Hello' },
      { native: '謝謝', roman: 'xièxie', meaning: 'Thank you' },
      { native: '水', roman: 'shuǐ', meaning: 'Water' },
      { native: '早安', roman: 'zǎo ān', meaning: 'Good morning' }
    ],
    sentence: { native: '我是學生。', roman: 'wǒ shì xuéshēng', meaning: 'I am a student' }
  },
  japanese: {
    locale: 'ja-JP', phrases: [
      { native: 'こんにちは', roman: 'konnichiwa', meaning: 'Hello' },
      { native: 'ありがとう', roman: 'arigatō', meaning: 'Thank you' },
      { native: '水', roman: 'mizu', meaning: 'Water' },
      { native: 'おはようございます', roman: 'ohayō gozaimasu', meaning: 'Good morning' }
    ],
    sentence: { native: '私は学習者です。', roman: 'watashi wa gakushūsha desu', meaning: 'I am a learner' }
  },
  korean: {
    locale: 'ko-KR', phrases: [
      { native: '안녕하세요', roman: 'annyeonghaseyo', meaning: 'Hello' },
      { native: '감사합니다', roman: 'gamsahamnida', meaning: 'Thank you' },
      { native: '물', roman: 'mul', meaning: 'Water' },
      { native: '좋은 아침이에요', roman: 'joeun achimieyo', meaning: 'Good morning' }
    ],
    sentence: { native: '저는 학생입니다.', roman: 'jeoneun haksaengimnida', meaning: 'I am a student' }
  },
  spanish: {
    locale: 'es-ES', phrases: [
      { native: 'Hola', roman: 'ola', meaning: 'Hello' },
      { native: 'Gracias', roman: 'grasias', meaning: 'Thank you' },
      { native: 'Agua', roman: 'agua', meaning: 'Water' },
      { native: 'Buenos días', roman: 'bwenos dias', meaning: 'Good morning' }
    ],
    sentence: { native: 'Soy estudiante.', roman: 'soy estudiante', meaning: 'I am a student' }
  },
  french: {
    locale: 'fr-FR', phrases: [
      { native: 'Bonjour', roman: 'bonjour', meaning: 'Hello / good day' },
      { native: 'Merci', roman: 'merci', meaning: 'Thank you' },
      { native: 'Eau', roman: 'eau', meaning: 'Water' },
      { native: 'Bonsoir', roman: 'bonsoir', meaning: 'Good evening' }
    ],
    sentence: { native: 'Je suis une personne qui apprend.', roman: 'je suis une personne qui apprend', meaning: 'I am a learner' }
  },
  sanskrit: {
    locale: 'hi-IN', phrases: [
      { native: 'नमस्ते', roman: 'namaste', meaning: 'Greetings' },
      { native: 'धन्यवादः', roman: 'dhanyavaadah', meaning: 'Thanks' },
      { native: 'जलम्', roman: 'jalam', meaning: 'Water' },
      { native: 'मित्रम्', roman: 'mitram', meaning: 'Friend' }
    ],
    sentence: { native: 'अहं पठामि।', roman: 'ahaṃ paṭhāmi', meaning: 'I am reading' }
  },
  urdu: {
    locale: 'ur-PK', phrases: [
      { native: 'السلام علیکم', roman: 'assalaam-o-alaikum', meaning: 'Peace be upon you' },
      { native: 'شکریہ', roman: 'shukriya', meaning: 'Thank you' },
      { native: 'پانی', roman: 'paani', meaning: 'Water' },
      { native: 'صبح بخیر', roman: 'subah bakhair', meaning: 'Good morning' }
    ],
    sentence: { native: 'میں ایک طالب علم ہوں۔', roman: 'main aik taalib-e-ilm hoon', meaning: 'I am a student' }
  },
  bengali: {
    locale: 'bn-BD', phrases: [
      { native: 'নমস্কার', roman: 'nomoshkar', meaning: 'Hello' },
      { native: 'ধন্যবাদ', roman: 'dhonnobad', meaning: 'Thank you' },
      { native: 'জল', roman: 'jol', meaning: 'Water' },
      { native: 'সুপ্রভাত', roman: 'shuprobhat', meaning: 'Good morning' }
    ],
    sentence: { native: 'আমি একজন শিক্ষার্থী।', roman: 'ami ekjon shikkharthi', meaning: 'I am a learner' }
  },
  tai: {
    locale: 'th-TH', variety: 'Central Thai starter', phrases: [
      { native: 'สวัสดี', roman: 'sawatdi', meaning: 'Hello' },
      { native: 'ขอบคุณ', roman: 'khop khun', meaning: 'Thank you' },
      { native: 'น้ำ', roman: 'nam', meaning: 'Water' },
      { native: 'อรุณสวัสดิ์', roman: 'arun sawat', meaning: 'Good morning' }
    ],
    sentence: { native: 'ฉันเป็นผู้เรียน', roman: 'chan pen phu rian', meaning: 'I am a learner' }
  },
  marathi: {
    locale: 'mr-IN', phrases: [
      { native: 'नमस्कार', roman: 'namaskaar', meaning: 'Hello' },
      { native: 'धन्यवाद', roman: 'dhanyavaad', meaning: 'Thank you' },
      { native: 'पाणी', roman: 'paani', meaning: 'Water' },
      { native: 'शुभ प्रभात', roman: 'shubh prabhaat', meaning: 'Good morning' }
    ],
    sentence: { native: 'मी विद्यार्थी आहे.', roman: 'mi vidyarthi aahe', meaning: 'I am a student' }
  },
  ...extendedLanguageSeeds,
};
