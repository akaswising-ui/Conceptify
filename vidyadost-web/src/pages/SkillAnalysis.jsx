import { useMemo, useState } from 'react';
import { Activity, BrainCircuit, Clock3, Compass, Target, TrendingUp } from 'lucide-react';
import { getLocalDateKey } from '../lib/storage.js';

const subjects = [
  { key: 'Math', label: 'Math', color: '#36c9ef' },
  { key: 'Coding', label: 'Coding', color: '#8b7bff' },
  { key: 'Lang', label: 'Language', color: '#23d6a0' }
];

function startOfWeek(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = result.getDay() || 7;
  result.setDate(result.getDate() - day + 1);
  return result;
}

export default function SkillAnalysis({ learning }) {
  const [period, setPeriod] = useState('week');
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const weekStart = startOfWeek(now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const activityLog = Array.isArray(learning.activityLog) ? learning.activityLog : [];
  const filtered = useMemo(() => activityLog.filter((item) => {
    const date = new Date(item.completedAt || item.localDate);
    if (Number.isNaN(date.getTime())) return false;
    if (period === 'day') return item.localDate === todayKey;
    if (period === 'month') return date >= monthStart;
    return date >= weekStart;
  }), [activityLog, period, todayKey, monthStart.getTime(), weekStart.getTime()]);
  const minutes = filtered.reduce((result, item) => { result[item.subject] = (result[item.subject] || 0) + (Number(item.minutes) || 0); return result; }, { Math: 0, Coding: 0, Lang: 0 });
  const total = subjects.reduce((sum, item) => sum + minutes[item.key], 0);
  const segments = useMemo(() => {
    let start = 0;
    return subjects.map((item) => {
      const value = minutes[item.key] || 0;
      const share = total ? value / total : 0;
      const end = start + share * 100;
      const segment = { ...item, value, start, end };
      start = end;
      return segment;
    });
  }, [minutes.Math, minutes.Coding, minutes.Lang, total]);
  const gradient = total ? 'conic-gradient(' + segments.map((item) => item.color + ' ' + item.start + '% ' + item.end + '%').join(', ') + ')' : 'conic-gradient(#17334c 0% 100%)';
  const skills = [
    { name: 'Logic', value: learning.skills.Logic, color: '#39c9ef', icon: BrainCircuit },
    { name: 'Creativity', value: learning.skills.Creativity, color: '#9b89ff', icon: Compass },
    { name: 'Focus', value: learning.skills.Focus, color: '#27d6a1', icon: Target }
  ];
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - index));
    const key = getLocalDateKey(date);
    const sum = activityLog.filter((item) => item.localDate === key).reduce((value, item) => value + (Number(item.minutes) || 0), 0);
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }), value: sum };
  });
  const maxDaily = Math.max(10, ...daily.map((item) => item.value));
  const totalAllTime = activityLog.reduce((sum, item) => sum + (Number(item.minutes) || 0), 0);
  const courseValues = Object.values(learning.courseProgress || {});
  const courseAverage = courseValues.length ? Math.round(courseValues.reduce((sum, value) => sum + value, 0) / courseValues.length) : 0;
  const completed = learning.completedActivities || 0;
  const accuracy = completed + (learning.incorrectAnswers || 0) ? Math.round((completed / Math.max(1, completed + (learning.incorrectAnswers || 0))) * 100) : 0;
  const categoryAccuracy = (done, failed) => done + failed ? Math.round(done / (done + failed) * 100) : 0;
  const codingAccuracy = categoryAccuracy(learning.codingCompleted || 0, learning.codingIncorrect || 0);
  const languageAccuracy = categoryAccuracy(learning.languageCompleted || 0, learning.languageIncorrect || 0);
  const quizAccuracy = categoryAccuracy(learning.boardCompleted || 0, learning.boardIncorrect || 0);
  const goalMinutes = learning.dailyGoalMinutes || 10;
  const todayMinutes = daily[daily.length - 1].value;
  const goalPercent = Math.min(100, Math.round(todayMinutes / goalMinutes * 100));

  return (
    <div className="analysis-page page-stack">
      <section className="analysis-intro">
        <div className="eyebrow"><Activity size={12} /> YOUR LEARNING SIGNAL</div>
        <h2>Progress with purpose.</h2>
        <p>Charts are calculated from successfully completed activities saved on this device.</p>
        <div className="analysis-summary">
          <div><strong>{totalAllTime}</strong><span>MINUTES TRACKED</span></div>
          <div><strong>{completed}</strong><span>ACTIVITIES DONE</span></div>
          <div><strong>{learning.xp}</strong><span>XP EARNED</span></div>
        </div>
      </section>

      <section className="panel chart-panel">
        <div className="section-heading">
          <div><span className="eyebrow">LEARNING BALANCE</span><h3>Time by subject</h3></div>
          <span className="chart-icon"><Clock3 size={17} /></span>
        </div>
        <div className="period-switcher" role="group" aria-label="Analytics time period">
          {[['day', 'Today'], ['week', '7 days'], ['month', 'Month']].map(([id, label]) => <button type="button" key={id} className={period === id ? 'selected' : ''} onClick={() => setPeriod(id)}>{label}</button>)}
        </div>
        <div className="donut-layout">
          <div className="donut-chart" style={{ background: gradient }}>
            <div className="donut-hole"><strong>{total}</strong><span>MINUTES</span></div>
          </div>
          <div className="legend-list">
            {segments.map((item) => <div className="legend-row" key={item.key}><span className="legend-dot" style={{ background: item.color }} /><span className="legend-name">{item.label}</span><strong>{item.value}m <small>{total ? Math.round(item.value / total * 100) : 0}%</small></strong></div>)}
          </div>
        </div>
        {!total && <p className="analytics-empty">No completed learning activity in this period yet. Finish a lesson or challenge to populate the chart.</p>}
        <p className="chart-footnote">{period === 'day' ? 'Activity recorded today.' : period === 'month' ? 'Activity recorded since the first day of this month.' : 'Activity recorded since Monday of this week.'}</p>
      </section>

      <section className="panel skills-panel">
        <div className="section-heading"><div><span className="eyebrow">CAPABILITY MAP</span><h3>Skill proficiency</h3></div><span className="chart-icon"><TrendingUp size={17} /></span></div>
        <div className="skill-bars">
          {skills.map((skill) => { const Icon = skill.icon; return <div className="skill-column" key={skill.name}><div className="skill-value">{skill.value}<small>/50</small></div><div className="skill-track"><div className="skill-fill" style={{ height: (Math.max(0, Math.min(50, skill.value)) / 50 * 100) + '%', background: skill.color }} /></div><span className="skill-label"><Icon size={12} /> {skill.name}</span></div>; })}
        </div>
        <div className="scale-labels"><span>0</span><span>25</span><span>50 · MAX</span></div>
        <p className="chart-footnote">Scores rise when a supported lesson or challenge is completed. They are progress indicators, not a formal aptitude test.</p>
      </section>

      <section className="panel weekly-panel">
        <div className="section-heading"><div><span className="eyebrow">CONSISTENCY</span><h3>Last 7 days</h3></div><span className="chart-icon"><TrendingUp size={17} /></span></div>
        <div className="weekly-bars">{daily.map((item) => <div className="weekly-column" key={item.key}><strong>{item.value || ''}</strong><div className="weekly-track"><span style={{ height: Math.max(item.value ? 5 : 0, item.value / maxDaily * 100) + '%' }} /></div><small>{item.label}</small></div>)}</div>
      </section>

      <section className="analysis-bottom-grid">
        <div className="mini-insight"><span>COURSE PROGRESS</span><strong>{courseAverage}%</strong><small>Average across featured courses</small></div>
        <div className="mini-insight"><span>DAILY GOAL</span><strong>{goalPercent}%</strong><small>{todayMinutes}/{goalMinutes} minutes today</small></div>
        <div className="mini-insight"><span>LANGUAGE ACCURACY</span><strong>{languageAccuracy}%</strong><small>{learning.languageCompleted || 0} complete · {learning.languageIncorrect || 0} misses</small></div>
        <div className="mini-insight"><span>CODING ACCURACY</span><strong>{codingAccuracy}%</strong><small>{learning.codingCompleted || 0} complete · {learning.codingIncorrect || 0} failed runs</small></div>
        <div className="mini-insight"><span>QUIZ ACCURACY</span><strong>{quizAccuracy}%</strong><small>{learning.boardCompleted || 0} passed · {learning.boardIncorrect || 0} incorrect</small></div>
        <div className="mini-insight"><span>OVERALL SIGNAL</span><strong>{accuracy}%</strong><small>{completed} completed · {learning.incorrectAnswers || 0} incorrect attempts</small></div>
      </section>
      <section className="insight-strip"><span className="insight-spark"><TrendingUp size={17} /></span><div><strong>Keep your learning balanced</strong><p>Try one short activity from a different subject next.</p></div></section>
    </div>
  );
}
