import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { useQualityTier } from "@/hooks/useQualityTier";

interface ParticleFieldProps {
  getOpacity?: () => number;
  visible?: boolean;
}

export function ParticleField({ getOpacity, visible = true }: ParticleFieldProps) {
  const qualityConfig = useQualityTier();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const opacity = getOpacity ? getOpacity() : 1;
    // Sparkles: set group visibility based on opacity
    groupRef.current.visible = opacity > 0.01;
    // Scale group to simulate fade (Sparkles doesn't expose material uniforms reliably)
    groupRef.current.scale.setScalar(opacity > 0.01 ? 1 : 0);
    // Try all possible ways to set opacity on Sparkles internals
    groupRef.current.traverse((child) => {
      const obj = child as THREE.Points;
      if (obj.isPoints) {
        const mat = obj.material;
        if (mat instanceof THREE.ShaderMaterial && mat.uniforms) {
          // Try common uniform names
          if (mat.uniforms.opacity) mat.uniforms.opacity.value = opacity;
          if (mat.uniforms.uOpacity) mat.uniforms.uOpacity.value = opacity;
        }
        if ('opacity' in mat) {
          (mat as THREE.Material).opacity = opacity;
        }
      }
    });
  });

  if (!visible) {
    return null;
  }

  const secondaryCount = Math.floor(qualityConfig.particleCount * 0.3);

  return (
    <group ref={groupRef} position={[0, 0.28, 0]} renderOrder={4}>
      <Sparkles
        count={qualityConfig.particleCount}
        scale={[0.6, 0.1, 0.1]}
        size={1}
        speed={0.4}
        color="#88ccff"
        noise={[0.4, 0.8, 0.4]}
        opacity={0.7}
      />

      <Sparkles
        count={secondaryCount}
        scale={[0.25, 0.45, 0.25]}
        size={1.5}
        speed={0.2}
        color="#fcfcea"
        noise={[0.3, 0.6, 0.3]}
        opacity={0.35}
      />
    </group>
  );
}
