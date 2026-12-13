import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Play, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { getLocalized } from '../utils/formatters';
import { HomeSectionId, Project } from '../types';
import { HeroShowcase } from '../components/HeroShowcase';
import { EditorialProjectGrid } from '../components/EditorialProjectGrid';
import { LightboxModal } from '../components/LightboxModal';
import { SeoHead } from '../components/SeoHead';
import { AnimatedCounter, RevealBlock } from '../components/MotionPrimitives';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, settings, categories, projects } = usePortfolio();
  const navigate = useNavigate();

  const [heroSearch, setHeroSearch] = useState('');
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const publishedProjects = useMemo(() => projects.filter((p) => p.isPublished), [projects]);

  const featuredProjects = useMemo(() => {
    const f = publishedProjects.filter((p) => p.isFeatured);
    return (f.length > 0 ? f : publishedProjects).slice(0, 5);
  }, [publishedProjects]);

  const recentProjects = useMemo(
    () =>
      [...publishedProjects]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    [publishedProjects]
  );

  const videoProjects = useMemo(
    () => publishedProjects.filter((p) => p.mediaType === 'VIDEO').slice(0, 3),
    [publishedProjects]
  );

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const totalViews = useMemo(
    () => publishedProjects.reduce((sum, p) => sum + (p.viewCount || 0), 0),
    [publishedProjects]
  );
  const ratedProjects = useMemo(
    () => publishedProjects.filter((p) => p.ratingSummary.count > 0),
    [publishedProjects]
  );
  const avgRating = useMemo(() => {
    if (ratedProjects.length === 0) return 0;
    const total = ratedProjects.reduce((sum, p) => sum + p.ratingSummary.average, 0);
    return total / ratedProjects.length;
  }, [ratedProjects]);

  const orderedSections = useMemo(
    () => [...settings.homeSections].filter((s) => s.enabled).sort((a, b) => a.order - b.order),
    [settings.homeSections]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/portfolio?q=${encodeURIComponent(q)}` : '/portfolio');
  };

  const renderSection = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section className="ed-hero" key="hero">
            <div className="ed-container ed-hero-grid">
              <div className="ed-hero-copy">
                <p className="ed-eyebrow">{t.hero.welcome}</p>
                <h1 className="ed-hero-title">{getLocalized(profile.fullName, lang)}</h1>
                <p className="ed-hero-role">{getLocalized(profile.professionalTitle, lang)}</p>
                <p className="ed-hero-intro">{getLocalized(profile.shortIntro, lang)}</p>

                <div className="ed-hero-cta-row">
                  <Link to="/portfolio" className="btn-editorial">
                    <span>{t.hero.exploreWorks}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                  <Link to="/contact" className="editorial-text-link">
                    <span>{t.home.ctaButton}</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>

                <form className="ed-hero-search" onSubmit={handleHeroSearch}>
                  <Search size={15} color="var(--color-muted)" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    aria-label={t.hero.searchPlaceholder}
                  />
                  <button type="submit" className="ed-hero-search-btn">
                    {t.hero.filterBtn}
                  </button>
                </form>
              </div>

              <div className="ed-hero-showcase-col">
                <HeroShowcase
                  projects={publishedProjects}
                  categories={categories}
                  config={settings.showcaseConfig}
                  onQuickPreview={setPreviewProject}
                />
              </div>
            </div>
          </section>
        );

      case 'featuredProjects':
        return (
          <section className="ed-section" key="featuredProjects">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">01 / {t.home.featuredEyebrow}</p>
                    <h2 className="ed-section-title">{t.home.featuredTitle}</h2>
                  </div>
                  <Link to="/portfolio" className="editorial-text-link">
                    <span>{t.home.viewAll}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </RevealBlock>

              <EditorialProjectGrid
                projects={featuredProjects}
                categoryMap={categoryMap}
                onQuickPreview={setPreviewProject}
              />
            </div>
          </section>
        );

      case 'skillsAndStats':
        return (
          <section className="ed-section ed-studio-atmosphere" key="skillsAndStats">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">02 / {t.home.studioPhilosophy}</p>
                    <h2 className="ed-section-title">{t.home.skillsTitle}</h2>
                  </div>
                  <Link to="/about" className="editorial-text-link">
                    <span>{t.home.readFullStory}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </RevealBlock>

              <div className="ed-studio-spread">
                <RevealBlock className="ed-studio-portrait-col">
                  <div className="ed-studio-portrait-stage">
                    <figure className="ed-studio-figure">
                      <img
                        src={profile.profileImageUrl}
                        alt={getLocalized(profile.fullName, lang)}
                        referrerPolicy="no-referrer"
                      />
                      <figcaption className="ed-studio-figure-overlay">
                        <span className="ed-studio-overlay-title">{t.hero.portraitCaption}</span>
                        <span className="ed-studio-overlay-sub">{getLocalized(profile.location, lang)}</span>
                      </figcaption>
                    </figure>
                  </div>
                </RevealBlock>

                <RevealBlock delay={0.08} className="ed-studio-narrative-col">
                  <div className="ed-studio-quote-block">
                    <span className="ed-studio-quote-mark" aria-hidden="true">
                      “
                    </span>
                    <div>
                      <p className="ed-studio-statement">{getLocalized(profile.biography, lang)}</p>
                      <div className="ed-studio-meta-line">
                        <span>{t.home.availableStatus}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getLocalized(profile.location, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {profile.yearsOfExperience}+ {t.hero.yearsExp}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ed-studio-story-grid">
                    <div className="ed-studio-journey-panel">
                      <p className="ed-studio-panel-kicker">{t.about.journeyTitle}</p>
                      <p className="ed-studio-body">{getLocalized(profile.detailedJourney, lang)}</p>
                      {profile.experience[0] && (
                        <div className="ed-studio-current-role">
                          <strong>{getLocalized(profile.experience[0].role, lang)}</strong>
                          <span>{getLocalized(profile.experience[0].organization, lang)}</span>
                        </div>
                      )}
                      <div className="ed-studio-inline-actions">
                        <Link to="/about" className="editorial-text-link">
                          <span>{t.home.readFullStory}</span>
                          <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </div>

                    <div className="ed-studio-focus-pillars">
                      <p className="ed-studio-panel-kicker">{t.about.skillsTitle}</p>
                      {profile.skills.slice(0, 3).map((skill, idx) => (
                        <div key={skill.id} className="ed-studio-pillar">
                          <div className="ed-studio-pillar-head">
                            <span className="ed-studio-pillar-num tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="ed-studio-pillar-name">{getLocalized(skill.name, lang)}</span>
                            <span className="ed-studio-pillar-pct tabular-nums">{skill.level}%</span>
                          </div>
                          <div className="ed-studio-pillar-bar">
                            <span style={{ width: `${skill.level}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="ed-studio-metrics">
                    <div className="ed-studio-metric">
                      <div className="ed-metric-num">
                        <AnimatedCounter value={profile.yearsOfExperience} suffix="+" />
                      </div>
                      <div className="ed-metric-caption">{t.hero.yearsExp}</div>
                    </div>
                    <div className="ed-studio-metric">
                      <div className="ed-metric-num">
                        <AnimatedCounter value={publishedProjects.length} />
                      </div>
                      <div className="ed-metric-caption">{t.home.projectsCount}</div>
                    </div>
                    <div className="ed-studio-metric">
                      <div className="ed-metric-num">
                        <AnimatedCounter value={categories.length} />
                      </div>
                      <div className="ed-metric-caption">{t.home.categoriesCount}</div>
                    </div>
                    <div className="ed-studio-metric">
                      <div className="ed-metric-num">
                        {avgRating > 0 ? (
                          <AnimatedCounter value={avgRating} decimals={1} />
                        ) : (
                          <AnimatedCounter value={totalViews} />
                        )}
                      </div>
                      <div className="ed-metric-caption">
                        {avgRating > 0 ? t.home.avgRatingLabel : t.home.viewsCount}
                      </div>
                    </div>
                  </div>
                </RevealBlock>
              </div>

              <div className="ed-studio-columns">
                <RevealBlock delay={0.1}>
                  <h3 className="ed-column-heading">{t.about.skillsTitle}</h3>
                  <div className="ed-skill-list">
                    {profile.skills.slice(0, 4).map((skill) => (
                      <div key={skill.id} className="ed-skill-row">
                        <div className="ed-skill-labels">
                          <span>{getLocalized(skill.name, lang)}</span>
                          <span className="tabular-nums">{skill.level}%</span>
                        </div>
                        <div className="ed-skill-bar">
                          <div className="ed-skill-bar-fill" style={{ width: `${skill.level}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </RevealBlock>

                <RevealBlock delay={0.16}>
                  <h3 className="ed-column-heading">{t.about.softwareTitle}</h3>
                  <div className="ed-toolkit-rows">
                    {profile.software.map((sw) => (
                      <div key={sw.id} className="ed-toolkit-row">
                        <div>
                          <span className="ed-toolkit-name">{sw.name}</span>
                          <span className="ed-toolkit-cat">{getLocalized(sw.category, lang)}</span>
                        </div>
                        <span className="ed-toolkit-pct tabular-nums">{sw.level}%</span>
                      </div>
                    ))}
                  </div>
                </RevealBlock>
              </div>
            </div>
          </section>
        );

      case 'categoriesShowcase':
        return (
          <section className="ed-section" key="categoriesShowcase">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">03 / {t.home.categoriesEyebrow}</p>
                    <h2 className="ed-section-title">{t.home.categoriesTitle}</h2>
                  </div>
                  <Link to="/portfolio" className="editorial-text-link">
                    <span>{t.home.exploreCategories}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </RevealBlock>

              <div className="ed-discipline-index">
                {categories.slice(0, 6).map((cat, idx) => (
                  <RevealBlock key={cat.id} delay={Math.min(idx * 0.04, 0.2)}>
                    <Link to={`/portfolio/category/${cat.slug}`} className="ed-discipline-row">
                      <span className="ed-discipline-num tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="ed-discipline-thumb-inline">
                        <img
                          src={cat.thumbnailUrl}
                          alt={getLocalized(cat.name, lang)}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="ed-discipline-main">
                        <h3 className="ed-discipline-name">{getLocalized(cat.name, lang)}</h3>
                        <p className="ed-discipline-desc">{getLocalized(cat.description, lang)}</p>
                      </div>
                      <span className="ed-discipline-meta">
                        <span>{cat.contentType}</span>
                        <ArrowUpRight size={18} className="ed-discipline-arrow" />
                      </span>
                    </Link>
                  </RevealBlock>
                ))}
              </div>
            </div>
          </section>
        );

      case 'videoShowcase':
        return (
          <section className="ed-section ed-showreel-atmosphere" key="videoShowcase">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">04 / {t.home.videoEyebrow}</p>
                    <h2 className="ed-section-title">{t.home.videoTitle}</h2>
                  </div>
                  <span className="ed-showreel-tags">
                    {getLocalized(settings.showreelLeftBadge, lang)} / {getLocalized(settings.showreelRightBadge, lang)}
                  </span>
                </div>
              </RevealBlock>

              <RevealBlock delay={0.08}>
                <div className="ed-cinema-stage">
                  {settings.showreelVideoUrl ? (
                    <video
                      poster={settings.showreelPosterUrl}
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="ed-cinema-media"
                    >
                      <source src={settings.showreelVideoUrl} />
                    </video>
                  ) : (
                    <img
                      src={settings.showreelPosterUrl}
                      alt={t.home.videoTitle}
                      referrerPolicy="no-referrer"
                      className="ed-cinema-media"
                    />
                  )}
                </div>
              </RevealBlock>
            </div>
          </section>
        );

      case 'recentProjects':
        return (
          <section className="ed-section" key="recentProjects">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">05 / {t.home.recentEyebrow}</p>
                    <h2 className="ed-section-title">{t.home.recentTitle}</h2>
                  </div>
                  <Link to="/portfolio" className="editorial-text-link">
                    <span>{t.home.viewAll}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </RevealBlock>

              <EditorialProjectGrid
                projects={recentProjects}
                categoryMap={categoryMap}
                onQuickPreview={setPreviewProject}
                defaultRhythm={['horizontal-wide', 'compact', 'vertical-tall', 'featured-large']}
              />
            </div>
          </section>
        );

      case 'videoGallery':
        if (videoProjects.length === 0) return null;
        return (
          <section className="ed-section ed-studio-atmosphere" key="videoGallery">
            <div className="ed-container">
              <RevealBlock>
                <div className="ed-section-head">
                  <div>
                    <p className="ed-eyebrow">{t.home.videoEyebrow}</p>
                    <h2 className="ed-section-title">{t.portfolio.videosOnly}</h2>
                  </div>
                  <Link to="/portfolio?media=VIDEO" className="editorial-text-link">
                    <span>{t.home.viewAll}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </RevealBlock>

              <div className={`ed-motion-row count-${Math.min(videoProjects.length, 3)}`}>
                {videoProjects.map((vidProj) => (
                  <Link key={vidProj.id} to={`/portfolio/${vidProj.slug}`} className="ed-motion-card">
                    <div className="ed-motion-thumb">
                      <img
                        src={vidProj.videos[0]?.posterUrl || vidProj.coverImageUrl}
                        alt={getLocalized(vidProj.title, lang)}
                        referrerPolicy="no-referrer"
                      />
                      <span className="ed-motion-play-circle">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </div>
                    <div className="ed-motion-caption">
                      <span className="ed-work-meta">
                        {categoryMap.get(vidProj.categoryId)
                          ? getLocalized(categoryMap.get(vidProj.categoryId)!.name, lang)
                          : t.portfolio.videoBadge}
                      </span>
                      <h3>{getLocalized(vidProj.title, lang)}</h3>
                      <p className="ed-work-excerpt">{getLocalized(vidProj.shortDescription, lang)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'contactCta':
        return (
          <section className="ed-cta-band-open" key="contactCta">
            <div className="ed-container ed-cta-open-inner">
              <RevealBlock className="ed-cta-copy">
                <p className="ed-eyebrow">{t.contact.eyebrow}</p>
                <h2>{t.home.ctaTitle}</h2>
                <p>{t.home.ctaSubtitle}</p>
              </RevealBlock>
              <RevealBlock delay={0.08} className="ed-cta-actions">
                <Link to="/contact" className="btn-editorial ed-cta-btn-lg">
                  <span>{t.home.ctaButton}</span>
                  <ArrowUpRight size={17} />
                </Link>
                <a href={`mailto:${profile.email}`} className="editorial-text-link">
                  <span>{profile.email}</span>
                  <ArrowUpRight size={15} />
                </a>
              </RevealBlock>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <SeoHead
        title={getLocalized(settings.siteTitle, lang)}
        description={getLocalized(settings.siteDescription, lang)}
        image={profile.profileImageUrl}
      />

      {orderedSections.map((s) => renderSection(s.id))}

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
