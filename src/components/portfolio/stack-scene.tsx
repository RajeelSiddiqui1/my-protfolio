"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * One fixed WebGL canvas behind the whole page: a "full stack" moulded as four clay slabs.
 * The page drives it through the DOM:
 *   [data-pose="hero|about|..."]  section -> where the stack sits
 *   [data-layer="0..3"]           skill block -> which slab is pulled out
 */

type Pose = { x: number; y: number; scale: number; gap: number; tilt: number; turn: number; opacity: number };

// x / y are fractions of half the visible width / height.
const DESKTOP: Record<string, Pose> = {
  hero: { x: 0.52, y: -0.2, scale: 1.12, gap: 0.62, tilt: 0.5, turn: 0.72, opacity: 1 },
  about: { x: 0.64, y: 0.2, scale: 0.8, gap: 0.42, tilt: 0.8, turn: 1.9, opacity: 1 },
  skills: { x: 0.46, y: 0.02, scale: 0.98, gap: 1.12, tilt: 0.44, turn: 0.78, opacity: 1 },
  hidden: { x: 1.5, y: 0.1, scale: 0.7, gap: 0.4, tilt: 0.6, turn: 2.6, opacity: 0 },
  contact: { x: 0.52, y: 0.06, scale: 1.08, gap: 0.6, tilt: 0.52, turn: 3.9, opacity: 1 },
};

const MOBILE: Record<string, Pose> = {
  hero: { x: 0.06, y: 0.2, scale: 0.56, gap: 0.6, tilt: 0.5, turn: 0.72, opacity: 1 },
  about: { x: 1.9, y: 0.5, scale: 0.4, gap: 0.4, tilt: 0.75, turn: 1.9, opacity: 0 },
  skills: { x: 0, y: 0.38, scale: 0.54, gap: 1, tilt: 0.44, turn: 0.78, opacity: 1 },
  hidden: { x: 1.9, y: 0.1, scale: 0.5, gap: 0.4, tilt: 0.6, turn: 2.6, opacity: 0 },
  contact: { x: 0, y: 0.52, scale: 0.52, gap: 0.55, tilt: 0.52, turn: 3.9, opacity: 1 },
};

const PINK = 0xff5c8a, VIOLET = 0x7c5cff, MINT = 0x19c9a0, GOLD = 0xffb020;
const INK = 0x24164f, CHALK = 0xfffaff;

type Part = "slab" | "chalk" | "ink" | "pop";
type Parts = Record<Part, THREE.BufferGeometry[]>;

const SIZE = 3.2;
const TOP = 0.13;

function roundedRect(size: number, r: number) {
  const h = size / 2;
  const s = new THREE.Shape();
  s.absarc(h - r, -h + r, r, -Math.PI / 2, 0, false);
  s.absarc(h - r, h - r, r, 0, Math.PI / 2, false);
  s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  s.closePath();
  return s;
}

/** Soft-edged block, as if pressed from clay. */
function block(to: THREE.BufferGeometry[], x: number, z: number, w: number, d: number, h: number, y = TOP) {
  to.push(new RoundedBoxGeometry(w, h, d, 3, Math.min(0.07, h / 2.2, w / 2.2, d / 2.2)).translate(x, y + h / 2, z));
}
const add = (to: THREE.BufferGeometry[], g: THREE.BufferGeometry) => to.push(g.index ? g.toNonIndexed() : g);

// Frontend: a browser window lying flat.
function frontend(p: Parts) {
  block(p.chalk, 0, -1.18, 2.7, 0.36, 0.14);
  [-1.15, -0.95, -0.75].forEach((x, i) => block(i === 1 ? p.pop : p.ink, x, -1.18, 0.14, 0.14, 0.22));
  block(p.chalk, -1.03, 0.27, 0.62, 2.2, 0.14);
  block(p.pop, 0.36, -0.36, 1.94, 0.94, 0.26);
  [-0.33, 0.36, 1.05].forEach((x, i) => block(i === 1 ? p.ink : p.chalk, x, 0.56, 0.56, 0.62, 0.3));
  block(p.chalk, 0.36, 1.18, 1.94, 0.36, 0.14);
}

// Backend: a rack of server blades.
function backend(p: Parts) {
  for (let i = 0; i < 5; i++) {
    const z = -1.16 + i * 0.58;
    block(i % 2 ? p.ink : p.chalk, 0, z, 2.6, 0.42, 0.36);
    block(p.pop, 0.6, z, 1.0, 0.1, 0.42);
    block(p.pop, -1.05, z, 0.16, 0.16, 0.44);
    block(i % 2 ? p.chalk : p.ink, -0.78, z, 0.16, 0.16, 0.44);
  }
}

// Data and AI: database drums next to a small neural network.
function data(p: Parts) {
  [-0.85, 0.35].forEach((z, c) => {
    for (let i = 0; i < 3 - c; i++) {
      add(i % 2 ? p.ink : p.chalk, new THREE.CylinderGeometry(0.5, 0.5, 0.2, 40).translate(-0.9, TOP + 0.1 + i * 0.23, z));
    }
  });
  const cols = [[-0.7, 0, 0.7], [-1.05, -0.35, 0.35, 1.05], [0]].map((zs, c) =>
    zs.map((z) => new THREE.Vector3(0.12 + c * 0.6, TOP + 0.34, z))
  );
  cols.forEach((col, c) =>
    col.forEach((from) => {
      add(c === 2 ? p.ink : p.pop, new THREE.SphereGeometry(0.17, 22, 16).translate(from.x, from.y, from.z));
      cols[c + 1]?.forEach((to) => {
        const rod = new THREE.CylinderGeometry(0.025, 0.025, from.distanceTo(to), 8);
        rod.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
        const mid = from.clone().lerp(to, 0.5);
        add(p.chalk, rod.translate(mid.x, mid.y, mid.z));
      });
    })
  );
}

// DevOps: a yard of stacked containers.
function devops(p: Parts) {
  [2, 1, 3, 1, 1, 3, 2, 1, 2, 1, 1, 2].forEach((h, i) => {
    for (let k = 0; k < h; k++) {
      const kind = [p.chalk, p.pop, p.ink][(i + k * 2) % 3];
      block(kind, -0.95 + (i % 3) * 0.95, -1.08 + Math.floor(i / 3) * 0.72, 0.82, 0.54, 0.24, TOP + k * 0.25);
    }
  });
}

const LAYERS = [
  { build: frontend, slab: PINK, pop: GOLD },
  { build: backend, slab: VIOLET, pop: PINK },
  { build: data, slab: MINT, pop: VIOLET },
  { build: devops, slab: GOLD, pop: MINT },
];

export default function StackScene({ theme }: { theme: "light" | "dark" }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const applyTheme = useRef<(t: "light" | "dark") => void>(() => {});
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
    applyTheme.current(theme);
  }, [theme]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the page works without the scene.
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    host.appendChild(renderer.domElement);
    renderer.toneMapping = THREE.NeutralToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.z = 14;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const sky = new THREE.HemisphereLight(0xffffff, 0xb9a4ff, 1.9);
    const key = new THREE.DirectionalLight(0xfff4e6, 2.3);
    key.position.set(-4, 9, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    key.shadow.normalBias = 0.04;
    Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 24 });
    scene.add(sky, key, key.target);

    const stack = new THREE.Group();
    scene.add(stack);

    // --- layers: one merged mesh per colour keeps this at 16 draw calls
    const slabGeo = new THREE.ExtrudeGeometry(roundedRect(SIZE, 0.5), {
      depth: 0.12, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 16,
    });
    slabGeo.rotateX(-Math.PI / 2).translate(0, -0.06, 0);

    const layers = LAYERS.map(({ build, slab: slabColor, pop }) => {
      const base: Record<Part, number> = { slab: slabColor, chalk: CHALK, ink: INK, pop };
      const parts: Parts = { slab: [slabGeo], chalk: [], ink: [], pop: [] };
      build(parts);
      const group = new THREE.Group();
      const meshes = (Object.keys(parts) as Part[]).map((name) => {
        const geo = name === "slab" ? slabGeo : mergeGeometries(parts[name]);
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: base[name], roughness: 0.72 }));
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        return { mesh, color: new THREE.Color(base[name]) };
      });
      stack.add(group);
      return { group, slab: meshes[0].mesh, meshes, pull: 0, fade: 0 };
    });
    const slabs = layers.map((l) => l.slab);

    // --- requests travelling up and down through the stack
    const PULSES = reduced ? 0 : 20;
    const pulseMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 14, 10), pulseMat, Math.max(PULSES, 1));
    pulses.count = PULSES;
    pulses.frustumCulled = false;
    const seeds = Array.from({ length: PULSES }, (_, i) => {
      const a = (i / PULSES) * Math.PI * 2;
      const r = 1.55 + (i % 3) * 0.16;
      return {
        x: THREE.MathUtils.clamp(Math.cos(a) * r * 1.4, -1.95, 1.95),
        z: THREE.MathUtils.clamp(Math.sin(a) * r * 1.4, -1.95, 1.95),
        speed: (0.12 + (i % 5) * 0.035) * (i % 2 ? 1 : -1),
        phase: (i * 0.618) % 1,
      };
    });
    stack.add(pulses);

    [PINK, VIOLET, MINT, GOLD].forEach((_, i, all) => {
      for (let n = i; n < PULSES; n += 4) pulses.setColorAt(n, new THREE.Color(all[i]));
    });

    // Unselected layers fade toward the page colour.
    const mist = new THREE.Color();
    applyTheme.current = (t) => {
      mist.set(t === "dark" ? 0x2c2057 : 0xefe8ff);
      sky.intensity = t === "dark" ? 1.35 : 1.9;
      key.intensity = t === "dark" ? 1.9 : 2.3;
    };
    applyTheme.current(themeRef.current);

    // --- page state
    let halfW = 1, halfH = 1, mobile = false, dirty = true;
    let poseName = "hero", layerFromPage = -1;

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      mobile = w < 1024;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 14;
      halfW = halfH * camera.aspect;
      dirty = true;
    };
    const readPage = () => {
      const mid = window.innerHeight * 0.55;
      const holdsMiddle = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.top <= mid && r.bottom > mid;
      };
      const section = Array.from(document.querySelectorAll<HTMLElement>("[data-pose]")).find(holdsMiddle);
      if (section?.dataset.pose) poseName = section.dataset.pose;
      const block = Array.from(document.querySelectorAll<HTMLElement>("[data-layer]")).find(holdsMiddle);
      layerFromPage = block ? Number(block.dataset.layer) : -1;
    };
    const markDirty = () => { dirty = true; };

    const pointer = new THREE.Vector2(0, 0);
    let pointerSeen = false;
    const onPointer = (e: PointerEvent) => {
      pointerSeen = true;
      pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    window.addEventListener("scroll", markDirty, { passive: true });
    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

    // --- loop
    const raycaster = new THREE.Raycaster();
    const dummy = new THREE.Object3D();
    readPage();
    const cur: Pose = { ...(mobile ? MOBILE : DESKTOP)[poseName] };
    let px = 0, py = 0, spin = 0, last = performance.now(), elapsed = 0, frame = 0, raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.2);
      last = now;
      elapsed += dt;
      if (dirty || frame++ % 30 === 0) { readPage(); dirty = false; }

      const target = (mobile ? MOBILE : DESKTOP)[poseName];
      const k = 1 - Math.exp(-(reduced ? 12 : 3.6) * dt);
      (Object.keys(cur) as (keyof Pose)[]).forEach((p) => { cur[p] += (target[p] - cur[p]) * k; });

      host.style.opacity = cur.opacity.toFixed(3);
      if (cur.opacity < 0.01 && target.opacity === 0) return; // Nothing visible: skip the GPU work.

      px += (pointer.x - px) * k;
      py += (pointer.y - py) * k;
      if (!reduced) spin = Math.sin(elapsed * 0.35) * 0.16;

      stack.position.set(cur.x * halfW, cur.y * halfH + (reduced ? 0 : Math.sin(elapsed * 0.8) * 0.06), 0);
      stack.scale.setScalar(cur.scale);
      stack.rotation.set(cur.tilt - py * 0.14, cur.turn + spin + px * 0.32, 0);

      let active = layerFromPage;
      if (active < 0 && pointerSeen && (poseName === "hero" || poseName === "contact")) {
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(slabs, false)[0];
        if (hit) active = slabs.indexOf(hit.object as (typeof slabs)[number]);
      }

      layers.forEach((l, i) => {
        l.pull += ((active === i ? 1 : 0) - l.pull) * (1 - Math.exp(-7 * dt));
        // Load-in: the bottom slab lands first, then the rest on top of it.
        const t = reduced ? 1 : THREE.MathUtils.clamp((elapsed - 0.15 - (3 - i) * 0.2) / 1.1, 0, 1);
        const drop = Math.pow(1 - t, 4);
        l.group.position.set(l.pull * 0.55, (1.5 - i) * cur.gap + drop * 7, l.pull * 0.55);
        l.group.rotation.y = drop * 1.4;
        l.fade += ((active >= 0 && active !== i ? 0.62 : 0) - l.fade) * k;
        l.meshes.forEach(({ mesh, color }) => mesh.material.color.copy(color).lerp(mist, l.fade));
      });

      if (PULSES) {
        const span = cur.gap * 3 + 0.9;
        const appear = THREE.MathUtils.smoothstep(elapsed, 1.3, 2.2);
        seeds.forEach((s, i) => {
          const u = (((s.phase + elapsed * s.speed) % 1) + 1) % 1;
          dummy.position.set(s.x, (u - 0.5) * span, s.z);
          dummy.scale.setScalar(Math.sin(u * Math.PI) * appear);
          dummy.updateMatrix();
          pulses.setMatrixAt(i, dummy.matrix);
        });
        pulses.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", markDirty);
      window.removeEventListener("pointermove", onPointer);
      applyTheme.current = () => {};
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      pulses.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden className="pointer-events-none fixed inset-0 z-[5] [&>canvas]:block" />;
}
