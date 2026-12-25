import { describe, expect, it } from "vitest";
import { resolveSoundEnabled, TICK_MAX_GAIN, TICK_VOLUME, tickVoices } from "./sound";

describe("tickVoices", () => {
  it("is short and quiet by default", () => {
    const v = tickVoices();
    expect(v.length).toBeGreaterThan(0);
    for (const voice of v) {
      expect(voice.duration).toBeLessThanOrEqual(0.08);
      expect(voice.gain).toBeLessThanOrEqual(TICK_MAX_GAIN * TICK_VOLUME + 1e-9);
      expect(voice.endFreq).toBeLessThan(voice.freq); // downward chirp
    }
  });
  it("is silent at 0 and never louder than the cap", () => {
    expect(tickVoices(0)).toEqual([]);
    expect(tickVoices(Number.NaN)).toEqual([]);
    expect(Math.max(...tickVoices(5).map((x) => x.gain))).toBe(TICK_MAX_GAIN);
  });
});

describe("resolveSoundEnabled", () => {
  it("follows an explicit choice", () => {
    expect(resolveSoundEnabled("on", true)).toBe(true);
    expect(resolveSoundEnabled("off", false)).toBe(false);
  });
  it("defaults to on, but off for reduced-motion users", () => {
    expect(resolveSoundEnabled(null, false)).toBe(true);
    expect(resolveSoundEnabled(null, true)).toBe(false);
    expect(resolveSoundEnabled("junk", false)).toBe(true);
  });
});
