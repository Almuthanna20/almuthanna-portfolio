import { AspectRatioOption } from '../types';

export function parseExternalVideoEmbed(url: string): { type: 'youtube' | 'vimeo' | 'direct'; embedUrl: string } {
  const trimmed = url.trim();
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch?.[1]) {
    return { type: 'youtube', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return { type: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  return { type: 'direct', embedUrl: trimmed };
}

export function aspectRatioToCss(ratio: AspectRatioOption | undefined): string | undefined {
  if (!ratio || ratio === 'auto') return undefined;
  return ratio.replace(':', ' / ');
}

export function validateMediaFile(
  file: File,
  kind: 'image' | 'video'
): { valid: boolean; error?: string } {
  if (kind === 'image') {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      return { valid: false, error: 'Unsupported image format. Allowed: JPG, PNG, WebP, GIF, SVG.' };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { valid: false, error: 'Image size exceeds 10 MB limit.' };
    }
  } else {
    const allowed = ['video/mp4', 'video/webm'];
    if (!allowed.includes(file.type)) {
      return { valid: false, error: 'Unsupported video format. Allowed: MP4, WebM.' };
    }
    if (file.size > 100 * 1024 * 1024) {
      return { valid: false, error: 'Video size exceeds 100 MB limit.' };
    }
  }
  return { valid: true };
}
