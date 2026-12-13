import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Palette,
  Settings,
  Shield,
  Star,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { ActivityLog, AnalyticsSummary, ContactMessage, ProjectRating } from '../types';
import { INITIAL_ANALYTICS } from '../config/defaults';
import { fetchAllAdminRatings, fetchAllMessages, fetchAnalyticsAndLogs } from '../services/portfolioService';
import { OverviewTab } from './tabs/OverviewTab';
import { ProfileTab } from './tabs/ProfileTab';
import { ProjectsTab } from './tabs/ProjectsTab';
import { CategoriesTab } from './tabs/CategoriesTab';
import { RatingsTab } from './tabs/RatingsTab';
import { MessagesTab } from './tabs/MessagesTab';
import { AppearanceTab } from './tabs/AppearanceTab';
import { AnalyticsTab } from './tabs/AnalyticsTab';
import { SettingsTab } from './tabs/SettingsTab';
import { AccountTab } from './tabs/AccountTab';

type AdminTabId =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'categories'
  | 'ratings'
  | 'messages'
  | 'appearance'
  | 'analytics'
  | 'settings'
  | 'account';

const TABS: Array<{ id: AdminTabId; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
  { id: 'profile', label: 'Profile', icon: <User size={16} /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban size={16} /> },
  { id: 'categories', label: 'Categories', icon: <Layers size={16} /> },
  { id: 'ratings', label: 'Ratings', icon: <Star size={16} /> },
  { id: 'messages', label: 'Messages', icon: <Mail size={16} /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={16} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
  { id: 'account', label: 'Admin Account', icon: <Shield size={16} /> }
];

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { profile, settings, themes, categories, projects, refresh } = usePortfolio();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [ratings, setRatings] = useState<ProjectRating[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(INITIAL_ANALYTICS);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const loadAdminExtras = async () => {
    const [r, m, a] = await Promise.all([
      fetchAllAdminRatings(),
      fetchAllMessages(),
      fetchAnalyticsAndLogs()
    ]);
    setRatings(r);
    setMessages(m);
    setAnalytics(a.analytics);
    setLogs(a.logs);
  };

  useEffect(() => {
    loadAdminExtras();
  }, []);

  const refreshAll = async () => {
    await refresh();
    await loadAdminExtras();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingInline: 6 }}>
          <img src={settings.logoUrl} alt="Studio" style={{ height: 34 }} />
        </div>

        <nav className="admin-nav-list" aria-label="Admin Sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" className="btn-secondary-outline" style={{ justifyContent: 'center', fontSize: 13 }}>
            <ExternalLink size={14} /> View Public Site
          </Link>
          <button
            type="button"
            className="btn-secondary-outline"
            style={{ justifyContent: 'center', fontSize: 13 }}
            onClick={async () => {
              await logout();
              navigate('/admin/login');
            }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{TABS.find((t) => t.id === activeTab)?.label}</h1>
            <span style={{ fontSize: 13, color: 'var(--color-muted)' }}>
              Almuthanna Bahareth Portfolio Management System
            </span>
          </div>
        </div>

        {user?.isDemoMode && (
          <div className="demo-banner">
            <span>
              <strong>Local Demo Preview Mode:</strong> Changes persist in browser <code>localStorage</code> for inspection.
              Configure Firebase credentials in <code>.env</code> for live Firestore, Storage & Auth persistence.
            </span>
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewTab
            projects={projects}
            categories={categories}
            ratings={ratings}
            messages={messages}
            analytics={analytics}
            logs={logs}
          />
        )}
        {activeTab === 'profile' && <ProfileTab profile={profile} onSaved={refreshAll} />}
        {activeTab === 'projects' && (
          <ProjectsTab projects={projects} categories={categories} onRefresh={refreshAll} />
        )}
        {activeTab === 'categories' && <CategoriesTab categories={categories} onRefresh={refreshAll} />}
        {activeTab === 'ratings' && (
          <RatingsTab ratings={ratings} projects={projects} onRefresh={refreshAll} />
        )}
        {activeTab === 'messages' && <MessagesTab messages={messages} onRefresh={refreshAll} />}
        {activeTab === 'appearance' && (
          <AppearanceTab themes={themes} settings={settings} projects={projects} onRefresh={refreshAll} />
        )}
        {activeTab === 'analytics' && <AnalyticsTab analytics={analytics} projects={projects} />}
        {activeTab === 'settings' && <SettingsTab settings={settings} onRefresh={refreshAll} />}
        {activeTab === 'account' && <AccountTab />}
      </main>
    </div>
  );
};
