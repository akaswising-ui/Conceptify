import { useState } from 'react';
import { Bell, Check, ChevronRight, Moon, Palette, Settings2, ShieldCheck, Sparkles, Volume2, Award, Languages, UserRound } from 'lucide-react';
import { achievementCatalog } from '../data.js';

export default function ProfilePage({ learning, t, onUpdate }) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(learning.studentName);

  const saveName = (event) => {
    event.preventDefault();
    const clean = nameDraft.trim().slice(0, 32);
    if (clean) onUpdate({ studentName: clean });
    setEditingName(false);
  };

  const joined = new Date(learning.joinedAt);
  const joinedLabel = Number.isNaN(joined.getTime())
    ? 'Recently joined'
    : joined.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

  const achievements = achievementCatalog.map((item) => ({ ...item, isUnlocked: item.unlocked(learning) }));

  return (
    <div className="profile-page page-stack">
      <section className="profile-hero panel">
        <div className="profile-halo">
          <div className="profile-avatar">{(learning.studentName || 'S').trim().charAt(0).toUpperCase()}</div>
          <span className="avatar-status" />
        </div>
        {editingName ? (
          <form className="name-edit" onSubmit={saveName}>
            <input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={32} aria-label="Student name" autoFocus />
            <button type="submit" aria-label="Save name"><Check size={15} /></button>
          </form>
        ) : (
          <button className="profile-name-button" type="button" onClick={() => setEditingName(true)}>
            <h2>{learning.studentName || 'Student'}</h2><span>Edit name</span>
          </button>
        )}
        <p className="profile-joined">Joined {joinedLabel} · Learning member</p>
        <div className="profile-level"><Sparkles size={13} /> {learning.xp >= 500 ? 'SKILL EXPLORER' : learning.xp >= 100 ? 'RISING LEARNER' : 'NEW EXPLORER'}</div>
      </section>

      <section className="profile-metrics">
        <div className="metric-tile"><strong>{learning.xp}</strong><span>TOTAL XP</span></div>
        <div className="metric-tile"><strong>{learning.streak}</strong><span>DAY STREAK</span></div>
        <div className="metric-tile"><strong>{learning.completedActivities}</strong><span>ACTIVITIES</span></div>
      </section>

      <section className="panel settings-panel">
        <div className="section-heading">
          <div><span className="eyebrow">PERSONALISE YOUR SPACE</span><h3>Settings</h3></div>
          <Settings2 size={18} className="muted-icon" />
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Palette size={17} /></div>
          <div className="setting-copy"><strong>Display theme</strong><small>Deep Space / OLED Black</small></div>
          <button type="button" className={'toggle-switch ' + (learning.theme === 'oled' ? 'on' : '')} aria-pressed={learning.theme === 'oled'} onClick={() => onUpdate({ theme: learning.theme === 'oled' ? 'space' : 'oled' })}><span /></button>
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Bell size={17} /></div>
          <div className="setting-copy"><strong>Notifications</strong><small>Learning reminders on this device</small></div>
          <button type="button" className={'toggle-switch ' + (learning.notifications ? 'on' : '')} aria-pressed={learning.notifications} onClick={() => onUpdate({ notifications: !learning.notifications })}><span /></button>
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Volume2 size={17} /></div>
          <div className="setting-copy"><strong>Sound effects</strong><small>Practice and feedback sounds</small></div>
          <button type="button" className={'toggle-switch ' + (learning.sounds ? 'on' : '')} aria-pressed={learning.sounds} onClick={() => onUpdate({ sounds: !learning.sounds })}><span /></button>
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Languages size={17} /></div>
          <div className="setting-copy"><strong>Language preference</strong><small>App labels and tutor explanations</small></div>
          <div className="language-choice">
            <button type="button" className={learning.language === 'English' ? 'selected' : ''} onClick={() => onUpdate({ language: 'English' })}>EN</button>
            <button type="button" className={learning.language === 'Hindi' ? 'selected' : ''} onClick={() => onUpdate({ language: 'Hindi' })}>हि</button>
          </div>
        </div>
      </section>

      <section className="panel achievements-panel">
        <div className="section-heading">
          <div><span className="eyebrow">MILESTONES</span><h3>Achievements</h3></div>
          <Award size={18} className="muted-icon" />
        </div>
        <div className="achievement-grid">
          {achievements.map((item) => (
            <div className={'achievement-card ' + (item.isUnlocked ? 'unlocked' : 'locked')} key={item.id}>
              <span className="achievement-icon">{item.icon}</span>
              <strong>{item.title}</strong>
              <small>{item.description}</small>
              <span className="achievement-status">{item.isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="privacy-note"><ShieldCheck size={15} /><span>Progress, preferences and chat history are saved in this browser only. No account or cloud sync is configured in this starter build.</span></div>
    </div>
  );
}