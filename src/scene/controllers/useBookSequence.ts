import { useRef, useCallback, useState } from "react";
import { easedProgress, easings } from "@/hooks/useAnimationSequence";

export type SequencePhase =
  | "idle"
  | "opening"
  | "open"
  | "beam"
  | "panel"
  | "glyphs"
  | "particles"
  | "complete";

interface UseBookSequenceOptions {
  /** Duration of the book open animation in seconds */
  openDuration?: number;
  /** Delay between each VFX layer in seconds */
  layerDelay?: number;
}

interface UseBookSequenceReturn {
  phase: SequencePhase;
  /** Progress of current phase 0→1 */
  progress: number;
  /** Start the entire sequence */
  start: () => void;
  /** Update called every frame with delta */
  update: (delta: number) => void;
  /** Whether a specific layer should be visible */
  isLayerVisible: (layer: "beam" | "panel" | "glyphs" | "particles") => boolean;
  /** Get opacity for a layer (smooth fade-in) */
  getLayerOpacity: (layer: "beam" | "panel" | "glyphs" | "particles") => number;
}

const PHASE_ORDER: SequencePhase[] = [
  "idle",
  "opening",
  "open",
  "beam",
  "panel",
  "glyphs",
  "particles",
  "complete",
];

const LAYER_PHASE_MAP = {
  beam: "beam",
  panel: "panel",
  glyphs: "glyphs",
  particles: "particles",
} as const;

const FADE_DURATION = 0.8;

export function useBookSequence(options: UseBookSequenceOptions = {}): UseBookSequenceReturn {
  const { openDuration = 4.0, layerDelay = 0.6 } = options;

  const [phase, setPhase] = useState<SequencePhase>("idle");
  const phaseRef = useRef<SequencePhase>("idle");
  const timerRef = useRef(0);
  const layerTimers = useRef<Record<string, number>>({
    beam: 0,
    panel: 0,
    glyphs: 0,
    particles: 0,
  });

  const advancePhase = useCallback(() => {
    const currentIndex = PHASE_ORDER.indexOf(phaseRef.current);
    if (currentIndex < PHASE_ORDER.length - 1) {
      const next = PHASE_ORDER[currentIndex + 1]!;
      phaseRef.current = next;
      timerRef.current = 0;
      setPhase(next);
    }
  }, []);

  const start = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    phaseRef.current = "opening";
    timerRef.current = 0;
    setPhase("opening");
  }, []);

  const update = useCallback(
    (delta: number) => {
      const current = phaseRef.current;
      if (current === "idle" || current === "complete") return;

      timerRef.current += delta;

      if (current === "opening") {
        if (timerRef.current >= openDuration) {
          advancePhase(); // → 'open'
          // Immediately advance to beam
          setTimeout(() => {
            if (phaseRef.current === "open") advancePhase();
          }, 0);
        }
        return;
      }

      // For VFX phases, accumulate layer timer and advance after delay
      if (["beam", "panel", "glyphs", "particles"].includes(current)) {
        const layerKey = current as keyof typeof LAYER_PHASE_MAP;
        layerTimers.current[layerKey] = (layerTimers.current[layerKey] ?? 0) + delta;

        if (timerRef.current >= layerDelay) {
          advancePhase();
        }
      }
    },
    [openDuration, layerDelay, advancePhase],
  );

  const isLayerVisible = useCallback((layer: "beam" | "panel" | "glyphs" | "particles") => {
    const layerPhase = LAYER_PHASE_MAP[layer];
    const layerIndex = PHASE_ORDER.indexOf(layerPhase);
    const currentIndex = PHASE_ORDER.indexOf(phaseRef.current);
    return currentIndex >= layerIndex;
  }, []);

  const getLayerOpacity = useCallback(
    (layer: "beam" | "panel" | "glyphs" | "particles") => {
      if (!isLayerVisible(layer)) return 0;
      const elapsed = layerTimers.current[layer] ?? 0;
      // Use easeOutQuad for smooth fade-in instead of linear
      return easedProgress(elapsed, FADE_DURATION, easings.easeOutQuad);
    },
    [isLayerVisible],
  );

  return {
    phase,
    progress: timerRef.current,
    start,
    update,
    isLayerVisible,
    getLayerOpacity,
  };
}
