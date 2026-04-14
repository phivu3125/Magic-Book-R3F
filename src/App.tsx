import { Suspense, useRef, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BookScene, type SceneDebugRef } from "@/scene/BookScene";
import { useQualityTier } from "@/hooks/useQualityTier";
import { Leva } from "leva";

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
  const debugRef = useRef<SceneDebugRef | null>(null);
  const [phase, setPhase] = useState("idle");

  const handlePhaseChange = useCallback((newPhase: string) => {
    setPhase(newPhase);
  }, []);

  const handleBookToggle = useCallback(() => {
    debugRef.current?.triggerBook();
  }, []);

  const isIdle = phase === "idle";
  const isComplete = phase === "complete";
  const canClick = isIdle || isComplete;

  return (
    <>
      <Canvas
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        dpr={quality.dpr}
        camera={{ position: [0.6, 0.4, 0.8], fov: 45 }}
        shadows={{ type: THREE.PCFShadowMap }}
        performance={{ min: 0.5 }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <BookScene debugRef={debugRef} onPhaseChange={handlePhaseChange} />
        </Suspense>
      </Canvas>

      <Leva hidden />
      <button
        onClick={handleBookToggle}
        disabled={!canClick}
        style={{
          position: "fixed",
          bottom: 32,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "12px 32px",
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.05em",
          border: "1px solid rgba(136, 204, 255, 0.4)",
          borderRadius: 8,
          background: canClick
            ? "rgba(20, 30, 50, 0.85)"
            : "rgba(20, 30, 50, 0.4)",
          color: canClick ? "#88ccff" : "rgba(136, 204, 255, 0.3)",
          cursor: canClick ? "pointer" : "not-allowed",
          backdropFilter: "blur(8px)",
          transition: "all 0.2s ease",
          textTransform: "uppercase",
          zIndex: 100,
        }}
      >
        {isIdle ? "Open Book" : isComplete ? "Close Book" : "..."}
      </button>
    </>
  );
}
