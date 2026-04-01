import { useGameStore } from './store/gameStore';
import Header from './components/Header';
import Board from './components/Board';
import DifficultySelector from './components/DifficultySelector';

export default function App() {
  const cells = useGameStore((s) => s.cells);
  const rows = useGameStore((s) => s.rows);
  const cols = useGameStore((s) => s.cols);
  const mineCount = useGameStore((s) => s.mineCount);
  const flagCount = useGameStore((s) => s.flagCount);
  const status = useGameStore((s) => s.status);
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);
  const difficulty = useGameStore((s) => s.difficulty);

  const leftClick = useGameStore((s) => s.leftClick);
  const rightClick = useGameStore((s) => s.rightClick);
  const newGame = useGameStore((s) => s.newGame);
  const setDifficulty = useGameStore((s) => s.setDifficulty);

  const remainingMines = mineCount - flagCount;

  return (
    <div className="app">
      <h1 className="app-title">Minesweeper</h1>
      <div className="game-container">
        <DifficultySelector current={difficulty} onChange={setDifficulty} />
        <Header
          mineCount={remainingMines}
          elapsedSeconds={elapsedSeconds}
          status={status}
          onReset={() => newGame()}
        />
        <Board
          cells={cells}
          rows={rows}
          cols={cols}
          onLeftClick={leftClick}
          onRightClick={rightClick}
        />
        {(status === 'won' || status === 'lost') && (
          <div className="status-message" role="status" aria-live="polite">
            {status === 'won' ? 'You won! Great job!' : 'Game over! You hit a mine.'}
          </div>
        )}
      </div>
    </div>
  );
}
