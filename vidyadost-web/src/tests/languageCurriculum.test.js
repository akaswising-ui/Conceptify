import test from 'node:test';
import assert from 'node:assert/strict';
import { languageCourseUnits, languageLessons, exerciseSequence } from '../languages/languagePathData.js';
import { languageTracks, languageCatalogOrder } from '../data.js';
import { createInitialState } from '../lib/storage.js';
import { isChapterUnlocked } from '../lib/nativeCore.js';
import { createStarterLessonPack, starterLessonPackIds } from '../languages/starterLessonPacks.js';
import { scriptCurricula } from '../languages/scriptSchoolData.js';
import { languageSeeds } from '../languages/languageSeeds.js';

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
