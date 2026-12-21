import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Crown, Flame, Headphones,
  Mic, PencilLine, Play, RotateCcw, Sparkles, Trophy, Volume2, XCircle, Zap
} from 'lucide-react';
import { languageTracks } from '../data.js';
import { extendedLanguageSeeds } from '../languages/extendedCatalog.js';
import { exerciseSequence, languageCourseUnits, languageLessons } from '../languages/languagePathData.js';
import ScriptSchool from './ScriptSchool.jsx';
import { getScriptCurriculum } from '../languages/scriptSchoolData.js';
import { createStarterLessonPack, isStarterLessonPackLanguage } from '../languages/starterLessonPacks.js';
import { isChapterUnlocked } from '../lib/nativeCore.js';
import './LanguageStudio.css';

const seeds = {
  english: {
    locale: 'en-US', phrases: [
      { native: 'Hello', roman: 'hello', meaning: 'Hello' },
      { native: 'Thank you', roman: 'thank you', meaning: 'Thank you' },
      { native: 'Water', roman: 'water', meaning: 'Water' },
      { native: 'Good morning', roman: 'good morning', meaning: 'Good morning' }
    ],
    sentence: { native: 'I am a learner.', roman: 'I am a learner', meaning: 'I am a learner' }
  },
  hindi: {
    locale: 'hi-IN', phrases: [
      { native: 'नमस्ते', roman: 'namaste', meaning: 'Hello' },
      { native: 'धन्यवाद', roman: 'dhanyavaad', meaning: 'Thank you' },
      { native: 'पानी', roman: 'paani', meaning: 'Water' },
      { native: 'सुप्रभात', roman: 'suprabhaat', meaning: 'Good morning' }
    ],
    sentence: { native: 'मैं एक विद्यार्थी हूँ।', roman: 'main ek vidyaarthi hoon', meaning: 'I am a learner' }
  },
  chinese: {
    locale: 'zh-CN', phrases: [
      { native: '你好', roman: 'nǐ hǎo', meaning: 'Hello' },
      { native: '谢谢', roman: 'xièxie', meaning: 'Thank you' },
      { native: '水', roman: 'shuǐ', meaning: 'Water' },
      { native: '早上好', roman: 'zǎoshang hǎo', meaning: 'Good morning' }
    ],
    sentence: { native: '我是学生。', roman: 'wǒ shì xuéshēng', meaning: 'I am a student' }
  },
  'chinese-traditional': {
    locale: 'zh-TW', phrases: [
      { native: '你好', roman: 'nǐ hǎo', meaning: 'Hello' },
      { native: '謝謝', roman: 'xièxie', meaning: 'Thank you' },
      { native: '水', roman: 'shuǐ', meaning: 'Water' },
      { native: '早安', roman: 'zǎo ān', meaning: 'Good morning' }
    ],
    sentence: { native: '我是學生。', roman: 'wǒ shì xuéshēng', meaning: 'I am a student' }
  },
  japanese: {
    locale: 'ja-JP', phrases: [
      { native: 'こんにちは', roman: 'konnichiwa', meaning: 'Hello' },
      { native: 'ありがとう', roman: 'arigatō', meaning: 'Thank you' },
      { native: '水', roman: 'mizu', meaning: 'Water' },
      { native: 'おはようございます', roman: 'ohayō gozaimasu', meaning: 'Good morning' }
    ],
    sentence: { native: '私は学習者です。', roman: 'watashi wa gakushūsha desu', meaning: 'I am a learner' }
  },
  korean: {
    locale: 'ko-KR', phrases: [
      { native: '안녕하세요', roman: 'annyeonghaseyo', meaning: 'Hello' },
      { native: '감사합니다', roman: 'gamsahamnida', meaning: 'Thank you' },
      { native: '물', roman: 'mul', meaning: 'Water' },
      { native: '좋은 아침이에요', roman: 'joeun achimieyo', meaning: 'Good morning' }
    ],
    sentence: { native: '저는 학생입니다.', roman: 'jeoneun haksaengimnida', meaning: 'I am a student' }
  },
  spanish: {
    locale: 'es-ES', phrases: [
      { native: 'Hola', roman: 'ola', meaning: 'Hello' },
      { native: 'Gracias', roman: 'grasias', meaning: 'Thank you' },
      { native: 'Agua', roman: 'agua', meaning: 'Water' },
      { native: 'Buenos días', roman: 'bwenos dias', meaning: 'Good morning' }
    ],
    sentence: { native: 'Soy estudiante.', roman: 'soy estudiante', meaning: 'I am a student' }
  },
  french: {
    locale: 'fr-FR', phrases: [
      { native: 'Bonjour', roman: 'bonjour', meaning: 'Hello / good day' },
      { native: 'Merci', roman: 'merci', meaning: 'Thank you' },
      { native: 'Eau', roman: 'eau', meaning: 'Water' },
      { native: 'Bonsoir', roman: 'bonsoir', meaning: 'Good evening' }
    ],
    sentence: { native: 'Je suis une personne qui apprend.', roman: 'je suis une personne qui apprend', meaning: 'I am a learner' }
  },
  sanskrit: {
    locale: 'hi-IN', phrases: [
      { native: 'नमस्ते', roman: 'namaste', meaning: 'Greetings' },
      { native: 'धन्यवादः', roman: 'dhanyavaadah', meaning: 'Thanks' },
      { native: 'जलम्', roman: 'jalam', meaning: 'Water' },
      { native: 'मित्रम्', roman: 'mitram', meaning: 'Friend' }
    ],
    sentence: { native: 'अहं पठामि।', roman: 'ahaṃ paṭhāmi', meaning: 'I am reading' }
  },
  urdu: {
    locale: 'ur-PK', phrases: [
      { native: 'السلام علیکم', roman: 'assalaam-o-alaikum', meaning: 'Peace be upon you' },
      { native: 'شکریہ', roman: 'shukriya', meaning: 'Thank you' },
      { native: 'پانی', roman: 'paani', meaning: 'Water' },
      { native: 'صبح بخیر', roman: 'subah bakhair', meaning: 'Good morning' }
    ],
    sentence: { native: 'میں ایک طالب علم ہوں۔', roman: 'main aik taalib-e-ilm hoon', meaning: 'I am a student' }
  },
  bengali: {
    locale: 'bn-BD', phrases: [
      { native: 'নমস্কার', roman: 'nomoshkar', meaning: 'Hello' },
      { native: 'ধন্যবাদ', roman: 'dhonnobad', meaning: 'Thank you' },
      { native: 'জল', roman: 'jol', meaning: 'Water' },
      { native: 'সুপ্রভাত', roman: 'shuprobhat', meaning: 'Good morning' }
    ],
    sentence: { native: 'আমি একজন শিক্ষার্থী।', roman: 'ami ekjon shikkharthi', meaning: 'I am a learner' }
  },
  tai: {
    locale: 'th-TH', variety: 'Central Thai starter', phrases: [
      { native: 'สวัสดี', roman: 'sawatdi', meaning: 'Hello' },
      { native: 'ขอบคุณ', roman: 'khop khun', meaning: 'Thank you' },
      { native: 'น้ำ', roman: 'nam', meaning: 'Water' },
      { native: 'อรุณสวัสดิ์', roman: 'arun sawat', meaning: 'Good morning' }
    ],
    sentence: { native: 'ฉันเป็นผู้เรียน', roman: 'chan pen phu rian', meaning: 'I am a learner' }
  },
  marathi: {
    locale: 'mr-IN', phrases: [
      { native: 'नमस्कार', roman: 'namaskaar', meaning: 'Hello' },
      { native: 'धन्यवाद', roman: 'dhanyavaad', meaning: 'Thank you' },
      { native: 'पाणी', roman: 'paani', meaning: 'Water' },
      { native: 'शुभ प्रभात', roman: 'shubh prabhaat', meaning: 'Good morning' }
    ],
    sentence: { native: 'मी विद्यार्थी आहे.', roman: 'mi vidyarthi aahe', meaning: 'I am a student' }
  },
  ...extendedLanguageSeeds,
};

function normalizeAnswer(value) {
  return String(value || '')
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[.,!?;:'"“”‘’。，！？、؛؟۔]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\s+/g, '')
    .trim();
}

function localDayKey() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function getVocabularyEntries(seed, courseState) {
  const entries = [];
  const add = (item, source, index) => {
    if (!item?.native || !item?.meaning) return;
    const native = String(item.native).normalize('NFC').trim();
    if (!native) return;
    const key = String(item.id || source + ':' + native).normalize('NFC');
    if (entries.some((entry) => entry.key === key)) return;
    entries.push({
      key,
      reviewKey: key,
      native,
      roman: item.roman || '',
      meaning: item.meaning,
      category: item.category || source,
      source,
      index
    });
  };
  (seed?.phrases || []).forEach((item, index) => add(item, 'phrase', index));
  (seed?.words || []).forEach((item, index) => add(item, 'word', index));
  (courseState?.importedWords || []).forEach((item, index) => add(item, 'imported', index));
  if (seed?.sentence?.native) add(seed.sentence, 'sentence', 0);
  return entries;
}

function buildLessonExercises(seed, courseState, lessonIndex) {
  const entries = getVocabularyEntries(seed, courseState);
  if (!entries.length) return [];
  const first = entries[(lessonIndex * 2) % entries.length];
  const second = entries[(lessonIndex * 2 + 1) % entries.length] || first;
  const due = entries
    .filter((item) => courseState?.reviewSchedule?.[item.reviewKey] && Number(courseState.reviewSchedule[item.reviewKey].dueAt || 0) <= Date.now())
    .sort((a, b) => Number(courseState.reviewSchedule[a.reviewKey].dueAt || 0) - Number(courseState.reviewSchedule[b.reviewKey].dueAt || 0))
    .filter((item) => item.reviewKey !== first.reviewKey && item.reviewKey !== second.reviewKey);
  const reviewOne = due[0] || second;
  const reviewTwo = due[1] || first;
  const targets = [first, second, first, reviewOne, second, reviewTwo];
  return exerciseSequence.map((step, index) => ({ ...step, phrase: targets[index] || first }));
}

function buildOptions(entries, phrase, mode) {
  const field = mode === 'grammar' ? 'native' : 'meaning';
  const candidates = [phrase, ...entries.filter((item) => item.reviewKey !== phrase.reviewKey)];
  const seen = new Set();
  return candidates
    .filter((item) => {
      const value = String(item[field] || '').trim();
      if (!value || seen.has(value)) return false;
      seen.add(value);
      return true;
    })
    .slice(0, 4)
    .map((item) => ({ label: item[field], value: item[field] }));
}

const validLanguageLessonIds = new Set(languageLessons.map((lesson) => lesson.id));

function getCourseState(learning, languageId) {
  const value = learning?.languageCourseState?.[languageId];
  const state = value && typeof value === 'object' ? value : { completedLessons: [], dailyChallengeDate: null, bestScore: 0 };
  const legacyMap = {
    vocabulary: 'hello-goodbye', grammar: 'hello-goodbye', listening: 'names', reading: 'names',
    writing: 'food-drink', speaking: 'write-a-reply', pronunciation: 'pronouns', review: 'pronouns',
    'polite-words': 'hello-goodbye', 'yes-no': 'names', family: 'people', places: 'food-drink',
    'everyday-verbs': 'pronouns', 'sentence-order': 'questions',
    'reading-review': 'listening-review', 'speak-review': 'write-a-reply'
  };
  const migrated = Array.isArray(state.completedLessons) ? state.completedLessons.map((id) => legacyMap[id] || id) : [];
  const completedLessons = [...new Set(migrated.filter((id) => validLanguageLessonIds.has(id)))];
  return { ...state, completedLessons };
}

export default function LanguageStudio({
  learning,
  initialLanguage = 'chinese',
  startInCourse = false,
  hearts = 5,
  onBack,
  onComplete,
  onLoseHeart,
  onRestoreHearts,
  onSaveCourseState
}) {
  const [view, setView] = useState(startInCourse ? 'roadmap' : 'catalog');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [exerciseStep, setExerciseStep] = useState(0);
  const [reviewUpdates, setReviewUpdates] = useState({});
  const [challengeMode, setChallengeMode] = useState(false);
  const [answer, setAnswer] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [speechStatus, setSpeechStatus] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const lessonStartedAt = useRef(Date.now());

  const track = languageTracks.find((item) => item.id === selectedLanguage) || languageTracks[0];
  const seed = seeds[selectedLanguage] || seeds.english;
  const starterPack = useMemo(() => createStarterLessonPack(track, seed), [track, seed]);
  const courseUnits = starterPack?.units || languageCourseUnits;
  const courseLessons = starterPack?.lessons || languageLessons;
  const courseState = getCourseState(learning, selectedLanguage);
  const completedLessons = Array.isArray(courseState.completedLessons) ? courseState.completedLessons : [];
  const completedCount = completedLessons.length;
  const totalLessonCount = courseLessons.length;
  const firstIncompleteLessonIndex = courseLessons.findIndex((lesson) => !completedLessons.includes(lesson.id));
  const nextUnlockedLessonIndex = firstIncompleteLessonIndex === -1 ? courseLessons.length : firstIncompleteLessonIndex;
  const currentLesson = courseLessons[lessonIndex];
  const vocabularyEntries = useMemo(() => getVocabularyEntries(seed, courseState), [seed, courseState.importedWords]);
  const exerciseQueue = useMemo(() => buildLessonExercises(seed, courseState, lessonIndex), [seed, courseState, lessonIndex]);
  const activeExercise = exerciseQueue[exerciseStep] || exerciseQueue[0] || { mode: 'choice', phrase: vocabularyEntries[0] };
  const phrase = activeExercise.phrase;
  const currentMode = activeExercise.mode;
  const today = localDayKey();
  const dailyChallengeDone = courseState.dailyChallengeDate === today;
  const weeklyXp = (learning?.activityLog || []).filter((entry) => entry.kind === 'language' && entry.courseId === selectedLanguage && Date.now() - new Date(entry.completedAt).getTime() <= 7 * 24 * 60 * 60 * 1000).reduce((total, entry) => total + (Number(entry.points) || 0), 0);
  const normalizedCatalogQuery = catalogQuery.trim().toLocaleLowerCase();
  const filteredLanguageTracks = languageTracks.filter((item) => [item.catalogNumber, item.id, item.name, item.native, item.level, item.description].join(' ').toLocaleLowerCase().includes(normalizedCatalogQuery));
  const scriptCurriculum = getScriptCurriculum(selectedLanguage);
  const scriptCharacterCount = scriptCurriculum.groups.reduce((total, group) => total + group.items.length, 0);
  const completedCharacters = Array.isArray(courseState.completedCharacters) ? courseState.completedCharacters : [];
  const completedCharacterReviews = Array.isArray(courseState.completedCharacterReviews) ? courseState.completedCharacterReviews : [];
  const completedWords = Array.isArray(courseState.completedWords) ? courseState.completedWords : [];
  const reviewDueCount = Object.values(courseState.reviewSchedule || {}).filter((item) => Number(item?.dueAt || 0) <= Date.now()).length + Object.values(courseState.characterReviewSchedule || {}).filter((item) => Number(item?.dueAt || 0) <= Date.now()).length;
  const options = useMemo(() => buildOptions(vocabularyEntries, phrase, currentMode), [vocabularyEntries, phrase, currentMode]);

  const resetExercise = () => {
    setAnswer('');
    setTypedAnswer('');
    setFeedback(null);
    setTranscript('');
    setSpeechStatus('');
  };

  const beginLesson = (index, isChallenge = false) => {
    setLessonIndex(index);
    setExerciseStep(0);
    setReviewUpdates({});
    lessonStartedAt.current = Date.now();
    setChallengeMode(isChallenge);
    resetExercise();
    setView('lesson');
  };

  const saveCourseState = (patch) => {
    onSaveCourseState?.(selectedLanguage, patch);
  };

  const markScriptCharacter = (character) => {
    if (!character?.key) return;
    const savedSchedule = courseState.characterReviewSchedule || {};
    const oldSchedule = savedSchedule[character.key] || {};
    const nextRepetitions = Math.max(0, Number(oldSchedule.repetitions) || 0) + (character.reviewMode ? 1 : 0);
    const intervalDays = character.reviewMode
      ? [1, 3, 7, 14, 30, 60][Math.min(nextRepetitions - 1, 5)]
      : Math.max(1, Number(oldSchedule.intervalDays) || 1);
    const nextSchedule = {
      ...savedSchedule,
      [character.key]: {
        repetitions: nextRepetitions,
        intervalDays,
        lastReviewedAt: new Date().toISOString(),
        dueAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000
      }
    };
    if (character.reviewMode) {
      if (completedCharacterReviews.includes(character.key)) return;
      saveCourseState({
        completedCharacterReviews: [...completedCharacterReviews, character.key],
        characterReviewSchedule: nextSchedule
      });
    } else {
      if (completedCharacters.includes(character.key)) return;
      saveCourseState({
        completedCharacters: [...completedCharacters, character.key],
        characterReviewSchedule: nextSchedule
      });
    }
    onComplete?.({
      courseId: selectedLanguage,
      points: character.reviewMode ? 1 : 2,
      minutes: 1,
      progressDelta: 0,
      title: track.name + (character.reviewMode ? ': script recall ' : ': script ') + character.glyph
    });
  };

  const markScriptWord = (word) => {
    if (!word?.key || completedWords.includes(word.key)) return;
    saveCourseState({ completedWords: [...completedWords, word.key] });
    onComplete?.({ courseId: selectedLanguage, points: 3, minutes: 1, progressDelta: 0, title: track.name + ': ' + word.native });
  };

  const importScriptWords = (entries) => {
    const previous = Array.isArray(courseState.importedWords) ? courseState.importedWords : [];
    const byNative = new Map();
    [...previous, ...entries].forEach((entry) => {
      const key = String(entry.native || '').normalize('NFC').trim().toLocaleLowerCase(selectedLanguage === 'turkish' ? 'tr-TR' : undefined);
      if (key && !byNative.has(key)) byNative.set(key, entry);
    });
    saveCourseState({ importedWords: [...byNative.values()] });
  };

  const importScriptCharacters = (entries) => {
    const previous = Array.isArray(courseState.importedCharacters) ? courseState.importedCharacters : [];
    const byGlyph = new Map();
    [...previous, ...entries].forEach((entry) => {
      const key = String(entry.glyph || '').normalize('NFC').trim();
      if (key) byGlyph.set(key, entry);
    });
    saveCourseState({ importedCharacters: [...byGlyph.values()] });
  };

  const speak = (textToSpeak = phrase.native) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechStatus('Text-to-speech is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = seed.locale;
    utterance.rate = 0.82;
    utterance.onerror = () => setSpeechStatus('Audio playback is not available for this language on this device.');
    window.speechSynthesis.speak(utterance);
    setSpeechStatus('Playing the example. Listen, then answer.');
  };

  const startSpeechCheck = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechStatus('Speech recognition is not supported by this browser. Use a browser with microphone speech recognition to complete this check.');
      return;
    }
    try {
      if (recognitionRef.current) recognitionRef.current.abort();
      const recognition = new SpeechRecognition();
      recognition.lang = seed.locale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognition.onstart = () => { setIsListening(true); setSpeechStatus('Listening… say the phrase clearly.'); };
      recognition.onresult = (event) => {
        const result = event.results?.[0]?.[0]?.transcript || '';
        setTranscript(result);
        setIsListening(false);
        const matched = normalizeAnswer(result) === normalizeAnswer(phrase.native);
        setFeedback({ correct: matched, text: matched ? 'The speech recognizer heard the expected phrase.' : 'The transcript did not match the target phrase. Play the example and try again.' });
        setSpeechStatus('');
        if (matched) setAnswer(phrase.native);
        else onLoseHeart?.();
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        setSpeechStatus(event.error === 'not-allowed' ? 'Microphone permission was denied. Allow microphone access and try again.' : 'Speech recognition could not complete. Try again.');
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechStatus('The microphone could not be started. Check browser permissions and try again.');
    }
  };

  const checkAnswer = (value) => {
    if (feedback || hearts <= 0) return;
    const expected = currentMode === 'grammar' ? phrase.native : phrase.meaning;
    const correct = normalizeAnswer(value) === normalizeAnswer(expected);
    setFeedback({
      correct,
      text: correct
        ? 'Correct. ' + phrase.meaning + ' — ' + phrase.native
        : 'Not quite. Review the phrase and try again.'
    });
    if (correct) setAnswer(value);
    else onLoseHeart?.();
  };

  const checkTyped = () => {
    const correct = normalizeAnswer(typedAnswer) === normalizeAnswer(phrase.native);
    setFeedback({ correct, text: correct ? 'Your written phrase matches the lesson target.' : 'The written text does not match yet. Check the characters and try again.' });
    if (correct) setAnswer(typedAnswer);
    else onLoseHeart?.();
  };

  const recordReview = (entry) => {
    if (!entry?.reviewKey || reviewUpdates[entry.reviewKey]) return reviewUpdates;
    const saved = courseState.reviewSchedule?.[entry.reviewKey] || {};
    const repetitions = Math.max(0, Number(saved.repetitions) || 0) + 1;
    const intervals = [1, 3, 7, 14, 30, 60];
    const intervalDays = intervals[Math.min(repetitions - 1, intervals.length - 1)];
    const next = {
      repetitions,
      intervalDays,
      lastReviewedAt: new Date().toISOString(),
      dueAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000
    };
    const updated = { ...reviewUpdates, [entry.reviewKey]: next };
    setReviewUpdates(updated);
    return updated;
  };

  const finishLesson = (sessionReviews = reviewUpdates) => {
    const lesson = courseLessons[lessonIndex];
    const lessonId = lesson.id;
    const reviewSchedule = { ...(courseState.reviewSchedule || {}), ...sessionReviews };
    if (challengeMode) {
      saveCourseState({
        dailyChallengeDate: today,
        bestScore: Math.max(Number(courseState.bestScore) || 0, 20),
        reviewSchedule
      });
      onComplete?.({ courseId: selectedLanguage, points: 20, minutes: Math.max(1, Math.round((Date.now() - lessonStartedAt.current) / 60000)), progressDelta: 0, title: track.name + ' daily challenge' });
      setChallengeMode(false);
      setView('roadmap');
      setExerciseStep(0);
      setReviewUpdates({});
      resetExercise();
      return;
    }
    const isNewCompletion = !completedLessons.includes(lessonId);
    if (isNewCompletion) {
      const nextCompleted = [...completedLessons, lessonId];
      saveCourseState({
        completedLessons: nextCompleted,
        bestScore: Math.max(Number(courseState.bestScore) || 0, nextCompleted.length * 15),
        reviewSchedule
      });
      onComplete?.({
        courseId: selectedLanguage,
        points: 15,
        minutes: Math.max(1, Math.round((Date.now() - lessonStartedAt.current) / 60000)),
        progressDelta: 100 / courseLessons.length,
        title: track.name + ': ' + lesson.title
      });
    } else if (Object.keys(sessionReviews).length) {
      saveCourseState({ reviewSchedule });
    }
    setView('roadmap');
    setExerciseStep(0);
    setReviewUpdates({});
    resetExercise();
  };

  const advanceExercise = () => {
    const nextReviews = recordReview(phrase);
    if (exerciseStep + 1 < exerciseQueue.length) {
      setExerciseStep((step) => step + 1);
      resetExercise();
    } else {
      finishLesson(nextReviews);
    }
  };

  const openLesson = (index) => {
    const lesson = courseLessons[index];
    if (!lesson) return;
    const isComplete = completedLessons.includes(lesson.id);
    if (!isChapterUnlocked(index, nextUnlockedLessonIndex, isComplete)) return;
    beginLesson(index, false);
  };

  const startDailyChallenge = () => {
    if (dailyChallengeDone) return;
    beginLesson(0, true);
  };

  const goBack = () => {
    if (view === 'lesson') {
      if (recognitionRef.current) recognitionRef.current.abort();
      setIsListening(false);
      setView('roadmap');
      resetExercise();
    } else if (view === 'leaderboard') {
      setView('roadmap');
    } else if (view === 'script') {
      setView('roadmap');
    } else if (view === 'roadmap') {
      setView('catalog');
    } else {
      onBack?.();
    }
  };


  const title = track.name + (track.level ? ' · ' + track.level : '');

  if (view === 'catalog') {
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> All courses</button><span className="engine-label"><BookOpen size={13} /> LANGUAGE STUDIO</span></div>
        <section className="ls-hero panel">
          <span className="eyebrow">{languageTracks.length} LANGUAGE COURSES · 33 STARTER PACKS</span>
          <h2>Choose your language.</h2>
          <p>Learn with a Duolingo-style path: 4 units, 8 sections and 8 chapters per course. Each chapter practises vocabulary, grammar, listening, reading, writing and speaking.</p>
          <div className="ls-hero-metrics"><span><Zap size={13} /> XP rewards</span><span><Flame size={13} /> Daily streaks</span><span><Headphones size={13} /> Audio practice</span></div>
        </section>
        <div className="ls-catalog-toolbar">
          <input className="ls-catalog-search" type="search" value={catalogQuery} onChange={(event) => setCatalogQuery(event.target.value)} placeholder="Search all 40 languages…" aria-label="Search language courses" />
          <span className="ls-catalog-count">Showing {filteredLanguageTracks.length} of {languageTracks.length}</span>
        </div>
        <div className="ls-course-grid">
          {filteredLanguageTracks.map((item) => {
            const state = getCourseState(learning, item.id);
            const done = Array.isArray(state.completedLessons) ? state.completedLessons.length : 0;
            const hasStarterPack = isStarterLessonPackLanguage(item.id);
            return (
              <button type="button" key={item.id} className={'ls-course-card ' + (item.tone || 'blue')} onClick={() => { setSelectedLanguage(item.id); setView('roadmap'); }}>
                <span className="ls-native">{item.native}</span>
                <span className="ls-course-copy"><strong>{item.name}</strong><small>#{item.catalogNumber} · {item.level || 'Starter'} · {item.description} · Script School</small><em>{hasStarterPack ? 'STARTER PACK · ' : ''}{done}/{courseLessons.length} chapters complete</em></span>
                <ArrowRight size={16} />
              </button>
            );
          })}
          {filteredLanguageTracks.length === 0 && <div className="ls-empty-state">No language courses match “{catalogQuery}”. Try another name.</div>}
        </div>
      </div>
    );
  }

  if (view === 'leaderboard') {
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Course path</button><span className="engine-label"><Trophy size={13} /> LEADERBOARD</span></div>
        <section className="ls-hero panel">
          <span className="eyebrow">YOUR LANGUAGE SEASON</span>
          <h2>{weeklyXp} weekly XP</h2>
          <p>Your language XP is tracked on this device. Shared global rankings require a signed-in account and leaderboard service, which are not connected in this build.</p>
        </section>
        <section className="panel ls-leaderboard-panel">
          <div className="ls-section-heading"><div><span className="eyebrow">PERSONAL SCORE</span><h3>{learning?.studentName || 'Student'}</h3></div><span className="ls-rank"><Crown size={14} /> Local profile</span></div>
          <div className="ls-score-row"><strong>{weeklyXp} XP</strong><span>Earned in language lessons over the last 7 days</span></div>
          <div className="ls-service-note">No other learners are shown because there is no account or server data to rank. Your score remains private on this device.</div>
        </section>
      </div>
    );
  }

  if (view === 'script') {
    return (
      <ScriptSchool
        track={track}
        seed={seed}
        courseState={courseState}
        onBack={() => setView('roadmap')}
        onCompleteCharacter={markScriptCharacter}
        onCompleteWord={markScriptWord}
        onImportWords={importScriptWords}
        onImportCharacters={importScriptCharacters}
      />
    );
  }

  if (view === 'roadmap') {
    return (
      <div className="language-studio page-stack">
        <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Languages</button><span className="engine-label"><BookOpen size={13} /> COURSE PATH</span></div>
        <section className="ls-hero panel">
          <div className="ls-hero-row"><span className="ls-native large">{track.native}</span><span className="ls-level-pill">{track.level || 'Starter'}</span></div>
          <span className="eyebrow">{track.name.toUpperCase()} COURSE</span>
          <h2>{title}</h2>
          <p>{track.description}</p>
          {selectedLanguage === 'tai' && <p className="ls-variety-note">This starter course currently uses Central Thai. The Tai language family includes other varieties that can be added as separate tracks.</p>}
          <div className="ls-progress-copy"><span>{completedCount} of {totalLessonCount} chapters completed</span><strong>{Math.round(completedCount / totalLessonCount * 100)}%</strong></div>
          <div className="progress-track"><span style={{ width: (completedCount / totalLessonCount * 100) + '%' }} /></div>
          <div className="ls-hero-metrics"><span><Zap size={13} /> {learning?.xp || 0} total XP</span><span><Flame size={13} /> {learning?.streak || 0} day streak</span><span><span className="ls-heart">♥</span> {hearts} hearts</span><span><Clock3 size={13} /> {reviewDueCount} reviews due</span></div>
        </section>

        <section className="ls-daily-card panel">
          <div className="ls-daily-icon"><Sparkles size={17} /></div>
          <div className="ls-daily-copy"><span className="eyebrow">DAILY CHALLENGE</span><strong>One quick vocabulary challenge</strong><small>{dailyChallengeDone ? 'Completed today · come back tomorrow' : 'Earn 20 XP and keep your practice moving.'}</small></div>
          <button type="button" className="ls-small-action" disabled={dailyChallengeDone || hearts <= 0} onClick={startDailyChallenge}>{dailyChallengeDone ? 'Done' : 'Start'} <ArrowRight size={13} /></button>
        </section>

        <section className="ss-entry-card panel">
          <div className="ss-entry-symbol"><PencilLine size={19} /></div>
          <div className="ss-entry-copy">
            <span className="eyebrow">WRITING SYSTEM</span>
            <strong>Script School</strong>
            <small>{scriptCurriculum.scriptName} · {completedCharacters.length}/{scriptCharacterCount} characters learned · {completedWords.length} words practised</small>
          </div>
          <button type="button" className="ls-small-action" onClick={() => setView('script')}>Open <ArrowRight size={13} /></button>
        </section>

        <div className="ls-roadmap-heading"><div><span className="eyebrow">YOUR LEARNING PATH</span><h3>Units · Sections · Chapters</h3></div><button type="button" className="ls-outline-action" onClick={() => setView('leaderboard')}><Trophy size={14} /> Leaderboard</button></div>
        {courseUnits.map((unit, unitIndex) => {
          const unitLessons = courseLessons.filter((item) => item.unitId === unit.id);
          const unitDone = unitLessons.filter((item) => completedLessons.includes(item.id)).length;
          return (
            <section className="ls-unit panel" key={unit.id}>
              <div className="ls-unit-heading">
                <span className="ls-unit-number">0{unitIndex + 1}</span>
                <div><strong>{unit.title}</strong><small>{unit.subtitle}</small></div>
                <span className="ls-unit-count">{unitDone}/{unitLessons.length}</span>
              </div>
              <div className="ls-section-list">
                {unit.sections.map((section) => {
                  const lessons = courseLessons.filter((item) => item.sectionId === section.id);
                  const sectionDone = lessons.filter((item) => completedLessons.includes(item.id)).length;
                  return (
                    <section className="ls-section-group" key={section.id}>
                      <div className="ls-section-heading">
                        <div><strong>{section.title}</strong><small>{section.subtitle}</small></div>
                        <span>{sectionDone}/{lessons.length}</span>
                      </div>
                      <div className="ls-chapter-list">
                        {lessons.map((lesson) => {
                          const index = courseLessons.findIndex((item) => item.id === lesson.id);
                          const complete = completedLessons.includes(lesson.id);
                          const unlocked = isChapterUnlocked(index, nextUnlockedLessonIndex, complete);
                          const available = unlocked && !complete;
                          return (
                            <button type="button" key={lesson.id} className={'ls-chapter-row ' + (complete ? 'complete' : available ? 'available' : 'locked')} disabled={!unlocked || hearts <= 0} onClick={() => openLesson(index)}>
                              <span className="ls-chapter-marker">{complete ? <CheckCircle2 size={16} /> : <Play size={14} />}</span>
                              <span className="ls-chapter-copy"><strong>{lesson.title}</strong><small>{lesson.subtitle}</small></span>
                              <span className="ls-chapter-status">{complete ? 'REVIEW' : available ? 'START' : 'LOCKED'}</span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </section>
          );
        })}
        <section className="panel ls-reward-note"><Trophy size={16} /><div><strong>Achievements and rewards</strong><p>Complete lessons to earn XP, maintain your streak and unlock the existing Conceptify achievements.</p></div></section>
      </div>
    );
  }

  const isSpeechLesson = currentMode === 'speaking';
  const expectedSpeech = phrase.native;

  return (
    <div className="language-studio page-stack">
      <div className="ls-topline"><button type="button" className="back-button" onClick={goBack}><ArrowLeft size={15} /> Course path</button><div className="hearts-meter" aria-label={hearts + ' hearts remaining'}>{Array.from({ length: 5 }).map((_, index) => <span key={index} className={index < hearts ? 'ls-heart filled' : 'ls-heart'}>♥</span>)}</div></div>
      {hearts <= 0 ? (
        <section className="activity-result panel"><div className="result-emblem warning">♥</div><span className="eyebrow">PRACTICE PAUSED</span><h2>Out of hearts</h2><p>Restore hearts to continue your lesson. Your completed chapters and XP are saved.</p><button type="button" className="primary-button" onClick={onRestoreHearts}>Restore hearts</button><button type="button" className="text-button centered" onClick={goBack}>Return to course</button></section>
      ) : (
        <>
          <section className="activity-heading">
            <span className="eyebrow">{track.native} · {challengeMode ? 'DAILY CHALLENGE' : currentLesson.unitTitle.toUpperCase() + ' / ' + currentLesson.sectionTitle.toUpperCase()}</span>
            <h2>{challengeMode ? 'Daily challenge' : currentLesson.title}</h2>
            <p>{challengeMode ? 'Complete six short exercises with useful review.' : currentLesson.subtitle + ' · ' + track.name}</p>
            <div className="drill-progress"><span style={{ width: ((exerciseStep + 1) / exerciseQueue.length * 100) + '%' }} /></div>
            <small>{challengeMode ? 'DAILY PRACTICE' : 'CHAPTER ' + (lessonIndex + 1) + ' OF ' + totalLessonCount} · STEP {exerciseStep + 1} OF {exerciseQueue.length}</small>
          </section>
          <section className="panel ls-exercise-card">
            <div className="question-label"><span>{activeExercise.label.toUpperCase()}</span><span>+{challengeMode ? 20 : 15} XP</span></div>
            {currentMode === 'listening' ? (
              <>
                <h3>Listen to the phrase. What does it mean?</h3>
                <button type="button" className="ls-audio-button" onClick={() => speak(phrase.native)}><Volume2 size={20} /> Play phrase audio</button>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : currentMode === 'writing' ? (
              <>
                <h3>Write the phrase for “{phrase.meaning}”.</h3>
                <p className="ls-target-hint">Use the native {track.name} writing system.</p>
                <input className="ls-writing-input" value={typedAnswer} onChange={(event) => setTypedAnswer(event.target.value)} placeholder="Type the phrase here" autoComplete="off" />
                <button type="button" className="primary-button full-button" disabled={!typedAnswer.trim() || Boolean(feedback)} onClick={checkTyped}>Check writing</button>
              </>
            ) : isSpeechLesson ? (
              <>
                <h3>Say this phrase aloud.</h3>
                <div className="ls-speaking-target"><strong>{expectedSpeech}</strong><small>{phrase.roman}</small><button type="button" className="ls-audio-button compact" onClick={() => speak(expectedSpeech)}><Volume2 size={16} /> Hear example</button></div>
                <button type="button" className={'ls-mic-button' + (isListening ? ' listening' : '')} disabled={isListening || Boolean(feedback)} onClick={startSpeechCheck}><Mic size={18} /> {isListening ? 'Listening…' : 'Start microphone check'}</button>
                {transcript && <div className="ls-transcript"><span>Recognized speech</span><strong>{transcript}</strong></div>}
                <p className="ls-service-note">This checks the browser speech-to-text transcript against the target. It is not a professional accent or phoneme score. Microphone recognition depends on browser and device support.</p>
              </>
            ) : currentMode === 'grammar' ? (
              <>
                <h3>Choose the correct native phrase for “{phrase.meaning}”.</h3>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : currentMode === 'reading' ? (
              <>
                <h3>Read this phrase and choose its meaning.</h3>
                <div className="ls-reading-passage"><strong>{phrase.native}</strong><small>{phrase.roman}</small></div>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            ) : (
              <>
                <h3>What does “{phrase.native}” mean?</h3>
                <p className="ls-target-hint">{phrase.roman}</p>
                <div className="answer-options">{options.map((item) => <button type="button" key={item.value} className={'answer-option' + (answer === item.value ? ' chosen' : '')} disabled={Boolean(feedback)} onClick={() => { setAnswer(item.value); checkAnswer(item.value); }}><span>{item.label}</span><span className="option-indicator">›</span></button>)}</div>
              </>
            )}
            {speechStatus && <p className="ls-speech-status">{speechStatus}</p>}
            {feedback && <div className={'feedback-box ' + (feedback.correct ? 'success' : 'error')}>{feedback.correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<div><strong>{feedback.correct ? 'Correct!' : 'Try again'}</strong><p>{feedback.text}</p></div></div>}
            {feedback?.correct && <button type="button" className="primary-button full-button" onClick={advanceExercise}>{exerciseStep + 1 < exerciseQueue.length ? 'Continue' : challengeMode ? 'Collect 20 XP' : 'Complete chapter'} <Sparkles size={15} /></button>}
            {feedback && !feedback.correct && <button type="button" className="ls-retry-button" onClick={resetExercise}><RotateCcw size={14} /> Try again</button>}
          </section>
        </>
      )}
    </div>
  );
}
