import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface LightboxImageItem {
  url: string;
  caption?: string;
}

interface LightboxModalProps {
  items: LightboxImageItem[];
  initialIndex: number;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ items, initialIndex, onClose }) => {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

  const current = items[index];
  const hasMultiple = items.length > 1;

  const goPrev = () => {
    setZoom(1);
    setIndex((i) => (i - 1 + items.length) % items.length);
  };

  const goNext = () => {
    setZoom(1);
    setIndex((i) => (i + 1) % items.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasMultiple && e.key === 'ArrowLeft') goPrev();
      if (hasMultiple && e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasMultiple, items.length]);

  if (!current) return null;

  return (
    <motion.div
      className="lightbox-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className="lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lightbox-tool-btn"
          onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
          aria-label="Zoom out"
        >
          <ZoomOut size={18} />
        </button>
        <span className="tabular-nums" style={{ fontSize: 13, minWidth: 44, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          className="lightbox-tool-btn"
          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
          aria-label="Zoom in"
        >
          <ZoomIn size={18} />
        </button>
        <button type="button" className="lightbox-tool-btn" onClick={() => setZoom(1)} aria-label="Reset zoom">
          <RotateCcw size={16} />
        </button>
        <button type="button" className="lightbox-tool-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
      </div>

      {hasMultiple && (
        <button
          type="button"
          className="lightbox-nav-btn prev"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label="Previous image"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
        <img
          src={current.url}
          alt={current.caption || 'Artwork preview'}
          referrerPolicy="no-referrer"
          style={{ transform: `scale(${zoom})` }}
        />
      </div>

      {hasMultiple && (
        <button
          type="button"
          className="lightbox-nav-btn next"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label="Next image"
        >
          <ChevronRight size={22} />
        </button>
      )}

      {current.caption && (
        <div className="lightbox-caption" onClick={(e) => e.stopPropagation()}>
          {current.caption} {hasMultiple ? `(${index + 1}/${items.length})` : ''}
        </div>
      )}
    </motion.div>
  );
};
