import type {PaletteSwatch} from '../types';
import {classifyHexFamily} from './diaryAnalytics';

type Rgb = [number, number, number];

function rgbToHex([r, g, b]: Rgb): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

function distSq(a: Rgb, b: Rgb): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

function moodForFamily(family: string): string {
  switch (family) {
    case 'Teal':
    case 'Indigo':
      return 'Surreal';
    case 'Amber':
    case 'Rose':
      return 'Nostalgic';
    case 'Slate':
    case 'Plum':
    case 'Charcoal':
      return 'Tense';
    default:
      return 'Cozy';
  }
}

/**
 * Pure TypeScript fallback matching scripts/extract_palette.py k-means logic
 * for static hosting (e.g. GitHub Pages) or offline mode.
 */
function localKmeansPalette(pixels: Rgb[], k = 5): PaletteSwatch[] {
  if (pixels.length === 0) return [];
  const count = Math.max(1, Math.min(k, 6, pixels.length));
  const centroids: Rgb[] = [[...pixels[0]]];

  while (centroids.length < count) {
    let farthest = pixels[0];
    let bestD = -1;
    for (const p of pixels) {
      let minD = Infinity;
      for (const c of centroids) {
        const d = distSq(p, c);
        if (d < minD) minD = d;
      }
      if (minD > bestD) {
        bestD = minD;
        farthest = p;
      }
    }
    centroids.push([...farthest]);
  }

  const assignments = new Array<number>(pixels.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    let changed = false;
    const sums: Rgb[] = centroids.map(() => [0, 0, 0]);
    const counts = new Array<number>(count).fill(0);

    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestCi = 0;
      let bestD = distSq(p, centroids[0]);
      for (let ci = 1; ci < count; ci++) {
        const d = distSq(p, centroids[ci]);
        if (d < bestD) {
          bestD = d;
          bestCi = ci;
        }
      }
      if (assignments[i] !== bestCi) {
        assignments[i] = bestCi;
        changed = true;
      }
      sums[bestCi][0] += p[0];
      sums[bestCi][1] += p[1];
      sums[bestCi][2] += p[2];
      counts[bestCi] += 1;
    }

    for (let ci = 0; ci < count; ci++) {
      if (counts[ci] > 0) {
        centroids[ci] = [
          sums[ci][0] / counts[ci],
          sums[ci][1] / counts[ci],
          sums[ci][2] / counts[ci],
        ];
      }
    }
    if (!changed) break;
  }

  const counts = new Array<number>(count).fill(0);
  for (const ci of assignments) counts[ci] += 1;
  const total = pixels.length;

  return centroids
    .map((rgb, ci) => {
      if (counts[ci] === 0) return null;
      const hex = rgbToHex(rgb);
      const family = classifyHexFamily(hex);
      return {
        hex,
        weight: Math.round((counts[ci] / total) * 1000) / 1000,
        family,
        mood: moodForFamily(family),
      };
    })
    .filter((item): item is PaletteSwatch => item !== null)
    .sort((a, b) => b.weight - a.weight);
}

async function sampleImagePixels(src: string, maxSamples = 900): Promise<Rgb[] | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const side = 42;
        const canvas = document.createElement('canvas');
        canvas.width = side;
        canvas.height = side;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, side, side);
        const data = ctx.getImageData(0, 0, side, side).data;
        const pixels: Rgb[] = [];
        const step = Math.max(1, Math.floor((side * side) / maxSamples));
        for (let i = 0; i < side * side; i += step) {
          const offset = i * 4;
          const alpha = data[offset + 3];
          if (alpha < 120) continue;
          pixels.push([data[offset], data[offset + 1], data[offset + 2]]);
        }
        resolve(pixels.length > 0 ? pixels : null);
      } catch {
        // Cross-origin tainted canvas
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Extracts dominant hex colors from an uploaded diary photo, ticket stub, or poster.
 * Sends sampled RGB pixels to the Python k-means endpoint (/api/palette/extract)
 * when available, and falls back smoothly to client-side k-means offline.
 */
export async function extractDominantPalette(
  imageSrc: string,
  k = 5,
): Promise<{palette: PaletteSwatch[]; source: 'python' | 'browser'}> {
  const pixels = await sampleImagePixels(imageSrc);
  if (!pixels || pixels.length === 0) {
    return {palette: [], source: 'browser'};
  }

  try {
    const res = await fetch('/api/palette/extract', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({pixels, k}),
    });
    if (res.ok) {
      const data = (await res.json()) as {palette?: PaletteSwatch[]};
      if (Array.isArray(data.palette) && data.palette.length > 0) {
        return {palette: data.palette, source: 'python'};
      }
    }
  } catch {
    // Fall back to in-browser k-means clustering when static-hosted or offline
  }

  return {palette: localKmeansPalette(pixels, k), source: 'browser'};
}
