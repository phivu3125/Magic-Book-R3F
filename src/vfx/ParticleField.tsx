import { Sparkles } from "@react-three/drei";
import { useQualityTier } from "@/hooks/useQualityTier";

interface ParticleFieldProps {
  opacity?: number;
  visible?: boolean;
}

export function ParticleField({ opacity, visible = true }: ParticleFieldProps) {
  const qualityConfig = useQualityTier();

  if (!visible) {
    return null;
  }

  const baseOpacity = opacity ?? 1;
  const secondaryCount = Math.floor(qualityConfig.particleCount * 0.2);

  return (
    <group position={[0, 0.28, 0]} renderOrder={4}>
      <Sparkles
        count={qualityConfig.particleCount}
        scale={[0.2, 0.45, 0.2]}
        size={2.5}
        speed={0.3}
        color="#aaddff"
        noise={[0.5, 1, 0.5]}
        opacity={baseOpacity}
      />

      <Sparkles
        count={secondaryCount}
        scale={[0.3, 0.5, 0.3]}
        size={4}
        speed={0.15}
        color="#ccddff"
        noise={[0.5, 1, 0.5]}
        opacity={baseOpacity * 0.5}
      />
    </group>
  );
}
