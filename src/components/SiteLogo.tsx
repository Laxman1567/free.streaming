import { useState } from 'react';
import { CategoryId, extractDomain } from '../data/directory';

interface SiteLogoProps {
  name: string;
  url: string;
  category?: CategoryId;
  size?: 'sm' | 'md' | 'lg';
}

const FALLBACK_COLORS: Record<CategoryId, string> = {
  'Movies & Shows': 'bg-orange-500/20 text-orange-300 border-orange-500/35',
  Anime: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
  Manga: 'bg-sky-500/20 text-sky-300 border-sky-500/35',
  'Live TV & Sports': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
  'Paid Services': 'bg-violet-500/20 text-violet-300 border-violet-500/35',
  Apps: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35',
};

export function SiteLogo({ name, url, category = 'Movies & Shows', size = 'md' }: SiteLogoProps) {
  const [failed, setFailed] = useState(false);
  const domain = extractDomain(url);
  const initial = (name.trim().charAt(0) || domain.charAt(0) || '?').toUpperCase();
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;

  const boxClass =
    size === 'lg'
      ? 'h-10 w-10 rounded-lg'
      : size === 'sm'
        ? 'h-5 w-5 rounded'
        : 'h-7 w-7 rounded-md';
  const imgClass =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5';
  const textClass = size === 'lg' ? 'text-base' : size === 'sm' ? 'text-[10px]' : 'text-xs';
  const bgClass =
    size === 'lg'
      ? 'border-white/20 bg-white/95'
      : 'border-white/10 bg-[#1B1F2B]';

  if (failed || !domain || !domain.includes('.')) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center border font-display font-bold ${boxClass} ${textClass} ${FALLBACK_COLORS[category]}`}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border ${bgClass} ${boxClass}`}
    >
      <img
        src={faviconUrl}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${imgClass} object-contain`}
      />
    </span>
  );
}
