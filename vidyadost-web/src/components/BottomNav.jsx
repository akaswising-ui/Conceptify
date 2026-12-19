import { BarChart3, BookOpen, Home, UserRound } from 'lucide-react';

const tabs = [
  { id: 'home', key: 'home', icon: Home },
  { id: 'analysis', key: 'analysis', icon: BarChart3 },
  { id: 'courses', key: 'courses', icon: BookOpen },
  { id: 'profile', key: 'profile', icon: UserRound }
];

export default function BottomNav({ activeTab, onChange, t }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={'nav-item' + (active ? ' active' : '')}
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(tab.id)}
          >
            <span className="nav-icon"><Icon size={19} strokeWidth={active ? 2.4 : 1.8} /></span>
            <span>{t(tab.key)}</span>
          </button>
        );
      })}
    </nav>
  );
}