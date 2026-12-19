import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Calculator, CheckCircle2, ClipboardList, FileText, GraduationCap, Lightbulb, Sparkles } from 'lucide-react';
import { boardOptions, classOptions, subjectOptions, studyContent } from '../data.js';

export default function SchoolHub({ onBack, onComplete, onIncorrect = () => {} }) {
  const startedAt = useRef(Date.now());
  const [board, setBoard] = useState('CBSE');
  const [schoolClass, setSchoolClass] = useState('7');
  const [subject, setSubject] = useState('Mathematics');
  const [chapter, setChapter] = useState('');
  const [tool, setTool] = useState('notes');
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [rewarded, setRewarded] = useState(false);

  const content = useMemo(() => studyContent[subject] || studyContent.Mathematics, [subject]);
  const activeChapter = chapter || content.chapters[0];

  const changeSubject = (value) => {
    setSubject(value);
    setChapter('');
    setSelectedAnswer('');
    setFeedback(null);
    setRewarded(false);
    setTool('notes');
  };

  const chooseAnswer = (answer) => {
    if (feedback?.correct) return;
    setSelectedAnswer(answer);
    const correct = answer === content.question.answer;
    setFeedback({ correct, message: content.question.explanation });
    if (!correct) onIncorrect();
    if (correct && !rewarded) {
      setRewarded(true);
      onComplete({ minutes: Math.round((Date.now() - startedAt.current) / 6000) / 10 });
    }
  };

  const openTool = (nextTool) => {
    setTool(nextTool);
    setSelectedAnswer('');
    setFeedback(null);
    setRewarded(false);
    startedAt.current = Date.now();
  };

  return (
    <div className="learning-activity page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> Courses</button>
        <span className="engine-label"><GraduationCap size={14} /> SCHOOL HUB</span>
      </div>
      <section className="activity-heading">
        <span className="eyebrow">INDIAN SCHOOL BOARDS</span>
        <h2>Study with a clear plan.</h2>
        <p>Choose a board, class and subject to open a focused revision space.</p>
      </section>

      <section className="panel board-filter-panel">
        <div className="board-select-grid">
          <label><span>BOARD</span><select value={board} onChange={(event) => setBoard(event.target.value)}>{boardOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>CLASS</span><select value={schoolClass} onChange={(event) => setSchoolClass(event.target.value)}>{classOptions.map((item) => <option key={item} value={item}>Class {item}</option>)}</select></label>
          <label className="wide-select"><span>SUBJECT</span><select value={subject} onChange={(event) => changeSubject(event.target.value)}>{subjectOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="wide-select"><span>CHAPTER</span><select value={activeChapter} onChange={(event) => setChapter(event.target.value)}>{content.chapters.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        <div className="board-context"><span className="board-dot" /><span>{board} · Class {schoolClass} · {subject}</span><span className="context-tag">REVISION SPACE</span></div>
      </section>

      <div className="school-tool-tabs">
        <button type="button" className={tool === 'notes' ? 'selected' : ''} onClick={() => openTool('notes')}><FileText size={14} /> Notes</button>
        <button type="button" className={tool === 'formula' ? 'selected' : ''} onClick={() => openTool('formula')}><Calculator size={14} /> Formulas</button>
        <button type="button" className={tool === 'quiz' ? 'selected' : ''} onClick={() => openTool('quiz')}><ClipboardList size={14} /> MCQ</button>
        <button type="button" className={tool === 'practice' ? 'selected' : ''} onClick={() => openTool('practice')}><BookOpen size={14} /> Practice</button>
      </div>

      {tool === 'notes' && (
        <section className="panel study-content-card">
          <div className="content-icon"><BookOpen size={20} /></div>
          <span className="eyebrow">CHAPTER NOTES · CLASS {schoolClass}</span>
          <h3>{activeChapter}</h3>
          <p>{content.notes}</p>
          <div className="study-tip"><Lightbulb size={16} /><span>Study tip: write a 3-line summary in your own words after reading.</span></div>
        </section>
      )}

      {tool === 'formula' && (
        <section className="panel study-content-card">
          <div className="content-icon"><Calculator size={20} /></div>
          <span className="eyebrow">KEY FORMULAS & QUICK FACTS</span>
          <h3>{subject} revision sheet</h3>
          <div className="formula-list">{content.formula.map((item, index) => <div className="formula-row" key={index}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong></div>)}</div>
        </section>
      )}

      {(tool === 'quiz' || tool === 'practice') && (
        <section className="panel quiz-card">
          <div className="question-label"><span>{tool === 'quiz' ? 'QUICK MCQ' : 'PRACTICE SET · QUESTION 01'}</span><span>+20 XP</span></div>
          <h3>{content.question.prompt}</h3>
          <div className="answer-options">
            {content.question.options.map((option) => (
              <button
                type="button"
                key={option}
                className={'answer-option' + (selectedAnswer === option ? ' chosen' : '') + (feedback?.correct && option === content.question.answer ? ' correct' : '')}
                disabled={Boolean(feedback?.correct)}
                onClick={() => chooseAnswer(option)}
              ><span>{option}</span><span className="option-indicator">{feedback?.correct && option === content.question.answer ? <CheckCircle2 size={17} /> : '›'}</span></button>
            ))}
          </div>
          {feedback && <div className={'feedback-box ' + (feedback.correct ? 'success' : 'error')}><span>{feedback.correct ? '✓' : '!'}</span><div><strong>{feedback.correct ? 'Correct answer' : 'Review and try again'}</strong><p>{feedback.message}</p></div></div>}
          {feedback?.correct && <button type="button" className="text-button" onClick={() => { setSelectedAnswer(''); setFeedback(null); setRewarded(false); }}>Try another round <Sparkles size={14} /></button>}
        </section>
      )}

      <p className="micro-note"><Lightbulb size={12} /> Starter revision material for practice. Check your board’s official syllabus and textbook for the complete chapter coverage.</p>
    </div>
  );
}