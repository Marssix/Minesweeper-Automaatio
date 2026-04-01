import type { Cell } from '../types/game';

export function checkWin(cells: Cell[]): boolean {
  return cells.every((cell) => cell.isMine || cell.state === 'revealed');
}

export function revealAllMines(cells: Cell[], detonatedIndex: number): Cell[] {
  return cells.map((cell, idx) => {
    if (idx === detonatedIndex) {
      return { ...cell, state: 'revealed', isDetonated: true };
    }
    if (cell.isMine && cell.state !== 'revealed') {
      return { ...cell, state: 'revealed' };
    }
    // Mark flagged cells that are NOT mines as wrong flags
    if (!cell.isMine && cell.state === 'flagged') {
      return { ...cell, isWrongFlag: true };
    }
    return { ...cell };
  });
}
