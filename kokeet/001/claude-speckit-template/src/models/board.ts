import type { Cell } from "./cell.js";

export interface Board {
  readonly width: number;
  readonly height: number;
  readonly mineCount: number;
  /** Indexed as cells[row][col] */
  readonly cells: Cell[][];
}
