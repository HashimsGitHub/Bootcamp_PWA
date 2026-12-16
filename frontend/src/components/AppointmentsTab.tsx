import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PlusIcon, CloseIcon, TrashIcon, ClockIcon, PinIcon } from './Icons';
import '../styles/components.css';

interface Appointment {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  location: string;
}

const formatWhen = (value: string) =>
  new Date(value).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const AppointmentsTab: React.FC = () => {
  const { api } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStartTime, setNewStartTime] = useState('');
  const [newEndTime, setNewEndTime] = useState('');
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [api]);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/api/appointments');
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newStartTime) return;

    try {
      await api.post('/api/appointments', {
        title: newTitle,
        description: newDescription,
        start_time: newStartTime,
        end_time: newEndTime,
        location: newLocation,
      });
      setNewTitle('');
      setNewDescription('');
      setNewStartTime('');
      setNewEndTime('');
      setNewLocation('');
      setShowForm(false);
      fetchAppointments();
    } catch (error) {
      console.error('Failed to add appointment:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await api.delete(`/api/appointments/${id}`);
      fetchAppointments();
    } catch (error) {
      console.error('Failed to delete appointment:', error);
    }
  };

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div className="tab-panel">
      <div className="toolbar">
        <span className="toolbar-meta">{appointments.length} scheduled</span>
        <button className={`btn btn-sm ${showForm ? 'btn-ghost' : 'btn-primary'}`} onClick={() => setShowForm((v) => !v)}>
          {showForm ? <CloseIcon size={16} /> : <PlusIcon size={16} />}
          {showForm ? 'Close' : 'Add appointment'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddAppointment} className="add-form">
          <div className="field">
            <label htmlFor="a-title">Title</label>
            <input id="a-title" type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Dentist" required autoFocus />
          </div>
          <div className="form-row form-row-wide">
            <div className="field">
              <label htmlFor="a-start">Starts</label>
              <input id="a-start" type="datetime-local" value={newStartTime} onChange={(e) => setNewStartTime(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="a-end">Ends <span className="optional">optional</span></label>
              <input id="a-end" type="datetime-local" value={newEndTime} onChange={(e) => setNewEndTime(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="a-loc">Location <span className="optional">optional</span></label>
            <input id="a-loc" type="text" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="Where is it?" />
          </div>
          <div className="field">
            <label htmlFor="a-notes">Notes <span className="optional">optional</span></label>
            <textarea id="a-notes" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={2} placeholder="Add details" />
          </div>
          <button type="submit" className="btn btn-primary btn-block">Add appointment</button>
        </form>
      )}

      <section className="items-section">
        <h2 className="section-title">Scheduled <span className="count-pill">{appointments.length}</span></h2>
        {appointments.length === 0 ? (
          <p className="empty-message">No appointments scheduled.</p>
        ) : (
          <ul className="items-list">
            {appointments.map((apt) => (
              <li key={apt.id} className="item appointment-item">
                <div className="item-info">
                  <span className="item-name">{apt.title}</span>
                  <span className="item-detail with-icon accent">
                    <ClockIcon size={14} />
                    {formatWhen(apt.start_time)}
                  </span>
                  {apt.location && (
                    <span className="item-detail with-icon">
                      <PinIcon size={14} />
                      {apt.location}
                    </span>
                  )}
                  {apt.description && <p className="task-description">{apt.description}</p>}
                </div>
                <button onClick={() => handleDelete(apt.id)} className="delete-btn" aria-label={`Delete ${apt.title}`}>
                  <TrashIcon size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default AppointmentsTab;
