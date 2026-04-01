import { DIFFICULTY_PRESETS } from "./models/preset.js";
import { newGame } from "./services/game-service.js";
import { getAllBestTimes } from "./services/storage-service.js";
import { renderBoard, renderHeader, renderBestTimes, renderDifficultySelector } from "./ui/renderer.js";
import { bindEvents } from "./ui/events.js";

const defaultPreset = DIFFICULTY_PRESETS[0]!;
const game = newGame(defaultPreset);

renderDifficultySelector(defaultPreset.name);
renderBoard(game);
renderHeader(game);
renderBestTimes(getAllBestTimes());

bindEvents();
