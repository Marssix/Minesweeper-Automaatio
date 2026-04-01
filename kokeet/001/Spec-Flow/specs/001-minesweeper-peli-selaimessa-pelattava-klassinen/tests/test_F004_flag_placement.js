/**
 * test_F004_flag_placement.js
 * Tests for: toggleFlag, updateMineCounter (via gameState.flaggedCount)
 *
 * Scenarios:
 *   4.1 toggleFlag on unrevealed cell sets cell.flagged = true and increments flaggedCount
 *   4.2 toggleFlag again on same cell clears cell.flagged and decrements flaggedCount (cycle)
 *   4.3 toggleFlag does nothing on an already-revealed cell
 *   4.4 toggleFlag does nothing when gameState.gameOver is true
 *   4.5 toggleFlag does not affect a revealed cell's state
 *   4.6 revealCell skips a flagged cell (flag protects from reveal)
 *   4.7 updateMineCounter reflects (totalMines - flaggedCount) correctly
 *   4.8 multiple flags: flaggedCount tracks all flagged cells
 *
 * Strategy:
 *   - Directly mutate gameState and gameState.board to set up scenarios
 *   - DOM functions are no-ops in Node.js (guarded with typeof document checks)
 *   - Only assert on pure state (cell.flagged, flaggedCount, revealedCount, gameOver)
 */

import { assert, summary } from "./harness.js";
import {
  gameState,
  buildEmptyBoard,
  computeAdjacentCounts,
  toggleFlag,
  revealCell,
} from "../src/game.js";

// ----------------------------------------------------------------
// Helper: reset gameState to a known clean configuration
// ----------------------------------------------------------------

/**
 * @param {Array<Array<import('../src/game.js').Cell>>} board
 * @param {number} [totalMines=0]
 */
function setupState(board, totalMines = 0) {
  Object.assign(gameState, {
    board,
    rows:           board.length,
    cols:           board[0].length,
    totalMines,
    flaggedCount:   0,
    revealedCount:  0,
    timerInterval:  null,
    elapsedSeconds: 0,
    gameOver:       false,
    firstClick:     false,  // mines already placed
  });
}

// ----------------------------------------------------------------
// 4.1 toggleFlag places a flag on an unrevealed cell
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  computeAdjacentCounts(board);
  setupState(board, 1);

  toggleFlag(0, 0);

  assert(board[0][0].flagged === true,    "4.1a toggleFlag: cell.flagged becomes true after first toggle");
  assert(gameState.flaggedCount === 1,    "4.1b toggleFlag: flaggedCount incremented to 1");
  assert(board[0][0].revealed === false,  "4.1c toggleFlag: cell.revealed stays false after flagging");
}

// ----------------------------------------------------------------
// 4.2 toggleFlag a second time removes the flag (cycle unflagged->flagged->unflagged)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  computeAdjacentCounts(board);
  setupState(board, 1);

  toggleFlag(1, 1);   // now flagged
  toggleFlag(1, 1);   // now unflagged again

  assert(board[1][1].flagged === false,  "4.2a toggleFlag: cell.flagged returns to false after second toggle");
  assert(gameState.flaggedCount === 0,   "4.2b toggleFlag: flaggedCount returns to 0 after unflagging");
}

// ----------------------------------------------------------------
// 4.3 toggleFlag does nothing on an already-revealed cell
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1);

  // Reveal a safe cell first
  board[2][2].revealed = true;
  gameState.revealedCount = 1;

  toggleFlag(2, 2);  // attempt to flag a revealed cell

  assert(board[2][2].flagged === false,  "4.3a toggleFlag: revealed cell cannot be flagged");
  assert(gameState.flaggedCount === 0,   "4.3b toggleFlag: flaggedCount unchanged for revealed cell");
}

// ----------------------------------------------------------------
// 4.4 toggleFlag does nothing when gameState.gameOver is true
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  computeAdjacentCounts(board);
  setupState(board, 0);
  gameState.gameOver = true;

  toggleFlag(0, 0);

  assert(board[0][0].flagged === false,  "4.4a toggleFlag: cell not flagged when gameOver is true");
  assert(gameState.flaggedCount === 0,   "4.4b toggleFlag: flaggedCount unchanged when gameOver is true");
}

// ----------------------------------------------------------------
// 4.5 toggleFlag on a non-mine cell is still allowed (flag any unrevealed cell)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  computeAdjacentCounts(board);
  setupState(board, 0);

  toggleFlag(2, 0);  // no mine here, but flagging should still work

  assert(board[2][0].flagged === true,   "4.5a toggleFlag: non-mine unrevealed cell can be flagged");
  assert(gameState.flaggedCount === 1,   "4.5b toggleFlag: flaggedCount incremented for non-mine flag");
}

// ----------------------------------------------------------------
// 4.6 revealCell skips a flagged cell (flag protects from reveal)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1);

  // Flag (0,1) which is a safe numbered cell
  board[0][1].flagged = true;
  gameState.flaggedCount = 1;

  revealCell(0, 1);

  assert(board[0][1].revealed === false,  "4.6a revealCell: flagged cell not revealed by left-click");
  assert(gameState.revealedCount === 0,   "4.6b revealCell: revealedCount unchanged for flagged cell");
}

// ----------------------------------------------------------------
// 4.7 updateMineCounter reflected in gameState arithmetic
//     (DOM function is a no-op in Node.js; test the state arithmetic)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  board[0][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 2);  // totalMines = 2

  // Flag one cell
  toggleFlag(0, 0);
  const counterAfterOne = gameState.totalMines - gameState.flaggedCount;
  assert(counterAfterOne === 1,  "4.7a mine counter arithmetic: 2 mines - 1 flag = 1");

  // Flag a second cell
  toggleFlag(0, 1);
  const counterAfterTwo = gameState.totalMines - gameState.flaggedCount;
  assert(counterAfterTwo === 0,  "4.7b mine counter arithmetic: 2 mines - 2 flags = 0");

  // Unflag one
  toggleFlag(0, 0);
  const counterAfterUnflag = gameState.totalMines - gameState.flaggedCount;
  assert(counterAfterUnflag === 1,  "4.7c mine counter arithmetic: 2 mines - 1 flag = 1 after unflag");
}

// ----------------------------------------------------------------
// 4.8 multiple flags: flaggedCount tracks all flagged cells correctly
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(4, 4);
  computeAdjacentCounts(board);
  setupState(board, 3);

  toggleFlag(0, 0);
  toggleFlag(0, 1);
  toggleFlag(0, 2);

  assert(gameState.flaggedCount === 3,   "4.8a toggleFlag: flaggedCount === 3 after three flags");
  assert(board[0][0].flagged === true,   "4.8b toggleFlag: cell (0,0) flagged");
  assert(board[0][1].flagged === true,   "4.8c toggleFlag: cell (0,1) flagged");
  assert(board[0][2].flagged === true,   "4.8d toggleFlag: cell (0,2) flagged");

  // Remove middle flag
  toggleFlag(0, 1);
  assert(gameState.flaggedCount === 2,   "4.8e toggleFlag: flaggedCount === 2 after removing one flag");
  assert(board[0][1].flagged === false,  "4.8f toggleFlag: cell (0,1) unflagged after second toggle");
}

// ----------------------------------------------------------------
// Summary
// ----------------------------------------------------------------
const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
