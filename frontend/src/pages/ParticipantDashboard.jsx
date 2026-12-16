import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ParticipantDashboard() {
  const { user, logout } = useAuth();
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    api.get('/meetings/my').then((res) => setMeetings(res.data));
  }, []);

  return (
    <div style={{ maxWidth: 750, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Assigned Meetings ({user?.name})</h2>
        <button onClick={logout} style={{ background: '#475569' }}>Logout</button>
      </div>

      {meetings.length === 0 ? (
        <p>You have no scheduled meetings yet.</p>
      ) : (
        meetings.map((m) => (
          <div key={m._id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 6px 0' }}>{m.title}</h4>
            {m.description && <p style={{ margin: '0 0 8px 0', color: '#475569' }}>{m.description}</p>}
            <p style={{ margin: '0 0 6px 0' }}>
              <strong>Time:</strong> {new Date(m.startTime).toLocaleString()} – {new Date(m.endTime).toLocaleString()}
            </p>
            <p style={{ margin: 0 }}><strong>Organizer:</strong> {m.organizer?.name}</p>
          </div>
        ))
      )}
    </div>
  );
}
