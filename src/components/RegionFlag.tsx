import { useState } from 'react';
import { Globe } from 'lucide-react';
import { REGION_CODES, RegionId } from '../data/directory';

const REGION_ISO: Partial<Record<RegionId, string>> = {
  'United States': 'us',
  India: 'in',
  Russia: 'ru',
  Germany: 'de',
  France: 'fr',
  Brazil: 'br',
  Japan: 'jp',
  'South Korea': 'kr',
  Spain: 'es',
  Italy: 'it',
  Poland: 'pl',
  Netherlands: 'nl',
  Portugal: 'pt',
  Finland: 'fi',
  Egypt: 'eg',
};

interface RegionFlagProps {
  region: 'All' | RegionId;
  size?: 'sm' | 'md';
}

export function RegionFlag({ region, size = 'sm' }: RegionFlagProps) {
  const [failed, setFailed] = useState(false);
  const dims = size === 'sm' ? 'h-3 w-4' : 'h-3.5 w-5';

  if (region === 'All') {
    return <Globe className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />;
  }

  if (region === 'Kurdistan') {
    return (
      <svg
        viewBox="0 0 24 16"
        className={`${dims} shrink-0 rounded-[2px] border border-white/15`}
        aria-hidden="true"
      >
        <rect width="24" height="5.34" y="0" fill="#ED2024" />
        <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
        <rect width="24" height="5.34" y="10.66" fill="#278E43" />
        <circle cx="12" cy="8" r="2.7" fill="#F9B208" />
      </svg>
    );
  }

  const iso = REGION_ISO[region];
  if (!iso || failed) {
    return (
      <span className="font-mono-tabular text-[10px] font-semibold text-zinc-400 shrink-0">
        {REGION_CODES[region]}
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${iso}.png`}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`${dims} shrink-0 rounded-[2px] border border-white/15 object-cover`}
    />
  );
}
