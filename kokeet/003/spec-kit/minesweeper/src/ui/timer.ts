let intervalId: ReturnType<typeof setInterval> | null = null;

export function startTimer(onTick: () => void): void {
  stopTimer();
  intervalId = setInterval(onTick, 1000);
}

export function stopTimer(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
