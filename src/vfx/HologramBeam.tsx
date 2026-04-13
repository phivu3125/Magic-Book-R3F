import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type BeamMaterial } from "@/vfx/materials/BeamMaterial";
import "@/vfx/materials/BeamMaterial";

interface HologramBeamProps {
  opacity?: number;
  visible?: boolean;
}

export function HologramBeam({ opacity = 1, visible = true }: HologramBeamProps) {
  const materialRef = useRef<BeamMaterial>(null);

  useFrame((_state, delta) => {
    if (!materialRef.current) return;
    materialRef.current.uTime += delta;
  });

  return (
    <mesh visible={visible} position={[0, 0.25, 0]} renderOrder={1}>
      <coneGeometry args={[0.12, 0.5, 24, 1, true]} />
      <beamMaterial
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
