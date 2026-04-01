import type { BestTime } from "../models/best-time.js";
import { bestTimeKey } from "../models/best-time.js";

type PresetName = "Beginner" | "Intermediate" | "Expert";

export function getBestTime(presetName: PresetName): BestTime | null {
  try {
    const raw = localStorage.getItem(bestTimeKey(presetName));
    if (!raw) return null;
    return JSON.parse(raw) as BestTime;
  } catch {
    return null;
  }
}

export function saveBestTimeIfBetter(
  presetName: PresetName | null,
  elapsedMs: number
): void {
  if (presetName === null) return;
  try {
    const existing = getBestTime(presetName);
    if (existing === null || elapsedMs < existing.elapsedMs) {
      const record: BestTime = { presetName, elapsedMs };
      localStorage.setItem(bestTimeKey(presetName), JSON.stringify(record));
    }
  } catch {
    // localStorage unavailable — degrade silently
  }
}

export function getAllBestTimes(): Record<PresetName, BestTime | null> {
  return {
    Beginner: getBestTime("Beginner"),
    Intermediate: getBestTime("Intermediate"),
    Expert: getBestTime("Expert"),
  };
}
