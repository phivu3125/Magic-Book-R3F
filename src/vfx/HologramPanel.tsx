import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type HologramPanelMaterial } from "@/vfx/materials/HologramPanelMaterial";
import "@/vfx/materials/HologramPanelMaterial";

interface HologramPanelProps {
  getOpacity?: () => number;
  visible?: boolean;
  map?: THREE.Texture | null;
}

export function HologramPanel({ getOpacity, visible = true, map }: HologramPanelProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const hologramMatRef = useRef<HologramPanelMaterial>(null);
  const basicMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, delta) => {
    const opacity = getOpacity ? getOpacity() : 1;

    if (hologramMatRef.current) {
      hologramMatRef.current.uTime += delta;
      hologramMatRef.current.uOpacity = opacity;
    }

    if (basicMatRef.current) {
      basicMatRef.current.opacity = opacity;
    }

    if (meshRef.current) {
      meshRef.current.position.y = 0.3 + Math.sin(state.clock.elapsedTime * 0.8) * 0.005;
    }
  });

  return (
    <mesh ref={meshRef} visible={visible} position={[0, 0.3, 0]} renderOrder={2}>
      <planeGeometry args={[1, 0.6, 1, 1]} />
      {map ? (
        <meshBasicMaterial
          ref={basicMatRef}
          map={map}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      ) : (
        <hologramPanelMaterial
          ref={hologramMatRef}
          uOpacity={1}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      )}
    </mesh>
  );
}
