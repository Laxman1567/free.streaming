import { useState } from 'react';

interface AnimeLogoProps {
  className?: string;
}

export const ANIME_LOGO_SRC =
  './assets/aistudio/an-anime-character-with-black-hair-and-red-eyes-free-vector_ef599ebf.jpg';

export function AnimeLogo({ className = 'h-8 w-8' }: AnimeLogoProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`overflow-hidden rounded-full border border-amber-500/45 bg-[#12141B] shrink-0 ${className}`}
    >
      {!imgError ? (
        <img
          src={ANIME_LOGO_SRC}
          alt="Nachindhaa anime logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="64" height="64" rx="32" fill="#12141B" />
          <path
            d="M16 18L24 30L32 24L40 30L48 18L46 42L32 50L18 42L16 18Z"
            fill="#191D29"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="18" r="2.5" fill="#F59E0B" />
        </svg>
      )}
    </div>
  );
}
