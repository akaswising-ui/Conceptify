import { useMemo, useState } from 'react';
import { ArrowRight, Bot, Clock3, Flame, Heart, History, MessageCircle, Play, Send, Sparkles, Zap, Bell, Target, Mic } from 'lucide-react';
import { getLocalDateKey } from '../lib/storage.js';

const suggestions = ['Explain this chapter', 'Solve my mathematics question', 'Teach me Chinese', 'Help me learn coding', 'Prepare a practice test'];

export default function HomeDost({ learning, t, onSend, onBeginSession, onOpenCourses, onOpenNotifications }) {
  const [prompt, setPrompt] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const today = getLocalDateKey();
  const todayMinutes = (learning.activityLog || []).filter((item) => item.localDate === today).reduce((sum, item) => sum + (Number(item.minutes) || 0), 0);
  const goal = learning.dailyGoalMinutes || 10;
  const goalPercent = Math.min(100, Math.round(todayMinutes / goal * 100));
  const recent = (learning.activityLog || []).slice(-3).reverse();
  const latestMessages = learning.chat.slice(-4);
  const speechSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const submit = (event) => { event.preventDefault(); if (!prompt.trim()) return; onSend(prompt); setPrompt(''); };
  const startVoice = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = learning.language === 'Hindi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => { const spoken = event.results?.[0]?.[0]?.transcript; if (spoken) { setPrompt(spoken); } };
    recognition.start();
  };

  return (
    <div className="home-page page-stack">
      <section className="hero-card">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <button type="button" className="history-button" aria-label="Open chat history" onClick={() => setShowHistory((value) => !value)}><History size={17} /></button>
        <div className="bot-stage"><div className="bot-aura"><div className="bot-face"><Bot size={54} strokeWidth={1.45} /><span className="bot-eye left" /><span className="bot-eye right" /></div></div><div className="active-badge"><span /> ACTIVE · LOCAL CONCEPTIFY TUTOR</div></div>
        <div className="hero-copy"><div className="eyebrow hero-kicker"><Sparkles size={12} /> YOUR PERSONAL STUDY COMPANION</div><h2>Hi, {learning.studentName || 'learner'}.</h2><p>Hi, your Conceptify tutor is ready!</p><span className="hero-subtitle">Ask a question, practise a skill, or pick up where you left off.</span></div>
        <button type="button" className="primary-button begin-button" onClick={onBeginSession}><span className="primary-button-icon"><Play size={16} fill="currentColor" /></span><span>Begin Session</span><ArrowRight size={17} /></button>
        {showHistory && <div className="history-popover"><div className="popover-heading"><strong>Recent conversation</strong><button type="button" onClick={() => setShowHistory(false)} aria-label="Close history">×</button></div>{latestMessages.length ? latestMessages.map((item) => <div className={'history-line ' + item.role} key={item.id}><span>{item.role === 'user' ? 'YOU' : 'DOST'} · {item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Saved'}</span><p>{item.text}</p></div>) : <p className="muted small">Your questions and study tips will appear here.</p>}</div>}
      </section>

      <section className="quick-stats">
        <div className="quick-stat"><span className="stat-icon xp"><Zap size={16} /></span><div><strong>{learning.xp}</strong><small>{t('xp')}</small></div></div>
        <div className="quick-stat"><span className="stat-icon streak"><Flame size={16} /></span><div><strong>{learning.streak}</strong><small>{t('streak')}</small></div></div>
        <div className="quick-stat"><span className="stat-icon hearts"><Heart size={16} /></span><div><strong>{learning.hearts}/5</strong><small>{t('hearts')}</small></div></div>
      </section>

      {learning.lastSessionPlan && <section className="panel last-session-card"><span className="eyebrow">LAST PLANNED SESSION</span><strong>{learning.lastSessionPlan.title}</strong><p>{learning.lastSessionPlan.topic} · {learning.lastSessionPlan.difficulty} · planned {learning.lastSessionPlan.plannedMinutes} min</p></section>}

      <section className="panel daily-progress-panel">
        <div className="section-heading"><div><span className="eyebrow">TODAY'S LEARNING GOAL</span><h3>{todayMinutes} / {goal} minutes</h3></div><span className="goal-ring"><Target size={17} /></span></div>
        <div className="goal-progress-track"><span style={{ width: goalPercent + '%' }} /></div>
        <div className="goal-progress-foot"><span>{goalPercent >= 100 ? 'Daily goal reached. Consistency logged.' : Math.max(0, goal - todayMinutes) + ' minutes remaining'}</span><button type="button" onClick={onBeginSession}>Start a session <ArrowRight size={13} /></button></div>
      </section>

      <section className="panel chat-panel">
        <div className="section-heading"><div><span className="eyebrow">ASK · EXPLORE · UNDERSTAND</span><h3>Talk to Conceptify</h3></div><span className="online-chip"><span /> LOCAL TUTOR</span></div>
        <div className="chat-preview">{latestMessages.length === 0 ? <div className="chat-bubble assistant"><span className="bubble-avatar"><Bot size={15} /></span><p>Namaste! I can help you break a topic into small, clear steps. What are you learning today?</p></div> : latestMessages.map((item) => <div className={'chat-bubble ' + item.role} key={item.id}>{item.role === 'assistant' && <span className="bubble-avatar"><Bot size={15} /></span>}<p>{item.text}</p><time>{item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</time></div>)}</div>
        <form className="chat-input-row" onSubmit={submit}><input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask anything..." aria-label="Ask AI Dost a question" maxLength={500} /><button type="submit" aria-label="Send message" disabled={!prompt.trim()}><Send size={17} /></button>{speechSupported && <button type="button" aria-label="Use voice input" onClick={startVoice}><Mic size={16} /></button>}</form>
        <div className="suggestion-row">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => onSend(suggestion)}>{suggestion}</button>)}</div>
        <p className="micro-note"><Clock3 size={11} /> Local tutor mode is active. No remote AI service is connected.</p>
      </section>

      <section className="panel home-shortcuts">
        <div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h3>Continue learning</h3></div><button type="button" className="icon-button" onClick={onOpenNotifications} aria-label="Open learning reminders"><Bell size={16} /></button></div>
        {recent.length ? recent.map((item) => <button type="button" className="recent-activity-row" key={item.id} onClick={onOpenCourses}><span className="recent-activity-icon"><BookOpenIcon /></span><span><strong>{item.title}</strong><small>{item.subject} · {item.minutes} min · +{item.points} XP</small></span><ArrowRight size={15} /></button>) : <div className="empty-home-state"><Sparkles size={17} /><span>Finish your first lesson and it will appear here.</span><button type="button" onClick={onOpenCourses}>Explore courses</button></div>}
      </section>

      <section className="focus-card"><div className="focus-icon"><Sparkles size={19} /></div><div className="focus-copy"><span className="eyebrow">DAILY CHALLENGE</span><h3>{todayMinutes ? 'Build on today’s momentum.' : 'One focused lesson is enough to begin.'}</h3><p>Try one language drill, coding task or school revision set. Only completed activities count toward your progress.</p><button type="button" className="text-button" onClick={onOpenCourses}>Explore learning paths <ArrowRight size={14} /></button></div></section>
    </div>
  );
}

function BookOpenIcon() {
  return <MessageCircle size={16} />;
}
