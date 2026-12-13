import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Share2, Shield, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getLocalized } from '../utils/formatters';
import { trackAnalyticsEvent } from '../services/portfolioService';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, settings, categories } = usePortfolio();
  const { isAuthorizedAdmin } = useAuth();
  const { notify } = useToast();
  const [hoverStar, setHoverStar] = useState(0);
  const [ratedScore, setRatedScore] = useState<number>(() => {
    const val = Number(localStorage.getItem('ab_site_rated') || 0);
    return Number.isNaN(val) ? 0 : val;
  });

  const handleSiteRate = async (score: number) => {
    if (ratedScore > 0) {
      notify(t.footer.rateThanks, 'info');
      return;
    }
    setRatedScore(score);
    localStorage.setItem('ab_site_rated', String(score));
    await trackAnalyticsEvent('site_rating', undefined, score);
    notify(t.footer.rateThanks, 'success');
  };

  const handleSharePortfolio = async () => {
    const url = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({
          title: getLocalized(settings.siteTitle, lang),
          text: getLocalized(settings.siteDescription, lang),
          url
        });
        return;
      } catch {
        // clipboard fallback
      }
    }
    await navigator.clipboard.writeText(url);
    notify(t.footer.shareSuccess, 'success');
  };

  return (
    <footer className="ed-footer">
      <div className="ed-container">
        <div className="ed-footer-grid">
          <div className="ed-footer-brand-col">
            <Link to="/" className="ed-footer-logo-wrap">
              <img
                src={settings.logoUrl}
                alt={getLocalized(profile.fullName, lang)}
                referrerPolicy="no-referrer"
                className="ed-footer-logo"
              />
            </Link>
            <p className="ed-footer-tagline">{getLocalized(settings.tagline, lang)}</p>

            <div className="ed-footer-rating" role="group" aria-label={t.footer.rateUs}>
              <span className="ed-footer-rating-label">
                {ratedScore > 0 ? t.footer.rateThanks : t.footer.rateUs}
              </span>
              <div className="ed-footer-stars">
                {[1, 2, 3, 4, 5].map((s) => {
                  const active = s <= (hoverStar || ratedScore);
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`ed-star-btn ${active ? 'active' : ''}`}
                      onMouseEnter={() => setHoverStar(s)}
                      onMouseLeave={() => setHoverStar(0)}
                      onClick={() => handleSiteRate(s)}
                      aria-label={`${s} stars`}
                    >
                      <Star size={15} fill={active ? 'currentColor' : 'none'} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ed-footer-links-col">
            <div className="ed-footer-col-title">{t.nav.portfolio}</div>
            <nav className="ed-footer-nav" aria-label="Footer Navigation">
              <Link to="/">{t.nav.home}</Link>
              <Link to="/about">{t.nav.about}</Link>
              <Link to="/portfolio">{t.nav.portfolio}</Link>
              <Link to="/contact">{t.nav.contact}</Link>
              {isAuthorizedAdmin && (
                <Link to="/admin" className="ed-footer-admin-link">
                  <Shield size={13} />
                  <span>{t.nav.admin}</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="ed-footer-links-col">
            <div className="ed-footer-col-title">{t.home.categoriesTitle}</div>
            <div className="ed-footer-nav">
              {categories.slice(0, 6).map((cat) => (
                <Link key={cat.id} to={`/portfolio/category/${cat.slug}`}>
                  {getLocalized(cat.name, lang)}
                </Link>
              ))}
            </div>
          </div>

          <div className="ed-footer-connect-col">
            <div className="ed-footer-col-title">{t.contact.directChannels}</div>
            <div className="ed-footer-connect-links">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              {profile.phones[0] && (
                <a href={`tel:${profile.phones[0].replace(/\s+/g, '')}`} dir="ltr">
                  {profile.phones[0]}
                </a>
              )}
              <div className="ed-footer-socials">
                {profile.socialLinks.map((soc) => (
                  <a key={soc.id} href={soc.url} target="_blank" rel="noreferrer">
                    <span>{soc.label}</span>
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            </div>

            <div className="ed-footer-actions">
              <Link to="/contact" className="btn-editorial">
                {t.footer.btnContact}
              </Link>
              <button type="button" className="editorial-text-link ed-footer-share-link" onClick={handleSharePortfolio}>
                <Share2 size={14} />
                <span>{t.footer.btnShare}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="ed-footer-bottom">
          <span>{getLocalized(settings.copyrightText, lang)}</span>
          <span className="ed-footer-location">{getLocalized(profile.location, lang)}</span>
        </div>
      </div>
    </footer>
  );
};
