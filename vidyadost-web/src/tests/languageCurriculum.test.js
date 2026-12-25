import test from 'node:test';
import assert from 'node:assert/strict';
import { languageCourseUnits, languageLessons, exerciseSequence } from '../languages/languagePathData.js';
import { languageTracks, languageCatalogOrder } from '../data.js';
import { createInitialState } from '../lib/storage.js';
import { isChapterUnlocked } from '../lib/nativeCore.js';
import { createStarterLessonPack, starterLessonPackIds } from '../languages/starterLessonPacks.js';
import { scriptCurricula } from '../languages/scriptSchoolData.js';
import { languageSeeds } from '../languages/languageSeeds.js';
import {
  CHAPTER_TOPICS, CURRICULUM_SHAPE, LESSON_EXERCISE_ROUNDS, SEASONS, SECTION_THEMES, UNIT_THEMES,
  buildLanguageWordBank, createLessonRepetitionQueue, getAvailableLessonCount,
  getChaptersForSection, getGlobalLessonNumber, getLessonId, getLessonPage
} from '../languages/curriculumEngine.js';
import { uploadedWordPacks } from '../languages/uploadedWordPacks.js';

test('language path contains four units, eight sections and eight chapters', () => {
  assert.equal(languageCourseUnits.length, 4);
  assert.equal(languageCourseUnits.reduce((sum, unit) => sum + unit.sections.length, 0), 8);
  assert.equal(languageLessons.length, 8);
  for (const unit of languageCourseUnits) {
    assert.equal(unit.sections.length, 2, unit.id);
    for (const section of unit.sections) {
      assert.equal(section.chapters.length, 1, section.id);
    }
  }
});

test('every chapter has a unique stable identifier and unit/section relationship', () => {
  assert.equal(new Set(languageLessons.map((lesson) => lesson.id)).size, 8);
  for (const lesson of languageLessons) {
    assert.ok(languageCourseUnits.some((unit) => unit.id === lesson.unitId));
    assert.ok(languageCourseUnits.some((unit) =>
      unit.sections.some((section) => section.id === lesson.sectionId)
    ));
  }
});

test('six required exercise modes are included in each chapter sequence', () => {
  assert.deepEqual(
    exerciseSequence.map((exercise) => exercise.mode),
    ['choice', 'grammar', 'listening', 'reading', 'writing', 'speaking']
  );
});

test('the language catalogue matches the requested 1–40 sequence', () => {
  const expected = [
    'english', 'hindi', 'chinese', 'chinese-traditional',
    'japanese', 'korean', 'spanish', 'french', 'german', 'italian',
    'portuguese', 'russian', 'arabic', 'dutch', 'turkish', 'greek',
    'hebrew', 'vietnamese', 'indonesian', 'swahili', 'ukrainian',
    'polish', 'irish', 'welsh', 'danish', 'swedish', 'norwegian',
    'finnish', 'czech', 'hungarian', 'romanian', 'sanskrit', 'urdu',
    'bengali', 'tai', 'marathi', 'tamil', 'telugu', 'gujarati', 'punjabi'
  ];
  assert.deepEqual(languageCatalogOrder, expected);
  assert.deepEqual(languageTracks.map((track) => track.id), expected);
  assert.deepEqual(languageTracks.map((track) => track.catalogNumber), expected.map((_, index) => index + 1));
});

test('each language has independent persistent progress keys', () => {
  const initial = createInitialState();
  assert.deepEqual(Object.keys(initial.languageProgress), languageCatalogOrder);
  assert.equal(new Set(Object.keys(initial.languageProgress)).size, 40);
  assert.deepEqual(initial.languageCourseState, {});
  for (const id of languageCatalogOrder) assert.equal(initial.languageProgress[id], 0);
});

test('the six named Conceptify starter paths have dedicated packs', () => {
  const ids = new Set(starterLessonPackIds);
  for (const id of ['chinese-traditional', 'sanskrit', 'urdu', 'bengali', 'tai', 'marathi']) {
    assert.ok(ids.has(id), 'missing starter pack: ' + id);
  }
});

test('chapter unlocking allows only the next chapter or a completed review', () => {
  assert.equal(isChapterUnlocked(0, 0, false), true);
  assert.equal(isChapterUnlocked(1, 1, false), true);
  assert.equal(isChapterUnlocked(2, 1, false), false);
  assert.equal(isChapterUnlocked(2, 1, true), true);
  assert.equal(isChapterUnlocked(-1, 0, false), false);
});

test('the 33 requested starter packs resolve to distinct catalogue courses', () => {
  assert.equal(starterLessonPackIds.length, 33);
  assert.equal(new Set(starterLessonPackIds).size, 33);
  const catalogueIds = new Set(languageTracks.map((track) => track.id));
  for (const id of starterLessonPackIds) assert.ok(catalogueIds.has(id), 'missing course: ' + id);
});

test('a starter pack contains its own localized seed, four units and six exercise types', () => {
  const track = languageTracks.find((item) => item.id === 'japanese');
  const seed = {
    locale: 'ja-JP',
    phrases: [{ native: 'こんにちは', roman: 'konnichiwa', meaning: 'Hello' }],
    sentence: { native: '私は学習者です。', roman: 'watashi wa gakushusha desu', meaning: 'I am a learner' }
  };
  const pack = createStarterLessonPack(track, seed);
  assert.equal(pack.id, 'japanese');
  assert.equal(pack.locale, 'ja-JP');
  assert.equal(pack.units.length, 4);
  assert.equal(pack.lessons.length, 8);
  assert.deepEqual(pack.exerciseTypes, ['choice', 'grammar', 'listening', 'reading', 'writing', 'speaking']);
  assert.equal(pack.vocabulary.length, 2);
});


test('all 40 language courses have a dedicated Script School curriculum', () => {
  for (const languageId of languageCatalogOrder) {
    const curriculum = scriptCurricula[languageId];
    assert.ok(curriculum, 'missing Script School curriculum: ' + languageId);
    assert.ok(Array.isArray(curriculum.groups) && curriculum.groups.length > 0, 'missing script groups: ' + languageId);
    assert.ok(curriculum.groups.every((group) => Array.isArray(group.items) && group.items.length > 0), 'empty script group: ' + languageId);
    assert.ok(['ltr', 'rtl'].includes(curriculum.direction), 'invalid writing direction: ' + languageId);
  }
});


test('all 33 starter packs have their own localized lesson seed and eight-chapter path', () => {
  for (const id of starterLessonPackIds) {
    const track = languageTracks.find((item) => item.id === id);
    const seed = languageSeeds[id];
    assert.ok(track, 'missing track: ' + id);
    assert.ok(seed, 'missing localized lesson seed: ' + id);
    assert.ok(seed.locale && seed.locale !== 'und', 'missing locale: ' + id);
    assert.ok(Array.isArray(seed.phrases) && seed.phrases.length >= 4, 'missing starter vocabulary: ' + id);
    assert.ok(seed.sentence?.native && seed.sentence?.meaning, 'missing sample sentence: ' + id);
    const pack = createStarterLessonPack(track, seed);
    assert.ok(pack, 'starter pack did not resolve: ' + id);
    assert.equal(pack.units.length, 4, id);
    assert.equal(pack.lessons.length, 8, id);
    assert.equal(pack.vocabulary.length >= 5, true, id);
  }
});

test('the six additional Conceptify paths use the requested scripts and locale variants', () => {
  assert.equal(languageSeeds['chinese-traditional'].locale, 'zh-TW');
  assert.equal(languageSeeds.sanskrit.locale, 'hi-IN');
  assert.equal(languageSeeds.urdu.locale, 'ur-PK');
  assert.equal(languageSeeds.bengali.locale, 'bn-BD');
  assert.equal(languageSeeds.tai.locale, 'th-TH');
  assert.match(languageSeeds.tai.variety, /Central Thai/i);
  assert.equal(languageSeeds.marathi.locale, 'mr-IN');
});


test('seasonal curriculum has exactly 32,400 unique lesson slots and 540 chapters per language', () => {
  assert.equal(CURRICULUM_SHAPE.seasons, 5);
  assert.equal(CURRICULUM_SHAPE.unitsPerSeason, 12);
  assert.equal(CURRICULUM_SHAPE.chaptersPerUnit, 9);
  assert.equal(CURRICULUM_SHAPE.lessonsPerChapter, 60);
  assert.equal(SEASONS.length, 5);
  assert.equal(UNIT_THEMES.length, 12);
  assert.equal(SECTION_THEMES.length, 2);
  assert.deepEqual(getChaptersForSection(1).map((item) => item.id), CHAPTER_TOPICS.slice(0, 4).map((item) => item.id));
  assert.deepEqual(getChaptersForSection(2).map((item) => item.id), CHAPTER_TOPICS.slice(4).map((item) => item.id));
  assert.equal(getChaptersForSection(1).length + getChaptersForSection(2).length, 9);
  assert.equal(CHAPTER_TOPICS.length, 9);
  assert.equal(5 * 12 * 9 * 60, 32400);
  assert.equal(5 * 12 * 9, 540);
  assert.equal(getGlobalLessonNumber(1, 1, 1, 1), 1);
  assert.equal(getGlobalLessonNumber(5, 12, 9, 60), 32400);
});

test('all 32,400 generated lesson identifiers are stable and unique', () => {
  const ids = new Set();
  for (let season = 1; season <= 5; season += 1) {
    for (let unit = 1; unit <= 12; unit += 1) {
      for (let chapter = 1; chapter <= 9; chapter += 1) {
        for (let lesson = 1; lesson <= 60; lesson += 1) {
          ids.add(getLessonId(season, unit, chapter, lesson));
        }
      }
    }
  }
  assert.equal(ids.size, 32400);
  assert.ok(ids.has('s1u1c1l1'));
  assert.ok(ids.has('s5u12c9l60'));
});

test('the 60 lessons in a chapter are exposed in three navigable pages', () => {
  assert.deepEqual(getLessonPage(0), { pageIndex: 0, start: 1, end: 20, pageCount: 3 });
  assert.deepEqual(getLessonPage(1), { pageIndex: 1, start: 21, end: 40, pageCount: 3 });
  assert.deepEqual(getLessonPage(2), { pageIndex: 2, start: 41, end: 60, pageCount: 3 });
  assert.deepEqual(getLessonPage(999), { pageIndex: 2, start: 41, end: 60, pageCount: 3 });
});

test('the four recall rounds cover all six required exercise modes', () => {
  assert.deepEqual(
    [...new Set(LESSON_EXERCISE_ROUNDS.flatMap((round) => round.modes))],
    ['Vocabulary', 'Listening', 'Reading', 'Grammar', 'Writing', 'Speaking']
  );
  const queue = createLessonRepetitionQueue({ native: '你好', meaning: 'Hello' });
  assert.equal(queue.length, 6);
  assert.deepEqual(queue.map((step) => step.round), [1, 2, 2, 3, 3, 4]);
  assert.deepEqual(queue.map((step) => step.modes[0]), ['Vocabulary', 'Listening', 'Reading', 'Grammar', 'Writing', 'Speaking']);
  assert.throws(() => createLessonRepetitionQueue(null), /unique native word/);
});

test('uploaded starter word banks and the existing seed bank remain language-specific and deduplicated', () => {
  assert.equal(Object.keys(uploadedWordPacks).length, 34);
  let uploadedEntryCount = 0;
  for (const entries of Object.values(uploadedWordPacks)) {
    assert.equal(entries.length, 12);
    uploadedEntryCount += entries.length;
  }
  assert.equal(uploadedEntryCount, 408);

  for (const languageId of languageCatalogOrder) {
    const track = languageTracks.find((item) => item.id === languageId);
    const bank = buildLanguageWordBank(
      languageId,
      languageSeeds[languageId],
      {},
      uploadedWordPacks[languageId] || []
    );
    assert.ok(track, 'Missing track: ' + languageId);
    assert.ok(bank.length >= 4, 'No vocabulary available: ' + languageId);
    const nativeWords = bank.map((item) => item.native.normalize('NFC').toLocaleLowerCase());
    assert.equal(new Set(nativeWords).size, bank.length, 'Duplicate native words in ' + languageId);
    assert.equal(getAvailableLessonCount(bank), bank.length);
  }
});

test('a lesson word is not reused for a second new lesson in the same language', () => {
  const bank = buildLanguageWordBank(
    'chinese',
    languageSeeds.chinese,
    {},
    uploadedWordPacks.chinese || []
  );
  const first = bank[0];
  const second = bank[1];
  assert.notEqual(first.id, second.id);
  assert.notEqual(first.native, second.native);
  assert.equal(getLessonId(1, 1, 1, 1), 's1u1c1l1');
  assert.equal(getLessonId(1, 1, 1, 2), 's1u1c1l2');
});

test('the 34 language lessons imported from the uploaded HTML remain separate from Script School character packs', () => {
  assert.ok(uploadedWordPacks.chinese.some((word) => word.native === '你好'));
  assert.ok(uploadedWordPacks['chinese-traditional'].some((word) => word.native === '謝謝'));
  assert.ok(uploadedWordPacks.japanese.some((word) => word.native === 'こんにちは'));
  assert.ok(uploadedWordPacks.korean.some((word) => word.native === '안녕하세요'));
  assert.ok(uploadedWordPacks.tai.some((word) => word.native === 'สวัสดี'));
  assert.ok(uploadedWordPacks.marathi.some((word) => word.native === 'नमस्कार'));
});
