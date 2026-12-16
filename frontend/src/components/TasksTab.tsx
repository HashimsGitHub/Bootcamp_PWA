import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  due_date: string;
  completed: boolean;
}

const TasksTab: React.FC = () => {
  const { api } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDueDate, setNewDueDate] = useState('');

  const priorities = ['Low', 'Medium', 'High'];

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

  if (loading) return <div className="loading">Loading...</div>;

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const getPriorityClass = (priority: string) => {
    return `priority-${priority.toLowerCase()}`;
  };

  return (
    <div className="tab-panel">
      <form onSubmit={handleAddTask} className="add-form">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a task..."
          required
        />
        <textarea
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
        />
        <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={newDueDate}
          onChange={(e) => setNewDueDate(e.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="items-section">
        <h3>Pending ({pending.length})</h3>
        <div className="items-list">
          {pending.length === 0 ? (
            <p className="empty-message">No pending tasks</p>
          ) : (
            pending.map((task) => (
              <div key={task.id} className={`item task-item ${getPriorityClass(task.priority)}`}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task.id)}
                />
                <span className="item-info">
                  <span className="item-name">{task.title}</span>
                  {task.due_date && (
                    <span className="item-detail">
                      📅 {new Date(task.due_date).toLocaleDateString()}
                    </span>
                  )}
                  <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {task.priority}
                  </span>
                  {task.description && <p className="task-description">{task.description}</p>}
                </span>
                <button onClick={() => handleDelete(task.id)} className="delete-btn">
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {completed.length > 0 && (
        <div className="items-section">
          <h3>Completed ({completed.length})</h3>
          <div className="items-list">
            {completed.map((task) => (
              <div key={task.id} className="item task-item completed">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task.id)}
                />
                <span className="item-info">
                  <span className="item-name">{task.title}</span>
                  {task.due_date && (
                    <span className="item-detail">
                      📅 {new Date(task.due_date).toLocaleDateString()}
                    </span>
                  )}
                </span>
                <button onClick={() => handleDelete(task.id)} className="delete-btn">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksTab;
