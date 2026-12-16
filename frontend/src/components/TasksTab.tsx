import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PlusIcon, CloseIcon, TrashIcon, CalendarIcon } from './Icons';
import '../styles/components.css';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  due_date: string;
  completed: boolean;
}

const priorities = ['Low', 'Medium', 'High'];

const formatDue = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

const TasksTab: React.FC = () => {
  const { api } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDueDate, setNewDueDate] = useState('');

  useEffect(() => {
    fetchTasks();
  }, [api]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/api/tasks');
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      await api.post('/api/tasks', {
        title: newTitle,
        description: newDescription,
        priority: newPriority,
        due_date: newDueDate,
      });
      setNewTitle('');
      setNewDescription('');
      setNewPriority('Medium');
      setNewDueDate('');
      setShowForm(false);
      fetchTasks();
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.patch(`/api/tasks/${id}/toggle`);
      fetchTasks();
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/api/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  if (loading) return <div className="loading">Loading…</div>;

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const renderTask = (task: Task) => (
    <li key={task.id} className={`item ${task.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => handleToggle(task.id)}
        aria-label={`Mark ${task.title} as ${task.completed ? 'pending' : 'done'}`}
      />
      <div className="item-info">
        <span className="item-name">{task.title}</span>
        {task.description && <p className="task-description">{task.description}</p>}
        <span className="item-meta">
          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
          {task.due_date && (
            <span className="item-detail with-icon">
              <CalendarIcon size={14} />
              {formatDue(task.due_date)}
            </span>
          )}
        </span>
      </div>
      <button onClick={() => handleDelete(task.id)} className="delete-btn" aria-label={`Delete ${task.title}`}>
        <TrashIcon size={18} />
      </button>
    </li>
  );

  return (
    <div className="tab-panel">
      <div className="toolbar">
        <span className="toolbar-meta">{pending.length} pending</span>
        <button className={`btn btn-sm ${showForm ? 'btn-ghost' : 'btn-primary'}`} onClick={() => setShowForm((v) => !v)}>
          {showForm ? <CloseIcon size={16} /> : <PlusIcon size={16} />}
          {showForm ? 'Close' : 'Add task'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddTask} className="add-form">
          <div className="field">
            <label htmlFor="t-title">Task</label>
            <input id="t-title" type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="What needs doing?" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="t-desc">Notes <span className="optional">optional</span></label>
            <textarea id="t-desc" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={2} placeholder="Add details" />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="t-pri">Priority</label>
              <select id="t-pri" value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                {priorities.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="t-due">Due date <span className="optional">optional</span></label>
              <input id="t-due" type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Add task</button>
        </form>
      )}

      <section className="items-section">
        <h2 className="section-title">Pending <span className="count-pill">{pending.length}</span></h2>
        {pending.length === 0 ? (
          <p className="empty-message">You're all caught up.</p>
        ) : (
          <ul className="items-list">{pending.map(renderTask)}</ul>
        )}
      </section>

      {completed.length > 0 && (
        <section className="items-section">
          <h2 className="section-title">Completed <span className="count-pill">{completed.length}</span></h2>
          <ul className="items-list">{completed.map(renderTask)}</ul>
        </section>
      )}
    </div>
  );
};

export default TasksTab;
