import type { Cell, GameState } from './types';

const NUMBER_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#007b00',
  3: '#ff0000',
  4: '#00007b',
  5: '#7b0000',
  6: '#007b7b',
  7: '#000000',
  8: '#7b7b7b',
};

export class Renderer {
  private boardEl: HTMLElement;
  private mineCountEl: HTMLElement;
  private timerEl: HTMLElement;
  private statusEl: HTMLElement;
  private onReveal: (row: number, col: number) => void;
  private onFlag: (row: number, col: number) => void;

  constructor(
    boardEl: HTMLElement,
    mineCountEl: HTMLElement,
    timerEl: HTMLElement,
    statusEl: HTMLElement,
    onReveal: (row: number, col: number) => void,
    onFlag: (row: number, col: number) => void
  ) {
    this.boardEl = boardEl;
    this.mineCountEl = mineCountEl;
    this.timerEl = timerEl;
    this.statusEl = statusEl;
    this.onReveal = onReveal;
    this.onFlag = onFlag;
  }

  render(state: GameState): void {
    this.renderBoard(state);
    this.renderHud(state);
  }

  private renderBoard(state: GameState): void {
    this.boardEl.innerHTML = '';
    this.boardEl.style.gridTemplateColumns = `repeat(${state.config.cols}, 32px)`;

    for (const row of state.board) {
      for (const cell of row) {
        this.boardEl.appendChild(this.createCellEl(cell, state));
      }
    }
  }

  private createCellEl(cell: Cell, state: GameState): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.className = 'cell';
    btn.dataset['row'] = String(cell.row);
    btn.dataset['col'] = String(cell.col);

    if (cell.state === 'revealed') {
      btn.classList.add('revealed');
      if (cell.isMine) {
        btn.classList.add('mine');
        btn.textContent = '💣';
      } else if (cell.adjacentMines > 0) {
        btn.textContent = String(cell.adjacentMines);
        btn.style.color = NUMBER_COLORS[cell.adjacentMines] ?? '#000';
      }
    } else if (cell.state === 'flagged') {
      btn.classList.add('flagged');
      btn.textContent = '🚩';
    }

    const isGameOver = state.status === 'won' || state.status === 'lost';

    if (!isGameOver) {
      btn.addEventListener('click', () => this.onReveal(cell.row, cell.col));
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.onFlag(cell.row, cell.col);
      });
    } else {
      btn.disabled = true;
    }

    return btn;
  }

  private renderHud(state: GameState): void {
    this.mineCountEl.textContent = String(state.minesRemaining);
    this.timerEl.textContent = String(state.elapsedSeconds).padStart(3, '0');

    if (state.status === 'won') {
      this.statusEl.textContent = '🎉 Voitit!';
      this.statusEl.className = 'status won';
    } else if (state.status === 'lost') {
      this.statusEl.textContent = '💥 Hävisit!';
      this.statusEl.className = 'status lost';
    } else {
      this.statusEl.textContent = '';
      this.statusEl.className = 'status';
    }
  }
}
