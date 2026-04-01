/**
 * test_F003_cell_reveal.js
 * Tests for: revealCell, floodFill (iterative BFS), updateCellDOM (class logic)
 *
 * Scenarios:
 *   3.1 revealCell reveals a numbered cell (adjacentMines > 0), increments revealedCount
 *   3.2 revealCell on empty cell triggers BFS flood-fill, reveals connected region
 *   3.3 revealCell skips flagged cells (no state change)
 *   3.4 revealCell skips already-revealed cells (no double-count)
 *   3.5 revealCell on mine cell triggers lose (gameState.gameOver = true)
 *   3.6 floodFill stops at numbered border cells (does not cross into mines)
 *   3.7 floodFill on Expert-size board does not overflow (iterative BFS)
 *   3.8 revealCell does nothing when gameState.gameOver is true
 *
 * Strategy:
 *   - Directly mutate gameState and gameState.board to set up scenarios
 *   - Patch (monkey-patch) DOM-dependent functions to no-ops before each test
 *   - Restore after each test
 *   - Only assert on pure state changes (revealedCount, cell.revealed, gameOver)
 */

import { assert, summary } from "./harness.js";
import {
  gameState,
  buildEmptyBoard,
  computeAdjacentCounts,
  revealCell,
  floodFill,
} from "../src/game.js";

// ----------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------

/**
 * Reset gameState to a known clean configuration and install a fresh board.
 * Patches out all DOM-dependent functions to no-ops.
 *
 * @param {Array<Array<import('../src/game.js').Cell>>} board
 */
function setupState(board) {
  Object.assign(gameState, {
    board,
    rows:           board.length,
    cols:           board[0].length,
    totalMines:     0,      // caller sets if needed
    flaggedCount:   0,
    revealedCount:  0,
    timerInterval:  null,
    elapsedSeconds: 0,
    gameOver:       false,
    firstClick:     false,  // mines already placed
  });
}

// Keep references to the real module-level DOM functions so we can stub them.
// Because game.js uses internal calls to these names, we cannot intercept them
// from outside the module; we CAN observe their effects via gameState mutation.
// For functions that only affect DOM (updateCellDOM, showEndMessage, stopTimer
// when interval is null), the absence of a real DOM is safe: the functions
// guard with `if (!boardEl) return` / `if (!container) return` etc.

// ----------------------------------------------------------------
// 3.1 revealCell reveals a numbered cell
// ----------------------------------------------------------------
{
  //  Layout (3x3):
  //    [M][ ][ ]
  //    [ ][ ][ ]
  //    [ ][ ][ ]
  //  M at (0,0) => (0,1),(1,0),(1,1) all have adjacentMines = 1
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board);

  // Reveal (0,1) - numbered cell (adjacentMines === 1)
  revealCell(0, 1);

  assert(board[0][1].revealed === true,  "3.1a revealCell: numbered cell is marked revealed");
  assert(gameState.revealedCount === 1,  "3.1b revealCell: revealedCount incremented to 1");
  assert(gameState.gameOver === false,   "3.1c revealCell: gameOver stays false for safe numbered cell");
}

// ----------------------------------------------------------------
// 3.2 revealCell on empty cell triggers BFS flood-fill
// ----------------------------------------------------------------
{
  //  Layout (5x5) - mine at (0,4) only.
  //  Cells (0,0)..(0,3) have adjacentMines=0 except those adjacent to (0,4).
  //  Clicking (4,0) (far corner, adjacentMines=0) should flood the whole
  //  empty interior and stop at the numbered border.
  //
  //  With mine at (0,4):
  //    row0: (0,0)=0  (0,1)=0  (0,2)=0  (0,3)=1  (0,4)=MINE
  //    row1: (1,0)=0  (1,1)=0  (1,2)=0  (1,3)=1  (1,4)=1
  //    row2: (2,0)=0  (2,1)=0  (2,2)=0  (2,3)=0  (2,4)=0
  //    ... all remaining cells have adjacentMines=0 or 1
  //
  //  Clicking (4,0) → flood-fill should reveal ALL non-mine cells.
  const board = buildEmptyBoard(5, 5);
  board[0][4].mine = true;
  computeAdjacentCounts(board);
  setupState(board);

  revealCell(4, 0);

  // All 24 non-mine cells should be revealed
  let revealedCells = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (!board[r][c].mine && board[r][c].revealed) revealedCells++;
    }
  }
  assert(revealedCells === 24, "3.2a revealCell: BFS reveals all 24 non-mine cells when clicking empty corner");
  assert(gameState.revealedCount === 24, "3.2b revealCell: revealedCount === 24 after full flood-fill");
  assert(board[0][4].revealed === false, "3.2c revealCell: mine cell is NOT revealed by flood-fill");
}

// ----------------------------------------------------------------
// 3.3 revealCell skips flagged cells
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  // No mines - all cells safe and empty
  computeAdjacentCounts(board);
  setupState(board);

  // Flag center cell
  board[1][1].flagged = true;
  gameState.flaggedCount = 1;

  revealCell(1, 1);

  assert(board[1][1].revealed === false,  "3.3a revealCell: flagged cell remains unrevealed");
  assert(gameState.revealedCount === 0,   "3.3b revealCell: revealedCount stays 0 for flagged cell");
}

// ----------------------------------------------------------------
// 3.4 revealCell skips already-revealed cells (no double-count)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board);

  // Pre-reveal (0,1)
  board[0][1].revealed = true;
  gameState.revealedCount = 1;

  revealCell(0, 1);   // attempt to re-reveal

  assert(board[0][1].revealed === true,  "3.4a revealCell: already-revealed cell stays revealed");
  assert(gameState.revealedCount === 1,  "3.4b revealCell: revealedCount not incremented for already-revealed");
}

// ----------------------------------------------------------------
// 3.5 revealCell on a mine cell triggers lose (gameOver = true)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board);

  revealCell(1, 1);

  assert(gameState.gameOver === true,    "3.5a revealCell: gameOver is true after clicking mine");
  // revealedCount should NOT increase because triggerLose marks mine cells revealed
  // separately (we only test gameOver flag, which is the critical invariant)
}

// ----------------------------------------------------------------
// 3.6 floodFill stops at numbered border (does not cross mines)
// ----------------------------------------------------------------
{
  //  3x3 board:  mine at (0,2)
  //    (0,0)=0  (0,1)=1  (0,2)=MINE
  //    (1,0)=0  (1,1)=1  (1,2)=1
  //    (2,0)=0  (2,1)=0  (2,2)=0
  //
  //  Flood-fill starting at (0,0):
  //    Should reveal: (0,0),(0,1),(1,0),(1,1),(1,2),(2,0),(2,1),(2,2) = 8 cells
  //    Should NOT reveal mine (0,2)
  const board = buildEmptyBoard(3, 3);
  board[0][2].mine = true;
  computeAdjacentCounts(board);
  setupState(board);

  // Mark start cell revealed (as revealCell does before calling floodFill)
  board[0][0].revealed = true;
  gameState.revealedCount = 1;

  floodFill(0, 0);

  const mine = board[0][2];
  assert(mine.revealed === false, "3.6a floodFill: mine cell not revealed by flood-fill");

  // Count all revealed non-mine cells
  let totalRevealed = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (!board[r][c].mine && board[r][c].revealed) totalRevealed++;
    }
  }
  assert(totalRevealed === 8, "3.6b floodFill: all 8 non-mine cells revealed");
  assert(gameState.revealedCount === 8, "3.6c floodFill: revealedCount === 8");
}

// ----------------------------------------------------------------
// 3.7 floodFill on Expert-size board (16x30) does not throw / overflow
// ----------------------------------------------------------------
{
  // Expert board with no mines - all cells empty, flood from (0,0).
  // Iterative BFS must reveal all 480 cells without a call-stack overflow.
  const rows = 16, cols = 30;
  const board = buildEmptyBoard(rows, cols);
  computeAdjacentCounts(board);
  setupState(board);

  board[0][0].revealed = true;
  gameState.revealedCount = 1;

  let errorThrown = false;
  try {
    floodFill(0, 0);
  } catch (e) {
    errorThrown = true;
  }

  assert(!errorThrown, "3.7a floodFill: no error on Expert-sized board (iterative BFS)");
  assert(gameState.revealedCount === rows * cols, "3.7b floodFill: all 480 cells revealed on empty Expert board");
}

// ----------------------------------------------------------------
// 3.8 revealCell does nothing when gameState.gameOver is true
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board);
  gameState.gameOver = true;   // simulate post-game state

  revealCell(0, 1);   // safe numbered cell, but game is already over

  assert(board[0][1].revealed === false,  "3.8a revealCell: cell not revealed when gameOver is true");
  assert(gameState.revealedCount === 0,   "3.8b revealCell: revealedCount unchanged when gameOver is true");
}

// ----------------------------------------------------------------
// Summary
// ----------------------------------------------------------------
const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
