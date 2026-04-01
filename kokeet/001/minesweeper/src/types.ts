export type CellState = 'hidden' | 'revealed' | 'flagged' | 'question';
export type GamePhase = 'idle' | 'waiting' | 'playing' | 'won' | 'lost';
export type Difficulty = 'easy' | 'medium' | 'expert';

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  adjacentMines: number;
  state: CellState;
  triggeredMine?: boolean;
}

export interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  board: Cell[][];
  elapsed: number;
  minesRemaining: number;
}

export interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
  label: string;
}
