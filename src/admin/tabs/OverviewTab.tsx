import React, { useMemo } from 'react';
import { ActivityLog, AnalyticsSummary, Category, ContactMessage, Project, ProjectRating } from '../../types';

interface OverviewTabProps {
  projects: Project[];
  categories: Category[];
  ratings: ProjectRating[];
  messages: ContactMessage[];
  analytics: AnalyticsSummary;
  logs: ActivityLog[];
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  projects,
  categories,
  ratings,
  messages,
  analytics,
  logs
}) => {
  const publishedCount = projects.filter((p) => p.isPublished).length;
  const draftCount = projects.filter((p) => !p.isPublished).length;
  const totalProjectViews = projects.reduce((s, p) => s + (p.viewCount || 0), 0);

  const visibleRatings = ratings.filter((r) => !r.isHidden);
  const avgRating = useMemo(() => {
    if (visibleRatings.length === 0) return 0;
    return visibleRatings.reduce((s, r) => s + r.score, 0) / visibleRatings.length;
  }, [visibleRatings]);

  const topProjects = useMemo(
    () => [...projects].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5),
    [projects]
  );

  const popularCategories = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + (p.viewCount || 0) + 1));
    return [...categories].sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0)).slice(0, 5);
  }, [categories, projects]);

  const kpis = [
    { label: 'Published Projects', value: publishedCount },
    { label: 'Draft Projects', value: draftCount },
    { label: 'Categories', value: categories.length },
    { label: 'Total Website Views', value: analytics.totalWebsiteViews },
    { label: 'Total Project Views', value: totalProjectViews },
    { label: 'Total Ratings', value: visibleRatings.length },
    { label: 'Average Rating', value: avgRating > 0 ? avgRating.toFixed(2) : '—' },
    { label: 'Contact Messages', value: messages.length }
  ];

  return (
    <div>
      <div className="admin-grid-cards tabular-nums">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="admin-stat-card">
            <div style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 6 }}>{kpi.label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-accent)' }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20 }}>
        <div className="admin-panel">
          <h3 style={{ marginTop: 0 }}>Most Viewed Projects</h3>
          {topProjects.length === 0 ? (
            <p style={{ color: 'var(--color-muted)' }}>No projects recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {topProjects.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid var(--color-border)',
                    paddingBottom: 8
                  }}
                >
                  <span>{p.title.en}</span>
                  <strong className="tabular-nums" style={{ color: 'var(--color-accent)' }}>
                    {p.viewCount} views
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-panel">
          <h3 style={{ marginTop: 0 }}>Popular Categories</h3>
          {popularCategories.length === 0 ? (
            <p style={{ color: 'var(--color-muted)' }}>No categories created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {popularCategories.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid var(--color-border)',
                    paddingBottom: 8
                  }}
                >
                  <span>{c.name.en}</span>
                  <span className="status-badge">{c.contentType}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Recent Activity</h3>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', margin: 0 }}>
            No administrative activity recorded yet. Changes you save in the dashboard will appear here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {logs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: 13,
                  borderBottom: '1px solid var(--color-border)',
                  paddingBottom: 8
                }}
              >
                <span>
                  <strong style={{ color: 'var(--color-accent)' }}>{log.action}:</strong> {log.detail}
                </span>
                <span className="tabular-nums" style={{ color: 'var(--color-muted)' }}>
                  {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
