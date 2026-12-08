import { useState } from 'react';
import { Vault, Eye, EyeOff } from 'lucide-react';
import { useAuth } from './auth-context';
import { getSettings } from '../data/store';

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10,
  background: '#0d1526', border: '1px solid #1e2d45',
  color: '#e2e8f0', fontFamily: "'Sora', sans-serif", fontSize: 14,
  outline: 'none', marginTop: 6, transition: 'border-color .2s',
};

export default function LoginPage() {
  const { login } = useAuth();
  const settings = getSettings();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email.trim(), password);
      if (!result.ok) setError(result.error);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0f1e',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Sora', sans-serif", padding: 16,
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(250,74,104,0.1) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(180,65,91,0.07) 0%, transparent 50%)',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16, background: '#fa4a68',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', boxShadow: '0 0 0 8px rgba(250,74,104,0.12)',
          }}>
            <Vault size={26} color="#fff" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>ClubVault</h1>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>{settings.clubName}</p>
        </div>

        <form onSubmit={handleSubmit} style={{
          background: '#111827', border: '1px solid #1e2d45',
          borderRadius: 18, padding: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginBottom: 6 }}>Sign in to your account</h2>
          <p style={{ fontSize: 12, color: '#64748b', marginBottom: 22 }}>Use your ClubVault account email and password.</p>

          <label style={{ display: 'block', marginBottom: 18 }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Email</span>
            <input
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={{ display: 'block', marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Password</span>
            <div style={{ position: 'relative' }}>
              <input
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={event => setPassword(event.target.value)}
                style={{ ...inputStyle, paddingRight: 44 }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(show => !show)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          {error && (
            <div role="alert" style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8, padding: '9px 12px', marginBottom: 16, fontSize: 12, color: '#ef4444',
            }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '12px 0', borderRadius: 10, border: 'none',
            background: loading ? '#622838' : '#fa4a68', color: '#fff',
            fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 14,
            cursor: loading ? 'not-allowed' : 'pointer', transition: 'background .2s',
          }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
