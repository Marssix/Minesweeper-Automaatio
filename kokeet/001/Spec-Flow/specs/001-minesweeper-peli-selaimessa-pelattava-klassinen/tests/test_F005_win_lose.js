/**
 * test_F005_win_lose.js
 * Tests for: checkWin, triggerWin, triggerLose, showEndMessage
 *
 * Scenarios:
 *   5.1  checkWin returns early (no win) when revealed count < safe cells
 *   5.2  checkWin triggers win when all safe cells are revealed
 *   5.3  triggerWin sets gameOver to true
 *   5.4  triggerWin stops the timer (timerInterval becomes null)
 *   5.5  triggerWin auto-flags every unflagged mine
 *   5.6  triggerWin does not double-flag already-flagged mines
 *   5.7  triggerWin calls showEndMessage (safe when DOM absent)
 *   5.8  triggerLose sets gameOver to true
 *   5.9  triggerLose stops the timer
 *   5.10 triggerLose marks every mine cell as revealed
 *   5.11 triggerLose does not reveal non-mine cells beyond the clicked one
 *   5.12 revealCell on mine triggers lose (integration: gameOver set)
 *   5.13 revealCell calls checkWin after reveal (integration: win triggers on last safe cell)
 *   5.14 After triggerWin, revealCell is blocked (gameOver guard)
 *   5.15 After triggerLose, revealCell is blocked (gameOver guard)
 *
 * Strategy:
 *   - Directly mutate gameState and gameState.board to set up scenarios.
 *   - DOM-dependent helpers guard with typeof document checks so they are
 *     no-ops in Node.js.  Timer uses setInterval/clearInterval which are
 *     not available in Node.js — we stub them on globalThis before tests
 *     and restore after.
 */

import { assert, summary } from "./harness.js";
import {
  gameState,
  buildEmptyBoard,
  computeAdjacentCounts,
  checkWin,
  triggerWin,
  triggerLose,
  revealCell,
} from "../src/game.js";

// ----------------------------------------------------------------
// Timer stubs (setInterval / clearInterval are browser globals)
// ----------------------------------------------------------------

let fakeIntervalId = 0;

function installTimerStubs() {
  globalThis.setInterval  = () => ++fakeIntervalId;
  globalThis.clearInterval = () => {};
}

function uninstallTimerStubs() {
  delete globalThis.setInterval;
  delete globalThis.clearInterval;
}

installTimerStubs();

// ----------------------------------------------------------------
// Shared setup helper
// ----------------------------------------------------------------

/**
 * Reset gameState to a known state with the given board.
 * @param {Array<Array<import('../src/game.js').Cell>>} board
 * @param {number} totalMines
 * @param {number} revealedCount
 */
function setupState(board, totalMines = 0, revealedCount = 0) {
  Object.assign(gameState, {
    board,
    rows:           board.length,
    cols:           board[0].length,
    totalMines,
    flaggedCount:   0,
    revealedCount,
    timerInterval:  null,
    elapsedSeconds: 0,
    gameOver:       false,
    firstClick:     false,
  });
}

// ----------------------------------------------------------------
// 5.1  checkWin: no-op when not all safe cells are revealed
// ----------------------------------------------------------------
{
  //  3x3, 1 mine at (0,0) => 8 safe cells
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, /*totalMines=*/1, /*revealedCount=*/7); // one safe cell still hidden

  checkWin();

  assert(gameState.gameOver === false, "5.1 checkWin: gameOver remains false when one safe cell still hidden");
}

// ----------------------------------------------------------------
// 5.2  checkWin triggers win when all safe cells are revealed
// ----------------------------------------------------------------
{
  //  3x3, 1 mine => 8 safe cells
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, /*totalMines=*/1, /*revealedCount=*/8); // all safe cells revealed

  checkWin();

  assert(gameState.gameOver === true, "5.2 checkWin: gameOver becomes true when all safe cells revealed");
}

// ----------------------------------------------------------------
// 5.3  triggerWin: sets gameOver
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 3);

  triggerWin();

  assert(gameState.gameOver === true, "5.3 triggerWin: gameOver is true after triggerWin");
}

// ----------------------------------------------------------------
// 5.4  triggerWin: stops the timer (timerInterval becomes null)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 3);
  gameState.timerInterval = 99; // simulate a running interval

  triggerWin();

  assert(gameState.timerInterval === null, "5.4 triggerWin: timerInterval is null after win");
}

// ----------------------------------------------------------------
// 5.5  triggerWin: auto-flags unflagged mines
// ----------------------------------------------------------------
{
  //  2x2, mines at (0,0) and (1,1)
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 2, 2); // 2 safe cells already revealed

  triggerWin();

  assert(board[0][0].flagged === true, "5.5a triggerWin: mine (0,0) auto-flagged");
  assert(board[1][1].flagged === true, "5.5b triggerWin: mine (1,1) auto-flagged");
  assert(gameState.flaggedCount === 2, "5.5c triggerWin: flaggedCount equals total mines after auto-flag");
}

// ----------------------------------------------------------------
// 5.6  triggerWin: already-flagged mine is not double-counted
// ----------------------------------------------------------------
{
  //  2x2, mine at (0,0) only; player already flagged it
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  board[0][0].flagged = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 3);
  gameState.flaggedCount = 1; // one flag already placed

  triggerWin();

  assert(board[0][0].flagged === true, "5.6a triggerWin: already-flagged mine stays flagged");
  assert(gameState.flaggedCount === 1, "5.6b triggerWin: flaggedCount not incremented for already-flagged mine");
}

// ----------------------------------------------------------------
// 5.7  triggerWin: showEndMessage is a no-op in Node.js (no throw)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 3);

  let errorThrown = false;
  try {
    triggerWin();
  } catch (e) {
    errorThrown = true;
  }

  assert(!errorThrown, "5.7 triggerWin: no error thrown when DOM is absent (Node.js environment)");
}

// ----------------------------------------------------------------
// 5.8  triggerLose: sets gameOver
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 0);

  triggerLose(1, 1);

  assert(gameState.gameOver === true, "5.8 triggerLose: gameOver is true after triggerLose");
}

// ----------------------------------------------------------------
// 5.9  triggerLose: stops the timer
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 0);
  gameState.timerInterval = 42;

  triggerLose(1, 1);

  assert(gameState.timerInterval === null, "5.9 triggerLose: timerInterval is null after lose");
}

// ----------------------------------------------------------------
// 5.10 triggerLose: marks every mine cell as revealed
// ----------------------------------------------------------------
{
  //  3x3 with mines at (0,0), (1,2), (2,1)
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  board[1][2].mine = true;
  board[2][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 3, 0);

  triggerLose(0, 0); // clicked mine at (0,0)

  assert(board[0][0].revealed === true, "5.10a triggerLose: mine (0,0) revealed");
  assert(board[1][2].revealed === true, "5.10b triggerLose: mine (1,2) revealed");
  assert(board[2][1].revealed === true, "5.10c triggerLose: mine (2,1) revealed");
}

// ----------------------------------------------------------------
// 5.11 triggerLose: non-mine cells are not touched
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 0);

  triggerLose(0, 0);

  // Every non-mine cell should still be unrevealed (triggerLose only exposes mines)
  let unexpectedRevealed = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (!board[r][c].mine && board[r][c].revealed) unexpectedRevealed++;
    }
  }
  assert(unexpectedRevealed === 0, "5.11 triggerLose: non-mine cells remain unrevealed after lose");
}

// ----------------------------------------------------------------
// 5.12 Integration: revealCell on mine triggers lose (gameOver set)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 0);

  revealCell(1, 1); // click the mine

  assert(gameState.gameOver === true, "5.12 integration: revealCell on mine -> gameOver is true");
}

// ----------------------------------------------------------------
// 5.13 Integration: revealCell triggers win when last safe cell revealed
// ----------------------------------------------------------------
{
  //  2x2 board: mine at (0,0), safe cells at (0,1),(1,0),(1,1)
  //  Pre-reveal (0,1) and (1,0) so only (1,1) remains.
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, /*revealedCount=*/2);

  // Mark 2 safe cells already revealed
  board[0][1].revealed = true;
  board[1][0].revealed = true;

  // Reveal the last safe cell (1,1)
  revealCell(1, 1);

  assert(gameState.gameOver === true, "5.13 integration: revealCell triggers win on last safe cell reveal");
}

// ----------------------------------------------------------------
// 5.14 After triggerWin, revealCell is blocked by gameOver guard
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 1, 3);

  triggerWin();
  // Now try to reveal the mine - should be blocked
  revealCell(0, 0);

  assert(board[0][0].revealed === false, "5.14 post-win: mine cell stays unrevealed after gameOver (revealCell blocked)");
}

// ----------------------------------------------------------------
// 5.15 After triggerLose, revealCell is blocked by gameOver guard
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  board[2][2].mine = true;
  computeAdjacentCounts(board);
  setupState(board, 2, 0);

  triggerLose(0, 0); // game over

  const prevRevealedCount = gameState.revealedCount;
  // Try to reveal a safe cell after game is already over
  revealCell(1, 0);

  assert(board[1][0].revealed === false, "5.15a post-lose: safe cell stays unrevealed after gameOver");
  assert(gameState.revealedCount === prevRevealedCount, "5.15b post-lose: revealedCount unchanged after gameOver");
}

// ----------------------------------------------------------------
// Cleanup stubs and print summary
// ----------------------------------------------------------------
uninstallTimerStubs();

const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
