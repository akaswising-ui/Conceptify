import { createWriteStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { createGzip } from 'node:zlib';

import { languageSeeds } from '../src/languages/languageSeeds.js';
import { uploadedWordPacks } from '../src/languages/uploadedWordPacks.js';
import {
  CURRICULUM_SHAPE,
  SEASONS,
  UNIT_THEMES,
  CHAPTER_TOPICS,
  LESSON_EXERCISE_ROUNDS,
  buildLanguageWordBank,
  getLessonDescriptor,
  createLessonRepetitionQueue
} from '../src/languages/curriculumEngine.js';
import { scriptCurricula } from '../src/languages/scriptSchoolData.js';
import { languageCourseUnits, languageLessons, exerciseSequence } from '../src/languages/languagePathData.js';
import {
  programmingTracks,
  starterProjectPacks
} from '../src/programming/programmingCatalog.js';
import {
  PROGRAMMING_CURRICULUM_SHAPE,
  PROGRAMMING_SEASONS,
  PROGRAMMING_UNITS,
  PROGRAMMING_SECTIONS,
  PROGRAMMING_EXERCISE_STEPS,
  createProgrammingLesson
} from '../src/programming/programmingCurriculum.js';

const outputDirectory = new URL('../public/offline-content/', import.meta.url);
const outputPath = (name) => new URL(name, outputDirectory);
const TOTAL_LANGUAGE_LESSONS = Object.keys(languageSeeds).reduce((sum, id) => {
  const words = buildLanguageWordBank(id, languageSeeds[id], {}, uploadedWordPacks[id] || []);
  return sum + words.length;
}, 0);
const TOTAL_PROGRAMMING_LESSONS = programmingTracks.length * PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack;
const ROWS_PER_SHARD = 10000;

async function writeCompressedJsonLines(baseName, rows) {
  const files = [];
  let shardRows = [];
  let shardIndex = 0;

  async function flushShard() {
    if (shardRows.length === 0) return;
    const fileName = baseName.slice(0, -9) + `-${String(shardIndex).padStart(4, '0')}.jsonl.gz`;
    const source = Readable.from(shardRows.map((row) => JSON.stringify(row) + String.fromCharCode(10)));
    await pipeline(source, createGzip({ level: 3 }), createWriteStream(outputPath(fileName)));
    files.push(fileName);
    shardRows = [];
    shardIndex += 1;
  }

  for await (const row of rows) {
    shardRows.push(row);
    if (shardRows.length >= ROWS_PER_SHARD) await flushShard();
  }
  await flushShard();
  return files;
}

async function* languageRows() {
  for (const [languageId, seed] of Object.entries(languageSeeds)) {
    const words = buildLanguageWordBank(languageId, seed, {}, uploadedWordPacks[languageId] || []);
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index];
      const season = Math.floor(index / (12 * 9 * 60)) + 1;
      const unit = Math.floor(index / (9 * 60)) % 12 + 1;
      const chapter = Math.floor(index / 60) % 9 + 1;
      const lesson = index % 60 + 1;
      yield {
        kind: 'language-lesson',
        languageId,
        locale: seed.locale || 'und',
        descriptor: getLessonDescriptor(season, unit, chapter, lesson),
        word,
        exercises: createLessonRepetitionQueue(word)
      };
    }
  }
}

async function* programmingRows() {
  for (const track of programmingTracks) {
    for (let season = 1; season <= PROGRAMMING_CURRICULUM_SHAPE.seasons; season += 1) {
      for (let unit = 1; unit <= PROGRAMMING_CURRICULUM_SHAPE.unitsPerSeason; unit += 1) {
        for (let chapter = 1; chapter <= PROGRAMMING_CURRICULUM_SHAPE.chaptersPerUnit; chapter += 1) {
          for (let lesson = 1; lesson <= PROGRAMMING_CURRICULUM_SHAPE.lessonsPerChapter; lesson += 1) {
            yield {
              kind: 'programming-lesson',
              ...createProgrammingLesson(track.id, season, unit, chapter, lesson)
            };
          }
        }
      }
    }
  }
}

await mkdir(outputDirectory, { recursive: true });

const manifest = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  packaging: 'gzip-compressed JSON Lines; bundled as local Android WebView assets',
  languageStudio: {
    trackCount: Object.keys(languageSeeds).length,
    availableVocabularyLessons: TOTAL_LANGUAGE_LESSONS,
    curriculumShape: CURRICULUM_SHAPE,
    seasons: SEASONS,
    units: UNIT_THEMES,
    chapters: CHAPTER_TOPICS,
    exerciseRounds: LESSON_EXERCISE_ROUNDS,
    courseUnits: languageCourseUnits,
    lessonTemplates: languageLessons,
    exerciseSequence,
    scriptCurricula,
    files: []
  },
  programmingStudio: {
    trackCount: programmingTracks.length,
    generatedLessonCount: TOTAL_PROGRAMMING_LESSONS,
    curriculumShape: PROGRAMMING_CURRICULUM_SHAPE,
    tracks: programmingTracks,
    starterProjects: starterProjectPacks,
    seasons: PROGRAMMING_SEASONS,
    units: PROGRAMMING_UNITS,
    sections: PROGRAMMING_SECTIONS,
    exerciseSteps: PROGRAMMING_EXERCISE_STEPS,
    lessonContentIsDeterministicallyGenerated: true,
    files: []
  }
};

await writeFile(outputPath('manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
manifest.languageStudio.files = await writeCompressedJsonLines('language-lessons.jsonl.gz', languageRows());
manifest.programmingStudio.files = await writeCompressedJsonLines('programming-lessons.jsonl.gz', programmingRows());
await writeFile(outputPath('manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  output: 'public/offline-content',
  languageTracks: manifest.languageStudio.trackCount,
  languageVocabularyLessons: TOTAL_LANGUAGE_LESSONS,
  programmingTracks: programmingTracks.length,
  programmingLessons: TOTAL_PROGRAMMING_LESSONS,
  files: ['manifest.json', ...manifest.languageStudio.files, ...manifest.programmingStudio.files],
  shardCount: manifest.languageStudio.files.length + manifest.programmingStudio.files.length
}, null, 2));
