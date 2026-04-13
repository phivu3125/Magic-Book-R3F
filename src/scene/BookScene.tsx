import { Suspense, useRef, useEffect, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Book, type BookHandle } from "@/models/Book";
import { Lights } from "./lights";
import { useBookSequence } from "./controllers/useBookSequence";
import { HologramRig } from "@/vfx/HologramRig";
import { PostFX } from "@/vfx/PostFX";

export function BookScene() {
  const bookRef = useRef<BookHandle>(null);
  const sequence = useBookSequence({ openDuration: 4.0, layerDelay: 0.6 });
  const hasStarted = useRef(false);

  // Start the open animation when the book loads
  const handleBookReady = useCallback(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const book = bookRef.current;
    if (!book) return;

    const action = book.actions["Take 001"];
    if (action) {
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
    }

    sequence.start();
  }, [sequence]);

  useEffect(() => {
    // Wait a tick for the model to load then start
    const timer = setTimeout(handleBookReady, 100);
    return () => clearTimeout(timer);
  }, [handleBookReady]);

  useFrame((_state, delta) => {
    sequence.update(delta);
  });

  return (
    <>
      <Lights />

      <Suspense fallback={null}>
        <Book ref={bookRef} position={[0, 0, 0]} rotation={[0, 0, 0]} scale={1.5} />
      </Suspense>

      <HologramRig sequence={sequence} />

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={0.5}
        maxDistance={4}
        minPolarAngle={Math.PI * 0.15}
        maxPolarAngle={Math.PI * 0.55}
        target={[0, 0.04, 0]}
      />

      <PostFX />
    </>
  );
}
