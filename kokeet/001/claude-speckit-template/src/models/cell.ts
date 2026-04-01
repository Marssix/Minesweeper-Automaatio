export interface Cell {
  readonly col: number;
  readonly row: number;
  readonly isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  readonly adjacentMines: number;
}

export type CellState =
  | "unrevealed"
  | "flagged"
  | "revealed-number"
  | "revealed-mine";

export function getCellState(cell: Cell): CellState {
  if (cell.isRevealed && cell.isMine) return "revealed-mine";
  if (cell.isRevealed) return "revealed-number";
  if (cell.isFlagged) return "flagged";
  return "unrevealed";
}
