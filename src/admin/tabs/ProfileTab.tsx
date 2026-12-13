import React, { useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { ProfileData } from '../../types';
import { useToast } from '../../context/ToastContext';
import { saveProfile } from '../../services/portfolioService';
import { uploadMediaFile } from '../../services/storageService';

interface ProfileTabProps {
  profile: ProfileData;
  onSaved: () => Promise<void>;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ profile, onSaved }) => {
  const { notify } = useToast();
  const [form, setForm] = useState<ProfileData>(profile);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const handleUploadImage = async (file: File, field: 'profileImageUrl' | 'aboutImageUrl') => {
    try {
      setUploadPct(0);
      const url = await uploadMediaFile(file, 'profile', 'image', setUploadPct);
      setForm((prev) => ({ ...prev, [field]: url }));
      notify('Image uploaded successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadPct(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile(form);
      await onSaved();
      notify('Profile updated and synced to public website.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Personal Branding & Identity</h3>
          <button type="submit" className="btn" disabled={saving}>
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="field-group">
            <label>Full Name (English)</label>
            <input
              className="field-input"
              required
              value={form.fullName.en}
              onChange={(e) => setForm({ ...form, fullName: { ...form.fullName, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Full Name (Arabic)</label>
            <input
              dir="rtl"
              className="field-input"
              required
              value={form.fullName.ar}
              onChange={(e) => setForm({ ...form, fullName: { ...form.fullName, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Professional Title (English)</label>
            <input
              className="field-input"
              required
              value={form.professionalTitle.en}
              onChange={(e) =>
                setForm({ ...form, professionalTitle: { ...form.professionalTitle, en: e.target.value } })
              }
            />
          </div>
          <div className="field-group">
            <label>Professional Title (Arabic)</label>
            <input
              dir="rtl"
              className="field-input"
              required
              value={form.professionalTitle.ar}
              onChange={(e) =>
                setForm({ ...form, professionalTitle: { ...form.professionalTitle, ar: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="admin-form-grid">
          <div className="field-group">
            <label>Short Introduction (English)</label>
            <textarea
              className="field-textarea"
              value={form.shortIntro.en}
              onChange={(e) => setForm({ ...form, shortIntro: { ...form.shortIntro, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Short Introduction (Arabic)</label>
            <textarea
              dir="rtl"
              className="field-textarea"
              value={form.shortIntro.ar}
              onChange={(e) => setForm({ ...form, shortIntro: { ...form.shortIntro, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Biography (English)</label>
            <textarea
              className="field-textarea"
              value={form.biography.en}
              onChange={(e) => setForm({ ...form, biography: { ...form.biography, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Biography (Arabic)</label>
            <textarea
              dir="rtl"
              className="field-textarea"
              value={form.biography.ar}
              onChange={(e) => setForm({ ...form, biography: { ...form.biography, ar: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Detailed Journey (English)</label>
            <textarea
              className="field-textarea"
              value={form.detailedJourney.en}
              onChange={(e) => setForm({ ...form, detailedJourney: { ...form.detailedJourney, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Detailed Journey (Arabic)</label>
            <textarea
              dir="rtl"
              className="field-textarea"
              value={form.detailedJourney.ar}
              onChange={(e) => setForm({ ...form, detailedJourney: { ...form.detailedJourney, ar: e.target.value } })}
            />
          </div>
        </div>

        <div className="admin-form-grid">
          <div className="field-group">
            <label>Hero Profile Image</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <img
                src={form.profileImageUrl}
                alt="Profile preview"
                style={{ width: 56, height: 68, objectFit: 'cover', borderRadius: 12 }}
              />
              <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f, 'profileImageUrl');
                  }}
                />
              </label>
            </div>
            {uploadPct !== null && <small>Uploading: {uploadPct}%</small>}
          </div>

          <div className="field-group">
            <label>About Page Photo</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <img
                src={form.aboutImageUrl}
                alt="About preview"
                style={{ width: 56, height: 68, objectFit: 'cover', borderRadius: 12 }}
              />
              <label className="btn-secondary-outline" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f, 'aboutImageUrl');
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Contact Details & Experience</h3>
        <div className="admin-form-grid">
          <div className="field-group">
            <label>Years of Experience</label>
            <input
              type="number"
              min={0}
              max={60}
              className="field-input"
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
            />
          </div>
          <div className="field-group">
            <label>Email Address</label>
            <input
              type="email"
              className="field-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label>WhatsApp Number</label>
            <input
              className="field-input"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label>Phone Numbers (comma-separated)</label>
            <input
              className="field-input"
              value={form.phones.join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  phones: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                })
              }
            />
          </div>
          <div className="field-group">
            <label>Location (English)</label>
            <input
              className="field-input"
              value={form.location.en}
              onChange={(e) => setForm({ ...form, location: { ...form.location, en: e.target.value } })}
            />
          </div>
          <div className="field-group">
            <label>Location (Arabic)</label>
            <input
              dir="rtl"
              className="field-input"
              value={form.location.ar}
              onChange={(e) => setForm({ ...form, location: { ...form.location, ar: e.target.value } })}
            />
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Professional Skills</h3>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() =>
              setForm({
                ...form,
                skills: [...form.skills, { id: `sk-${Date.now()}`, name: { en: 'New Skill', ar: 'مهارة جديدة' }, level: 85 }]
              })
            }
          >
            <Plus size={14} /> Add Skill
          </button>
        </div>

        {form.skills.map((sk, idx) => (
          <div key={sk.id} className="admin-form-grid" style={{ alignItems: 'end', marginBottom: 10 }}>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label>Skill (EN)</label>
              <input
                className="field-input"
                value={sk.name.en}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = { ...sk, name: { ...sk.name, en: e.target.value } };
                  setForm({ ...form, skills: next });
                }}
              />
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label>Skill (AR)</label>
              <input
                dir="rtl"
                className="field-input"
                value={sk.name.ar}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = { ...sk, name: { ...sk.name, ar: e.target.value } };
                  setForm({ ...form, skills: next });
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                min={1}
                max={100}
                className="field-input"
                value={sk.level}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = { ...sk, level: Number(e.target.value) };
                  setForm({ ...form, skills: next });
                }}
              />
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setForm({ ...form, skills: form.skills.filter((s) => s.id !== sk.id) })}
                aria-label="Delete skill"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Social Media Links</h3>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() =>
              setForm({
                ...form,
                socialLinks: [
                  ...form.socialLinks,
                  { id: `soc-${Date.now()}`, platform: 'Behance', url: 'https://behance.net', label: 'Portfolio' }
                ]
              })
            }
          >
            <Plus size={14} /> Add Link
          </button>
        </div>

        {form.socialLinks.map((soc, idx) => (
          <div key={soc.id} className="admin-form-grid" style={{ alignItems: 'end', marginBottom: 10 }}>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label>Platform</label>
              <input
                className="field-input"
                value={soc.platform}
                onChange={(e) => {
                  const next = [...form.socialLinks];
                  next[idx] = { ...soc, platform: e.target.value };
                  setForm({ ...form, socialLinks: next });
                }}
              />
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label>Label</label>
              <input
                className="field-input"
                value={soc.label}
                onChange={(e) => {
                  const next = [...form.socialLinks];
                  next[idx] = { ...soc, label: e.target.value };
                  setForm({ ...form, socialLinks: next });
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                className="field-input"
                value={soc.url}
                onChange={(e) => {
                  const next = [...form.socialLinks];
                  next[idx] = { ...soc, url: e.target.value };
                  setForm({ ...form, socialLinks: next });
                }}
              />
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() =>
                  setForm({ ...form, socialLinks: form.socialLinks.filter((item) => item.id !== soc.id) })
                }
                aria-label="Delete social link"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
};
