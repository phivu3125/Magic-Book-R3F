import { EffectComposer, Bloom, ChromaticAberration, Noise } from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";
import { useQualityTier } from "@/hooks/useQualityTier";

export function PostFX() {
  const quality = useQualityTier();

  return (
    <EffectComposer>
      <Bloom
        mipmapBlur
        luminanceThreshold={1}
        luminanceSmoothing={0.1}
        intensity={quality.bloomEnabled ? 1.5 : 0}
        kernelSize={KernelSize.LARGE}
        resolutionY={quality.bloomResolution}
      />

      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={[0.0015, 0.001] as unknown as [number, number]}
        radialModulation={false}
        modulationOffset={0}
      />

      <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.015} />
    </EffectComposer>
  );
}
