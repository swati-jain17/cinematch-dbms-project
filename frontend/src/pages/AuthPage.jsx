import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { KeyRound, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login({ email, password });
        navigate(loggedUser.role === 'admin' ? '/admin' : '/');
      } else {
        await register({ name, email, password });
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="container section" style={{ maxWidth: '500px' }}>
      <motion.div className="panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span className="eyebrow">
            <KeyRound size={14} /> Member Access
          </span>
          <h1 className="display-title" style={{ fontSize: '2.4rem', marginTop: '0.4rem' }}>
            {mode === 'login' ? 'Welcome Back' : 'Join CineMatch'}
          </h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.4rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-gold' : 'btn-ghost'}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            <LogIn size={14} /> Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-gold' : 'btn-ghost'}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            <UserPlus size={14} /> Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'register' && (
            <div className="field-group">
              <label className="field-label" htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                className="input"
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="auth-pass">Password</label>
            <input
              id="auth-pass"
              className="input"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-gold" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.6rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)'
          }}
        >
          <div style={{ marginBottom: '0.55rem', color: 'var(--text-muted)' }}>
            Quick Demo Accounts (for evaluation):
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => fillDemo('user@cinematch.local', 'User@123')}
            >
              Demo User
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => fillDemo('admin@cinematch.local', 'Admin@123')}
            >
              Demo Admin
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
