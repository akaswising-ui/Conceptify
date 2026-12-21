import { languageCourseUnits, languageLessons, exerciseSequence } from './languagePathData.js';

export const starterLessonPackIds = Object.freeze([
  'japanese', 'korean', 'spanish', 'french', 'german', 'italian', 'portuguese',
  'russian', 'arabic', 'dutch', 'turkish', 'greek', 'hebrew', 'vietnamese',
  'indonesian', 'swahili', 'danish', 'swedish', 'norwegian', 'finnish', 'czech',
  'hungarian', 'romanian', 'sanskrit', 'urdu', 'bengali', 'tai', 'marathi',
  'tamil', 'telugu', 'gujarati', 'punjabi', 'chinese-traditional'
]);

const starterLessonPackSet = new Set(starterLessonPackIds);

export function isStarterLessonPackLanguage(languageId) {
  return starterLessonPackSet.has(languageId);
}

export function createStarterLessonPack(track, seed) {
  if (!track || !isStarterLessonPackLanguage(track.id)) return null;

  const vocabulary = [
    ...(Array.isArray(seed?.phrases) ? seed.phrases : []),
    ...(Array.isArray(seed?.words) ? seed.words : []),
    ...(seed?.sentence ? [seed.sentence] : [])
  ].filter((entry) => entry && typeof entry.native === 'string' && entry.native.trim()
    && typeof entry.meaning === 'string' && entry.meaning.trim());

  return Object.freeze({
    id: track.id,
    name: track.name,
    native: track.native,
    level: track.level || 'Starter',
    locale: seed?.locale || 'und',
    units: languageCourseUnits,
    lessons: languageLessons,
    exerciseTypes: exerciseSequence.map((exercise) => exercise.mode),
    vocabulary
  });
}
