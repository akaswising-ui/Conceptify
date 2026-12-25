import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, BookOpen, Bug, CheckCircle2, ChevronRight, Code2, Copy,
  Flame, FolderGit2, Heart, Layers3, Play, RotateCcw, Save, Search,
  Terminal, Zap
} from 'lucide-react';
import { programmingTracks, starterProjectPacks } from '../programming/programmingCatalog.js';
import {
  PROGRAMMING_CURRICULUM_SHAPE, PROGRAMMING_SEASONS, PROGRAMMING_UNITS,
  PROGRAMMING_SECTIONS, PROGRAMMING_EXERCISE_STEPS, createProgrammingLesson, getProgrammingChaptersForSection,
  getProgrammingGlobalLessonNumber, getProgrammingLessonId, getProgrammingLessonPage,
  validateProgrammingSubmission
} from '../programming/programmingCurriculum.js';
import './ProgrammingStudio.css';

const EXERCISE_STEPS = PROGRAMMING_EXERCISE_STEPS;

const dateKey = () => {
  const date=new Date();
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
};

function findFirstIncomplete(completed) {
  const set=new Set(completed);
  for(let number=1;number<=PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack;number+=1) {
    const id=getProgrammingLessonId(
      Math.floor((number-1)/(12*9*60))+1,
      Math.floor(((number-1)%(12*9*60))/(9*60))+1,
      Math.floor(((number-1)%(9*60))/60)+1,
      ((number-1)%60)+1
    );
    if(!set.has(id)) return number;
  }
  return PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack+1;
}

function Stat({icon:Icon,label,value}) {
  return <div className="ps-stat"><span><Icon size={15}/></span><div><b>{value}</b><small>{label}</small></div></div>;
}

export default function ProgrammingStudio({
  initialTrackId='cpp', learning={}, savedProjects={}, codingProgress={}, codingCourseState={},
  hearts=5, onBack=()=>{}, onComplete=()=>{}, onIncorrect=()=>{},
  onLoseHeart=()=>{}, onRestoreHearts=()=>{}, onSaveProject=()=>{},
  onSaveCourseState=()=>{}
}) {
  const [view,setView]=useState('catalog');
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const [trackId,setTrackId]=useState(initialTrackId);
  const [season,setSeason]=useState(1);
  const [unit,setUnit]=useState(1);
  const [section,setSection]=useState(1);
  const [chapter,setChapter]=useState(1);
  const [lessonPage,setLessonPage]=useState(0);
  const [activeLesson,setActiveLesson]=useState(null);
  const [stepIndex,setStepIndex]=useState(0);
  const [answer,setAnswer]=useState(null);
  const [feedback,setFeedback]=useState(null);
  const [editorCode,setEditorCode]=useState('');
  const [writingSnapshot,setWritingSnapshot]=useState('');
  const [saveNotice,setSaveNotice]=useState('');
  const [selectedPack,setSelectedPack]=useState(null);
  const [packCode,setPackCode]=useState('');
  const [packSaved,setPackSaved]=useState(false);
  const [isDailyChallenge,setIsDailyChallenge]=useState(false);
  const startedAt=useRef(Date.now());

  const track=useMemo(()=>programmingTracks.find((item)=>item.id===trackId)||programmingTracks[0],[trackId]);
  const savedTrackState=codingCourseState[trackId]||{};
  const completedLessons=Array.isArray(savedTrackState.completedLessons)?savedTrackState.completedLessons:[];
  const completedSet=useMemo(()=>new Set(completedLessons),[completedLessons]);
  const nextGlobalLesson=useMemo(()=>findFirstIncomplete(completedLessons),[completedLessons]);
  const progress=completedLessons.length/PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack*100;
  const chapters=getProgrammingChaptersForSection(section,track,season,unit);
  const selectedChapter=chapters.find((item)=>item.id===chapter)?.title||track.chapterTopics[chapter-1];
  const filteredTracks=programmingTracks.filter((item)=>{
    const matchesCategory=category==='all'||item.category===category;
    const needle=query.trim().toLowerCase();
    const matchesQuery=!needle||item.name.toLowerCase().includes(needle)||item.id.includes(needle)||item.chapterTopics.some((topic)=>topic.toLowerCase().includes(needle));
    return matchesCategory&&matchesQuery;
  });
  const currentStep=EXERCISE_STEPS[stepIndex];
  const currentStepData=activeLesson ? ({
    syntax:activeLesson.syntaxQuestion,
    logic:activeLesson.logicQuestion,
    reading:activeLesson.readingQuestion,
    debugging:activeLesson.debugQuestion
  })[currentStep?.id] : null;

  useEffect(()=>{
    const saved=savedProjects[trackId]||savedProjects[track.name]||null;
    setEditorCode(saved?.code||track.sampleCode);
    setSaveNotice(saved?.savedAt?'Saved draft restored':'');
  },[trackId,track.name,track.sampleCode,savedProjects]);

  const saveCourseState=(patch)=>{
    onSaveCourseState(trackId,{
      ...savedTrackState,
      ...patch,
      completedLessons:Array.from(new Set([...(savedTrackState.completedLessons||[]),...(patch.completedLessons||[])])),
      completedChapters:Array.from(new Set([...(savedTrackState.completedChapters||[]),...(patch.completedChapters||[])]))
    });
  };

  const openTrack=(nextTrackId)=>{
    setTrackId(nextTrackId);
    setSeason(1);setUnit(1);setSection(1);setChapter(1);setLessonPage(0);
    setView('course');
  };

  const beginLesson=(lessonNumber)=>{
    const descriptor=createProgrammingLesson(trackId,season,unit,chapter,lessonNumber);
    setActiveLesson(descriptor);
    setIsDailyChallenge(false);
    setStepIndex(0);setAnswer(null);setFeedback(null);setWritingSnapshot('');
    const saved=savedProjects[trackId]||savedProjects[track.name]||null;
    setEditorCode(saved?.code||track.sampleCode);
    startedAt.current=Date.now();
    setView('lesson');
  };

  const advanceStep=()=>{
    if(stepIndex===EXERCISE_STEPS.length-1){
      finishLesson();
      return;
    }
    setStepIndex((value)=>value+1);
    setAnswer(null);
    setFeedback(null);
    if(stepIndex===3){
      setEditorCode(track.sampleCode);
    }
  };

  const checkChoice=()=>{
    if(answer===null||!currentStepData||hearts<=0)return;
    if(answer===currentStepData.correctIndex){
      setFeedback({ok:true,message:'Correct. '+(currentStep.id==='syntax'?'You identified the language syntax.':currentStep.id==='logic'?'The logic preserves the required result.':currentStep.id==='reading'?'You traced the expression correctly.':'The correction protects the expected behavior.')});
    }else{
      onIncorrect();
      onLoseHeart();
      setFeedback({ok:false,message:'Not quite. Correct answer: '+currentStepData.correctAnswer+'. Review the explanation and try this step again.'});
    }
  };

  const submitCode=(isLive)=>{
    if(!activeLesson)return;
    const checked=validateProgrammingSubmission(trackId,editorCode);
    if(!checked.ok){
      onIncorrect();onLoseHeart();
      setFeedback({ok:false,message:checked.message});
      return;
    }
    if(editorCode.trim()===track.sampleCode.trim()){
      onIncorrect();onLoseHeart();
      setFeedback({ok:false,message:'Adapt the reference example to the current lesson prompt before submitting.'});
      return;
    }
    if(isLive && editorCode.trim()===writingSnapshot.trim()){
      onIncorrect();onLoseHeart();
      setFeedback({ok:false,message:'The live challenge needs one additional change. Add the zero-input guard or a second test.'});
      return;
    }
    onSaveProject(trackId,editorCode);
    setSaveNotice('Draft saved locally');
    setFeedback({
      ok:true,
      message:checked.message+(isLive?' Live coding source check completed.':' Code-writing source check completed.')
    });
    if(!isLive)setWritingSnapshot(editorCode);
  };

  const finishLesson=()=>{
    if(!activeLesson)return;
    const previous=savedTrackState.completedLessons||[];
    const updated=Array.from(new Set([...previous,activeLesson.id]));
    const chapterKey='s'+season+'u'+unit+'c'+chapter;
    const completedInChapter=updated.filter((id)=>id.startsWith(chapterKey+'l')).length;
    const chapters=completedInChapter===60?[...(savedTrackState.completedChapters||[]),chapterKey]:(savedTrackState.completedChapters||[]);
    const dailyDate=isDailyChallenge?dateKey():(savedTrackState.dailyChallengeDate||'');
    const dailyDone=isDailyChallenge?true:(savedTrackState.dailyChallengeDate===dateKey()?Boolean(savedTrackState.dailyChallengeDone):false);
    saveCourseState({
      completedLessons:updated,
      completedChapters:chapters,
      lastLessonId:activeLesson.id,
      dailyChallengeDate:dailyDate===dateKey()?dailyDate:'',
      dailyChallengeDone:dailyDate===dateKey()?dailyDone:false,
      lastStudiedAt:new Date().toISOString()
    });
    const elapsed=Math.max(1,Math.round((Date.now()-startedAt.current)/60000));
    onComplete({
      courseId:trackId,
      title:track.name+' · '+activeLesson.conceptName,
      minutes:elapsed,
      points:30,
      progressDelta:100/PROGRAMMING_CURRICULUM_SHAPE.totalLessonsPerTrack
    });
    setView('course');
    setActiveLesson(null);
    setFeedback(null);
    setIsDailyChallenge(false);
  };

  const startDailyChallenge=()=>{
    const target=Math.min(32400,nextGlobalLesson);
    const s=Math.floor((target-1)/(12*9*60))+1;
    const u=Math.floor(((target-1)%(12*9*60))/(9*60))+1;
    const c=Math.floor(((target-1)%(9*60))/60)+1;
    const l=((target-1)%60)+1;
    setSeason(s);setUnit(u);setChapter(c);setSection(c<=4?1:2);setLessonPage(Math.floor((l-1)/20));
    const descriptor=createProgrammingLesson(trackId,s,u,c,l);
    setActiveLesson(descriptor);setIsDailyChallenge(true);setStepIndex(0);setAnswer(null);setFeedback(null);setWritingSnapshot('');
    setEditorCode(track.sampleCode);startedAt.current=Date.now();setView('lesson');
    onSaveCourseState(trackId,{...savedTrackState,dailyChallengeDate:dateKey(),dailyChallengeDone:false});
  };

  const beginProjectPack=(pack)=>{
    setSelectedPack(pack);
    const candidate=programmingTracks.find((item)=>pack.area.toLowerCase().includes(item.name.toLowerCase()))||track;
    setTrackId(candidate.id);
    setPackCode(savedProjects[pack.id]?.code||candidate.sampleCode);
    setPackSaved(false);
    setView('pack');
  };

  const savePack=()=>{
    if(!selectedPack)return;
    onSaveProject(selectedPack.id,packCode);
    setPackSaved(true);
  };

  const page=getProgrammingLessonPage(lessonPage);
  const lessonTiles=Array.from({length:20},(_,index)=>{
    const lessonNumber=page.start+index;
    const id=getProgrammingLessonId(season,unit,chapter,lessonNumber);
    const global=getProgrammingGlobalLessonNumber(season,unit,chapter,lessonNumber);
    return {lessonNumber,id,global,complete:completedSet.has(id),unlocked:completedSet.has(id)||global<=nextGlobalLesson};
  });

  if(view==='lesson'&&activeLesson){
    const isEditor=currentStep?.mode==='editor';
    const isLive=currentStep?.id==='live';
    return (
      <div className="programming-studio page-stack">
        <div className="ps-topline">
          <button className="ps-back" onClick={()=>{setView('course');setActiveLesson(null);}}><ArrowLeft size={15}/> Course path</button>
          <span className="ps-kicker">{track.name.toUpperCase()} · {activeLesson.id.toUpperCase()}</span>
          <span className="ps-pill">{stepIndex+1}/6</span>
        </div>
        <section className="ps-panel ps-lesson">
          <div className="ps-lesson-meta">
            <span>{currentStep?.label}</span>
            <b>Recall round {currentStep?.round}/4</b>
          </div>
          <div className="ps-progress"><i style={{width:((stepIndex+1)/6*100)+'%'}}/></div>
          <span className="ps-eyebrow">{track.name} · {activeLesson.chapterTopic}</span>
          <h2>{activeLesson.conceptName}</h2>
          <p className="ps-prompt">{currentStep?.id==='syntax'?'Which syntax form is valid for the selected track?':currentStep?.id==='logic'?'What is the correct result for this problem?':currentStep?.id==='reading'?'What does a correct solution do in this code-reading scenario?':'Which debugging action fixes the current edge-case risk?'}</p>
          {isEditor?(
            <div className="ps-editor-block">
              <div className="ps-editor-tools"><span><Code2 size={14}/> {isLive?'LIVE CODING EDITOR':'CODE WRITING EDITOR'} · {track.name}</span><button onClick={()=>setEditorCode(track.sampleCode)}><RotateCcw size={13}/> Reset example</button></div>
              <div className="ps-syntax-tip"><b>Syntax guide</b><code>{track.syntax}</code><small>{track.debugHint}</small></div>
              <div className="ps-task-brief"><b>{isLive?activeLesson.livePrompt:activeLesson.writingPrompt}</b><span>{activeLesson.prompt}</span></div>
              <textarea className="ps-code-editor" spellCheck="false" autoCapitalize="off" autoCorrect="off" value={editorCode} readOnly={Boolean(feedback?.ok)} onChange={(event)=>{setEditorCode(event.target.value);setFeedback(null);}} aria-label={track.name+' lesson code editor'}/>
              <div className="ps-editor-foot"><span>{editorCode.split('\n').length} lines · {editorCode.length} characters</span><button disabled={hearts<=0} onClick={()=>submitCode(isLive)}><Play size={13}/> Check source</button></div>
              <p className="ps-runtime-note"><Terminal size={13}/> The current browser build validates source structure only. It does not compile or execute this language.</p>
            </div>
          ):(
            <div className="ps-answer-list">
              {currentStepData?.options.map((option,index)=>(
                <button key={option} className={answer===index?'selected':''} onClick={()=>{setAnswer(index);setFeedback(null);}}>{String.fromCharCode(65+index)}. {option}</button>
              ))}
              {currentStep?.id==='syntax'&&<div className="ps-syntax-tip"><b>Syntax guide</b><code>{track.syntax}</code><small>{track.debugHint}</small></div>}
              {currentStep?.id==='reading'&&<pre className="ps-code-sample">{track.sampleCode}</pre>}
            </div>
          )}
          {feedback&&<div className={'ps-feedback '+(feedback.ok?'ok':'bad')}>{feedback.ok?<CheckCircle2 size={16}/>:<Bug size={16}/>}<span>{feedback.message}</span></div>}
          <div className="ps-lesson-actions">
            {!feedback?(
              !isEditor?<button className="ps-primary" disabled={answer===null||hearts<=0} onClick={checkChoice}>Check answer</button>:null
            ):feedback.ok?(
              <button className="ps-primary" onClick={advanceStep}>{stepIndex===5?'Complete lesson':'Continue'}</button>
            ):(
              <button className="ps-secondary" onClick={()=>setFeedback(null)}>Try again</button>
            )}
            <button className="ps-secondary" onClick={()=>{setView('course');setActiveLesson(null);}}>Exit lesson</button>
          </div>
          {hearts<=0&&<div className="ps-heart-warning">No hearts remaining. <button onClick={onRestoreHearts}><Heart size={13}/> Refill hearts</button></div>}
        </section>
      </div>
    );
  }

  if(view==='pack'&&selectedPack){
    return (
      <div className="programming-studio page-stack">
        <div className="ps-topline"><button className="ps-back" onClick={()=>setView('packs')}><ArrowLeft size={15}/> Project packs</button><span className="ps-kicker">STARTER PROJECT · {selectedPack.id.toUpperCase()}</span></div>
        <section className="ps-panel ps-project-detail">
          <span className="ps-eyebrow">BUILD · SAVE · VERIFY</span>
          <h2>{selectedPack.title}</h2>
          <p>{selectedPack.outcome}</p>
          <div className="ps-project-tags"><span>{selectedPack.area}</span>{selectedPack.skills.map((skill)=><span key={skill}>{skill}</span>)}</div>
          <div className="ps-syntax-tip"><b>Selected track: {track.name}</b><code>{track.syntax}</code><small>{track.debugHint}</small></div>
          <textarea className="ps-code-editor ps-pack-editor" value={packCode} onChange={(event)=>{setPackCode(event.target.value);setPackSaved(false);}} spellCheck="false" aria-label={selectedPack.title+' project editor'}/>
          <div className="ps-editor-foot"><span>{packCode.split('\n').length} lines · local draft</span><button onClick={savePack}><Save size={13}/> Save project</button></div>
          {packSaved&&<div className="ps-feedback ok"><CheckCircle2 size={16}/> Project draft saved on this device.</div>}
          <p className="ps-runtime-note"><Terminal size={13}/> Project editor is local. A compiler or backend execution service is not connected for this track yet.</p>
        </section>
      </div>
    );
  }

  if(view==='packs'){
    return (
      <div className="programming-studio page-stack">
        <div className="ps-topline"><button className="ps-back" onClick={()=>setView('catalog')}><ArrowLeft size={15}/> Catalogue</button><span className="ps-kicker"><FolderGit2 size={14}/> 33 STARTER PROJECT PACKS</span></div>
        <section className="ps-panel ps-catalog-hero"><span className="ps-eyebrow">PROJECT WORKSHOP</span><h2>Build a complete mini-project.</h2><p>Each pack has a defined outcome, recommended technologies and practical skills. Save drafts locally and continue later.</p></section>
        <div className="ps-pack-grid">
          {starterProjectPacks.map((pack)=>(
            <article className="ps-pack-card" key={pack.id}>
              <span className="ps-pack-number">{pack.id.toUpperCase()}</span><h3>{pack.title}</h3><p>{pack.outcome}</p><small>{pack.area}</small>
              <div className="ps-project-tags">{pack.skills.map((skill)=><span key={skill}>{skill}</span>)}</div>
              <button onClick={()=>beginProjectPack(pack)}>Open project <ChevronRight size={14}/></button>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if(view==='course'){
    const completedInChapter=completedLessons.filter((id)=>id.startsWith('s'+season+'u'+unit+'c'+chapter+'l')).length;
    const sectionInfo=PROGRAMMING_SECTIONS.find((item)=>item.id===section);
    return (
      <div className="programming-studio page-stack">
        <div className="ps-topline"><button className="ps-back" onClick={()=>setView('catalog')}><ArrowLeft size={15}/> Catalogue</button><span className="ps-kicker">{track.name.toUpperCase()} · COURSE PATH</span><button className="ps-text-action" onClick={()=>setView('packs')}><FolderGit2 size={14}/> Packs</button></div>
        <section className="ps-panel ps-course-hero">
          <div className="ps-course-heading"><div><span className="ps-eyebrow">{track.category==='concept'?'CONCEPTIFY TRACK':'PROGRAMMING LANGUAGE TRACK'}</span><h2>{track.name}</h2></div><span className="ps-track-mark">{track.category==='concept'?'CX':'{ }'}</span></div>
          <p>Track-specific syntax, logic building, code reading, debugging, code writing and live coding practice.</p>
          <div className="ps-progress-label"><span>{completedLessons.length.toLocaleString()} / 32,400 lessons completed</span><b>{progress.toFixed(3)}%</b></div>
          <div className="ps-progress"><i style={{width:progress+'%'}}/></div>
          <div className="ps-stats">
            <Stat icon={Zap} label="Total XP" value={(learning.xp||0).toLocaleString()}/>
            <Stat icon={Flame} label="Day streak" value={learning.streak||0}/>
            <Stat icon={Heart} label="Hearts" value={hearts}/>
            <Stat icon={BookOpen} label="Chapter" value={completedInChapter+'/60'}/>
          </div>
        </section>
        <section className="ps-panel">
          <div className="ps-section-heading"><div><span className="ps-eyebrow">COURSE JOURNEY</span><h3>Five seasons</h3></div><small>5 × 12 × 9 × 60 = 32,400 lessons</small></div>
          <div className="ps-season-grid">{PROGRAMMING_SEASONS.map((item)=><button key={item.id} className={season===item.id?'active':''} onClick={()=>{setSeason(item.id);setUnit(1);setSection(1);setChapter(1);setLessonPage(0);}}><small>SEASON {item.id}</small><b>{item.title}</b></button>)}</div>
          <p className="ps-muted">{PROGRAMMING_SEASONS[season-1].subtitle}</p>
        </section>
        <section className="ps-panel">
          <div className="ps-section-heading"><div><span className="ps-eyebrow">SEASON {season}</span><h3>Select a unit</h3></div><small>12 units</small></div>
          <div className="ps-unit-grid">{PROGRAMMING_UNITS.map((item)=><button key={item.id} className={unit===item.id?'active':''} onClick={()=>{setUnit(item.id);setSection(1);setChapter(1);setLessonPage(0);}}><span>{item.icon}</span><b>Unit {item.id}</b><small>{item.title}</small></button>)}</div>
          <div className="ps-selected-unit"><b>Unit {unit} · {PROGRAMMING_UNITS[unit-1].title}</b><span>{PROGRAMMING_UNITS[unit-1].subtitle}</span></div>
        </section>
        <section className="ps-panel">
          <div className="ps-section-heading"><div><span className="ps-eyebrow">UNIT {unit}</span><h3>Select a section</h3></div><small>2 sections · 9 chapters</small></div>
          <div className="ps-section-grid">{PROGRAMMING_SECTIONS.map((item)=><button key={item.id} className={section===item.id?'active':''} onClick={()=>{setSection(item.id);setChapter(item.firstChapter);setLessonPage(0);}}><small>SECTION {item.id}</small><b>{item.title}</b><span>{item.subtitle}</span><em>Chapters {item.firstChapter}–{item.lastChapter}</em></button>)}</div>
        </section>
        <section className="ps-panel">
          <div className="ps-section-heading"><div><span className="ps-eyebrow">{sectionInfo.title}</span><h3>Chapter topics</h3></div><small>{chapters.length} chapters</small></div>
          <div className="ps-chapter-grid">{chapters.map((item)=><button key={item.id} className={chapter===item.id?'active':''} onClick={()=>{setChapter(item.id);setLessonPage(0);}}><small>CHAPTER {item.id}</small><b>{item.title}</b><span>{item.focus}</span><em>{completedLessons.filter((id)=>id.startsWith('s'+season+'u'+unit+'c'+item.id+'l')).length}/60 done</em></button>)}</div>
        </section>
        <section className="ps-panel ps-lessons">
          <div className="ps-section-heading"><div><span className="ps-eyebrow">S{season} · U{unit} · SEC{section} · C{chapter}</span><h3>{selectedChapter}</h3></div><small>{completedInChapter}/60 complete</small></div>
          <p className="ps-muted">Each lesson has a unique ID and generated problem inputs. The six practice tasks revisit the lesson through four rounds: syntax + logic, code reading, debugging, then code writing + live coding.</p>
          <div className="ps-page-tabs">{[0,1,2].map((index)=>{const p=getProgrammingLessonPage(index);return <button className={lessonPage===index?'active':''} key={index} onClick={()=>setLessonPage(index)}>{p.start}–{p.end}</button>;})}</div>
          <div className="ps-lesson-grid">{lessonTiles.map((item)=><button key={item.id} disabled={!item.unlocked||hearts<=0} className={item.complete?'complete':item.unlocked?'available':'locked'} onClick={()=>beginLesson(item.lessonNumber)}><span>{item.complete?<CheckCircle2 size={14}/>:item.unlocked?<Play size={13}/>:<span>••</span>}</span><b>{item.lessonNumber}</b></button>)}</div>
          <div className="ps-lessons-foot"><span>5 seasons · 540 chapters · 60 lessons per chapter</span><span>{Math.round(progress)}% track progress</span></div>
        </section>
        <section className="ps-panel ps-daily">
          <div><span className="ps-eyebrow">DAILY CODING CHALLENGE</span><b>{savedTrackState.dailyChallengeDate===dateKey()&&savedTrackState.dailyChallengeDone?'Completed for today':'One focused challenge today'}</b><small>Complete the next lesson to build your daily coding habit.</small></div>
          <button className="ps-primary" disabled={hearts<=0||nextGlobalLesson>32400|| (savedTrackState.dailyChallengeDate===dateKey()&&savedTrackState.dailyChallengeDone)} onClick={startDailyChallenge}>Start challenge <ChevronRight size={14}/></button>
        </section>
        <section className="ps-panel ps-syntax-summary"><div><span className="ps-eyebrow">SYNTAX GUIDE</span><b>{track.name}</b><code>{track.syntax}</code><small>{track.debugHint}</small></div><button className="ps-secondary" onClick={()=>setView('packs')}><FolderGit2 size={14}/> Starter packs</button></section>
      </div>
    );
  }

  return (
    <div className="programming-studio page-stack">
      <div className="ps-topline"><button className="ps-back" onClick={onBack}><ArrowLeft size={15}/> Courses</button><span className="ps-kicker"><Code2 size={14}/> PROGRAMMING STUDIO</span><span className="ps-pill">39 TRACKS</span></div>
      <section className="ps-panel ps-catalog-hero">
        <span className="ps-eyebrow">THINK · BUILD · DEBUG · SHIP</span><h2>Learn a language by solving problems.</h2>
        <p>Choose a programming language or a Conceptify engineering path. Every track has its own saved progress, lesson path, syntax guide and interactive editor.</p>
        <div className="ps-hero-stats"><span><Layers3 size={14}/> 32,400 lesson slots / track</span><span><BookOpen size={14}/> 5 seasons · 12 units · 9 chapters</span><span><FolderGit2 size={14}/> 33 starter packs</span></div>
      </section>
      <div className="ps-catalog-actions"><button className="ps-primary" onClick={()=>setView('packs')}><FolderGit2 size={15}/> Browse 33 project packs</button></div>
      <label className="ps-search"><Search size={17}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search Python, Rust, SQL, algorithms..."/><span>{filteredTracks.length}/39</span></label>
      <div className="ps-filter-tabs">{[['all','All tracks'],['language','Programming languages'],['concept','Conceptify tracks']].map(([id,label])=><button key={id} className={category===id?'active':''} onClick={()=>setCategory(id)}>{label}</button>)}</div>
      <div className="ps-track-grid">
        {filteredTracks.map((item,index)=>{
          const state=codingCourseState[item.id]||{};
          const done=Array.isArray(state.completedLessons)?new Set(state.completedLessons).size:0;
          const percent=done/32400*100;
          return <button key={item.id} className="ps-track-card" onClick={()=>openTrack(item.id)}>
            <span className="ps-track-card-top"><small>{item.category==='concept'?'CONCEPTIFY TRACK':'PROGRAMMING TRACK'}</small><b>{String(index+1).padStart(2,'0')}</b></span>
            <strong>{item.name}</strong><code>{item.syntax}</code><span className="ps-track-progress"><i style={{width:percent+'%'}}/></span><small>{done.toLocaleString()} / 32,400 lessons · {percent.toFixed(2)}%</small><em>Open course <ChevronRight size={13}/></em>
          </button>;
        })}
        {!filteredTracks.length&&<div className="ps-panel">No matching track. Try another language or search term.</div>}
      </div>
      <section className="ps-panel ps-catalog-foot"><span><Zap size={16}/></span><div><b>XP · hearts · streaks · daily challenges</b><small>Progress is stored separately for each track on this device. Export and backup remain available through your Conceptify profile.</small></div></section>
    </div>
  );
}
