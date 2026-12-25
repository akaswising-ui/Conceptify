import test from 'node:test';
import assert from 'node:assert/strict';
import {
  programmingTracks, programmingTrackIds, starterProjectPacks
} from '../programming/programmingCatalog.js';
import {
  PROGRAMMING_CURRICULUM_SHAPE, PROGRAMMING_SEASONS, PROGRAMMING_UNITS,
  PROGRAMMING_SECTIONS, PROGRAMMING_EXERCISE_STEPS, createProgrammingLesson,
  getProgrammingChaptersForSection, getProgrammingGlobalLessonNumber,
  getProgrammingLessonId, getProgrammingLessonPage, getProgrammingTrackProgress,
  validateProgrammingSubmission
} from '../programming/programmingCurriculum.js';

test('catalogue contains 33 programming languages and six Conceptify tracks',()=>{
  assert.equal(programmingTracks.length,39);
  assert.equal(new Set(programmingTrackIds).size,39);
  assert.equal(programmingTracks.filter((track)=>track.category==='language').length,33);
  assert.equal(programmingTracks.filter((track)=>track.category==='concept').length,6);
  for(const id of ['python','javascript','java','c','cpp','csharp','php','sql','html','css','bash','matlab','haskell','erlang','assembly','groovy','vb','rust','go','kotlin','swift','typescript','ruby','r','dart','scala','perl','lua','elixir','julia','solidity','objective-c','fsharp','dsa','webdev','appdev','ml','cyber','cloud']){
    assert.ok(programmingTrackIds.includes(id),'missing track '+id);
  }
});

test('all programming tracks have nine distinct chapter topics and syntax references',()=>{
  for(const track of programmingTracks){
    assert.equal(track.chapterTopics.length,9,track.id);
    assert.equal(new Set(track.chapterTopics).size,9,track.id);
    assert.ok(track.syntax.length>4,track.id);
    assert.ok(track.sampleCode.length>8,track.id);
    assert.ok(track.debugHint.length>12,track.id);
  }
});

test('all 33 starter project packs have unique names, ids and outcomes',()=>{
  assert.equal(starterProjectPacks.length,33);
  assert.equal(new Set(starterProjectPacks.map((pack)=>pack.id)).size,33);
  assert.equal(new Set(starterProjectPacks.map((pack)=>pack.title)).size,33);
  for(const pack of starterProjectPacks){
    assert.ok(pack.outcome.length>20,pack.id);
    assert.ok(pack.area.length>2,pack.id);
    assert.ok(pack.skills.length>=3,pack.id);
  }
});

test('programming curriculum has 5 seasons, 12 units, 9 chapters and 32,400 lessons per track',()=>{
  assert.deepEqual(PROGRAMMING_CURRICULUM_SHAPE,{
    seasons:5,unitsPerSeason:12,sectionsPerUnit:2,chaptersPerUnit:9,
    lessonsPerChapter:60,totalChaptersPerTrack:540,totalLessonsPerTrack:32400
  });
  assert.equal(PROGRAMMING_SEASONS.length,5);
  assert.equal(PROGRAMMING_UNITS.length,12);
  assert.equal(PROGRAMMING_SECTIONS.length,2);
  assert.equal(PROGRAMMING_SECTIONS[0].lastChapter-PROGRAMMING_SECTIONS[0].firstChapter+1,4);
  assert.equal(PROGRAMMING_SECTIONS[1].lastChapter-PROGRAMMING_SECTIONS[1].firstChapter+1,5);
  assert.equal(getProgrammingGlobalLessonNumber(1,1,1,1),1);
  assert.equal(getProgrammingGlobalLessonNumber(5,12,9,60),32400);
  assert.deepEqual(getProgrammingLessonPage(2),{pageIndex:2,start:41,end:60,pageCount:3});
});

test('the 32,400 lesson ids for a track are stable and unique',()=>{
  const ids=new Set();
  for(let season=1;season<=5;season+=1){
    for(let unit=1;unit<=12;unit+=1){
      for(let chapter=1;chapter<=9;chapter+=1){
        for(let lesson=1;lesson<=60;lesson+=1){
          ids.add(getProgrammingLessonId(season,unit,chapter,lesson));
        }
      }
    }
  }
  assert.equal(ids.size,32400);
  assert.ok(ids.has('s1u1c1l1'));
  assert.ok(ids.has('s5u12c9l60'));
});

test('each track generates distinct per-lesson prompts and micro-concepts within a chapter',()=>{
  for(const track of programmingTracks){
    const lessons=Array.from({length:60},(_,index)=>createProgrammingLesson(track.id,1,1,1,index+1));
    assert.equal(new Set(lessons.map((lesson)=>lesson.id)).size,60,track.id);
    assert.equal(new Set(lessons.map((lesson)=>lesson.conceptName)).size,60,track.id);
    assert.equal(new Set(lessons.map((lesson)=>lesson.prompt)).size,60,track.id);
    assert.ok(lessons.every((lesson)=>lesson.syntaxGuide===track.syntax),track.id);
  }
  const first=createProgrammingLesson('cpp',1,1,1,1);
  const last=createProgrammingLesson('cpp',5,12,9,60);
  assert.equal(first.globalLessonNumber,1);
  assert.equal(last.globalLessonNumber,32400);
  assert.notEqual(first.id,last.id);
  assert.notEqual(first.prompt,last.prompt);
});

test('sections expose all nine chapters exactly once',()=>{
  const track=programmingTracks.find((item)=>item.id==='rust');
  const first=getProgrammingChaptersForSection(1,track);
  const second=getProgrammingChaptersForSection(2,track);
  assert.equal(first.length,4);
  assert.equal(second.length,5);
  assert.equal(new Set([...first,...second].map((chapter)=>chapter.id)).size,9);
});

test('all 540 chapter titles are distinct within each programming track',()=>{
  for(const track of programmingTracks){
    const titles=[];
    for(let season=1;season<=5;season+=1){
      for(let unit=1;unit<=12;unit+=1){
        for(let section=1;section<=2;section+=1){
          titles.push(...getProgrammingChaptersForSection(section,track,season,unit).map((chapter)=>chapter.title));
        }
      }
    }
    assert.equal(titles.length,540,track.id);
    assert.equal(new Set(titles).size,540,track.id);
  }
});

test('six different practice modes revisit each concept across four recall rounds',()=>{
  assert.deepEqual(PROGRAMMING_EXERCISE_STEPS.map((step)=>step.id),['syntax','logic','reading','debugging','writing','live']);
  assert.deepEqual(PROGRAMMING_EXERCISE_STEPS.map((step)=>step.round),[1,1,2,3,4,4]);
  assert.deepEqual(PROGRAMMING_EXERCISE_STEPS.map((step)=>step.mode),['choice','choice','choice','choice','editor','editor']);
});

test('code editor source checks detect a missing syntax token and describe compiler limitations',()=>{
  assert.equal(validateProgrammingSubmission('python','').ok,false);
  assert.equal(validateProgrammingSubmission('python','print(2 + 2)').ok,false);
  const valid=validateProgrammingSubmission('cpp','int main() { return 0; }');
  assert.equal(valid.ok,true);
  assert.equal(valid.verified,false);
  assert.match(valid.message,/not a compiler run/i);
  assert.equal(validateProgrammingSubmission('cpp','int main( { return 0; }').ok,false);
});

test('track progress is independent and capped at 100 percent',()=>{
  assert.deepEqual(getProgrammingTrackProgress({completedLessons:['s1u1c1l1','s1u1c1l2','s1u1c1l2']},'python'),{
    completedLessons:2,percent:2/32400*100
  });
});
