import React, { useState } from 'react';
import { Database, Save } from 'lucide-react';
import { Language, SiteSettings } from '../../types';
import { useToast } from '../../context/ToastContext';
import { saveSettings, seedInitialFirebaseContent } from '../../services/portfolioService';
import { isFirebaseConfigured } from '../../firebase/client';

interface SettingsTabProps {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onRefresh }) => {
  const { notify } = useToast();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings(form);
      await onRefresh();
      notify('Website settings saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Website SEO, Language & Controls</h3>
          <button type="submit" className="btn" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="field-group">
            <label>Website Title (English)</label>
            <input
              className="field-input"
              value={form.siteTitle.en}
              onChange={(e) => setForm({ ...form, siteTitle: { ...form.siteTitle, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Website Title (Arabic)</label>
            <input
              dir="rtl"
              className="field-input"
              value={form.siteTitle.ar}
              onChange={(e) => setForm({ ...form, siteTitle: { ...form.siteTitle, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Meta Description (English)</label>
            <textarea
              className="field-textarea"
              value={form.siteDescription.en}
              onChange={(e) =>
                setForm({ ...form, siteDescription: { ...form.siteDescription, en: e.target.value } })
              }
            />
          </div>
          <div className="field-group">
            <label>Meta Description (Arabic)</label>
            <textarea
              dir="rtl"
              className="field-textarea"
              value={form.siteDescription.ar}
              onChange={(e) =>
                setForm({ ...form, siteDescription: { ...form.siteDescription, ar: e.target.value } })
              }
            />
          </div>
          <div className="field-group">
            <label>Footer Tagline (EN)</label>
            <input
              className="field-input"
              value={form.tagline.en}
              onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Footer Tagline (AR)</label>
            <input
              dir="rtl"
              className="field-input"
              value={form.tagline.ar}
              onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Copyright Notice (EN)</label>
            <input
              className="field-input"
              value={form.copyrightText.en}
              onChange={(e) => setForm({ ...form, copyrightText: { ...form.copyrightText, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Copyright Notice (AR)</label>
            <input
              dir="rtl"
              className="field-input"
              value={form.copyrightText.ar}
              onChange={(e) => setForm({ ...form, copyrightText: { ...form.copyrightText, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Default Website Language</label>
            <select
              className="field-select"
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as Language })}
            >
              <option value="en">English (LTR)</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </div>
          <div className="field-group">
            <label>Showreel Video URL (MP4 / WebM)</label>
            <input
              className="field-input"
              value={form.showreelVideoUrl}
              onChange={(e) => setForm({ ...form, showreelVideoUrl: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            />
            Enable Maintenance Mode (public visitors see maintenance screen)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.analyticsEnabled}
              onChange={(e) => setForm({ ...form, analyticsEnabled: e.target.checked })}
            />
            Enable Privacy-Respecting Analytics Tracking
          </label>
        </div>
      </div>

      {isFirebaseConfigured && (
        <div className="admin-panel">
          <h3 style={{ marginTop: 0 }}>Initialize Firestore Starter Content</h3>
          <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>
            Populate Firestore with the default profile, 8 portfolio categories, theme presets, and sample works.
          </p>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={async () => {
              await seedInitialFirebaseContent();
              await onRefresh();
              notify('Starter content seeded to Firestore.', 'success');
            }}
          >
            <Database size={15} /> Seed Starter Data to Firestore
          </button>
        </div>
      )}
    </form>
  );
};
