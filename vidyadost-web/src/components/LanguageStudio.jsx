import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Crown, Flame, Headphones,
  Mic, Play, RotateCcw, Search, Sparkles, Trophy, Volume2, XCircle, Zap
} from 'lucide-react';
import { languageTracks } from '../data.js';
import './LanguageStudio.css';

const lessonDefinitions = [
  { id: 'vocabulary', title: 'Vocabulary', subtitle: 'Learn useful words', unit: 0, mode: 'choice' },
  { id: 'grammar', title: 'Grammar', subtitle: 'Build a correct phrase', unit: 0, mode: 'grammar' },
  { id: 'listening', title: 'Listening', subtitle: 'Listen and identify', unit: 1, mode: 'listening' },
  { id: 'reading', title: 'Reading', subtitle: 'Understand a short phrase', unit: 1, mode: 'reading' },
  { id: 'writing', title: 'Writing', subtitle: 'Write what you learned', unit: 2, mode: 'writing' },
  { id: 'speaking', title: 'Speaking', subtitle: 'Say the phrase aloud', unit: 2, mode: 'speaking' },
  { id: 'pronunciation', title: 'Pronunciation', subtitle: 'Check the spoken transcript', unit: 3, mode: 'pronunciation' },
  { id: 'review', title: 'Unit review', subtitle: 'Review vocabulary and phrases', unit: 3, mode: 'choice' }
];

const unitDefinitions = [
  { title: 'First words', subtitle: 'Greetings and everyday vocabulary' },
  { title: 'Understand', subtitle: 'Listening and reading comprehension' },
  { title: 'Use the language', subtitle: 'Writing and speaking practice' },
  { title: 'Build confidence', subtitle: 'Pronunciation and review' }
];

const seeds = {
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
  }
};


// Original beginner phrase packs for the expanded catalogue.
// These are Conceptify starter activities, not copied Duolingo course content.
function makeStarterSeed(locale, phrases, sentence, options = {}) {
  return {
    locale,
    ...options,
    phrases: phrases.map(([native, roman, meaning]) => ({ native, roman, meaning })),
    sentence: { native: sentence[0], roman: sentence[1], meaning: sentence[2] }
  };
}

Object.assign(seeds, {
  german: makeStarterSeed('de-DE', [
    ['Hallo', 'hallo', 'Hello'], ['Danke', 'danke', 'Thank you'], ['Wasser', 'vasser', 'Water'], ['Guten Morgen', 'gooten morgen', 'Good morning']
  ], ['Ich lerne Deutsch.', 'ikh lerne doych', 'I am learning German']),
  italian: makeStarterSeed('it-IT', [
    ['Ciao', 'chow', 'Hello'], ['Grazie', 'grat-see-eh', 'Thank you'], ['Acqua', 'ah-kwah', 'Water'], ['Buongiorno', 'bwon-jor-no', 'Good morning']
  ], ['Sto imparando l’italiano.', 'stoh im-pah-ran-doh lee-tah-lyah-no', 'I am learning Italian']),
  russian: makeStarterSeed('ru-RU', [
    ['Привет', 'privet', 'Hello'], ['Спасибо', 'spasibo', 'Thank you'], ['Вода', 'voda', 'Water'], ['Доброе утро', 'dobroye utro', 'Good morning']
  ], ['Я изучаю русский язык.', 'ya izuchayu russkiy yazyk', 'I am learning Russian']),
  arabic: makeStarterSeed('ar-SA', [
    ['مرحبا', 'marhaban', 'Hello'], ['شكراً', 'shukran', 'Thank you'], ['ماء', 'maa', 'Water'], ['صباح الخير', 'sabah al-khayr', 'Good morning']
  ], ['أنا أتعلم العربية.', 'ana ataallam al-arabiyya', 'I am learning Arabic']),
  portuguese: makeStarterSeed('pt-BR', [
    ['Olá', 'ola', 'Hello'], ['Obrigado', 'obrigadu', 'Thank you'], ['Água', 'agua', 'Water'], ['Bom dia', 'bom jee-ah', 'Good morning']
  ], ['Estou aprendendo português.', 'estou aprendendo portugues', 'I am learning Portuguese']),
  turkish: makeStarterSeed('tr-TR', [
    ['Merhaba', 'merhaba', 'Hello'], ['Teşekkürler', 'teshekkurler', 'Thank you'], ['Su', 'su', 'Water'], ['Günaydın', 'gunaydin', 'Good morning']
  ], ['Türkçe öğreniyorum.', 'turkche ogreniyorum', 'I am learning Turkish']),
  dutch: makeStarterSeed('nl-NL', [
    ['Hallo', 'hallo', 'Hello'], ['Dank je', 'dank yuh', 'Thank you'], ['Water', 'water', 'Water'], ['Goedemorgen', 'khudemorkhen', 'Good morning']
  ], ['Ik leer Nederlands.', 'ik leer nayderlands', 'I am learning Dutch']),
  greek: makeStarterSeed('el-GR', [
    ['Γεια σου', 'ya sou', 'Hello'], ['Ευχαριστώ', 'efharisto', 'Thank you'], ['Νερό', 'nero', 'Water'], ['Καλημέρα', 'kalimera', 'Good morning']
  ], ['Μαθαίνω ελληνικά.', 'matheno ellinika', 'I am learning Greek']),
  polish: makeStarterSeed('pl-PL', [
    ['Cześć', 'cheshch', 'Hello'], ['Dziękuję', 'jenkoo-yeh', 'Thank you'], ['Woda', 'voda', 'Water'], ['Dzień dobry', 'jen dobri', 'Good morning']
  ], ['Uczę się polskiego.', 'ucheh shyeh pol-skyego', 'I am learning Polish']),
  swedish: makeStarterSeed('sv-SE', [
    ['Hej', 'hey', 'Hello'], ['Tack', 'tack', 'Thank you'], ['Vatten', 'vatten', 'Water'], ['God morgon', 'goo morron', 'Good morning']
  ], ['Jag lär mig svenska.', 'yah lair may svenska', 'I am learning Swedish']),
  vietnamese: makeStarterSeed('vi-VN', [
    ['Xin chào', 'sin chow', 'Hello'], ['Cảm ơn', 'kahm uhn', 'Thank you'], ['Nước', 'nuok', 'Water'], ['Chào buổi sáng', 'chow boooy sahng', 'Good morning']
  ], ['Tôi đang học tiếng Việt.', 'toy dahng hawk tyeng vyet', 'I am learning Vietnamese']),
  latin: makeStarterSeed('la', [
    ['Salve', 'sal-weh', 'Hello'], ['Grātiās', 'grah-tee-ahs', 'Thank you'], ['Aqua', 'ah-kwa', 'Water'], ['Bonum mane', 'boh-noom mah-neh', 'Good morning']
  ], ['Linguam Latīnam discō.', 'ling-wam lah-tee-nam dis-koh', 'I am learning Latin']),
  norwegian: makeStarterSeed('nb-NO', [
    ['Hei', 'hay', 'Hello'], ['Takk', 'tahk', 'Thank you'], ['Vann', 'vahn', 'Water'], ['God morgen', 'goo mor-gen', 'Good morning']
  ], ['Jeg lærer norsk.', 'yai lairer norshk', 'I am learning Norwegian']),
  irish: makeStarterSeed('ga-IE', [
    ['Dia dhuit', 'dee-ah gwit', 'Hello'], ['Go raibh maith agat', 'guh rev mah ag-ut', 'Thank you'], ['Uisce', 'ish-keh', 'Water'], ['Maidin mhaith', 'modjin vah', 'Good morning']
  ], ['Tá Gaeilge á foghlaim agam.', 'taw gayl-geh aw og-lim ag-um', 'I am learning Irish']),
  hebrew: makeStarterSeed('he-IL', [
    ['שלום', 'shalom', 'Hello'], ['תודה', 'todah', 'Thank you'], ['מים', 'mayim', 'Water'], ['בוקר טוב', 'boker tov', 'Good morning']
  ], ['אני לומד עברית.', 'ani lomed ivrit', 'I am learning Hebrew']),
  indonesian: makeStarterSeed('id-ID', [
    ['Halo', 'halo', 'Hello'], ['Terima kasih', 'terima kasih', 'Thank you'], ['Air', 'air', 'Water'], ['Selamat pagi', 'selamat pagi', 'Good morning']
  ], ['Saya sedang belajar bahasa Indonesia.', 'saya sedang belajar bahasa indonesia', 'I am learning Indonesian']),
  'high-valyrian': makeStarterSeed('en-US', [
    ['Rytsas', 'reet-sas', 'Hello'], ['Kirimvose', 'kee-rim-vo-seh', 'Thank you'], ['Kostilus', 'kos-tee-loos', 'Please'], ['Geros ilas', 'geh-ros ee-las', 'Goodbye']
  ], ['Sȳz iksan, kirimvose.', 'seez ik-san kee-rim-vo-seh', 'I am good, thank you'], { constructed: true, speechUnsupported: true }),
  ukrainian: makeStarterSeed('uk-UA', [
    ['Привіт', 'pryvit', 'Hello'], ['Дякую', 'dyakuyu', 'Thank you'], ['Вода', 'voda', 'Water'], ['Доброго ранку', 'dobroho ranku', 'Good morning']
  ], ['Я вивчаю українську.', 'ya vyvchayu ukrayinsku', 'I am learning Ukrainian']),
  finnish: makeStarterSeed('fi-FI', [
    ['Hei', 'hey', 'Hello'], ['Kiitos', 'kee-toss', 'Thank you'], ['Vesi', 'veh-see', 'Water'], ['Hyvää huomenta', 'hyvaa huomenta', 'Good morning']
  ], ['Opiskelen suomea.', 'opiskelen suomea', 'I am learning Finnish']),
  danish: makeStarterSeed('da-DK', [
    ['Hej', 'hi', 'Hello'], ['Tak', 'tack', 'Thank you'], ['Vand', 'van', 'Water'], ['Godmorgen', 'go-morn', 'Good morning']
  ], ['Jeg lærer dansk.', 'yai lair dansk', 'I am learning Danish']),
  romanian: makeStarterSeed('ro-RO', [
    ['Salut', 'salut', 'Hello'], ['Mulțumesc', 'multsumesk', 'Thank you'], ['Apă', 'apa', 'Water'], ['Bună dimineața', 'buna dimineatsa', 'Good morning']
  ], ['Învăț limba română.', 'invat limba romana', 'I am learning Romanian']),
  czech: makeStarterSeed('cs-CZ', [
    ['Ahoj', 'ahoy', 'Hello'], ['Děkuji', 'dyekuyi', 'Thank you'], ['Voda', 'voda', 'Water'], ['Dobré ráno', 'dobreh rano', 'Good morning']
  ], ['Učím se česky.', 'oochim se chesky', 'I am learning Czech']),
  zulu: makeStarterSeed('zu-ZA', [
    ['Sawubona', 'sawubona', 'Hello'], ['Ngiyabonga', 'ngiyabonga', 'Thank you'], ['Amanzi', 'amanzi', 'Water'], ['Sawubona ekuseni', 'sawubona ekuseni', 'Good morning']
  ], ['Ngifunda isiZulu.', 'ngifunda isizulu', 'I am learning Zulu']),
  hawaiian: makeStarterSeed('haw-US', [
    ['Aloha', 'ah-lo-ha', 'Hello'], ['Mahalo', 'mah-hah-lo', 'Thank you'], ['Wai', 'why', 'Water'], ['Aloha kakahiaka', 'ah-lo-ha kah-kah-hee-ah-kah', 'Good morning']
  ], ['Ke aʻo nei au i ka ʻōlelo Hawaiʻi.', 'ke ao nei au i ka olelo hawaii', 'I am learning Hawaiian']),
  swahili: makeStarterSeed('sw-KE', [
    ['Habari', 'ha-ba-ri', 'Hello'], ['Asante', 'a-san-te', 'Thank you'], ['Maji', 'ma-jee', 'Water'], ['Habari za asubuhi', 'habari za asubuhi', 'Good morning']
  ], ['Ninajifunza Kiswahili.', 'ninajifunza kiswahili', 'I am learning Swahili']),
  welsh: makeStarterSeed('cy-GB', [
    ['Helo', 'heh-lo', 'Hello'], ['Diolch', 'dee-olkh', 'Thank you'], ['Dŵr', 'door', 'Water'], ['Bore da', 'boh-reh dah', 'Good morning']
  ], ['Dw i’n dysgu Cymraeg.', 'doo een dus-gee kum-ryeg', 'I am learning Welsh']),
  hungarian: makeStarterSeed('hu-HU', [
    ['Szia', 'see-ah', 'Hello'], ['Köszönöm', 'kuh-suh-nuhm', 'Thank you'], ['Víz', 'veez', 'Water'], ['Jó reggelt', 'yo reggelt', 'Good morning']
  ], ['Magyarul tanulok.', 'magyarul tanulok', 'I am learning Hungarian']),
  'scottish-gaelic': makeStarterSeed('gd-GB', [
    ['Halò', 'ha-lo', 'Hello'], ['Tapadh leat', 'tah-puh let', 'Thank you'], ['Uisge', 'oosh-kuh', 'Water'], ['Madainn mhath', 'matin va', 'Good morning']
  ], ['Tha mi ag ionnsachadh Gàidhlig.', 'ha mee ak yoon-sukh-uh gah-lik', 'I am learning Scottish Gaelic']),
  'haitian-creole': makeStarterSeed('ht-HT', [
    ['Bonjou', 'bon-jou', 'Hello'], ['Mèsi', 'meh-see', 'Thank you'], ['Dlo', 'dlo', 'Water'], ['Bon maten', 'bon mah-ten', 'Good morning']
  ], ['M ap aprann kreyòl.', 'm ap aprann kreyol', 'I am learning Haitian Creole']),
  esperanto: makeStarterSeed('eo', [
    ['Saluton', 'sa-loo-ton', 'Hello'], ['Dankon', 'dan-kon', 'Thank you'], ['Akvo', 'ak-vo', 'Water'], ['Bonan matenon', 'bo-nan ma-te-non', 'Good morning']
  ], ['Mi lernas Esperanton.', 'mi lernas esperanton', 'I am learning Esperanto']),
  klingon: makeStarterSeed('en-US', [
    ['nuqneH', 'nook-nekh', 'What do you want? (traditional greeting)'], ["HIja'", 'hee-jah', 'Yes'], ["ghobe'", 'gho-beh', 'No'], ['maj', 'mahj', 'Good']
  ], ['jIyaj.', 'jee-yahj', 'I understand'], { constructed: true, speechUnsupported: true }),
  navajo: makeStarterSeed('en-US', [
    ["Yá’át’ééh", 'yah-ah-teh', 'Hello'], ['Ahéheeʼ', 'ah-heh-heh', 'Thank you'], ['Tó', 'toh', 'Water'], ["Yáʼátʼééh abíní", 'yah-ah-teh ah-bee-nee', 'Good morning']
  ], ['Diné bizaad bíhoosh’aah.', 'dih-neh bee-zahd bee-hoh-shah', 'I am learning Navajo'], { speechUnsupported: true }),
  yiddish: makeStarterSeed('yi', [
    ['שלום', 'sholem', 'Hello'], ['אַ דאַנק', 'a dank', 'Thank you'], ['וואַסער', 'vaser', 'Water'], ['גוטן מאָרגן', 'gutn morgn', 'Good morning']
  ], ['איך לערן ייִדיש.', 'ikh lern yiddish', 'I am learning Yiddish'])
});

// English is taught here for Hindi-speaking learners, so the glosses are in Hindi.
seeds.english = {
  ...seeds.english,
  phrases: [
    { native: 'Hello', roman: 'hello', meaning: 'नमस्ते' },
    { native: 'Thank you', roman: 'thank you', meaning: 'धन्यवाद' },
    { native: 'Water', roman: 'water', meaning: 'पानी' },
    { native: 'Good morning', roman: 'good morning', meaning: 'सुप्रभात' }
  ],
  sentence: { native: 'I am a learner.', roman: 'I am a learner', meaning: 'मैं एक विद्यार्थी हूँ' }
};

function normalizeAnswer(value) {
  return String(value || '')
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[.,!?;:'"“”‘’。，！？、؛؟۔]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\s+/g, '')
    .trim();
}

function localDayKey() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function buildOptions(seed, phrase, mode) {
  if (mode === 'grammar') {
    return [
      { label: seed.sentence.native, value: seed.sentence.native },
      ...seed.phrases.filter((item) => item.native !== phrase.native).slice(0, 3).map((item) => ({ label: item.native, value: item.native }))
    ];
  }
  const meanings = seed.phrases.map((item) => item.meaning);
  const otherMeanings = meanings.filter((item) => item !== phrase.meaning);
  return [phrase.meaning, ...otherMeanings].slice(0, 4).map((item) => ({ label: item, value: item }));
}

function getCourseState(learning, languageId) {
  const value = learning?.languageCourseState?.[languageId];
  return value && typeof value === 'object' ? value : { completedLessons: [], dailyChallengeDate: null, bestScore: 0 };
}

export default function LanguageStudio({
  learning,
  initialLanguage = 'chinese',
  startInCourse = false,
  hearts = 5,
  onBack,
  onComplete,
  onLoseHeart,
  onRestoreHearts,
  onSaveCourseState
}) {
  const [view, setView] = useState(startInCourse ? 'roadmap' : 'catalog');
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [challengeMode, setChallengeMode] = useState(false);
  const [answer, setAnswer] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [speechStatus, setSpeechStatus] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const lessonStartedAt = useRef(Date.now());

  const track = languageTracks.find((item) => item.id === selectedLanguage) || languageTracks[0];
  const seed = seeds[selectedLanguage] || seeds.english;
  const courseState = getCourseState(learning, selectedLanguage);
  const completedLessons = Array.isArray(courseState.completedLessons) ? courseState.completedLessons : [];
  const completedCount = completedLessons.length;
  const currentLesson = lessonDefinitions[lessonIndex];
  const phrase = seed.phrases[lessonIndex % seed.phrases.length];
  const today = localDayKey();
  const dailyChallengeDone = courseState.dailyChallengeDate === today;
  const weeklyXp = (learning?.activityLog || []).filter((entry) => entry.kind === 'language' && Date.now() - new Date(entry.completedAt).getTime() <= 7 * 24 * 60 * 60 * 1000).reduce((total, entry) => total + (Number(entry.points) || 0), 0);

  const resetExercise = () => {
    setAnswer('');
    setTypedAnswer('');
    setFeedback(null);
    setTranscript('');
    setSpeechStatus('');
    lessonStartedAt.current = Date.now();
  };

  const saveCourseState = (patch) => {
    onSaveCourseState?.(selectedLanguage, { ...courseState, ...patch });
  };

  const speak = (textToSpeak = phrase.native) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechStatus('Text-to-speech is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = seed.locale;
    utterance.rate = 0.82;
    utterance.onerror = () => setSpeechStatus('Audio playback is not available for this language on this device.');
    window.speechSynthesis.speak(utterance);
    setSpeechStatus('Playing the example. Listen, then answer.');
  };

  const startSpeechCheck = () => {
    if (seed.speechUnsupported) {
      setSpeechStatus('Microphone speech recognition is not configured for this language yet. Reading and writing lessons remain available.');
      return;
    }
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechStatus('Speech recognition is not supported by this browser. Use a browser with microphone speech recognition to complete this check.');
      return;
    }
    try {
      if (recognitionRef.current) recognitionRef.current.abort();
      const recognition = new SpeechRecognition();
      recognition.lang = seed.locale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognition.onstart = () => { setIsListening(true); setSpeechStatus('Listening… say the phrase clearly.'); };
      recognition.onresult = (event) => {
        const result = event.results?.[0]?.[0]?.transcript || '';
        setTranscript(result);
        setIsListening(false);
        const matched = normalizeAnswer(result) === normalizeAnswer(phrase.native);
        setFeedback({ correct: matched, text: matched ? 'The speech recognizer heard the expected phrase.' : 'The transcript did not match the target phrase. Play the example and try again.' });
        setSpeechStatus('');
        if (matched) setAnswer(phrase.native);
        else onLoseHeart?.();
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        setSpeechStatus(event.error === 'not-allowed' ? 'Microphone permission was denied. Allow microphone access and try again.' : 'Speech recognition could not complete. Try again.');
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechStatus('The microphone could not be started. Check browser permissions and try again.');
    }
  };

  const checkAnswer = (value) => {
    if (feedback || hearts <= 0) return;
    const expected = currentLesson.mode === 'grammar' ? seed.sentence.native : phrase.native;
    const correct = normalizeAnswer(value) === normalizeAnswer(currentLesson.mode === 'grammar' ? expected : (currentLesson.mode === 'listening' || currentLesson.mode === 'choice' || currentLesson.mode === 'reading' ? phrase.meaning : expected));
    setFeedback({
      correct,
      text: correct
        ? 'Correct. ' + (currentLesson.mode === 'grammar' ? seed.sentence.meaning : phrase.meaning) + ' — ' + (currentLesson.mode === 'grammar' ? seed.sentence.native : phrase.native)
        : 'Not quite. Review the phrase and try again.'
    });
    if (correct) setAnswer(value);
    else onLoseHeart?.();
  };

  const checkTyped = () => {
    const expected = currentLesson.mode === 'writing' ? phrase.native : phrase.native;
    const correct = normalizeAnswer(typedAnswer) === normalizeAnswer(expected);
    setFeedback({ correct, text: correct ? 'Your written phrase matches the lesson target.' : 'The written text does not match yet. Check the characters and try again.' });
    if (correct) setAnswer(typedAnswer);
    else onLoseHeart?.();
  };

  const finishLesson = () => {
    const lesson = lessonDefinitions[lessonIndex];
    const lessonId = lesson.id;
    if (challengeMode) {
      saveCourseState({ dailyChallengeDate: today, bestScore: Math.max(Number(courseState.bestScore) || 0, 20) });
      onComplete?.({ courseId: selectedLanguage, points: 20, minutes: Math.max(1, Math.round((Date.now() - lessonStartedAt.current) / 60000)), progressDelta: 0, title: track.name + ' daily challenge' });
      setChallengeMode(false);
      setView('roadmap');
      resetExercise();
      return;
    }
    const isNewCompletion = !completedLessons.includes(lessonId);
    if (isNewCompletion) {
      const nextCompleted = [...completedLessons, lessonId];
      saveCourseState({ completedLessons: nextCompleted, bestScore: Math.max(Number(courseState.bestScore) || 0, nextCompleted.length * 15) });
      onComplete?.({
        courseId: selectedLanguage,
        points: 15,
        minutes: Math.max(1, Math.round((Date.now() - lessonStartedAt.current) / 60000)),
        progressDelta: 100 / lessonDefinitions.length,
        title: track.name + ': ' + lesson.title
      });
    }
    setView('roadmap');
    resetExercise();
  };

  const openLesson = (index) => {
    if (index > completedCount) return;
    setLessonIndex(index);
    setChallengeMode(false);
    resetExercise();
    setView('lesson');
  };

  const startDailyChallenge = () => {
    if (dailyChallengeDone) return;
    setLessonIndex(0);
    setChallengeMode(true);
    resetExercise();
    setView('lesson');
  };

  const goBack = () => {
    if (view === 'lesson') {
      if (recognitionRef.current) recognitionRef.current.abort();
      setIsListening(false);
      setView('roadmap');
      resetExercise();
    } else if (view === 'leaderboard') {
      setView('roadmap');
    } else if (view === 'roadmap') {
      setView('catalog');
    } else {
      onBack?.();
    }
  };

  const options = useMemo(() => buildOptions(seed, phrase, currentLesson.mode), [seed, phrase, currentLesson.mode]);
  const title = track.name + (track.level ? ' · ' + track.level : '');

  if (view === 'catalog') {
    const matchingTracks = languageTracks.filter((item) => {
      const query = catalogQuery.trim().toLocaleLowerCase();
      return !query || [item.name, item.native, item.description, item.source].some((value) => String(value || '').toLocaleLowerCase().includes(query));
    });
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> All courses</button><span className="engine-label"><BookOpen size={13} /> LANGUAGE STUDIO</span></div>
        <section className="ls-hero panel">
          <span className="eyebrow">{languageTracks.length} LANGUAGE COURSES</span>
          <h2>Choose your language.</h2>
          <p>Explore the full language catalogue. Every path has its own saved progress and beginner practice.</p>
          <div className="ls-hero-metrics"><span><Zap size={13} /> XP rewards</span><span><Flame size={13} /> Daily streaks</span><span><Headphones size={13} /> Audio practice</span></div>
        </section>
        <label className="ls-catalog-search"><Search size={16} /><input value={catalogQuery} onChange={(event) => setCatalogQuery(event.target.value)} placeholder={`Search ${languageTracks.length} language courses…`} aria-label="Search language courses" /><span>{matchingTracks.length}</span></label>
        <div className="ls-course-grid">
          {matchingTracks.length ? matchingTracks.map((item) => {
            const state = getCourseState(learning, item.id);
            const done = Array.isArray(state.completedLessons) ? state.completedLessons.length : 0;
            return (
              <button type="button" key={item.id} className={'ls-course-card ' + (item.tone || 'blue')} onClick={() => { setSelectedLanguage(item.id); setView('roadmap'); }}>
                <span className="ls-native">{item.native}</span>
                <span className="ls-course-copy"><strong>{item.name}</strong><small>{item.source} · {item.level || 'Starter'} · {item.description}</small><em>{done}/8 lessons complete</em></span>
                <ArrowRight size={16} />
              </button>
            );
          }) : <p className="ls-empty-search">No language courses match “{catalogQuery}”. Try another name.</p>}
        </div>
        <p className="ls-catalog-note">The catalogue includes currently listed Duolingo language targets and additional Conceptify language paths. Lesson packs are original Conceptify starter material; they are not imported from Duolingo.</p>
      </div>
    );
  }

  if (view === 'leaderboard') {
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Course path</button><span className="engine-label"><Trophy size={13} /> LEADERBOARD</span></div>
        <section className="ls-hero panel">
          <span className="eyebrow">YOUR LANGUAGE SEASON</span>
          <h2>{weeklyXp} weekly XP</h2>
          <p>Your language XP is tracked on this device. Shared global rankings require a signed-in account and leaderboard service, which are not connected in this build.</p>
        </section>
        <section className="panel ls-leaderboard-panel">
          <div className="ls-section-heading"><div><span className="eyebrow">PERSONAL SCORE</span><h3>{learning?.studentName || 'Student'}</h3></div><span className="ls-rank"><Crown size={14} /> Local profile</span></div>
          <div className="ls-score-row"><strong>{weeklyXp} XP</strong><span>Earned in language lessons over the last 7 days</span></div>
          <div className="ls-service-note">No other learners are shown because there is no account or server data to rank. Your score remains private on this device.</div>
        </section>
      </div>
    );
  }

  if (view === 'roadmap') {
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Languages</button><span className="engine-label"><BookOpen size={13} /> COURSE PATH</span></div>
        <section className="ls-hero panel">
          <div className="ls-hero-row"><span className="ls-native large">{track.native}</span><span className="ls-level-pill">{track.level || 'Starter'}</span></div>
          <span className="eyebrow">{track.name.toUpperCase()} COURSE</span>
          <h2>{title}</h2>
          <p>{track.description}</p>
          {selectedLanguage === 'tai' && <p className="ls-variety-note">This starter course currently uses Central Thai. The Tai language family includes other varieties that can be added as separate tracks.</p>}
          <div className="ls-progress-copy"><span>{completedCount} of 8 lessons completed</span><strong>{Math.round(completedCount / 8 * 100)}%</strong></div>
          <div className="progress-track"><span style={{ width: (completedCount / 8 * 100) + '%' }} /></div>
          <div className="ls-hero-metrics"><span><Zap size={13} /> {learning?.xp || 0} total XP</span><span><Flame size={13} /> {learning?.streak || 0} day streak</span><span><span className="ls-heart">♥</span> {hearts} hearts</span></div>
        </section>

        <section className="ls-daily-card panel">
          <div className="ls-daily-icon"><Sparkles size={17} /></div>
          <div className="ls-daily-copy"><span className="eyebrow">DAILY CHALLENGE</span><strong>One quick vocabulary challenge</strong><small>{dailyChallengeDone ? 'Completed today · come back tomorrow' : 'Earn 20 XP and keep your practice moving.'}</small></div>
          <button type="button" className="ls-small-action" disabled={dailyChallengeDone || hearts <= 0} onClick={startDailyChallenge}>{dailyChallengeDone ? 'Done' : 'Start'} <ArrowRight size={13} /></button>
        </section>

        <div className="ls-roadmap-heading"><div><span className="eyebrow">YOUR LEARNING PATH</span><h3>Units and chapters</h3></div><button type="button" className="ls-outline-action" onClick={() => setView('leaderboard')}><Trophy size={14} /> Leaderboard</button></div>
        {unitDefinitions.map((unit, unitIndex) => {
          const lessons = lessonDefinitions.filter((item) => item.unit === unitIndex);
          return (
            <section className="ls-unit panel" key={unit.title}>
              <div className="ls-unit-heading"><span className="ls-unit-number">0{unitIndex + 1}</span><div><strong>{unit.title}</strong><small>{unit.subtitle}</small></div><span className="ls-unit-count">{lessons.filter((item) => completedLessons.includes(item.id)).length}/{lessons.length}</span></div>
              <div className="ls-chapter-list">
                {lessons.map((lesson) => {
                  const index = lessonDefinitions.findIndex((item) => item.id === lesson.id);
                  const complete = completedLessons.includes(lesson.id);
                  const available = index <= completedCount;
                  return (
                    <button type="button" key={lesson.id} className={'ls-chapter-row ' + (complete ? 'complete' : available ? 'available' : 'locked')} disabled={!available || hearts <= 0} onClick={() => openLesson(index)}>
                      <span className="ls-chapter-marker">{complete ? <CheckCircle2 size={16} /> : <Play size={14} />}</span>
                      <span className="ls-chapter-copy"><strong>{lesson.title}</strong><small>{lesson.subtitle}</small></span>
                      <span className="ls-chapter-status">{complete ? 'REVIEW' : available ? 'START' : 'LOCKED'}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        <section className="panel ls-reward-note"><Trophy size={16} /><div><strong>Achievements and rewards</strong><p>Complete lessons to earn XP, maintain your streak and unlock the existing Conceptify achievements.</p></div></section>
      </div>
    );
  }

  const currentPhrase = currentLesson.mode === 'grammar' ? seed.sentence : phrase;
  const isSpeechLesson = currentLesson.mode === 'speaking' || currentLesson.mode === 'pronunciation';
  const expectedSpeech = phrase.native;

  return (
    <div className="language-studio page-stack">
      <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Course path</button><div className="hearts-meter" aria-label={hearts + ' hearts remaining'}>{Array.from({ length: 5 }).map((_, index) => <span key={index} className={index < hearts ? 'ls-heart filled' : 'ls-heart'}>♥</span>)}</div></div>
      {hearts <= 0 ? (
        <section className="activity-result panel"><div className="result-emblem warning">♥</div><span className="eyebrow">PRACTICE PAUSED</span><h2>Out of hearts</h2><p>Restore hearts to continue your lesson. Your completed chapters and XP are saved.</p><button type="button" className="primary-button" onClick={onRestoreHearts}>Restore hearts</button><button type="button" className="text-button centered" onClick={goBack}>Return to course</button></section>
      ) : (
        <>
          <section className="activity-heading">
            <span className="eyebrow">{track.native} · {challengeMode ? 'DAILY CHALLENGE' : currentLesson.title.toUpperCase()}</span>
            <h2>{challengeMode ? 'Daily challenge' : currentLesson.title}</h2>
            <p>{challengeMode ? 'Complete this quick check to earn bonus XP.' : currentLesson.subtitle + ' · ' + track.name}</p>
            <div className="drill-progress"><span style={{ width: (challengeMode ? 100 : (lessonIndex + 1) / 8 * 100) + '%' }} /></div>
            <small>{challengeMode ? 'DAILY PRACTICE' : 'LESSON ' + (lessonIndex + 1) + ' OF 8'}</small>
          </section>
          <section className="panel ls-exercise-card">
            <div className="question-label"><span>{currentLesson.mode === 'listening' ? 'LISTENING EXERCISE' : isSpeechLesson ? 'SPEAKING EXERCISE' : currentLesson.mode.toUpperCase() + ' EXERCISE'}</span><span>+{challengeMode ? 20 : 15} XP</span></div>
            {currentLesson.mode === 'listening' ? (
              <>
                <h3>Listen to the phrase. What does it mean?</h3>
                <button type="button" className="ls-audio-button" onClick={() => speak(phrase.native)}><Volume2 size={20} /> Play phrase audio</button>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : currentLesson.mode === 'writing' ? (
              <>
                <h3>Write the phrase for “{phrase.meaning}”.</h3>
                <p className="ls-target-hint">Use the native {track.name} writing system.</p>
                <input className="ls-writing-input" value={typedAnswer} onChange={(event) => setTypedAnswer(event.target.value)} placeholder="Type the phrase here" autoComplete="off" />
                <button type="button" className="primary-button full-button" disabled={!typedAnswer.trim() || Boolean(feedback)} onClick={checkTyped}>Check writing</button>
              </>
            ) : isSpeechLesson ? (
              <>
                <h3>{currentLesson.mode === 'speaking' ? 'Say this phrase aloud.' : 'Repeat the phrase and check the recognized words.'}</h3>
                <div className="ls-speaking-target"><strong>{expectedSpeech}</strong><small>{phrase.roman}</small><button type="button" className="ls-audio-button compact" onClick={() => speak(expectedSpeech)}><Volume2 size={16} /> Hear example</button></div>
                <button type="button" className={'ls-mic-button' + (isListening ? ' listening' : '')} disabled={isListening || Boolean(feedback)} onClick={startSpeechCheck}><Mic size={18} /> {isListening ? 'Listening…' : 'Start microphone check'}</button>
                {transcript && <div className="ls-transcript"><span>Recognized speech</span><strong>{transcript}</strong></div>}
                <p className="ls-service-note">This checks the browser speech-to-text transcript against the target. It is not a professional accent or phoneme score. Microphone recognition depends on browser and device support.</p>
              </>
            ) : currentLesson.mode === 'grammar' ? (
              <>
                <h3>Choose the phrase that means “{seed.sentence.meaning}”.</h3>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : currentLesson.mode === 'reading' ? (
              <>
                <h3>Read this phrase and choose its meaning.</h3>
                <div className="ls-reading-passage"><strong>{phrase.native}</strong><small>{phrase.roman}</small></div>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : (
              <>
                <h3>What does “{phrase.native}” mean?</h3>
                <p className="ls-target-hint">{phrase.roman}</p>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            )}
            {speechStatus && <p className="ls-speech-status">{speechStatus}</p>}
            {feedback && <div className={'feedback-box ' + (feedback.correct ? 'success' : 'error')}>{feedback.correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<div><strong>{feedback.correct ? 'Correct!' : 'Try again'}</strong><p>{feedback.text}</p></div></div>}
            {feedback?.correct && <button type="button" className="primary-button full-button" onClick={finishLesson}>{challengeMode ? 'Collect 20 XP' : 'Complete chapter'} <Sparkles size={15} /></button>}
            {feedback && !feedback.correct && <button type="button" className="ls-retry-button" onClick={resetExercise}><RotateCcw size={14} /> Try again</button>}
          </section>
        </>
      )}
    </div>
  );
}
