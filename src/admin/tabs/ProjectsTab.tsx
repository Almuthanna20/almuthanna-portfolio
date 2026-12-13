import React, { useMemo, useState } from 'react';
import { Copy, Edit2, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  AspectRatioOption,
  Category,
  ImageFitOption,
  Project,
  ProjectDisplaySize,
  ProjectMediaType
} from '../../types';
import { useToast } from '../../context/ToastContext';
import { deleteProject, upsertProject } from '../../services/portfolioService';
import { uploadMediaFile } from '../../services/storageService';
import { slugify } from '../../utils/formatters';
import { makeSvgArtwork } from '../../utils/artwork';

interface ProjectsTabProps {
  projects: Project[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

const createEmptyProject = (defaultCategoryId: string, nextOrder: number): Project => ({
  id: `proj-${Date.now()}`,
  slug: '',
  title: { en: '', ar: '' },
  shortDescription: { en: '', ar: '' },
  fullDescription: { en: '', ar: '' },
  objectives: { en: '', ar: '' },
  designProcess: { en: '', ar: '' },
  finalResult: { en: '', ar: '' },
  categoryId: defaultCategoryId,
  mediaType: 'IMAGE',
  coverImageUrl: makeSvgArtwork('NEW WORK', 'CREATIVE PORTFOLIO', '#123b19', '#111822', '#ffa500'),
  imageFit: 'cover',
  aspectRatio: 'auto',
  gallery: [],
  videos: [],
  softwareUsed: ['Adobe Photoshop'],
  tags: [],
  creationDate: new Date().toISOString().slice(0, 10),
  isFeatured: false,
  isPublished: true,
  ratingsEnabled: true,
  displayOrder: nextOrder,
  displaySize: 'auto',
  viewCount: 0,
  ratingSummary: { average: 0, count: 0, distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 } },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ projects, categories, onRefresh }) => {
  const { notify } = useToast();
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [externalVideoUrl, setExternalVideoUrl] = useState('');

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const activeCategory = editing ? catMap.get(editing.categoryId) : undefined;

  const handleCategoryChange = (categoryId: string) => {
    if (!editing) return;
    const cat = catMap.get(categoryId);
    let nextMediaType: ProjectMediaType = editing.mediaType;
    if (cat?.contentType === 'IMAGE') nextMediaType = 'IMAGE';
    if (cat?.contentType === 'VIDEO') nextMediaType = 'VIDEO';
    setEditing({ ...editing, categoryId, mediaType: nextMediaType });
  };

  const handleCoverUpload = async (file: File) => {
    if (!editing) return;
    try {
      setUploadProgress(0);
      const url = await uploadMediaFile(file, 'portfolio', 'image', setUploadProgress);
      setEditing({ ...editing, coverImageUrl: url });
      notify('Cover image uploaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleGalleryUpload = async (files: FileList) => {
    if (!editing) return;
    try {
      const added = [];
      for (const file of Array.from(files)) {
        setUploadProgress(0);
        const url = await uploadMediaFile(file, 'portfolio', 'image', setUploadProgress);
        added.push({ id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, url });
      }
      setEditing({ ...editing, gallery: [...editing.gallery, ...added] });
      notify(`Uploaded ${added.length} gallery image(s).`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gallery upload failed.', 'error');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleVideoUpload = async (file: File) => {
    if (!editing) return;
    try {
      setUploadProgress(0);
      const url = await uploadMediaFile(file, 'portfolio', 'video', setUploadProgress);
      setEditing({
        ...editing,
        videos: [
          ...editing.videos,
          { id: `vid-${Date.now()}`, url, posterUrl: editing.coverImageUrl, sourceType: 'upload' }
        ]
      });
      notify('Video uploaded successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Video upload failed.', 'error');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const prepared: Project = {
        ...editing,
        slug: editing.slug.trim() || slugify(editing.title.en || editing.id)
      };
      await upsertProject(prepared);
      await onRefresh();
      setEditing(null);
      notify('Project saved successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (proj: Project) => {
    const copy: Project = {
      ...proj,
      id: `proj-${Date.now()}`,
      slug: `${proj.slug}-copy-${Date.now().toString().slice(-4)}`,
      title: { en: `${proj.title.en} (Copy)`, ar: `${proj.title.ar} (نسخة)` },
      isPublished: false,
      viewCount: 0,
      ratingSummary: { average: 0, count: 0, distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 } },
      createdAt: new Date().toISOString()
    };
    await upsertProject(copy);
    await onRefresh();
    notify('Project duplicated as draft.', 'success');
  };

  const togglePublish = async (proj: Project) => {
    await upsertProject({ ...proj, isPublished: !proj.isPublished });
    await onRefresh();
    notify(proj.isPublished ? 'Project moved to drafts.' : 'Project published.', 'info');
  };

  return (
    <div>
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Projects ({projects.length})</h3>
          <button
            type="button"
            className="btn"
            onClick={() => setEditing(createEmptyProject(categories[0]?.id || 'cat-social', projects.length + 1))}
          >
            <Plus size={15} /> Add Project
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Category</th>
                <th>Type</th>
                <th>Status</th>
                <th>Order</th>
                <th>Views</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={p.coverImageUrl}
                        alt={p.title.en}
                        style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover' }}
                      />
                      <div>
                        <strong>{p.title.en}</strong>
                        <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{p.title.ar}</div>
                      </div>
                    </div>
                  </td>
                  <td>{catMap.get(p.categoryId)?.name.en || 'Uncategorized'}</td>
                  <td>
                    <span className="status-badge">{p.mediaType}</span>
                  </td>
                  <td>
                    <span className={`status-badge ${p.isPublished ? 'green' : 'orange'}`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="tabular-nums">{p.displayOrder}</td>
                  <td className="tabular-nums">{p.viewCount}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="icon-action-btn" title="Edit" onClick={() => setEditing(p)}>
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title={p.isPublished ? 'Hide' : 'Publish'}
                        onClick={() => togglePublish(p)}
                      >
                        {p.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button type="button" className="icon-action-btn" title="Duplicate" onClick={() => handleDuplicate(p)}>
                        <Copy size={14} />
                      </button>
                      <button type="button" className="icon-action-btn" title="Delete" onClick={() => setDeleteTarget(p)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={handleSaveProject}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0 }}>{editing.title.en || 'Project Editor'}</h3>
              <button type="button" className="lightbox-tool-btn" onClick={() => setEditing(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-form-grid">
              <div className="field-group">
                <label>Title (English)</label>
                <input
                  className="field-input"
                  required
                  value={editing.title.en}
                  onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })}
                />
              </div>
              <div className="field-group">
                <label>Title (Arabic)</label>
                <input
                  dir="rtl"
                  className="field-input"
                  required
                  value={editing.title.ar}
                  onChange={(e) => setEditing({ ...editing, title: { ...editing.title, ar: e.target.value } })}
                />
              </div>

              <div className="field-group">
                <label>Category (Content Type: {activeCategory?.contentType || 'MIXED'})</label>
                <select
                  className="field-select"
                  value={editing.categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.en} ({c.contentType})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label>Project Media Type</label>
                <select
                  className="field-select"
                  value={editing.mediaType}
                  disabled={activeCategory?.contentType === 'IMAGE' || activeCategory?.contentType === 'VIDEO'}
                  onChange={(e) => setEditing({ ...editing, mediaType: e.target.value as ProjectMediaType })}
                >
                  <option value="IMAGE">IMAGE</option>
                  <option value="VIDEO">VIDEO</option>
                </select>
              </div>

              <div className="field-group">
                <label>Image Display Fit</label>
                <select
                  className="field-select"
                  value={editing.imageFit}
                  onChange={(e) => setEditing({ ...editing, imageFit: e.target.value as ImageFitOption })}
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain (No Cropping)</option>
                  <option value="original">Original Ratio</option>
                </select>
              </div>

              <div className="field-group">
                <label>Aspect Ratio</label>
                <select
                  className="field-select"
                  value={editing.aspectRatio}
                  onChange={(e) => setEditing({ ...editing, aspectRatio: e.target.value as AspectRatioOption })}
                >
                  {['auto', '1:1', '4:5', '3:4', '16:9', '9:16', '3:2', '2:3'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label>Editorial Grid Presentation Size</label>
                <select
                  className="field-select"
                  value={editing.displaySize || 'auto'}
                  onChange={(e) => setEditing({ ...editing, displaySize: e.target.value as ProjectDisplaySize })}
                >
                  <option value="auto">Auto (Curated Editorial Rhythm)</option>
                  <option value="featured-large">Large Feature Spotlight</option>
                  <option value="horizontal-wide">Medium Horizontal Panel</option>
                  <option value="vertical-tall">Tall Vertical Presentation</option>
                  <option value="compact">Compact Tile</option>
                </select>
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="field-group">
                <label>Short Description (EN)</label>
                <textarea
                  className="field-textarea"
                  value={editing.shortDescription.en}
                  onChange={(e) =>
                    setEditing({ ...editing, shortDescription: { ...editing.shortDescription, en: e.target.value } })
                  }
                />
              </div>
              <div className="field-group">
                <label>Short Description (AR)</label>
                <textarea
                  dir="rtl"
                  className="field-textarea"
                  value={editing.shortDescription.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, shortDescription: { ...editing.shortDescription, ar: e.target.value } })
                  }
                />
              </div>
              <div className="field-group">
                <label>Full Description (EN)</label>
                <textarea
                  className="field-textarea"
                  value={editing.fullDescription.en}
                  onChange={(e) =>
                    setEditing({ ...editing, fullDescription: { ...editing.fullDescription, en: e.target.value } })
                  }
                />
              </div>
              <div className="field-group">
                <label>Full Description (AR)</label>
                <textarea
                  dir="rtl"
                  className="field-textarea"
                  value={editing.fullDescription.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, fullDescription: { ...editing.fullDescription, ar: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="field-group">
                <label>Cover / Poster Image</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img
                    src={editing.coverImageUrl}
                    alt="Cover"
                    style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover' }}
                  />
                  <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Upload Cover
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleCoverUpload(f);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="field-group">
                <label>Creation Date & Order</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="date"
                    className="field-input"
                    value={editing.creationDate}
                    onChange={(e) => setEditing({ ...editing, creationDate: e.target.value })}
                  />
                  <input
                    type="number"
                    className="field-input"
                    value={editing.displayOrder}
                    onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                    style={{ width: 90 }}
                  />
                </div>
              </div>
            </div>

            {uploadProgress !== null && (
              <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--color-accent)' }}>
                Uploading media: {uploadProgress}%
              </div>
            )}

            {editing.mediaType === 'IMAGE' ? (
              <div className="field-group">
                <label>Additional Gallery Images ({editing.gallery.length})</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  {editing.gallery.map((g) => (
                    <div key={g.id} style={{ position: 'relative' }}>
                      <img src={g.url} alt="" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({ ...editing, gallery: editing.gallery.filter((item) => item.id !== g.id) })
                        }
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          borderRadius: '50%',
                          width: 20,
                          height: 20,
                          border: 0,
                          background: '#ff4757',
                          color: '#fff',
                          cursor: 'pointer'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Add Images
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={(e) => {
                        if (e.target.files?.length) handleGalleryUpload(e.target.files);
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="field-group">
                <label>Video Files & External Links ({editing.videos.length})</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Upload MP4 / WebM
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleVideoUpload(f);
                      }}
                    />
                  </label>
                  <input
                    className="field-input"
                    placeholder="Or paste YouTube / Vimeo / MP4 URL"
                    value={externalVideoUrl}
                    onChange={(e) => setExternalVideoUrl(e.target.value)}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    onClick={() => {
                      if (!externalVideoUrl.trim()) return;
                      setEditing({
                        ...editing,
                        videos: [
                          ...editing.videos,
                          {
                            id: `vid-${Date.now()}`,
                            url: externalVideoUrl.trim(),
                            posterUrl: editing.coverImageUrl,
                            sourceType: 'external'
                          }
                        ]
                      });
                      setExternalVideoUrl('');
                    }}
                  >
                    Add URL
                  </button>
                </div>
                {editing.videos.map((v) => (
                  <div
                    key={v.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'var(--color-background)',
                      padding: '6px 12px',
                      borderRadius: 10,
                      marginBottom: 6,
                      fontSize: 12
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.url}</span>
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => setEditing({ ...editing, videos: editing.videos.filter((x) => x.id !== v.id) })}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="admin-form-grid">
              <div className="field-group">
                <label>Software Used (comma-separated)</label>
                <input
                  className="field-input"
                  value={editing.softwareUsed.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      softwareUsed: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                />
              </div>
              <div className="field-group">
                <label>Tags (comma-separated)</label>
                <input
                  className="field-input"
                  value={editing.tags.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tags: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, margin: '10px 0 18px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={editing.isPublished}
                  onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                />
                Published
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                />
                Featured on Home
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={editing.ratingsEnabled}
                  onChange={(e) => setEditing({ ...editing, ratingsEnabled: e.target.checked })}
                />
                Allow Visitor Ratings
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary-outline" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: 420 }}>
            <h3 style={{ marginTop: 0 }}>Confirm Project Deletion</h3>
            <p style={{ color: 'var(--color-muted)' }}>
              Delete <strong>{deleteTarget.title.en}</strong> permanently? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary-outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: '#ff4757', borderColor: '#ff4757', color: '#fff' }}
                onClick={async () => {
                  await deleteProject(deleteTarget.id);
                  await onRefresh();
                  setDeleteTarget(null);
                  notify('Project deleted.', 'info');
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
