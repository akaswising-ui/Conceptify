import test from 'node:test';
import assert from 'node:assert/strict';
import { languageCourseUnits, languageLessons, exerciseSequence } from '../languages/languagePathData.js';
import { languageTracks } from '../data.js';
import { createStarterLessonPack, starterLessonPackIds } from '../languages/starterLessonPacks.js';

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
