import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { getLocalized } from '../utils/formatters';
import { Project } from '../types';
import { EditorialProjectGrid } from '../components/EditorialProjectGrid';
import { LightboxModal } from '../components/LightboxModal';
import { SeoHead } from '../components/SeoHead';
import { trackAnalyticsEvent } from '../services/portfolioService';

type SortOption = 'newest' | 'oldest' | 'most_viewed' | 'top_rated';

export const PortfolioPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { categories, projects, settings } = usePortfolio();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialQuery = searchParams.get('q') || '';
  const initialMedia = (searchParams.get('media') as 'ALL' | 'IMAGE' | 'VIDEO') || 'ALL';

  const [searchText, setSearchText] = useState(initialQuery);
  const [mediaFilter, setMediaFilter] = useState<'ALL' | 'IMAGE' | 'VIDEO'>(initialMedia);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const activeCategory = useMemo(
    () => (slug ? categories.find((c) => c.slug === slug) : undefined),
    [categories, slug]
  );

  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
    const mediaParam = searchParams.get('media');
    if (mediaParam === 'IMAGE' || mediaParam === 'VIDEO' || mediaParam === 'ALL') {
      setMediaFilter(mediaParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeCategory && settings.analyticsEnabled) {
      const key = `ab_cat_view_${activeCategory.id}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        void trackAnalyticsEvent('category_view', activeCategory.id);
      }
    }
  }, [activeCategory, settings.analyticsEnabled]);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filteredProjects = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (!p.isPublished) return false;
      if (activeCategory && p.categoryId !== activeCategory.id) return false;
      if (mediaFilter !== 'ALL' && p.mediaType !== mediaFilter) return false;
      if (!q) return true;
      const haystack = [
        p.title.en,
        p.title.ar,
        p.shortDescription.en,
        p.shortDescription.ar,
        p.fullDescription.en,
        p.fullDescription.ar,
        ...p.tags,
        ...p.softwareUsed
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return list.sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.creationDate || a.createdAt).getTime() - new Date(b.creationDate || b.createdAt).getTime();
      }
      if (sortBy === 'most_viewed') {
        return (b.viewCount || 0) - (a.viewCount || 0);
      }
      if (sortBy === 'top_rated') {
        return (b.ratingSummary.average || 0) - (a.ratingSummary.average || 0);
      }
      return new Date(b.creationDate || a.createdAt).getTime() - new Date(a.creationDate || a.createdAt).getTime();
    });
  }, [projects, activeCategory, mediaFilter, searchText, sortBy]);

  const resetFilters = () => {
    setSearchText('');
    setMediaFilter('ALL');
    setSortBy('newest');
    setSearchParams({});
    navigate('/portfolio');
  };

  return (
    <>
      <SeoHead
        title={`${activeCategory ? getLocalized(activeCategory.name, lang) : t.portfolio.title} — ${getLocalized(
          settings.siteTitle,
          lang
        )}`}
        description={
          activeCategory ? getLocalized(activeCategory.description, lang) : t.portfolio.subtitle
        }
      />

      <section className="ed-subpage-hero">
        <div className="ed-container">
          <p className="ed-eyebrow">{t.portfolio.eyebrow}</p>
          <h1 className="ed-subpage-title">
            {activeCategory ? getLocalized(activeCategory.name, lang) : t.portfolio.title}
          </h1>
          <p className="ed-subpage-subtitle">
            {activeCategory ? getLocalized(activeCategory.description, lang) : t.portfolio.subtitle}
          </p>
        </div>
      </section>

      <section className="ed-section ed-portfolio-section">
        <div className="ed-container">
          <div className="ed-filter-toolbar">
            <div className="ed-filter-search">
              <Search size={15} color="var(--color-muted)" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.portfolio.searchPlaceholder}
                aria-label={t.portfolio.searchPlaceholder}
              />
            </div>

            <div className="ed-segmented-group" role="group" aria-label="Filter by media type">
              {(
                [
                  { id: 'ALL', label: t.portfolio.allMedia },
                  { id: 'IMAGE', label: t.portfolio.imagesOnly },
                  { id: 'VIDEO', label: t.portfolio.videosOnly }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`ed-segmented-btn ${mediaFilter === opt.id ? 'active' : ''}`}
                  onClick={() => setMediaFilter(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              className="ed-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort projects"
            >
              <option value="newest">{t.portfolio.sortNewest}</option>
              <option value="oldest">{t.portfolio.sortOldest}</option>
              <option value="most_viewed">{t.portfolio.sortMostViewed}</option>
              <option value="top_rated">{t.portfolio.sortTopRated}</option>
            </select>
          </div>

          <div className="ed-discipline-tabs" role="tablist" aria-label="Portfolio categories">
            <button
              type="button"
              className={`ed-discipline-tab ${!activeCategory ? 'active' : ''}`}
              onClick={() => navigate('/portfolio')}
            >
              {t.portfolio.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`ed-discipline-tab ${activeCategory?.id === cat.id ? 'active' : ''}`}
                onClick={() => navigate(`/portfolio/category/${cat.slug}`)}
              >
                {getLocalized(cat.name, lang)}
              </button>
            ))}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="ed-empty-state">
              <p>{t.portfolio.noResults}</p>
              <button type="button" className="btn-editorial" onClick={resetFilters}>
                {t.portfolio.resetFilters}
              </button>
            </div>
          ) : (
            <EditorialProjectGrid
              projects={filteredProjects}
              categoryMap={categoryMap}
              onQuickPreview={setPreviewProject}
            />
          )}
        </div>
      </section>

      {previewProject && (
        <LightboxModal
          items={[
            { url: previewProject.coverImageUrl, caption: getLocalized(previewProject.title, lang) },
            ...previewProject.gallery
              .filter((g) => g.url !== previewProject.coverImageUrl)
              .map((g) => ({
                url: g.url,
                caption: getLocalized(g.caption, lang, getLocalized(previewProject.title, lang))
              }))
          ]}
          initialIndex={0}
          onClose={() => setPreviewProject(null)}
        />
      )}
    </>
  );
};
