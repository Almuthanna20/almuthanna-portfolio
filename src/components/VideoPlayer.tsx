import React from 'react';
import { VideoAsset } from '../types';
import { parseExternalVideoEmbed } from '../utils/media';

interface VideoPlayerProps {
  video: VideoAsset;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, className }) => {
  const parsed = parseExternalVideoEmbed(video.url);

  if (parsed.type === 'youtube' || parsed.type === 'vimeo') {
    return (
      <div className={className} style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 20, overflow: 'hidden' }}>
        <iframe
          src={parsed.embedUrl}
          title={video.title?.en || 'Project video'}
          style={{ width: '100%', height: '100%', border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <video
      className={className}
      controls
      preload="metadata"
      poster={video.posterUrl}
      muted
      playsInline
      style={{ width: '100%', borderRadius: 20, background: '#080b0f', maxHeight: '70vh' }}
    >
      <source src={parsed.embedUrl} />
    </video>
  );
};
