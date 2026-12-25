import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Code2, GraduationCap, Languages, Sparkles } from 'lucide-react';
import { featuredCourses, languageTracks } from '../data.js';
import SeasonalLanguageStudio from '../components/SeasonalLanguageStudio.jsx';
import ProgrammingStudio from '../components/ProgrammingStudio.jsx';
import SchoolHub from '../components/SchoolHub.jsx';
import AICourse from '../components/AICourse.jsx';
import CourseDetail from '../components/CourseDetail.jsx';
import './CoursesHub.css';

const modules = [
  { id: 'language', title: 'Language Studio', subtitle: 'Daily words, bite-sized drills and streaks.', detail: '40 languages · 32,400 lessons each', icon: Languages, tone: 'violet' },
  { id: 'coding', title: 'Programming Studio', subtitle: 'Learn syntax, build logic, debug and write code.', detail: '39 tracks · 33 project packs · 32,400 lesson slots each', icon: Code2, tone: 'green' },
  { id: 'boards', title: 'Indian School Boards', subtitle: 'Notes, formulas, MCQs and revision sets.', detail: 'Class 6–12', icon: GraduationCap, tone: 'blue' }
];

export default function CoursesHub({ learning, initialMode, onModeHandled, onRecordActivity, onIncorrect, onLoseHeart, onRestoreHearts, onSaveProject, onSaveCourseState, onSaveCodingState, onSelectLanguage, onLoseCodingHeart }) {
  const [mode, setMode] = useState('overview');
  const [selectedLanguage, setSelectedLanguage] = useState(learning.activeLanguageCourse || 'chinese');
  const [selectedCourse, setSelectedCourse] = useState('ai');
  const [requestedTrack, setRequestedTrack] = useState('cpp');

  useEffect(() => {
    if (learning.activeLanguageCourse && languageTracks.some((item) => item.id === learning.activeLanguageCourse)) setSelectedLanguage(learning.activeLanguageCourse);
  }, [learning.activeLanguageCourse]);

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
    else if (courseId === 'python') { setRequestedTrack('python'); setMode('coding'); }
    else setMode('overview');
  };

  if (mode === 'detail') {
    return <CourseDetail courseId={selectedCourse} progress={learning.courseProgress[selectedCourse] || 0} onBack={backToOverview} onStart={startCourseLesson} />;
  }

  if (mode === 'ai') {
    return <AICourse onBack={backToOverview} onComplete={(details) => onRecordActivity('course', 'ai', details)} onIncorrect={() => onIncorrect('course')} />;
  }

  if (mode === 'language' || mode === 'language-drill') {
    return (
      <SeasonalLanguageStudio
        learning={learning}
        initialLanguage={selectedLanguage}
        startInCourse={mode === 'language-drill'}
        hearts={learning.hearts}
        onBack={backToOverview}
        onComplete={(details) => onRecordActivity('language', details.courseId || selectedLanguage, details)}
        onLoseHeart={onLoseHeart}
        onRestoreHearts={onRestoreHearts}
        onSaveCourseState={onSaveCourseState}
        onSelectLanguage={onSelectLanguage}
      />
    );
  }

  if (mode === 'coding') {
    return <ProgrammingStudio initialTrackId={requestedTrack} learning={learning} savedProjects={learning.savedProjects || {}} codingProgress={learning.codingProgress || {}} codingCourseState={learning.codingCourseState || {}} hearts={learning.hearts} onSaveProject={onSaveProject} onSaveCourseState={onSaveCodingState} onBack={backToOverview} onComplete={(details) => onRecordActivity('coding', details.courseId || requestedTrack, details)} onIncorrect={() => onIncorrect('coding')} onLoseHeart={onLoseCodingHeart} onRestoreHearts={onRestoreHearts} />;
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