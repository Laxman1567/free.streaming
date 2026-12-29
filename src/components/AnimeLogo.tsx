import { useEffect, useState } from 'react';

interface AnimeLogoProps {
  className?: string;
}

export const ANIME_LOGO_SRC =
  './assets/aistudio/an-anime-character-with-black-hair-and-red-eyes-free-vector_ef599ebf.jpg';

const CUSTOM_LOGO_STORAGE_KEY = 'nachindhaa_custom_logo_v1';
const LOGO_UPDATED_EVENT = 'nachindhaa-logo-updated';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_OUTPUT_PX = 256;
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

function updateFavicon(href: string, type?: string): void {
  if (typeof document === 'undefined') return;
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return;
  link.href = href;
  if (type) {
    link.type = type;
  } else if (href.startsWith('data:image/')) {
    const mimeMatch = href.match(/^data:(image\/[a-z]+);/);
    if (mimeMatch?.[1]) {
      link.type = mimeMatch[1];
    }
  } else {
    link.type = 'image/jpeg';
  }
}

export function getCustomLogoSrc(): string | null {
  try {
    const stored = localStorage.getItem(CUSTOM_LOGO_STORAGE_KEY);
    if (stored && SAFE_DATA_IMAGE_REGEX.test(stored)) {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

export function hasCustomLogo(): boolean {
  return Boolean(getCustomLogoSrc());
}

export function resetCustomLogo(): void {
  try {
    localStorage.removeItem(CUSTOM_LOGO_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  updateFavicon(ANIME_LOGO_SRC, 'image/jpeg');
  window.dispatchEvent(new Event(LOGO_UPDATED_EVENT));
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!SAFE_DATA_IMAGE_REGEX.test(rawUrl)) {
        reject(new Error('Unsupported image format. Please choose PNG, JPG, WebP, or GIF.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not load the selected image file.'));
      img.onload = () => {
        const { naturalWidth: w, naturalHeight: h } = img;
        if (w <= 0 || h <= 0) {
          reject(new Error('Invalid image dimensions.'));
          return;
        }

        // Center-crop square to look crisp inside the circular logo frame
        const side = Math.min(w, h);
        const sx = (w - side) / 2;
        const sy = (h - side) / 2;
        const outSize = Math.min(side, MAX_OUTPUT_PX);

        const canvas = document.createElement('canvas');
        canvas.width = outSize;
        canvas.height = outSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }

        ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);
        const targetMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl =
          targetMime === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.9);

        if (!SAFE_DATA_IMAGE_REGEX.test(dataUrl)) {
          reject(new Error('Failed to process the selected image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function saveCustomLogoFromFile(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Please select a PNG, JPG, WebP, or GIF image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image is too large. Please choose a file under 5 MB.');
  }

  const dataUrl = await resizeImageToDataUrl(file);
  try {
    localStorage.setItem(CUSTOM_LOGO_STORAGE_KEY, dataUrl);
  } catch {
    throw new Error('Browser storage is full. Please try a smaller image.');
  }
  updateFavicon(dataUrl);
  window.dispatchEvent(new Event(LOGO_UPDATED_EVENT));
  return dataUrl;
}

export function AnimeLogo({ className = 'h-8 w-8' }: AnimeLogoProps) {
  const [logoSrc, setLogoSrc] = useState<string>(() => getCustomLogoSrc() ?? ANIME_LOGO_SRC);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const syncLogo = () => {
      const next = getCustomLogoSrc() ?? ANIME_LOGO_SRC;
      setLogoSrc(next);
      setImgError(false);
      updateFavicon(next);
    };

    syncLogo();

    const onStorage = (event: StorageEvent) => {
      if (event.key === CUSTOM_LOGO_STORAGE_KEY || event.key === null) {
        syncLogo();
      }
    };

    window.addEventListener(LOGO_UPDATED_EVENT, syncLogo);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOGO_UPDATED_EVENT, syncLogo);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return (
    <div
      className={`overflow-hidden rounded-full border border-amber-500/45 bg-[#12141B] shrink-0 ${className}`}
    >
      {!imgError ? (
        <img
          src={logoSrc}
          alt="Nachindhaa logo"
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
