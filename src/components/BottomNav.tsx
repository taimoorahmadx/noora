import { Home, CalendarCheck2, HeartHandshake, LucideIcon } from 'lucide-react';
import { AppTab, usePlanner } from '../context/PlannerContext';

const TABS: { id: AppTab; label: string; Icon: LucideIcon }[] = [
  { id: 'ibadah', label: 'Worship', Icon: HeartHandshake },
  { id: 'continuity', label: 'Home', Icon: Home },
  { id: 'qada', label: 'Make-Up', Icon: CalendarCheck2 },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = usePlanner();

  return (
    <nav className="bottom-nav" aria-label="Primary Navigation">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
