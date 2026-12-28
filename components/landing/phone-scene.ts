/**
 * Three.js scene for the landing page hero: one studio-lit phone, built from geometry (no model
 * file to download). It floats, leans toward the pointer and turns with the page scroll.
 * Loaded on demand from the landing page, so three.js never ships with the rest of the site.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface PhoneScene {
  /** 0 → 1 as the hero scrolls away; turns the phone round to show its back. */
  setProgress(p: number): void;
  /** Pointer position, -1 … 1 on both axes. */
  setPointer(x: number, y: number): void;
  dispose(): void;
}

const INK = "#2b0f1c";
const LIME = "#d8f500";
const CREAM = "#f4efe4";

function screenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 540;
  c.height = 1160;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, "#1a0912");
  grad.addColorStop(0.55, INK);
  grad.addColorStop(1, "#4a1a30");
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  // A soft lime glow and the Daam mark: the only "screen content" the phone shows.
  const glow = g.createRadialGradient(270, 760, 10, 270, 760, 420);
  glow.addColorStop(0, "rgba(216,245,0,0.55)");
  glow.addColorStop(1, "rgba(216,245,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = CREAM;
  g.font = "700 64px system-ui, sans-serif";
  g.textAlign = "center";
  g.fillText("[ DAAM ]", 270, 470);
  g.fillStyle = LIME;
  g.fillRect(170, 520, 200, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildPhone(): THREE.Group {
  const phone = new THREE.Group();
  const W = 0.78;
  const H = 1.62;
  const D = 0.085;

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(W, H, D, 6, 0.09),
    new THREE.MeshPhysicalMaterial({
      color: "#2a2228",
      metalness: 0.85,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    }),
  );
  phone.add(frame);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.06, H - 0.06),
    new THREE.MeshPhysicalMaterial({
      map: screenTexture(),
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.18,
    }),
  );
  screen.position.z = D / 2 + 0.001;
  phone.add(screen);

  // Back glass in Daam plum, with the camera island at the top left.
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.04, H - 0.04),
    new THREE.MeshPhysicalMaterial({
      color: "#3a1427",
      metalness: 0.2,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      sheen: 0.6,
      sheenColor: new THREE.Color(LIME),
    }),
  );
  back.rotation.y = Math.PI;
  back.position.z = -D / 2 - 0.001;
  phone.add(back);

  const island = new THREE.Mesh(
    new RoundedBoxGeometry(0.34, 0.34, 0.03, 4, 0.07),
    new THREE.MeshPhysicalMaterial({ color: "#1c1418", metalness: 0.7, roughness: 0.25 }),
  );
  island.position.set(0.17, 0.56, -D / 2 - 0.015);
  phone.add(island);

  const lensGlass = new THREE.MeshPhysicalMaterial({
    color: "#0b0b12",
    metalness: 0.1,
    roughness: 0.02,
    transmission: 0,
    clearcoat: 1,
    iridescence: 0.6,
  });
  const ring = new THREE.MeshStandardMaterial({ color: "#b9b2a8", metalness: 1, roughness: 0.3 });
  const lensAt: [number, number][] = [
    [0.1, 0.63],
    [0.1, 0.49],
    [0.24, 0.56],
  ];
  for (const [x, y] of lensAt) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 40), ring);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, y, -D / 2 - 0.035);
    phone.add(rim);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.032, 40), lensGlass);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, -D / 2 - 0.037);
    phone.add(lens);
  }
  const flash = new THREE.Mesh(
    new THREE.CircleGeometry(0.018, 24),
    new THREE.MeshBasicMaterial({ color: "#fff6d8" }),
  );
  flash.rotation.y = Math.PI;
  flash.position.set(0.24, 0.66, -D / 2 - 0.031);
  phone.add(flash);

  return phone;
}

export function createPhoneScene(canvas: HTMLCanvasElement, reduced: boolean): PhoneScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);

  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(LIME, 1.1);
  rim.position.set(3, -1, -3);
  scene.add(rim);

  const phone = buildPhone();
  phone.rotation.set(0.12, -0.45, 0.06);
  scene.add(phone);

  // Soft contact shadow under the phone.
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    r.addColorStop(0, "rgba(43,15,28,0.45)");
    r.addColorStop(1, "rgba(43,15,28,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.32),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.05;
  scene.add(shadow);

  let progress = 0;
  let px = 0;
  let py = 0;
  let sx = 0;
  let sy = 0;
  let raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole phone in frame on narrow screens.
    camera.position.z = w / h < 0.8 ? 6.2 : 4.6;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function frame() {
    const t = clock.getElapsedTime();
    sx += (px - sx) * 0.06;
    sy += (py - sy) * 0.06;
    const float = reduced ? 0 : Math.sin(t * 1.1) * 0.05;
    phone.position.y = float;
    phone.rotation.y = -0.45 + progress * Math.PI * 1.15 + sx * 0.35;
    phone.rotation.x = 0.12 - sy * 0.2 + progress * 0.15;
    phone.rotation.z = 0.06 - progress * 0.06;
    shadow.scale.setScalar(1 - float * 1.5);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  if (reduced) renderer.render(scene, camera);
  else raf = requestAnimationFrame(frame);

  return {
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
      if (reduced) {
        phone.rotation.y = -0.45 + progress * Math.PI * 1.15;
        renderer.render(scene, camera);
      }
    },
    setPointer(x, y) {
      px = x;
      py = y;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            (m as THREE.MeshStandardMaterial).map?.dispose();
            m.dispose();
          }
        }
      });
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
