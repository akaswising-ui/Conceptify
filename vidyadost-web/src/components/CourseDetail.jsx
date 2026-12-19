import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, LockKeyhole, PlayCircle, Sparkles } from 'lucide-react';
import './CourseDetail.css';

const lessons = {
  ai: [
    ['What is AI?', 'Recognise artificial intelligence in everyday tools.'],
    ['Patterns and data', 'Understand examples, features and training data.'],
    ['How models learn', 'Explore training, prediction and evaluation.'],
    ['Responsible AI', 'Learn about fairness, privacy and limitations.'],
    ['AI in daily life', 'Identify helpful and risky AI use cases.'],
    ['Prompt basics', 'Write clear instructions and review responses.'],
    ['Mini project', 'Design a simple AI-supported study workflow.'],
    ['Course checkpoint', 'Review the key ideas from the course.']
  ],
  math: [
    ['Number systems', 'Compare integers, fractions and decimals.'],
    ['Factors and multiples', 'Use divisibility and prime factors.'],
    ['Fractions', 'Add, subtract and compare fractions.'],
    ['Decimals and percentages', 'Convert between common representations.'],
    ['Ratios', 'Solve proportional reasoning problems.'],
    ['Algebraic expressions', 'Use variables and simplify expressions.'],
    ['Linear equations', 'Solve one-step and two-step equations.'],
    ['Geometry basics', 'Identify angles and common shapes.'],
    ['Perimeter and area', 'Apply measurement formulas.'],
    ['Data handling', 'Read tables and interpret simple charts.'],
    ['Mixed problem solving', 'Select a suitable method for a word problem.'],
    ['Course checkpoint', 'Review skills from the course.']
  ],
  chinese: [
    ['你好 · Hello', 'Learn the greeting, Hanzi and pinyin.'],
    ['谢谢 · Thank you', 'Recognise a common expression.'],
    ['Pronouns', 'Practise 我, 你 and 他.'],
    ['Numbers 1–10', 'Read and recognise basic numbers.'],
    ['Family words', 'Learn common family vocabulary.'],
    ['Simple questions', 'Recognise question patterns.'],
    ['Tones', 'Hear and identify Mandarin tone contours.'],
    ['Sentence order', 'Build a short subject–verb–object sentence.'],
    ['Reading practice', 'Read a short beginner dialogue.'],
    ['HSK 1 checkpoint', 'Review the words and phrases in this track.']
  ],
  python: [
    ['Your first function', 'Define a function and return a value.'],
    ['Variables', 'Store and update values.'],
    ['Numbers and strings', 'Work with common data types.'],
    ['Conditions', 'Use if and else to make decisions.'],
    ['Loops', 'Repeat instructions safely.'],
    ['Lists', 'Store and access several values.'],
    ['Functions with parameters', 'Reuse code with inputs.'],
    ['Debugging basics', 'Trace errors and inspect program state.'],
    ['Mini project', 'Combine the ideas in a small program.']
  ]
};

const courseMeta = {
  ai: { title: 'Intro to AI', tag: 'AI FOUNDATIONS', description: 'A practical beginner path through AI concepts, data, models and responsible use.', icon: '✳', duration: '8 lessons', color: 'violet', next: 'Start with the difference between rules-based software and learning systems.' },
  math: { title: 'Advanced Maths', tag: 'MATHEMATICS', description: 'Build confidence in arithmetic, algebra, geometry and multi-step problem solving.', icon: '∑', duration: '12 lessons', color: 'blue', next: 'Work one problem at a time and verify the result.' },
  chinese: { title: 'Chinese Level HSK1', tag: 'MANDARIN · HSK 1', description: 'Learn beginner Mandarin vocabulary with simplified characters, pinyin and tone awareness.', icon: '文', duration: '10 lessons', color: 'rose', next: 'Say each new word aloud and notice its tone.' },
  python: { title: 'Python Basics', tag: 'PYTHON · BEGINNER', description: 'Learn program structure, variables, conditions, loops and functions.', icon: '</>', duration: '9 lessons', color: 'green', next: 'Read the code, change one line and run the guided checks.' }
};

export default function CourseDetail({ courseId, progress = 0, onBack, onStart }) {
  const course = courseMeta[courseId] || courseMeta.ai;
  const items = lessons[courseId] || lessons.ai;
  const completedCount = Math.min(items.length, Math.floor((progress / 100) * items.length + 0.0001));
  const activeIndex = Math.min(completedCount, items.length - 1);

  return (
    <div className="course-detail-page page-stack">
      <div className="activity-topline">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={16} /> My courses</button>
        <span className="engine-label"><BookOpen size={13} /> COURSE OVERVIEW</span>
      </div>
      <section className={'course-detail-hero panel ' + course.color}>
        <div className="course-detail-art">{course.icon}</div>
        <span className="eyebrow">{course.tag}</span>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <div className="course-detail-meta"><span>{completedCount}/{items.length} lessons complete</span><span>{Math.round(progress)}%</span></div>
        <div className="progress-track"><span style={{ width: Math.max(0, Math.min(100, progress)) + '%' }} /></div>
        <div className="course-detail-foot"><span>{course.duration}</span><span><Sparkles size={13} /> {items.length * 15} XP total available</span></div>
      </section>
      <section className="course-lesson-section">
        <div className="section-heading"><div><span className="eyebrow">YOUR LEARNING PATH</span><h3>Lessons</h3></div><span className="section-counter">{String(completedCount).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span></div>
        <div className="course-lesson-list">
          {items.map(([title, description], index) => {
            const complete = index < completedCount;
            const available = index <= activeIndex;
            return <div className={'course-lesson-row ' + (complete ? 'complete' : available ? 'available' : 'locked')} key={title}>
              <span className="course-lesson-marker">{complete ? <CheckCircle2 size={17} /> : available ? <PlayCircle size={17} /> : <LockKeyhole size={15} />}</span>
              <span className="course-lesson-copy"><strong>{String(index + 1).padStart(2, '0')}. {title}</strong><small>{description}</small></span>
              {available ? <button type="button" className="lesson-open" onClick={() => onStart(courseId, { index, title })}>{complete ? 'Review' : index === activeIndex ? 'Start' : 'Open'} <ArrowRight size={13} /></button> : <span className="lesson-locked-label">LOCKED</span>}
            </div>;
          })}
        </div>
      </section>
      <section className="panel course-next-tip"><Sparkles size={16} /><div><strong>Next learning tip</strong><p>{course.next}</p></div></section>
      <button type="button" className="primary-button full-button" onClick={() => onStart(courseId, { index: activeIndex, title: items[activeIndex][0] })}>{completedCount ? 'Continue lesson' : 'Begin first lesson'} <ArrowRight size={16} /></button>
    </div>
  );
}
