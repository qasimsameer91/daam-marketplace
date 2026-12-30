/**
 * "Remove background" in the browser: U²-Netp on onnxruntime-web (wasm backend, one thread, so
 * it works on iOS Safari without WebGPU or cross-origin isolation). Nothing is uploaded: the
 * model and the wasm are downloaded once, then the photo stays on the device.
 *
 * onnxruntime-web is imported dynamically, so it is not in the studio's first-load JS. The
 * session is kept in memory for the next photo.
 */

import { alphaBounds } from "@/lib/store/case-images";
import {
  BG_MODEL_BYTES,
  BG_MODEL_SIZE,
  BG_MODEL_URL,
  maskFromOutput,
  ortWasmPaths,
  preprocess,
  scaleBox,
  workSize,
} from "@/lib/store/bg-removal";

/** Just what the studio needs from an onnxruntime InferenceSession. */
export interface BgSession {
  inputNames: readonly string[];
  outputNames: readonly string[];
  run(feeds: Record<string, unknown>): Promise<Record<string, { data: unknown }>>;
}

export interface BgRuntime {
  session: BgSession;
  /** Makes the model's input tensor [1, 3, 320, 320]. */
  tensor(data: Float32Array): unknown;
}

export type BgProgress = { stage: "download"; share: number } | { stage: "work" };

export class BgRemovalError extends Error {
  constructor(public readonly reason: "load" | "run" | "no-subject") {
    super(`background removal failed: ${reason}`);
    this.name = "BgRemovalError";
  }
}

let runtime: Promise<BgRuntime> | null = null;

/** Download the model with progress (share 0–1). */
async function fetchModel(onProgress?: (share: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(BG_MODEL_URL, { mode: "cors", credentials: "omit" });
  if (!res.ok) throw new Error(`model ${res.status}`);
  const total = Number(res.headers.get("content-length")) || BG_MODEL_BYTES;
  if (!res.body || !onProgress) return res.arrayBuffer();
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out.buffer;
}

async function createRuntime(onProgress?: (p: BgProgress) => void): Promise<BgRuntime> {
  const ort = await import("onnxruntime-web/wasm");
  // The .wasm comes from the CDN for the exact installed version (no CSP on this site).
  ort.env.wasm.wasmPaths = ortWasmPaths(ort.env.versions?.web);
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  const model = await fetchModel((share) => onProgress?.({ stage: "download", share }));
  const session = await ort.InferenceSession.create(model, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
  return {
    session: session as unknown as BgSession,
    tensor: (data) => new ort.Tensor("float32", data, [1, 3, BG_MODEL_SIZE, BG_MODEL_SIZE]),
  };
}

/** The shared runtime: loaded on first use, kept in memory; a failed load can be tried again. */
export function loadBgRuntime(onProgress?: (p: BgProgress) => void): Promise<BgRuntime> {
  if (!runtime) {
    runtime = createRuntime(onProgress).catch((e: unknown) => {
      runtime = null;
      throw e;
    });
  }
  return runtime;
}

/** Run the model on 320×320 RGBA pixels; the first output, as numbers. */
export async function runMask(rt: BgRuntime, rgba: ArrayLike<number>): Promise<ArrayLike<number>> {
  const input = rt.tensor(preprocess(rgba, BG_MODEL_SIZE));
  const name = rt.session.inputNames[0];
  const outName = rt.session.outputNames[0];
  if (!name || !outName) throw new BgRemovalError("run");
  const result = await rt.session.run({ [name]: input });
  const data = result[outName]?.data;
  if (!data || typeof (data as ArrayLike<number>).length !== "number") {
    throw new BgRemovalError("run");
  }
  return data as ArrayLike<number>;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/**
 * The photo without its background, trimmed to the subject: a canvas with alpha. Throws a
 * BgRemovalError ("load", "run" or "no-subject"); the caller keeps the original photo.
 */
export async function removeBackground(
  photo: HTMLImageElement,
  onProgress?: (p: BgProgress) => void,
  load: (onProgress?: (p: BgProgress) => void) => Promise<BgRuntime> = loadBgRuntime,
): Promise<HTMLCanvasElement> {
  let rt: BgRuntime;
  try {
    rt = await load(onProgress);
  } catch {
    throw new BgRemovalError("load");
  }
  onProgress?.({ stage: "work" });
  const S = BG_MODEL_SIZE;
  const size = workSize(photo.naturalWidth, photo.naturalHeight);

  // 1. The model's input: the photo squashed to 320×320.
  const small = canvas(S, S);
  const sctx = small.getContext("2d", { willReadFrequently: true });
  if (!sctx) throw new BgRemovalError("run");
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(photo, 0, 0, S, S);
  let output: ArrayLike<number>;
  try {
    output = await runMask(rt, sctx.getImageData(0, 0, S, S).data);
  } catch {
    throw new BgRemovalError("run");
  }

  // 2. The mask, normalised and feathered.
  const m = maskFromOutput(output, S, 1);
  if (!m) throw new BgRemovalError("no-subject");
  const maskSmall = canvas(S, S);
  const mctx = maskSmall.getContext("2d");
  if (!mctx) throw new BgRemovalError("run");
  mctx.putImageData(new ImageData(new Uint8ClampedArray(m.rgba), S, S), 0, 0);

  // 3. The photo at working size, kept only where the (smoothly enlarged) mask is.
  const full = canvas(size.w, size.h);
  const fctx = full.getContext("2d");
  if (!fctx) throw new BgRemovalError("run");
  fctx.imageSmoothingQuality = "high";
  fctx.drawImage(photo, 0, 0, size.w, size.h);
  fctx.globalCompositeOperation = "destination-in";
  fctx.drawImage(maskSmall, 0, 0, size.w, size.h);

  // 4. Trimmed to the subject (box found on the small mask, scaled up with a margin).
  const box = alphaBounds(m.rgba, S, S, 26);
  if (!box) throw new BgRemovalError("no-subject");
  const crop = scaleBox(box, { w: S, h: S }, size);
  const out = canvas(crop.w, crop.h);
  const octx = out.getContext("2d");
  if (!octx) throw new BgRemovalError("run");
  octx.drawImage(full, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
  // Free the big working canvas now (iOS Safari counts canvas memory).
  full.width = full.height = 0;
  return out;
}
