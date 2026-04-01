# Requirements Document

## Introduction
The Minesweeper Application delivers a faithful browser-based implementation of the classic Minesweeper game. Players reveal cells on a grid, using numbered clues to avoid hidden mines. The system supports three difficulty levels, provides a first-click safety guarantee, and tracks personal best times per difficulty. The goal is a clean, responsive single-page application that works across desktop and mobile browsers without any backend dependency.

## Requirements

### Requirement 1: Game Board and Difficulty Levels
**Objective:** As a player, I want to choose a difficulty level that sets the grid size and mine count, so that I can enjoy the game at a challenge level appropriate for me.

#### Acceptance Criteria

1. WHEN a player starts the application THEN the Minesweeper Application SHALL display a difficulty selection with Easy, Medium, and Expert options
2. WHEN a player selects Easy THEN the Minesweeper Application SHALL create a 9×9 grid with 10 mines
3. WHEN a player selects Medium THEN the Minesweeper Application SHALL create a 16×16 grid with 40 mines
4. WHEN a player selects Expert THEN the Minesweeper Application SHALL create a 16×30 grid with 99 mines
5. WHEN a difficulty is selected THEN the Minesweeper Application SHALL reset all game state and display a fresh board
6. IF a game is in progress THEN the Minesweeper Application SHALL confirm before changing difficulty

### Requirement 2: Cell Reveal Mechanics
**Objective:** As a player, I want to reveal cells by clicking them, so that I can uncover the board and locate mines using the numerical clues.

#### Acceptance Criteria

1. WHEN a player left-clicks an unrevealed cell THEN the Minesweeper Application SHALL reveal that cell
2. WHEN a revealed cell has zero adjacent mines THEN the Minesweeper Application SHALL automatically reveal all connected zero-adjacent cells and their numeric neighbours (flood-fill)
3. WHEN a revealed cell contains a number THEN the Minesweeper Application SHALL display the count of adjacent mines (1–8)
4. WHEN a player left-clicks a mine cell THEN the Minesweeper Application SHALL trigger the lose condition
5. IF a cell is flagged THEN the Minesweeper Application SHALL NOT reveal it on left-click
6. IF a cell is already revealed THEN the Minesweeper Application SHALL take no action on left-click

### Requirement 3: First-Click Safety
**Objective:** As a player, I want the first click to always be safe, so that the game does not end immediately on an unlucky opening move.

#### Acceptance Criteria

1. WHEN a player makes their first click THEN the Minesweeper Application SHALL guarantee that cell is not a mine
2. WHEN the first click lands on what would have been a mine THEN the Minesweeper Application SHALL relocate that mine to a random safe cell before revealing
3. WHEN the first click reveals a zero-adjacent cell THEN the Minesweeper Application SHALL apply flood-fill as normal
4. AFTER the first click THEN the Minesweeper Application SHALL start the game timer

### Requirement 4: Flag and Question Mark Markers
**Objective:** As a player, I want to mark cells with flags or question marks, so that I can track suspected mine locations and uncertain cells.

#### Acceptance Criteria

1. WHEN a player right-clicks an unrevealed cell THEN the Minesweeper Application SHALL cycle the marker: none → flag → question mark → none
2. WHEN a cell is flagged THEN the Minesweeper Application SHALL decrement the remaining mine counter by one
3. WHEN a flag is removed THEN the Minesweeper Application SHALL increment the remaining mine counter by one
4. WHERE flags are displayed THE Minesweeper Application SHALL render a distinct flag icon
5. WHERE question marks are displayed THE Minesweeper Application SHALL render a distinct question mark icon
6. IF a cell is revealed THEN the Minesweeper Application SHALL NOT allow placing a marker on it

### Requirement 5: Win and Lose Conditions
**Objective:** As a player, I want clear feedback when I win or lose, so that I know the outcome of each game.

#### Acceptance Criteria

1. WHEN a player reveals a mine THEN the Minesweeper Application SHALL reveal all mines, highlight the clicked mine, and display a lose overlay
2. WHEN all non-mine cells are revealed THEN the Minesweeper Application SHALL stop the timer, flag all remaining mines, and display a win overlay
3. WHEN a win or lose overlay is shown THEN the Minesweeper Application SHALL offer a "Play Again" button that resets the current difficulty
4. IF the player wins THEN the Minesweeper Application SHALL compare the elapsed time against the stored best time for that difficulty and update if improved
5. WHEN the game ends THEN the Minesweeper Application SHALL disable all cell interactions until the player restarts

### Requirement 6: Timer and Mine Counter
**Objective:** As a player, I want a visible timer and mine counter during play, so that I can track my performance and remaining mine budget.

#### Acceptance Criteria

1. WHEN a game starts (after first click) THEN the Minesweeper Application SHALL begin counting elapsed seconds
2. WHILE a game is in progress THE Minesweeper Application SHALL update the timer display every second
3. WHEN the game ends THEN the Minesweeper Application SHALL stop the timer
4. WHERE the mine counter is displayed THE Minesweeper Application SHALL show mines-remaining = total mines − placed flags (may go negative)
5. WHEN a new game starts THEN the Minesweeper Application SHALL reset the timer to 0 and the mine counter to the difficulty mine count

### Requirement 7: Best Times Persistence
**Objective:** As a player, I want my best times saved locally, so that I have a long-term personal record to chase.

#### Acceptance Criteria

1. WHEN a player wins a game THEN the Minesweeper Application SHALL save the elapsed time to localStorage keyed by difficulty
2. WHEN a saved best time exists THEN the Minesweeper Application SHALL display it on the difficulty selection screen
3. IF the new time is not better than the stored best THEN the Minesweeper Application SHALL keep the existing best time
4. WHEN a player resets best times THEN the Minesweeper Application SHALL clear all stored records from localStorage

### Requirement 8: Chord Reveal
**Objective:** As an advanced player, I want to chord-reveal by clicking a numbered cell when its flag count matches its number, so that I can reveal multiple safe neighbours at once.

#### Acceptance Criteria

1. WHEN a player left-clicks a revealed numbered cell THEN the Minesweeper Application SHALL check if the adjacent flag count equals the cell's number
2. IF the flag count matches the number THEN the Minesweeper Application SHALL reveal all unflagged neighbours simultaneously
3. IF an unflagged neighbour is a mine during chord reveal THEN the Minesweeper Application SHALL trigger the lose condition
4. IF the flag count does not match the number THEN the Minesweeper Application SHALL take no action
