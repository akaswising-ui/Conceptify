const STORAGE_KEY = 'conceptify-learning-state-v2';
const LEGACY_STORAGE_KEY = 'vidyadost-learning-state-v1';
const DB_NAME = 'conceptify-learning';
const DB_VERSION = 1;
const STORE_NAME = 'state';
const STATE_RECORD_KEY = 'primary';

const LANGUAGE_IDS = [
  'english', 'hindi', 'chinese', 'chinese-traditional',
  'japanese', 'korean', 'spanish', 'french', 'german', 'italian',
  'portuguese', 'russian', 'arabic', 'dutch', 'turkish', 'greek',
  'hebrew', 'vietnamese', 'indonesian', 'swahili', 'ukrainian',
  'polish', 'irish', 'welsh', 'danish', 'swedish', 'norwegian',
  'finnish', 'czech', 'hungarian', 'romanian', 'sanskrit', 'urdu',
  'bengali', 'tai', 'marathi', 'tamil', 'telugu', 'gujarati', 'punjabi'
];

function createLanguageProgress() {
  return Object.fromEntries(LANGUAGE_IDS.map((id) => [id, 0]));
}

export function createInitialState() {
  return {
    xp: 0,
    streak: 0,
    longestStreak: 0,
    dailyXP: 0,
    dailyLessons: 0,
    lastActiveDate: null,
    hearts: 5,
    language: 'English',
    activeLanguageCourse: 'chinese',
    theme: 'space',
    notifications: true,
    sounds: true,
    studentName: 'Student',
    joinedAt: new Date().toISOString(),
    timeSpent: { Math: 0, Coding: 0, Lang: 0 },
    skills: { Logic: 0, Creativity: 0, Focus: 0 },
    courseProgress: { ai: 0, math: 0, chinese: 0, python: 0 },
    codingProgress: {"python":0,"javascript":0,"java":0,"c":0,"cpp":0,"csharp":0,"php":0,"sql":0,"html":0,"css":0,"bash":0,"matlab":0,"haskell":0,"erlang":0,"assembly":0,"groovy":0,"vb":0,"rust":0,"go":0,"kotlin":0,"swift":0,"typescript":0,"ruby":0,"r":0,"dart":0,"scala":0,"perl":0,"lua":0,"elixir":0,"julia":0,"solidity":0,"objective-c":0,"fsharp":0,"dsa":0,"webdev":0,"appdev":0,"ml":0,"cyber":0,"cloud":0},
    codingCourseState: {},
    languageProgress: createLanguageProgress(),
    languageCourseState: {},
    completedActivities: 0,
    codingCompleted: 0,
    languageCompleted: 0,
    boardCompleted: 0,
    incorrectAnswers: 0,
    codingIncorrect: 0,
    languageIncorrect: 0,
    boardIncorrect: 0,
    lastSessionPlan: null,
    dailyGoalMinutes: 10,
    reminderTime: '18:00',
    activityLog: [],
    chat: [],
    savedProjects: {},
    searchHistory: [],
    reminders: []
  };
}

function normalizeState(parsed) {
  const initial = createInitialState();
  if (!parsed || typeof parsed !== 'object') return initial;
  const hasRealActivity = (Array.isArray(parsed.activityLog) && parsed.activityLog.length > 0) || Number(parsed.completedActivities) > 0;
  return {
    ...initial,
    ...parsed,
    skills: hasRealActivity ? { ...initial.skills, ...(parsed.skills || {}) } : initial.skills,
    courseProgress: hasRealActivity ? { ...initial.courseProgress, ...(parsed.courseProgress || {}) } : initial.courseProgress,
    longestStreak: Math.max(Number(parsed.longestStreak) || 0, Number(parsed.streak) || 0),
    dailyGoalMinutes: Math.max(5, Math.min(180, Number(parsed.dailyGoalMinutes) || 10)),
    timeSpent: { ...initial.timeSpent, ...(parsed.timeSpent || {}) },
    languageProgress: { ...initial.languageProgress, ...(parsed.languageProgress || {}) },
    languageCourseState: parsed.languageCourseState && typeof parsed.languageCourseState === 'object' && !Array.isArray(parsed.languageCourseState) ? { ...initial.languageCourseState, ...parsed.languageCourseState } : initial.languageCourseState,
    codingProgress: { ...initial.codingProgress, ...(parsed.codingProgress || {}) },
    codingCourseState: parsed.codingCourseState && typeof parsed.codingCourseState === 'object' && !Array.isArray(parsed.codingCourseState) ? { ...initial.codingCourseState, ...parsed.codingCourseState } : initial.codingCourseState,
    activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(-500) : [],
    chat: Array.isArray(parsed.chat) ? parsed.chat.slice(-100) : [],
    searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory.slice(0, 12) : [],
    reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
    savedProjects: parsed.savedProjects && typeof parsed.savedProjects === 'object' ? parsed.savedProjects : {}
  };
}

function readLocalState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    return saved ? normalizeState(JSON.parse(saved)) : createInitialState();
  } catch {
    return createInitialState();
  }
}

function openDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
}

export function loadLearningState() {
  return readLocalState();
}

export async function hydrateLearningState() {
  const local = readLocalState();
  const db = await openDatabase();
  if (!db) return local;
  try {
    const stored = await new Promise((resolve) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).get(STATE_RECORD_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
    db.close();
    if (!stored || typeof stored !== 'object') return local;
    const merged = normalizeState({ ...local, ...stored });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch { /* IndexedDB remains the durable copy. */ }
    return merged;
  } catch {
    db.close();
    return local;
  }
}

export function saveLearningState(state) {
  const normalized = normalizeState(state);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized)); } catch { /* Keep the current session usable. */ }
  openDatabase().then((db) => {
    if (!db) return;
    try {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(normalized, STATE_RECORD_KEY);
      transaction.oncomplete = () => db.close();
      transaction.onerror = () => db.close();
      transaction.onabort = () => db.close();
    } catch {
      db.close();
    }
  });
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}
