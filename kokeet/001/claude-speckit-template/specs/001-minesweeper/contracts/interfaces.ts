/**
 * Minesweeper — TypeScript interface contracts
 * Branch: 001-minesweeper | Date: 2026-03-27
 *
 * These interfaces define the boundaries between layers:
 *   models  ←→  services  ←→  UI
 * No implementation lives here.
 */

// ---------------------------------------------------------------------------
// Core domain types
// ---------------------------------------------------------------------------

export type GameState = "idle" | "active" | "won" | "lost";

export interface Cell {
  readonly col: number;
  readonly row: number;
  readonly isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  /** 0–8. Meaningless (0) when isMine is true. */
  readonly adjacentMines: number;
}

export interface Board {
  readonly width: number;
  readonly height: number;
  readonly mineCount: number;
  /** Indexed as cells[row][col] */
  readonly cells: Cell[][];
}

export interface DifficultyPreset {
  readonly name: "Beginner" | "Intermediate" | "Expert";
  readonly width: number;
  readonly height: number;
  readonly mineCount: number;
}

export interface Game {
  board: Board;
  state: GameState;
  flagCount: number;
  /** ms timestamp of first click; null while idle */
  startTime: number | null;
  /** Elapsed ms; updated while active, frozen on end */
  elapsedMs: number;
  /** Name of active preset, null for custom */
  presetName: "Beginner" | "Intermediate" | "Expert" | null;
}

export interface BestTime {
  presetName: "Beginner" | "Intermediate" | "Expert";
  elapsedMs: number;
}

export interface CustomGridConfig {
  width: number;   // 2–50
  height: number;  // 2–30
  mineCount: number; // 1 ≤ mineCount < width × height
}

// ---------------------------------------------------------------------------
// BoardService — pure game-logic operations
// ---------------------------------------------------------------------------

export interface BoardService {
  /**
   * Create a new board with cells initialised to unrevealed, no mines placed yet.
   */
  createBoard(width: number, height: number, mineCount: number): Board;

  /**
   * Place mines randomly, guaranteeing `safeCells` are not mined.
   * Called on first click; `safeCells` is at minimum the first-clicked cell.
   * @param seed Optional seed for deterministic placement (use in tests).
   */
  placeMines(board: Board, safeCells: Array<{ col: number; row: number }>, seed?: number): void;

  /**
   * Calculate and set adjacentMines for all cells.
   * Must be called after placeMines.
   */
  calculateAdjacency(board: Board): void;

  /**
   * Reveal the cell at (col, row).
   * If adjacentMines === 0, flood-fills all connected zero-count cells.
   * Returns the set of newly revealed cells.
   * Throws if cell is flagged or already revealed.
   */
  revealCell(board: Board, col: number, row: number): Cell[];

  /**
   * Toggle the flag on an unrevealed cell.
   * Throws if cell is already revealed.
   */
  toggleFlag(board: Board, col: number, row: number): void;

  /**
   * Perform a chord-click on a revealed numbered cell.
   * Reveals all unflagged neighbours if adjacentFlags === cell.adjacentMines.
   * Returns newly revealed cells (empty if precondition not met).
   */
  chordReveal(board: Board, col: number, row: number): Cell[];

  /**
   * Returns true if all non-mine cells are revealed.
   */
  isWon(board: Board): boolean;
}

// ---------------------------------------------------------------------------
// GameService — session lifecycle
// ---------------------------------------------------------------------------

export interface GameService {
  /**
   * Create a new Game in idle state for the given preset or custom config.
   */
  newGame(config: DifficultyPreset | CustomGridConfig): Game;

  /**
   * Handle the player's first left-click. Places mines (with first-click safety)
   * and transitions game state from idle → active.
   */
  handleFirstClick(game: Game, col: number, row: number): void;

  /**
   * Handle a left-click reveal on an active game. May trigger win/loss.
   * No-op if game is not active.
   */
  handleReveal(game: Game, col: number, row: number): void;

  /**
   * Handle a right-click flag toggle on an active game.
   * No-op if game is not active.
   */
  handleFlag(game: Game, col: number, row: number): void;

  /**
   * Handle a chord-click on an active game.
   * No-op if game is not active.
   */
  handleChord(game: Game, col: number, row: number): void;

  /**
   * Tick the elapsed timer. Call on every animation frame or interval.
   * No-op if game is not active.
   */
  tick(game: Game): void;
}

// ---------------------------------------------------------------------------
// StorageService — best time persistence
// ---------------------------------------------------------------------------

export interface StorageService {
  /**
   * Load the best time for a preset. Returns null if no record exists.
   */
  getBestTime(presetName: "Beginner" | "Intermediate" | "Expert"): BestTime | null;

  /**
   * Save a new best time, replacing any existing record only if elapsedMs is lower.
   * No-op for custom games (presetName is null).
   */
  saveBestTimeIfBetter(
    presetName: "Beginner" | "Intermediate" | "Expert" | null,
    elapsedMs: number
  ): void;

  /**
   * Load all three preset best times. Returns a map; missing entries are null.
   */
  getAllBestTimes(): Record<"Beginner" | "Intermediate" | "Expert", BestTime | null>;
}
