import type { Board } from "./board.js";

export type GameState = "idle" | "active" | "won" | "lost";

export interface Game {
  board: Board;
  state: GameState;
  flagCount: number;
  /** ms timestamp of first click; null while idle */
  startTime: number | null;
  /** Elapsed ms; updated while active, frozen on end */
  elapsedMs: number;
  /** Name of active preset, null for custom games */
  presetName: "Beginner" | "Intermediate" | "Expert" | null;
}

export interface CustomGridConfig {
  width: number;
  height: number;
  mineCount: number;
}
