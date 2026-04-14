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
  | "complete"
  | "closing";

interface UseBookSequenceOptions {
  /** How long to wait before VFX starts (book open time) */
  openDuration?: number;
  /** Duration of the book close animation in seconds (4→5s) */
  closeDuration?: number;
  /** Delay after VFX fade-out before book starts closing */
  closeDelay?: number;
  /** Delay between each VFX layer in seconds */
  layerDelay?: number;
}

export interface SequenceDebugData {
  phase: SequencePhase;
  phaseTimer: number;
  closingTimer: number;
  layerTimers: Record<string, number>;
  layerVisible: Record<string, boolean>;
  layerOpacity: Record<string, number>;
  openDuration: number;
  layerDelay: number;
  fadeDuration: number;
  vfxFadeoutDuration: number;
}

interface UseBookSequenceReturn {
  phase: SequencePhase;
  /** Progress of current phase 0→1 */
  progress: number;
  /** Start the opening sequence (from idle only) */
  start: () => void;
  /** Toggle: idle→opening, complete→closing */
  toggle: () => void;
  /** Update called every frame with delta */
  update: (delta: number) => void;
  /** Whether a specific layer should be visible */
  isLayerVisible: (layer: "beam" | "panel" | "glyphs" | "particles") => boolean;
  /** Get opacity for a layer (smooth fade-in/out) */
  getLayerOpacity: (layer: "beam" | "panel" | "glyphs" | "particles") => number;
  /** Debug data snapshot (updated each frame) */
  getDebugData: () => SequenceDebugData;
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
const VFX_FADEOUT_DURATION = 0.6;

export function useBookSequence(options: UseBookSequenceOptions = {}): UseBookSequenceReturn {
  const { openDuration = 1.5, closeDuration = 1.0, closeDelay = 0.2, layerDelay = 0.6 } = options;

  const [phase, setPhase] = useState<SequencePhase>("idle");
  const phaseRef = useRef<SequencePhase>("idle");
  const timerRef = useRef(0);
  const closingTimerRef = useRef(0);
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

  const toggle = useCallback(() => {
    if (phaseRef.current === "idle") {
      // Start opening
      phaseRef.current = "opening";
      timerRef.current = 0;
      setPhase("opening");
    } else if (phaseRef.current === "complete") {
      // Start closing — VFX fade out, then book closes
      phaseRef.current = "closing";
      closingTimerRef.current = 0;
      setPhase("closing");
    }
    // Ignore clicks during opening/closing transitions
  }, []);

  const isLayerVisible = useCallback((layer: "beam" | "panel" | "glyphs" | "particles") => {
    // During closing, layers fade out in reverse order with stagger
    if (phaseRef.current === "closing") {
      const reverseOrder = ["particles", "glyphs", "panel", "beam"] as const;
      const idx = reverseOrder.indexOf(layer);
      const staggerStart = idx * layerDelay;
      return closingTimerRef.current < staggerStart + VFX_FADEOUT_DURATION;
    }
    const layerPhase = LAYER_PHASE_MAP[layer];
    const layerIndex = PHASE_ORDER.indexOf(layerPhase);
    const currentIndex = PHASE_ORDER.indexOf(phaseRef.current);
    return currentIndex >= layerIndex;
  }, [layerDelay]);

  const update = useCallback(
    (delta: number) => {
      const current = phaseRef.current;
      if (current === "idle") return;

      // Handle closing: VFX fades out (staggered) → closeDelay → book close animation plays
      if (current === "closing") {
        closingTimerRef.current += delta;
        // Total stagger: 3 layers * layerDelay + VFX_FADEOUT_DURATION for last layer
        const totalVfxFade = 3 * layerDelay + VFX_FADEOUT_DURATION;
        if (closingTimerRef.current >= totalVfxFade + closeDelay + closeDuration) {
          phaseRef.current = "idle";
          timerRef.current = 0;
          closingTimerRef.current = 0;
          layerTimers.current = { beam: 0, panel: 0, glyphs: 0, particles: 0 };
          setPhase("idle");
        }
        return;
      }

      if (current === "complete") return;

      timerRef.current += delta;

      // Accumulate timers for ALL visible layers (not just current phase)
      // This ensures fade-in continues to 1.0 after the phase has advanced
      const layers = ["beam", "panel", "glyphs", "particles"] as const;
      for (const layer of layers) {
        if (isLayerVisible(layer)) {
          layerTimers.current[layer] = (layerTimers.current[layer] ?? 0) + delta;
        }
      }

      if (current === "opening") {
        if (timerRef.current >= openDuration) {
          advancePhase(); // → 'open'
          // Synchronously advance to beam (skip 'open' hold phase)
          if (phaseRef.current === "open") advancePhase();
        }
        return;
      }

      // For VFX phases, advance after delay
      if (layers.includes(current as (typeof layers)[number])) {
        if (timerRef.current >= layerDelay) {
          advancePhase();
        }
      }
    },
    [openDuration, closeDuration, closeDelay, layerDelay, advancePhase, isLayerVisible],
  );

  const getLayerOpacity = useCallback(
    (layer: "beam" | "panel" | "glyphs" | "particles") => {
      // During closing, fade layers out in reverse order with stagger
      if (phaseRef.current === "closing") {
        const reverseOrder = ["particles", "glyphs", "panel", "beam"] as const;
        const idx = reverseOrder.indexOf(layer);
        const staggerStart = idx * layerDelay;
        const t = closingTimerRef.current - staggerStart;
        if (t <= 0) return 1; // Haven't started fading yet
        if (t >= VFX_FADEOUT_DURATION) return 0;
        return 1 - easedProgress(t, VFX_FADEOUT_DURATION, easings.easeInQuad);
      }

      if (!isLayerVisible(layer)) return 0;
      const elapsed = layerTimers.current[layer] ?? 0;
      // Use easeOutQuad for smooth fade-in
      return easedProgress(elapsed, FADE_DURATION, easings.easeOutQuad);
    },
    [isLayerVisible, layerDelay],
  );

  const getDebugData = useCallback((): SequenceDebugData => {
    const layers = ["beam", "panel", "glyphs", "particles"] as const;
    const layerVisible: Record<string, boolean> = {};
    const layerOpacity: Record<string, number> = {};
    for (const l of layers) {
      layerVisible[l] = isLayerVisible(l);
      layerOpacity[l] = getLayerOpacity(l);
    }
    return {
      phase: phaseRef.current,
      phaseTimer: timerRef.current,
      closingTimer: closingTimerRef.current,
      layerTimers: { ...layerTimers.current },
      layerVisible,
      layerOpacity,
      openDuration,
      layerDelay,
      fadeDuration: FADE_DURATION,
      vfxFadeoutDuration: VFX_FADEOUT_DURATION,
    };
  }, [isLayerVisible, getLayerOpacity, openDuration, layerDelay]);

  return {
    phase,
    progress: timerRef.current,
    start,
    toggle,
    update,
    isLayerVisible,
    getLayerOpacity,
    getDebugData,
  };
}
