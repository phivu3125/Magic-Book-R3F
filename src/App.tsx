import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BookScene } from "@/scene/BookScene";
import { useQualityTier } from "@/hooks/useQualityTier";

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.2, 0.02, 0.3]} />
      <meshStandardMaterial color="#443322" />
    </mesh>
  );
}

export function App() {
  const quality = useQualityTier();

  return (
    <Canvas
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      dpr={quality.dpr}
      camera={{ position: [0.6, 0.4, 0.8], fov: 45 }}
      shadows
      performance={{ min: 0.5 }}
    >
      <Suspense fallback={<LoadingFallback />}>
        <BookScene />
      </Suspense>
    </Canvas>
  );
}
