export function showConfig(): void {
  document.getElementById('screen-config')!.classList.remove('hidden');
  document.getElementById('screen-game')!.classList.add('hidden');
}

export function showGame(): void {
  document.getElementById('screen-config')!.classList.add('hidden');
  document.getElementById('screen-game')!.classList.remove('hidden');
}
