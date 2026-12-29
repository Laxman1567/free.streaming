import { useEffect, useMemo, useState } from 'react';
import { CategoryId, extractDomain, isSafeHttpUrl } from '../data/directory';

interface SiteLogoProps {
  name: string;
  url: string;
  logoUrl?: string;
  category?: CategoryId;
  size?: 'sm' | 'md' | 'lg';
}

const FALLBACK_COLORS: Record<CategoryId, string> = {
  'Movies & Shows': 'bg-orange-500/20 text-orange-300 border-orange-500/35',
  Anime: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
  'Live TV & Sports': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
  'Paid Services': 'bg-violet-500/20 text-violet-300 border-violet-500/35',
  Apps: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35',
  'Free Games': 'bg-sky-500/20 text-sky-300 border-sky-500/35',
  Music: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/35',
};

export function SiteLogo({
  name,
  url,
  logoUrl,
  category = 'Movies & Shows',
  size = 'md',
}: SiteLogoProps) {
  const domain = extractDomain(url);
  const initial = (name.trim().charAt(0) || domain.charAt(0) || '?').toUpperCase();

  const sources = useMemo(() => {
    const list: string[] = [];
    if (logoUrl && isSafeHttpUrl(logoUrl)) {
      list.push(logoUrl);
    }
    if (domain && domain.includes('.')) {
      list.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`);
      list.push(`https://icon.horse/icon/${encodeURIComponent(domain)}`);
      list.push(`https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`);
    }
    return list;
  }, [domain, logoUrl]);

  const [sourceIndex, setSourceIndex] = useState(0);

  useEffect(() => {
    setSourceIndex(0);
  }, [domain, logoUrl]);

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

  const activeSrc = sources[sourceIndex];

  if (!activeSrc) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center border font-display font-bold ${boxClass} ${textClass} ${FALLBACK_COLORS[category]}`}
      >
        {initial}
      </span>
    );
  }

  const advanceSource = () => {
    setSourceIndex((prev) => prev + 1);
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border ${bgClass} ${boxClass}`}
    >
      <img
        key={activeSrc}
        src={activeSrc}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={advanceSource}
        onLoad={(e) => {
          const img = e.currentTarget;
          // Skip tiny generic 16x16 placeholders when another logo provider is available
          if (
            size === 'lg' &&
            sourceIndex < sources.length - 1 &&
            img.naturalWidth > 0 &&
            img.naturalWidth <= 16 &&
            img.naturalHeight <= 16
          ) {
            advanceSource();
          }
        }}
        className={`${imgClass} object-contain`}
      />
    </span>
  );
}
