import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

interface Appointment {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  location: string;
}

const AppointmentsTab: React.FC = () => {
  const { api } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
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

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="tab-panel">
      <form onSubmit={handleAddAppointment} className="add-form appointment-form">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Appointment title..."
          required
        />
        <textarea
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Notes (optional)"
          rows={2}
        />
        <input
          type="datetime-local"
          value={newStartTime}
          onChange={(e) => setNewStartTime(e.target.value)}
          required
        />
        <input
          type="datetime-local"
          value={newEndTime}
          onChange={(e) => setNewEndTime(e.target.value)}
        />
        <input
          type="text"
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
          placeholder="Location (optional)"
        />
        <button type="submit">Add Appointment</button>
      </form>

      <div className="items-list">
        {appointments.length === 0 ? (
          <p className="empty-message">No appointments scheduled</p>
        ) : (
          appointments.map((apt) => (
            <div key={apt.id} className="item appointment-item">
              <div className="item-header">
                <span className="item-name">{apt.title}</span>
                <button onClick={() => handleDelete(apt.id)} className="delete-btn">
                  ✕
                </button>
              </div>
              <div className="item-info">
                <span className="appointment-time">
                  📅 {new Date(apt.start_time).toLocaleString()}
                </span>
                {apt.location && <span className="appointment-location">📍 {apt.location}</span>}
                {apt.description && <p className="appointment-description">{apt.description}</p>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AppointmentsTab;
