import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, isAuthorizedAdmin, logout } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--color-background)',
          color: 'var(--color-muted)',
          fontSize: 15
        }}
      >
        Verifying studio administrator authorization...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAuthorizedAdmin) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background: 'var(--color-background)',
          color: 'var(--color-text)'
        }}
      >
        <div
          style={{
            width: 'min(440px, 100%)',
            padding: 32,
            borderRadius: 20,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            textAlign: 'center'
          }}
        >
          <ShieldAlert size={36} color="var(--color-accent)" style={{ marginBottom: 14 }} />
          <h1 style={{ margin: '0 0 10px', fontSize: '1.4rem' }}>{t.auth.accessDeniedTitle}</h1>
          <p style={{ margin: '0 0 24px', color: 'var(--color-muted)', fontSize: 14, lineHeight: 1.6 }}>
            {t.auth.accessDeniedDesc}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn-editorial-outline">
              <ArrowLeft size={15} />
              {t.auth.backToSite}
            </Link>
            <button type="button" className="btn-editorial" onClick={() => void logout()}>
              <LogOut size={15} />
              {t.auth.signOutSwitch}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
