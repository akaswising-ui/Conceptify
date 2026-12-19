import { useRef, useState } from 'react';
import { Bell, Check, Download, Languages, Palette, Settings2, ShieldCheck, Sparkles, Volume2, Award, Upload, Trash2, Moon, Sun } from 'lucide-react';
import { achievementCatalog } from '../data.js';

export default function ProfilePage({ learning, t, onUpdate, onExport, onImport, onDeleteData }) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(learning.studentName);
  const fileInput = useRef(null);

  const saveName = (event) => {
    event.preventDefault();
    const clean = nameDraft.trim().slice(0, 32);
    if (clean) onUpdate({ studentName: clean });
    setEditingName(false);
  };
  const joined = new Date(learning.joinedAt);
  const joinedLabel = Number.isNaN(joined.getTime()) ? 'Recently joined' : joined.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const achievements = achievementCatalog.map((item) => ({ ...item, isUnlocked: item.unlocked(learning) }));

  const toggleNotifications = async () => {
    if (!learning.notifications && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch { /* Browser may deny or not support the prompt. */ }
    }
    onUpdate({ notifications: !learning.notifications });
  };

  return (
    <div className="profile-page page-stack">
      <section className="profile-hero panel">
        <div className="profile-halo"><div className="profile-avatar">{(learning.studentName || 'S').trim().charAt(0).toUpperCase()}</div><span className="avatar-status" /></div>
        {editingName ? <form className="name-edit" onSubmit={saveName}><input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={32} aria-label="Student name" autoFocus /><button type="submit" aria-label="Save name"><Check size={15} /></button></form> : <button className="profile-name-button" type="button" onClick={() => setEditingName(true)}><h2>{learning.studentName || 'Student'}</h2><span>Edit name</span></button>}
        <p className="profile-joined">Joined {joinedLabel} · Learning member</p>
        <div className="profile-level"><Sparkles size={13} /> {learning.xp >= 500 ? 'SKILL EXPLORER' : learning.xp >= 100 ? 'RISING LEARNER' : 'NEW EXPLORER'}</div>
      </section>

      <section className="profile-metrics">
        <div className="metric-tile"><strong>{learning.xp}</strong><span>TOTAL XP</span></div>
        <div className="metric-tile"><strong>{learning.streak}</strong><span>DAY STREAK</span></div>
        <div className="metric-tile"><strong>{learning.completedActivities}</strong><span>ACTIVITIES</span></div>
      </section>

      <section className="panel settings-panel">
        <div className="section-heading"><div><span className="eyebrow">PERSONALISE YOUR SPACE</span><h3>Settings</h3></div><Settings2 size={18} className="muted-icon" /></div>
        <div className="setting-row"><div className="setting-icon"><Palette size={17} /></div><div className="setting-copy"><strong>Display theme</strong><small>Space, OLED or light palette</small></div><div className="language-choice"><button type="button" className={learning.theme === 'space' ? 'selected' : ''} onClick={() => onUpdate({ theme: 'space' })} aria-label="Use space theme"><Moon size={13} /></button><button type="button" className={learning.theme === 'oled' ? 'selected' : ''} onClick={() => onUpdate({ theme: 'oled' })} aria-label="Use OLED theme"><Sparkles size={13} /></button><button type="button" className={learning.theme === 'light' ? 'selected' : ''} onClick={() => onUpdate({ theme: 'light' })} aria-label="Use light theme"><Sun size={13} /></button></div></div>
        <div className="setting-row"><div className="setting-icon"><Bell size={17} /></div><div className="setting-copy"><strong>Learning reminders</strong><small>In-app reminders and browser permission where supported</small></div><button type="button" className={'toggle-switch ' + (learning.notifications ? 'on' : '')} aria-pressed={learning.notifications} onClick={toggleNotifications}><span /></button></div>
        <div className="setting-row"><div className="setting-icon"><Volume2 size={17} /></div><div className="setting-copy"><strong>Sound effects</strong><small>Practice and feedback sounds</small></div><button type="button" className={'toggle-switch ' + (learning.sounds ? 'on' : '')} aria-pressed={learning.sounds} onClick={() => onUpdate({ sounds: !learning.sounds })}><span /></button></div>
        <div className="setting-row"><div className="setting-icon"><Languages size={17} /></div><div className="setting-copy"><strong>Language preference</strong><small>App labels and supported tutor explanations</small></div><div className="language-choice"><button type="button" className={learning.language === 'English' ? 'selected' : ''} onClick={() => onUpdate({ language: 'English' })}>EN</button><button type="button" className={learning.language === 'Hindi' ? 'selected' : ''} onClick={() => onUpdate({ language: 'Hindi' })}>हि</button></div></div>
        <div className="setting-row"><div className="setting-icon"><ClockIcon /></div><div className="setting-copy"><strong>Daily study goal</strong><small>{learning.dailyGoalMinutes} minutes per day</small></div><select className="compact-setting-select" aria-label="Daily study goal" value={learning.dailyGoalMinutes} onChange={(event) => onUpdate({ dailyGoalMinutes: Number(event.target.value) })}><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="20">20 min</option><option value="30">30 min</option><option value="45">45 min</option></select></div>
      </section>

      <section className="panel settings-panel">
        <div className="section-heading"><div><span className="eyebrow">YOUR DEVICE</span><h3>Data and privacy</h3></div><ShieldCheck size={18} className="muted-icon" /></div>
        <div className="data-action-list">
          <button type="button" className="data-action" onClick={onExport}><Download size={16} /><span><strong>Export learning backup</strong><small>Download progress, preferences and activity history as JSON.</small></span></button>
          <button type="button" className="data-action" onClick={() => fileInput.current?.click()}><Upload size={16} /><span><strong>Restore a backup</strong><small>Import a previously exported Conceptify JSON backup.</small></span></button>
          <input ref={fileInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={(event) => { onImport(event.target.files?.[0]); event.target.value = ''; }} />
          <button type="button" className="data-action danger-action" onClick={onDeleteData}><Trash2 size={16} /><span><strong>Delete local learning data</strong><small>Remove saved progress from this browser and device.</small></span></button>
        </div>
        <p className="privacy-note"><ShieldCheck size={15} /> Learning records are stored locally in this browser using IndexedDB with a localStorage fallback. No account service or cloud sync is connected.</p>
      </section>

      <section className="panel achievements-panel">
        <div className="section-heading"><div><span className="eyebrow">MILESTONES</span><h3>Achievements</h3></div><Award size={18} className="muted-icon" /></div>
        <div className="achievement-grid">{achievements.map((item) => <div className={'achievement-card ' + (item.isUnlocked ? 'unlocked' : 'locked')} key={item.id}><span className="achievement-icon">{item.icon}</span><strong>{item.title}</strong><small>{item.description}</small><span className="achievement-status">{item.isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span></div>)}</div>
      </section>
    </div>
  );
}

function ClockIcon() {
  return <span className="clock-symbol">◷</span>;
}
