function escapeXml(str: string): string {
  return str.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return ch;
    }
  });
}

export function makeSvgArtwork(
  title: string,
  subtitle: string,
  bgStart: string,
  bgEnd: string,
  accent: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="630" cy="140" r="140" fill="${accent}" fill-opacity="0.18"/>
    <rect x="70" y="90" width="130" height="130" rx="28" transform="rotate(45 135 155)" fill="${accent}" fill-opacity="0.85"/>
    <rect x="115" y="135" width="40" height="40" rx="8" transform="rotate(45 135 155)" fill="${bgStart}"/>
    <path d="M0 470 Q 260 360 520 450 T 800 410 L 800 600 L 0 600 Z" fill="${accent}" fill-opacity="0.14"/>
    <text x="64" y="455" font-family="sans-serif" font-size="38" font-weight="700" fill="#ffffff">${escapeXml(title)}</text>
    <text x="64" y="505" font-family="sans-serif" font-size="22" font-weight="500" fill="${accent}">${escapeXml(subtitle)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makeLogoSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="64" viewBox="0 0 220 64">
    <rect x="6" y="10" width="42" height="42" rx="12" transform="rotate(45 27 31)" fill="#ffa500"/>
    <path d="M27 16 L39 40 H31 L27 31 L23 40 H15 Z" fill="#123b19"/>
    <text x="62" y="33" font-family="sans-serif" font-size="18" font-weight="700" fill="#ffffff">ALMUTHANNA</text>
    <text x="62" y="51" font-family="sans-serif" font-size="11" font-weight="600" letter-spacing="2" fill="#ffa500">BAHAREETH</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
