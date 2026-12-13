import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Category, HeroShowcaseConfig, Project } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getLocalized } from '../utils/formatters';
import { DEFAULT_SHOWCASE_CONFIG } from '../config/defaults';

interface HeroShowcaseProps {
  projects: Project[];
  categories: Category[];
  config?: HeroShowcaseConfig;
  onQuickPreview?: (project: Project) => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  projects,
  categories,
  config,
  onQuickPreview
}) => {
  const { lang, dir, t } = useLanguage();
  const prefersReduced = useReducedMotion();

  const mergedConfig = useMemo<HeroShowcaseConfig>(
    () => ({ ...DEFAULT_SHOWCASE_CONFIG, ...config }),
    [config]
  );

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const slides = useMemo(() => {
    const published = projects.filter((p) => p.isPublished);
    const byId = new Map(published.map((p) => [p.id, p]));
    const selected: Project[] = [];

    if (mergedConfig.projectIds?.length) {
      mergedConfig.projectIds.forEach((id) => {
        const match = byId.get(id);
        if (match && !selected.some((s) => s.id === match.id)) {
          selected.push(match);
        }
      });
    }

    if (selected.length === 0) {
      const featured = published.filter((p) => p.isFeatured);
      return (featured.length > 0 ? featured : published).slice(0, 5);
    }

    return selected;
  }, [projects, mergedConfig.projectIds]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);

  const isPaused =
    manualPaused ||
    (mergedConfig.pauseOnHover && isHovered) ||
    !mergedConfig.autoRotate ||
    Boolean(prefersReduced) ||
    slides.length <= 1;

  useEffect(() => {
    if (isPaused) return;
    const interval = Math.max(2500, mergedConfig.intervalMs || 5500);
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [isPaused, mergedConfig.intervalMs, slides.length]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] || slides[0];
  const category = categoryMap.get(current.categoryId);
  const title = getLocalized(current.title, lang);
  const shortDesc = getLocalized(current.shortDescription, lang);
  const catLabel = category ? getLocalized(category.name, lang) : current.mediaType;
  const activeVideo = current.mediaType === 'VIDEO' ? current.videos[0] : undefined;
  const isDirectVideoFile =
    activeVideo && /\.(mp4|webm|ogg)(\?|$)/i.test(activeVideo.url);

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const getMotionVariants = () => {
    if (prefersReduced || mergedConfig.transitionStyle === 'crossfade') {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 }
      };
    }
    if (mergedConfig.transitionStyle === 'slide') {
      const offset = dir === 'rtl' ? -36 : 36;
      return {
        initial: { opacity: 0, x: direction * offset },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -direction * offset }
      };
    }
    return {
      initial: { opacity: 0, scale: 1.045 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.985 }
    };
  };

  const variants = getMotionVariants();

  return (
    <div
      className="ed-showcase-stage"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label={t.hero.showcaseLabel}
    >
      <div className="ed-showcase-frame">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: prefersReduced ? 0.12 : 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="ed-showcase-slide"
          >
            {isDirectVideoFile && activeVideo ? (
              <video
                key={activeVideo.url}
                src={activeVideo.url}
                poster={activeVideo.posterUrl || current.coverImageUrl}
                autoPlay={!prefersReduced}
                loop
                muted={videoMuted}
                playsInline
                className="ed-showcase-media"
              />
            ) : (
              <img
                src={current.coverImageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="ed-showcase-media"
                style={{ objectFit: current.imageFit === 'contain' ? 'contain' : 'cover' }}
              />
            )}

            <div className="ed-showcase-scrim" />

            <div className="ed-showcase-top-bar">
              <span className="ed-showcase-kicker">
                <span>{catLabel}</span>
                <span aria-hidden="true">/</span>
                <span className="tabular-nums">{current.creationDate?.slice(0, 4) || '2025'}</span>
              </span>

              <div className="ed-showcase-quick-actions">
                {isDirectVideoFile && (
                  <button
                    type="button"
                    className="ed-showcase-icon-btn"
                    onClick={() => setVideoMuted((m) => !m)}
                    aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                  >
                    {videoMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                )}
                {onQuickPreview && current.mediaType === 'IMAGE' && (
                  <button
                    type="button"
                    className="ed-showcase-icon-btn"
                    onClick={() => onQuickPreview(current)}
                    aria-label={t.portfolio.quickPreview}
                    title={t.portfolio.quickPreview}
                  >
                    <Maximize2 size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="ed-showcase-caption">
              <h2 className="ed-showcase-title">
                <Link to={`/portfolio/${current.slug}`}>{title}</Link>
              </h2>
              <p className="ed-showcase-desc">{shortDesc}</p>

              <Link to={`/portfolio/${current.slug}`} className="ed-showcase-link">
                <span>{t.hero.viewCaseStudy}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {slides.length > 1 && (
        <div className="ed-showcase-controls">
          <div className="ed-showcase-nav-group">
            <button
              type="button"
              className="ed-showcase-ctrl-btn"
              onClick={goPrev}
              aria-label={t.hero.prevSlide}
            >
              {dir === 'rtl' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            </button>
            <span className="ed-showcase-counter tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} — {String(slides.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="ed-showcase-ctrl-btn"
              onClick={goNext}
              aria-label={t.hero.nextSlide}
            >
              {dir === 'rtl' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
            {mergedConfig.autoRotate && !prefersReduced && (
              <button
                type="button"
                className="ed-showcase-ctrl-btn"
                onClick={() => setManualPaused((p) => !p)}
                aria-label={manualPaused ? t.hero.resumeShowcase : t.hero.pauseShowcase}
                title={manualPaused ? t.hero.resumeShowcase : t.hero.pauseShowcase}
              >
                {manualPaused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            )}
          </div>

          {mergedConfig.showIndicators && (
            <div className="ed-showcase-dots" role="tablist" aria-label="Showcase slides">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={getLocalized(slide.title, lang)}
                  className={`ed-showcase-dot ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => {
                    setDirection(idx >= activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
