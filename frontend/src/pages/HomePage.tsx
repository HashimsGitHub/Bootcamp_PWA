import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GroceryTab from '../components/GroceryTab';
import AppointmentsTab from '../components/AppointmentsTab';
import TasksTab from '../components/TasksTab';
import { HomeIcon, CartIcon, CalendarIcon, CheckCircleIcon, LogoutIcon } from '../components/Icons';
import { APP_NAME } from '../config';
import '../styles/components.css';
import '../styles/home.css';

type TabKey = 'home' | 'grocery' | 'appointments' | 'tasks';

const TABS: { key: TabKey; label: string; title: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: 'home', label: 'Home', title: 'Overview', Icon: HomeIcon },
  { key: 'grocery', label: 'Grocery', title: 'Grocery list', Icon: CartIcon },
  { key: 'appointments', label: 'Calendar', title: 'Appointments', Icon: CalendarIcon },
  { key: 'tasks', label: 'Tasks', title: 'Tasks', Icon: CheckCircleIcon },
];

// Uses the device's local clock (e.g. the phone's time), so the greeting
// follows whatever timezone the user is in.
const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning !';
  if (hour < 18) return 'Good Afternoon !';
  return 'Good Evening !';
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
            <span className="brand-name">{APP_NAME}</span>
          </div>
          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
            <span className="user-name">Hi! {user?.username}</span>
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
              <p className="page-subtitle">Your Home at a Glance</p>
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

  const toBuy: number = dashboard?.groceryToBuy ?? 0;
  const appointments: number = dashboard?.appointments ?? 0;
  const pending: number = dashboard?.tasksPending ?? 0;

  const stats: { tab: TabKey; label: string; value: number; detail: string; Icon: React.FC<{ size?: number }>; tone: string }[] = [
    { tab: 'grocery', label: 'Grocery', value: toBuy, detail: toBuy === 1 ? 'item to buy' : 'items to buy', Icon: CartIcon, tone: 'tone-a' },
    { tab: 'appointments', label: 'Calendar', value: appointments, detail: appointments === 1 ? 'appointment' : 'appointments', Icon: CalendarIcon, tone: 'tone-b' },
    { tab: 'tasks', label: 'Tasks', value: pending, detail: pending === 1 ? 'task pending' : 'tasks pending', Icon: CheckCircleIcon, tone: 'tone-c' },
  ];

  return (
    <>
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
    <TodaySummary onNavigate={onNavigate} />
    </>
  );
};

interface SummaryGrocery { id: number; item: string; quantity: string; purchased: number }
interface SummaryAppointment { id: number; title: string; start_time: string; location: string }
interface SummaryTask { id: number; title: string; priority: string; due_date: string; completed: number }

const pad = (n: number) => String(n).padStart(2, '0');
const localDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const TodaySummary: React.FC<{ onNavigate: (tab: TabKey) => void }> = ({ onNavigate }) => {
  const { api } = useAuth();
  const [data, setData] = useState<{ grocery: SummaryGrocery[]; appointments: SummaryAppointment[]; tasks: SummaryTask[] } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/api/grocery'), api.get('/api/appointments'), api.get('/api/tasks')])
      .then(([g, a, t]) => setData({ grocery: g.data.items, appointments: a.data.appointments, tasks: t.data.tasks }))
      .catch((error) => {
        console.error('Failed to fetch today summary:', error);
        setFailed(true);
      });
  }, [api]);

  if (failed) return null;
  if (!data) return <div className="loading">Loading…</div>;

  // Uses the device's local date, so "today" follows the phone's timezone.
  const today = localDateKey(new Date());
  // Groceries have no date, so we show everything still to buy.
  const grocery = data.grocery.filter((g) => !g.purchased);
  const appointments = data.appointments.filter((a) => a.start_time.slice(0, 10) === today);
  const tasks = data.tasks.filter((t) => t.due_date && (t.due_date === today || (t.due_date < today && !t.completed)));

  const time = (value: string) =>
    new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <section className="today">
      <h2 className="today-title">Today's Summary</h2>

      <div className="today-card">
        <button className="today-head" onClick={() => onNavigate('appointments')}>
          <CalendarIcon size={18} /> Appointments <span className="count-pill">{appointments.length}</span>
        </button>
        {appointments.length === 0 ? (
          <p className="today-empty">Nothing scheduled today</p>
        ) : (
          <ul className="today-list">
            {appointments.map((a) => (
              <li key={a.id}>
                <span>{a.title}</span>
                <span className="today-meta">{time(a.start_time)}{a.location ? ` · ${a.location}` : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="today-card">
        <button className="today-head" onClick={() => onNavigate('tasks')}>
          <CheckCircleIcon size={18} /> Tasks <span className="count-pill">{tasks.length}</span>
        </button>
        {tasks.length === 0 ? (
          <p className="today-empty">No tasks due today</p>
        ) : (
          <ul className="today-list">
            {tasks.map((t) => (
              <li key={t.id} className={t.completed ? 'done' : ''}>
                <span>{t.title}</span>
                <span className="today-meta">
                  {t.completed ? 'Done' : t.due_date < today ? 'Overdue' : t.priority}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="today-card">
        <button className="today-head" onClick={() => onNavigate('grocery')}>
          <CartIcon size={18} /> Groceries to buy <span className="count-pill">{grocery.length}</span>
        </button>
        {grocery.length === 0 ? (
          <p className="today-empty">Nothing to buy</p>
        ) : (
          <ul className="today-list">
            {grocery.map((g) => (
              <li key={g.id}>
                <span>{g.item}</span>
                {g.quantity && <span className="today-meta">{g.quantity}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default HomePage;
