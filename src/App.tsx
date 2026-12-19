import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Award, BarChart3, BookOpen, Brain, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Code2, Compass, Download, Flame, Globe2,
  GraduationCap, Heart, Home, Languages, LockKeyhole, LogOut, Moon, MoreHorizontal,
  Mic, Play, Plus, Rocket, Search, Send, Settings, ShieldCheck, Sparkles, Star,
  Sun, Target, Timer, Trophy, Upload, UserRound, Volume2, X, Zap, Bot,
  MessageCircle, FileText, FlaskConical, Calculator, Bell, Bookmark, Pencil,
  Terminal, RefreshCw, Coffee, Headphones, ChevronUp
} from "lucide-react";

type Tab = "Home" | "Analysis" | "Courses" | "Profile";
type Panel = "session" | "course" | "chat" | "language" | "coding" | "school" | "settings" | "achievements" | "history" | "downloads" | "help" | "search" | null;
type SessionCategory = "Math" | "Coding" | "Lang" | "School" | "Revision";
type Session = { id: string; date: string; minutes: number; category: SessionCategory; xp: number; completed: boolean };
type Progress = {
  xp: number; streak: number; longestStreak: number; lastStudyDate: string;
  totalMinutes: number; completedActivities: number; courses: Record<string, number>;
  sessions: Session[]; skills: { logic: number; creativity: number; focus: number };
  language: "English" | "Hindi"; theme: "dark" | "light"; studentName: string;
  reminders: boolean; dailyGoal: number; hearts: number;
};
type ChatMessage = { role: "user" | "assistant"; text: string; time: string };
type Course = { id: string; title: string; description: string; icon: typeof Brain; color: string; category: string; lessons: string[] };

const COURSES: Course[] = [
  { id: "ai", title: "Intro to AI", description: "Learn what AI is, how machine learning works, and where intelligent systems are used.", icon: Brain, color: "blue", category: "Featured", lessons: ["What is Artificial Intelligence?", "Data and machine learning", "AI in everyday life", "Responsible AI basics"] },
  { id: "math", title: "Advanced Maths", description: "Build stronger problem-solving skills with guided examples and practice.", icon: Calculator, color: "cyan", category: "Featured", lessons: ["Number patterns", "Algebra foundations", "Fractions and ratios", "Geometry essentials"] },
  { id: "hsk", title: "Chinese Level HSK1", description: "Learn beginner Mandarin vocabulary, Pinyin, tones, and simple sentences.", icon: Star, color: "purple", category: "Featured", lessons: ["你好 — Greetings", "Numbers and dates", "People and family", "Simple questions"] },
  { id: "python", title: "Python Basics", description: "Start programming with variables, conditions, loops, and small projects.", icon: Code2, color: "yellow", category: "Featured", lessons: ["Your first program", "Variables and values", "Conditions", "Loops and lists"] }
];

const LANGUAGE_ITEMS = [
  { name: "Chinese", sub: "HSK 1 · 150 starter words", mark: "中", color: "red" },
  { name: "English", sub: "Grammar · Vocabulary · Writing", mark: "En", color: "blue" },
  { name: "Spanish", sub: "A1 beginner pathway", mark: "Es", color: "orange" },
  { name: "French", sub: "A1 beginner pathway", mark: "Fr", color: "purple" },
  { name: "Japanese", sub: "Hiragana · Greetings · Basics", mark: "あ", color: "pink" },
  { name: "Hindi", sub: "Reading · Vocabulary · Grammar", mark: "हि", color: "green" },
  { name: "Sanskrit", sub: "शब्द · सरल व्याकरण", mark: "सं", color: "gold" }
];

const BOARDS = ["CBSE", "ICSE", "ISC", "HBSE / Haryana Board", "UP Board", "Maharashtra Board", "Rajasthan Board"];
const SUBJECTS = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "Social Science", "History", "Geography", "Civics", "Economics", "English", "Hindi", "Sanskrit", "Computer Science"];
const SESSION_OPTIONS: { title: string; category: SessionCategory; description: string; icon: typeof Brain; minutes: number }[] = [
  { title: "AI Tutor Session", category: "Revision", description: "Ask questions and understand a topic step by step.", icon: Bot, minutes: 15 },
  { title: "Mathematics Practice", category: "Math", description: "Solve a short set of mathematics questions.", icon: Calculator, minutes: 15 },
  { title: "Language Practice", category: "Lang", description: "Practice vocabulary, reading, and sentence building.", icon: Languages, minutes: 10 },
  { title: "Coding Practice", category: "Coding", description: "Complete a small coding challenge.", icon: Code2, minutes: 20 },
  { title: "School Board Study", category: "School", description: "Study a class, subject, and chapter.", icon: GraduationCap, minutes: 20 },
  { title: "Revision Session", category: "Revision", description: "Review important concepts and saved notes.", icon: RefreshCw, minutes: 10 },
  { title: "Daily Challenge", category: "Math", description: "Complete a quick daily skill challenge.", icon: Target, minutes: 5 },
  { title: "Mock Examination", category: "School", description: "Attempt a timed practice test.", icon: FileText, minutes: 30 }
];

const LANG_QUESTIONS = [
  { prompt: "What does 你好 (nǐ hǎo) mean?", options: ["Goodbye", "Hello", "Thank you", "Good night"], answer: "Hello", note: "你好 is a common Mandarin greeting. 你 means you and 好 means good." },
  { prompt: "Which Pinyin means “thank you”?", options: ["zàijiàn", "duìbuqǐ", "xièxie", "zǎoshang"], answer: "xièxie", note: "谢谢 (xièxie) means thank you." },
  { prompt: "What is the meaning of 一 (yī)?", options: ["Two", "One", "Three", "Ten"], answer: "One", note: "一 (yī) is the number one. Its tone is the first tone." }
];

const CODING_CHALLENGES = [
  { title: "Print a greeting", level: "Beginner", prompt: "Write a JavaScript statement that prints Hello, VidyaDost! to the output console.", starter: "console.log('Hello, VidyaDost!');", expected: "Hello, VidyaDost!" },
  { title: "Add two numbers", level: "Beginner", prompt: "Create two numbers, add them, and print the result.", starter: "const a = 12;\nconst b = 8;\nconsole.log(a + b);", expected: "20" },
  { title: "Find an even number", level: "Beginner", prompt: "Use the remainder operator to check whether 14 is even. Print true or false.", starter: "const number = 14;\nconsole.log(number % 2 === 0);", expected: "true" }
];

const DEFAULT_PROGRESS: Progress = {
  xp: 0, streak: 0, longestStreak: 0, lastStudyDate: "", totalMinutes: 0, completedActivities: 0,
  courses: { ai: 0, math: 0, hsk: 0, python: 0 }, sessions: [],
  skills: { logic: 0, creativity: 0, focus: 0 }, language: "English", theme: "dark",
  studentName: "Student Name", reminders: true, dailyGoal: 30, hearts: 5
};

function readProgress(): Progress {
  try {
    const raw = localStorage.getItem("vidyadost-progress-v1");
    if (!raw) return DEFAULT_PROGRESS;
    const saved = JSON.parse(raw) as Partial<Progress>;
    return {
      ...DEFAULT_PROGRESS, ...saved,
      courses: { ...DEFAULT_PROGRESS.courses, ...(saved.courses || {}) },
      skills: { ...DEFAULT_PROGRESS.skills, ...(saved.skills || {}) },
      sessions: Array.isArray(saved.sessions) ? saved.sessions : []
    };
  } catch { return DEFAULT_PROGRESS; }
}
const todayKey = () => new Date().toLocaleDateString("en-CA");
const timeLabel = (date: Date) => date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

function tutorReply(question: string, language: "English" | "Hindi"): string {
  const q = question.toLowerCase();
  if (/你好|chinese|mandarin|pinyin|hsk|tone/.test(q)) return language === "Hindi"
    ? "चीनी भाषा में 你好 (nǐ hǎo) का अर्थ “नमस्ते” है। 你 का अर्थ “तुम” और 好 का अर्थ “अच्छा” है। Mandarin में चार मुख्य स्वर (tones) और एक हल्का स्वर होता है। पहले शब्द को सुनें, फिर Pinyin और Hanzi साथ में याद करें।"
    : "In Mandarin, 你好 (nǐ hǎo) means “hello”. 你 means “you” and 好 means “good”. Mandarin uses four main tones plus a neutral tone. Learn the sound, Pinyin, and Hanzi together.";
  if (/fraction|math|equation|algebra|sum|divide|multip/.test(q)) return language === "Hindi"
    ? "चलो इसे चरणों में समझते हैं। पहले सवाल में दिए गए मान लिखो। फिर जिस operation की जरूरत है उसे चुनो। उदाहरण: 12 + 8 = 20। हर चरण के बाद उत्तर को मूल सवाल में रखकर जाँचो। अपना पूरा सवाल भेजोगे तो मैं उसी पर समझाऊँगा।"
    : "Let's solve it step by step. First list the values given in the question, then choose the required operation. Example: 12 + 8 = 20. Check the result by substituting it back into the original question. Share the full problem and I can walk through that exact question.";
  if (/python|coding|javascript|code|program/.test(q)) return language === "Hindi"
    ? "Programming में computer को छोटे और स्पष्ट निर्देश दिए जाते हैं। JavaScript में console.log('Hello') स्क्रीन के developer console में text दिखाता है। पहले variables, फिर conditions और loops सीखना अच्छा क्रम है।"
    : "Programming means giving a computer clear instructions. In JavaScript, console.log('Hello') writes text to the developer console. A useful learning order is variables, conditions, loops, then functions.";
  if (/photosynthesis|biology|plant/.test(q)) return language === "Hindi"
    ? "प्रकाश संश्लेषण वह प्रक्रिया है जिसमें हरे पौधे सूर्य के प्रकाश की ऊर्जा से पानी और कार्बन डाइऑक्साइड का उपयोग करके भोजन (ग्लूकोज़) बनाते हैं और ऑक्सीजन छोड़ते हैं। इसमें क्लोरोफिल महत्वपूर्ण है।"
    : "Photosynthesis is the process by which green plants use light energy to make glucose from water and carbon dioxide, releasing oxygen. Chlorophyll captures the light energy.";
  return language === "Hindi"
    ? "मैं AI Dost का स्थानीय study guide mode चला रहा हूँ। मैं अभी इस डिवाइस पर सामान्य, पहले से उपलब्ध शैक्षिक hints दे सकता हूँ; cloud AI सेवा कनेक्ट नहीं है। अपना विषय, कक्षा और पूरा सवाल लिखें—मैं उसे छोटे चरणों में समझाने की कोशिश करूँगा।"
    : "I’m running AI Dost in local study-guide mode. A cloud generative-AI service is not connected in this build, so I can provide built-in learning guidance but not claim a live AI answer. Tell me your subject, class, and full question and I’ll guide you through the steps.";
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={"glass-card " + className}>{children}</section>;
}
function SectionHeading({ eyebrow, title, action, onAction }: { eyebrow?: string; title: string; action?: string; onAction?: () => void }) {
  return <div className="section-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div>{action && <button className="text-button" onClick={onAction}>{action}<ChevronRight size={15}/></button>}</div>;
}
function ProgressBar({ value, color = "cyan" }: { value: number; color?: string }) {
  return <div className="progress-track"><div className={"progress-fill " + color} style={{ width: clamp(value) + "%" }}/></div>;
}
function AvatarBot() {
  return <div className="bot-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="bot-core"><img src="/robot.svg" alt="AI Dost robot"/></div><span className="orbit-spark spark-a"/><span className="orbit-spark spark-b"/></div>;
}
function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><div className="empty-icon"><Activity size={22}/></div><strong>{title}</strong><span>{detail}</span></div>;
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(readProgress);
  const [tab, setTab] = useState<Tab>("Home");
  const [panel, setPanel] = useState<Panel>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course>(COURSES[0]);
  const [chat, setChat] = useState<ChatMessage[]>([
    { role: "assistant", text: "Hi! I’m AI Dost. Pick a subject or ask me a question to start learning.", time: timeLabel(new Date()) }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [sessionType, setSessionType] = useState(SESSION_OPTIONS[0]);
  const [sessionTopic, setSessionTopic] = useState("Fractions and ratios");
  const [sessionMinutes, setSessionMinutes] = useState(15);
  const [langIndex, setLangIndex] = useState(0);
  const [langQuestion, setLangQuestion] = useState(0);
  const [langChoice, setLangChoice] = useState("");
  const [langChecked, setLangChecked] = useState(false);
  const [codeIndex, setCodeIndex] = useState(0);
  const [code, setCode] = useState(CODING_CHALLENGES[0].starter);
  const [codeOutput, setCodeOutput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeRunning, setCodeRunning] = useState(false);
  const [codeTrack, setCodeTrack] = useState("JavaScript");
  const [board, setBoard] = useState("CBSE");
  const [schoolClass, setSchoolClass] = useState("Class 7");
  const [subject, setSubject] = useState("Mathematics");
  const [period, setPeriod] = useState<"Week" | "Month" | "All time">("Week");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState("");
  const [profileName, setProfileName] = useState(progress.studentName);
  const [goalInput, setGoalInput] = useState(String(progress.dailyGoal));
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(progress.reminders);
  const [showInstallHint, setShowInstallHint] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem("vidyadost-progress-v1", JSON.stringify(progress)); }, [progress]);
  useEffect(() => { document.documentElement.dataset.theme = progress.theme; }, [progress.theme]);
  useEffect(() => { messageEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, typing]);
  useEffect(() => {
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const totalCourseProgress = Math.round(Object.values(progress.courses).reduce((a, b) => a + b, 0) / 4);
  const todaySessions = progress.sessions.filter(s => s.date === todayKey() && s.completed);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.minutes, 0);
  const todayPercent = clamp(Math.round(todayMinutes / Math.max(1, progress.dailyGoal) * 100));
  const visibleSessions = useMemo(() => {
    const days = period === "Week" ? 7 : period === "Month" ? 30 : 36500;
    const limit = Date.now() - days * 86400000;
    return progress.sessions.filter(s => new Date(s.date).getTime() >= limit);
  }, [progress.sessions, period]);
  const categoryTotals = useMemo(() => {
    const totals = { Math: 0, Coding: 0, Lang: 0, School: 0, Revision: 0 };
    visibleSessions.forEach(s => { totals[s.category] += s.minutes; });
    return totals;
  }, [visibleSessions]);
  const chartTotal = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
  const donut = chartTotal
    ? (() => {
      let current = 0;
      const values = [
        { key: "Math", value: categoryTotals.Math, color: "#20d7ea" },
        { key: "Coding", value: categoryTotals.Coding, color: "#3177c8" },
        { key: "Lang", value: categoryTotals.Lang, color: "#765cf4" }
      ].map(item => {
        const start = current;
        current += item.value / chartTotal * 100;
        return { ...item, start, end: current };
      });
      return "conic-gradient(" + values.map(v => v.color + " " + v.start + "% " + v.end + "%").join(",") + ")";
    })()
    : "conic-gradient(#20364f 0% 100%)";

  function completeActivity(category: SessionCategory, minutes: number, xp: number, skill: "logic" | "creativity" | "focus" = "focus") {
    const now = new Date();
    const today = todayKey();
    setProgress(prev => {
      const previousDay = prev.lastStudyDate;
      const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toLocaleDateString("en-CA");
      const newStreak = previousDay === today ? Math.max(1, prev.streak) : previousDay === yesterday ? prev.streak + 1 : 1;
      const nextSkills = { ...prev.skills, [skill]: clamp(prev.skills[skill] + Math.max(1, Math.round(xp / 12)), 0, 50) };
      return {
        ...prev, xp: prev.xp + xp, streak: newStreak, longestStreak: Math.max(prev.longestStreak, newStreak),
        lastStudyDate: today, totalMinutes: prev.totalMinutes + minutes, completedActivities: prev.completedActivities + 1,
        skills: nextSkills,
        sessions: [{ id: String(Date.now()), date: today, minutes, category, xp, completed: true }, ...prev.sessions].slice(0, 250)
      };
    });
  }

  function sendMessage(raw?: string) {
    const value = (raw ?? chatInput).trim();
    if (!value || typing) return;
    const userMessage: ChatMessage = { role: "user", text: value, time: timeLabel(new Date()) };
    setChat(prev => [...prev, userMessage]);
    setChatInput("");
    setTyping(true);
    window.setTimeout(() => {
      const answer = tutorReply(value, progress.language);
      setChat(prev => [...prev, { role: "assistant", text: answer, time: timeLabel(new Date()) }]);
      setTyping(false);
    }, 650);
  }

  function finishSession() {
    const xp = Math.max(5, Math.round(sessionMinutes * 1.4));
    completeActivity(sessionType.category, sessionMinutes, xp, sessionType.category === "Coding" ? "logic" : sessionType.category === "Lang" ? "creativity" : "focus");
    setPanel(null);
    setToast("Session saved · +" + xp + " XP");
  }

  function finishLanguageLesson() {
    completeActivity("Lang", 5, langChoice === LANG_QUESTIONS[langQuestion].answer ? 15 : 8, "creativity");
    setLangChecked(true);
  }
  function nextLanguageQuestion() {
    setLangQuestion(prev => (prev + 1) % LANG_QUESTIONS.length);
    setLangChoice("");
    setLangChecked(false);
  }

  function runCode() {
    setCodeError("");
    setCodeOutput("");
    if (codeTrack !== "JavaScript") {
      setCodeError(codeTrack + " execution needs a configured secure backend runner. The editor is available, but this build will not fake a successful run.");
      return;
    }
    setCodeRunning(true);
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";
    const script = code.replace(/<\/script/gi, "<\\/script");
    iframe.srcdoc = "<!doctype html><meta charset='utf-8'><script>const out=[];const original=console.log;console.log=(...args)=>out.push(args.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));window.onerror=(m)=>{parent.postMessage({kind:'vidyadost-error',text:String(m)},'*');};try{" + script + ";parent.postMessage({kind:'vidyadost-output',text:out.join('\\n')||'(No console output)'},'*');}catch(e){parent.postMessage({kind:'vidyadost-error',text:e.message},'*');}<\/script>";
    const onMessage = (event: MessageEvent) => {
      if (!event.data || !String(event.data.kind || "").startsWith("vidyadost-")) return;
      window.removeEventListener("message", onMessage);
      iframe.remove();
      setCodeRunning(false);
      if (event.data.kind === "vidyadost-output") {
        setCodeOutput(String(event.data.text));
        if (String(event.data.text).trim() === CODING_CHALLENGES[codeIndex].expected) {
          completeActivity("Coding", 8, 20, "logic");
          setToast("Challenge passed · +20 XP");
        }
      } else setCodeError(String(event.data.text));
    };
    window.addEventListener("message", onMessage);
    document.body.appendChild(iframe);
    iframe.onload = () => { /* The iframe executes its isolated snippet on load. */ };
    iframe.srcdoc = iframe.srcdoc;
    window.setTimeout(() => {
      window.removeEventListener("message", onMessage);
      if (iframe.isConnected) iframe.remove();
      setCodeRunning(false);
      setCodeError(current => current || "Execution timed out. Try a shorter snippet.");
    }, 2500);
  }

  function selectCourse(course: Course) {
    setSelectedCourse(course);
    setPanel("course");
  }
  function completeCourseLesson() {
    const current = progress.courses[selectedCourse.id] || 0;
    const next = clamp(current + 25);
    setProgress(prev => ({ ...prev, courses: { ...prev.courses, [selectedCourse.id]: next } }));
    completeActivity(selectedCourse.id === "hsk" ? "Lang" : selectedCourse.id === "python" ? "Coding" : "School", 12, 18, selectedCourse.id === "python" ? "logic" : "focus");
    setToast("Lesson progress saved · +18 XP");
  }
  function openPanel(name: Panel) { setPanel(name); }

  const navItems: { label: Tab; icon: typeof Home }[] = [
    { label: "Home", icon: Home }, { label: "Analysis", icon: BarChart3 },
    { label: "Courses", icon: BookOpen }, { label: "Profile", icon: UserRound }
  ];

  function renderHome() {
    return <>
      <div className="topbar"><div className="brand-lockup"><div className="brand-mark"><GraduationCap size={21}/></div><div><strong>VIDYADOST</strong><span>YOUR LEARNING COMPANION</span></div></div><div className="top-actions"><button className="icon-button" aria-label="Search" onClick={() => openPanel("search")}><Search size={19}/></button><button className="icon-button" aria-label="Notifications" onClick={() => setToast(progress.reminders ? "Study reminders are enabled." : "Study reminders are paused.")}><Bell size={19}/></button></div></div>
      <div className="home-hero">
        <div className="hero-glow"/>
        <AvatarBot/>
        <div className="active-pill"><span/>ACTIVE</div>
        <h1>Hi, {progress.studentName === "Student Name" ? "there" : progress.studentName.split(" ")[0]}!</h1>
        <p className="hero-subtitle">Your AI Dost is ready to learn with you.</p>
        <div className="hero-mini"><span><Flame size={14}/>{progress.streak} day streak</span><span><Zap size={14}/>{progress.xp} XP earned</span></div>
      </div>
      <Card className="chat-launch-card">
        <div className="chat-launch-icon"><Bot size={19}/></div>
        <div className="chat-launch-copy"><strong>Ask AI Dost</strong><span>Get a step-by-step explanation</span></div>
        <button className="round-arrow" onClick={() => openPanel("chat")} aria-label="Open AI Dost chat"><ChevronRight size={19}/></button>
        <div className="quick-chat" onClick={() => openPanel("chat")}><span>Ask anything about your studies...</span><Send size={17}/></div>
      </Card>
      <button className="primary-button begin-button" onClick={() => openPanel("session")}><Play size={17} fill="currentColor"/>Begin Session<ChevronRight size={18}/></button>
      <div className="stats-row">
        <Card className="stat-card"><div className="stat-icon cyan"><Timer size={17}/></div><strong>{todayMinutes}m</strong><span>Study today</span></Card>
        <Card className="stat-card"><div className="stat-icon purple"><BookOpen size={17}/></div><strong>{progress.completedActivities}</strong><span>Sessions done</span></Card>
        <Card className="stat-card"><div className="stat-icon orange"><Flame size={17}/></div><strong>{progress.streak} days</strong><span>Current streak</span></Card>
      </div>
      <Card className="goal-card">
        <div className="goal-top"><div><div className="eyebrow">DAILY LEARNING GOAL</div><strong>{todayMinutes} / {progress.dailyGoal} min</strong></div><div className="goal-ring" style={{ background: "conic-gradient(#21d8e9 " + todayPercent + "%, #1b3550 0)" }}><div>{todayPercent}%</div></div></div>
        <ProgressBar value={todayPercent}/><div className="goal-foot"><span>{todayPercent >= 100 ? "Daily goal complete. Great work!" : (progress.dailyGoal - todayMinutes) + " minutes left to reach your goal"}</span><Target size={15}/></div>
      </Card>
      <SectionHeading eyebrow="PICK UP WHERE YOU LEFT OFF" title="Continue learning" action="All courses" onAction={() => setTab("Courses")}/>
      <div className="continue-list">{COURSES.slice(0, 2).map(course => {
        const Icon = course.icon; const value = progress.courses[course.id] || 0;
        return <button className="continue-item" key={course.id} onClick={() => selectCourse(course)}><div className={"course-icon " + course.color}><Icon size={20}/></div><div className="continue-info"><strong>{course.title}</strong><span>{value}% completed</span><ProgressBar value={value} color={course.color}/></div><ChevronRight size={17}/></button>;
      })}</div>
      <SectionHeading eyebrow="YOUR DAILY SPARK" title="Quick study tools"/>
      <div className="tool-grid">
        <button className="tool-tile" onClick={() => openPanel("language")}><div className="tool-icon violet"><Languages size={21}/></div><b>Languages</b><span>5 min drills</span></button>
        <button className="tool-tile" onClick={() => openPanel("coding")}><div className="tool-icon blue"><Code2 size={21}/></div><b>Coding lab</b><span>Build a skill</span></button>
        <button className="tool-tile" onClick={() => openPanel("school")}><div className="tool-icon green"><GraduationCap size={21}/></div><b>School hub</b><span>Class 6–12</span></button>
        <button className="tool-tile" onClick={() => openPanel("history")}><div className="tool-icon orange"><Bookmark size={21}/></div><b>Study history</b><span>Review progress</span></button>
      </div>
    </>;
  }

  function renderAnalysis() {
    const displayBars = [
      { label: "Logic", value: progress.skills.logic, color: "blue-bar" },
      { label: "Creativity", value: progress.skills.creativity, color: "cyan-bar" },
      { label: "Focus", value: progress.skills.focus, color: "blue-bar" }
    ];
    return <>
      <div className="screen-title"><div><div className="eyebrow">YOUR LEARNING INSIGHTS</div><h1>Skill Analysis</h1><p>Understand your growth, one session at a time.</p></div><div className="title-icon"><Activity size={22}/></div></div>
      <div className="period-switch">{(["Week", "Month", "All time"] as const).map(p => <button className={period === p ? "selected" : ""} key={p} onClick={() => setPeriod(p)}>{p}</button>)}</div>
      <Card className="chart-card">
        <div className="card-title-row"><div><h3>Time Spent by Subject</h3><p>Math, Coding, Language</p></div><MoreHorizontal size={19}/></div>
        {chartTotal === 0 ? <EmptyState title="Your study chart starts here" detail="Complete a learning session to see how you spend your time."/> : <div className="donut-layout"><div className="donut-chart" style={{ background: donut }}><div className="donut-hole"><strong>{chartTotal}</strong><span>minutes</span></div></div><div className="legend-list">{[{label:"Math",value:categoryTotals.Math,color:"dot-cyan"},{label:"Coding",value:categoryTotals.Coding,color:"dot-blue"},{label:"Lang",value:categoryTotals.Lang,color:"dot-purple"}].map(item=><div className="legend-item" key={item.label}><i className={item.color}/><span>{item.label}</span><strong>{item.value}m</strong></div>)}</div></div>}
      </Card>
      <Card className="chart-card">
        <div className="card-title-row"><div><h3>Skill Proficiency Level</h3><p>Your skills grow as you practice</p></div><span className="scale-label">0–50</span></div>
        {progress.completedActivities === 0 ? <EmptyState title="No skill scores yet" detail="Finish a lesson, quiz, or coding task to build your skill profile."/> : <div className="bar-chart"><div className="y-axis"><span>50</span><span>40</span><span>30</span><span>20</span><span>10</span><span>0</span></div><div className="bar-area"><div className="grid-lines"><i/><i/><i/><i/><i/><i/></div><div className="bars">{displayBars.map(bar=><div className="bar-column" key={bar.label}><div className="bar-value" style={{ height: (bar.value / 50 * 100) + "%" }}><span className={bar.color}/><b>{bar.value}</b></div><label>{bar.label}</label></div>)}</div></div></div>}
      </Card>
      <div className="analysis-summary"><Card><span className="summary-label">TOTAL STUDY TIME</span><strong>{Math.floor(progress.totalMinutes / 60)}h {progress.totalMinutes % 60}m</strong><span className="summary-foot"><Timer size={13}/> Across all sessions</span></Card><Card><span className="summary-label">COURSE PROGRESS</span><strong>{totalCourseProgress}%</strong><span className="summary-foot"><BookOpen size={13}/> Average completion</span></Card></div>
      <Card className="insight-card"><div className="insight-heading"><Sparkles size={17}/><strong>Learning insight</strong></div>{progress.completedActivities === 0 ? <p>Complete your first activity and VidyaDost will start highlighting your strengths and practice opportunities here.</p> : <p>Your current strongest skill is <b>{Object.entries(progress.skills).sort((a,b)=>b[1]-a[1])[0][0]}</b>. Keep a steady routine and use short revision sessions to strengthen your learning consistency.</p>}</Card>
      <button className="secondary-button full-button" onClick={() => openPanel("history")}><Activity size={16}/>View learning history</button>
    </>;
  }

  function renderCourses() {
    const featured = COURSES;
    return <>
      <div className="screen-title"><div><div className="eyebrow">YOUR LEARNING LIBRARY</div><h1>My Courses</h1><p>Small steps. Strong skills. Real progress.</p></div><button className="title-icon clickable" onClick={() => openPanel("search")}><Search size={21}/></button></div>
      <div className="course-section-head"><h3>Featured courses</h3><span>{featured.length} courses</span></div>
      <div className="course-list">{featured.map(course => {
        const Icon=course.icon; const value=progress.courses[course.id] || 0;
        return <button className="course-card" key={course.id} onClick={() => selectCourse(course)}>
          <div className={"course-icon large " + course.color}><Icon size={23}/></div>
          <div className="course-body"><div className="course-name-row"><strong>{course.title}</strong><span>{value}%</span></div><ProgressBar value={value} color={course.color}/><p>{course.description}</p><span className="course-meta"><BookOpen size={12}/>{course.lessons.length} lessons <span>·</span>{value >= 100 ? "Completed" : "Continue learning"}</span></div><ChevronRight size={18}/>
        </button>;
      })}</div>
      <SectionHeading eyebrow="EXPLORE MORE" title="Learning engines"/>
      <button className="engine-card language-engine" onClick={() => openPanel("language")}><div className="engine-art"><Globe2 size={28}/><span>あ</span></div><div className="engine-copy"><span className="engine-tag">7 LANGUAGES</span><strong>Language Studio</strong><p>Vocabulary, listening, grammar and bite-sized drills.</p><div className="engine-pills"><i>Chinese</i><i>Japanese</i><i>Spanish</i><i>+4</i></div></div><ChevronRight size={19}/></button>
      <button className="engine-card coding-engine" onClick={() => openPanel("coding")}><div className="engine-art"><Code2 size={28}/><span>{ }</span></div><div className="engine-copy"><span className="engine-tag">HANDS-ON PRACTICE</span><strong>Coding Lab</strong><p>Learn programming through challenges, editor and test cases.</p><div className="engine-pills"><i>JavaScript</i><i>Python</i><i>Java</i></div></div><ChevronRight size={19}/></button>
      <button className="engine-card school-engine" onClick={() => openPanel("school")}><div className="engine-art"><GraduationCap size={30}/><span>12</span></div><div className="engine-copy"><span className="engine-tag">INDIAN SCHOOL BOARDS</span><strong>School Learning Hub</strong><p>Board, class, subject and chapter-wise study space.</p><div className="engine-pills"><i>CBSE</i><i>ICSE</i><i>HBSE</i><i>+ more</i></div></div><ChevronRight size={19}/></button>
      <div className="content-note"><ShieldCheck size={15}/> Featured lessons are starter content. Official board textbook coverage can be connected as a verified content library.</div>
    </>;
  }

  function renderProfile() {
    const unlocked = [
      { icon: Flame, name: "First streak", detail: "Study on 2 consecutive days", earned: progress.longestStreak >= 2 },
      { icon: BookOpen, name: "Curious learner", detail: "Complete 5 learning activities", earned: progress.completedActivities >= 5 },
      { icon: Code2, name: "Code explorer", detail: "Complete a coding challenge", earned: progress.sessions.some(s => s.category === "Coding") },
      { icon: Trophy, name: "XP collector", detail: "Earn 100 XP", earned: progress.xp >= 100 }
    ];
    return <>
      <div className="profile-top-action"><div className="eyebrow">YOUR PERSONAL SPACE</div><button className="icon-button" onClick={() => openPanel("settings")}><Settings size={19}/></button></div>
      <Card className="profile-identity"><div className="profile-avatar"><div className="avatar-face">👨🏻‍🎓</div><span/></div><h1>{progress.studentName}</h1><p>Joined: {new Date().toLocaleDateString(undefined,{month:"short",year:"numeric"})}</p><button className="edit-profile" onClick={() => setShowProfileEdit(true)}><Pencil size={13}/> Edit profile</button><div className="profile-stats"><div><strong>{progress.xp}</strong><span>Total XP</span></div><div><strong>{progress.streak}</strong><span>Day streak</span></div><div><strong>{progress.completedActivities}</strong><span>Activities</span></div></div></Card>
      <SectionHeading eyebrow="ACCOUNT & PREFERENCES" title="Your settings"/>
      <div className="profile-menu">
        <button onClick={() => openPanel("settings")}><span className="menu-icon"><Settings size={19}/></span><span><b>Settings</b><small>Theme, reminders, privacy and storage</small></span><ChevronRight size={18}/></button>
        <button onClick={() => openPanel("achievements")}><span className="menu-icon"><Trophy size={19}/></span><span><b>Achievements</b><small>Badges, streaks and milestones</small></span><ChevronRight size={18}/></button>
        <button onClick={() => openPanel("settings")}><span className="menu-icon"><Languages size={19}/></span><span><b>Language Preference</b><small>{progress.language} explanations and interface</small></span><ChevronRight size={18}/></button>
        <button onClick={() => openPanel("downloads")}><span className="menu-icon"><Download size={19}/></span><span><b>Offline learning</b><small>Cached app shell and saved progress</small></span><ChevronRight size={18}/></button>
        <button onClick={() => openPanel("help")}><span className="menu-icon"><CircleHelp size={19}/></span><span><b>Help & support</b><small>App information and learning guide</small></span><ChevronRight size={18}/></button>
      </div>
      <Card className="achievement-preview"><div className="card-title-row"><div><div className="eyebrow">KEEP GOING</div><h3>Achievement shelf</h3></div><button className="text-button" onClick={() => openPanel("achievements")}>See all <ChevronRight size={14}/></button></div><div className="badge-row">{unlocked.map(item=>{const Icon=item.icon;return <div className={"mini-badge " + (item.earned?"earned":"locked")} key={item.name}><div><Icon size={18}/></div><span>{item.name}</span></div>;})}</div></Card>
      <button className="secondary-button full-button" onClick={() => { localStorage.removeItem("vidyadost-progress-v1"); setProgress(DEFAULT_PROGRESS); setToast("Local learning data cleared."); }}><LogOut size={15}/>Reset local demo data</button>
      <p className="privacy-foot"><LockKeyhole size={12}/> Your learning progress is stored locally in this browser on this device.</p>
    </>;
  }

  function renderPanel() {
    if (!panel) return null;
    return <div className="panel-backdrop" onClick={() => setPanel(null)}>
      <section className="detail-panel" onClick={e => e.stopPropagation()}>
        <div className="panel-handle"/>
        <div className="panel-header"><button className="back-button" onClick={() => setPanel(null)}><ChevronLeft size={20}/></button><span>{panel === "session" ? "Begin a session" : panel === "course" ? selectedCourse.title : panel === "chat" ? "AI Dost" : panel === "language" ? "Language Studio" : panel === "coding" ? "Coding Lab" : panel === "school" ? "School Learning Hub" : panel === "settings" ? "Settings" : panel === "achievements" ? "Achievements" : panel === "history" ? "Learning history" : panel === "downloads" ? "Offline learning" : panel === "help" ? "Help & support" : "Search"}</span><button className="icon-button compact" onClick={() => setPanel(null)}><X size={18}/></button></div>
        <div className="panel-content">{renderPanelContent()}</div>
      </section>
    </div>;
  }

  function renderPanelContent() {
    switch(panel) {
      case "session": return <>
        <div className="panel-intro"><div className="eyebrow">CHOOSE YOUR NEXT STEP</div><h2>What would you like to work on?</h2><p>Pick a session. Your progress will be saved when you finish.</p></div>
        <div className="session-options">{SESSION_OPTIONS.map(option=>{const Icon=option.icon;return <button key={option.title} className={"session-option " + (sessionType.title===option.title?"chosen":"")} onClick={()=>{setSessionType(option);setSessionMinutes(option.minutes);}}><span className="session-option-icon"><Icon size={20}/></span><span><b>{option.title}</b><small>{option.description}</small><em><Timer size={12}/>{option.minutes} min suggested</em></span>{sessionType.title===option.title?<CheckCircle2 size={18}/>:<span className="radio-dot"/>}</button>;})}</div>
        <label className="field-label">Study topic</label><input className="field-input" value={sessionTopic} onChange={e=>setSessionTopic(e.target.value)} placeholder="Enter a topic"/>
        <label className="field-label">Session duration · {sessionMinutes} minutes</label><input className="range-input" type="range" min="5" max="45" step="5" value={sessionMinutes} onChange={e=>setSessionMinutes(Number(e.target.value))}/>
        <button className="primary-button full-button" onClick={finishSession}><Play size={16} fill="currentColor"/>Complete demo session · earn XP</button>
        <p className="panel-disclaimer">This session records a completed guided practice activity. It does not claim a live AI tutor or verified exam assessment.</p>
      </>;
      case "course": {
        const Icon=selectedCourse.icon; const value=progress.courses[selectedCourse.id]||0;
        return <><div className={"course-detail-hero " + selectedCourse.color}><Icon size={36}/><span>FEATURED COURSE</span></div><h2>{selectedCourse.title}</h2><p className="panel-description">{selectedCourse.description}</p><div className="detail-progress"><div><b>{value}% complete</b><span>{Math.round(value/100*selectedCourse.lessons.length)} of {selectedCourse.lessons.length} lessons</span></div><ProgressBar value={value} color={selectedCourse.color}/></div><h3 className="subheading">Course lessons</h3><div className="lesson-list">{selectedCourse.lessons.map((lesson,index)=><div className="lesson-row" key={lesson}><span className={"lesson-number " + (index < value/25 ? "done":"")}>{index < value/25?<Check size={14}/>:String(index+1).padStart(2,"0")}</span><span><b>{lesson}</b><small>{index < value/25 ? "Completed" : "Study lesson · 8–12 min"}</small></span><ChevronRight size={16}/></div>)}</div><button className="primary-button full-button" onClick={completeCourseLesson}>{value>=100?"Review a lesson":"Complete next lesson"}<ChevronRight size={17}/></button></>;
      }
      case "chat": return <><div className="chat-status"><span className="small-bot"><Bot size={16}/></span><span><b>AI Dost · Local study guide</b><small>Built-in learning guidance · Cloud AI not connected</small></span><span className="online-dot"/></div><div className="chat-thread">{chat.map((message,index)=><div className={"chat-message " + message.role} key={index}><div className="message-avatar">{message.role==="assistant"?<Bot size={15}/>:<UserRound size={15}/>}</div><div className="message-bubble">{message.text}<time>{message.time}</time></div></div>)}{typing&&<div className="typing-row"><span/><span/><span/></div>}<div ref={messageEndRef}/></div><div className="suggestion-row">{["Explain fractions","Teach me Chinese","Help with Python"].map(text=><button key={text} onClick={()=>sendMessage(text)}>{text}</button>)}</div><div className="chat-composer"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")sendMessage();}} placeholder="Ask anything about your studies..."/><button onClick={()=>sendMessage()} disabled={!chatInput.trim()||typing}><Send size={17}/></button></div><p className="panel-disclaimer">For real AI-generated answers, connect a secure backend AI provider. No API key is stored in this frontend.</p></>;
      case "language": {
        const question=LANG_QUESTIONS[langQuestion];
        return <><div className="language-progress"><div><span>CHINESE · HSK 1</span><b>Lesson {langQuestion+1} of {LANG_QUESTIONS.length}</b></div><div className="hearts"><Heart size={15} fill="currentColor"/>{progress.hearts}</div></div><ProgressBar value={(langQuestion+1)/LANG_QUESTIONS.length*100}/><div className="language-question"><div className="language-glyph">中</div><span className="eyebrow">QUICK PRACTICE</span><h2>{question.prompt}</h2><p>Choose the correct meaning.</p></div><div className="answer-options">{question.options.map(option=><button key={option} disabled={langChecked} className={(langChoice===option?"picked ":"")+(langChecked&&option===question.answer?"correct ":"")+(langChecked&&langChoice===option&&option!==question.answer?"wrong":"")} onClick={()=>setLangChoice(option)}><span>{option}</span>{langChecked&&option===question.answer?<CheckCircle2 size={17}/>:langChoice===option?<CheckCircle2 size={17}/>:<span className="radio-dot"/>}</button>)}</div>{langChecked&&<div className={"answer-feedback "+(langChoice===question.answer?"good":"needs-work")}><b>{langChoice===question.answer?"Correct! Well done.":"Not quite — keep learning."}</b><p>{question.note}</p></div>}{!langChecked?<button className="primary-button full-button" disabled={!langChoice} onClick={finishLanguageLesson}>Check answer<ChevronRight size={17}/></button>:<button className="primary-button full-button" onClick={nextLanguageQuestion}>Next question<ChevronRight size={17}/></button>}<div className="language-catalog"><h3>Explore languages</h3><div className="language-list">{LANGUAGE_ITEMS.map(item=><button key={item.name} onClick={()=>{setToast(item.name+" pathway selected. Chinese HSK1 drill is currently available.");}}><span className={"language-mark "+item.color}>{item.mark}</span><span><b>{item.name}</b><small>{item.sub}</small></span><ChevronRight size={16}/></button>)}</div></div></>;
      }
      case "coding": {
        const challenge=CODING_CHALLENGES[codeIndex];
        return <><div className="coding-top"><div><span className="eyebrow">INTERACTIVE CHALLENGE</span><h2>{challenge.title}</h2></div><span className="difficulty">{challenge.level}</span></div><p className="panel-description">{challenge.prompt}</p><div className="track-picker">{["JavaScript","Python","Java","HTML/CSS"].map(track=><button className={codeTrack===track?"selected":""} key={track} onClick={()=>{setCodeTrack(track);setCodeOutput("");setCodeError("");}}>{track}</button>)}</div><div className="editor-window"><div className="editor-bar"><span><i/> main.{codeTrack==="JavaScript"?"js":codeTrack==="Python"?"py":codeTrack==="Java"?"java":"html"}</span><button onClick={()=>{setCode(challenge.starter);setCodeOutput("");setCodeError("");}}><RefreshCw size={13}/> Reset</button></div><div className="editor-area"><div className="line-numbers">{code.split("\\n").map((_,i)=><span key={i}>{i+1}</span>)}</div><textarea spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} aria-label="Code editor"/></div><div className="editor-actions"><button className="editor-copy" onClick={()=>navigator.clipboard?.writeText(code).then(()=>setToast("Code copied")).catch(()=>setToast("Clipboard permission unavailable"))}>Copy code</button><button className="run-button" disabled={codeRunning} onClick={runCode}><Play size={14} fill="currentColor"/>{codeRunning?"Running...":"Run Code"}</button></div></div><div className="output-window"><div className="output-title"><Terminal size={14}/>OUTPUT CONSOLE</div>{codeRunning?<p>Running your code in an isolated browser frame...</p>:codeError?<p className="error-text">{codeError}</p>:codeOutput?<pre>{codeOutput}</pre>:<p className="muted-output">Run your code to see output here.</p>}</div><div className="testcase-card"><div><b>Expected output</b><code>{challenge.expected}</code></div><span className="xp-reward"><Zap size={13}/>20 XP</span></div><div className="challenge-actions"><button className="secondary-button" onClick={()=>{const next=(codeIndex+1)%CODING_CHALLENGES.length;setCodeIndex(next);setCode(CODING_CHALLENGES[next].starter);setCodeOutput("");setCodeError("");}}>Next challenge<ChevronRight size={15}/></button><button className="text-button" onClick={()=>openPanel("history")}>Progress history</button></div><p className="panel-disclaimer">JavaScript runs in a sandboxed iframe. Python and Java need a secure backend runner, which is not configured in this build.</p></>;
      }
      case "school": return <><div className="school-hero"><div className="school-emblem"><GraduationCap size={30}/></div><div><span className="eyebrow">INDIAN SCHOOL BOARDS</span><h2>Study by your syllabus</h2><p>Choose your board, class, and subject.</p></div></div><label className="field-label">Education board</label><div className="select-wrap"><select value={board} onChange={e=>setBoard(e.target.value)}>{BOARDS.map(value=><option key={value}>{value}</option>)}</select><ChevronDown size={17}/></div><label className="field-label">Class</label><div className="class-grid">{Array.from({length:7},(_,i)=>"Class "+(i+6)).map(value=><button key={value} className={schoolClass===value?"selected":""} onClick={()=>setSchoolClass(value)}>{value.replace("Class ","")}</button>)}</div><label className="field-label">Subject</label><div className="select-wrap"><select value={subject} onChange={e=>setSubject(e.target.value)}>{SUBJECTS.map(value=><option key={value}>{value}</option>)}</select><ChevronDown size={17}/></div><Card className="chapter-preview"><div className="eyebrow">{board.toUpperCase()} · {schoolClass.toUpperCase()}</div><h3>{subject}</h3><p>Starter study topics — use these to organize notes and practice while verified board-wise textbook content is connected.</p><div className="chapter-link"><span className="chapter-symbol"><BookOpen size={17}/></span><span><b>{subject==="Mathematics"?"Fractions and ratios":subject==="Science"?"Materials and their properties":subject+" — foundations"}</b><small>Notes · Examples · Practice set</small></span><ChevronRight size={16}/></div><div className="chapter-link"><span className="chapter-symbol"><FileText size={17}/></span><span><b>Key concepts and definitions</b><small>Revision notes · 10 min</small></span><ChevronRight size={16}/></div><button className="primary-button full-button" onClick={()=>{completeActivity("School",12,15,"focus");setToast("Study activity saved · +15 XP");}}>Start study activity<Play size={15} fill="currentColor"/></button></Card><p className="panel-disclaimer">Board and class selectors are functional. This build contains starter learning outlines, not a complete official NCERT/CBSE/State Board textbook library.</p></>;
      case "settings": return <><div className="settings-group"><h3>Appearance</h3><div className="settings-row"><span className="setting-symbol"><Moon size={17}/></span><span><b>Dark theme</b><small>Reference-inspired navy interface</small></span><button className={"toggle "+(progress.theme==="dark"?"on":"")} onClick={()=>setProgress(p=>({...p,theme:p.theme==="dark"?"light":"dark"}))}><i/></button></div></div><div className="settings-group"><h3>Language preference</h3><div className="segmented"><button className={progress.language==="English"?"active":""} onClick={()=>setProgress(p=>({...p,language:"English"}))}>English</button><button className={progress.language==="Hindi"?"active":""} onClick={()=>setProgress(p=>({...p,language:"Hindi"}))}>हिन्दी</button></div><p className="settings-help">This changes built-in AI Dost explanations and the learning preference. Full translation of every course page is not included yet.</p></div><div className="settings-group"><h3>Learning reminders</h3><div className="settings-row"><span className="setting-symbol"><Bell size={17}/></span><span><b>Study reminders</b><small>Reminder preference saved on this device</small></span><button className={"toggle "+(notificationsEnabled?"on":"")} onClick={()=>{setNotificationsEnabled(v=>!v);setProgress(p=>({...p,reminders:!p.reminders}));}}><i/></button></div><label className="field-label">Daily study goal (minutes)</label><div className="goal-edit"><input type="number" min="5" max="240" value={goalInput} onChange={e=>setGoalInput(e.target.value)}/><button onClick={()=>{const n=clamp(Number(goalInput)||30,5,240);setProgress(p=>({...p,dailyGoal:n}));setGoalInput(String(n));setToast("Daily goal updated.");}}>Save goal</button></div><button className="secondary-button full-button" onClick={async()=>{if(!("Notification" in window)){setToast("Browser notifications are not supported.");return;}const permission=await Notification.requestPermission();setToast(permission==="granted"?"Browser notifications enabled.":"Notification permission not granted.");}}><Bell size={15}/>Enable browser notifications</button></div><div className="settings-group"><h3>Privacy & data</h3><div className="settings-row"><span className="setting-symbol"><ShieldCheck size={17}/></span><span><b>Local data storage</b><small>Progress is stored in this browser</small></span><CheckCircle2 size={17} className="green-check"/></div><button className="secondary-button full-button" onClick={()=>{localStorage.removeItem("vidyadost-progress-v1");setProgress(DEFAULT_PROGRESS);setToast("Local progress was reset.");}}>Clear local learning data</button></div></>;
      case "achievements": {
        const achievements=[
          {icon:Flame,title:"First streak",description:"Study on 2 consecutive days",unlocked:progress.longestStreak>=2},
          {icon:BookOpen,title:"Curious learner",description:"Complete 5 learning activities",unlocked:progress.completedActivities>=5},
          {icon:Code2,title:"Code explorer",description:"Complete a coding challenge",unlocked:progress.sessions.some(s=>s.category==="Coding")},
          {icon:Globe2,title:"Language explorer",description:"Complete a language drill",unlocked:progress.sessions.some(s=>s.category==="Lang")},
          {icon:Star,title:"XP collector",description:"Earn 100 XP",unlocked:progress.xp>=100},
          {icon:Target,title:"Goal getter",description:"Complete a daily study goal",unlocked:todayPercent>=100}
        ];
        return <><div className="achievement-total"><Trophy size={25}/><strong>{achievements.filter(a=>a.unlocked).length}/{achievements.length}</strong><span>Achievements unlocked</span></div><div className="achievement-list">{achievements.map(item=>{const Icon=item.icon;return <div className={"achievement-row "+(item.unlocked?"unlocked":"")} key={item.title}><span className="achievement-icon"><Icon size={20}/></span><span><b>{item.title}</b><small>{item.description}</small></span>{item.unlocked?<CheckCircle2 size={18}/>:<LockKeyhole size={17}/>}</div>;})}</div></>;
      }
      case "history": return <><div className="history-summary"><div><strong>{progress.totalMinutes}m</strong><span>Total minutes</span></div><div><strong>{progress.completedActivities}</strong><span>Activities</span></div><div><strong>{progress.xp}</strong><span>Total XP</span></div></div>{progress.sessions.length===0?<EmptyState title="No learning history yet" detail="Complete a session, lesson or challenge to see it here."/>:<div className="history-list">{progress.sessions.map(s=><div className="history-row" key={s.id}><span className={"history-dot "+s.category.toLowerCase()}/><span><b>{s.category} learning session</b><small>{new Date(s.date).toLocaleDateString()} · {s.minutes} minutes</small></span><strong>+{s.xp} XP</strong></div>)}</div>}</>;
      case "downloads": return <><div className="download-hero"><Download size={28}/><h2>Learn with or without a connection</h2><p>The application shell and your locally saved progress are available on this device. Lesson packs can be added when a verified content source is connected.</p></div><div className="settings-row"><span className="setting-symbol"><CheckCircle2 size={17}/></span><span><b>App shell</b><small>Service-worker cache enabled in production</small></span><span className="status-text">Ready</span></div><div className="settings-row"><span className="setting-symbol"><Bookmark size={17}/></span><span><b>Learning progress</b><small>Stored locally in browser storage</small></span><span className="status-text">Saved</span></div><div className="settings-row"><span className="setting-symbol"><Bot size={17}/></span><span><b>Offline AI model</b><small>No model weights are bundled in this build</small></span><span className="status-text muted">Not set</span></div><button className="secondary-button full-button" onClick={()=>setToast("Your browser will cache visited application assets when online.")}><RefreshCw size={15}/>Check offline readiness</button></>;
      case "help": return <><div className="help-card"><div className="brand-mark"><GraduationCap size={22}/></div><h2>VidyaDost</h2><p>Version 1.0 · Learning app starter build</p></div><div className="help-item"><b>What works in this build?</b><p>Four main tabs, local progress storage, session tracking, a built-in study guide, Chinese starter drills, a JavaScript sandbox challenge, and school board/class selectors.</p></div><div className="help-item"><b>What needs a backend?</b><p>Cloud AI, student authentication and recovery, cloud sync, secure Python/Java execution, and verified textbook content need production services and credentials.</p></div><div className="help-item"><b>How is my progress saved?</b><p>In this browser using localStorage. Clearing browser storage removes this local demo progress.</p></div></>;
      case "search": {
        const results=[...COURSES.map(c=>({name:c.title,type:"Course",action:()=>selectCourse(c)})),...LANGUAGE_ITEMS.map(l=>({name:l.name+" language path",type:"Language",action:()=>setPanel("language")})),{name:"School board syllabus hub",type:"School",action:()=>setPanel("school")},{name:"Coding Lab",type:"Coding",action:()=>setPanel("coding")}].filter(r=>r.name.toLowerCase().includes(searchQuery.toLowerCase()));
        return <><div className="search-field"><Search size={17}/><input autoFocus value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search courses, languages, subjects..."/><button onClick={()=>setSearchQuery("")}><X size={15}/></button></div><div className="search-results">{results.map((r,i)=><button key={i} onClick={r.action}><span><b>{r.name}</b><small>{r.type}</small></span><ChevronRight size={16}/></button>)}{results.length===0&&<EmptyState title="No matches" detail="Try a different course, language or learning tool."/>}</div></>;
      }
      default: return null;
    }
  }

  return <div className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <main className="app-frame">
      <div className="phone-status"><span>9:41</span><span className="status-right"><i/>●●● <b> Wi-Fi</b> ▰</span></div>
      <div className="main-scroll" key={tab}>
        {tab==="Home"&&renderHome()}
        {tab==="Analysis"&&renderAnalysis()}
        {tab==="Courses"&&renderCourses()}
        {tab==="Profile"&&renderProfile()}
      </div>
      <nav className="bottom-nav" aria-label="Main navigation">{navItems.map(item=>{const Icon=item.icon;return <button key={item.label} className={tab===item.label?"active":""} onClick={()=>{setTab(item.label);setPanel(null);}}><Icon size={19} strokeWidth={tab===item.label?2.3:1.8}/><span>{item.label}</span></button>;})}</nav>
      <div className="home-indicator"/>
    </main>
    {renderPanel()}
    {showProfileEdit&&<div className="modal-backdrop" onClick={()=>setShowProfileEdit(false)}><div className="small-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><h2>Edit profile</h2><button onClick={()=>setShowProfileEdit(false)}><X size={18}/></button></div><label className="field-label">Student name</label><input className="field-input" value={profileName} onChange={e=>setProfileName(e.target.value)} maxLength={35}/><button className="primary-button full-button" onClick={()=>{setProgress(p=>({...p,studentName:profileName.trim()||"Student Name"}));setShowProfileEdit(false);setToast("Profile updated.");}}>Save profile</button></div></div>}
    {toast&&<div className="toast-message"><CheckCircle2 size={16}/>{toast}</div>}
  </div>;
}