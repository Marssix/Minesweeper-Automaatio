import { createGame, revealCell, tickTimer, toggleFlag } from '../../src/minesweeper/game';
import { DIFFICULTIES } from '../../src/minesweeper/types';

describe('createGame', () => {
  it('creates idle game with correct dimensions', () => {
    const config = DIFFICULTIES['beginner']!;
    const state = createGame(config);
    expect(state.status).toBe('idle');
    expect(state.board.length).toBe(9);
    expect(state.board[0]!.length).toBe(9);
    expect(state.minesRemaining).toBe(10);
  });

  it('caps mines to 80% of total cells', () => {
    const state = createGame({ rows: 5, cols: 5, mines: 100 });
    // 5*5=25 cells, 80% = 20
    expect(state.config.mines).toBeLessThanOrEqual(20);
  });

  it('initializes all cells as hidden', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    for (const row of state.board) {
      for (const cell of row) {
        expect(cell.state).toBe('hidden');
      }
    }
  });
});

describe('revealCell', () => {
  it('transitions from idle to playing on first reveal', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const next = revealCell(state, 0, 0);
    expect(next.status).toBe('playing');
  });

  it('first clicked cell is never a mine', () => {
    for (let i = 0; i < 20; i++) {
      const state = createGame(DIFFICULTIES['beginner']!);
      const next = revealCell(state, 4, 4);
      expect(next.status).not.toBe('lost');
    }
  });

  it('does not reveal an already-revealed cell', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const after1 = revealCell(state, 0, 0);
    const cell1State = after1.board[0]![0]!.state;
    const after2 = revealCell(after1, 0, 0);
    expect(after2.board[0]![0]!.state).toBe(cell1State);
  });

  it('does not reveal a flagged cell', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    // Start the game first
    const playing = revealCell(state, 4, 4);
    const flagged = toggleFlag(playing, 0, 0);
    const attempted = revealCell(flagged, 0, 0);
    expect(attempted.board[0]![0]!.state).toBe('flagged');
  });

  it('returns same state if game is over', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const next = revealCell(state, 0, 0);
    // Force lost state by direct mutation for test
    const lostState = { ...next, status: 'lost' as const };
    const after = revealCell(lostState, 1, 1);
    expect(after).toBe(lostState);
  });
});

describe('toggleFlag', () => {
  it('flags a hidden cell', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const next = toggleFlag(state, 0, 0);
    expect(next.board[0]![0]!.state).toBe('flagged');
    expect(next.minesRemaining).toBe(9);
  });

  it('unflags a flagged cell', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const flagged = toggleFlag(state, 0, 0);
    const unflagged = toggleFlag(flagged, 0, 0);
    expect(unflagged.board[0]![0]!.state).toBe('hidden');
    expect(unflagged.minesRemaining).toBe(10);
  });

  it('does not flag a revealed cell', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const playing = revealCell(state, 4, 4);
    const revealed = playing.board.flat().find((c) => c.state === 'revealed');
    if (!revealed) return; // skip if none revealed (edge case)
    const next = toggleFlag(playing, revealed.row, revealed.col);
    expect(next.board[revealed.row]![revealed.col]!.state).toBe('revealed');
  });

  it('does not toggle flag when game is won or lost', () => {
    const base = createGame(DIFFICULTIES['beginner']!);
    const wonState = { ...base, status: 'won' as const };
    const next = toggleFlag(wonState, 0, 0);
    expect(next).toBe(wonState);
  });
});

describe('tickTimer', () => {
  it('increments elapsed seconds when playing', () => {
    const base = createGame(DIFFICULTIES['beginner']!);
    const playing = { ...base, status: 'playing' as const };
    const ticked = tickTimer(playing);
    expect(ticked.elapsedSeconds).toBe(1);
  });

  it('does not tick when idle', () => {
    const state = createGame(DIFFICULTIES['beginner']!);
    const ticked = tickTimer(state);
    expect(ticked.elapsedSeconds).toBe(0);
  });

  it('does not tick when won or lost', () => {
    const base = createGame(DIFFICULTIES['beginner']!);
    const won = { ...base, status: 'won' as const };
    expect(tickTimer(won).elapsedSeconds).toBe(0);
    const lost = { ...base, status: 'lost' as const };
    expect(tickTimer(lost).elapsedSeconds).toBe(0);
  });
});
