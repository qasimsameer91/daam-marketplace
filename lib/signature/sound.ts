/**
 * Daam signature "tick": a very short, soft two-partial blip synthesised with Web Audio (no audio
 * file). Pure settings live here; `components/motion/daam-signature/tick-sound.ts` plays them.
 */

export const SOUND_KEY = "daam-sound-v1";
export const SOUND_EVENT = "daam-sound-change";
/** Quiet by default: 0–1 scale, mapped onto a small peak gain below. */
export const TICK_VOLUME = 0.35;
/** Loudest the tick can ever be (Web Audio gain, 1 = full scale). */
export const TICK_MAX_GAIN = 0.12;

export interface TickVoice {
  type: "sine" | "triangle";
  /** Start and end pitch (Hz): a quick downward chirp reads as a "tick", not a beep. */
  freq: number;
  endFreq: number;
  /** Peak gain after a 3ms attack. */
  gain: number;
  /** Seconds until the voice has decayed to silence. */
  duration: number;
}

/** The tick's partials at `volume` (0–1). Empty when muted. */
export function tickVoices(volume: number = TICK_VOLUME): TickVoice[] {
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (v === 0) return [];
  const peak = TICK_MAX_GAIN * v;
  return [
    { type: "triangle", freq: 1900, endFreq: 1250, gain: round(peak), duration: 0.07 },
    { type: "sine", freq: 3800, endFreq: 3000, gain: round(peak * 0.35), duration: 0.045 },
  ];
}

/**
 * Whether the add-to-cart tick is on. An explicit choice ("on"/"off") always wins; with no
 * choice yet it is on, except for people who ask their device for reduced motion.
 */
export function resolveSoundEnabled(stored: string | null, reducedMotion: boolean): boolean {
  if (stored === "on") return true;
  if (stored === "off") return false;
  return !reducedMotion;
}

function round(v: number): number {
  return Math.round(v * 10000) / 10000;
}
