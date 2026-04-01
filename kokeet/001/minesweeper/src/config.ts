import type { Difficulty, DifficultyConfig } from './types';

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy:   { rows: 9,  cols: 9,  mines: 10, label: 'Easy' },
  medium: { rows: 16, cols: 16, mines: 40, label: 'Medium' },
  expert: { rows: 16, cols: 30, mines: 99, label: 'Expert' },
};
