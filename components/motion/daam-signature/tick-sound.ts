import { tickVoices, TICK_VOLUME } from "@/lib/signature/sound";

type AudioCtor = typeof AudioContext;
let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const Ctor: AudioCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }
  return ctx;
}

/**
 * Plays the signature tick `delayMs` from now. Must be called from the user's tap (browsers only
 * start audio from a gesture), which is why the landing tick is scheduled ahead rather than
 * started when the photo lands. Never throws.
 */
export function playTick({ delayMs = 0, volume = TICK_VOLUME } = {}) {
  const ac = audioContext();
  if (!ac) return;
  try {
    if (ac.state === "suspended") void ac.resume();
    const t0 = ac.currentTime + Math.max(0, delayMs) / 1000;
    for (const v of tickVoices(volume)) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, t0);
      osc.frequency.exponentialRampToValueAtTime(v.endFreq, t0 + v.duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(v.gain, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + v.duration);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + v.duration + 0.02);
    }
  } catch {
    /* audio is decoration; ignore */
  }
}
