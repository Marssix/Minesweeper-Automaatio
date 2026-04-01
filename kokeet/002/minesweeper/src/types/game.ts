export type CellState = 'unrevealed' | 'flagged' | 'revealed';
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  adjacentMines: number;
  state: CellState;
  isDetonated: boolean;
  isWrongFlag: boolean;
}

export interface DifficultyConfig {
  preset: 'beginner' | 'intermediate' | 'expert' | 'custom';
  rows: number;
  cols: number;
  mineCount: number;
}

export const PRESETS: Record<string, DifficultyConfig> = {
  beginner:     { preset: 'beginner',     rows: 9,  cols: 9,  mineCount: 10 },
  intermediate: { preset: 'intermediate', rows: 16, cols: 16, mineCount: 40 },
  expert:       { preset: 'expert',       rows: 16, cols: 30, mineCount: 99 },
};
