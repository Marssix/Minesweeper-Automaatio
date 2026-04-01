export interface BestTime {
  presetName: "Beginner" | "Intermediate" | "Expert";
  elapsedMs: number;
}

export function bestTimeKey(
  name: "Beginner" | "Intermediate" | "Expert"
): string {
  return `minesweeper_best_${name}`;
}
