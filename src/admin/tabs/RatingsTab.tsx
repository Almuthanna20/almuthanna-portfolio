import React from 'react';
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react';
import { Project, ProjectRating } from '../../types';
import { useToast } from '../../context/ToastContext';
import { moderateRating, upsertProject } from '../../services/portfolioService';

interface RatingsTabProps {
  ratings: ProjectRating[];
  projects: Project[];
  onRefresh: () => Promise<void>;
}

export const RatingsTab: React.FC<RatingsTabProps> = ({ ratings, projects, onRefresh }) => {
  const { notify } = useToast();

  const handleModerate = async (ratingId: string, action: 'hide' | 'unhide' | 'delete') => {
    try {
      await moderateRating(ratingId, action);
      await onRefresh();
      notify(`Rating ${action} applied.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Moderation failed.', 'error');
    }
  };

  const toggleProjectRatings = async (p: Project) => {
    await upsertProject({ ...p, ratingsEnabled: !p.ratingsEnabled });
    await onRefresh();
    notify(`Ratings ${p.ratingsEnabled ? 'disabled' : 'enabled'} for ${p.title.en}.`, 'info');
  };

  return (
    <div>
      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Project Rating Controls</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn-secondary-outline"
              onClick={() => toggleProjectRatings(p)}
              style={{ fontSize: 13 }}
            >
              {p.title.en}:{' '}
              <strong style={{ color: p.ratingsEnabled ? '#9ff79f' : '#ff7f8b' }}>
                {p.ratingsEnabled ? 'Enabled' : 'Disabled'}
              </strong>
            </button>
          ))}
        </div>
      </div>

      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Visitor Ratings ({ratings.length})</h3>
        {ratings.length === 0 ? (
          <p style={{ color: 'var(--color-muted)' }}>No visitor ratings have been submitted yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Score</th>
                  <th>Comment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ratings.map((r) => (
                  <tr key={r.id}>
                    <td>{r.projectTitle || r.projectId}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--color-rating-star)' }}>
                        <Star size={14} fill="currentColor" />
                        <span className="tabular-nums">{r.score}</span>
                      </span>
                    </td>
                    <td>{r.comment || '—'}</td>
                    <td>
                      <span className={`status-badge ${r.isHidden ? 'red' : 'green'}`}>
                        {r.isHidden ? 'Hidden' : 'Visible'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title={r.isHidden ? 'Unhide' : 'Hide'}
                          onClick={() => handleModerate(r.id, r.isHidden ? 'unhide' : 'hide')}
                        >
                          {r.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title="Delete"
                          onClick={() => handleModerate(r.id, 'delete')}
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
        )}
      </div>
    </div>
  );
};
