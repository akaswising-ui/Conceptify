import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Code2, GraduationCap, Languages, Sparkles } from 'lucide-react';
import { featuredCourses, languageTracks } from '../data.js';
import LanguageDrill from '../components/LanguageDrill.jsx';
import CodeLab from '../components/CodeLab.jsx';
import SchoolHub from '../components/SchoolHub.jsx';
import AICourse from '../components/AICourse.jsx';
import CourseDetail from '../components/CourseDetail.jsx';
import './CoursesHub.css';

const modules = [
  { id: 'language', title: 'Language Studio', subtitle: 'Daily words, bite-sized drills and streaks.', detail: '7 language paths', icon: Languages, tone: 'violet' },
  { id: 'coding', title: 'Interactive Code Lab', subtitle: 'Write code, run guided checks and improve.', detail: '5 coding tracks', icon: Code2, tone: 'green' },
  { id: 'boards', title: 'Indian School Boards', subtitle: 'Notes, formulas, MCQs and revision sets.', detail: 'Class 6–12', icon: GraduationCap, tone: 'blue' }
];

export default function CoursesHub({ learning, initialMode, onModeHandled, onRecordActivity, onIncorrect, onLoseHeart, onRestoreHearts, onSaveProject }) {
  const [mode, setMode] = useState('overview');
  const [selectedLanguage, setSelectedLanguage] = useState('chinese');
  const [selectedCourse, setSelectedCourse] = useState('ai');

  useEffect(() => {
    if (initialMode && initialMode !== 'overview') {
      setMode(initialMode);
      onModeHandled();
    }
  }, [initialMode, onModeHandled]);

  const openMode = (nextMode) => setMode(nextMode);
  const backToOverview = () => setMode('overview');

  const openFeaturedCourse = (courseId) => {
    setSelectedCourse(courseId);
    setMode('detail');
  };

  const startCourseLesson = (courseId) => {
    if (courseId === 'ai') setMode('ai');
    else if (courseId === 'math') setMode('boards');
    else if (courseId === 'chinese') { setSelectedLanguage('chinese'); setMode('language-drill'); }
    else if (courseId === 'python') setMode('coding');
    else setMode('overview');
  };

  if (mode === 'detail') {
    return <CourseDetail courseId={selectedCourse} progress={learning.courseProgress[selectedCourse] || 0} onBack={backToOverview} onStart={startCourseLesson} />;
  }

  if (mode === 'ai') {
    return <AICourse onBack={backToOverview} onComplete={(details) => onRecordActivity('course', 'ai', details)} onIncorrect={() => onIncorrect('course')} />;
  }

  if (mode === 'language') {
    return (
      <div className="page-stack">
        <div className="activity-topline"><button type="button" className="back-button" onClick={backToOverview}>← All learning paths</button><span className="engine-label"><Languages size={13} /> LANGUAGE ENGINE</span></div>
        <section className="activity-heading compact-heading"><span className="eyebrow">DAILY LANGUAGE PRACTICE</span><h2>Choose a language.</h2><p>Short lessons with instant feedback and XP rewards.</p></section>
        <div className="language-track-grid">
          {languageTracks.map((track) => (
            <button type="button" key={track.id} className={'language-track-card ' + track.tone + (selectedLanguage === track.id ? ' chosen' : '')} onClick={() => setSelectedLanguage(track.id)}>
              <span className="language-native">{track.native}</span><span className="language-track-copy"><strong>{track.name}</strong><small>{track.level} · {track.description}</small></span><span className="track-arrow">›</span>
            </button>
          ))}
        </div>
        <button type="button" className="primary-button full-button" onClick={() => setMode('language-drill')}>Start {languageTracks.find((item) => item.id === selectedLanguage)?.name} drill <ArrowRight size={16} /></button>
      </div>
    );
  }

  if (mode === 'language-drill') {
    return (
      <LanguageDrill
        languageId={selectedLanguage}
        hearts={learning.hearts}
        onBack={() => setMode('language')}
        onComplete={(details) => onRecordActivity('language', selectedLanguage, details)}
        onLoseHeart={onLoseHeart}
        onRestoreHearts={onRestoreHearts}
      />
    );
  }

  if (mode === 'coding') {
    return <CodeLab savedProjects={learning.savedProjects || {}} codingProgress={learning.codingProgress || {}} onSaveProject={onSaveProject} onBack={backToOverview} onComplete={(details) => onRecordActivity('coding', details.courseId || 'python', details)} onIncorrect={() => onIncorrect('coding')} />;
  }

  if (mode === 'boards') {
    return <SchoolHub onBack={backToOverview} onComplete={(details) => onRecordActivity('board', 'math', details)} onIncorrect={() => onIncorrect('board')} />;
  }

  return (
    <div className="courses-page page-stack">
      <section className="courses-intro">
        <div className="eyebrow"><Sparkles size={12} /> YOUR PERSONAL LEARNING MAP</div>
        <h2>Build a skill every day.</h2>
        <p>Continue a course or open one of the three learning studios.</p>
        <div className="course-total-row"><span><BookOpen size={14} /> 4 FEATURED COURSES</span><span><BrainCircuit size={14} /> 3 LEARNING ENGINES</span></div>
      </section>

      <section className="featured-courses-section">
        <div className="section-heading"><div><span className="eyebrow">YOUR PATHS</span><h3>My courses</h3></div><span className="section-counter">01 / 04</span></div>
        <div className="featured-course-list">
          {featuredCourses.map((course, index) => {
            const progress = learning.courseProgress[course.progressKey] || 0;
            return (
              <button type="button" className={'featured-course-card ' + course.tone} key={course.id} onClick={() => openFeaturedCourse(course.id)}>
                <span className="course-art"><span>{course.icon}</span><small>0{index + 1}</small></span>
                <span className="course-info">
                  <span className="course-meta"><span>{course.duration}</span><span>{progress}%</span></span>
                  <strong className="course-title">{course.title}</strong>
                  <span className="course-description">{course.subtitle}</span>
                  <span className="progress-track"><span style={{ width: progress + '%' }} /></span>
                  <span className="course-detail">{course.detail}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="learning-engines-section">
        <div className="section-heading"><div><span className="eyebrow">PICK YOUR NEXT MOVE</span><h3>Learning engines</h3></div><span className="section-counter">03 MODULES</span></div>
        <div className="module-list">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <button type="button" className={'module-card ' + module.tone} key={module.id} onClick={() => openMode(module.id)}>
                <span className="module-icon"><Icon size={20} /></span>
                <span className="module-copy"><strong>{module.title}</strong><small>{module.subtitle}</small><em>{module.detail}</em></span>
                <span className="module-open"><ArrowRight size={16} /></span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="daily-goal-card">
        <div className="goal-orbit"><Sparkles size={18} /></div>
        <div><span className="eyebrow">DAILY GOAL</span><strong>10 minutes of focused practice</strong><p>Small sessions help build a repeatable learning habit.</p></div>
      </section>
    </div>
  );
}