import { useEffect, useState } from 'react';
import { Activity, Award, BookOpen, Flame, Sparkles, Zap } from 'lucide-react';
import BottomNav from './components/BottomNav.jsx';
import HomeDost from './pages/HomeDost.jsx';
import SkillAnalysis from './pages/SkillAnalysis.jsx';
import CoursesHub from './pages/CoursesHub.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { getLocalDateKey, loadLearningState, saveLearningState } from './lib/storage.js';

const uiCopy = {
  English: {
    home: 'Home',
    analysis: 'Analysis',
    courses: 'Courses',
    profile: 'Profile',
    ready: 'Your learning space is ready',
    xp: 'TOTAL XP',
    streak: 'DAY STREAK',
    hearts: 'HEARTS',
    homeTitle: 'AI Dost',
    analysisTitle: 'Skill Analysis',
    coursesTitle: 'My Courses',
    profileTitle: 'Your Profile'
  },
  Hindi: {
    home: 'होम',
    analysis: 'विश्लेषण',
    courses: 'कोर्स',
    profile: 'प्रोफ़ाइल',
    ready: 'आपकी पढ़ाई की जगह तैयार है',
    xp: 'कुल XP',
    streak: 'दिन की स्ट्रीक',
    hearts: 'हार्ट',
    homeTitle: 'AI दोस्त',
    analysisTitle: 'कौशल विश्लेषण',
    coursesTitle: 'मेरे कोर्स',
    profileTitle: 'आपकी प्रोफ़ाइल'
  }
};

function createTutorReply(message, language) {
  const text = message.trim();
  const lower = text.toLowerCase();
  const calculation = text.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
  if (calculation) {
    const a = Number(calculation[1]);
    const b = Number(calculation[3]);
    const operator = calculation[2];
    const result = operator === '+' ? a + b : operator === '-' ? a - b : operator === '*' ? a * b : b === 0 ? null : a / b;
    if (result !== null && Number.isFinite(result)) {
      return language === 'Hindi'
        ? 'चरण-दर-चरण: ' + a + ' ' + operator + ' ' + b + ' = ' + Number(result.toFixed(6)) + '। इसी तरीके से अगला सवाल हल करके देखें।'
        : 'Let’s solve it: ' + a + ' ' + operator + ' ' + b + ' = ' + Number(result.toFixed(6)) + '. Try one similar question to check the method.';
    }
    return language === 'Hindi' ? 'शून्य से भाग नहीं किया जा सकता।' : 'Division by zero is undefined. Try a non-zero divisor.';
  }
  if (/photosynthesis|प्रकाश संश्लेषण/.test(lower)) {
    return language === 'Hindi'
      ? 'प्रकाश संश्लेषण वह प्रक्रिया है जिसमें हरे पौधे सूर्य के प्रकाश की मदद से पानी और कार्बन डाइऑक्साइड से भोजन बनाते हैं। ऑक्सीजन भी निकलती है।'
      : 'Photosynthesis is how green plants use light energy to make glucose from water and carbon dioxide. Oxygen is released as a by-product.';
  }
  if (/variable|python|coding|code|javascript/.test(lower)) {
    return language === 'Hindi'
      ? 'प्रोग्रामिंग में variable एक नाम वाला स्थान है जिसमें डेटा रखा जाता है। पहले input पहचानें, फिर variable का मान और अंत में output ट्रेस करें।'
      : 'A variable is a named place to store a value. Trace a program by writing each variable’s value after every statement, then check the final output.';
  }
  if (/fraction|भिन्न|math|गणित|algebra/.test(lower)) {
    return language === 'Hindi'
      ? 'गणित के सवाल को छोटे चरणों में बाँटें। पहले दिए गए मान लिखें, फिर सही नियम चुनें और अंत में उत्तर को उलटी गणना से जाँचें।'
      : 'Break the problem into small steps. List the known values, choose the rule that applies, solve one line at a time, then verify using the inverse operation.';
  }
  if (/chinese|mandarin|你好|hsk|language|भाषा/.test(lower)) {
    return language === 'Hindi'
      ? 'भाषा सीखने के लिए रोज़ 5 नए शब्द लें। उन्हें सुनें, ज़ोर से बोलें और एक छोटे वाक्य में इस्तेमाल करें। Courses में Language Drills खोलें।'
      : 'For language learning, study five useful words at a time. Read them, say them aloud, and use each in a short sentence. Open Language Drills in Courses to practise.';
  }
  return language === 'Hindi'
    ? 'चलो इसे आसान चरणों में समझते हैं। पहले बताइए कि आपको कौन-सा हिस्सा कठिन लग रहा है—परिभाषा, उदाहरण या अभ्यास का सवाल?'
    : 'Let’s make it manageable. Start with the exact part that feels difficult: the definition, a worked example, or a practice question. I’ll help you break it into steps.';
}

export default function App() {
  const [learning, setLearning] = useState(loadLearningState);
  const [activeTab, setActiveTab] = useState('home');
  const [courseMode, setCourseMode] = useState('overview');

  useEffect(() => {
    saveLearningState(learning);
  }, [learning]);

  const t = (key) => (uiCopy[learning.language] || uiCopy.English)[key] || key;

  const recordActivity = (kind, courseId) => {
    const points = kind === 'coding' ? 35 : kind === 'board' ? 20 : kind === 'language' ? 15 : 10;
    const minutes = kind === 'coding' ? 10 : kind === 'board' ? 8 : kind === 'language' ? 4 : 3;
    const today = getLocalDateKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getLocalDateKey(yesterdayDate);

    setLearning((previous) => {
      const streak = previous.lastActiveDate === today
        ? previous.streak
        : previous.lastActiveDate === yesterday
          ? previous.streak + 1
          : 1;
      const timeKey = kind === 'coding' ? 'Coding' : kind === 'language' ? 'Lang' : 'Math';
      const skillDelta = kind === 'coding'
        ? { Logic: 3, Creativity: 2, Focus: 1 }
        : kind === 'language'
          ? { Logic: 1, Creativity: 1, Focus: 2 }
          : { Logic: 2, Creativity: 1, Focus: 2 };
      const progressKey = courseId || (kind === 'coding' ? 'python' : kind === 'board' ? 'math' : kind === 'language' ? 'chinese' : 'ai');
      const courseProgress = { ...previous.courseProgress };
      if (Object.prototype.hasOwnProperty.call(courseProgress, progressKey)) {
        courseProgress[progressKey] = Math.min(100, courseProgress[progressKey] + (kind === 'coding' ? 5 : 3));
      }
      return {
        ...previous,
        xp: previous.xp + points,
        streak,
        lastActiveDate: today,
        timeSpent: { ...previous.timeSpent, [timeKey]: previous.timeSpent[timeKey] + minutes },
        skills: {
          Logic: Math.min(50, previous.skills.Logic + skillDelta.Logic),
          Creativity: Math.min(50, previous.skills.Creativity + skillDelta.Creativity),
          Focus: Math.min(50, previous.skills.Focus + skillDelta.Focus)
        },
        courseProgress,
        completedActivities: previous.completedActivities + 1,
        codingCompleted: previous.codingCompleted + (kind === 'coding' ? 1 : 0),
        languageCompleted: previous.languageCompleted + (kind === 'language' ? 1 : 0),
        boardCompleted: previous.boardCompleted + (kind === 'board' ? 1 : 0)
      };
    });
  };

  const loseHeart = () => {
    setLearning((previous) => ({ ...previous, hearts: Math.max(0, previous.hearts - 1) }));
  };

  const restoreHearts = () => {
    setLearning((previous) => ({ ...previous, hearts: 5 }));
  };

  const updateLearning = (updates) => {
    setLearning((previous) => ({ ...previous, ...updates }));
  };

  const sendChat = (message) => {
    const clean = message.trim();
    if (!clean) return;
    const reply = createTutorReply(clean, learning.language);
    setLearning((previous) => ({
      ...previous,
      chat: [
        ...previous.chat,
        { id: Date.now() + '-u', role: 'user', text: clean },
        { id: Date.now() + '-a', role: 'assistant', text: reply }
      ].slice(-16)
    }));
  };

  const beginSession = () => {
    setCourseMode('language');
    setActiveTab('courses');
  };

  const title = activeTab === 'home'
    ? t('homeTitle')
    : activeTab === 'analysis'
      ? t('analysisTitle')
      : activeTab === 'courses'
        ? t('coursesTitle')
        : t('profileTitle');

  return (
    <div className={'app-viewport theme-' + learning.theme}>
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-symbol"><span>C</span><i /></div>
          <div className="brand-copy">
            <span className="eyebrow">CONCEPTIFY · LEARNING OS</span>
            <h1>{title}</h1>
          </div>
          <div className="topbar-xp" aria-label={learning.xp + ' experience points'}>
            <Zap size={14} />
            <span>{learning.xp} XP</span>
          </div>
        </header>

        <main className="page-content" key={activeTab}>
          {activeTab === 'home' && (
            <HomeDost
              learning={learning}
              t={t}
              onSend={sendChat}
              onBeginSession={beginSession}
              onOpenCourses={() => setActiveTab('courses')}
            />
          )}
          {activeTab === 'analysis' && <SkillAnalysis learning={learning} />}
          {activeTab === 'courses' && (
            <CoursesHub
              learning={learning}
              initialMode={courseMode}
              onModeHandled={() => setCourseMode('overview')}
              onRecordActivity={recordActivity}
              onLoseHeart={loseHeart}
              onRestoreHearts={restoreHearts}
            />
          )}
          {activeTab === 'profile' && (
            <ProfilePage
              learning={learning}
              t={t}
              onUpdate={updateLearning}
            />
          )}
        </main>

        <div className="bottom-dock">
          <div className="dock-status">
            <span><Activity size={12} /> {t('ready')}</span>
            <span><Flame size={12} /> {learning.streak} {t('streak').toLowerCase()}</span>
          </div>
          <BottomNav activeTab={activeTab} onChange={setActiveTab} t={t} />
        </div>
      </div>
      <div className="desktop-signature"><Sparkles size={14} /> A small step every day becomes a skill.</div>
    </div>
  );
}