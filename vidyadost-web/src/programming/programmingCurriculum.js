import { programmingTracks } from './programmingCatalog.js';

export const PROGRAMMING_CURRICULUM_SHAPE = Object.freeze({
  seasons: 5,
  unitsPerSeason: 12,
  sectionsPerUnit: 2,
  chaptersPerUnit: 9,
  lessonsPerChapter: 60,
  totalChaptersPerTrack: 540,
  totalLessonsPerTrack: 32400
});

export const PROGRAMMING_SEASONS = Object.freeze([
  { id:1, title:'Foundations', subtitle:'Build the mental model, core syntax and reliable habits.' },
  { id:2, title:'Control & Data', subtitle:'Use conditions, iteration and structured data confidently.' },
  { id:3, title:'Abstraction', subtitle:'Design functions, interfaces, modules and reusable systems.' },
  { id:4, title:'Engineering', subtitle:'Handle failures, performance, testing and integration.' },
  { id:5, title:'Mastery', subtitle:'Solve integrated problems and reason about trade-offs.' }
]);

export const PROGRAMMING_UNITS = Object.freeze([
  { id:1, title:'Core syntax', subtitle:'Names, expressions and language rules.', icon:'⌘' },
  { id:2, title:'Decision systems', subtitle:'Conditions, branching and invariants.', icon:'⑂' },
  { id:3, title:'Iteration', subtitle:'Loops, traversal and termination.', icon:'↻' },
  { id:4, title:'Reusable logic', subtitle:'Functions, parameters and contracts.', icon:'ƒ' },
  { id:5, title:'Collections', subtitle:'Sequences, indexing and transformations.', icon:'▤' },
  { id:6, title:'Structured data', subtitle:'Records, maps and data modeling.', icon:'◇' },
  { id:7, title:'Reliability', subtitle:'Validation, errors and edge cases.', icon:'盾' },
  { id:8, title:'Architecture', subtitle:'Modules, boundaries and composition.', icon:'▦' },
  { id:9, title:'Algorithms', subtitle:'Complexity, decomposition and search.', icon:'⌬' },
  { id:10, title:'Testing', subtitle:'Assertions, fixtures and regression checks.', icon:'✓' },
  { id:11, title:'Integration', subtitle:'I/O, services and platform interaction.', icon:'⇄' },
  { id:12, title:'Capstone', subtitle:'Combine concepts in a complete project.', icon:'★' }
]);

export const PROGRAMMING_SECTIONS = Object.freeze([
  { id:1, key:'principles', title:'Principles Section', subtitle:'Learn the syntax and understand the idea before applying it.', firstChapter:1, lastChapter:4 },
  { id:2, key:'practice', title:'Practice Section', subtitle:'Apply, debug, test and combine concepts in code.', firstChapter:5, lastChapter:9 }
]);

export const PROGRAMMING_EXERCISE_STEPS = Object.freeze([
  { id:'syntax', label:'Syntax recognition', round:1, mode:'choice' },
  { id:'logic', label:'Logic building', round:1, mode:'choice' },
  { id:'reading', label:'Code reading', round:2, mode:'choice' },
  { id:'debugging', label:'Debugging', round:3, mode:'choice' },
  { id:'writing', label:'Code writing', round:4, mode:'editor' },
  { id:'live', label:'Live coding challenge', round:4, mode:'editor' }
]);

const MICRO_ACTIONS = [
  'Declare a value and make its type explicit','Convert an input and reject invalid data',
  'Add a guard for an empty or missing value','Choose a branch for a boundary condition',
  'Trace a loop and prove its termination','Extract repeated logic into a function',
  'Transform a collection without mutating its source','Look up a key and handle an absent entry',
  'Return a structured error instead of hiding failure','Split a module behind a clear interface',
  'Measure the work performed by an algorithm','Write a test for a previously missed edge case'
];
const MICRO_CONTEXTS = [
  'small positive values','zero and negative values','duplicate records','missing or empty input',
  'large boundary values','a collection with one item'
];

function hashString(value) {
  let hash = 2166136261;
  for (let index=0; index<value.length; index+=1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickOptions(correct, distractors, seed) {
  const values = [correct, ...distractors];
  const shift = seed % values.length;
  const options = values.slice(shift).concat(values.slice(0, shift));
  return { options, correctIndex: options.indexOf(correct), correctAnswer: correct };
}

export function getProgrammingGlobalLessonNumber(season, unit, chapter, lesson) {
  const s=Math.max(1,Math.min(5,Number(season)||1));
  const u=Math.max(1,Math.min(12,Number(unit)||1));
  const c=Math.max(1,Math.min(9,Number(chapter)||1));
  const l=Math.max(1,Math.min(60,Number(lesson)||1));
  return ((s-1)*12*9*60)+((u-1)*9*60)+((c-1)*60)+l;
}

export function getProgrammingLessonId(season,unit,chapter,lesson) {
  return 's'+season+'u'+unit+'c'+chapter+'l'+lesson;
}

export function getProgrammingLessonPage(pageIndex=0) {
  const page=Math.max(0,Math.min(2,Number(pageIndex)||0));
  return { pageIndex:page, start:page*20+1, end:page*20+20, pageCount:3 };
}

export function getProgrammingChaptersForSection(sectionId,track,season=1,unit=1) {
  const section=PROGRAMMING_SECTIONS.find((item)=>item.id===Number(sectionId));
  if (!section || !track) return [];
  const seasonTheme=PROGRAMMING_SEASONS[Math.max(0,Math.min(4,Number(season)-1))];
  const unitTheme=PROGRAMMING_UNITS[Math.max(0,Math.min(11,Number(unit)-1))];
  return track.chapterTopics.slice(section.firstChapter-1,section.lastChapter).map((baseTopic,index)=>{
    const chapterNumber=section.firstChapter+index;
    return {
      id:chapterNumber,
      title:seasonTheme.title+' · '+unitTheme.title+' · '+baseTopic,
      focus:'Track-specific objectives and problems for '+track.name+' in '+seasonTheme.title+' / '+unitTheme.title+'.'
    };
  });
}

export function createProgrammingLesson(trackId,season,unit,chapter,lesson) {
  const track=programmingTracks.find((item)=>item.id===trackId);
  if (!track) throw new Error('Unknown programming track: '+trackId);
  const s=Number(season),u=Number(unit),c=Number(chapter),l=Number(lesson);
  if (![s,u,c,l].every(Number.isInteger) || s<1 || s>5 || u<1 || u>12 || c<1 || c>9 || l<1 || l>60) {
    throw new RangeError('Lesson coordinates must be season 1–5, unit 1–12, chapter 1–9 and lesson 1–60.');
  }
  const globalLessonNumber=getProgrammingGlobalLessonNumber(s,u,c,l);
  const id=getProgrammingLessonId(s,u,c,l);
  const seed=hashString(track.id+':'+id);
  const focus=MICRO_ACTIONS[(l-1)%MICRO_ACTIONS.length]+' for '+MICRO_CONTEXTS[Math.floor((l-1)/MICRO_ACTIONS.length)];
  const chapterTopic=PROGRAMMING_SEASONS[s-1].title+' · '+PROGRAMMING_UNITS[u-1].title+' · '+track.chapterTopics[c-1];
  const firstValue=(seed%89)+11;
  const secondValue=((seed>>>7)%47)+3;
  const expected=firstValue+secondValue;
  const conceptName=chapterTopic+' — '+focus+' · Problem '+String(globalLessonNumber).padStart(5,'0');
  const prompt='Create a '+track.name+' solution for '+focus.toLowerCase()+'. Use the values '+firstValue+' and '+secondValue+', return the computed result '+expected+', and include one validation or boundary test.';
  const syntax=pickOptions(track.syntax,[
    'Use an untyped global variable and skip the function contract.',
    'Copy an unrelated code sample without adapting its syntax.',
    'Ignore the language syntax guide and return a hard-coded value.'
  ],seed);
  const logic=pickOptions(String(expected),[
    String(firstValue-secondValue),String(firstValue*secondValue),String(firstValue+secondValue+1)
  ],seed>>>2);
  const reading=pickOptions('Validate inputs, calculate '+firstValue+' + '+secondValue+' and return '+expected+'.',[
    'Return '+(expected+1)+' without checking the inputs.',
    'Stop before calculating and ignore the output.',
    'Multiply the inputs and label the result as a sum.'
  ],seed>>>4);
  const debugging=pickOptions('Check the input, handle the boundary case and return the calculated result.',[
    'Remove validation and suppress every error.',
    'Read past the end of the collection.',
    'Change shared state before checking the input.'
  ],seed>>>6);
  return {
    id,trackId,season:s,unit:u,chapter:c,lesson:l,globalLessonNumber,
    chapterTopic,conceptName,focus,firstValue,secondValue,expected,prompt,
    syntaxQuestion:syntax,logicQuestion:logic,readingQuestion:reading,debugQuestion:debugging,
    writingPrompt:'Write the function or routine in '+track.name+' that accepts '+firstValue+' and '+secondValue+' and returns '+expected+'. Use the syntax guide and include an edge-case check.',
    livePrompt:'Live challenge: adapt your solution to handle a zero value safely, then add a second test for '+secondValue+' + '+firstValue+'. Explain the expected result in a short code comment.',
    sampleCode:track.sampleCode,
    syntaxGuide:track.syntax,
    debugHint:track.debugHint
  };
}

export function validateProgrammingSubmission(trackId,source) {
  const track=programmingTracks.find((item)=>item.id===trackId);
  if (!track) return { ok:false, message:'Select a supported programming track first.' };
  const code=String(source||'').trim();
  if (code.length<12) return { ok:false, message:'Write a complete solution of at least 12 characters.' };
  if (/\b(TODO|FIXME|your code here|implement here)\b/i.test(code)) return { ok:false, message:'Replace the TODO marker with your own implementation.' };
  if (track.requiredToken && !code.toLowerCase().includes(track.requiredToken.toLowerCase())) {
    return { ok:false, message:'This source check expected the track syntax token: '+track.requiredToken };
  }
  const opens=[...code].filter((character)=>['(','{','['].includes(character)).length;
  const closes=[...code].filter((character)=>[')', '}', ']'].includes(character)).length;
  if (opens!==closes) return { ok:false, message:'The number of opening and closing brackets does not match. Check delimiters.' };
  return {
    ok:true,
    verified:false,
    message:'Source-shape checks passed for '+track.name+'. This is not a compiler run; connect a language-specific runtime to verify execution.'
  };
}

export function getProgrammingTrackProgress(state,trackId) {
  const completed=Array.isArray(state?.completedLessons)?state.completedLessons:[];
  const unique=new Set(completed);
  return { completedLessons:unique.size, percent:Math.min(100,unique.size/PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack*100) };
}

export function getTrackById(trackId) {
  return programmingTracks.find((item)=>item.id===trackId)||null;
}
