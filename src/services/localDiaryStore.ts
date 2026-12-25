import {SHOWCASE_PROFILE, getShowcaseBooks} from '../data/showcaseBooks';
import type {MovieBook, UserProfile} from '../types';

const BOOKS_KEY = 'reel_diary_books_v1';
const PROFILE_KEY = 'reel_diary_profile_v1';

export function loadLocalBooks(): MovieBook[] {
  try {
    const raw = window.localStorage.getItem(BOOKS_KEY);
    if (!raw) return getShowcaseBooks();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as MovieBook[];
  } catch {
    // Fall back to starter shelf if storage is unavailable or corrupted
  }
  return getShowcaseBooks();
}

export function saveLocalBooks(books: MovieBook[]): void {
  try {
    window.localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
  } catch {
    // Ignore quota errors cleanly so the UI remains usable in-session
  }
}

export function loadLocalProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return {...SHOWCASE_PROFILE};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        ...SHOWCASE_PROFILE,
        ...(parsed as Partial<UserProfile>),
      };
    }
  } catch {
    // Fall back to default local profile
  }
  return {...SHOWCASE_PROFILE};
}

export function saveLocalProfile(profile: UserProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors cleanly
  }
}

/**
 * Compresses an uploaded image file to a compact JPEG/WebP data URL so it fits
 * comfortably in localStorage without requiring cloud login or Firebase Storage.
 */
export async function readImageAsDataUrl(file: File, maxDim = 960): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
