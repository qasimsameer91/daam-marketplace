import { afterEach, describe, expect, it, vi } from "vitest";

const { created, env } = vi.hoisted(() => ({
  created: [] as { model: unknown; options: unknown }[],
  env: { wasm: {} as Record<string, unknown>, versions: { web: "1.31.1" } },
}));

vi.mock("onnxruntime-web/wasm", () => ({
  env,
  Tensor: class {
    constructor(
      public type: string,
      public data: Float32Array,
      public dims: number[],
    ) {}
  },
  InferenceSession: {
    create: vi.fn(async (model: unknown, options: unknown) => {
      created.push({ model, options });
      return { inputNames: ["input.1"], outputNames: ["d0", "d1"], run: vi.fn() };
    }),
  },
}));

import {
  BgRemovalError,
  loadBgRuntime,
  removeBackground,
  runMask,
  type BgRuntime,
} from "./bg-removal-runtime";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("background removal runtime", () => {
  it("feeds the normalised photo to the first input and reads the first output", async () => {
    const run = vi.fn(async () => ({ d0: { data: new Float32Array([1, 2]) }, d1: { data: [] } }));
    const tensor = vi.fn((data: Float32Array) => ({ data }));
    const rt: BgRuntime = {
      session: { inputNames: ["img"], outputNames: ["d0", "d1"], run },
      tensor,
    };
    const out = await runMask(rt, new Uint8ClampedArray(320 * 320 * 4));
    expect(Array.from(out)).toEqual([1, 2]);
    expect(tensor.mock.calls[0]![0]).toHaveLength(3 * 320 * 320);
    expect(Object.keys((run.mock.calls[0] as unknown[])[0] as object)).toEqual(["img"]);
  });

  it("fails clearly when the model has no outputs", async () => {
    const rt: BgRuntime = {
      session: { inputNames: ["img"], outputNames: [], run: vi.fn() },
      tensor: (d) => d,
    };
    await expect(runMask(rt, new Uint8ClampedArray(320 * 320 * 4))).rejects.toBeInstanceOf(
      BgRemovalError,
    );
  });

  it("loads once: CDN wasm for the installed version, one thread, model with progress", async () => {
    const bytes = new Uint8Array([1, 2, 3, 4]);
    const fetchMock = vi.fn(
      async () =>
        new Response(bytes, { status: 200, headers: { "content-length": String(bytes.length) } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const progress: unknown[] = [];
    const a = loadBgRuntime((p) => progress.push(p));
    const b = loadBgRuntime();
    expect(b).toBe(a);
    const rt = await a;
    expect(env.wasm.wasmPaths).toBe("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/");
    expect(env.wasm.numThreads).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(created).toHaveLength(1);
    expect(new Uint8Array(created[0]!.model as ArrayBuffer)).toEqual(bytes);
    expect(created[0]!.options).toMatchObject({ executionProviders: ["wasm"] });
    expect(progress.at(-1)).toEqual({ stage: "download", share: 1 });
    expect(rt.session.inputNames).toEqual(["input.1"]);
    expect(rt.tensor(new Float32Array(3))).toMatchObject({ dims: [1, 3, 320, 320] });
  });

  it("reports a load failure (and the original photo is kept by the caller)", async () => {
    const photo = { naturalWidth: 10, naturalHeight: 10 } as HTMLImageElement;
    await expect(
      removeBackground(photo, undefined, () => Promise.reject(new Error("offline"))),
    ).rejects.toMatchObject({ reason: "load" });
  });
});
