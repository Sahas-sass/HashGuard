// Service: shake detection for Quick Exit. Pure logic, so it can be tested
// without a device: feed it accelerometer samples (in g) and it reports a
// shake when two strong jolts happen close together.
export type Sample = { x: number; y: number; z: number; t: number };

/** Total acceleration (in g) above which a sample counts as a jolt. */
export const JOLT_G = 2.2;
/** Two jolts within this window (ms) make a shake. */
export const SHAKE_WINDOW_MS = 800;
/** Jolts closer than this (ms) are the same movement. */
const MIN_GAP_MS = 120;
/** After a shake, ignore movement for this long (ms). */
const COOLDOWN_MS = 1500;

export function createShakeDetector(onShake: () => void) {
  let lastJolt = -Infinity;
  let cooldownUntil = -Infinity;

  return (s: Sample) => {
    if (s.t < cooldownUntil) return;
    const g = Math.sqrt(s.x * s.x + s.y * s.y + s.z * s.z);
    if (g < JOLT_G) return;
    const gap = s.t - lastJolt;
    if (gap < MIN_GAP_MS) return;
    if (gap <= SHAKE_WINDOW_MS) {
      lastJolt = -Infinity;
      cooldownUntil = s.t + COOLDOWN_MS;
      onShake();
    } else {
      lastJolt = s.t;
    }
  };
}
