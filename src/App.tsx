import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BookScene } from "@/scene/BookScene";

export function App() {
  return (
    <Canvas
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      dpr={[1, 2]}
      camera={{ position: [0.6, 0.4, 0.8], fov: 45 }}
      shadows
      performance={{ min: 0.5 }}
    >
      <BookScene />
    </Canvas>
  );
}
