import type { Cell, Game } from '../game/types.ts';
import { elapsedSeconds, remainingMines } from '../game/engine.ts';

const COUNT_COLOURS: Record<number, string> = {
  1: '#0000ff',
  2: '#008000',
  3: '#ff0000',
  4: '#000080',
  5: '#800000',
  6: '#008080',
  7: '#000000',
  8: '#808080',
};

function cellClass(cell: Cell, gameEnded: boolean): string {
  const parts = ['cell'];
  if (cell.state === 'covered') {
    parts.push('cell--covered');
  } else if (cell.state === 'flagged') {
    parts.push('cell--flagged');
  } else {
    // revealed
    parts.push(cell.isMine ? 'cell--mine' : 'cell--revealed');
    if (!cell.isMine && cell.adjacentMineCount > 0) {
      parts.push(`cell--count-${cell.adjacentMineCount}`);
    }
  }
  if (gameEnded) parts.push('cell--game-over');
  return parts.join(' ');
}

function cellContent(cell: Cell): string {
  if (cell.state === 'flagged') return '🚩';
  if (cell.state === 'revealed') {
    if (cell.isMine) return '💣';
    return cell.adjacentMineCount > 0 ? String(cell.adjacentMineCount) : '';
  }
  return '';
}

export function renderGame(game: Game): void {
  const gameEnded = game.status === 'won' || game.status === 'lost';

  // ── Grid ──────────────────────────────────────────────────────────
  const container = document.getElementById('grid')!;
  container.style.setProperty('--cols', String(game.config.cols));

  // Full re-render: clear and rebuild
  container.innerHTML = '';
  const fragment = document.createDocumentFragment();

  for (const row of game.grid) {
    for (const cell of row) {
      const el = document.createElement('div');
      el.className = cellClass(cell, gameEnded);
      el.dataset['row'] = String(cell.row);
      el.dataset['col'] = String(cell.col);
      el.textContent = cellContent(cell);
      if (!cell.isMine && cell.state === 'revealed' && cell.adjacentMineCount > 0) {
        el.style.color = COUNT_COLOURS[cell.adjacentMineCount] ?? '';
      }
      el.setAttribute(
        'aria-label',
        `Row ${cell.row + 1}, Column ${cell.col + 1}, ${cell.state}`,
      );
      fragment.appendChild(el);
    }
  }

  container.appendChild(fragment);

  // ── HUD ───────────────────────────────────────────────────────────
  document.getElementById('hud-mines')!.textContent = String(remainingMines(game));
  document.getElementById('hud-timer')!.textContent = String(elapsedSeconds(game));

  const statusEl = document.getElementById('hud-status')!;
  if (game.status === 'won') {
    statusEl.textContent = 'You Won! 🎉';
    statusEl.className = 'hud-status hud-status--won';
  } else if (game.status === 'lost') {
    statusEl.textContent = 'Game Over 💥';
    statusEl.className = 'hud-status hud-status--lost';
  } else {
    statusEl.textContent = '';
    statusEl.className = 'hud-status';
  }
}
