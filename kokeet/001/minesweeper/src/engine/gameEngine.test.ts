import { describe, it, expect } from 'vitest';
import {
  createEmptyBoard,
  placeMines,
  computeAdjacentCounts,
  revealCell,
  toggleFlag,
  chordReveal,
  checkWin,
  flagAllMines,
  revealAllMines,
} from './gameEngine';

// ---------------------------------------------------------------------------
// createEmptyBoard
// ---------------------------------------------------------------------------

describe('createEmptyBoard', () => {
  it('creates the correct dimensions', () => {
    const board = createEmptyBoard(9, 9);
    expect(board).toHaveLength(9);
    expect(board[0]).toHaveLength(9);
  });

  it('all cells are hidden, mine-free, with zero adjacent mines', () => {
    const board = createEmptyBoard(4, 4);
    for (const row of board) {
      for (const cell of row) {
        expect(cell.state).toBe('hidden');
        expect(cell.isMine).toBe(false);
        expect(cell.adjacentMines).toBe(0);
      }
    }
  });

  it('assigns correct row/col indices', () => {
    const board = createEmptyBoard(3, 4);
    expect(board[2][3].row).toBe(2);
    expect(board[2][3].col).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// placeMines
// ---------------------------------------------------------------------------

describe('placeMines', () => {
  it('places the correct number of mines', () => {
    const board = createEmptyBoard(9, 9);
    const result = placeMines(board, 0, 10);
    const mineCount = result.flat().filter(c => c.isMine).length;
    expect(mineCount).toBe(10);
  });

  it('never places a mine on the safe index', () => {
    for (let i = 0; i < 20; i++) {
      const board = createEmptyBoard(9, 9);
      const result = placeMines(board, 40, 10); // centre cell of 9x9
      expect(result[4][4].isMine).toBe(false);
    }
  });

  it('fills adjacentMines after placing', () => {
    const board = createEmptyBoard(3, 3);
    const result = placeMines(board, 4, 1); // place 1 mine somewhere (not centre)
    const hasNonZero = result.flat().some(c => !c.isMine && c.adjacentMines > 0);
    expect(hasNonZero).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// computeAdjacentCounts
// ---------------------------------------------------------------------------

describe('computeAdjacentCounts', () => {
  it('corner mine gives count 1 to adjacent cells', () => {
    // 3x3 board, mine at (0,0)
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board = computeAdjacentCounts(board);
    expect(board[0][1].adjacentMines).toBe(1);
    expect(board[1][0].adjacentMines).toBe(1);
    expect(board[1][1].adjacentMines).toBe(1);
    // Cells not adjacent to corner
    expect(board[0][2].adjacentMines).toBe(0);
    expect(board[2][2].adjacentMines).toBe(0);
  });

  it('mine cell has adjacentMines 0', () => {
    let board = createEmptyBoard(3, 3);
    board[1][1] = { ...board[1][1], isMine: true };
    board = computeAdjacentCounts(board);
    expect(board[1][1].adjacentMines).toBe(0);
  });

  it('centre cell surrounded by 8 mines has count 8', () => {
    let board = createEmptyBoard(3, 3);
    // Mark all cells as mines except centre
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r !== 1 || c !== 1) {
          board[r][c] = { ...board[r][c], isMine: true };
        }
      }
    }
    board = computeAdjacentCounts(board);
    expect(board[1][1].adjacentMines).toBe(8);
  });
});

// ---------------------------------------------------------------------------
// revealCell
// ---------------------------------------------------------------------------

describe('revealCell', () => {
  it('reveals a single numbered cell', () => {
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board = computeAdjacentCounts(board);
    const result = revealCell(board, 0, 1);
    expect(result[0][1].state).toBe('revealed');
    // Numbered cell — neighbours should NOT auto-reveal
    expect(result[0][2].state).toBe('hidden');
  });

  it('flood-fills from a zero-adjacent cell', () => {
    // 5x5 board: single mine at (0,0); clicking (4,4) should reveal most cells
    let board = createEmptyBoard(5, 5);
    board[0][0] = { ...board[0][0], isMine: true };
    board = computeAdjacentCounts(board);
    const result = revealCell(board, 4, 4);
    // (4,4) is far from mine — it should be revealed, as should many neighbours
    expect(result[4][4].state).toBe('revealed');
    expect(result[4][3].state).toBe('revealed');
    expect(result[3][4].state).toBe('revealed');
  });

  it('does not reveal flagged cells', () => {
    let board = createEmptyBoard(3, 3);
    board = computeAdjacentCounts(board);
    board[0][1] = { ...board[0][1], state: 'flagged' };
    // Clicking (0,0) should flood-fill but skip the flagged cell
    const result = revealCell(board, 0, 0);
    expect(result[0][1].state).toBe('flagged');
  });

  it('no-op when cell is already revealed', () => {
    let board = createEmptyBoard(3, 3);
    board = computeAdjacentCounts(board);
    board[1][1] = { ...board[1][1], state: 'revealed' };
    const result = revealCell(board, 1, 1);
    expect(result).toBe(board); // same reference — no clone needed
  });

  it('reveals a mine cell', () => {
    let board = createEmptyBoard(3, 3);
    board[1][1] = { ...board[1][1], isMine: true };
    board = computeAdjacentCounts(board);
    const result = revealCell(board, 1, 1);
    expect(result[1][1].state).toBe('revealed');
    expect(result[1][1].isMine).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// toggleFlag
// ---------------------------------------------------------------------------

describe('toggleFlag', () => {
  it('cycles: hidden → flagged → question → hidden', () => {
    let board = createEmptyBoard(3, 3);
    board = toggleFlag(board, 1, 1);
    expect(board[1][1].state).toBe('flagged');
    board = toggleFlag(board, 1, 1);
    expect(board[1][1].state).toBe('question');
    board = toggleFlag(board, 1, 1);
    expect(board[1][1].state).toBe('hidden');
  });

  it('no-op on revealed cell', () => {
    let board = createEmptyBoard(3, 3);
    board[1][1] = { ...board[1][1], state: 'revealed' };
    const result = toggleFlag(board, 1, 1);
    expect(result[1][1].state).toBe('revealed');
  });
});

// ---------------------------------------------------------------------------
// chordReveal
// ---------------------------------------------------------------------------

describe('chordReveal', () => {
  function buildBoard(): ReturnType<typeof createEmptyBoard> {
    // 3x3: mine at (0,0), everything else safe; (1,1) is revealed with adjacentMines=1
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board = computeAdjacentCounts(board);
    board[0][1] = { ...board[0][1], state: 'flagged' };
    board[1][1] = { ...board[1][1], state: 'revealed' };
    return board;
  }

  it('reveals neighbours when flag count matches adjacentMines', () => {
    const board = buildBoard();
    expect(board[1][1].adjacentMines).toBe(1); // one mine adjacent
    const result = chordReveal(board, 1, 1);
    // All non-flagged neighbours of (1,1) that are hidden should be revealed
    expect(result[0][2].state).toBe('revealed');
  });

  it('no-op when flag count does not match', () => {
    let board = buildBoard();
    // Remove flag so count is 0 but adjacentMines is 1
    board[0][1] = { ...board[0][1], state: 'hidden' };
    const result = chordReveal(board, 1, 1);
    expect(result).toBe(board);
  });

  it('no-op on hidden cell', () => {
    const board = createEmptyBoard(3, 3);
    const result = chordReveal(board, 1, 1);
    expect(result).toBe(board);
  });
});

// ---------------------------------------------------------------------------
// checkWin
// ---------------------------------------------------------------------------

describe('checkWin', () => {
  it('returns false when some non-mine cells are hidden', () => {
    let board = createEmptyBoard(3, 3);
    board[1][1] = { ...board[1][1], isMine: true };
    board = computeAdjacentCounts(board);
    expect(checkWin(board)).toBe(false);
  });

  it('returns true when all non-mine cells are revealed', () => {
    let board = createEmptyBoard(2, 2);
    board[0][0] = { ...board[0][0], isMine: true };
    board = computeAdjacentCounts(board);
    // Reveal remaining three cells
    board[0][1] = { ...board[0][1], state: 'revealed' };
    board[1][0] = { ...board[1][0], state: 'revealed' };
    board[1][1] = { ...board[1][1], state: 'revealed' };
    expect(checkWin(board)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// flagAllMines / revealAllMines
// ---------------------------------------------------------------------------

describe('flagAllMines', () => {
  it('flags every mine cell', () => {
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board[2][2] = { ...board[2][2], isMine: true };
    board = flagAllMines(board);
    expect(board[0][0].state).toBe('flagged');
    expect(board[2][2].state).toBe('flagged');
    expect(board[1][1].state).toBe('hidden');
  });
});

describe('revealAllMines', () => {
  it('reveals all mines and marks triggered one', () => {
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board[1][2] = { ...board[1][2], isMine: true };
    board = revealAllMines(board, 0, 0);
    expect(board[0][0].state).toBe('revealed');
    expect(board[0][0].triggeredMine).toBe(true);
    expect(board[1][2].state).toBe('revealed');
    expect(board[1][2].triggeredMine).toBeUndefined();
  });

  it('does not alter non-mine cells', () => {
    let board = createEmptyBoard(3, 3);
    board[0][0] = { ...board[0][0], isMine: true };
    board = revealAllMines(board, 0, 0);
    expect(board[1][1].state).toBe('hidden');
  });
});
