import { useState } from 'react';
import { Save, Trash2, KeyRound } from 'lucide-react';
import { getSettings, saveSettings, getBudget, saveBudget, EXPENSE_CATEGORIES } from '../data/store';
import { supabase } from '../supabase';
import Card from '../components/Card';

export default function SettingsPage() {
  const [settings, setSettings]   = useState(getSettings());
  const [budget, setBudget]       = useState(getBudget());
  const [saved, setSaved]         = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');
  const handleSave = () => {
    saveSettings(settings);
    saveBudget(budget);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePassSave = async () => {
    setPassError('');
    if (newPassword.length < 8) {
      setPassError('Use a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('The passwords do not match.');
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPassError(`Password update failed: ${error.message}`);
        return;
      }

      setNewPassword('');
      setConfirmPassword('');
      setPassSaved(true);
      setTimeout(() => setPassSaved(false), 2000);
    } catch (error) {
      setPassError(`Password update failed: ${error.message}`);
    }
  };

  const clearData = async () => {
    if (confirm('⚠️ This will delete ALL transactions permanently. Cannot be undone. Continue?')) {
      try {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
        if (error) {
          alert('Error deleting: ' + error.message);
        } else {
          alert('All transactions deleted successfully.');
        }
      } catch (err) {
        alert('Something went wrong: ' + err.message);
      }
    }
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: 8,
    background: 'var(--bg)', border: '1px solid var(--border)',
    color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13,
    outline: 'none', marginTop: 6
  };

  return (
    <div style={{ padding: 'clamp(14px, 4vw, 28px)', flex: 1, maxWidth: 720 }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Settings</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Admin access — configure ClubVault</p>
      </div>

      {/* Club info */}
      <Card className="fade-up-2" style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 18 }}>Club Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            { key: 'clubName',   label: 'Club Name'       },
            { key: 'treasurer',  label: 'Treasurer Name'  },
            { key: 'currency',   label: 'Currency Symbol' },
            { key: 'fiscalYear', label: 'Fiscal Year'     },
            { key: 'email',      label: 'Contact Email', full: true },
          ].map(f => (
            <label key={f.key} style={{ gridColumn: f.full ? '1/-1' : undefined }}>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{f.label}</span>
              <input
                value={settings[f.key] || ''}
                onChange={e => setSettings(s => ({ ...s, [f.key]: e.target.value }))}
                style={inputStyle}
              />
            </label>
          ))}
        </div>
        <button onClick={handleSave} style={{
          marginTop: 18, display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 18px', borderRadius: 9, border: 'none',
          background: saved ? 'var(--success)' : 'var(--primary)',
          color: '#fff', cursor: 'pointer', fontFamily: 'var(--font)',
          fontWeight: 600, fontSize: 13, transition: 'background .3s'
        }}>
          <Save size={14} /> {saved ? 'Saved!' : 'Save Club Info'}
        </button>
      </Card>

      {/* Account password */}
      <Card className="fade-up-3" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
          <KeyRound size={16} color="var(--primary)" />
          <h3 style={{ fontSize: 14, fontWeight: 600 }}>Change Your Password</h3>
        </div>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 18 }}>
          Update the password for your signed-in account. This does not change another user’s password.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <label style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              style={inputStyle}
            />
          </label>
          <label style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              style={inputStyle}
            />
          </label>
        </div>

        {passError && (
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--danger)', background: 'rgba(239,68,68,0.1)', padding: '8px 12px', borderRadius: 8 }}>
            {passError}
          </div>
        )}

        <button onClick={handlePassSave} style={{
          marginTop: 16, display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 18px', borderRadius: 9, border: 'none',
          background: passSaved ? 'var(--success)' : '#1e3a5f',
          color: '#fff', cursor: 'pointer', fontFamily: 'var(--font)',
          fontWeight: 600, fontSize: 13, transition: 'background .3s'
        }}>
          <KeyRound size={14} /> {passSaved ? 'Password Updated!' : 'Update Password'}
        </button>
      </Card>

      {/* Budget */}
      <Card className="fade-up-3" style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Category Budgets</h3>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
          Monthly budget targets for expense categories (0 = no limit).
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {EXPENSE_CATEGORIES.map(cat => (
            <label key={cat}>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{cat}</span>
              <input
                type="number"
                value={budget[cat] || 0}
                onChange={e => setBudget(b => ({ ...b, [cat]: parseFloat(e.target.value) || 0 }))}
                style={inputStyle}
              />
            </label>
          ))}
        </div>
        <button onClick={handleSave} style={{
          marginTop: 16, display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 18px', borderRadius: 9, border: 'none',
          background: saved ? 'var(--success)' : 'var(--primary)',
          color: '#fff', cursor: 'pointer', fontFamily: 'var(--font)',
          fontWeight: 600, fontSize: 13
        }}>
          <Save size={14} /> Save Budgets
        </button>
      </Card>

      {/* Danger zone */}
      <Card style={{ border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.04)' }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--danger)', marginBottom: 6 }}>Danger Zone</h3>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
          Permanently delete all transaction records. This cannot be undone.
        </p>
        <button onClick={clearData} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 16px', borderRadius: 9,
          border: '1px solid var(--danger)', background: 'none',
          color: 'var(--danger)', cursor: 'pointer',
          fontFamily: 'var(--font)', fontSize: 13
        }}>
          <Trash2 size={14} /> Clear All Transaction Data
        </button>
      </Card>
    </div>
  );
}
