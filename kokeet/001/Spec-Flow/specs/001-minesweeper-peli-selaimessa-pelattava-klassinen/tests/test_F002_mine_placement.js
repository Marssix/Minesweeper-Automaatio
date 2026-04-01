/**
 * test_F002_mine_placement.js
 * Tests for: buildEmptyBoard, placeMines, computeAdjacentCounts, initBoardPure
 *
 * Scenarios:
 *   2.1 buildEmptyBoard returns correct dimensions and default cell values
 *   2.2 placeMines places exactly mineCount mines
 *   2.3 placeMines never places a mine on the safe cell
 *   2.4 placeMines places no overlapping mines
 *   2.5 computeAdjacentCounts sets correct counts for all non-mine cells
 *   2.6 initBoardPure returns a fully initialised board (mines + counts)
 *   2.7 adjacentMines is 0 for mine cells
 *   2.8 corner/edge cells compute adjacentMines without out-of-bounds errors
 */

import { assert, summary } from "./harness.js";
import {
  buildEmptyBoard,
  placeMines,
  computeAdjacentCounts,
  initBoardPure,
} from "../src/game.js";

// ------------------------------------------------------------
// 2.1 buildEmptyBoard dimensions and default values
// ------------------------------------------------------------
{
  const board = buildEmptyBoard(9, 9);

  assert(board.length === 9, "2.1a buildEmptyBoard: 9 rows");
  assert(board[0].length === 9, "2.1b buildEmptyBoard: 9 cols");
  assert(board[0][0].mine === false, "2.1c buildEmptyBoard: mine defaults false");
  assert(board[0][0].revealed === false, "2.1d buildEmptyBoard: revealed defaults false");
  assert(board[0][0].flagged === false, "2.1e buildEmptyBoard: flagged defaults false");
  assert(board[0][0].adjacentMines === 0, "2.1f buildEmptyBoard: adjacentMines defaults 0");

  // Different dimensions
  const board2 = buildEmptyBoard(16, 30);
  assert(board2.length === 16, "2.1g buildEmptyBoard: 16 rows (expert height)");
  assert(board2[0].length === 30, "2.1h buildEmptyBoard: 30 cols (expert width)");
}

// ------------------------------------------------------------
// 2.2 placeMines places exactly mineCount mines
// ------------------------------------------------------------
{
  const board = buildEmptyBoard(9, 9);
  placeMines(board, 10, 4, 4);

  let mineCount = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].mine) mineCount++;
    }
  }
  assert(mineCount === 10, "2.2 placeMines: exactly 10 mines on 9x9 board");
}

// ------------------------------------------------------------
// 2.3 placeMines never places a mine on the safe cell
// ------------------------------------------------------------
{
  // Run many iterations to stress-test randomness
  let safeViolated = false;
  for (let i = 0; i < 50; i++) {
    const board = buildEmptyBoard(9, 9);
    placeMines(board, 10, 0, 0);
    if (board[0][0].mine) {
      safeViolated = true;
      break;
    }
  }
  assert(!safeViolated, "2.3a placeMines: safe cell (0,0) never receives a mine (50 runs)");

  let safeViolated2 = false;
  for (let i = 0; i < 50; i++) {
    const board = buildEmptyBoard(16, 30);
    placeMines(board, 99, 8, 15);
    if (board[8][15].mine) {
      safeViolated2 = true;
      break;
    }
  }
  assert(!safeViolated2, "2.3b placeMines: safe cell (8,15) never receives a mine - expert board (50 runs)");
}

// ------------------------------------------------------------
// 2.4 placeMines places no overlapping mines
// ------------------------------------------------------------
{
  const board = buildEmptyBoard(16, 16);
  placeMines(board, 40, 8, 8);

  let mineCount = 0;
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      if (board[r][c].mine) mineCount++;
    }
  }
  assert(mineCount === 40, "2.4 placeMines: no overlapping mines - intermediate board has exactly 40");
}

// ------------------------------------------------------------
// 2.5 computeAdjacentCounts - correct counts for known board
// ------------------------------------------------------------
{
  // Build a 3x3 board with a mine at (0,0) only
  // Expected adjacentMines:
  //   (0,1) = 1, (1,0) = 1, (1,1) = 1, all others = 0
  const board = buildEmptyBoard(3, 3);
  board[0][0].mine = true;
  computeAdjacentCounts(board);

  assert(board[0][1].adjacentMines === 1, "2.5a computeAdjacentCounts: (0,1) adjacent to mine at (0,0) = 1");
  assert(board[1][0].adjacentMines === 1, "2.5b computeAdjacentCounts: (1,0) adjacent to mine at (0,0) = 1");
  assert(board[1][1].adjacentMines === 1, "2.5c computeAdjacentCounts: (1,1) diagonal to mine at (0,0) = 1");
  assert(board[0][2].adjacentMines === 0, "2.5d computeAdjacentCounts: (0,2) not adjacent to mine = 0");
  assert(board[2][2].adjacentMines === 0, "2.5e computeAdjacentCounts: (2,2) not adjacent to mine = 0");
  assert(board[1][2].adjacentMines === 0, "2.5f computeAdjacentCounts: (1,2) not adjacent to mine = 0");

  // Mine cell itself should have adjacentMines = 0
  assert(board[0][0].adjacentMines === 0, "2.5g computeAdjacentCounts: mine cell has adjacentMines = 0");
}

// ------------------------------------------------------------
// 2.5h computeAdjacentCounts - cell surrounded by 8 mines
// ------------------------------------------------------------
{
  // Place mines on all 8 neighbours of (1,1) in a 3x3 grid
  const board = buildEmptyBoard(3, 3);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (r !== 1 || c !== 1) board[r][c].mine = true;
    }
  }
  computeAdjacentCounts(board);
  assert(board[1][1].adjacentMines === 8, "2.5h computeAdjacentCounts: center cell surrounded by 8 mines = 8");
}

// ------------------------------------------------------------
// 2.6 initBoardPure returns fully initialised board
// ------------------------------------------------------------
{
  const board = initBoardPure(9, 9, 10, 4, 4);

  assert(board.length === 9, "2.6a initBoardPure: returns 9 rows");
  assert(board[0].length === 9, "2.6b initBoardPure: returns 9 cols");
  assert(board[4][4].mine === false, "2.6c initBoardPure: safe cell has no mine");

  let mineCount = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].mine) mineCount++;
    }
  }
  assert(mineCount === 10, "2.6d initBoardPure: board has exactly 10 mines");
}

// ------------------------------------------------------------
// 2.7 mine cells always have adjacentMines = 0 after computeAdjacentCounts
// ------------------------------------------------------------
{
  const board = initBoardPure(9, 9, 10, 0, 0);
  let mineWithNonZeroAdj = false;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].mine && board[r][c].adjacentMines !== 0) {
        mineWithNonZeroAdj = true;
      }
    }
  }
  assert(!mineWithNonZeroAdj, "2.7 computeAdjacentCounts: mine cells always have adjacentMines = 0");
}

// ------------------------------------------------------------
// 2.8 edge/corner cells do not cause out-of-bounds errors
// ------------------------------------------------------------
{
  let errorThrown = false;
  try {
    const board = buildEmptyBoard(9, 9);
    board[0][0].mine = true;
    board[8][8].mine = true;
    board[0][8].mine = true;
    board[8][0].mine = true;
    computeAdjacentCounts(board);
  } catch (e) {
    errorThrown = true;
  }
  assert(!errorThrown, "2.8 computeAdjacentCounts: corner mines cause no out-of-bounds errors");
}

// ------------------------------------------------------------
// Summary
// ------------------------------------------------------------
const ok = summary();
if (typeof process !== "undefined") {
  process.exit(ok ? 0 : 1);
}
