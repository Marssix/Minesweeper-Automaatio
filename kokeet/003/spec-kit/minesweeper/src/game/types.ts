export type CellState = 'covered' | 'flagged' | 'revealed';
export type GameStatus = 'notStarted' | 'inProgress' | 'won' | 'lost';

export interface GameConfig {
  readonly cols: number;
  readonly rows: number;
  readonly mineCount: number;
}

export interface Cell {
  readonly row: number;
  readonly col: number;
  readonly isMine: boolean;
  readonly adjacentMineCount: number;
  readonly state: CellState;
}

export interface Game {
  readonly config: GameConfig;
  readonly grid: ReadonlyArray<ReadonlyArray<Cell>>;
  readonly status: GameStatus;
  readonly startTime: number | null;
  readonly endTime: number | null;
  readonly flagCount: number;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}
