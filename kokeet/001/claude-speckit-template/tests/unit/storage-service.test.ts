import { describe, it, expect, beforeEach, vi } from "vitest";
import { getBestTime, saveBestTimeIfBetter, getAllBestTimes } from "../../src/services/storage-service.js";

// jsdom provides localStorage — reset between tests
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("getBestTime", () => {
  it("returns null when no record exists", () => {
    expect(getBestTime("Beginner")).toBeNull();
  });

  it("returns stored best time", () => {
    localStorage.setItem("minesweeper_best_Beginner", JSON.stringify({ presetName: "Beginner", elapsedMs: 5000 }));
    const t = getBestTime("Beginner");
    expect(t?.elapsedMs).toBe(5000);
  });

  it("returns null when localStorage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("quota"); });
    expect(getBestTime("Expert")).toBeNull();
  });
});

describe("saveBestTimeIfBetter", () => {
  it("saves on first win", () => {
    saveBestTimeIfBetter("Beginner", 8000);
    expect(getBestTime("Beginner")?.elapsedMs).toBe(8000);
  });

  it("updates when new time is faster", () => {
    saveBestTimeIfBetter("Beginner", 8000);
    saveBestTimeIfBetter("Beginner", 5000);
    expect(getBestTime("Beginner")?.elapsedMs).toBe(5000);
  });

  it("does not update when new time is slower", () => {
    saveBestTimeIfBetter("Beginner", 5000);
    saveBestTimeIfBetter("Beginner", 9000);
    expect(getBestTime("Beginner")?.elapsedMs).toBe(5000);
  });

  it("does not update when new time equals existing", () => {
    saveBestTimeIfBetter("Beginner", 5000);
    saveBestTimeIfBetter("Beginner", 5000);
    expect(getBestTime("Beginner")?.elapsedMs).toBe(5000);
  });

  it("is a no-op when presetName is null (custom game)", () => {
    saveBestTimeIfBetter(null, 3000);
    expect(getBestTime("Beginner")).toBeNull();
  });

  it("handles localStorage failure gracefully", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
    expect(() => saveBestTimeIfBetter("Expert", 4000)).not.toThrow();
  });
});

describe("getAllBestTimes", () => {
  it("returns null for all presets when none stored", () => {
    const times = getAllBestTimes();
    expect(times.Beginner).toBeNull();
    expect(times.Intermediate).toBeNull();
    expect(times.Expert).toBeNull();
  });

  it("returns stored times for each preset", () => {
    saveBestTimeIfBetter("Beginner", 10000);
    saveBestTimeIfBetter("Expert", 200000);
    const times = getAllBestTimes();
    expect(times.Beginner?.elapsedMs).toBe(10000);
    expect(times.Intermediate).toBeNull();
    expect(times.Expert?.elapsedMs).toBe(200000);
  });
});
