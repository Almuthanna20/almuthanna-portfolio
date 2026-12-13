import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import {
  HeroShowcaseConfig,
  HomeSectionConfig,
  Project,
  ShowcaseTransitionStyle,
  SiteSettings,
  ThemePreset,
  ThemeTokens
} from '../../types';
import { DEFAULT_SHOWCASE_CONFIG, ORIGINAL_DARK_TOKENS } from '../../config/defaults';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { deleteThemePreset, saveSettings, saveThemePreset } from '../../services/portfolioService';
import { uploadMediaFile } from '../../services/storageService';
import { isValidHexColor, slugify } from '../../utils/formatters';

interface AppearanceTabProps {
  themes: ThemePreset[];
  settings: SiteSettings;
  projects: Project[];
  onRefresh: () => Promise<void>;
}

const COLOR_FIELDS: Array<{ key: keyof ThemeTokens; label: string }> = [
  { key: 'colorPrimary', label: 'Studio Emerald Primary' },
  { key: 'colorPrimaryDark', label: 'Hero Gradient Deep Green' },
  { key: 'colorSecondary', label: 'Secondary Brand Green' },
  { key: 'colorAccent', label: 'Accent Gold / Amber' },
  { key: 'colorBackground', label: 'Canvas Background' },
  { key: 'colorSurface', label: 'Editorial Surface' },
  { key: 'colorCardFeatured', label: 'Featured Highlight' },
  { key: 'colorCardHighlight', label: 'Secondary Highlight' },
  { key: 'colorCardArchive', label: 'Archive Surface' },
  { key: 'colorText', label: 'Primary Text' },
  { key: 'colorMuted', label: 'Muted Metadata Text' },
  { key: 'colorButton', label: 'Primary Button' },
  { key: 'colorButtonHover', label: 'Button Hover' },
  { key: 'colorFooter', label: 'Footer Background' },
  { key: 'colorRatingStar', label: 'Rating Star' }
];

const SECTION_LABELS: Record<HomeSectionConfig['id'], string> = {
  hero: 'Hero & Dynamic Work Showcase',
  featuredProjects: 'Featured Works (Asymmetric Editorial Grid)',
  categoriesShowcase: 'Creative Disciplines Index',
  videoShowcase: 'Cinema Showreel Presentation',
  skillsAndStats: 'Studio Philosophy, Portrait & Metrics Bento',
  recentProjects: 'Recent Commissions Row',
  videoGallery: 'Motion & Video Gallery',
  contactCta: 'Contact Call-to-Action'
};

export const AppearanceTab: React.FC<AppearanceTabProps> = ({ themes, settings, projects, onRefresh }) => {
  const { tokens, applyTokens, resetToOriginal } = useTheme();
  const { notify } = useToast();

  const [draftTokens, setDraftTokens] = useState<ThemeTokens>(tokens);
  const [selectedThemeId, setSelectedThemeId] = useState(settings.activeThemeId);
  const [newThemeName, setNewThemeName] = useState('');
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(() => ({
    ...settings,
    showcaseConfig: { ...DEFAULT_SHOWCASE_CONFIG, ...settings.showcaseConfig }
  }));
  const [saving, setSaving] = useState(false);

  const showcaseConfig: HeroShowcaseConfig = draftSettings.showcaseConfig || DEFAULT_SHOWCASE_CONFIG;
  const publishedProjects = useMemo(() => projects.filter((p) => p.isPublished), [projects]);
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const selectedShowcaseProjects = useMemo(
    () =>
      showcaseConfig.projectIds
        .map((id) => projectMap.get(id))
        .filter((p): p is Project => Boolean(p)),
    [showcaseConfig.projectIds, projectMap]
  );

  const availableShowcaseProjects = useMemo(
    () => publishedProjects.filter((p) => !showcaseConfig.projectIds.includes(p.id)),
    [publishedProjects, showcaseConfig.projectIds]
  );

  const updateShowcase = (patch: Partial<HeroShowcaseConfig>) => {
    setDraftSettings((prev) => ({
      ...prev,
      showcaseConfig: { ...(prev.showcaseConfig || DEFAULT_SHOWCASE_CONFIG), ...patch }
    }));
  };

  const moveShowcaseProject = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    const ids = [...showcaseConfig.projectIds];
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    updateShowcase({ projectIds: ids });
  };

  const handleTokenChange = (key: keyof ThemeTokens, val: string) => {
    const next = { ...draftTokens, [key]: val };
    setDraftTokens(next);
    if (isValidHexColor(val) || val.startsWith('rgb')) {
      applyTokens(next);
    }
  };

  const handleSwitchTheme = async (theme: ThemePreset) => {
    setSelectedThemeId(theme.id);
    setDraftTokens(theme.tokens);
    applyTokens(theme.tokens);
    const updatedSettings = { ...draftSettings, activeThemeId: theme.id };
    setDraftSettings(updatedSettings);
    await saveSettings(updatedSettings);
    await onRefresh();
    notify(`Activated theme "${theme.name}".`, 'success');
  };

  const handleSaveThemeTokens = async () => {
    setSaving(true);
    try {
      const current = themes.find((t) => t.id === selectedThemeId) || themes[0];
      await saveThemePreset({ ...current, tokens: draftTokens });
      await saveSettings({ ...draftSettings, activeThemeId: current.id });
      await onRefresh();
      notify('Global colors and visual identity saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save theme.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTheme = async () => {
    if (!newThemeName.trim()) return;
    const id = `${slugify(newThemeName)}-${Date.now().toString().slice(-4)}`;
    const preset: ThemePreset = { id, name: newThemeName.trim(), tokens: draftTokens };
    await saveThemePreset(preset);
    const nextSettings = { ...draftSettings, activeThemeId: id };
    setDraftSettings(nextSettings);
    setSelectedThemeId(id);
    await saveSettings(nextSettings);
    setNewThemeName('');
    await onRefresh();
    notify(`Created and activated "${preset.name}".`, 'success');
  };

  const handleRestoreOriginal = async () => {
    setDraftTokens(ORIGINAL_DARK_TOKENS);
    resetToOriginal();
    const originalPreset = themes.find((t) => t.id === 'original-dark') || {
      id: 'original-dark',
      name: 'Original Dark Identity',
      isDefault: true,
      tokens: ORIGINAL_DARK_TOKENS
    };
    await saveThemePreset({ ...originalPreset, tokens: ORIGINAL_DARK_TOKENS });
    await saveSettings({ ...draftSettings, activeThemeId: originalPreset.id });
    setSelectedThemeId(originalPreset.id);
    await onRefresh();
    notify('Restored original portfolio colors.', 'info');
  };

  const handleBrandingUpload = async (file: File, field: 'logoUrl' | 'faviconUrl' | 'showreelPosterUrl') => {
    const url = await uploadMediaFile(file, 'branding', 'image');
    const updated = { ...draftSettings, [field]: url };
    setDraftSettings(updated);
    await saveSettings(updated);
    await onRefresh();
    notify('Branding asset updated.', 'success');
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const sorted = [...draftSettings.homeSections].sort((a, b) => a.order - b.order);
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    const reordered = copy.map((item, i) => ({ ...item, order: i + 1 }));
    setDraftSettings({ ...draftSettings, homeSections: reordered });
  };

  return (
    <div>
      {/* HERO SHOWCASE MANAGEMENT */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0 }}>Dynamic Hero Showcase Manager</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
              Choose featured projects for the homepage hero stage, arrange their order, and control transition behavior.
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              await saveSettings(draftSettings);
              await onRefresh();
              notify('Hero showcase configuration saved.', 'success');
            }}
          >
            <Save size={14} /> Save Showcase Settings
          </button>
        </div>

        <div className="admin-form-grid" style={{ marginBottom: 16 }}>
          <div className="field-group">
            <label>Transition Style</label>
            <select
              className="field-select"
              value={showcaseConfig.transitionStyle}
              onChange={(e) => updateShowcase({ transitionStyle: e.target.value as ShowcaseTransitionStyle })}
            >
              <option value="zoom-reveal">Editorial Zoom Reveal</option>
              <option value="slide">Directional Slide</option>
              <option value="crossfade">Minimal Crossfade</option>
            </select>
          </div>

          <div className="field-group">
            <label>Rotation Interval (ms)</label>
            <input
              type="number"
              min={2500}
              max={15000}
              step={500}
              className="field-input"
              value={showcaseConfig.intervalMs}
              onChange={(e) => updateShowcase({ intervalMs: Number(e.target.value) || 5500 })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginBottom: 20 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={showcaseConfig.autoRotate}
              onChange={(e) => updateShowcase({ autoRotate: e.target.checked })}
            />
            Enable Automatic Rotation
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={showcaseConfig.pauseOnHover}
              onChange={(e) => updateShowcase({ pauseOnHover: e.target.checked })}
            />
            Pause on Hover
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={showcaseConfig.showIndicators}
              onChange={(e) => updateShowcase({ showIndicators: e.target.checked })}
            />
            Show Slide Indicators
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>
              Active Showcase Queue ({selectedShowcaseProjects.length})
            </h4>
            {selectedShowcaseProjects.length === 0 ? (
              <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>
                No projects explicitly pinned—showcase falls back automatically to featured published projects.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedShowcaseProjects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      background: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 12,
                      padding: '8px 12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <img
                        src={proj.coverImageUrl}
                        alt={proj.title.en}
                        style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {proj.title.en}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>{proj.mediaType}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="icon-action-btn"
                        aria-label="Move up"
                        onClick={() => moveShowcaseProject(idx, -1)}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        aria-label="Move down"
                        onClick={() => moveShowcaseProject(idx, 1)}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        aria-label="Remove from showcase"
                        onClick={() =>
                          updateShowcase({
                            projectIds: showcaseConfig.projectIds.filter((id) => id !== proj.id)
                          })
                        }
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>
              Add Published Projects ({availableShowcaseProjects.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {availableShowcaseProjects.map((proj) => (
                <div
                  key={proj.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    background: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 12,
                    padding: '8px 12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <img
                      src={proj.coverImageUrl}
                      alt={proj.title.en}
                      style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <span
                      style={{
                        fontSize: 13,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {proj.title.en}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() =>
                      updateShowcase({
                        projectIds: [...showcaseConfig.projectIds, proj.id]
                      })
                    }
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* GLOBAL THEME TOKENS */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0 }}>Global Design System & Color Tokens</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
              Changes preview live across the interface. Save to persist across sessions.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary-outline" onClick={handleRestoreOriginal}>
              <RotateCcw size={14} /> Restore Original Colors
            </button>
            <button type="button" className="btn" onClick={handleSaveThemeTokens} disabled={saving}>
              <Save size={14} /> Save Theme Changes
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          {themes.map((t) => (
            <div key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                className={`category-pill ${selectedThemeId === t.id ? 'active' : ''}`}
                onClick={() => handleSwitchTheme(t)}
              >
                {t.name}
              </button>
              {!t.isDefault && t.id !== 'light-studio' && (
                <button
                  type="button"
                  className="icon-action-btn"
                  title="Delete theme"
                  onClick={async () => {
                    await deleteThemePreset(t.id);
                    await onRefresh();
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
          <input
            className="field-input"
            placeholder="New theme name..."
            value={newThemeName}
            onChange={(e) => setNewThemeName(e.target.value)}
            style={{ maxWidth: 260 }}
          />
          <button type="button" className="btn-secondary-outline" onClick={handleCreateTheme}>
            <Plus size={14} /> Save as New Theme
          </button>
        </div>

        <div className="admin-form-grid">
          {COLOR_FIELDS.map(({ key, label }) => {
            const val = draftTokens[key];
            const pickerSafe = /^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#135213';
            return (
              <div key={key} className="field-group" style={{ marginBottom: 4 }}>
                <label>{label}</label>
                <div className="color-token-row">
                  <input
                    type="color"
                    value={pickerSafe}
                    onChange={(e) => handleTokenChange(key, e.target.value)}
                    aria-label={label}
                  />
                  <input
                    className="field-input"
                    value={val}
                    onChange={(e) => handleTokenChange(key, e.target.value)}
                    style={{ border: 0, padding: '4px 6px' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BRAND ASSETS */}
      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Website Logo, Favicon & Showreel</h3>
        <div className="admin-form-grid">
          <div className="field-group">
            <label>Website Logo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={draftSettings.logoUrl}
                alt="Logo"
                style={{ height: 42, background: '#123b19', padding: 6, borderRadius: 10 }}
              />
              <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleBrandingUpload(f, 'logoUrl');
                  }}
                />
              </label>
            </div>
          </div>

          <div className="field-group">
            <label>Browser Favicon</label>
            <label className="btn-secondary-outline" style={{ cursor: 'pointer', width: 'fit-content' }}>
              <Upload size={14} /> Upload Favicon
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleBrandingUpload(f, 'faviconUrl');
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* HOMEPAGE SECTION ORDERING */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Homepage Section Ordering & Visibility</h3>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              await saveSettings(draftSettings);
              await onRefresh();
              notify('Homepage layout updated.', 'success');
            }}
          >
            <Save size={14} /> Save Layout
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...draftSettings.homeSections]
            .sort((a, b) => a.order - b.order)
            .map((sec, idx) => (
              <div
                key={sec.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--color-background)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 14,
                  padding: '10px 14px'
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) => {
                      const next = draftSettings.homeSections.map((item) =>
                        item.id === sec.id ? { ...item, enabled: e.target.checked } : item
                      );
                      setDraftSettings({ ...draftSettings, homeSections: next });
                    }}
                  />
                  <span>{SECTION_LABELS[sec.id]}</span>
                </label>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="icon-action-btn" onClick={() => moveSection(idx, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="icon-action-btn" onClick={() => moveSection(idx, 1)}>
                    <ArrowDown size={14} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
