import type { CombatRank, MemberRecord } from '../types/zenyth';
import type { PublicMemberCosmetics } from './community-logic';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface AvatarAtmospherePalette {
  /** True when derived from an actual sampled avatar image; false for neutral graphite fallback */
  isExtracted: boolean;
  /** Primary dominant hue (0-360), null when neutral fallback */
  hue: number | null;
  /** Dark-mode restrained atmospheric surface tokens */
  dark: {
    baseWash: string;
    primaryGlow: string;
    secondaryGlow: string;
    rimHighlight: string;
    ambientShadow: string;
  };
  /** Porcelain Light-mode restrained editorial gallery wash tokens */
  light: {
    baseWash: string;
    primaryGlow: string;
    secondaryGlow: string;
    rimHighlight: string;
    ambientShadow: string;
  };
}

export interface MemberArtComposition {
  /** Oversized ultra-low-contrast architectural rank typography behind portrait */
  showRankWatermark: boolean;
  /** Delicate concentric circular rings centered behind portrait */
  showConcentricRings: boolean;
  /** Subtle diagonal studio specular sheen across upper surface */
  showStudioSheen: boolean;
  /** Subtle horizontal hairline accent behind portrait center */
  showAxisLine: boolean;
  /** True for Rank X classified understated monolith treatment */
  isClassifiedMonolith: boolean;
}

export const NEUTRAL_GRAPHITE_ATMOSPHERE: AvatarAtmospherePalette = {
  isExtracted: false,
  hue: null,
  dark: {
    baseWash: 'linear-gradient(168deg, rgba(36, 37, 42, 0.92) 0%, rgba(22, 23, 27, 0.98) 100%)',
    primaryGlow: 'radial-gradient(circle at 50% 24%, rgba(237, 234, 226, 0.085) 0%, transparent 66%)',
    secondaryGlow: 'radial-gradient(circle at 82% 88%, rgba(160, 164, 174, 0.06) 0%, transparent 60%)',
    rimHighlight: 'rgba(237, 234, 226, 0.14)',
    ambientShadow: 'rgba(0, 0, 0, 0.36)',
  },
  light: {
    baseWash: 'linear-gradient(168deg, rgba(255, 255, 253, 0.96) 0%, rgba(244, 241, 235, 0.92) 100%)',
    primaryGlow: 'radial-gradient(circle at 50% 24%, rgba(24, 24, 28, 0.045) 0%, transparent 66%)',
    secondaryGlow: 'radial-gradient(circle at 82% 88%, rgba(24, 24, 28, 0.03) 0%, transparent 60%)',
    rimHighlight: 'rgba(255, 255, 255, 0.92)',
    ambientShadow: 'rgba(20, 20, 24, 0.08)',
  },
};

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Converts a dominant primary + secondary HSL pair extracted from an avatar into
 * dark, desaturated, graphite-compatible atmospheric tokens for both Dark and Porcelain Light modes.
 */
export function buildRestrainedAtmosphere(
  primary: HslColor,
  secondary?: HslColor
): AvatarAtmospherePalette {
  const h1 = ((Math.round(primary.h) % 360) + 360) % 360;
  const h2 = secondary
    ? ((Math.round(secondary.h) % 360) + 360) % 360
    : (h1 + 24) % 360;

  // Keep saturation strictly restrained so cards never look neon or rainbow-tinted
  const darkSat1 = clamp(Math.round(primary.s * 0.48), 10, 28);
  const darkSat2 = clamp(Math.round((secondary?.s ?? primary.s) * 0.36), 8, 22);
  const lightSat1 = clamp(Math.round(primary.s * 0.32), 8, 20);
  const lightSat2 = clamp(Math.round((secondary?.s ?? primary.s) * 0.24), 6, 16);

  return {
    isExtracted: true,
    hue: h1,
    dark: {
      baseWash: `linear-gradient(166deg, hsla(${h1}, ${darkSat1}%, 19%, 0.94) 0%, hsla(${h2}, ${Math.max(6, darkSat2 - 4)}%, 11%, 0.98) 100%)`,
      primaryGlow: `radial-gradient(circle at 50% 24%, hsla(${h1}, ${clamp(darkSat1 + 8, 12, 34)}%, 46%, 0.24) 0%, hsla(${h1}, ${darkSat1}%, 26%, 0.08) 44%, transparent 72%)`,
      secondaryGlow: `radial-gradient(circle at 84% 92%, hsla(${h2}, ${darkSat2}%, 38%, 0.16) 0%, transparent 62%)`,
      rimHighlight: `hsla(${h1}, ${clamp(darkSat1, 8, 24)}%, 84%, 0.2)`,
      ambientShadow: `hsla(${h1}, ${darkSat1}%, 6%, 0.48)`,
    },
    light: {
      baseWash: `linear-gradient(166deg, hsla(${h1}, ${lightSat1}%, 96%, 0.96) 0%, hsla(${h2}, ${lightSat2}%, 91%, 0.94) 100%)`,
      primaryGlow: `radial-gradient(circle at 50% 24%, hsla(${h1}, ${clamp(lightSat1 + 6, 10, 26)}%, 62%, 0.16) 0%, hsla(${h1}, ${lightSat1}%, 72%, 0.05) 48%, transparent 72%)`,
      secondaryGlow: `radial-gradient(circle at 84% 92%, hsla(${h2}, ${lightSat2}%, 64%, 0.11) 0%, transparent 62%)`,
      rimHighlight: 'rgba(255, 255, 255, 0.94)',
      ambientShadow: `hsla(${h1}, ${lightSat1}%, 20%, 0.1)`,
    },
  };
}

/**
 * Pure RGBA pixel-buffer dominant color extractor (runs in browser canvas or Node unit tests).
 * Ignores clipped pure-white/black margins (e.g. letterboxed portraits) and buckets hues by weight.
 */
export function extractAtmosphereFromRgbaBuffer(
  rgba: Uint8ClampedArray | number[]
): AvatarAtmospherePalette {
  if (!rgba || rgba.length < 4) {
    return NEUTRAL_GRAPHITE_ATMOSPHERE;
  }

  // 18 hue buckets (20 deg each) + neutral luminance accumulator
  const buckets = Array.from({ length: 18 }, () => ({
    weight: 0,
    rSum: 0,
    gSum: 0,
    bSum: 0,
  }));

  let validSamples = 0;
  let allRSum = 0;
  let allGSum = 0;
  let allBSum = 0;

  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const r = rgba[i] ?? 0;
    const g = rgba[i + 1] ?? 0;
    const b = rgba[i + 2] ?? 0;
    const a = rgba[i + 3] ?? 255;

    if (a < 140) continue;

    const hsl = rgbToHsl(r, g, b);
    // Filter out blown-out pure white borders or crushed pure black pixels
    if (hsl.l >= 93 || hsl.l <= 5) continue;

    validSamples += 1;
    allRSum += r;
    allGSum += g;
    allBSum += b;

    // Emphasize mid-tone colors with genuine tonal presence over flat gray pixels
    const chromaWeight = hsl.s >= 8 ? 1 + (hsl.s / 100) * 2.4 : 0.25;
    const toneWeight = 1 - Math.abs(hsl.l - 46) / 60;
    const weight = Math.max(0.15, chromaWeight * Math.max(0.2, toneWeight));

    const bucketIdx = Math.floor(hsl.h / 20) % 18;
    const bucket = buckets[bucketIdx];
    bucket.weight += weight;
    bucket.rSum += r * weight;
    bucket.gSum += g * weight;
    bucket.bSum += b * weight;
  }

  if (validSamples === 0) {
    return NEUTRAL_GRAPHITE_ATMOSPHERE;
  }

  const rankedBuckets = buckets
    .filter((b) => b.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  if (rankedBuckets.length === 0) {
    return NEUTRAL_GRAPHITE_ATMOSPHERE;
  }

  const top = rankedBuckets[0];
  const primaryRgb: RgbColor = {
    r: Math.round(top.rSum / top.weight),
    g: Math.round(top.gSum / top.weight),
    b: Math.round(top.bSum / top.weight),
  };
  const primaryHsl = rgbToHsl(primaryRgb.r, primaryRgb.g, primaryRgb.b);

  // If the entire avatar is genuinely monochrome (near-zero saturation), keep a subtle cool/warm graphite tint
  if (primaryHsl.s < 6) {
    const avgRgb: RgbColor = {
      r: Math.round(allRSum / validSamples),
      g: Math.round(allGSum / validSamples),
      b: Math.round(allBSum / validSamples),
    };
    const avgHsl = rgbToHsl(avgRgb.r, avgRgb.g, avgRgb.b);
    return buildRestrainedAtmosphere({ h: avgHsl.h || 215, s: 10, l: 24 });
  }

  // Pick a distinct secondary bucket at least 20 deg apart when available
  const secondBucket = rankedBuckets.find((bucket, idx) => {
    if (idx === 0) return false;
    const sr = Math.round(bucket.rSum / bucket.weight);
    const sg = Math.round(bucket.gSum / bucket.weight);
    const sb = Math.round(bucket.bSum / bucket.weight);
    const sHsl = rgbToHsl(sr, sg, sb);
    const diff = Math.abs(sHsl.h - primaryHsl.h);
    return Math.min(diff, 360 - diff) >= 20;
  });

  const secondaryHsl = secondBucket
    ? rgbToHsl(
        Math.round(secondBucket.rSum / secondBucket.weight),
        Math.round(secondBucket.gSum / secondBucket.weight),
        Math.round(secondBucket.bSum / secondBucket.weight)
      )
    : undefined;

  return buildRestrainedAtmosphere(primaryHsl, secondaryHsl);
}

const UPPER_WATERMARK_RANKS: ReadonlySet<CombatRank> = new Set(['X', 'SSS', 'SS', 'S', 'A']);
const STRUCTURED_RING_ROLES = new Set([
  'Lead Tactician',
  'Academy Trainer',
  'Rank Tester',
]);

/**
 * Selective art-direction composer: assigns restrained graphical motifs intentionally
 * based on actual rank tier, public role, and equipped cosmetics — never piling every
 * decorative technique onto every card.
 */
export function resolveMemberArtComposition(params: {
  member: Pick<MemberRecord, 'combatRank' | 'orgRole' | 'avatarUrl'>;
  cosmetics: PublicMemberCosmetics;
  hasExtractedAtmosphere: boolean;
}): MemberArtComposition {
  const { member, cosmetics, hasExtractedAtmosphere } = params;
  const isClassifiedMonolith = member.combatRank === 'X';

  if (isClassifiedMonolith) {
    return {
      showRankWatermark: true,
      showConcentricRings: true,
      showStudioSheen: false,
      showAxisLine: false,
      isClassifiedMonolith: true,
    };
  }

  const isUpperTier = UPPER_WATERMARK_RANKS.has(member.combatRank);
  const isStructuredRole = STRUCTURED_RING_ROLES.has(member.orgRole);
  const hasEquippedFrame = Boolean(cosmetics.frameValue);
  const hasEquippedTheme = Boolean(cosmetics.themeValue);

  // Selectively alternate motifs so adjacent cards feel curated rather than stamped identically
  const showConcentricRings = isStructuredRole || (hasEquippedFrame && !isUpperTier);
  const showRankWatermark = isUpperTier && !isStructuredRole;
  const showStudioSheen = hasExtractedAtmosphere || hasEquippedTheme;
  const showAxisLine = !showConcentricRings && !showRankWatermark;

  return {
    showRankWatermark,
    showConcentricRings,
    showStudioSheen,
    showAxisLine,
    isClassifiedMonolith: false,
  };
}
