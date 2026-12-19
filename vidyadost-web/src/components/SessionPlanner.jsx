import { useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Code2, GraduationCap, Languages, RotateCcw, Sparkles, Target, X } from 'lucide-react';

const sessions = [
  { id: 'tutor', title: 'AI Tutor Session', description: 'Ask a question and work through it step by step.', icon: BrainCircuit, mode: 'tutor' },
  { id: 'math', title: 'Mathematics Practice', description: 'Revise a concept and solve a focused question.', icon: Target, mode: 'boards' },
  { id: 'language', title: 'Language Practice', description: 'Complete a short vocabulary and sentence drill.', icon: Languages, mode: 'language' },
  { id: 'coding', title: 'Coding Practice', description: 'Edit a small program and pass its challenge checks.', icon: Code2, mode: 'coding' },
  { id: 'school', title: 'School Board Study', description: 'Choose a class, subject and chapter for revision.', icon: GraduationCap, mode: 'boards' },
  { id: 'revision', title: 'Revision Session', description: 'Review school notes and test your recall.', icon: RotateCcw, mode: 'boards' },
  { id: 'daily', title: 'Daily Challenge', description: 'Do one bite-sized activity to build consistency.', icon: Sparkles, mode: 'language' },
  { id: 'mock', title: 'Mock Examination', description: 'Start a focused school subject practice set.', icon: BookOpen, mode: 'boards' }
];

export default function SessionPlanner({ onClose, onStart }) {
  const [selected, setSelected] = useState('tutor');
  const [topic, setTopic] = useState('Fractions and decimals');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [duration, setDuration] = useState('15');
  const active = sessions.find((item) => item.id === selected) || sessions[0];

  return (
    <div className="modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="session-modal panel" role="dialog" aria-modal="true" aria-labelledby="session-title">
        <div className="modal-heading">
          <div><span className="eyebrow">PLAN A FOCUSED SESSION</span><h2 id="session-title">What are we learning?</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close session planner"><X size={18} /></button>
        </div>
        <div className="session-option-grid">
          {sessions.map((item) => {
            const Icon = item.icon;
            return <button type="button" key={item.id} className={'session-option' + (selected === item.id ? ' selected' : '')} onClick={() => setSelected(item.id)}>
              <span className="session-option-icon"><Icon size={17} /></span><span><strong>{item.title}</strong><small>{item.description}</small></span>
            </button>;
          })}
        </div>
        <label className="modal-field"><span>TOPIC OR CHAPTER</span><input value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={80} placeholder="What do you want to study?" /></label>
        <div className="session-field-row">
          <label className="modal-field"><span>DIFFICULTY</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          <label className="modal-field"><span>DURATION</span><select value={duration} onChange={(event) => setDuration(event.target.value)}><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="25">25 min</option><option value="45">45 min</option></select></label>
        </div>
        <div className="session-summary"><Sparkles size={15} /><span>{active.title} · {duration} minutes · {difficulty}</span></div>
        <button type="button" className="primary-button full-button" disabled={!topic.trim()} onClick={() => onStart({ ...active, topic: topic.trim(), difficulty, duration: Number(duration) })}>Start session <ArrowRight size={16} /></button>
        <p className="micro-note">Time and XP are recorded only after a supported activity is completed successfully.</p>
      </section>
    </div>
  );
}
