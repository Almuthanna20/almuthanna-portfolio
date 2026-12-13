import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export const AdminLoginPage: React.FC = () => {
  const { user, loading, isAuthorizedAdmin, isFirebaseConfigured, login, enterDemoMode, logout } = useAuth();
  const { settings } = usePortfolio();
  const { notify } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && isAuthorizedAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [loading, isAuthorizedAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      notify('Authenticated as administrator.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoEnter = () => {
    enterDemoMode();
    notify('Entered Local Demo Preview Mode.', 'info');
    navigate('/admin', { replace: true });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'radial-gradient(circle at top, rgba(19, 82, 19, 0.22), var(--color-background) 60%)'
      }}
    >
      <div
        style={{
          width: 'min(420px, 100%)',
          padding: 36,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 20
        }}
      >
        <div style={{ marginBottom: 26 }}>
          <img
            src={settings.logoUrl}
            alt="Studio Logo"
            style={{ height: 36, marginBottom: 18, display: 'block' }}
          />
          <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem', fontFamily: 'var(--font-display)' }}>
            {t.auth.portalTitle}
          </h1>
          <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: 14, lineHeight: 1.55 }}>
            {t.auth.portalSubtitle}
          </p>
        </div>

        {!loading && user && !isAuthorizedAdmin && (
          <div
            style={{
              background: 'rgba(255, 71, 87, 0.12)',
              border: '1px solid rgba(255, 71, 87, 0.5)',
              borderRadius: 12,
              padding: 14,
              marginBottom: 18,
              fontSize: 13
            }}
          >
            <p style={{ margin: '0 0 10px' }}>{t.auth.accessDeniedDesc}</p>
            <button
              type="button"
              className="btn-editorial-outline"
              onClick={() => void logout()}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <LogOut size={14} /> {t.auth.signOutSwitch}
            </button>
          </div>
        )}

        {!isFirebaseConfigured && (
          <div
            style={{
              background: 'rgba(255, 165, 0, 0.1)',
              border: '1px solid rgba(255, 165, 0, 0.45)',
              borderRadius: 12,
              padding: 14,
              marginBottom: 20,
              fontSize: 13
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 6 }}>
              <ShieldAlert size={16} color="var(--color-accent)" />
              Local Demo Preview Available
            </div>
            <p style={{ margin: '0 0 12px', color: 'var(--color-muted)', lineHeight: 1.5 }}>
              Configure <code>VITE_FIREBASE_*</code> keys in <code>.env</code> for live Firebase Auth, or preview the
              studio dashboard locally.
            </p>
            <button
              type="button"
              className="btn-editorial"
              onClick={handleDemoEnter}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Open Demo Studio
            </button>
          </div>
        )}

        {error && (
          <div
            style={{
              background: 'rgba(255, 71, 87, 0.14)',
              border: '1px solid #ff4757',
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
              fontSize: 13
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="admin-email">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              className="field-input"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@almuthannabahareth.com"
            />
          </div>

          <div className="field-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="field-input"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-editorial"
            disabled={submitting || !isFirebaseConfigured || loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          >
            {submitting ? <Lock size={15} /> : <LogIn size={15} />}
            {submitting ? 'Verifying...' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 22 }}>
          <Link to="/" className="editorial-text-link" style={{ justifyContent: 'center', fontSize: 13 }}>
            <ArrowLeft size={14} />
            {t.auth.backToSite}
          </Link>
        </div>
      </div>
    </div>
  );
};
