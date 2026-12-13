import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BackToTop } from '../components/BackToTop';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const PublicLayout: React.FC = () => {
  const { settings, loading } = usePortfolio();
  const { isAuthorizedAdmin } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="ed-loading-screen">
        <div className="ed-loading-inner">
          <img src={settings.logoUrl} alt="Loading" style={{ height: 42, marginBottom: 14 }} />
          <p style={{ color: 'var(--color-muted)', margin: 0, fontSize: 14 }}>{t.common.loading}</p>
        </div>
      </div>
    );
  }

  if (settings.maintenanceMode && !isAuthorizedAdmin) {
    return (
      <div className="ed-loading-screen" style={{ padding: 24 }}>
        <div className="surface-panel" style={{ maxWidth: 460, textAlign: 'center' }}>
          <img src={settings.logoUrl} alt="Studio" style={{ height: 42, marginBottom: 16 }} />
          <h1 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>{t.common.maintenanceTitle}</h1>
          <p style={{ color: 'var(--color-muted)', lineHeight: 1.6 }}>{t.common.maintenanceDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
};
