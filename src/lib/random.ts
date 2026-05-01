export function jitterMs(baseMs: number): number {
  const jitter = Math.random() * 0.3 + 0.85; // 0.85x–1.15x
  return Math.round(baseMs * jitter);
}

