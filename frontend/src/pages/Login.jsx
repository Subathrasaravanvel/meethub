import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate(data.role === 'ORGANIZER' ? '/organizer' : '/participant');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #ec4899 100%)' }}>
      <div style={{ width: '100%', maxWidth: 420, background: '#ffffff', padding: 28, borderRadius: 14, boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0' }}>
        <div style={{ marginBottom: 20, padding: '14px 16px', borderRadius: 10, background: 'linear-gradient(90deg, #eef2ff 0%, #fdf2f8 100%)', border: '1px solid #c7d2fe' }}>
          <div style={{ display: 'inline-block', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#4f46e5', marginBottom: 4 }}>
            Smart Meeting Workspace
          </div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#1e1b4b' }}>MeetHub</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>Sign in to schedule sessions and prevent overlaps.</p>
        </div>

        {error && <p style={{ color: '#dc2626', background: '#fef2f2', padding: '8px 12px', borderRadius: 8, fontSize: 14, marginBottom: 12 }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14 }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14 }}
          />
          <button
            type="submit"
            style={{ marginTop: 4, padding: '11px 14px', borderRadius: 8, border: 'none', background: 'linear-gradient(90deg, #4f46e5 0%, #db2777 100%)', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}
          >
            Sign in to MeetHub
          </button>
        </form>

        <p style={{ marginTop: 16, marginBottom: 0, fontSize: 14, color: '#475569' }}>
          No account? <Link to="/register" style={{ color: '#4f46e5', fontWeight: 600 }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}
