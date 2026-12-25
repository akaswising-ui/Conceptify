import { useEffect, useState } from 'react';
import { Activity, Bell, Flame, Search, Sparkles, Zap } from 'lucide-react';
import BottomNav from './components/BottomNav.jsx';
import SessionPlanner from './components/SessionPlanner.jsx';
import UtilityCenter from './components/UtilityCenter.jsx';
import HomeDost from './pages/HomeDost.jsx';
import SkillAnalysis from './pages/SkillAnalysis.jsx';
import CoursesHub from './pages/CoursesHub.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { createInitialState, getLocalDateKey, hydrateLearningState, loadLearningState, saveLearningState } from './lib/storage.js';
import { calculateActivityPoints, heartsAfterMistake, progressAfter } from './lib/nativeCore.js';

const uiCopy = {
  English: { home: 'Home', analysis: 'Analysis', courses: 'Courses', profile: 'Profile', ready: 'Local learning mode', xp: 'TOTAL XP', streak: 'DAY STREAK', hearts: 'HEARTS', homeTitle: 'Conceptify AI', analysisTitle: 'Skill Analysis', coursesTitle: 'My Courses', profileTitle: 'Your Profile' },
  Hindi: { home: 'होम', analysis: 'विश्लेषण', courses: 'कोर्स', profile: 'प्रोफ़ाइल', ready: 'लोकल लर्निंग मोड', xp: 'कुल XP', streak: 'दिन की स्ट्रीक', hearts: 'हार्ट', homeTitle: 'कॉन्सेप्टिफाई AI', analysisTitle: 'कौशल विश्लेषण', coursesTitle: 'मेरे कोर्स', profileTitle: 'आपकी प्रोफ़ाइल' }
};

function createTutorReply(message, language) {
  const text = message.trim();
  const lower = text.toLowerCase();
  const calculation = text.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
  if (calculation) {
    const a = Number(calculation[1]); const b = Number(calculation[3]); const op = calculation[2];
    const result = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : b === 0 ? null : a / b;
    if (result !== null && Number.isFinite(result)) return language === 'Hindi'
      ? 'चरण-दर-चरण: ' + a + ' ' + op + ' ' + b + ' = ' + Number(result.toFixed(6)) + '। इसी तरीके से अगला सवाल हल करके देखें।'
      : 'Let’s solve it: ' + a + ' ' + op + ' ' + b + ' = ' + Number(result.toFixed(6)) + '. Try one similar question to check the method.';
    return language === 'Hindi' ? 'शून्य से भाग नहीं किया जा सकता।' : 'Division by zero is undefined. Try a non-zero divisor.';
  }
  if (/photosynthesis|प्रकाश संश्लेषण/.test(lower)) return language === 'Hindi'
    ? 'प्रकाश संश्लेषण में हरे पौधे सूर्य के प्रकाश की ऊर्जा से पानी और कार्बन डाइऑक्साइड से ग्लूकोज़ बनाते हैं। ऑक्सीजन भी निकलती है।'
    : 'Photosynthesis is how green plants use light energy to make glucose from water and carbon dioxide. Oxygen is released as a by-product.';
  if (/variable|python|coding|code|javascript/.test(lower)) return language === 'Hindi'
    ? 'Variable एक नाम वाला स्थान है जिसमें डेटा रखा जाता है। पहले input, फिर variable का मान और अंत में output ट्रेस करें।'
    : 'A variable is a named place to store a value. Trace a program by noting each variable after every statement, then check the final output.';
  if (/fraction|भिन्न|math|गणित|algebra/.test(lower)) return language === 'Hindi'
    ? 'सवाल को छोटे चरणों में बाँटें। दिए गए मान लिखें, सही नियम चुनें और अंत में उलटी गणना से उत्तर जाँचें।'
    : 'Break the problem into small steps. List known values, choose the rule that applies, solve one line at a time, then verify with the inverse operation.';
  if (/chinese|mandarin|你好|hsk|language|भाषा/.test(lower)) return language === 'Hindi'
    ? 'भाषा सीखने के लिए रोज़ पाँच नए शब्द लें। उन्हें पढ़ें, बोलें और छोटे वाक्य में इस्तेमाल करें। Courses में Language Studio खोलें।'
    : 'Study five useful words at a time. Read them, say them aloud, and use each in a short sentence. Open Language Studio in Courses to practise.';
  return language === 'Hindi'
    ? 'चलो इसे आसान चरणों में समझते हैं। कौन-सा हिस्सा कठिन है—परिभाषा, उदाहरण या अभ्यास का सवाल?'
    : 'Let’s make it manageable. Which part is difficult: the definition, a worked example, or a practice question?';
}

export default function App() {
  const [learning, setLearning] = useState(loadLearningState);
  const [activeTab, setActiveTab] = useState('home');
  const [courseMode, setCourseMode] = useState('overview');
  const [showSessionPlanner, setShowSessionPlanner] = useState(false);
  const [utilityMode, setUtilityMode] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);

  useEffect(() => {
    let active = true;
    hydrateLearningState().then((state) => { if (active) { setLearning(state); setHydrated(true); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (hydrated) saveLearningState(learning);
  }, [learning, hydrated]);

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offline); };
  }, []);

  const t = (key) => (uiCopy[learning.language] || uiCopy.English)[key] || key;

  const recordActivity = (kind, courseId, details = {}) => {
    const defaults = {
      coding: { points: 35, subject: 'Coding', course: 'python' },
      board: { points: 20, subject: 'Math', course: 'math' },
      language: { points: 15, subject: 'Lang', course: 'chinese' },
      course: { points: 10, subject: 'Math', course: 'ai' },
      tutor: { points: 5, subject: 'Math', course: 'ai' }
    };
    const config = defaults[kind] || defaults.course;
    const points = calculateActivityPoints(kind, details.points, config.points);
    const minutes = Number.isFinite(details.minutes) ? Math.max(0, details.minutes) : 0;
    const today = getLocalDateKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getLocalDateKey(yesterdayDate);
    setLearning((previous) => {
      const streak = previous.lastActiveDate === today ? previous.streak : previous.lastActiveDate === yesterday ? previous.streak + 1 : 1;
      const selectedCourse = courseId || config.course;
      const courseProgress = { ...previous.courseProgress };
      const languageProgress = { ...(previous.languageProgress || {}) };
      const codingProgress = { ...(previous.codingProgress || {}) };
      if (kind === 'language') {
        languageProgress[selectedCourse] = progressAfter(languageProgress[selectedCourse] || 0, Number.isFinite(details.progressDelta) ? details.progressDelta : 10);
        if (selectedCourse === 'chinese') courseProgress.chinese = progressAfter(courseProgress.chinese || 0, 10);
      } else if (kind === 'coding') {
        codingProgress[selectedCourse] = progressAfter(codingProgress[selectedCourse] || 0, Number.isFinite(details.progressDelta) ? details.progressDelta : 20);
        if (selectedCourse === 'python' && Object.prototype.hasOwnProperty.call(courseProgress, 'python')) courseProgress.python = progressAfter(courseProgress.python, 100 / 9);
      } else if (kind !== 'language' && Object.prototype.hasOwnProperty.call(courseProgress, selectedCourse)) {
        const courseSizes = { ai: 8, math: 12, python: 9 };
        courseProgress[selectedCourse] = progressAfter(courseProgress[selectedCourse], 100 / (courseSizes[selectedCourse] || 10));
      }
      const skills = { ...previous.skills };
      const deltas = kind === 'coding' ? { Logic: 2, Creativity: 2, Focus: 1 } : kind === 'language' ? { Logic: 1, Creativity: 1, Focus: 2 } : { Logic: 2, Creativity: 1, Focus: 2 };
      for (const key of Object.keys(skills)) skills[key] = Math.min(50, skills[key] + deltas[key]);
      const entry = {
        id: (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)),
        kind, courseId: selectedCourse, subject: config.subject, points, minutes,
        completedAt: new Date().toISOString(), localDate: today,
        title: details.title || (kind === 'coding' ? 'Coding challenge' : kind === 'language' ? 'Language lesson' : kind === 'board' ? 'School practice' : 'Learning activity')
      };
      return {
        ...previous, xp: previous.xp + points, streak, longestStreak: Math.max(previous.longestStreak || 0, streak),
        lastActiveDate: today, timeSpent: { ...previous.timeSpent, [config.subject]: (previous.timeSpent[config.subject] || 0) + minutes },
        skills, courseProgress, languageProgress, codingProgress, activityLog: [...(previous.activityLog || []), entry].slice(-500),
        completedActivities: previous.completedActivities + 1,
        codingCompleted: previous.codingCompleted + (kind === 'coding' ? 1 : 0),
        languageCompleted: previous.languageCompleted + (kind === 'language' ? 1 : 0),
        boardCompleted: previous.boardCompleted + (kind === 'board' ? 1 : 0)
      };
    });
  };

  const recordIncorrect = (kind) => setLearning((previous) => ({ ...previous, incorrectAnswers: (previous.incorrectAnswers || 0) + 1, codingIncorrect: (previous.codingIncorrect || 0) + (kind === 'coding' ? 1 : 0), languageIncorrect: (previous.languageIncorrect || 0) + (kind === 'language' ? 1 : 0), boardIncorrect: (previous.boardIncorrect || 0) + (kind === 'board' ? 1 : 0) }));
  const loseHeart = () => setLearning((previous) => ({ ...previous, hearts: heartsAfterMistake(previous.hearts), incorrectAnswers: (previous.incorrectAnswers || 0) + 1, languageIncorrect: (previous.languageIncorrect || 0) + 1 }));
  const loseCodingHeart = () => setLearning((previous) => ({ ...previous, hearts: heartsAfterMistake(previous.hearts), incorrectAnswers: (previous.incorrectAnswers || 0) + 1, codingIncorrect: (previous.codingIncorrect || 0) + 1 }));
  const restoreHearts = () => setLearning((previous) => ({ ...previous, hearts: 5 }));
  const updateLearning = (updates) => setLearning((previous) => ({ ...previous, ...updates }));

  const sendChat = (message) => {
    const clean = message.trim();
    if (!clean) return;
    const reply = createTutorReply(clean, learning.language);
    const now = new Date().toISOString();
    setLearning((previous) => ({
      ...previous,
      chat: [...previous.chat,
        { id: now + '-u', role: 'user', text: clean, timestamp: now },
        { id: now + '-a', role: 'assistant', text: reply, timestamp: now }
      ].slice(-100)
    }));
  };

  const startSession = (session) => {
    setShowSessionPlanner(false);
    updateLearning({ lastSessionPlan: { id: session.id, title: session.title, topic: session.topic, difficulty: session.difficulty, plannedMinutes: session.duration, startedAt: new Date().toISOString() } });
    if (session.mode === 'tutor') {
      setActiveTab('home');
      sendChat('Help me study ' + session.topic + ' at ' + session.difficulty.toLowerCase() + ' level. Plan a ' + session.duration + '-minute session.');
      return;
    }
    setCourseMode(session.mode);
    setActiveTab('courses');
  };

  const handleUtilitySelect = (item) => {
    setUtilityMode(null);
    setActiveTab(item.tab || 'courses');
    setCourseMode(item.mode || 'overview');
    updateLearning({ searchHistory: [item.title, ...(learning.searchHistory || []).filter((value) => value !== item.title)].slice(0, 12) });
  };

  const exportData = () => {
    const payload = JSON.stringify({ product: 'Conceptify', version: 2, exportedAt: new Date().toISOString(), learning }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'conceptify-learning-backup.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const importData = async (file) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const linguaState = parsed?.state && typeof parsed.state === 'object' ? parsed.state : null;
      const fresh = createInitialState();

      if (linguaState && typeof linguaState.progress === 'object') {
        const languageIdMap = {
          'zh-CN': 'chinese', 'zh-TW': 'chinese-traditional',
          'ja-JP': 'japanese', 'ko-KR': 'korean', 'es-ES': 'spanish', 'fr-FR': 'french',
          'de-DE': 'german', 'it-IT': 'italian', 'pt-BR': 'portuguese', 'ru-RU': 'russian',
          'ar-SA': 'arabic', 'nl-NL': 'dutch', 'tr-TR': 'turkish', 'el-GR': 'greek',
          'he-IL': 'hebrew', 'vi-VN': 'vietnamese', 'id-ID': 'indonesian', 'sw-KE': 'swahili',
          'da-DK': 'danish', 'sv-SE': 'swedish', 'nb-NO': 'norwegian', 'fi-FI': 'finnish',
          'cs-CZ': 'czech', 'hu-HU': 'hungarian', 'ro-RO': 'romanian',
          en: 'english', hi: 'hindi', ja: 'japanese', ko: 'korean',
          es: 'spanish', fr: 'french', de: 'german', it: 'italian', pt: 'portuguese',
          ru: 'russian', ar: 'arabic', nl: 'dutch', tr: 'turkish', el: 'greek',
          he: 'hebrew', vi: 'vietnamese', id: 'indonesian', sw: 'swahili', da: 'danish',
          sv: 'swedish', no: 'norwegian', fi: 'finnish', cs: 'czech', hu: 'hungarian',
          ro: 'romanian', sa: 'sanskrit', ur: 'urdu', bn: 'bengali', th: 'tai',
          mr: 'marathi', ta: 'tamil', te: 'telugu', gu: 'gujarati', pa: 'punjabi'
        };
        const languageCourseState = { ...fresh.languageCourseState };
        const languageProgress = { ...fresh.languageProgress };
        Object.entries(linguaState.progress).forEach(([legacyId, record]) => {
          const languageId = languageIdMap[legacyId] || legacyId;
          if (!languageId || !record || typeof record !== 'object') return;
          const keys = Array.isArray(record.completedLessons)
            ? record.completedLessons.filter((key) => /^s[1-5]u(?:[1-9]|1[0-2])c[1-9]l(?:[1-9]|[1-5][0-9]|60)$/.test(key))
            : [];
          languageCourseState[languageId] = {
            ...(languageCourseState[languageId] || {}),
            completedLessons: [...new Set([...(languageCourseState[languageId]?.completedLessons || []), ...keys])]
          };
          languageProgress[languageId] = Math.min(100, keys.length / 32400 * 100);
        });
        const activeLanguageCourse = languageIdMap[linguaState.activeLang] || linguaState.activeLang || 'chinese';
        const safeImport = {
          ...fresh,
          xp: Math.max(0, Number(linguaState.xp) || 0),
          hearts: Math.max(0, Math.min(5, Number(linguaState.hearts) || 5)),
          streak: Math.max(0, Number(linguaState.streak) || 0),
          longestStreak: Math.max(0, Number(linguaState.streak) || 0),
          dailyXP: Math.max(0, Number(linguaState.dailyXP) || 0),
          dailyLessons: Math.max(0, Number(linguaState.dailyLessons) || 0),
          activeLanguageCourse,
          languageProgress,
          languageCourseState
        };
        setLearning(safeImport);
        alert('Conceptify Lingua progress restored. Your language progress remains separate for each course.');
        return;
      }

      const imported = parsed.learning || parsed;
      if (!imported || typeof imported !== 'object' || !Number.isFinite(Number(imported.xp)) || !imported.courseProgress) throw new Error('Invalid backup format');
      const safeImport = {
        ...fresh, ...imported,
        timeSpent: { ...fresh.timeSpent, ...(imported.timeSpent || {}) },
        skills: { ...fresh.skills, ...(imported.skills || {}) },
        courseProgress: { ...fresh.courseProgress, ...(imported.courseProgress || {}) },
        languageProgress: { ...fresh.languageProgress, ...(imported.languageProgress || {}) },
        languageCourseState: { ...fresh.languageCourseState, ...(imported.languageCourseState || {}) },
        codingProgress: { ...fresh.codingProgress, ...(imported.codingProgress || {}) },
        activityLog: Array.isArray(imported.activityLog) ? imported.activityLog.slice(-500) : [],
        chat: Array.isArray(imported.chat) ? imported.chat.slice(-100) : [],
        savedProjects: imported.savedProjects && typeof imported.savedProjects === 'object' ? imported.savedProjects : {}
      };
      setLearning(safeImport);
      alert('Conceptify backup restored on this device.');
    } catch {
      alert('This backup file is not valid. Your current learning data was not changed.');
    }
  };

  const deleteData = () => {
    if (!window.confirm('Delete all Conceptify learning data saved on this device? This cannot be undone.')) return;
    const fresh = createInitialState();
    setLearning(fresh);
  };

  const title = activeTab === 'home' ? t('homeTitle') : activeTab === 'analysis' ? t('analysisTitle') : activeTab === 'courses' ? t('coursesTitle') : t('profileTitle');

  return (
    <div className={'app-viewport theme-' + learning.theme}>
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-symbol"><span>C</span><i /></div>
          <div className="brand-copy"><span className="eyebrow">CONCEPTIFY · LEARNING OS</span><h1>{title}</h1></div>
          <div className="topbar-actions">
            <span className={'connection-pill ' + (isOnline ? 'online' : 'offline')} title={isOnline ? 'Local learning data is stored on this device' : 'Offline · local lessons and saved progress remain available'}>
              <i /> {isOnline ? 'LOCAL' : 'OFFLINE'}
            </span>
            <button type="button" className="icon-button" onClick={() => setUtilityMode('search')} aria-label="Search learning content"><Search size={17} /></button>
            <button type="button" className="icon-button" onClick={() => setUtilityMode('notifications')} aria-label="Open notifications"><Bell size={17} /></button>
            <div className="topbar-xp" aria-label={learning.xp + ' experience points'}><Zap size={14} /><span>{learning.xp} XP</span></div>
          </div>
        </header>

        <main className="page-content" key={activeTab}>
          {activeTab === 'home' && <HomeDost learning={learning} t={t} onSend={sendChat} onBeginSession={() => setShowSessionPlanner(true)} onOpenCourses={() => setActiveTab('courses')} onOpenNotifications={() => setUtilityMode('notifications')} />}
          {activeTab === 'analysis' && <SkillAnalysis learning={learning} />}
          {activeTab === 'courses' && <CoursesHub learning={learning} initialMode={courseMode} onModeHandled={() => setCourseMode('overview')} onRecordActivity={recordActivity} onIncorrect={recordIncorrect} onLoseHeart={loseHeart} onRestoreHearts={restoreHearts} onLoseCodingHeart={loseCodingHeart} onSaveCodingState={(trackId, coursePatch) => setLearning((previous) => { const current = previous.codingCourseState || {}; const nextState = { ...(current[trackId] || {}), ...coursePatch }; const completed = Array.isArray(nextState.completedLessons) ? [...new Set(nextState.completedLessons)] : []; return { ...previous, codingCourseState: { ...current, [trackId]: { ...nextState, completedLessons: completed } }, codingProgress: { ...(previous.codingProgress || {}), [trackId]: Math.min(100, completed.length / 32400 * 100) } }; })} onSaveCourseState={(languageId, coursePatch) => setLearning((previous) => ({ ...previous, activeLanguageCourse: languageId, languageCourseState: { ...(previous.languageCourseState || {}), [languageId]: { ...((previous.languageCourseState || {})[languageId] || {}), ...coursePatch } } }))} onSelectLanguage={(languageId) => setLearning((previous) => ({ ...previous, activeLanguageCourse: languageId }))} onSaveProject={(track, code) => setLearning((previous) => ({ ...previous, savedProjects: { ...(previous.savedProjects || {}), [track]: { code, savedAt: new Date().toISOString() } } }))} />}
          {activeTab === 'profile' && <ProfilePage learning={learning} t={t} onUpdate={updateLearning} onExport={exportData} onImport={importData} onDeleteData={deleteData} />}
        </main>

        <div className="bottom-dock">
          <div className="dock-status"><span><Activity size={12} /> {t('ready')}</span><span><Flame size={12} /> {learning.streak} {t('streak').toLowerCase()}</span></div>
          <BottomNav activeTab={activeTab} onChange={setActiveTab} t={t} />
        </div>
      </div>
      <div className="desktop-signature"><Sparkles size={14} /> A small step every day becomes a skill.</div>
      {showSessionPlanner && <SessionPlanner onClose={() => setShowSessionPlanner(false)} onStart={startSession} />}
      {utilityMode && <UtilityCenter mode={utilityMode} learning={learning} onClose={() => setUtilityMode(null)} onSelect={handleUtilitySelect} />}
    </div>
  );
}
