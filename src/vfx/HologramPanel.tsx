import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type HologramPanelMaterial } from "@/vfx/materials/HologramPanelMaterial";
import "@/vfx/materials/HologramPanelMaterial";

interface HologramPanelProps {
  opacity?: number;
  visible?: boolean;
}

export function HologramPanel({ opacity = 1, visible = true }: HologramPanelProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<HologramPanelMaterial>(null);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uTime += delta;
    }

    if (meshRef.current) {
      meshRef.current.position.y = 0.3 + Math.sin(state.clock.elapsedTime * 0.8) * 0.005;
    }
  });

  return (
    <mesh ref={meshRef} visible={visible} position={[0, 0.3, 0]} renderOrder={2}>
      <planeGeometry args={[0.22, 0.28, 1, 1]} />
      <hologramPanelMaterial
        ref={materialRef}
        uOpacity={opacity}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}
