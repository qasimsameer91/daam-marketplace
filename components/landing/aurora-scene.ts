import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

/**
 * Three.js backdrop for the landing hero: slow, soft light in the Daam colours (cream, lime,
 * plum) that drifts with time and leans toward the pointer. The phones float in front of it.
 */
export interface AuroraScene {
  setPointer: (x: number, y: number) => void;
  setProgress: (p: number) => void;
  dispose: () => void;
}

const frag = /* glsl */ `
  precision mediump float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform float uProgress;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float t = uTime * 0.045;
    vec3 cream = vec3(0.984, 0.984, 0.992);
    vec3 lime = vec3(0.847, 0.961, 0.0);
    vec3 plum = vec3(0.169, 0.059, 0.110);

    // lime light behind the phones, leaning toward the pointer
    vec2 c1 = vec2(0.18 + uPointer.x * 0.08, 0.02 - uPointer.y * 0.06) + vec2(sin(t * 3.0), cos(t * 2.0)) * 0.05;
    float g1 = exp(-dot(p - c1, p - c1) * 3.2);
    // warm shadow low on the left, under the headline
    vec2 c2 = vec2(-0.55, -0.45) + vec2(cos(t * 2.3), sin(t * 1.7)) * 0.06;
    float g2 = exp(-dot(p - c2, p - c2) * 2.4);

    float n = fbm(p * 2.2 + vec2(t, -t * 0.7));
    vec3 col = cream;
    col = mix(col, mix(cream, lime, 0.35), g1 * (0.35 + 0.25 * n) * (1.0 - uProgress * 0.35));
    col = mix(col, mix(cream, plum, 0.05), g2 * (0.6 + 0.4 * n));
    // faint vignette
    col *= 1.0 - 0.06 * dot(p, p);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createAuroraScene(canvas: HTMLCanvasElement, reduced: boolean): AuroraScene {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: new Vector2(1, 1) },
    uPointer: { value: new Vector2(0, 0) },
    uProgress: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader:
      "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: frag,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  scene.add(quad);

  const target = new Vector2(0, 0);
  const resize = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    if (reduced) renderer.render(scene, camera);
  };
  resize();
  addEventListener("resize", resize);

  let raf = 0;
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = Boolean(e?.isIntersecting)));
  io.observe(canvas);
  const start = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    uniforms.uTime.value = (performance.now() - start) / 1000;
    uniforms.uPointer.value.lerp(target, 0.04);
    renderer.render(scene, camera);
  };
  if (reduced) renderer.render(scene, camera);
  else loop();

  return {
    setPointer: (x, y) => target.set(x, y),
    setProgress: (p) => {
      uniforms.uProgress.value = p;
      if (reduced) renderer.render(scene, camera);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", resize);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
