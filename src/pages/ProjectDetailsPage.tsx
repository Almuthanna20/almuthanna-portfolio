import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Share2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getLocalized } from '../utils/formatters';
import { aspectRatioToCss } from '../utils/media';
import { Project, ProjectRating, RatingSummary } from '../types';
import { fetchProjectRatings, trackAnalyticsEvent } from '../services/portfolioService';
import { LightboxImageItem, LightboxModal } from '../components/LightboxModal';
import { VideoPlayer } from '../components/VideoPlayer';
import { StarRating } from '../components/StarRating';
import { EditorialProjectGrid } from '../components/EditorialProjectGrid';
import { SeoHead } from '../components/SeoHead';
import { RevealBlock } from '../components/MotionPrimitives';

export const ProjectDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, dir, t } = useLanguage();
  const { projects, categories, settings } = usePortfolio();
  const { notify } = useToast();

  const project = useMemo(
    () => projects.find((p) => p.slug === slug || p.id === slug),
    [projects, slug]
  );
  const category = useMemo(
    () => (project ? categories.find((c) => c.id === project.categoryId) : undefined),
    [categories, project]
  );

  const [ratings, setRatings] = useState<ProjectRating[]>([]);
  const [liveSummary, setLiveSummary] = useState<RatingSummary | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [previewRelated, setPreviewRelated] = useState<Project | null>(null);

  useEffect(() => {
    if (!project) return;
    setLiveSummary(project.ratingSummary);
    fetchProjectRatings(project.id, false).then(setRatings).catch(() => {});

    if (settings.analyticsEnabled) {
      const viewKey = `ab_proj_viewed_${project.id}`;
      if (!sessionStorage.getItem(viewKey)) {
        sessionStorage.setItem(viewKey, '1');
        void trackAnalyticsEvent('project_view', project.id);
      }
    }
  }, [project?.id, settings.analyticsEnabled]);

  const galleryItems: LightboxImageItem[] = useMemo(() => {
    if (!project) return [];
    const list: LightboxImageItem[] = [
      { url: project.coverImageUrl, caption: getLocalized(project.title, lang) }
    ];
    project.gallery
      .filter((g) => g.url !== project.coverImageUrl)
      .forEach((g) => {
        list.push({
          url: g.url,
          caption: getLocalized(g.caption, lang, getLocalized(project.title, lang))
        });
      });
    return list;
  }, [project, lang]);

  const relatedProjects = useMemo(() => {
    if (!project) return [];
    return projects
      .filter((p) => p.isPublished && p.id !== project.id && p.categoryId === project.categoryId)
      .slice(0, 2);
  }, [projects, project]);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  if (!project) {
    return (
      <section className="ed-subpage-hero" style={{ minHeight: '60vh', paddingTop: 140 }}>
        <div className="ed-container">
          <h1 className="ed-subpage-title">{t.common.notFoundTitle}</h1>
          <p className="ed-subpage-subtitle">{t.common.notFoundDesc}</p>
          <div style={{ marginTop: 24 }}>
            <Link to="/portfolio" className="btn-editorial">
              {t.project.backToPortfolio}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const title = getLocalized(project.title, lang);
  const shortDesc = getLocalized(project.shortDescription, lang);
  const fullDesc = getLocalized(project.fullDescription, lang);
  const summary = liveSummary || project.ratingSummary;

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shortDesc, url });
        return;
      } catch {
        // clipboard fallback
      }
    }
    await navigator.clipboard.writeText(url);
    notify(t.project.copied, 'success');
  };

  return (
    <>
      <SeoHead
        title={getLocalized(project.seoTitle, lang, `${title} — ${getLocalized(settings.siteTitle, lang)}`)}
        description={getLocalized(project.seoDescription, lang, shortDesc)}
        image={project.coverImageUrl}
      />

      <section className="ed-subpage-hero">
        <div className="ed-container">
          <Link to="/portfolio" className="editorial-text-link" style={{ marginBottom: 22 }}>
            {dir === 'rtl' ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
            <span>{t.project.backToPortfolio}</span>
          </Link>

          <div className="ed-work-meta" style={{ marginBottom: 12 }}>
            {category && <span>{getLocalized(category.name, lang)}</span>}
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">{formatDate(project.creationDate || project.createdAt, lang)}</span>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">
              {project.viewCount} {t.portfolio.views}
            </span>
          </div>

          <h1 className="ed-subpage-title">{title}</h1>
          <p className="ed-subpage-subtitle">{shortDesc}</p>
        </div>
      </section>

      <section className="ed-section">
        <div className="ed-container">
          <RevealBlock>
            <div
              className="ed-case-cover-frame"
              onClick={() => setLightboxIndex(0)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxIndex(0);
                }
              }}
              aria-label={t.portfolio.quickPreview}
            >
              <img
                src={project.coverImageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                style={{
                  aspectRatio: aspectRatioToCss(project.aspectRatio),
                  objectFit:
                    project.imageFit === 'contain'
                      ? 'contain'
                      : project.imageFit === 'original'
                      ? 'scale-down'
                      : 'cover'
                }}
              />
            </div>
          </RevealBlock>

          <div className="ed-case-study-grid">
            <div className="ed-case-main">
              {project.videos.length > 0 && (
                <RevealBlock delay={0.04} className="ed-case-section">
                  <p className="ed-eyebrow">{t.project.videos}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {project.videos.map((v) => (
                      <div key={v.id}>
                        {v.title && <p style={{ margin: '0 0 10px', fontWeight: 600 }}>{getLocalized(v.title, lang)}</p>}
                        <VideoPlayer video={v} />
                      </div>
                    ))}
                  </div>
                </RevealBlock>
              )}

              <RevealBlock delay={0.08} className="ed-case-section">
                <p className="ed-case-lead-copy">{fullDesc}</p>

                <div className="ed-case-narrative-grid">
                  {getLocalized(project.objectives, lang) && (
                    <div>
                      <h4 className="ed-case-subhead">{t.project.objectives}</h4>
                      <p className="ed-case-subtext">{getLocalized(project.objectives, lang)}</p>
                    </div>
                  )}

                  {getLocalized(project.designProcess, lang) && (
                    <div>
                      <h4 className="ed-case-subhead">{t.project.process}</h4>
                      <p className="ed-case-subtext">{getLocalized(project.designProcess, lang)}</p>
                    </div>
                  )}

                  {getLocalized(project.finalResult, lang) && (
                    <div>
                      <h4 className="ed-case-subhead">{t.project.result}</h4>
                      <p className="ed-case-subtext">{getLocalized(project.finalResult, lang)}</p>
                    </div>
                  )}
                </div>
              </RevealBlock>

              {project.gallery.filter((g) => g.url !== project.coverImageUrl).length > 0 && (
                <RevealBlock delay={0.1} className="ed-case-section">
                  <p className="ed-eyebrow">{t.project.gallery}</p>
                  <div className="ed-plates-grid">
                    {project.gallery
                      .filter((g) => g.url !== project.coverImageUrl)
                      .map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          className="ed-plate-btn"
                          onClick={() => setLightboxIndex(idx + 1)}
                        >
                          <img
                            src={item.url}
                            alt={getLocalized(item.caption, lang, title)}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                          {item.caption && (
                            <span className="ed-plate-caption">{getLocalized(item.caption, lang)}</span>
                          )}
                        </button>
                      ))}
                  </div>
                </RevealBlock>
              )}

              <StarRating
                projectId={project.id}
                summary={summary}
                ratingsEnabled={project.ratingsEnabled}
                ratings={ratings}
                onRated={(next) => {
                  setLiveSummary(next);
                  fetchProjectRatings(project.id, false).then(setRatings).catch(() => {});
                }}
              />
            </div>

            <aside className="ed-case-sidebar">
              <div className="ed-case-colophon">
                <p className="ed-eyebrow">{t.project.details}</p>

                <dl className="ed-specs-list">
                  {category && (
                    <div className="ed-spec-row">
                      <dt>{t.project.category}</dt>
                      <dd>
                        <Link to={`/portfolio/category/${category.slug}`}>{getLocalized(category.name, lang)}</Link>
                      </dd>
                    </div>
                  )}

                  <div className="ed-spec-row">
                    <dt>{t.project.date}</dt>
                    <dd className="tabular-nums">{formatDate(project.creationDate || project.createdAt, lang)}</dd>
                  </div>

                  <div className="ed-spec-row">
                    <dt>{t.project.views}</dt>
                    <dd className="tabular-nums">{project.viewCount}</dd>
                  </div>

                  {project.softwareUsed.length > 0 && (
                    <div className="ed-spec-row stack">
                      <dt>{t.project.tools}</dt>
                      <dd>{project.softwareUsed.join(' / ')}</dd>
                    </div>
                  )}

                  {project.tags.length > 0 && (
                    <div className="ed-spec-row stack">
                      <dt>{t.project.tags}</dt>
                      <dd>{project.tags.join(' / ')}</dd>
                    </div>
                  )}
                </dl>

                <button
                  type="button"
                  className="editorial-text-link"
                  onClick={handleShare}
                  style={{ marginTop: 20 }}
                >
                  <Share2 size={15} />
                  <span>{t.project.share}</span>
                </button>
              </div>
            </aside>
          </div>

          {relatedProjects.length > 0 && (
            <div className="ed-related-section">
              <div className="ed-section-head">
                <h2 className="ed-section-title">{t.project.related}</h2>
              </div>
              <EditorialProjectGrid
                projects={relatedProjects}
                categoryMap={categoryMap}
                onQuickPreview={setPreviewRelated}
              />
            </div>
          )}
        </div>
      </section>

      {lightboxIndex !== null && (
        <LightboxModal
          items={galleryItems}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {previewRelated && (
        <LightboxModal
          items={[{ url: previewRelated.coverImageUrl, caption: getLocalized(previewRelated.title, lang) }]}
          initialIndex={0}
          onClose={() => setPreviewRelated(null)}
        />
      )}
    </>
  );
};
