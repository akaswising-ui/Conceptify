import { useRef, useState } from 'react';
import { ArrowLeft, BrainCircuit, CheckCircle2, Sparkles, XCircle } from 'lucide-react';

const options = [
  'A system that can perform tasks that usually require human intelligence',
  'A computer screen with a bright display',
  'A storage folder containing only photographs',
  'A keyboard shortcut used to save a file'
];

export default function AICourse({ onBack, onComplete, onIncorrect = () => {} }) {
  const startedAt = useRef(Date.now());
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [rewarded, setRewarded] = useState(false);

  const choose = (option) => {
    if (feedback?.correct) return;
    const correct = option === options[0];
    setAnswer(option);
    setFeedback({
      correct,
      message: correct
        ? 'AI systems use data and methods such as machine learning to recognise patterns, make predictions or generate useful outputs.'
        : 'Think about the kinds of tasks people normally do with intelligence: recognising patterns, understanding language or making predictions.'
    });
    if (!correct) onIncorrect();
    if (correct && !rewarded) {
      setRewarded(true);
      onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
    }
  };

  return (
    <div className="learning-activity page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
        <span className="engine-label"><BrainCircuit size={14} /> INTRO TO AI</span>
      </div>
      <section className="activity-heading">
        <span className="eyebrow">LESSON 01 · AI FOUNDATIONS</span>
        <h2>What is artificial intelligence?</h2>
        <p>Learn the idea, connect it to everyday examples, then check your understanding.</p>
      </section>
      <section className="panel study-content-card">
        <div className="content-icon"><BrainCircuit size={21} /></div>
        <span className="eyebrow">THE CORE IDEA</span>
        <h3>Machines that learn patterns</h3>
        <p>Artificial intelligence (AI) is a field of computing focused on building systems that perform tasks associated with human intelligence. Examples include understanding language, recognising images, recommending useful content and helping solve problems.</p>
        <div className="ai-example-grid">
          <div><strong>01</strong><span>Voice assistants understand spoken requests.</span></div>
          <div><strong>02</strong><span>Maps estimate routes using available data.</span></div>
          <div><strong>03</strong><span>Learning apps adapt practice to progress.</span></div>
        </div>
      </section>
      <section className="panel quiz-card">
        <div className="question-label"><span>CHECK YOUR UNDERSTANDING</span><span>+10 XP</span></div>
        <h3>Which option best describes AI?</h3>
        <div className="answer-options">
          {options.map((option) => (
            <button type="button" key={option} className={'answer-option' + (answer === option ? ' chosen' : '') + (feedback?.correct && option === options[0] ? ' correct' : '')} disabled={Boolean(feedback?.correct)} onClick={() => choose(option)}>
              <span>{option}</span><span className="option-indicator">{feedback?.correct && option === options[0] ? <CheckCircle2 size={17} /> : '›'}</span>
            </button>
          ))}
        </div>
        {feedback && (
          <div className={'feedback-box ' + (feedback.correct ? 'success' : 'error')}>
            {feedback.correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
            <div><strong>{feedback.correct ? 'Exactly right' : 'Not quite'}</strong><p>{feedback.message}</p></div>
          </div>
        )}
        {feedback?.correct && <div className="result-xp ai-reward"><Sparkles size={14} /> Intro to AI progress updated · +10 XP</div>}
      </section>
      <p className="micro-note">This is a starter lesson. More units can be added to the course data as the syllabus expands.</p>
    </div>
  );
}