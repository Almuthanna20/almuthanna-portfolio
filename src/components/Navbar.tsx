import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Globe, Menu, Shield, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import { getLocalized } from '../utils/formatters';

export const Navbar: React.FC = () => {
  const { lang, t, toggleLang } = useLanguage();
  const { profile, settings } = usePortfolio();
  const { isAuthorizedAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/about', label: t.nav.about },
    { to: '/portfolio', label: t.nav.portfolio },
    { to: '/contact', label: t.nav.contact }
  ];

  return (
    <header className={`ed-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="ed-header-inner">
        {/* Zone 1: Brand Identity */}
        <Link to="/" className="ed-brand" aria-label={getLocalized(profile.fullName, lang)}>
          <img
            src={settings.logoUrl}
            alt={getLocalized(profile.fullName, lang)}
            referrerPolicy="no-referrer"
            className="ed-brand-logo"
          />
          <span className="ed-brand-name">{getLocalized(profile.fullName, lang)}</span>
        </Link>

        {/* Zone 2: Clean Typographic Navigation */}
        <nav className="ed-nav-links" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `ed-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthorizedAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `ed-nav-link ed-nav-admin ${isActive ? 'active' : ''}`}
            >
              <Shield size={13} />
              <span>{t.nav.admin}</span>
            </NavLink>
          )}
        </nav>

        {/* Zone 3: Minimal Text Actions */}
        <div className="ed-nav-actions">
          <button
            type="button"
            className="ed-lang-toggle"
            onClick={toggleLang}
            aria-label="Switch Language"
          >
            <Globe size={14} />
            <span>{t.nav.language}</span>
          </button>

          <Link to="/contact" className="ed-header-cta">
            <span>{t.nav.signIn}</span>
            <ArrowUpRight size={14} />
          </Link>

          <button
            type="button"
            className="ed-mobile-trigger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="ed-mobile-drawer"
            aria-label="Mobile Navigation"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `ed-mobile-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthorizedAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `ed-mobile-link ed-nav-admin ${isActive ? 'active' : ''}`}
              >
                <Shield size={15} />
                <span>{t.nav.admin}</span>
              </NavLink>
            )}

            <div className="ed-mobile-drawer-footer">
              <button
                type="button"
                className="btn-editorial-outline"
                onClick={() => {
                  toggleLang();
                  setMenuOpen(false);
                }}
              >
                <Globe size={15} />
                <span>{t.nav.language}</span>
              </button>
              <Link to="/contact" className="btn-editorial" onClick={() => setMenuOpen(false)}>
                {t.nav.signIn}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
