import React, { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { changeAdminPassword } from '../../services/authService';

export const AccountTab: React.FC = () => {
  const { user, isFirebaseConfigured } = useAuth();
  const { notify } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify('New password must be at least 8 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      notify('Administrator password updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-panel">
      <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
        <ShieldCheck size={18} color="var(--color-accent)" />
        Administrator Account
      </h3>

      <div style={{ marginBottom: 20, fontSize: 14 }}>
        <p style={{ margin: '0 0 6px' }}>
          <strong>Signed-in Email:</strong> {user?.email}
        </p>
        <p style={{ margin: '0 0 6px' }}>
          <strong>Authorization Mode:</strong>{' '}
          {user?.isDemoMode ? 'Local Demo Preview (No Firebase backend)' : 'Firebase Auth Custom Claim (admin: true)'}
        </p>
      </div>

      {isFirebaseConfigured && !user?.isDemoMode ? (
        <form onSubmit={handlePasswordChange} style={{ maxWidth: 420 }}>
          <h4 style={{ marginBottom: 10 }}>Change Password</h4>
          <div className="field-group">
            <label>Current Password</label>
            <input
              type="password"
              className="field-input"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label>New Password (min 8 chars)</label>
            <input
              type="password"
              className="field-input"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={saving}>
            <KeyRound size={15} /> {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      ) : (
        <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>
          Password management is available once live Firebase Authentication is configured.
        </p>
      )}
    </div>
  );
};
