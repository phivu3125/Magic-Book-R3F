import { EffectComposer, Bloom, ChromaticAberration, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { useQualityTier } from "@/hooks/useQualityTier";

const CA_OFFSET = new THREE.Vector2(0.0008, 0.0005);

export function PostFX() {
  const quality = useQualityTier();

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.9}
        luminanceSmoothing={0.2}
        intensity={quality.bloomEnabled ? 0.8 : 0}
        resolutionY={quality.bloomResolution}
      />

      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={CA_OFFSET}
        radialModulation={false}
        modulationOffset={0}
      />

      <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.012} />
    </EffectComposer>
  );
}
