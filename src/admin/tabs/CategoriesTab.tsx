import React, { useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import { Category, CategoryContentType } from '../../types';
import { useToast } from '../../context/ToastContext';
import { deleteCategoryWithReassign, upsertCategory } from '../../services/portfolioService';
import { uploadMediaFile } from '../../services/storageService';
import { slugify } from '../../utils/formatters';
import { makeSvgArtwork } from '../../utils/artwork';

interface CategoriesTabProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
}

const createEmptyCategory = (nextOrder: number): Category => ({
  id: `cat-${Date.now()}`,
  name: { en: '', ar: '' },
  description: { en: '', ar: '' },
  slug: '',
  contentType: 'IMAGE',
  thumbnailUrl: makeSvgArtwork('CATEGORY', 'PORTFOLIO SECTION', '#135213', '#111822', '#ffa500'),
  order: nextOrder,
  isVisible: true,
  isFeatured: false,
  viewCount: 0,
  createdAt: new Date().toISOString()
});

export const CategoriesTab: React.FC<CategoriesTabProps> = ({ categories, onRefresh }) => {
  const { notify } = useToast();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignId, setReassignId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const handleThumbUpload = async (file: File) => {
    if (!editing) return;
    try {
      const url = await uploadMediaFile(file, 'categories', 'image');
      setEditing({ ...editing, thumbnailUrl: url });
      notify('Category thumbnail uploaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const prepared: Category = {
        ...editing,
        slug: editing.slug.trim() || slugify(editing.name.en || editing.id)
      };
      await upsertCategory(prepared);
      await onRefresh();
      setEditing(null);
      notify('Category saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (cat: Category) => {
    await upsertCategory({ ...cat, isVisible: !cat.isVisible });
    await onRefresh();
    notify(cat.isVisible ? 'Category hidden.' : 'Category visible.', 'info');
  };

  return (
    <div>
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Dynamic Categories ({categories.length})</h3>
          <button type="button" className="btn" onClick={() => setEditing(createEmptyCategory(categories.length + 1))}>
            <Plus size={15} /> Create Category
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Slug</th>
                <th>Content Type</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={cat.thumbnailUrl}
                        alt={cat.name.en}
                        style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }}
                      />
                      <div>
                        <strong>{cat.name.en}</strong>
                        <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{cat.name.ar}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 12 }}>{cat.slug}</td>
                  <td>
                    <span className="status-badge orange">{cat.contentType}</span>
                  </td>
                  <td className="tabular-nums">{cat.order}</td>
                  <td>
                    <span className={`status-badge ${cat.isVisible ? 'green' : 'red'}`}>
                      {cat.isVisible ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="icon-action-btn" onClick={() => setEditing(cat)}>
                        <Edit2 size={14} />
                      </button>
                      <button type="button" className="icon-action-btn" onClick={() => toggleVisibility(cat)}>
                        {cat.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => {
                          setDeleteTarget(cat);
                          const alt = categories.find((c) => c.id !== cat.id);
                          setReassignId(alt ? alt.id : '');
                        }}
                      >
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
          <form className="modal-card" onSubmit={handleSave}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{editing.name.en || 'Category Editor'}</h3>
              <button type="button" className="lightbox-tool-btn" onClick={() => setEditing(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-form-grid">
              <div className="field-group">
                <label>Name (English)</label>
                <input
                  className="field-input"
                  required
                  value={editing.name.en}
                  onChange={(e) => setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })}
                />
              </div>
              <div className="field-group">
                <label>Name (Arabic)</label>
                <input
                  dir="rtl"
                  className="field-input"
                  required
                  value={editing.name.ar}
                  onChange={(e) => setEditing({ ...editing, name: { ...editing.name, ar: e.target.value } })}
                />
              </div>
              <div className="field-group">
                <label>Description (English)</label>
                <textarea
                  className="field-textarea"
                  value={editing.description.en}
                  onChange={(e) =>
                    setEditing({ ...editing, description: { ...editing.description, en: e.target.value } })
                  }
                />
              </div>
              <div className="field-group">
                <label>Description (Arabic)</label>
                <textarea
                  dir="rtl"
                  className="field-textarea"
                  value={editing.description.ar}
                  onChange={(e) =>
                    setEditing({ ...editing, description: { ...editing.description, ar: e.target.value } })
                  }
                />
              </div>
              <div className="field-group">
                <label>Content Type</label>
                <select
                  className="field-select"
                  value={editing.contentType}
                  onChange={(e) => setEditing({ ...editing, contentType: e.target.value as CategoryContentType })}
                >
                  <option value="IMAGE">IMAGE</option>
                  <option value="VIDEO">VIDEO</option>
                  <option value="MIXED">MIXED</option>
                </select>
              </div>
              <div className="field-group">
                <label>URL Slug & Order</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    className="field-input"
                    placeholder="auto-generated"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  />
                  <input
                    type="number"
                    className="field-input"
                    value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                    style={{ width: 90 }}
                  />
                </div>
              </div>
            </div>

            <div className="field-group">
              <label>Thumbnail Image</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img
                  src={editing.thumbnailUrl}
                  alt="Thumbnail"
                  style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }}
                />
                <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload Thumbnail
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleThumbUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 18, marginBottom: 18 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                />
                Visible
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                />
                Featured
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary-outline" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: 460 }}>
            <h3 style={{ marginTop: 0 }}>Delete Category: {deleteTarget.name.en}</h3>
            <p style={{ color: 'var(--color-muted)' }}>
              Choose how to handle projects currently inside this category:
            </p>
            <div className="field-group">
              <label>Reassign Projects To</label>
              <select className="field-select" value={reassignId} onChange={(e) => setReassignId(e.target.value)}>
                <option value="">Preserve as hidden drafts (Uncategorized)</option>
                {categories
                  .filter((c) => c.id !== deleteTarget.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.en}
                    </option>
                  ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary-outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: '#ff4757', borderColor: '#ff4757', color: '#fff' }}
                onClick={async () => {
                  await deleteCategoryWithReassign(deleteTarget.id, reassignId || null);
                  await onRefresh();
                  setDeleteTarget(null);
                  notify('Category deleted safely.', 'info');
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
