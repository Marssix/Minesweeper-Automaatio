import { useGame } from './hooks/useGame';
import Board from './components/Board';
import Header from './components/Header';
import DifficultySelector from './components/DifficultySelector';
import GameOverlay from './components/GameOverlay';
import styles from './App.module.css';

export default function App() {
  const {
    state,
    bestTimes,
    reveal,
    toggleFlag,
    restart,
    setDifficulty,
    resetBestTimes,
  } = useGame('easy');

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Minesweeper</h1>
      <DifficultySelector
        current={state.difficulty}
        bestTimes={bestTimes}
        onSelect={setDifficulty}
        onResetBestTimes={resetBestTimes}
      />
      <div className={styles.game}>
        <Header
          minesRemaining={state.minesRemaining}
          elapsed={state.elapsed}
          onRestart={restart}
        />
        <div className={styles.boardWrapper}>
          <Board
            board={state.board}
            phase={state.phase}
            onReveal={reveal}
            onFlag={toggleFlag}
          />
          <GameOverlay
            phase={state.phase}
            elapsed={state.elapsed}
            difficulty={state.difficulty}
            bestTimes={bestTimes}
            onRestart={restart}
          />
        </div>
      </div>
    </div>
  );
}
