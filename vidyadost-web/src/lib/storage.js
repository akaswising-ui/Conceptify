const STORAGE_KEY = 'vidyadost-learning-state-v1';

export function createInitialState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    hearts: 5,
    language: 'English',
    theme: 'space',
    notifications: true,
    sounds: true,
    studentName: 'Student',
    joinedAt: new Date().toISOString(),
    timeSpent: { Math: 0, Coding: 0, Lang: 0 },
    skills: { Logic: 18, Creativity: 22, Focus: 16 },
    courseProgress: { ai: 18, math: 28, chinese: 12, python: 22 },
    completedActivities: 0,
    codingCompleted: 0,
    languageCompleted: 0,
    boardCompleted: 0,
    chat: []
  };
}

export function loadLearningState() {
  const initial = createInitialState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initial;
    const parsed = JSON.parse(saved);
    return {
      ...initial,
      ...parsed,
      timeSpent: { ...initial.timeSpent, ...(parsed.timeSpent || {}) },
      skills: { ...initial.skills, ...(parsed.skills || {}) },
      courseProgress: { ...initial.courseProgress, ...(parsed.courseProgress || {}) },
      chat: Array.isArray(parsed.chat) ? parsed.chat.slice(-16) : []
    };
  } catch {
    return initial;
  }
}

export function saveLearningState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be disabled or full; the app remains usable for this session.
  }
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}