import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { ProjectRating, RatingSummary } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { submitProjectRating } from '../services/portfolioService';

interface StarRatingProps {
  projectId: string;
  summary: RatingSummary;
  ratingsEnabled: boolean;
  ratings: ProjectRating[];
  onRated: (summary: RatingSummary) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({
  projectId,
  summary,
  ratingsEnabled,
  ratings,
  onRated
}) => {
  const { t } = useLanguage();
  const { notify } = useToast();
  const [selected, setSelected] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selected < 1 || selected > 5) {
      notify(t.project.rateSubtitle, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const nextSummary = await submitProjectRating(projectId, selected, comment);
      onRated(nextSummary);
      setSelected(0);
      setComment('');
      notify(t.project.alreadyRated, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit rating.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ed-rating-band">
      <div className="ed-rating-columns">
        <div>
          <p className="ed-eyebrow">{t.project.rateTitle}</p>
          <div className="ed-rating-score-row">
            <span className="ed-rating-big tabular-nums">
              {summary.average > 0 ? summary.average.toFixed(1) : '0.0'}
            </span>
            <div>
              <div style={{ display: 'flex', gap: 3, color: 'var(--color-rating-star)' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={16} fill={n <= Math.round(summary.average) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="tabular-nums" style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                {summary.count} {t.project.totalRatings}
              </span>
            </div>
          </div>

          <div className="ed-rating-bars">
            {(['5', '4', '3', '2', '1'] as const).map((starKey) => {
              const count = summary.distribution?.[starKey] || 0;
              const pct = summary.count > 0 ? Math.round((count / summary.count) * 100) : 0;
              return (
                <div key={starKey} className="ed-rating-bar-row">
                  <span className="tabular-nums" style={{ width: 24 }}>{starKey}★</span>
                  <div className="ed-skill-bar" style={{ flex: 1 }}>
                    <div className="ed-skill-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tabular-nums" style={{ width: 28, textAlign: 'end', color: 'var(--color-muted)' }}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          {!ratingsEnabled ? (
            <p style={{ color: 'var(--color-muted)' }}>{t.project.ratingsDisabled}</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <p style={{ marginTop: 0, fontSize: 14, color: 'var(--color-muted)' }}>{t.project.rateSubtitle}</p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {[1, 2, 3, 4, 5].map((s) => {
                  const active = s <= (hover || selected);
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`star-btn ${active ? 'active' : ''}`}
                      onMouseEnter={() => setHover(s)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setSelected(s)}
                      aria-label={`Rate ${s}`}
                    >
                      <Star size={24} fill={active ? 'currentColor' : 'none'} />
                    </button>
                  );
                })}
              </div>

              <textarea
                className="ed-underline-textarea"
                placeholder={t.project.commentPlaceholder}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                rows={2}
              />

              <div style={{ marginTop: 14 }}>
                <button type="submit" className="btn-editorial" disabled={submitting}>
                  {submitting ? t.common.loading : t.project.submitRating}
                </button>
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 10, marginBottom: 0 }}>
                {t.project.ratingNote}
              </p>
            </form>
          )}
        </div>
      </div>

      {ratings.length > 0 ? (
        <div className="ed-reviews-stream">
          {ratings.slice(0, 6).map((r) => (
            <div key={r.id} className="ed-review-line">
              <div style={{ color: 'var(--color-rating-star)', display: 'flex', gap: 2 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={13} fill={n <= r.score ? 'currentColor' : 'none'} />
                ))}
              </div>
              {r.comment && <p className="ed-review-comment">{r.comment}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ marginTop: 20, marginBottom: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          {t.project.noRatingsYet}
        </p>
      )}
    </section>
  );
};
