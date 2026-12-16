import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function OrganizerDashboard() {
  const { user, logout } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', startTime: '', endTime: '' });
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '', conflicts: [] });

  const fetchData = async () => {
    const [mRes, pRes] = await Promise.all([api.get('/meetings'), api.get('/auth/participants')]);
    setMeetings(mRes.data);
    setParticipants(pRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '', conflicts: [] });
    try {
      await api.post('/meetings', {
        ...form,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      });
      setForm({ title: '', description: '', startTime: '', endTime: '' });
      setStatusMsg({ type: 'success', text: 'Meeting created!', conflicts: [] });
      fetchData();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Error creating meeting', conflicts: [] });
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '', conflicts: [] });
    try {
      await api.post(`/meetings/${selectedMeetingId}/participants`, {
        participantIds: selectedUserIds,
      });
      setSelectedUserIds([]);
      setStatusMsg({ type: 'success', text: 'Participants assigned successfully!', conflicts: [] });
      fetchData();
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Assignment failed',
        conflicts: err.response?.data?.conflicts || [],
      });
    }
  };

  const toggleParticipant = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div style={{ maxWidth: 850, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Organizer Dashboard ({user?.name})</h2>
        <button onClick={logout} style={{ background: '#475569' }}>Logout</button>
      </div>

      {statusMsg.text && (
        <div style={{ padding: 12, margin: '12px 0', borderRadius: 6, background: statusMsg.type === 'error' ? '#fee2e2' : '#dcfce7', color: statusMsg.type === 'error' ? '#991b1b' : '#166534' }}>
          <strong>{statusMsg.text}</strong>
          {statusMsg.conflicts.length > 0 && (
            <ul style={{ margin: '8px 0 0 0' }}>
              {statusMsg.conflicts.map((c, idx) => (
                <li key={idx}>
                  {c.participantName} already has "{c.conflictingMeetingTitle}" (
                  {new Date(c.startTime).toLocaleString()} – {new Date(c.endTime).toLocaleTimeString()})
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        <form onSubmit={handleCreateMeeting} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fff', padding: 18, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: 0 }}>Create Meeting</h3>
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label>Start Time:</label>
          <input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
          <label>End Time:</label>
          <input type="datetime-local" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
          <button type="submit">Create Meeting</button>
        </form>

        <form onSubmit={handleAssign} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fff', padding: 18, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: 0 }}>Assign Participants</h3>
          <select value={selectedMeetingId} onChange={(e) => setSelectedMeetingId(e.target.value)} required>
            <option value="">-- Select Meeting --</option>
            {meetings.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title} ({new Date(m.startTime).toLocaleString()})
              </option>
            ))}
          </select>
          <div style={{ maxHeight: 160, overflowY: 'auto', border: '1px solid #e2e8f0', padding: 8, borderRadius: 6 }}>
            {participants.length === 0 ? (
              <p style={{ margin: 0, color: '#64748b' }}>No participants registered yet.</p>
            ) : (
              participants.map((p) => (
                <label key={p._id} style={{ display: 'block', marginBottom: 6 }}>
                  <input
                    type="checkbox"
                    checked={selectedUserIds.includes(p._id)}
                    onChange={() => toggleParticipant(p._id)}
                  />{' '}
                  {p.name} ({p.email})
                </label>
              ))
            )}
          </div>
          <button type="submit" disabled={!selectedMeetingId || selectedUserIds.length === 0}>
            Assign Selected
          </button>
        </form>
      </div>

      <h3>All Scheduled Meetings</h3>
      {meetings.length === 0 ? (
        <p>No meetings scheduled yet.</p>
      ) : (
        meetings.map((m) => (
          <div key={m._id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, marginBottom: 12 }}>
            <h4 style={{ margin: '0 0 6px 0' }}>{m.title}</h4>
            {m.description && <p style={{ margin: '0 0 8px 0', color: '#475569' }}>{m.description}</p>}
            <p style={{ margin: '0 0 6px 0' }}>
              <strong>Time:</strong> {new Date(m.startTime).toLocaleString()} – {new Date(m.endTime).toLocaleString()}
            </p>
            <p style={{ margin: 0 }}>
              <strong>Participants:</strong>{' '}
              {m.participants.length > 0 ? m.participants.map((p) => p.name).join(', ') : 'None assigned yet'}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
