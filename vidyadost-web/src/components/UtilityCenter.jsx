import { useMemo, useState } from 'react';
import { Bell, BookOpen, Clock3, Search, Sparkles, X } from 'lucide-react';
import { boardOptions, featuredCourses, languageTracks } from '../data.js';

const catalog = [
  ...featuredCourses.map((item) => ({ id: item.id, title: item.title, detail: item.subtitle, group: 'Course', tab: 'courses', mode: item.id === 'ai' ? 'ai' : item.id === 'math' ? 'boards' : item.id === 'chinese' ? 'language' : 'coding' })),
  ...languageTracks.map((item) => ({ id: item.id, title: item.name + ' practice', detail: item.level + ' · ' + item.description, group: 'Language', tab: 'courses', mode: 'language' })),
  ...boardOptions.map((item) => ({ id: item, title: item, detail: 'School board revision hub', group: 'School board', tab: 'courses', mode: 'boards' })),
  { id: 'code-lab', title: 'Interactive Code Lab', detail: 'Python, JavaScript, HTML/CSS and logic practice', group: 'Coding', tab: 'courses', mode: 'coding' }
];

export default function UtilityCenter({ mode, learning, onClose, onSelect }) {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return catalog.filter((item) => (selectedFilter === 'All' || item.group === selectedFilter)
      && (item.title.toLowerCase().includes(term) || item.detail.toLowerCase().includes(term)));
  }, [query, selectedFilter]);
  const notifications = [
    { title: 'Your daily goal', detail: 'Complete ' + learning.dailyGoalMinutes + ' minutes of focused practice today.', icon: TargetIcon },
    ...(learning.activityLog?.length ? [{ title: 'Learning progress saved', detail: 'Your latest activity is stored on this device.', icon: BookOpen }] : []),
    { title: 'Keep your streak active', detail: 'A short lesson today keeps your learning habit moving.', icon: Sparkles }
  ];
  const isSearch = mode === 'search';

  return (
    <div className="modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="utility-modal panel" role="dialog" aria-modal="true" aria-labelledby="utility-title">
        <div className="modal-heading">
          <div><span className="eyebrow">{isSearch ? 'DISCOVER YOUR NEXT LESSON' : 'YOUR LEARNING UPDATES'}</span><h2 id="utility-title">{isSearch ? 'Search Conceptify' : 'Notifications'}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {isSearch ? <>
          <label className="utility-search"><Search size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses, languages, boards…" aria-label="Search learning content" /></label>
          <div className="utility-filters">{['All', 'Course', 'Language', 'School board', 'Coding'].map((filter) => <button type="button" key={filter} className={selectedFilter === filter ? 'selected' : ''} onClick={() => setSelectedFilter(filter)}>{filter}</button>)}</div>
          <div className="utility-results">
            {!query.trim() ? <p className="empty-utility">Try “Chinese”, “Python”, “Maths” or a school board.</p> : results.length ? results.map((item) => <button type="button" className="utility-result" key={item.group + item.id} onClick={() => onSelect(item)}><span className="utility-result-icon"><BookOpen size={16} /></span><span><strong>{item.title}</strong><small>{item.group} · {item.detail}</small></span><span className="utility-result-arrow">›</span></button>) : <p className="empty-utility">No matching lessons found. Try a broader search term.</p>}
          </div>
        </> : <div className="notification-list">
          {notifications.map((item, index) => {
            const Icon = item.icon;
            return <div className="notification-item" key={item.title}><span className="notification-icon"><Icon size={16} /></span><span><strong>{item.title}</strong><small>{item.detail}</small><em>{index === 1 && learning.activityLog?.length ? 'Saved locally' : 'Reminder'}</em></span></div>;
          })}
          <div className="notification-permission"><Bell size={14} /><span>These are in-app reminders. Background push notifications are not configured in this build.</span></div>
        </div>}
      </section>
    </div>
  );
}

function TargetIcon(props) {
  return <Clock3 {...props} />;
}
