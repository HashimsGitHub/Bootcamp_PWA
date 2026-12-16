import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GroceryTab from '../components/GroceryTab';
import AppointmentsTab from '../components/AppointmentsTab';
import TasksTab from '../components/TasksTab';
import { HomeIcon, CartIcon, CalendarIcon, CheckCircleIcon, LogoutIcon } from '../components/Icons';
import '../styles/home.css';

type TabKey = 'home' | 'grocery' | 'appointments' | 'tasks';

const TABS: { key: TabKey; label: string; title: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: 'home', label: 'Home', title: 'Overview', Icon: HomeIcon },
  { key: 'grocery', label: 'Grocery', title: 'Grocery list', Icon: CartIcon },
  { key: 'appointments', label: 'Calendar', title: 'Appointments', Icon: CalendarIcon },
  { key: 'tasks', label: 'Tasks', title: 'Tasks', Icon: CheckCircleIcon },
];

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const HomePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const current = TABS.find((t) => t.key === activeTab)!;

  return (
    <div className="app-shell">
      <header className="app-bar">
        <div className="app-bar-inner">
          <div className="brand">
            <span className="brand-mark">
              <HomeIcon size={18} />
            </span>
            <span className="brand-name">Home Helper</span>
          </div>
          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
            <span className="user-name">{user?.username}</span>
            <button onClick={logout} className="icon-btn" aria-label="Sign out" title="Sign out">
              <LogoutIcon size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="page" key={activeTab}>
        <div className="page-head">
          {activeTab === 'home' ? (
            <>
              <p className="page-eyebrow">{greeting()}</p>
              <h1 className="page-title">{user?.username}</h1>
            </>
          ) : (
            <h1 className="page-title">{current.title}</h1>
          )}
        </div>
        {activeTab === 'home' && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === 'grocery' && <GroceryTab />}
        {activeTab === 'appointments' && <AppointmentsTab />}
        {activeTab === 'tasks' && <TasksTab />}
      </main>

      <nav className="bottom-nav" aria-label="Primary">
        <div className="bottom-nav-inner">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              className={`nav-tab ${activeTab === key ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
              aria-current={activeTab === key ? 'page' : undefined}
            >
              <Icon size={22} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

const Dashboard: React.FC<{ onNavigate: (tab: TabKey) => void }> = ({ onNavigate }) => {
  const { api } = useAuth();
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/api/dashboard');
        setDashboard(response.data.dashboard);
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [api]);

  if (loading) return <div className="loading">Loading…</div>;

  const toBuy = dashboard?.groceries?.filter((g: any) => !g.purchased).length || 0;
  const appointments = dashboard?.appointments?.length || 0;
  const pending = dashboard?.tasks?.filter((t: any) => !t.completed).length || 0;

  const stats: { tab: TabKey; label: string; value: number; detail: string; Icon: React.FC<{ size?: number }>; tone: string }[] = [
    { tab: 'grocery', label: 'Grocery', value: toBuy, detail: toBuy === 1 ? 'item to buy' : 'items to buy', Icon: CartIcon, tone: 'tone-a' },
    { tab: 'appointments', label: 'Calendar', value: appointments, detail: appointments === 1 ? 'appointment' : 'appointments', Icon: CalendarIcon, tone: 'tone-b' },
    { tab: 'tasks', label: 'Tasks', value: pending, detail: pending === 1 ? 'task pending' : 'tasks pending', Icon: CheckCircleIcon, tone: 'tone-c' },
  ];

  return (
    <div className="dashboard">
      {stats.map(({ tab, label, value, detail, Icon, tone }) => (
        <button key={tab} className={`stat-card ${tone}`} onClick={() => onNavigate(tab)}>
          <span className="stat-icon">
            <Icon size={20} />
          </span>
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
          <span className="stat-detail">{detail}</span>
        </button>
      ))}
    </div>
  );
};

export default HomePage;
