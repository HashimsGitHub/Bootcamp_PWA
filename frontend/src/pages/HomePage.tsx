import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GroceryTab from '../components/GroceryTab';
import AppointmentsTab from '../components/AppointmentsTab';
import TasksTab from '../components/TasksTab';
import '../styles/home.css';

const HomePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'grocery' | 'appointments' | 'tasks'>('home');

  return (
    <div className="home-container">
      <header className="app-header">
        <h1>HOME<span style={{ color: "var(--magenta)", WebkitTextFillColor: "var(--magenta)" }}>//</span>HELPER</h1>
        <div className="user-info">
          <span>Welcome, {user?.username}</span>
          <button onClick={logout} className="logout-btn">Sign Out</button>
        </div>
      </header>

      <nav className="tab-navigation">
        <button
          className={`nav-tab ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          Home
        </button>
        <button
          className={`nav-tab ${activeTab === 'grocery' ? 'active' : ''}`}
          onClick={() => setActiveTab('grocery')}
        >
          🛒 Grocery
        </button>
        <button
          className={`nav-tab ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          📅 Appointments
        </button>
        <button
          className={`nav-tab ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          ✓ Tasks
        </button>
      </nav>

      <main className="tab-content">
        {activeTab === 'home' && <Dashboard />}
        {activeTab === 'grocery' && <GroceryTab />}
        {activeTab === 'appointments' && <AppointmentsTab />}
        {activeTab === 'tasks' && <TasksTab />}
      </main>
    </div>
  );
};

const Dashboard: React.FC = () => {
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

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <h2>🛒 Grocery Items</h2>
        <p className="count">{dashboard?.groceries?.length || 0} items</p>
        <p className="detail">
          {dashboard?.groceries?.filter((g: any) => !g.purchased).length || 0} to buy
        </p>
      </div>

      <div className="dashboard-card">
        <h2>📅 Appointments</h2>
        <p className="count">{dashboard?.appointments?.length || 0} upcoming</p>
      </div>

      <div className="dashboard-card">
        <h2>✓ Tasks</h2>
        <p className="count">{dashboard?.tasks?.length || 0} total</p>
        <p className="detail">
          {dashboard?.tasks?.filter((t: any) => !t.completed).length || 0} pending
        </p>
      </div>
    </div>
  );
};

export default HomePage;
