# Requirements Document

## Introduction
A browser-based Minesweeper game implemented in vanilla HTML, CSS, and JavaScript. The game presents a grid of cells where some contain hidden mines. The player reveals cells by left-clicking and flags suspected mines by right-clicking. The player wins by uncovering all safe cells without detonating a mine. The game supports three difficulty levels (beginner, intermediate, expert), displays a mine counter and elapsed timer, and guarantees the first click is always safe.

## Requirements

### Requirement 1: Game Board Initialization
**Objective:** As a player, I want to start a new game with a configurable grid, so that I can choose my preferred difficulty.

#### Acceptance Criteria
1. The Minesweeper Game shall support three preset difficulty levels: Beginner (9×9, 10 mines), Intermediate (16×16, 40 mines), and Expert (30×16, 99 mines).
2. When a player selects a difficulty level, the Minesweeper Game shall reset the board to the corresponding grid dimensions and mine count.
3. When a player starts a new game, the Minesweeper Game shall render the grid as a table of unrevealed cells.
4. When the player makes their first click on a cell, the Minesweeper Game shall place mines randomly across the board, ensuring the clicked cell and its 8 neighbours contain no mines.
5. The Minesweeper Game shall not reveal mine positions to the player before the game ends.

### Requirement 2: Cell Reveal Mechanic
**Objective:** As a player, I want to reveal cells by clicking, so that I can discover safe areas and deduce mine locations.

#### Acceptance Criteria
1. When a player left-clicks an unrevealed, unflagged cell, the Minesweeper Game shall reveal that cell.
2. When a revealed cell has zero adjacent mines, the Minesweeper Game shall automatically reveal all adjacent unrevealed, unflagged cells recursively (flood-fill).
3. When a revealed cell has one or more adjacent mines, the Minesweeper Game shall display the adjacent mine count (1–8) inside that cell.
4. When a player left-clicks an already-revealed cell, the Minesweeper Game shall take no action.
5. When a player left-clicks a flagged cell, the Minesweeper Game shall take no action.

### Requirement 3: Mine Detonation (Lose Condition)
**Objective:** As a player, I want clear feedback when I click a mine, so that I know the game is over and can see where all mines were.

#### Acceptance Criteria
1. When a player left-clicks a cell containing a mine, the Minesweeper Game shall immediately end the game in a loss state.
2. When the game enters a loss state, the Minesweeper Game shall reveal all mine locations on the board.
3. When the game enters a loss state, the Minesweeper Game shall highlight the detonated mine cell distinctly (e.g., red background).
4. When the game enters a loss state, the Minesweeper Game shall stop the timer.
5. While the game is in a loss state, the Minesweeper Game shall prevent further cell interactions.

### Requirement 4: Flagging Mechanic
**Objective:** As a player, I want to right-click to flag or unflag cells, so that I can mark suspected mine locations.

#### Acceptance Criteria
1. When a player right-clicks an unrevealed cell, the Minesweeper Game shall toggle a flag on that cell.
2. When a cell is flagged, the Minesweeper Game shall display a flag icon on that cell and decrement the mine counter by 1.
3. When a player right-clicks a flagged cell, the Minesweeper Game shall remove the flag and increment the mine counter by 1.
4. When a player right-clicks a revealed cell, the Minesweeper Game shall take no action.
5. The Minesweeper Game shall display a mine counter showing the remaining unflagged mine count (initial mine count minus number of flags placed).

### Requirement 5: Win Condition
**Objective:** As a player, I want to be notified when I win, so that I receive clear feedback on completing the game.

#### Acceptance Criteria
1. When all non-mine cells have been revealed, the Minesweeper Game shall enter a win state.
2. When the game enters a win state, the Minesweeper Game shall stop the timer.
3. When the game enters a win state, the Minesweeper Game shall display a win message to the player.
4. While the game is in a win state, the Minesweeper Game shall prevent further cell interactions.
5. When the game enters a win state, the Minesweeper Game shall automatically flag all remaining unflagged mine cells.

### Requirement 6: Timer
**Objective:** As a player, I want to see how long I have been playing, so that I can track and improve my solve time.

#### Acceptance Criteria
1. The Minesweeper Game shall display a timer showing elapsed seconds, initialized to 0.
2. When the player makes their first click, the Minesweeper Game shall start the timer.
3. While the game is active (not won or lost), the Minesweeper Game shall increment the timer every second.
4. When the game ends (win or loss), the Minesweeper Game shall stop the timer.
5. When a new game starts, the Minesweeper Game shall reset the timer to 0.

### Requirement 7: New Game / Restart
**Objective:** As a player, I want to restart the game at any time, so that I can try again without reloading the page.

#### Acceptance Criteria
1. The Minesweeper Game shall provide a reset button visible at all times during gameplay.
2. When a player clicks the reset button, the Minesweeper Game shall start a new game with the currently selected difficulty.
3. When a new game starts, the Minesweeper Game shall reset the mine counter to the initial mine count for the selected difficulty.
4. When a new game starts, the Minesweeper Game shall reset the timer to 0 and stop any running timer.
5. When a new game starts, the Minesweeper Game shall render all cells as unrevealed and remove all flags.
