import { useEffect, useState } from 'react';
import {
  extractAtmosphereFromRgbaBuffer,
  NEUTRAL_GRAPHITE_ATMOSPHERE,
  type AvatarAtmospherePalette,
} from '../lib/avatar-palette';

const paletteCache = new Map<string, AvatarAtmospherePalette>();
const inflightRequests = new Map<string, Promise<AvatarAtmospherePalette>>();

function sampleAvatarUrl(url: string): Promise<AvatarAtmospherePalette> {
  const cached = paletteCache.get(url);
  if (cached) return Promise.resolve(cached);

  const existing = inflightRequests.get(url);
  if (existing) return existing;

  const promise = new Promise<AvatarAtmospherePalette>((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(NEUTRAL_GRAPHITE_ATMOSPHERE);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    const finish = (palette: AvatarAtmospherePalette) => {
      paletteCache.set(url, palette);
      inflightRequests.delete(url);
      resolve(palette);
    };

    img.onload = () => {
      try {
        const size = 28;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          finish(NEUTRAL_GRAPHITE_ATMOSPHERE);
          return;
        }
        // Sample the central 82% of the avatar so circular edges and portrait margins don't skew colors
        const sw = img.naturalWidth || img.width;
        const sh = img.naturalHeight || img.height;
        const cropX = sw * 0.09;
        const cropY = sh * 0.09;
        const cropW = sw * 0.82;
        const cropH = sh * 0.82;
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        const palette = extractAtmosphereFromRgbaBuffer(imageData.data);
        finish(palette);
      } catch {
        // Cross-origin tainted canvas fallback -> refined neutral graphite
        finish(NEUTRAL_GRAPHITE_ATMOSPHERE);
      }
    };

    img.onerror = () => {
      finish(NEUTRAL_GRAPHITE_ATMOSPHERE);
    };

    img.src = url;
  });

  inflightRequests.set(url, promise);
  return promise;
}

/**
 * Extracts and caches a restrained atmospheric color palette from an avatar URL.
 * Immediately returns neutral graphite fallback when no avatar URL is available.
 */
export function useAvatarAtmosphere(avatarUrl?: string): AvatarAtmospherePalette {
  const [palette, setPalette] = useState<AvatarAtmospherePalette>(() =>
    avatarUrl ? paletteCache.get(avatarUrl) ?? NEUTRAL_GRAPHITE_ATMOSPHERE : NEUTRAL_GRAPHITE_ATMOSPHERE
  );

  useEffect(() => {
    if (!avatarUrl) {
      setPalette(NEUTRAL_GRAPHITE_ATMOSPHERE);
      return;
    }

    const cached = paletteCache.get(avatarUrl);
    if (cached) {
      setPalette(cached);
      return;
    }

    let cancelled = false;
    sampleAvatarUrl(avatarUrl).then((resolved) => {
      if (!cancelled) setPalette(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, [avatarUrl]);

  return palette;
}
