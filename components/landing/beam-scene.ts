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
 * Three.js light for the dark "flagship" scene: one beam falling from above onto a soft pool of
 * light on the floor, slowly breathing, leaning a little toward the pointer. The phone stands in it.
 */
export interface BeamScene {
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
  uniform float uCenter;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2((uv.x - uCenter) * aspect, uv.y);
    float t = uTime;
    float lean = uPointer.x * 0.04;

    // cone: narrow at the top, wider toward the floor
    float y = clamp(1.0 - p.y, 0.0, 1.0);
    float width = mix(0.035, 0.34, y);
    float d = abs(p.x - lean * y);
    float beam = smoothstep(width, 0.0, d) * smoothstep(0.0, 0.25, y);
    float dust = noise(vec2(p.x * 18.0, p.y * 6.0 - t * 0.25));
    beam *= 0.55 + 0.25 * dust + 0.08 * sin(t * 0.7);

    // pool of light on the floor
    vec2 f = vec2(p.x - lean, (p.y - 0.12) * 4.2);
    float pool = exp(-dot(f, f) * 6.0);

    // the lamp itself
    vec2 l = vec2(p.x, (p.y - 0.97) * 3.0);
    float lamp = exp(-dot(l, l) * 220.0);

    float open = smoothstep(0.0, 0.35, uProgress + 0.15);
    vec3 cool = vec3(0.82, 0.86, 1.0);
    vec3 col = vec3(0.0);
    col += cool * beam * 0.42 * open;
    col += cool * pool * 0.10 * open; // soft neutral pool on the floor (no green cast)
    col += cool * pool * 0.28 * open;
    col += vec3(1.0) * lamp * 1.4;
    col += (hash(uv * uRes + t) - 0.5) * 0.012; // film grain
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createBeamScene(canvas: HTMLCanvasElement, reduced: boolean): BeamScene {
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
    uProgress: { value: reduced ? 1 : 0 },
    // the beam falls where the phone stands: right of centre on wide screens, centred on phones
    uCenter: { value: 0.66 },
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
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    uniforms.uCenter.value = w > 760 ? 0.66 : 0.5;
    draw();
  };
  resize();
  addEventListener("resize", resize);

  let raf = 0;
  let visible = false;
  const io = new IntersectionObserver(([e]) => (visible = Boolean(e?.isIntersecting)));
  io.observe(canvas);
  const start = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    uniforms.uTime.value = (performance.now() - start) / 1000;
    uniforms.uPointer.value.lerp(target, 0.05);
    draw();
  };
  if (!reduced) loop();

  return {
    setPointer: (x, y) => target.set(x, y),
    setProgress: (p) => {
      uniforms.uProgress.value = p;
      if (reduced) draw();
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
