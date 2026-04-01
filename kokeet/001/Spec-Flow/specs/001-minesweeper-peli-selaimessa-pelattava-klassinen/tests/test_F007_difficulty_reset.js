/**
 * test_F007_difficulty_reset.js
 * Tests for: DIFFICULTIES, startNewGame, setDifficulty, newGame, currentDifficulty persistence
 *
 * Scenarios:
 *   7.1  DIFFICULTIES has beginner, intermediate, expert keys
 *   7.2  DIFFICULTIES.beginner = {rows:9, cols:9, mines:10}
 *   7.3  DIFFICULTIES.intermediate = {rows:16, cols:16, mines:40}
 *   7.4  DIFFICULTIES.expert = {rows:16, cols:30, mines:99}
 *   7.5  startNewGame("beginner") sets rows/cols/totalMines correctly
 *   7.6  startNewGame("intermediate") sets rows/cols/totalMines correctly
 *   7.7  startNewGame("expert") sets rows/cols/totalMines correctly
 *   7.8  startNewGame resets gameOver to false
 *   7.9  startNewGame resets firstClick to true
 *   7.10 startNewGame resets flaggedCount to 0
 *   7.11 startNewGame resets revealedCount to 0
 *   7.12 startNewGame resets elapsedSeconds to 0
 *   7.13 startNewGame stops a running timer (timerInterval becomes null)
 *   7.14 startNewGame rebuilds the board array with correct dimensions
 *   7.15 startNewGame sets currentDifficulty on gameState
 *   7.16 currentDifficulty persists across multiple newGame() calls
 *   7.17 setDifficulty("expert") changes currentDifficulty to "expert"
 *   7.18 newGame() uses currentDifficulty (not hardcoded beginner)
 *   7.19 startNewGame with unknown difficulty throws an error
 *   7.20 startNewGame called after game-over resets gameOver flag
 *
 * Strategy:
 *   - Directly mutate gameState to set up scenarios.
 *   - Stub setInterval/clearInterval on globalThis for timer tests.
 *   - DOM guards in game.js make DOM-touching helpers no-ops in Node.js.
 */

import { assert, summary } from "./harness.js";
import {
  DIFFICULTIES,
  gameState,
  buildEmptyBoard,
  startNewGame,
  setDifficulty,
  newGame,
  startTimer,
  stopTimer,
} from "../src/game.js";

// ----------------------------------------------------------------
// Timer stubs (setInterval / clearInterval are browser globals)
// ----------------------------------------------------------------

let fakeIntervalId = 200;
let activeIntervals = new Set();

function installTimerStubs() {
  globalThis.setInterval = () => {
    const id = ++fakeIntervalId;
    activeIntervals.add(id);
    return id;
  };
  globalThis.clearInterval = (id) => {
    activeIntervals.delete(id);
  };
}

function uninstallTimerStubs() {
  delete globalThis.setInterval;
  delete globalThis.clearInterval;
}

installTimerStubs();

// ----------------------------------------------------------------
// Shared setup helper
// ----------------------------------------------------------------

function resetGameState(overrides = {}) {
  Object.assign(gameState, {
    board:             buildEmptyBoard(3, 3),
    rows:              3,
    cols:              3,
    totalMines:        1,
    flaggedCount:      0,
    revealedCount:     0,
    timerInterval:     null,
    elapsedSeconds:    0,
    gameOver:          false,
    firstClick:        true,
    currentDifficulty: "beginner",
    ...overrides,
  });
}

// ----------------------------------------------------------------
// 7.1  DIFFICULTIES object has the three expected keys
// ----------------------------------------------------------------
{
  const keys = Object.keys(DIFFICULTIES);
  assert(keys.includes("beginner"),     "7.1a DIFFICULTIES contains 'beginner'");
  assert(keys.includes("intermediate"), "7.1b DIFFICULTIES contains 'intermediate'");
  assert(keys.includes("expert"),       "7.1c DIFFICULTIES contains 'expert'");
  assert(keys.length === 3,             "7.1d DIFFICULTIES has exactly 3 keys");
}

// ----------------------------------------------------------------
// 7.2  DIFFICULTIES.beginner shape
// ----------------------------------------------------------------
{
  const d = DIFFICULTIES.beginner;
  assert(d.rows  === 9,  "7.2a beginner rows === 9");
  assert(d.cols  === 9,  "7.2b beginner cols === 9");
  assert(d.mines === 10, "7.2c beginner mines === 10");
}

// ----------------------------------------------------------------
// 7.3  DIFFICULTIES.intermediate shape
// ----------------------------------------------------------------
{
  const d = DIFFICULTIES.intermediate;
  assert(d.rows  === 16, "7.3a intermediate rows === 16");
  assert(d.cols  === 16, "7.3b intermediate cols === 16");
  assert(d.mines === 40, "7.3c intermediate mines === 40");
}

// ----------------------------------------------------------------
// 7.4  DIFFICULTIES.expert shape
// ----------------------------------------------------------------
{
  const d = DIFFICULTIES.expert;
  assert(d.rows  === 16, "7.4a expert rows === 16");
  assert(d.cols  === 30, "7.4b expert cols === 30");
  assert(d.mines === 99, "7.4c expert mines === 99");
}

// ----------------------------------------------------------------
// 7.5  startNewGame("beginner") sets correct dimensions
// ----------------------------------------------------------------
{
  resetGameState();
  startNewGame("beginner");
  assert(gameState.rows       === 9,  "7.5a startNewGame beginner: rows === 9");
  assert(gameState.cols       === 9,  "7.5b startNewGame beginner: cols === 9");
  assert(gameState.totalMines === 10, "7.5c startNewGame beginner: totalMines === 10");
}

// ----------------------------------------------------------------
// 7.6  startNewGame("intermediate") sets correct dimensions
// ----------------------------------------------------------------
{
  resetGameState();
  startNewGame("intermediate");
  assert(gameState.rows       === 16, "7.6a startNewGame intermediate: rows === 16");
  assert(gameState.cols       === 16, "7.6b startNewGame intermediate: cols === 16");
  assert(gameState.totalMines === 40, "7.6c startNewGame intermediate: totalMines === 40");
}

// ----------------------------------------------------------------
// 7.7  startNewGame("expert") sets correct dimensions
// ----------------------------------------------------------------
{
  resetGameState();
  startNewGame("expert");
  assert(gameState.rows       === 16, "7.7a startNewGame expert: rows === 16");
  assert(gameState.cols       === 30, "7.7b startNewGame expert: cols === 30");
  assert(gameState.totalMines === 99, "7.7c startNewGame expert: totalMines === 99");
}

// ----------------------------------------------------------------
// 7.8  startNewGame resets gameOver to false
// ----------------------------------------------------------------
{
  resetGameState({ gameOver: true });
  startNewGame("beginner");
  assert(gameState.gameOver === false, "7.8 startNewGame: gameOver reset to false");
}

// ----------------------------------------------------------------
// 7.9  startNewGame resets firstClick to true
// ----------------------------------------------------------------
{
  resetGameState({ firstClick: false });
  startNewGame("beginner");
  assert(gameState.firstClick === true, "7.9 startNewGame: firstClick reset to true");
}

// ----------------------------------------------------------------
// 7.10 startNewGame resets flaggedCount to 0
// ----------------------------------------------------------------
{
  resetGameState({ flaggedCount: 5 });
  startNewGame("beginner");
  assert(gameState.flaggedCount === 0, "7.10 startNewGame: flaggedCount reset to 0");
}

// ----------------------------------------------------------------
// 7.11 startNewGame resets revealedCount to 0
// ----------------------------------------------------------------
{
  resetGameState({ revealedCount: 20 });
  startNewGame("beginner");
  assert(gameState.revealedCount === 0, "7.11 startNewGame: revealedCount reset to 0");
}

// ----------------------------------------------------------------
// 7.12 startNewGame resets elapsedSeconds to 0
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 123 });
  startNewGame("beginner");
  assert(gameState.elapsedSeconds === 0, "7.12 startNewGame: elapsedSeconds reset to 0");
}

// ----------------------------------------------------------------
// 7.13 startNewGame stops a running timer
// ----------------------------------------------------------------
{
  resetGameState();
  startTimer();
  assert(gameState.timerInterval !== null, "7.13a timer running before startNewGame");

  startNewGame("beginner");
  assert(gameState.timerInterval === null, "7.13b startNewGame: timerInterval cleared (timer stopped)");
}

// ----------------------------------------------------------------
// 7.14 startNewGame rebuilds the board with correct dimensions
// ----------------------------------------------------------------
{
  resetGameState();
  startNewGame("expert");
  assert(gameState.board.length === 16,    "7.14a expert board: 16 rows");
  assert(gameState.board[0].length === 30, "7.14b expert board: 30 cols");
  // All cells should be fresh (not revealed, not flagged, not mine)
  const allFresh = gameState.board.every(row =>
    row.every(cell => !cell.revealed && !cell.flagged && !cell.mine)
  );
  assert(allFresh, "7.14c expert board: all cells fresh after reset");
}

// ----------------------------------------------------------------
// 7.15 startNewGame sets currentDifficulty on gameState
// ----------------------------------------------------------------
{
  resetGameState({ currentDifficulty: "beginner" });
  startNewGame("intermediate");
  assert(gameState.currentDifficulty === "intermediate",
    "7.15 startNewGame: currentDifficulty updated to 'intermediate'");
}

// ----------------------------------------------------------------
// 7.16 currentDifficulty persists across multiple newGame() calls
// ----------------------------------------------------------------
{
  resetGameState({ currentDifficulty: "expert" });
  // gameState.currentDifficulty is already "expert"
  newGame(); // should use "expert"
  assert(gameState.currentDifficulty === "expert",
    "7.16a newGame: currentDifficulty stays 'expert' after first newGame()");
  assert(gameState.rows === 16 && gameState.cols === 30,
    "7.16b newGame: board dimensions match expert after newGame()");

  newGame(); // second call - still expert
  assert(gameState.currentDifficulty === "expert",
    "7.16c newGame: currentDifficulty still 'expert' after second newGame()");
}

// ----------------------------------------------------------------
// 7.17 setDifficulty changes currentDifficulty
// ----------------------------------------------------------------
{
  resetGameState({ currentDifficulty: "beginner" });
  setDifficulty("expert");
  assert(gameState.currentDifficulty === "expert",
    "7.17a setDifficulty: currentDifficulty updated to 'expert'");
  assert(gameState.rows === 16 && gameState.cols === 30,
    "7.17b setDifficulty: board rebuilt at expert dimensions");

  setDifficulty("beginner");
  assert(gameState.currentDifficulty === "beginner",
    "7.17c setDifficulty: currentDifficulty updated back to 'beginner'");
}

// ----------------------------------------------------------------
// 7.18 newGame() uses currentDifficulty (not hardcoded beginner)
// ----------------------------------------------------------------
{
  resetGameState();
  // Set current difficulty to intermediate via startNewGame
  startNewGame("intermediate");
  assert(gameState.currentDifficulty === "intermediate",
    "7.18 setup: currentDifficulty is 'intermediate'");

  // Now call newGame() - should stay at intermediate, not reset to beginner
  newGame();
  assert(gameState.currentDifficulty === "intermediate",
    "7.18a newGame: stays at intermediate (not reset to beginner)");
  assert(gameState.rows === 16 && gameState.cols === 16,
    "7.18b newGame: board dimensions match intermediate");
}

// ----------------------------------------------------------------
// 7.19 startNewGame with unknown difficulty throws
// ----------------------------------------------------------------
{
  resetGameState();
  let threw = false;
  let errorMessage = "";
  try {
    startNewGame("impossible");
  } catch (e) {
    threw = true;
    errorMessage = e.message;
  }
  assert(threw, "7.19a startNewGame: throws for unknown difficulty");
  assert(errorMessage.includes("impossible"),
    "7.19b startNewGame: error message includes the unknown key");
}

// ----------------------------------------------------------------
// 7.20 startNewGame after game-over resets gameOver flag
// ----------------------------------------------------------------
{
  resetGameState({ gameOver: true, elapsedSeconds: 55, revealedCount: 10 });
  startNewGame("intermediate");
  assert(gameState.gameOver === false,     "7.20a after game-over reset: gameOver is false");
  assert(gameState.elapsedSeconds === 0,   "7.20b after game-over reset: elapsedSeconds is 0");
  assert(gameState.revealedCount === 0,    "7.20c after game-over reset: revealedCount is 0");
  assert(gameState.currentDifficulty === "intermediate",
    "7.20d after game-over reset: currentDifficulty set to 'intermediate'");
}

// ----------------------------------------------------------------
// Cleanup stubs and print summary
// ----------------------------------------------------------------
uninstallTimerStubs();

const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
