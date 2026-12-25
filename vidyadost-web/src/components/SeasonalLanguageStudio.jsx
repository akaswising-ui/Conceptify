import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarCheck, CheckCircle2, ChevronLeft,
  ChevronRight, Flame, Headphones, Languages, LockKeyhole, Mic, PencilLine,
  Play, RotateCcw, Search, Sparkles, Trophy, Volume2, XCircle, Zap
} from 'lucide-react';
import { languageTracks } from '../data.js';
import { languageSeeds } from '../languages/languageSeeds.js';
import { uploadedWordPacks } from '../languages/uploadedWordPacks.js';
import {
  CHAPTER_TOPICS, CURRICULUM_SHAPE, LESSON_PAGE_SIZE, SEASONS, SECTION_THEMES, UNIT_THEMES,
  buildLanguageWordBank, createLessonRepetitionQueue, getAvailableLessonCount,
  getChaptersForSection, getGlobalLessonNumber, getLessonDescriptor, getLessonId, getLessonPage
} from '../languages/curriculumEngine.js';
import ScriptSchool from './ScriptSchool.jsx';
import './SeasonalLanguageStudio.css';

function normalize(value, languageId) {
  const locale = languageId === 'turkish' ? 'tr-TR' : undefined;
  return String(value ?? '').normalize('NFC').trim().toLocaleLowerCase(locale).replace(/\s+/g, ' ');
}

function localDayKey() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function buildChoices(word, wordBank, field) {
  const answer = field === 'native' ? word.native : word.meaning;
  const candidates = [];
  const seen = new Set([normalize(answer)]);
  for (const item of wordBank) {
    const value = String(item[field] || '').trim();
    const key = normalize(value);
    if (!value || seen.has(key)) continue;
    seen.add(key);
    candidates.push(value);
    if (candidates.length === 3) break;
  }
  const options = [answer, ...candidates];
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
  }
  return options;
}

function speakText(value, locale) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(value);
  utterance.lang = locale || 'en';
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
  return true;
}

function nextUncompletedLesson(wordCount, completedSet) {
  for (let globalNumber = 1; globalNumber <= wordCount; globalNumber += 1) {
    let remaining = globalNumber - 1;
    const season = Math.floor(remaining / (12 * 9 * 60)) + 1;
    remaining %= 12 * 9 * 60;
    const unit = Math.floor(remaining / (9 * 60)) + 1;
    remaining %= 9 * 60;
    const chapter = Math.floor(remaining / 60) + 1;
    const lesson = remaining % 60 + 1;
    const id = getLessonId(season, unit, chapter, lesson);
    if (!completedSet.has(id)) return { season, unit, chapter, lesson, globalNumber, id };
  }
  return null;
}

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="sl-stat">
      <span className={'sl-stat-icon ' + tone}><Icon size={15} /></span>
      <span><b>{value}</b><small>{label}</small></span>
    </div>
  );
}

export default function SeasonalLanguageStudio({
  learning,
  initialLanguage = 'chinese',
  hearts = 5,
  onBack,
  onComplete,
  onLoseHeart,
  onRestoreHearts,
  onSaveCourseState,
  onSelectLanguage
}) {
  const [view, setView] = useState('catalog');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [season, setSeason] = useState(1);
  const [unit, setUnit] = useState(1);
  const [section, setSection] = useState(1);
  const [chapter, setChapter] = useState(1);
  const [lessonPage, setLessonPage] = useState(0);
  const [scriptReturnView, setScriptReturnView] = useState('course');
  const [activeLesson, setActiveLesson] = useState(null);
  const [queue, setQueue] = useState([]);
  const [answer, setAnswer] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [audioNotice, setAudioNotice] = useState('');
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);

  const track = languageTracks.find((item) => item.id === selectedLanguage) || languageTracks[0];
  const seed = languageSeeds[selectedLanguage] || languageSeeds.english;
  const courseState = learning?.languageCourseState?.[selectedLanguage] || {};
  const wordBank = useMemo(
    () => buildLanguageWordBank(selectedLanguage, seed, courseState, uploadedWordPacks[selectedLanguage] || []),
    [selectedLanguage, seed, courseState.importedWords]
  );
  const availableLessons = getAvailableLessonCount(wordBank);
  const completedLessons = Array.isArray(courseState.completedLessons) ? courseState.completedLessons : [];
  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const completedWordIds = Array.isArray(courseState.masteredWordIds) ? courseState.masteredWordIds : [];
  const dueReviewWords = useMemo(() => Object.entries(courseState.reviewSchedule || {})
    .filter(([, record]) => Number(record?.dueAt || 0) <= Date.now())
    .map(([wordId, record]) => ({ word: wordBank.find((item) => item.id === wordId), record }))
    .filter((item) => item.word)
    .slice(0, 24), [courseState.reviewSchedule, wordBank]);
  const today = localDayKey();
  const dailyChallengeDone = courseState.dailyChallengeDate === today;
  const weeklyXp = (learning?.activityLog || [])
    .filter((entry) => entry.kind === 'language' && entry.courseId === selectedLanguage &&
      Date.now() - new Date(entry.completedAt).getTime() <= 7 * 24 * 60 * 60 * 1000)
    .reduce((sum, entry) => sum + (Number(entry.points) || 0), 0);

  const filteredTracks = useMemo(() => {
    const query = catalogQuery.trim().toLocaleLowerCase();
    if (!query) return languageTracks;
    return languageTracks.filter((item) =>
      [item.catalogNumber, item.id, item.name, item.native, item.level, item.description]
        .join(' ').toLocaleLowerCase().includes(query)
    );
  }, [catalogQuery]);

  const selectedUnit = UNIT_THEMES[unit - 1];
  const selectedSection = SECTION_THEMES[section - 1];
  const visibleChapters = getChaptersForSection(section);
  const selectedChapter = CHAPTER_TOPICS[chapter - 1];
  const firstIncomplete = useMemo(() => nextUncompletedLesson(availableLessons, completedSet), [availableLessons, completedSet]);
  const progressPercent = Math.min(100, (completedSet.size / CURRICULUM_SHAPE.totalLessonsPerLanguage) * 100);
  const activeStep = queue[0] || null;
  const choices = useMemo(() => {
    if (!activeLesson || !activeStep) return [];
    const field = activeStep.promptType === 'native-choice' ? 'native' : 'meaning';
    return buildChoices(activeLesson.word, wordBank, field);
  }, [activeLesson, activeStep, wordBank]);

  const saveCourseState = (patch) => {
    onSaveCourseState?.(selectedLanguage, patch);
  };

  const closeLesson = () => {
    setActiveLesson(null);
    setQueue([]);
    setAnswer('');
    setTypedAnswer('');
    setFeedback(null);
    setIsDailyChallenge(false);
    setView('course');
  };

  const startLesson = (location, daily = false) => {
    if (!location) return;
    if (hearts <= 0) {
      setAudioNotice('No hearts left. Refill hearts to continue practising.');
      return;
    }
    const descriptor = getLessonDescriptor(location.season, location.unit, location.chapter, location.lesson);
    const word = wordBank[descriptor.globalLessonNumber - 1];
    if (!word) {
      setAudioNotice('This lesson needs a new, unique vocabulary entry. Open Script Guide → Dictionary Import and add a reviewed word pack for this language.');
      return;
    }
    const rounds = createLessonRepetitionQueue(word).map((step) => ({
      ...step,
      expected: step.promptType === 'native-word-input' ? word.native : word.meaning
    }));
    setActiveLesson({ descriptor, word, startedAt: Date.now(), alreadyCompleted: completedSet.has(descriptor.id) });
    setQueue(rounds);
    setAnswer('');
    setTypedAnswer('');
    setFeedback(null);
    setAudioNotice('');
    setIsDailyChallenge(daily);
    setView('lesson');
  };

  const startNextLesson = () => {
    if (!firstIncomplete) {
      setAudioNotice('All currently loaded unique vocabulary has been completed. Import a larger language word pack to unlock more new lessons.');
      return;
    }
    startLesson(firstIncomplete, false);
  };

  const startDailyChallenge = () => {
    if (dailyChallengeDone) return;
    if (!firstIncomplete) {
      setAudioNotice('Add new vocabulary in Script Guide before starting another unique-word challenge.');
      return;
    }
    startLesson(firstIncomplete, true);
  };

  const startSpacedReview = (entry) => {
    if (!entry?.word || hearts <= 0) return;
    const descriptor = firstIncomplete
      ? getLessonDescriptor(firstIncomplete.season, firstIncomplete.unit, firstIncomplete.chapter, firstIncomplete.lesson)
      : getLessonDescriptor(1, 1, 1, 1);
    const rounds = createLessonRepetitionQueue(entry.word).map((step) => ({
      ...step,
      expected: step.promptType === 'native-word-input' ? entry.word.native : entry.word.meaning
    }));
    setActiveLesson({ descriptor, word: entry.word, startedAt: Date.now(), alreadyCompleted: true, isReview: true });
    setQueue(rounds);
    setAnswer('');
    setTypedAnswer('');
    setFeedback(null);
    setAudioNotice('');
    setIsDailyChallenge(false);
    setView('lesson');
  };

  const checkAnswer = () => {
    if (!activeStep || feedback || hearts <= 0) return;
    if (activeStep.promptType === 'spoken-recall') {
      setFeedback({ correct: true, text: 'Speaking practice marked complete. This is a self-check, not an automated pronunciation score.' });
      return;
    }
    if (activeStep.promptType === 'grammar-note') {
      const note = activeLesson.word.grammarNote || 'No reviewed grammar note is loaded for this word yet. Import a word pack with a grammarNote field to add a language-specific explanation.';
      setFeedback({ correct: true, text: note });
      return;
    }
    const submitted = activeStep.promptType === 'native-word-input' ? typedAnswer : answer;
    const correct = normalize(submitted, selectedLanguage) === normalize(activeStep.expected, selectedLanguage);
    setFeedback({
      correct,
      text: correct
        ? 'Correct. ' + activeLesson.word.native + ' — ' + activeLesson.word.meaning
        : 'Not quite. The target is ' + activeStep.expected + '. It will return for another recall attempt.'
    });
    if (!correct) onLoseHeart?.();
  };

  const completeLesson = () => {
    const descriptor = activeLesson.descriptor;
    const previousCompleted = completedLessons;
    const isReview = Boolean(activeLesson.isReview);
    const nextCompleted = isReview || previousCompleted.includes(descriptor.id)
      ? previousCompleted
      : [...previousCompleted, descriptor.id];
    const mastered = completedWordIds.includes(activeLesson.word.id)
      ? completedWordIds
      : [...completedWordIds, activeLesson.word.id];
    const previousReview = courseState.reviewSchedule?.[activeLesson.word.id] || {};
    const repetitions = Math.max(0, Number(previousReview.repetitions) || 0) + 1;
    const intervals = [1, 3, 7, 14, 30, 60];
    const intervalDays = intervals[Math.min(repetitions - 1, intervals.length - 1)];
    const reviewSchedule = {
      ...(courseState.reviewSchedule || {}),
      [activeLesson.word.id]: {
        repetitions,
        intervalDays,
        lastReviewedAt: new Date().toISOString(),
        dueAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000
      }
    };
    saveCourseState({
      completedLessons: nextCompleted,
      masteredWordIds: mastered,
      introducedWordIds: [...new Set([...(courseState.introducedWordIds || []), activeLesson.word.id])],
      reviewSchedule,
      ...(isDailyChallenge ? { dailyChallengeDate: today } : {})
    });
    const isNewLesson = !isReview && nextCompleted.length > previousCompleted.length;
    if (isNewLesson || isReview) {
      onComplete?.({
        courseId: selectedLanguage,
        points: isReview ? 5 : isDailyChallenge ? 20 : 25,
        minutes: Math.max(1, Math.round((Date.now() - activeLesson.startedAt) / 60000)),
        progressDelta: isNewLesson ? 100 / CURRICULUM_SHAPE.totalLessonsPerLanguage : 0,
        title: track.name + (isReview ? ': spaced review · ' : ': ') + descriptor.id + ' · ' + activeLesson.word.native
      });
    }
    closeLesson();
  };

  const continueExercise = () => {
    if (!feedback || !activeStep) return;
    const nextQueue = feedback.correct ? queue.slice(1) : [...queue.slice(1), activeStep];
    setFeedback(null);
    setAnswer('');
    setTypedAnswer('');
    if (!nextQueue.length) {
      completeLesson();
      return;
    }
    setQueue(nextQueue);
  };

  const beginScript = () => {
    setScriptReturnView(view);
    setView('script');
  };

  const goBack = () => {
    if (view === 'lesson') closeLesson();
    else if (view === 'script') setView(scriptReturnView);
    else if (view === 'course') setView('catalog');
    else onBack?.();
  };

  const playTargetAudio = () => {
    const ok = speakText(activeLesson?.word?.native || '', seed.locale);
    setAudioNotice(ok ? 'Audio playback requested from the device speech engine.' : 'Text-to-speech is not available in this browser/device.');
  };

  if (view === 'script') {
    return (
      <ScriptSchool
        track={track}
        seed={seed}
        courseState={courseState}
        onBack={() => setView(scriptReturnView)}
        onCompleteCharacter={(entry) => onComplete?.({ courseId: selectedLanguage, points: entry.reviewMode ? 1 : 2, minutes: 1, progressDelta: 0, title: track.name + ': script ' + entry.glyph })}
        onCompleteWord={(word) => onComplete?.({ courseId: selectedLanguage, points: 3, minutes: 1, progressDelta: 0, title: track.name + ': ' + word.native })}
        onImportWords={(entries) => saveCourseState({
          importedWords: [...(courseState.importedWords || []), ...entries]
            .filter((item, index, all) => all.findIndex((candidate) => normalize(candidate.native, selectedLanguage) === normalize(item.native, selectedLanguage)) === index)
        })}
        onImportCharacters={(entries) => saveCourseState({
          importedCharacters: [...(courseState.importedCharacters || []), ...entries]
            .filter((item, index, all) => all.findIndex((candidate) => String(candidate.glyph || candidate.character || candidate) === String(item.glyph || item.character || item)) === index)
        })}
      />
    );
  }

  if (view === 'lesson') {
    if (!activeLesson || !activeStep) {
      return (
        <div className="seasonal-lingua page-stack">
          <section className="sl-panel"><p>Lesson state is unavailable.</p><button className="sl-button" onClick={closeLesson}>Back to course</button></section>
        </div>
      );
    }
    const word = activeLesson.word;
    const isWriting = activeStep.promptType === 'native-word-input';
    const isSpeaking = activeStep.promptType === 'spoken-recall';
    const isListening = activeStep.promptType === 'listening-meaning-choice';
    const isReading = activeStep.promptType === 'native-choice';
    const isGrammar = activeStep.promptType === 'grammar-note';
    const isNativeChoice = isReading;
    return (
      <div className="seasonal-lingua page-stack">
        <div className="sl-topline">
          <button className="sl-back" onClick={closeLesson}><ArrowLeft size={16} /> Leave lesson</button>
          <span className="sl-kicker">{track.name.toUpperCase()} · {activeLesson.descriptor.id.toUpperCase()}</span>
        </div>
        <section className="sl-panel sl-lesson-panel">
          <div className="sl-lesson-progress">
            <span>{activeStep.modes.join(' + ')}</span>
            <span>Recall round {activeStep.round}/4 · Exercise {7 - queue.length}/6</span>
          </div>
          <div className="sl-progress-track"><span style={{ width: ((7 - queue.length) / 6 * 100) + '%' }} /></div>
          <div className="sl-lesson-word">
            <span className="sl-word-meaning">{word.meaning}</span>
            <strong lang={seed.locale || 'und'}>{isWriting || isSpeaking || isReading || isGrammar ? word.meaning : isListening ? '•••••' : word.native}</strong>
            <span>{isWriting ? 'Write the target-language word' : isSpeaking ? 'Say the word aloud' : isGrammar ? 'Review the grammar note for this word' : isReading ? 'Read the meaning and choose its written form' : isListening ? 'Listen to the target word and choose its meaning' : 'Choose the matching meaning'}</span>
            {word.roman && <small>{isWriting || isSpeaking ? 'Pronunciation: ' + word.roman : 'Transliteration: ' + word.roman}</small>}
          </div>
          {(isListening || isSpeaking) && (
            <div className="sl-audio-row">
              <button className="sl-outline-button" onClick={playTargetAudio}><Volume2 size={16} /> Play target audio</button>
              <span>Uses the device speech engine when available.</span>
            </div>
          )}
          {isGrammar ? (
            <div className="sl-speaking-card">
              <p>{word.grammarNote || 'No reviewed grammar note is loaded for this vocabulary item. Add a grammarNote field to its language word pack for a precise explanation.'}</p>
              <button className="sl-button" onClick={() => setFeedback({ correct: true, text: word.grammarNote || 'Grammar checkpoint reviewed. A reviewed grammarNote can be added to this word pack for a detailed explanation.' })}>I reviewed this grammar note</button>
            </div>
          ) : isWriting ? (
            <label className="sl-answer-field">
              <span>Type the target word exactly</span>
              <input value={typedAnswer} onChange={(event) => setTypedAnswer(event.target.value)} placeholder="Type in the language script" autoComplete="off" />
            </label>
          ) : isSpeaking ? (
            <div className="sl-speaking-card">
              <p>Listen first, then say the target word aloud. Without speech recognition, this is self-marked practice only.</p>
              <button className="sl-button" onClick={() => setFeedback({ correct: true, text: 'Speaking practice marked complete. This is not an automated pronunciation score.' })}><Mic size={16} /> I practised speaking</button>
            </div>
          ) : (
            <div className="sl-answer-grid">
              {choices.map((choiceValue) => (
                <button key={choiceValue} className={'sl-answer-option ' + (answer === choiceValue ? 'selected' : '')} onClick={() => setAnswer(choiceValue)}>
                  {choiceValue}
                </button>
              ))}
            </div>
          )}
          {feedback && (
            <div className={'sl-feedback ' + (feedback.correct ? 'correct' : 'wrong')}>
              {feedback.correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>{feedback.text}</span>
            </div>
          )}
          {audioNotice && <p className="sl-inline-note">{audioNotice}</p>}
          <div className="sl-lesson-actions">
            {!feedback ? (
              <button className="sl-button" disabled={hearts <= 0 || isGrammar || (isWriting ? !typedAnswer.trim() : isSpeaking ? true : !answer)} onClick={checkAnswer}>Check</button>
            ) : (
              <button className="sl-button" onClick={continueExercise}>{feedback.correct && queue.length === 1 ? 'Finish lesson' : 'Continue'}</button>
            )}
            <button className="sl-outline-button" onClick={playTargetAudio}><Volume2 size={15} /> Listen</button>
          </div>
          {hearts <= 0 && (
            <div className="sl-inline-note">
              No hearts remaining. Free practice refill is available on this device.
              <button className="sl-outline-button" onClick={onRestoreHearts}><RotateCcw size={14} /> Refill 5 hearts</button>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (view === 'catalog') {
    return (
      <div className="seasonal-lingua page-stack">
        <div className="sl-topline">
          <button className="sl-back" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
          <span className="sl-kicker"><Languages size={14} /> CONCEPTIFY LINGUA</span>
        </div>
        <section className="sl-hero sl-panel">
          <span className="sl-eyebrow">40 SEARCHABLE LANGUAGE COURSES</span>
          <h2>Choose a language. Build it one word at a time.</h2>
          <p>Every language uses the same 5-season path. Each language has its own script, vocabulary bank and independent saved progress.</p>
          <div className="sl-hero-stats">
            <span><BookOpen size={14} /> 32,400 lesson slots / language</span>
            <span><Zap size={14} /> XP · Hearts · Streaks</span>
            <span><RotateCcw size={14} /> 4-round mastery recall</span>
          </div>
        </section>
        <label className="sl-search">
          <Search size={17} />
          <input value={catalogQuery} onChange={(event) => setCatalogQuery(event.target.value)} placeholder="Search all 40 languages..." />
          <span>{filteredTracks.length}/40</span>
        </label>
        <div className="sl-language-grid">
          {filteredTracks.map((item) => {
            const progress = learning?.languageCourseState?.[item.id] || {};
            const done = Array.isArray(progress.completedLessons) ? progress.completedLessons.length : 0;
            const contentCount = getAvailableLessonCount(buildLanguageWordBank(item.id, languageSeeds[item.id] || languageSeeds.english, progress, uploadedWordPacks[item.id] || []));
            return (
              <button key={item.id} className="sl-language-card" onClick={() => {
                setSelectedLanguage(item.id);
                onSelectLanguage?.(item.id);
                setSeason(1); setUnit(1); setSection(1); setChapter(1); setLessonPage(0);
                setView('course');
              }}>
                <span className="sl-language-index">#{item.catalogNumber}</span>
                <strong>{item.name}</strong>
                <span className="sl-language-native">{item.native}</span>
                <small>{item.level || 'Starter'} · {done.toLocaleString()} completed</small>
                <span className="sl-mini-progress"><i style={{ width: Math.min(100, done / CURRICULUM_SHAPE.totalLessonsPerLanguage * 100) + '%' }} /></span>
                <em>{contentCount.toLocaleString()} unique starter entries loaded</em>
              </button>
            );
          })}
          {filteredTracks.length === 0 && <div className="sl-panel">No matching language. Try another name or language code.</div>}
        </div>
      </div>
    );
  }

  const seasonState = SEASONS[season - 1];
  const seasonCompleted = completedLessons.filter((id) => new RegExp('^s' + season + 'u(?:[1-9]|1[0-2])c').test(id)).length;
  const chapterFirstLesson = getGlobalLessonNumber(season, unit, chapter, 1);
  const chapterWordCount = Math.max(0, Math.min(60, availableLessons - chapterFirstLesson + 1));
  const page = getLessonPage(lessonPage);
  const lessonTiles = Array.from({ length: page.end - page.start + 1 }, (_, index) => {
    const lessonNumber = page.start + index;
    const descriptor = getLessonDescriptor(season, unit, chapter, lessonNumber);
    const isComplete = completedSet.has(descriptor.id);
    const hasWordContent = descriptor.globalLessonNumber <= availableLessons;
    const next = firstIncomplete?.globalNumber || availableLessons + 1;
    const unlocked = isComplete || (hasWordContent && descriptor.globalLessonNumber <= next);
    return { ...descriptor, isComplete, hasWordContent, unlocked };
  });

  return (
    <div className="seasonal-lingua page-stack">
      <div className="sl-topline">
        <button className="sl-back" onClick={() => setView('catalog')}><ArrowLeft size={16} /> Catalogue</button>
        <span className="sl-kicker">{track.name.toUpperCase()} · COURSE PATH</span>
        <button className="sl-outline-button" onClick={beginScript}><PencilLine size={15} /> Script</button>
      </div>

      <section className="sl-hero sl-panel">
        <div className="sl-course-heading">
          <span className="sl-language-native large">{track.native}</span>
          <span className="sl-level-tag">{track.level || 'Starter'}</span>
        </div>
        <span className="sl-eyebrow">{track.name.toUpperCase()} · {seed.locale || 'Language course'}</span>
        <h2>{track.name}</h2>
        <p>{track.description}</p>
        <div className="sl-progress-label"><span>{completedSet.size.toLocaleString()} / 32,400 lessons mastered</span><b>{progressPercent.toFixed(2)}%</b></div>
        <div className="sl-progress-track"><span style={{ width: progressPercent + '%' }} /></div>
        <div className="sl-stats">
          <Stat icon={Zap} label="Total XP" value={(learning?.xp || 0).toLocaleString()} tone="cyan" />
          <Stat icon={Flame} label="Day streak" value={learning?.streak || 0} tone="orange" />
          <Stat icon={HeartIcon} label="Hearts" value={hearts} tone="rose" />
          <Stat icon={BookOpen} label="Weekly language XP" value={weeklyXp} tone="purple" />
        </div>
      </section>

      <section className="sl-panel sl-season-panel">
        <div className="sl-section-heading"><div><span className="sl-eyebrow">YOUR LEARNING JOURNEY</span><h3>Five seasons</h3></div><span className="sl-sub-count">{seasonCompleted.toLocaleString()} lessons in Season {season}</span></div>
        <div className="sl-season-tabs">
          {SEASONS.map((item) => (
            <button key={item.id} className={season === item.id ? 'active' : ''} onClick={() => { setSeason(item.id); setUnit(1); setSection(1); setChapter(1); setLessonPage(0); }}>
              <small>SEASON {item.id}</small><strong>{item.title}</strong>
            </button>
          ))}
        </div>
        <div className="sl-season-description"><strong>{seasonState.title}</strong><span>{seasonState.subtitle}</span></div>
      </section>

      <section className="sl-panel">
        <div className="sl-section-heading"><div><span className="sl-eyebrow">SEASON {season}</span><h3>Choose a unit</h3></div><span className="sl-sub-count">12 units</span></div>
        <div className="sl-unit-grid">
          {UNIT_THEMES.map((item) => (
            <button key={item.id} className={unit === UNIT_THEMES.indexOf(item) + 1 ? 'active' : ''} onClick={() => { setUnit(UNIT_THEMES.indexOf(item) + 1); setSection(1); setChapter(1); setLessonPage(0); }}>
              <span>{item.icon}</span><b>Unit {UNIT_THEMES.indexOf(item) + 1}</b><small>{item.title}</small>
            </button>
          ))}
        </div>
        <div className="sl-selected-unit"><span>{selectedUnit.icon}</span><div><b>Unit {unit} · {selectedUnit.title}</b><small>{selectedUnit.subtitle}</small></div></div>
      </section>

      <section className="sl-panel">
        <div className="sl-section-heading"><div><span className="sl-eyebrow">UNIT {unit}</span><h3>Choose a section</h3></div><span className="sl-sub-count">2 sections · 9 chapters</span></div>
        <div className="sl-section-grid">
          {SECTION_THEMES.map((item) => (
            <button key={item.id} className={'sl-section-card ' + (section === item.id ? 'active' : '')} onClick={() => { setSection(item.id); setChapter(item.firstChapter); setLessonPage(0); }}>
              <span>SECTION {item.id}</span>
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
              <em>Chapters {item.firstChapter}–{item.lastChapter}</em>
            </button>
          ))}
        </div>
      </section>

      <section className="sl-panel">
        <div className="sl-section-heading"><div><span className="sl-eyebrow">{selectedSection.title}</span><h3>Chapter topics</h3></div><span className="sl-sub-count">{visibleChapters.length} chapters in this section</span></div>
        <div className="sl-chapter-grid">
          {visibleChapters.map((item) => {
            const chapterNumber = CHAPTER_TOPICS.findIndex((chapterItem) => chapterItem.id === item.id) + 1;
            const firstNumber = getGlobalLessonNumber(season, unit, chapterNumber, 1);
            const inChapter = completedLessons.filter((id) => id.startsWith('s' + season + 'u' + unit + 'c' + chapterNumber + 'l')).length;
            const contentCount = Math.max(0, Math.min(60, availableLessons - firstNumber + 1));
            return (
              <button key={item.id} className={'sl-chapter-card ' + (chapter === chapterNumber ? 'active' : '')} onClick={() => { setChapter(chapterNumber); setLessonPage(0); }}>
                <span className="sl-chapter-index">CHAPTER {chapterNumber}</span>
                <strong>{selectedUnit.title} · {item.title}</strong>
                <small>{item.focus}</small>
                <div className="sl-mini-progress"><i style={{ width: Math.min(100, inChapter / 60 * 100) + '%' }} /></div>
                <em>{inChapter}/60 mastered · {contentCount}/60 unique entries available</em>
              </button>
            );
          })}
        </div>
      </section>

      <section className="sl-panel sl-lessons-panel">
        <div className="sl-section-heading"><div><span className="sl-eyebrow">S{season} · U{unit} · SEC{section} · C{chapter}</span><h3>{selectedChapter.title}</h3></div><span className="sl-sub-count">60 lessons</span></div>
        <p className="sl-explainer">{selectedUnit.title} · {selectedSection.title} · {selectedChapter.focus}. Every new lesson uses one different word or phrase from this language's lexicon. It is recalled four times across six separate exercise modes: Vocabulary, Listening, Reading, Grammar, Writing and Speaking.</p>
        <div className="sl-page-tabs">
          {Array.from({ length: 3 }, (_, index) => {
            const info = getLessonPage(index);
            return <button className={lessonPage === index ? 'active' : ''} key={index} onClick={() => setLessonPage(index)}>{info.start}–{info.end}</button>;
          })}
        </div>
        <div className="sl-lesson-grid">
          {lessonTiles.map((item) => (
            <button
              key={item.id}
              disabled={!item.unlocked || hearts <= 0}
              className={'sl-lesson-tile ' + (item.isComplete ? 'complete' : item.unlocked ? 'available' : 'locked')}
              onClick={() => startLesson(item, false)}
              title={item.hasWordContent ? item.id : 'Unique vocabulary content has not been loaded for this lesson yet.'}
            >
              <span>{item.isComplete ? <CheckCircle2 size={16} /> : item.unlocked ? <Play size={14} /> : <LockKeyhole size={14} />}</span>
              <b>{item.lesson}</b>
            </button>
          ))}
        </div>
        <div className="sl-content-availability">
          <div><strong>{availableLessons.toLocaleString()} unique entries loaded</strong><span>of 32,400 lesson words required for a completely populated language course.</span></div>
          <button className="sl-outline-button" onClick={beginScript}><PencilLine size={15} /> Add word pack</button>
        </div>
      </section>

      <section className="sl-panel sl-daily-card">
        <div className="sl-daily-icon"><CalendarCheck size={18} /></div>
        <div><span className="sl-eyebrow">DAILY CHALLENGE</span><strong>{dailyChallengeDone ? 'Completed today' : 'One new word, four mastery rounds'}</strong><small>{dailyChallengeDone ? 'Your challenge is saved for today.' : 'Earn 20 XP by mastering the next unique word.'}</small></div>
        <button className="sl-button" disabled={dailyChallengeDone || !firstIncomplete || hearts <= 0} onClick={startDailyChallenge}>{dailyChallengeDone ? 'Done' : 'Start'} <ArrowRight size={14} /></button>
      </section>

      <section className="sl-panel sl-daily-card">
        <div className="sl-daily-icon"><RotateCcw size={18} /></div>
        <div><span className="sl-eyebrow">SPACED REVIEW</span><strong>{dueReviewWords.length} words due for recall</strong><small>Mastered words return after 1, 3, 7, 14, 30 and 60-day intervals.</small></div>
        <button className="sl-outline-button" disabled={!dueReviewWords.length || hearts <= 0} onClick={() => startSpacedReview(dueReviewWords[0])}>Review <ArrowRight size={14} /></button>
      </section>

      <section className="sl-panel sl-actions-panel">
        <div><strong>Script, alphabet and dictionary</strong><span>Each language has its own writing system guide and accepts language-specific vocabulary packs.</span></div>
        <button className="sl-button" onClick={beginScript}><PencilLine size={15} /> Open Script Guide</button>
        <button className="sl-outline-button" onClick={onRestoreHearts}><RotateCcw size={15} /> Refill hearts</button>
      </section>
      {audioNotice && <div className="sl-toast" role="status">{audioNotice}</div>}
    </div>
  );
}

function HeartIcon({ size = 15 }) {
  return <span className="sl-heart-icon" style={{ fontSize: size }}>♥</span>;
}
