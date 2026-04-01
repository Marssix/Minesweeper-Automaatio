/**
 * test_F006_timer.js
 * Tests for: startTimer, stopTimer, resetTimer (via initBoard), tickTimer, resetTimerDisplay
 *
 * Scenarios:
 *   6.1  startTimer: sets a non-null timerInterval
 *   6.2  startTimer: no-op when already running (same interval id)
 *   6.3  stopTimer: clears timerInterval to null
 *   6.4  stopTimer: does NOT reset elapsedSeconds
 *   6.5  stopTimer: safe to call when not running (no error)
 *   6.6  tickTimer: increments elapsedSeconds by 1
 *   6.7  tickTimer: caps elapsedSeconds at 999
 *   6.8  tickTimer: stops timer automatically when 999 is reached
 *   6.9  tickTimer: updates DOM element #timer-display (no-op when DOM absent)
 *   6.10 resetTimerDisplay: sets #timer-display to "000" (no-op when DOM absent)
 *   6.11 initBoard resets elapsedSeconds to 0 and clears timerInterval
 *   6.12 startTimer -> tickTimer -> stopTimer sequence: correct elapsedSeconds
 *   6.13 startTimer is called on first cell click (handleCellClick integration)
 *   6.14 triggerWin calls stopTimer (timer stops on win)
 *   6.15 triggerLose calls stopTimer (timer stops on lose)
 *
 * Strategy:
 *   - Directly mutate gameState to set up scenarios.
 *   - Stub setInterval/clearInterval on globalThis before tests.
 *   - Call tickTimer() manually to simulate tick events in Node.js.
 *   - DOM guards in game.js make DOM-touching helpers no-ops in Node.js.
 */

import { assert, summary } from "./harness.js";
import {
  gameState,
  buildEmptyBoard,
  computeAdjacentCounts,
  startTimer,
  stopTimer,
  tickTimer,
  resetTimerDisplay,
  initBoard,
  triggerWin,
  triggerLose,
} from "../src/game.js";

// ----------------------------------------------------------------
// Timer stubs (setInterval / clearInterval are browser globals)
// ----------------------------------------------------------------

let fakeIntervalId = 100;
let activeIntervals = new Set();

function installTimerStubs() {
  globalThis.setInterval = (fn, delay) => {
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
    board:          buildEmptyBoard(3, 3),
    rows:           3,
    cols:           3,
    totalMines:     1,
    flaggedCount:   0,
    revealedCount:  0,
    timerInterval:  null,
    elapsedSeconds: 0,
    gameOver:       false,
    firstClick:     true,
    ...overrides,
  });
}

// ----------------------------------------------------------------
// 6.1  startTimer: sets a non-null timerInterval
// ----------------------------------------------------------------
{
  resetGameState();
  startTimer();

  assert(gameState.timerInterval !== null, "6.1 startTimer: timerInterval is not null after start");
}

// ----------------------------------------------------------------
// 6.2  startTimer: no-op when already running (interval id unchanged)
// ----------------------------------------------------------------
{
  resetGameState();
  startTimer();
  const firstId = gameState.timerInterval;
  startTimer(); // second call should be no-op
  const secondId = gameState.timerInterval;

  assert(firstId === secondId, "6.2 startTimer: calling twice keeps the same timerInterval id");
}

// ----------------------------------------------------------------
// 6.3  stopTimer: clears timerInterval to null
// ----------------------------------------------------------------
{
  resetGameState();
  startTimer();
  stopTimer();

  assert(gameState.timerInterval === null, "6.3 stopTimer: timerInterval is null after stop");
}

// ----------------------------------------------------------------
// 6.4  stopTimer: does NOT reset elapsedSeconds
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 42, timerInterval: null });
  startTimer();
  gameState.elapsedSeconds = 42; // simulate some time has passed
  stopTimer();

  assert(gameState.elapsedSeconds === 42, "6.4 stopTimer: elapsedSeconds preserved after stop");
}

// ----------------------------------------------------------------
// 6.5  stopTimer: safe to call when already stopped (no error)
// ----------------------------------------------------------------
{
  resetGameState(); // timerInterval: null
  let threw = false;
  try {
    stopTimer();
    stopTimer(); // second call should be safe
  } catch (e) {
    threw = true;
  }

  assert(!threw, "6.5 stopTimer: no error when called while already stopped");
  assert(gameState.timerInterval === null, "6.5b stopTimer: timerInterval stays null after redundant stop");
}

// ----------------------------------------------------------------
// 6.6  tickTimer: increments elapsedSeconds by 1
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 5 });
  tickTimer();

  assert(gameState.elapsedSeconds === 6, "6.6 tickTimer: elapsedSeconds increments from 5 to 6");
}

// ----------------------------------------------------------------
// 6.7  tickTimer: caps elapsedSeconds at 999 (does not exceed)
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 999 });
  tickTimer();

  assert(gameState.elapsedSeconds === 999, "6.7 tickTimer: elapsedSeconds does not exceed 999");
}

// ----------------------------------------------------------------
// 6.8  tickTimer: stops timer when 999 is reached
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 998 });
  startTimer();
  tickTimer(); // goes from 998 to 999

  assert(gameState.elapsedSeconds === 999, "6.8a tickTimer: elapsedSeconds reaches 999");
  assert(gameState.timerInterval === null, "6.8b tickTimer: timer automatically stops at 999");
}

// ----------------------------------------------------------------
// 6.9  tickTimer: no-op DOM update when document is absent (Node.js)
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 10 });
  let threw = false;
  try {
    tickTimer();
  } catch (e) {
    threw = true;
  }

  assert(!threw, "6.9 tickTimer: no error thrown when DOM is absent (Node.js environment)");
  assert(gameState.elapsedSeconds === 11, "6.9b tickTimer: state still updated even without DOM");
}

// ----------------------------------------------------------------
// 6.10 resetTimerDisplay: no-op and no error when DOM absent
// ----------------------------------------------------------------
{
  let threw = false;
  try {
    resetTimerDisplay(0);
  } catch (e) {
    threw = true;
  }

  assert(!threw, "6.10 resetTimerDisplay: no error thrown when DOM is absent");
}

// ----------------------------------------------------------------
// 6.11 initBoard resets elapsedSeconds to 0 and clears timerInterval
// ----------------------------------------------------------------
{
  resetGameState({ elapsedSeconds: 55 });
  startTimer();

  // initBoard calls stopTimer and resets elapsedSeconds
  initBoard("beginner");

  assert(gameState.elapsedSeconds === 0, "6.11a initBoard: elapsedSeconds reset to 0");
  assert(gameState.timerInterval === null, "6.11b initBoard: timerInterval cleared");
}

// ----------------------------------------------------------------
// 6.12 startTimer -> tickTimer x3 -> stopTimer: correct elapsedSeconds
// ----------------------------------------------------------------
{
  resetGameState();
  startTimer();
  tickTimer();
  tickTimer();
  tickTimer();
  stopTimer();

  assert(gameState.elapsedSeconds === 3, "6.12 sequence: 3 ticks produce elapsedSeconds === 3");
  assert(gameState.timerInterval === null, "6.12b sequence: timerInterval null after explicit stop");
}

// ----------------------------------------------------------------
// 6.13 firstClick flag: timer starts on first click (state check)
// ----------------------------------------------------------------
{
  // Set up a minimal board with one safe cell we can click
  const board = buildEmptyBoard(3, 3);
  // We won't place mines via placeMines (that's F002 territory); instead we
  // manually mark firstClick and verify that it is set to false after first
  // click handling sets startTimer. We test the state contract only:
  // gameState.firstClick starts true; after startTimer + firstClick = false,
  // a second startTimer call is a no-op.
  resetGameState({ firstClick: true });

  // Simulate what handleCellClick does on first click
  startTimer();
  gameState.firstClick = false;
  const idAfterFirstClick = gameState.timerInterval;

  // Simulate second click - startTimer should be no-op
  startTimer();
  const idAfterSecondClick = gameState.timerInterval;

  assert(!gameState.firstClick, "6.13a firstClick: flag is false after first click simulation");
  assert(idAfterFirstClick !== null, "6.13b firstClick: timer running after first click");
  assert(idAfterFirstClick === idAfterSecondClick, "6.13c firstClick: second startTimer call is no-op");
}

// ----------------------------------------------------------------
// 6.14 triggerWin calls stopTimer (timer stops on win)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(2, 2);
  board[0][0].mine = true;
  computeAdjacentCounts(board);
  Object.assign(gameState, {
    board,
    rows:          2,
    cols:          2,
    totalMines:    1,
    flaggedCount:  0,
    revealedCount: 3,
    gameOver:      false,
    firstClick:    false,
    elapsedSeconds: 30,
    timerInterval:  null,
  });

  startTimer();
  assert(gameState.timerInterval !== null, "6.14a triggerWin: timer running before win");

  triggerWin();

  assert(gameState.timerInterval === null, "6.14b triggerWin: timerInterval is null after win");
  assert(gameState.elapsedSeconds === 30, "6.14c triggerWin: elapsedSeconds preserved on win");
}

// ----------------------------------------------------------------
// 6.15 triggerLose calls stopTimer (timer stops on lose)
// ----------------------------------------------------------------
{
  const board = buildEmptyBoard(3, 3);
  board[1][1].mine = true;
  computeAdjacentCounts(board);
  Object.assign(gameState, {
    board,
    rows:          3,
    cols:          3,
    totalMines:    1,
    flaggedCount:  0,
    revealedCount: 0,
    gameOver:      false,
    firstClick:    false,
    elapsedSeconds: 15,
    timerInterval:  null,
  });

  startTimer();
  assert(gameState.timerInterval !== null, "6.15a triggerLose: timer running before lose");

  triggerLose(1, 1);

  assert(gameState.timerInterval === null, "6.15b triggerLose: timerInterval is null after lose");
  assert(gameState.elapsedSeconds === 15, "6.15c triggerLose: elapsedSeconds preserved on lose");
}

// ----------------------------------------------------------------
// Cleanup stubs and print summary
// ----------------------------------------------------------------
uninstallTimerStubs();

const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
