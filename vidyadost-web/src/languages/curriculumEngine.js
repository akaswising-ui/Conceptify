export const CURRICULUM_SHAPE = Object.freeze({
  seasons: 5,
  unitsPerSeason: 12,
  chaptersPerUnit: 9,
  lessonsPerChapter: 60,
  totalLessonsPerLanguage: 32400,
  totalChaptersPerLanguage: 540
});

export const SEASONS = Object.freeze([
  { id: 1, title: 'First Steps', subtitle: 'Build the core sounds, words and simple phrases.', focus: 'Foundations' },
  { id: 2, title: 'Daily Life', subtitle: 'Use the language in familiar everyday situations.', focus: 'Everyday fluency' },
  { id: 3, title: 'Explorer', subtitle: 'Understand people, places, information and new contexts.', focus: 'Real-world communication' },
  { id: 4, title: 'Connector', subtitle: 'Connect ideas through longer reading, writing and conversation.', focus: 'Connected language' },
  { id: 5, title: 'Fluency Path', subtitle: 'Combine skills and use the language with greater independence.', focus: 'Integrated mastery' }
]);

export const UNIT_THEMES = Object.freeze([
  { id: 'greetings', title: 'Greetings & Essentials', icon: '👋', subtitle: 'Open conversations and introduce yourself.' },
  { id: 'people-family', title: 'People & Family', icon: '👨‍👩‍👧', subtitle: 'Talk about people, relationships and home.' },
  { id: 'numbers-time', title: 'Numbers & Time', icon: '⏰', subtitle: 'Count, schedule and talk about time.' },
  { id: 'food-dining', title: 'Food & Dining', icon: '🍜', subtitle: 'Discuss meals, ingredients and ordering.' },
  { id: 'travel-places', title: 'Travel & Places', icon: '✈️', subtitle: 'Navigate transport, directions and places.' },
  { id: 'daily-routine', title: 'Daily Routine', icon: '🌅', subtitle: 'Describe habits, activities and routines.' },
  { id: 'shopping-money', title: 'Shopping & Money', icon: '🛍️', subtitle: 'Ask about prices, products and services.' },
  { id: 'weather-nature', title: 'Weather & Nature', icon: '🌦️', subtitle: 'Describe the natural world and weather.' },
  { id: 'work-study', title: 'Work & Study', icon: '📚', subtitle: 'Talk about learning, work and ideas.' },
  { id: 'health-feelings', title: 'Health & Feelings', icon: '❤️', subtitle: 'Explain feelings, needs and wellbeing.' },
  { id: 'past-future', title: 'Past & Future Grammar', icon: '⏳', subtitle: 'Use time references and sentence patterns.' },
  { id: 'fluency-conversations', title: 'Fluency & Conversations', icon: '🏆', subtitle: 'Combine words and structures in conversation.' }
]);

export const SECTION_THEMES = Object.freeze([
  { id: 1, key: 'foundation', title: 'Foundation Section', subtitle: 'Build recognition, core vocabulary and basic patterns.', firstChapter: 1, lastChapter: 4 },
  { id: 2, key: 'application', title: 'Application Section', subtitle: 'Apply vocabulary through grammar, writing, speaking and mastery.', firstChapter: 5, lastChapter: 9 }
]);

export function getChaptersForSection(sectionId) {
  const section = SECTION_THEMES.find((item) => item.id === Number(sectionId));
  if (!section) return [];
  return CHAPTER_TOPICS.slice(section.firstChapter - 1, section.lastChapter);
}

export const CHAPTER_TOPICS = Object.freeze([
  { id: 'core-words', title: 'Core Words', focus: 'New topic vocabulary' },
  { id: 'listening-lab', title: 'Listening Lab', focus: 'Recognise the spoken form' },
  { id: 'quick-phrases', title: 'Quick Phrases', focus: 'Use short natural expressions' },
  { id: 'reading-check', title: 'Reading Check', focus: 'Understand written context' },
  { id: 'grammar-builder', title: 'Grammar Builder', focus: 'Notice form and word order' },
  { id: 'writing-drill', title: 'Writing Drill', focus: 'Recall and write accurately' },
  { id: 'speaking-practice', title: 'Speaking Practice', focus: 'Say the target language aloud' },
  { id: 'spaced-review', title: 'Spaced Review', focus: 'Recall earlier material without replacing new words' },
  { id: 'unit-mastery', title: 'Unit Mastery', focus: 'Combine the unit skills' }
]);

export const LESSON_EXERCISE_ROUNDS = Object.freeze([
  { id: 'round-1', round: 1, title: 'Vocabulary Recall', modes: ['Vocabulary'] },
  { id: 'round-2-listening', round: 2, title: 'Listening Recall', modes: ['Listening'] },
  { id: 'round-2-reading', round: 2, title: 'Reading Recall', modes: ['Reading'] },
  { id: 'round-3-grammar', round: 3, title: 'Grammar Checkpoint', modes: ['Grammar'] },
  { id: 'round-3-writing', round: 3, title: 'Writing Recall', modes: ['Writing'] },
  { id: 'round-4', round: 4, title: 'Speaking Mastery', modes: ['Speaking'] }
]);

export const LESSON_PAGE_SIZE = 20;

export function getGlobalLessonNumber(season, unit, chapter, lesson) {
  for (const [value, label, max] of [
    [season, 'season', CURRICULUM_SHAPE.seasons],
    [unit, 'unit', CURRICULUM_SHAPE.unitsPerSeason],
    [chapter, 'chapter', CURRICULUM_SHAPE.chaptersPerUnit],
    [lesson, 'lesson', CURRICULUM_SHAPE.lessonsPerChapter]
  ]) {
    if (!Number.isInteger(value) || value < 1 || value > max) {
      throw new RangeError(label + ' must be between 1 and ' + max + '.');
    }
  }
  return (((season - 1) * CURRICULUM_SHAPE.unitsPerSeason + (unit - 1)) *
    CURRICULUM_SHAPE.chaptersPerUnit + (chapter - 1)) *
    CURRICULUM_SHAPE.lessonsPerChapter + lesson;
}

export function getLessonId(season, unit, chapter, lesson) {
  getGlobalLessonNumber(season, unit, chapter, lesson);
  return 's' + season + 'u' + unit + 'c' + chapter + 'l' + lesson;
}

export function getLessonDescriptor(season, unit, chapter, lesson) {
  const globalLessonNumber = getGlobalLessonNumber(season, unit, chapter, lesson);
  const seasonInfo = SEASONS[season - 1];
  const unitInfo = UNIT_THEMES[unit - 1];
  const chapterInfo = CHAPTER_TOPICS[chapter - 1];
  const round = Math.ceil(lesson / 15);
  return {
    id: getLessonId(season, unit, chapter, lesson),
    globalLessonNumber,
    season,
    unit,
    chapter,
    lesson,
    seasonTitle: seasonInfo.title,
    seasonFocus: seasonInfo.focus,
    unitId: unitInfo.id,
    unitTitle: unitInfo.title,
    unitIcon: unitInfo.icon,
    chapterId: chapterInfo.id,
    chapterTitle: chapterInfo.title,
    chapterFocus: chapterInfo.focus,
    lessonBand: round,
    lessonBandTitle: ['New words', 'Guided context', 'Independent recall', 'Mastery review'][round - 1]
  };
}

export function getChapterAvailability(season, unit, chapter, wordCount) {
  const first = getGlobalLessonNumber(season, unit, chapter, 1);
  const last = getGlobalLessonNumber(season, unit, chapter, CURRICULUM_SHAPE.lessonsPerChapter);
  return Math.max(0, Math.min(last, Number(wordCount) || 0) - first + 1);
}

export function getLessonPage(pageIndex) {
  const pageCount = Math.ceil(CURRICULUM_SHAPE.lessonsPerChapter / LESSON_PAGE_SIZE);
  const safePage = Math.max(0, Math.min(pageCount - 1, Number(pageIndex) || 0));
  const start = safePage * LESSON_PAGE_SIZE + 1;
  return { pageIndex: safePage, start, end: Math.min(CURRICULUM_SHAPE.lessonsPerChapter, start + LESSON_PAGE_SIZE - 1), pageCount };
}

export function getLessonRounds() {
  return LESSON_EXERCISE_ROUNDS.map((round) => ({ ...round, modes: [...round.modes] }));
}

export function getAvailableLessonCount(wordBank) {
  return Math.min(CURRICULUM_SHAPE.totalLessonsPerLanguage, Array.isArray(wordBank) ? wordBank.length : 0);
}

export function normalizeLexiconValue(value, languageId) {
  const locale = languageId === 'turkish' ? 'tr-TR' : undefined;
  return String(value ?? '').normalize('NFC').trim().toLocaleLowerCase(locale);
}

export function buildLanguageWordBank(languageId, seed, courseState, uploadedWords = []) {
  const imported = Array.isArray(courseState?.importedWords) ? courseState.importedWords : [];
  const seedWords = [
    ...(Array.isArray(seed?.words) ? seed.words : []),
    ...(Array.isArray(seed?.phrases) ? seed.phrases : [])
  ];
  const combined = [...uploadedWords, ...seedWords, ...imported];
  const seen = new Set();
  const result = [];
  combined.forEach((item, index) => {
    if (!item || typeof item.native !== 'string' || !item.native.trim() ||
        typeof item.meaning !== 'string' || !item.meaning.trim()) return;
    const native = item.native.normalize('NFC').trim();
    const uniqueKey = normalizeLexiconValue(native, languageId);
    if (!uniqueKey || seen.has(uniqueKey)) return;
    seen.add(uniqueKey);
    result.push({
      id: String(item.id || languageId + ':' + uniqueKey),
      native,
      roman: typeof item.roman === 'string' ? item.roman.trim() : '',
      meaning: item.meaning.trim(),
      category: typeof item.category === 'string' ? item.category : 'Starter vocabulary',
      example: typeof item.example === 'string' ? item.example : '',
      grammarNote: typeof item.grammarNote === 'string' ? item.grammarNote : '',
      source: item.source || (index < uploadedWords.length ? 'uploaded curriculum file' : 'language seed')
    });
  });
  return result;
}

export function createLessonRepetitionQueue(word) {
  if (!word || typeof word.native !== 'string' || typeof word.meaning !== 'string') {
    throw new TypeError('A lesson needs one unique native word and its meaning.');
  }
  return [
    { id: 'vocabulary', round: 1, modes: ['Vocabulary'], promptType: 'meaning-choice' },
    { id: 'listening', round: 2, modes: ['Listening'], promptType: 'listening-meaning-choice' },
    { id: 'reading', round: 2, modes: ['Reading'], promptType: 'native-choice' },
    { id: 'grammar', round: 3, modes: ['Grammar'], promptType: 'grammar-note' },
    { id: 'writing', round: 3, modes: ['Writing'], promptType: 'native-word-input' },
    { id: 'speaking', round: 4, modes: ['Speaking'], promptType: 'spoken-recall' }
  ];
}

export function countCompletedLessons(courseState) {
  return Array.isArray(courseState?.completedLessons) ? courseState.completedLessons.length : 0;
}
