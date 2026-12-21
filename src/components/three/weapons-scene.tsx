"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
// Named imports so the bundler can drop the parts of three.js this never touches.
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  EquirectangularReflectionMapping,
  Euler,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PMREMGenerator,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  SphereGeometry,
  Vector2,
  type Object3D,
  type PointLight,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * Two rattan sticks and a training blade, shaped and painted in code.
 *
 * These are illustrations of the tools, not models of the shop's products:
 * nothing is fetched, no file is loaded. If real product models arrive they
 * replace `makeStick` / `makeBlade` and the choreography below stays.
 */

/** Written by the section's pointer handlers, read here: the running total of sideways drag, in radians. */
export type WeaponsDrag = { total: number; active: boolean; lastX: number };

const HALF = Math.PI / 2;
const CAMERA_Z = 5;
const FOV = 35;
const STICK_LENGTH = 1.4;
const STICK_RADIUS = 0.033;

type Pose = { p: [number, number, number]; r: [number, number, number] };
type Poses = { a: Pose[]; b: Pose[]; k: Pose[] };

/** One pose per chapter for each object; scroll blends between neighbours. */
function poses(wide: boolean): Poses {
  return {
    a: [
      { p: [0, 0, 0.05], r: [0, 0, 0.62] },
      { p: [0.15, wide ? 0.05 : 0.14, 3.75], r: [0.1, 0, HALF] },
      { p: [-5.6, -2.2, 0], r: [0, 0, 1.2] },
      wide ? { p: [-0.34, 0, 0], r: [0, 0, 0] } : { p: [0, 0.22, 0], r: [0, 0, HALF] },
    ],
    b: [
      { p: [0, 0, -0.05], r: [0, 0, -0.62] },
      { p: [0.3, 2.9, -1], r: [0.4, 0, -1.3] },
      { p: [5.6, -2.2, 0], r: [0, 0, -1.2] },
      wide ? { p: [0, 0, 0], r: [0, 0, 0] } : { p: [0, 0.08, 0], r: [0, 0, -HALF] },
    ],
    k: [
      { p: [3.6, 1.6, -1], r: [0, 1.2, 0.3] },
      { p: [3.2, -2.2, -1], r: [0, 1.2, 0.8] },
      { p: [0, 0.02, 1.1], r: [0, 0, wide ? 0.5 : 1.12] },
      wide ? { p: [0.36, 0, 0], r: [0, 0.35, HALF] } : { p: [0, -0.12, 0], r: [0.3, 0, 0] },
    ],
  };
}

/** A painted studio (soft top box, gold side, red back) for the metal to reflect. */
function paintStudio(gl: WebGLRenderer): Texture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, "#34302a");
  sky.addColorStop(0.55, "#121110");
  sky.addColorStop(1, "#040404");
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 256);
  const blob = (x: number, y: number, rx: number, ry: number, colour: string) => {
    const gradient = g.createRadialGradient(x, y, 0, x, y, rx);
    gradient.addColorStop(0, colour);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    g.save();
    g.translate(0, y);
    g.scale(1, ry / rx);
    g.translate(0, -y);
    g.fillStyle = gradient;
    g.fillRect(0, -400, 512, 1200);
    g.restore();
  };
  blob(256, 40, 170, 46, "rgba(255,244,222,1)");
  blob(120, 120, 90, 60, "rgba(236,217,143,.9)");
  blob(430, 130, 80, 70, "rgba(228,18,9,.9)");
  blob(20, 60, 60, 30, "rgba(255,255,255,.7)");
  blob(330, 215, 120, 22, "rgba(193,172,77,.35)");
  // A soft fill behind the camera, so a blade lying flat to the lens still reads as steel.
  blob(384, 128, 120, 80, "rgba(255,240,214,.5)");
  g.fillStyle = "rgba(255,248,232,.85)";
  g.fillRect(186, 70, 10, 110);
  g.fillRect(380, 60, 7, 120);
  g.fillStyle = "rgba(255,248,232,.5)";
  g.fillRect(60, 80, 5, 100);

  const source = new CanvasTexture(c);
  source.mapping = EquirectangularReflectionMapping;
  source.colorSpace = SRGBColorSpace;
  const pmrem = new PMREMGenerator(gl);
  const env = pmrem.fromEquirectangular(source).texture;
  source.dispose();
  pmrem.dispose();
  return env;
}

/** Cane skin: long fibres, dark node rings, scorch marks. Seeded so the two sticks differ. */
function paintRattan(seed: number, anisotropy: number) {
  const W = 256;
  const H = 2048;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  let state = seed;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#c99e62");
  base.addColorStop(0.5, "#d3ab70");
  base.addColorStop(1, "#bf9156");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  for (let i = 0; i < 900; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const length = 60 + rand() * 380;
    g.strokeStyle =
      rand() < 0.5
        ? `rgba(92,58,24,${0.05 + rand() * 0.12})`
        : `rgba(255,232,180,${0.04 + rand() * 0.1})`;
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 5, y + length);
    g.stroke();
  }

  const nodes: number[] = [];
  for (let v = 0.07 + rand() * 0.05; v < 0.97; v += 0.13 + rand() * 0.06) nodes.push(v);
  for (const v of nodes) {
    const y = v * H;
    const ring = g.createLinearGradient(0, y - 34, 0, y + 34);
    ring.addColorStop(0, "rgba(60,30,10,0)");
    ring.addColorStop(0.42, "rgba(60,30,10,.55)");
    ring.addColorStop(0.5, "rgba(28,14,6,.9)");
    ring.addColorStop(0.58, "rgba(60,30,10,.55)");
    ring.addColorStop(1, "rgba(60,30,10,0)");
    g.fillStyle = ring;
    g.fillRect(0, y - 34, W, 68);
    for (let k = 0; k < 5; k++) {
      g.fillStyle = `rgba(30,14,6,${0.25 + rand() * 0.3})`;
      g.beginPath();
      g.ellipse(rand() * W, y + (rand() - 0.5) * 60, 8 + rand() * 14, 22 + rand() * 30, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(70,36,12,${0.05 + rand() * 0.1})`;
    g.beginPath();
    g.ellipse(rand() * W, rand() * H, 10 + rand() * 30, 30 + rand() * 120, 0, 0, Math.PI * 2);
    g.fill();
  }

  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = anisotropy;
  return { texture, nodes };
}

/** A lathe with swollen nodes and rounded ends, wearing the cane skin. */
function makeStick(seed: number, env: Texture, anisotropy: number) {
  const { texture, nodes } = paintRattan(seed, anisotropy);
  const SEGMENTS = 160;
  const profile: Vector2[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const v = i / SEGMENTS;
    let radius = STICK_RADIUS * (1 + 0.025 * Math.sin(v * 9 + seed));
    for (const n of nodes) {
      const swell = (v - n) / 0.012;
      const groove = (v - n) / 0.004;
      radius += 0.0042 * Math.exp(-swell * swell) - 0.0016 * Math.exp(-groove * groove);
    }
    const fromEnd = (Math.min(v, 1 - v) * STICK_LENGTH) / 0.03;
    if (fromEnd < 1) radius *= Math.sqrt(1 - (1 - fromEnd) ** 2) * 0.96 + 0.04 * fromEnd;
    profile.push(new Vector2(Math.max(radius, 0.0005), (v - 0.5) * STICK_LENGTH));
  }
  const mesh = new Mesh(
    new LatheGeometry(profile, 28),
    new MeshStandardMaterial({
      map: texture,
      bumpMap: texture,
      bumpScale: 1.4,
      roughness: 0.5,
      metalness: 0,
      envMap: env,
      envMapIntensity: 0.55,
    }),
  );
  const pivot = new Group();
  pivot.add(mesh);
  return { pivot, roll: mesh as Object3D };
}

/** An extruded alloy profile with a brass guard and a red corded grip. */
function makeBlade(env: Texture) {
  const body = new Group();

  const outline = new Shape();
  outline.moveTo(0, -0.036);
  outline.quadraticCurveTo(0.42, -0.082, 0.8, -0.03);
  outline.quadraticCurveTo(0.86, -0.016, 0.885, 0.022);
  outline.lineTo(0.66, 0.05);
  outline.quadraticCurveTo(0.3, 0.046, 0, 0.036);
  outline.lineTo(0, -0.036);
  const bladeGeometry = new ExtrudeGeometry(outline, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 40,
  });
  bladeGeometry.translate(0, 0, -0.004);
  body.add(
    new Mesh(
      bladeGeometry,
      // Not fully metallic: a pure mirror goes black whenever it faces a dark part of the studio.
      new MeshStandardMaterial({ color: 0xd4d7db, metalness: 0.72, roughness: 0.24, envMap: env, envMapIntensity: 2.1 }),
    ),
  );

  const fuller = new Mesh(
    new BoxGeometry(0.5, 0.008, 0.02),
    new MeshStandardMaterial({ color: 0x8d9197, metalness: 1, roughness: 0.4, envMap: env }),
  );
  fuller.position.set(0.3, 0.018, 0);
  body.add(fuller);

  const brass = new MeshStandardMaterial({ color: 0xc1ac4d, metalness: 1, roughness: 0.28, envMap: env, envMapIntensity: 1.3 });
  const guard = new Mesh(new BoxGeometry(0.03, 0.15, 0.036), brass);
  guard.position.x = -0.012;
  body.add(guard);

  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7d0c06";
  g.fillRect(0, 0, 128, 512);
  for (let i = -8; i < 40; i++) {
    g.strokeStyle = i % 2 ? "#c2160d" : "#4a0603";
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-10, i * 22);
    g.lineTo(138, i * 22 + 70);
    g.stroke();
    g.strokeStyle = "rgba(0,0,0,.35)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-10, i * 22 + 7);
    g.lineTo(138, i * 22 + 77);
    g.stroke();
  }
  const cord = new CanvasTexture(c);
  cord.colorSpace = SRGBColorSpace;
  cord.wrapS = cord.wrapT = RepeatWrapping;
  const grip = new Mesh(
    new CylinderGeometry(0.024, 0.027, 0.3, 24),
    new MeshStandardMaterial({ map: cord, bumpMap: cord, bumpScale: 1.2, roughness: 0.75, envMap: env, envMapIntensity: 0.4 }),
  );
  grip.rotation.z = HALF;
  grip.scale.z = 0.72;
  grip.position.x = -0.176;
  body.add(grip);

  const pommel = new Mesh(new SphereGeometry(0.034, 24, 16), brass);
  pommel.scale.set(0.7, 1, 0.72);
  pommel.position.x = -0.34;
  body.add(pommel);

  // Balance it on its middle so it turns about its own centre.
  for (const part of body.children) part.position.x -= 0.27;
  const pivot = new Group();
  pivot.add(body);
  return { pivot, roll: body as Object3D };
}

function disposeAll(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const standard = material as MeshStandardMaterial;
      standard.map?.dispose();
      standard.dispose();
    }
  });
}

type Built = {
  rig: Group;
  stickA: ReturnType<typeof makeStick>;
  stickB: ReturnType<typeof makeStick>;
  blade: ReturnType<typeof makeBlade>;
};

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function Rig({
  track,
  stickyTop,
  drag,
  onReady,
}: {
  /** The tall section whose scroll position drives the chapters. */
  track: RefObject<HTMLElement | null>;
  /** Where the stage pins below the top of the window, in pixels (the site header). */
  stickyTop: number;
  drag: RefObject<WeaponsDrag>;
  onReady: () => void;
}) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const built = useRef<Built | null>(null);
  const rim = useRef<PointLight>(null);
  const smooth = useRef(0);
  const spin = useRef({ angle: 0, velocity: 0, seen: 0 });
  const cache = useRef<{ wide: boolean; poses: Poses } | null>(null);
  const scratch = useRef({ euler: new Euler(), from: new Quaternion(), to: new Quaternion() });

  useEffect(() => {
    const env = paintStudio(gl);
    const anisotropy = gl.capabilities.getMaxAnisotropy();
    const rig = new Group();
    const stickA = makeStick(7, env, anisotropy);
    const stickB = makeStick(4242, env, anisotropy);
    const blade = makeBlade(env);
    rig.add(stickA.pivot, stickB.pivot, blade.pivot);
    scene.add(rig);
    built.current = { rig, stickA, stickB, blade };
    onReady();
    return () => {
      built.current = null;
      scene.remove(rig);
      disposeAll(rig);
      env.dispose();
    };
    // Built once per renderer; `onReady` is only called to report it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene]);

  useFrame((state, delta) => {
    const parts = built.current;
    if (!parts) return;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;

    // How far the section has scrolled, as a chapter number from 0 to 3.
    let chapter = 0;
    const el = track.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, rect.height - (window.innerHeight - stickyTop));
      chapter = clamp01((stickyTop - rect.top) / travel) * 3;
    }
    smooth.current += (chapter - smooth.current) * Math.min(1, dt * 6);
    const s = smooth.current;
    const index = Math.min(2, Math.floor(s));
    const t = ease(clamp01((s - index - 0.12) / 0.76));

    const viewHeight = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
    const viewWidth = viewHeight * (state.size.width / state.size.height);
    const wide = state.size.width >= 1024;
    if (!cache.current || cache.current.wide !== wide) cache.current = { wide, poses: poses(wide) };
    const set = cache.current.poses;
    const { euler, from, to } = scratch.current;

    const place = (object: Object3D, list: Pose[]) => {
      const a = list[index];
      const b = list[index + 1];
      object.position.set(
        a.p[0] + (b.p[0] - a.p[0]) * t,
        a.p[1] + (b.p[1] - a.p[1]) * t,
        a.p[2] + (b.p[2] - a.p[2]) * t,
      );
      from.setFromEuler(euler.set(a.r[0], a.r[1], a.r[2]));
      to.setFromEuler(euler.set(b.r[0], b.r[1], b.r[2]));
      object.quaternion.copy(from).slerp(to, t);
    };
    place(parts.stickA.pivot, set.a);
    place(parts.stickB.pivot, set.b);
    place(parts.blade.pivot, set.k);

    // Chapter 1 slides the stick past the lens while it rolls; chapter 2 swings the blade through the light.
    const nearGrain = Math.max(0, 1 - Math.abs(s - 1));
    const nearBlade = Math.max(0, 1 - Math.abs(s - 2));
    parts.stickA.pivot.position.x += nearGrain * (1 - s) * 0.55;
    parts.stickA.roll.rotation.y = time * 0.25 + s * 2.2;
    parts.stickB.roll.rotation.y = -time * 0.2 + s * 1.4;
    parts.blade.roll.rotation.x =
      nearBlade * ((s - 2) * 2.4 + Math.sin(time * 0.7) * 0.35) +
      (1 - nearBlade) * (s > 2 ? -0.5 + Math.sin(time * 0.6) * 0.3 : 0.25);

    // While a finger is down the set follows it; let go and it coasts, then eases back to face front.
    const turn = spin.current;
    const moved = drag.current.total - turn.seen;
    turn.seen = drag.current.total;
    if (drag.current.active) {
      turn.velocity = moved;
      turn.angle += moved;
    } else {
      turn.angle += turn.velocity;
      turn.velocity *= 0.94;
      turn.angle += (0 - turn.angle) * dt * 0.35;
    }

    const fit = Math.min(1.15, viewWidth / 1.55, viewHeight / 2.3);
    const rack = wide ? 0 : Math.max(0, s - 2);
    const { rig } = parts;
    rig.position.set(wide ? viewWidth * 0.2 : 0, wide ? 0 : viewHeight * 0.13, 0).multiplyScalar(1 - nearGrain);
    rig.position.y += Math.sin(time * 0.8) * 0.035;
    rig.scale.setScalar(fit);
    rig.rotation.y = turn.angle + Math.sin(time * 0.4) * 0.28 * (1 - nearGrain) * (1 - rack * 0.6);
    // No tilt during the close pass: this near the lens a small angle moves the stick a long way.
    rig.rotation.x = Math.sin(time * 0.31) * 0.06 * (1 - nearGrain);
    if (rim.current) rim.current.position.x = -2.2 + Math.sin(time * 0.5) * 0.8;
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[2.5, 3, 4]} intensity={2.6} color="#ffe6c0" />
      <pointLight ref={rim} position={[-2.2, 0.6, -2.2]} intensity={70} color="#e41209" />
      <pointLight position={[2.4, -1.5, 1.5]} intensity={10} color="#ecd98f" />
    </>
  );
}

export function WeaponsScene({
  track,
  stickyTop,
  drag,
  running,
  onReady,
}: {
  track: RefObject<HTMLElement | null>;
  stickyTop: number;
  drag: RefObject<WeaponsDrag>;
  /** False while the section is off screen, so the phone is not drawing frames nobody sees. */
  running: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={running ? "always" : "never"}
    >
      <Rig track={track} stickyTop={stickyTop} drag={drag} onReady={onReady} />
    </Canvas>
  );
}
