import type { Difficulty } from '../types';

const STORAGE_KEY = 'minesweeper_best_times';

export type BestTimes = Record<Difficulty, number | null>;

const DEFAULT: BestTimes = { easy: null, medium: null, expert: null };

export function loadBestTimes(): BestTimes {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw) as Partial<BestTimes>;
    return {
      easy:   typeof parsed.easy   === 'number' ? parsed.easy   : null,
      medium: typeof parsed.medium === 'number' ? parsed.medium : null,
      expert: typeof parsed.expert === 'number' ? parsed.expert : null,
    };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveBestTime(difficulty: Difficulty, seconds: number): void {
  try {
    const current = loadBestTimes();
    const best = current[difficulty];
    if (best === null || seconds < best) {
      current[difficulty] = seconds;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
  } catch {
    // localStorage unavailable — silently ignore
  }
}

export function clearBestTimes(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
