import { useRef, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Book, type BookHandle } from "@/models/Book";
import { Lights } from "./lights";
import { useBookSequence } from "./controllers/useBookSequence";
import type { SequenceDebugData } from "./controllers/useBookSequence";
import { HologramRig } from "@/vfx/HologramRig";
import { PostFX } from "@/vfx/PostFX";
import type { ActionDebugData } from "@/debug/DebugOverlay";

export interface SceneDebugRef {
  getDebugData: () => SequenceDebugData;
  getActionData: () => ActionDebugData | null;
  triggerBook: () => void;
}

interface BookSceneProps {
  debugRef?: React.RefObject<SceneDebugRef | null>;
  onPhaseChange?: (phase: string) => void;
}

export function BookScene({ debugRef, onPhaseChange }: BookSceneProps) {
  const bookRef = useRef<BookHandle>(null);
  const sequence = useBookSequence({ openDuration: 1, closeDuration: 1.0, closeDelay: 0.2, layerDelay: 0.1 });
  const sequenceRef = useRef(sequence);
  sequenceRef.current = sequence;
  const closingStartedRef = useRef(false);
  const initializedRef = useRef(false);

  // Expose debug data + trigger via ref for the HTML overlay
  if (debugRef) {
    (debugRef as React.MutableRefObject<SceneDebugRef | null>).current = {
      getDebugData: sequence.getDebugData,
      getActionData: () => {
        const action = bookRef.current?.actions["Take 001"];
        if (!action) return null;
        return {
          time: action.time,
          duration: action.getClip().duration,
          timeScale: action.timeScale,
          paused: action.paused,
          isRunning: action.isRunning(),
          weight: action.getEffectiveWeight(),
        };
      },
      triggerBook: () => handleBookClick(),
    };
  }

  // Notify parent of phase changes
  useEffect(() => {
    onPhaseChange?.(sequence.phase);
  }, [sequence.phase, onPhaseChange]);

  const handleBookClick = useCallback(() => {
    const book = bookRef.current;
    if (!book) return;

    const currentPhase = sequenceRef.current.phase;
    const action = book.actions["Take 001"];
    if (!action) return;

    if (currentPhase === "idle") {
      // OPEN: play forward 0→4s (open portion), VFX starts via sequence
      action.paused = false;
      action.timeScale = 1;
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.reset();
      action.play();

      sequenceRef.current.toggle();
    } else if (currentPhase === "complete") {
      // CLOSE: fade VFX out, then resume animation 4→5s (close portion)
      closingStartedRef.current = false;
      sequenceRef.current.toggle();
    }
    // Ignore clicks during opening/closing transitions
  }, []);

  useFrame((_state, delta) => {
    // Initialize book to closed state on first frame
    if (!initializedRef.current && bookRef.current) {
      const action = bookRef.current.actions["Take 001"];
      if (action) {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
        action.time = 0.001;
        action.paused = true;
        initializedRef.current = true;
      }
    }

    sequence.update(delta);

    // Clamp animation at 4s (open position) during VFX phases AND during closing (until VFX done)
    if (bookRef.current) {
      const action = bookRef.current.actions["Take 001"];
      const phase = sequence.phase;
      const keepOpen = phase !== "idle" && (phase !== "closing" || !closingStartedRef.current);
      if (action && keepOpen) {
        if (action.time >= 4.0) {
          action.time = 4.0;
          action.paused = true;
        }
      }
    }

    // During closing: after ALL VFX layers have faded out, resume animation from 4s→5s
    if (sequence.phase === "closing" && !closingStartedRef.current) {
      const book = bookRef.current;
      const action = book?.actions["Take 001"];
      if (action) {
        const beamOpacity = sequence.getLayerOpacity("beam");
        if (beamOpacity <= 0.01) {
          closingStartedRef.current = true;
          action.paused = false;
          action.timeScale = 1;
          action.time = 4.0;
          action.play();
        }
      }
    }
  });

  return (
    <>
      <Lights />

      <Book
        ref={bookRef}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        scale={1.5}
      />

      <HologramRig sequence={sequence} position={[-0.35, 0.1, 0]} panelImage="/images/panel-image.webp"/>

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={0.5}
        maxDistance={4}
        minPolarAngle={Math.PI * 0.15}
        maxPolarAngle={Math.PI * 0.55}
        target={[-0.3, 0.04, -0.5]}
      />

      <PostFX />
    </>
  );
}
