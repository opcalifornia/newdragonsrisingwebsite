"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
// Named imports so the bundler can drop the parts of three.js this never touches.
import {
  MathUtils,
  PMREMGenerator,
  SRGBColorSpace,
  TextureLoader,
  type Group,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** A neutral studio to reflect in the gold — generated in-process, nothing fetched. */
function StudioReflections() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Coin({ pointer }: { pointer: { x: number; y: number } }) {
  const group = useRef<Group>(null);
  const spin = useRef(0);
  const [face, bump] = useLoader(TextureLoader, ["/brand/coin-face.webp", "/brand/coin-bump.webp"]);

  useMemo(() => {
    face.colorSpace = SRGBColorSpace;
    face.anisotropy = 8;
  }, [face]);

  useFrame((state, delta) => {
    if (!group.current) return;
    // Struck, then settling: one and a half turns in, easing to rest.
    spin.current = Math.min(1, spin.current + delta * 0.55);
    const settle = 1 - Math.pow(1 - spin.current, 4);
    const entrance = (1 - settle) * Math.PI * 2;

    const sway = Math.sin(state.clock.elapsedTime * 0.45) * 0.32;
    group.current.rotation.y = MathUtils.lerp(
      group.current.rotation.y,
      entrance + sway + pointer.x * 0.55,
      0.08,
    );
    group.current.rotation.x = MathUtils.lerp(group.current.rotation.x, pointer.y * -0.32, 0.08);
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
  });

  return (
    <group ref={group}>
      {/* The cylinder's caps face ±Y; stand it up so a cap faces the camera. */}
      <mesh rotation={[Math.PI / 2, Math.PI / 2, 0]}>
        <cylinderGeometry args={[1.7, 1.7, 0.2, 128, 1]} />
        <meshStandardMaterial attach="material-0" color="#b39a3f" metalness={1} roughness={0.28} />
        <meshStandardMaterial
          attach="material-1"
          map={face}
          bumpMap={bump}
          bumpScale={2.2}
          metalness={0.55}
          roughness={0.38}
        />
        <meshStandardMaterial attach="material-2" color="#0a0a0a" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* A raised gold lip around the face. */}
      <mesh>
        <torusGeometry args={[1.7, 0.075, 24, 160]} />
        <meshStandardMaterial color="#c1ac4d" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function CoinScene({
  pointer,
  onReady,
}: {
  pointer: { x: number; y: number };
  onReady: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.2], fov: 34 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => onReady()}
    >
      <StudioReflections />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <pointLight position={[-3.5, -1.5, 2.5]} intensity={40} color="#ff4a3d" />
      <pointLight position={[3.5, 2.5, 2]} intensity={18} color="#ecd98f" />
      <Coin pointer={pointer} />
    </Canvas>
  );
}
