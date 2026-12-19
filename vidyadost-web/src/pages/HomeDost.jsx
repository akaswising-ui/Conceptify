import { useState } from 'react';
import { ArrowRight, Bot, Clock3, Flame, Heart, History, MessageCircle, Play, Send, Sparkles, Zap } from 'lucide-react';

const suggestions = ['Explain a maths question', 'Teach me a Chinese word', 'Help me with Python'];

export default function HomeDost({ learning, t, onSend, onBeginSession, onOpenCourses }) {
  const [prompt, setPrompt] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    onSend(prompt);
    setPrompt('');
  };

  const latestMessages = learning.chat.slice(-4);

  return (
    <div className="home-page page-stack">
      <section className="hero-card">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <button
          type="button"
          className="history-button"
          aria-label="Open chat history"
          onClick={() => setShowHistory((value) => !value)}
        >
          <History size={17} />
        </button>
        <div className="bot-stage">
          <div className="bot-aura">
            <div className="bot-face">
              <Bot size={54} strokeWidth={1.45} />
              <span className="bot-eye left" />
              <span className="bot-eye right" />
            </div>
          </div>
          <div className="active-badge"><span /> ACTIVE · READY TO HELP</div>
        </div>
        <div className="hero-copy">
          <div className="eyebrow hero-kicker"><Sparkles size={12} /> YOUR PERSONAL STUDY COMPANION</div>
          <h2>Hi, {learning.studentName || 'learner'}.</h2>
          <p>Hi, your AI Dost is ready!</p>
          <span className="hero-subtitle">Ask a question, practise a skill, or pick up where you left off.</span>
        </div>
        <button type="button" className="primary-button begin-button" onClick={onBeginSession}>
          <span className="primary-button-icon"><Play size={16} fill="currentColor" /></span>
          <span>Begin Session</span>
          <ArrowRight size={17} />
        </button>
        {showHistory && (
          <div className="history-popover">
            <div className="popover-heading"><strong>Recent conversation</strong><button type="button" onClick={() => setShowHistory(false)} aria-label="Close history">×</button></div>
            {latestMessages.length ? latestMessages.map((item) => (
              <div className={'history-line ' + item.role} key={item.id}>
                <span>{item.role === 'user' ? 'YOU' : 'DOST'}</span>
                <p>{item.text}</p>
              </div>
            )) : <p className="muted small">Your questions and study tips will appear here.</p>}
          </div>
        )}
      </section>

      <section className="quick-stats">
        <div className="quick-stat">
          <span className="stat-icon xp"><Zap size={16} /></span>
          <div><strong>{learning.xp}</strong><small>{t('xp')}</small></div>
        </div>
        <div className="quick-stat">
          <span className="stat-icon streak"><Flame size={16} /></span>
          <div><strong>{learning.streak}</strong><small>{t('streak')}</small></div>
        </div>
        <div className="quick-stat">
          <span className="stat-icon hearts"><Heart size={16} /></span>
          <div><strong>{learning.hearts}/5</strong><small>{t('hearts')}</small></div>
        </div>
      </section>

      <section className="panel chat-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ASK · EXPLORE · UNDERSTAND</span>
            <h3>Talk to AI Dost</h3>
          </div>
          <span className="online-chip"><span /> QUICK TUTOR</span>
        </div>
        <div className="chat-preview">
          {latestMessages.length === 0 ? (
            <div className="chat-bubble assistant">
              <span className="bubble-avatar"><Bot size={15} /></span>
              <p>Namaste! I can help you break a topic into small, clear steps. What are you learning today?</p>
            </div>
          ) : latestMessages.map((item) => (
            <div className={'chat-bubble ' + item.role} key={item.id}>
              {item.role === 'assistant' && <span className="bubble-avatar"><Bot size={15} /></span>}
              <p>{item.text}</p>
            </div>
          ))}
        </div>
        <form className="chat-input-row" onSubmit={submit}>
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Ask anything..."
            aria-label="Ask AI Dost a question"
            maxLength={500}
          />
          <button type="submit" aria-label="Send message" disabled={!prompt.trim()}><Send size={17} /></button>
        </form>
        <div className="suggestion-row">
          {suggestions.map((suggestion) => (
            <button type="button" key={suggestion} onClick={() => onSend(suggestion)}>{suggestion}</button>
          ))}
        </div>
        <p className="micro-note"><Clock3 size={11} /> Quick tutor runs locally in this starter build. A private AI service can be connected later.</p>
      </section>

      <section className="focus-card">
        <div className="focus-icon"><Sparkles size={19} /></div>
        <div className="focus-copy">
          <span className="eyebrow">TODAY'S MOMENTUM</span>
          <h3>One focused lesson is enough to begin.</h3>
          <p>Pick a short language drill, solve a coding task, or revise a school topic.</p>
          <button type="button" className="text-button" onClick={onOpenCourses}>Explore learning paths <ArrowRight size={14} /></button>
        </div>
      </section>
    </div>
  );
}