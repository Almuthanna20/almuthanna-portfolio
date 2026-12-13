import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, BookmarkCheck, Eye, Maximize2, Play, Star } from 'lucide-react';
import { Category, Project, ProjectDisplaySize } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { getLocalized } from '../utils/formatters';
import { aspectRatioToCss } from '../utils/media';

export type CompositionMode = 'card' | 'spread-editorial' | 'spread-reversed';

interface ProjectCardProps {
  project: Project;
  category?: Category;
  layoutSize?: ProjectDisplaySize;
  compositionMode?: CompositionMode;
  indexNumber?: number;
  onQuickPreview?: (project: Project) => void;
  showExcerpt?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  category,
  layoutSize,
  compositionMode = 'card',
  indexNumber,
  onQuickPreview,
  showExcerpt = true
}) => {
  const { lang, t } = useLanguage();
  const { savedProjectIds, toggleSaveProject } = usePortfolio();

  const isSaved = savedProjectIds.includes(project.id);
  const title = getLocalized(project.title, lang);
  const excerpt = getLocalized(project.shortDescription, lang);
  const objectives = getLocalized(project.objectives, lang);
  const catName = category ? getLocalized(category.name, lang) : project.mediaType;
  const effectiveSize: ProjectDisplaySize =
    layoutSize && layoutSize !== 'auto'
      ? layoutSize
      : project.displaySize && project.displaySize !== 'auto'
      ? project.displaySize
      : 'compact';

  const year = (project.creationDate || project.createdAt || '').slice(0, 4);

  // Distinct supporting images belonging strictly to the SAME project (no duplicates of coverImageUrl)
  const supportingImages = React.useMemo(() => {
    const seen = new Set<string>([project.coverImageUrl]);
    const list: Array<{ id: string; url: string; caption?: string }> = [];
    for (const item of project.gallery || []) {
      if (item.url && !seen.has(item.url)) {
        seen.add(item.url);
        list.push({
          id: item.id,
          url: item.url,
          caption: getLocalized(item.caption, lang)
        });
      }
      if (list.length >= 2) break;
    }
    if (list.length === 0 && project.mediaType === 'VIDEO' && project.videos[0]?.posterUrl) {
      const poster = project.videos[0].posterUrl;
      if (!seen.has(poster)) {
        list.push({ id: 'vid-poster', url: poster, caption: title });
      }
    }
    return list;
  }, [project.coverImageUrl, project.gallery, project.mediaType, project.videos, lang, title]);

  const mediaAspect =
    compositionMode !== 'card'
      ? '16 / 10.5'
      : project.aspectRatio && project.aspectRatio !== 'auto'
      ? aspectRatioToCss(project.aspectRatio)
      : effectiveSize === 'vertical-tall'
      ? '4 / 5'
      : '16 / 11';

  const actionControls = (
    <div className="ed-work-floating-actions">
      {onQuickPreview && project.mediaType === 'IMAGE' && (
        <button
          type="button"
          className="ed-work-action-btn"
          onClick={() => onQuickPreview(project)}
          aria-label={t.portfolio.quickPreview}
          title={t.portfolio.quickPreview}
        >
          <Maximize2 size={14} />
        </button>
      )}
      <button
        type="button"
        className="ed-work-action-btn"
        onClick={() => toggleSaveProject(project.id)}
        aria-label="Bookmark"
        title="Bookmark"
      >
        {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
      </button>
    </div>
  );

  // Full-width unified editorial spread (Main image + integrated dossier + supporting plates from same project)
  if (compositionMode === 'spread-editorial' || compositionMode === 'spread-reversed') {
    const isReversed = compositionMode === 'spread-reversed';
    return (
      <article className={`ed-project-spread ${isReversed ? 'is-reversed' : ''}`}>
        <div className="ed-spread-media-col">
          <div className="ed-work-media-wrap ed-spread-main-frame">
            <Link to={`/portfolio/${project.slug}`} className="ed-work-media-link" aria-label={title}>
              <img
                src={project.coverImageUrl}
                alt={title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="ed-work-img"
                style={{ objectFit: project.imageFit === 'contain' ? 'contain' : 'cover' }}
              />
              <div className="ed-work-hover-scrim" />
            </Link>

            {project.mediaType === 'VIDEO' && (
              <Link to={`/portfolio/${project.slug}`} className="ed-work-play-hint" aria-label={title}>
                <Play size={14} fill="currentColor" />
                <span>{t.portfolio.videoBadge}</span>
              </Link>
            )}
            {actionControls}
          </div>
        </div>

        <div className="ed-spread-info-col">
          {supportingImages.length > 0 && (
            <div className={`ed-spread-supporting-row count-${supportingImages.length}`}>
              {supportingImages.map((sup) => (
                <Link
                  key={sup.id}
                  to={`/portfolio/${project.slug}`}
                  className="ed-spread-supporting-thumb"
                  aria-label={sup.caption || title}
                >
                  <img src={sup.url} alt={sup.caption || title} loading="lazy" referrerPolicy="no-referrer" />
                </Link>
              ))}
            </div>
          )}

          <div className="ed-spread-dossier">
            <div className="ed-work-meta">
              {typeof indexNumber === 'number' && (
                <span className="ed-spread-index tabular-nums">
                  {String(indexNumber + 1).padStart(2, '0')}
                </span>
              )}
              <span>{catName}</span>
              {year && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="tabular-nums">{year}</span>
                </>
              )}
              <span className="ed-work-inline-stats tabular-nums">
                <span aria-hidden="true">·</span>
                <Eye size={12} />
                {project.viewCount}
                {project.ratingSummary.average > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Star size={12} fill="currentColor" />
                    {project.ratingSummary.average.toFixed(1)}
                  </>
                )}
              </span>
            </div>

            <h3 className="ed-spread-title">
              <Link to={`/portfolio/${project.slug}`}>{title}</Link>
            </h3>

            <p className="ed-spread-desc">{excerpt}</p>
            {objectives && <p className="ed-spread-subnote">{objectives}</p>}

            <div className="ed-spread-footer">
              {project.softwareUsed.length > 0 && (
                <span className="ed-spread-tools">{project.softwareUsed.slice(0, 3).join(' · ')}</span>
              )}
              <Link to={`/portfolio/${project.slug}`} className="editorial-text-link">
                <span>{t.hero.viewCaseStudy}</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Paired connected editorial composition (image + integrated soft tonal caption surface)
  return (
    <article className={`ed-work-card size-${effectiveSize}`}>
      <div className="ed-work-media-wrap" style={{ aspectRatio: mediaAspect }}>
        <Link to={`/portfolio/${project.slug}`} className="ed-work-media-link" aria-label={title}>
          <img
            src={project.coverImageUrl}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="ed-work-img"
            style={{
              objectFit: project.imageFit === 'contain' ? 'contain' : 'cover'
            }}
          />
          <div className="ed-work-hover-scrim" />
        </Link>

        {project.mediaType === 'VIDEO' && (
          <Link to={`/portfolio/${project.slug}`} className="ed-work-play-hint" aria-label={title}>
            <Play size={14} fill="currentColor" />
            <span>{t.portfolio.videoBadge}</span>
          </Link>
        )}

        {actionControls}
      </div>

      <div className="ed-work-connected-body">
        <div className="ed-work-connected-main">
          <div className="ed-work-meta">
            <span>{catName}</span>
            {year && (
              <>
                <span aria-hidden="true">/</span>
                <span className="tabular-nums">{year}</span>
              </>
            )}
            <span className="ed-work-inline-stats tabular-nums">
              <span aria-hidden="true">·</span>
              <Eye size={11} />
              {project.viewCount}
              {project.ratingSummary.average > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <Star size={11} fill="currentColor" />
                  {project.ratingSummary.average.toFixed(1)}
                </>
              )}
            </span>
          </div>

          <h3 className="ed-work-title">
            <Link to={`/portfolio/${project.slug}`}>
              <span>{title}</span>
              <ArrowUpRight size={17} className="ed-work-title-arrow" />
            </Link>
          </h3>

          {showExcerpt && <p className="ed-work-excerpt">{excerpt}</p>}
        </div>

        {supportingImages[0] && (
          <Link
            to={`/portfolio/${project.slug}`}
            className="ed-work-mini-plate"
            title={supportingImages[0].caption || title}
            aria-label={supportingImages[0].caption || title}
          >
            <img
              src={supportingImages[0].url}
              alt={supportingImages[0].caption || title}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </Link>
        )}
      </div>
    </article>
  );
};
