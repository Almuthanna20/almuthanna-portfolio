import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="ed-subpage-hero" style={{ minHeight: '65vh', paddingTop: 170 }}>
      <div className="ed-container">
        <p className="ed-eyebrow tabular-nums" style={{ fontSize: '1.1rem' }}>
          404
        </p>
        <h1 className="ed-subpage-title">{t.common.notFoundTitle}</h1>
        <p className="ed-subpage-subtitle">{t.common.notFoundDesc}</p>
        <div style={{ marginTop: 26 }}>
          <Link to="/" className="btn-editorial">
            {t.common.goHome}
          </Link>
        </div>
      </div>
    </section>
  );
};
