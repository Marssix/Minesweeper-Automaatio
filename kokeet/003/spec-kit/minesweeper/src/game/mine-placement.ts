import type { GameConfig } from './types.ts';

/**
 * Randomly places mines on the grid, guaranteed to exclude the first-clicked cell.
 * Returns a Set of "row,col" strings for mine positions.
 */
export function placeMines(
  config: GameConfig,
  excludeRow: number,
  excludeCol: number,
): Set<string> {
  const candidates: string[] = [];

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      if (r !== excludeRow || c !== excludeCol) {
        candidates.push(`${r},${c}`);
      }
    }
  }

  // Fisher-Yates partial shuffle — only shuffle the portion we need
  for (let i = candidates.length - 1; i > candidates.length - 1 - config.mineCount; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j]!, candidates[i]!];
  }

  const mines = new Set<string>();
  for (let i = candidates.length - config.mineCount; i < candidates.length; i++) {
    mines.add(candidates[i]!);
  }
  return mines;
}
