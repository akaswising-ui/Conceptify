import { useMemo } from 'react';
import { Activity, BrainCircuit, Clock3, Compass, Target, TrendingUp } from 'lucide-react';

const subjects = [
  { key: 'Math', label: 'Math', color: '#36c9ef' },
  { key: 'Coding', label: 'Coding', color: '#8b7bff' },
  { key: 'Lang', label: 'Language', color: '#23d6a0' }
];

export default function SkillAnalysis({ learning }) {
  const minutes = learning.timeSpent;
  const total = subjects.reduce((sum, item) => sum + (minutes[item.key] || 0), 0);
  const segments = useMemo(() => {
    let start = 0;
    return subjects.map((item) => {
      const value = minutes[item.key] || 0;
      const end = start + (total ? value / total : 1 / 3) * 100;
      const segment = { ...item, value, start, end };
      start = end;
      return segment;
    });
  }, [minutes, total]);

  const gradient = 'conic-gradient(' + segments.map((item) => item.color + ' ' + item.start + '% ' + item.end + '%').join(', ') + ')';
  const skills = [
    { name: 'Logic', value: learning.skills.Logic, color: '#39c9ef', icon: BrainCircuit },
    { name: 'Creativity', value: learning.skills.Creativity, color: '#9b89ff', icon: Compass },
    { name: 'Focus', value: learning.skills.Focus, color: '#27d6a1', icon: Target }
  ];

  return (
    <div className="analysis-page page-stack">
      <section className="analysis-intro">
        <div className="eyebrow"><Activity size={12} /> YOUR LEARNING SIGNAL</div>
        <h2>Progress with purpose.</h2>
        <p>Every completed drill and challenge contributes to these learning insights.</p>
        <div className="analysis-summary">
          <div><strong>{total}</strong><span>MINUTES TRACKED</span></div>
          <div><strong>{learning.completedActivities}</strong><span>ACTIVITIES DONE</span></div>
          <div><strong>{learning.xp}</strong><span>XP EARNED</span></div>
        </div>
      </section>

      <section className="panel chart-panel">
        <div className="section-heading">
          <div><span className="eyebrow">LEARNING BALANCE</span><h3>Time by subject</h3></div>
          <span className="chart-icon"><Clock3 size={17} /></span>
        </div>
        <div className="donut-layout">
          <div className="donut-chart" style={{ background: gradient }}>
            <div className="donut-hole"><strong>{total}</strong><span>MINUTES</span></div>
          </div>
          <div className="legend-list">
            {segments.map((item) => (
              <div className="legend-row" key={item.key}>
                <span className="legend-dot" style={{ background: item.color }} />
                <span className="legend-name">{item.label}</span>
                <strong>{item.value}m</strong>
              </div>
            ))}
          </div>
        </div>
        <p className="chart-footnote">Time is added when you complete a learning activity. Values are stored on this device.</p>
      </section>

      <section className="panel skills-panel">
        <div className="section-heading">
          <div><span className="eyebrow">CAPABILITY MAP</span><h3>Skill proficiency</h3></div>
          <span className="chart-icon"><TrendingUp size={17} /></span>
        </div>
        <div className="skill-bars">
          {skills.map((skill) => {
            const Icon = skill.icon;
            return (
              <div className="skill-column" key={skill.name}>
                <div className="skill-value">{skill.value}<small>/50</small></div>
                <div className="skill-track"><div className="skill-fill" style={{ height: (skill.value / 50 * 100) + '%', background: skill.color }} /></div>
                <span className="skill-label"><Icon size={12} /> {skill.name}</span>
              </div>
            );
          })}
        </div>
        <div className="scale-labels"><span>0</span><span>25</span><span>50 · MAX</span></div>
        <p className="chart-footnote">Skill scores are an in-app progress indicator, not a formal assessment.</p>
      </section>

      <section className="insight-strip">
        <span className="insight-spark"><TrendingUp size={17} /></span>
        <div><strong>Keep your learning balanced</strong><p>Try one short activity from a different subject next.</p></div>
      </section>
    </div>
  );
}