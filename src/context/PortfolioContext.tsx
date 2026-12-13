import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Category, ProfileData, Project, SiteSettings, ThemePreset } from '../types';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_THEME_PRESETS,
  DEMO_CATEGORIES,
  DEMO_PROJECTS
} from '../config/defaults';
import { fetchBootstrapData, trackAnalyticsEvent } from '../services/portfolioService';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { useLanguage } from './LanguageContext';
import { initFirebaseAnalyticsIfConsented } from '../firebase/client';

interface PortfolioContextValue {
  loading: boolean;
  profile: ProfileData;
  settings: SiteSettings;
  themes: ThemePreset[];
  categories: Category[];
  projects: Project[];
  savedProjectIds: string[];
  toggleSaveProject: (projectId: string) => void;
  refresh: () => Promise<void>;
}

const SAVED_KEY = 'ab_saved_projects';
const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { applyTokens } = useTheme();
  const { setLang } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [themes, setThemes] = useState<ThemePreset[]>(DEFAULT_THEME_PRESETS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [savedProjectIds, setSavedProjectIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBootstrapData(Boolean(user?.isAdmin));
      setProfile(data.profile);
      setSettings(data.settings);
      setThemes(data.themes);
      setCategories(data.categories);
      setProjects(data.projects);

      const activeTheme = data.themes.find((t) => t.id === data.settings.activeThemeId) || data.themes[0];
      if (activeTheme) applyTokens(activeTheme.tokens);

      if (!localStorage.getItem('ab_portfolio_lang')) {
        setLang(data.settings.defaultLanguage);
      }

      if (data.settings.faviconUrl) {
        let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = data.settings.faviconUrl;
      }

      await initFirebaseAnalyticsIfConsented(data.settings.analyticsEnabled);
    } catch (error) {
      console.warn('Unable to reach Firestore backend; falling back to local defaults.', error);
      setProfile(DEFAULT_PROFILE);
      setSettings(DEFAULT_SETTINGS);
      setThemes(DEFAULT_THEME_PRESETS);
      setCategories(DEMO_CATEGORIES.filter((c) => c.isVisible));
      setProjects(DEMO_PROJECTS.filter((p) => p.isPublished));
    } finally {
      setLoading(false);
    }
  }, [user?.isAdmin, applyTokens, setLang]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!settings.analyticsEnabled) return;
    if (sessionStorage.getItem('ab_visit_tracked')) return;
    sessionStorage.setItem('ab_visit_tracked', '1');
    const isReturning = localStorage.getItem('ab_returning_visitor');
    localStorage.setItem('ab_returning_visitor', '1');
    trackAnalyticsEvent(isReturning ? 'site_visit' : 'unique_visit');
  }, [settings.analyticsEnabled]);

  const toggleSaveProject = (projectId: string) => {
    setSavedProjectIds((prev) => {
      const next = prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId];
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <PortfolioContext.Provider
      value={{
        loading,
        profile,
        settings,
        themes,
        categories,
        projects,
        savedProjectIds,
        toggleSaveProject,
        refresh
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
