import React, { useMemo, useState } from 'react';
import { AnalyticsSummary, Project } from '../../types';

interface AnalyticsTabProps {
  analytics: AnalyticsSummary;
  projects: Project[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ analytics, projects }) => {
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly' | 'overall'>('daily');

  const points = useMemo(() => {
    if (range === 'daily') return analytics.daily.slice(-7);
    if (range === 'weekly') return analytics.daily.slice(-14);
    if (range === 'monthly') return analytics.daily.slice(-30);
    return analytics.daily;
  }, [analytics.daily, range]);

  const maxValue = useMemo(
    () => Math.max(1, ...points.map((p) => p.websiteViews + p.projectViews)),
    [points]
  );

  const siteAvg =
    analytics.siteRatingCount > 0 ? (analytics.siteRatingSum / analytics.siteRatingCount).toFixed(2) : '—';

  return (
    <div>
      <div className="admin-grid-cards tabular-nums">
        <div className="admin-stat-card">
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>Website Visits</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-accent)' }}>
            {analytics.totalWebsiteViews}
          </div>
        </div>
        <div className="admin-stat-card">
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>Unique Visitors</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-accent)' }}>
            {analytics.uniqueVisitors}
          </div>
        </div>
        <div className="admin-stat-card">
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>Project Views</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-accent)' }}>
            {analytics.totalProjectViews}
          </div>
        </div>
        <div className="admin-stat-card">
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>Studio Footer Rating</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-accent)' }}>{siteAvg}</div>
        </div>
      </div>

      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Traffic & Project Views Over Time</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['daily', 'weekly', 'monthly', 'overall'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`category-pill ${range === r ? 'active' : ''}`}
                onClick={() => setRange(r)}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {points.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', margin: 0 }}>
            No traffic data recorded yet. Real visits and project views will chart here automatically.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <svg width={Math.max(480, points.length * 64)} height={210} style={{ display: 'block' }}>
              {points.map((pt, idx) => {
                const total = pt.websiteViews + pt.projectViews;
                const barH = Math.round((total / maxValue) * 140);
                const x = idx * 62 + 24;
                const y = 165 - barH;
                return (
                  <g key={pt.date}>
                    <rect x={x} y={y} width={34} height={Math.max(4, barH)} rx={8} fill="var(--color-accent)" />
                    <text x={x + 17} y={y - 6} textAnchor="middle" fill="var(--color-text)" fontSize={11}>
                      {total}
                    </text>
                    <text x={x + 17} y={188} textAnchor="middle" fill="var(--color-muted)" fontSize={10}>
                      {pt.date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      <div className="admin-panel">
        <h3 style={{ marginTop: 0 }}>Project View Breakdown</h3>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Views</th>
                <th>Rating Avg</th>
                <th>Rating Count</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>{p.title.en}</td>
                  <td>{p.viewCount}</td>
                  <td>{p.ratingSummary.average > 0 ? p.ratingSummary.average.toFixed(2) : '—'}</td>
                  <td>{p.ratingSummary.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
