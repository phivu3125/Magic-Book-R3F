import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { VFXParticles, vfxStore, AppearanceMode, RenderMode } from "wawa-vfx";
import * as THREE from "three";
import { useControls } from "leva";

interface HologramBeamProps {
  getOpacity?: () => number;
  visible?: boolean;
  position?: [number, number, number];
}

/** Default per-stream palette (used as leva defaults) */
const DEFAULT_COLORS = [
  { start: "#88ccff", end: "#2266cc" },
  { start: "#fbfaf4", end: "#d5b69f" },
  { start: "#88ccff", end: "#d5b69f" },
  { start: "#ccddff", end: "#5577cc" },
];

/** State for a single comet stream */
interface StreamState {
  angle: number;
  y: number;
  phaseOffset: number;
  helixRadius: number;
  climbSpeed: number;
  angularSpeed: number;
  /** true once this stream has reached maxHeight */
  done: boolean;
}

function createStreams(count: number): StreamState[] {
  return Array.from({ length: count }, (_, i) => ({
    angle: (i / count) * Math.PI * 2,
    y: 0,
    phaseOffset: (i / count) * Math.PI * 2,
    helixRadius: 0.04 + Math.random() * 0.03,
    climbSpeed: 0.12 + Math.random() * 0.08,
    angularSpeed: 1.5 + Math.random() * 1.0,
    done: false,
  }));
}

export function HologramBeam({
  getOpacity: _getOpacity,
  visible = true,
  position = [0, 0.15, 0],
}: HologramBeamProps) {
  const ctrl = useControls("Beam Streams", {
    streamCount: { value: 3, min: 1, max: 8, step: 1 },
    emitPerStream: { value: 4, min: 1, max: 15, step: 1 },
    headScale: { value: 0.035, min: 0.01, max: 0.15, step: 0.005 },
    trailScale: { value: 0.02, min: 0.005, max: 0.1, step: 0.005 },
    trailSpread: { value: 0.01, min: 0, max: 0.1, step: 0.005 },
    trailLifetime: { value: 0.8, min: 0.1, max: 3, step: 0.1 },
    trailLifetimeJitter: { value: 0.3, min: 0, max: 2, step: 0.1 },
    radiusBase: { value: 0.02, min: 0, max: 0.1, step: 0.005 },
    radiusTop: { value: 0.5, min: 0.02, max: 0.5, step: 0.01 },
    climbSpeed: { value: 0.4, min: 0.01, max: 0.5, step: 0.01 },
    angularSpeed: { value: 2.0, min: 0.5, max: 6, step: 0.1 },
    maxHeight: { value: 0.7, min: 0.1, max: 2, step: 0.05 },
    trailSpeed: { value: 0.08, min: 0.01, max: 2, step: 0.01 },
    trailDrift: { value: 0.03, min: 0, max: 0.5, step: 0.01 },
  });

  const pool = useControls("Particle Pool", {
    nbParticles: { value: 2000, min: 500, max: 8000, step: 100 },
    intensity: { value: 1.5, min: 0.1, max: 5, step: 0.1 },
  });

  const colors = useControls("Stream Colors", {
    "stream1Start": { value: DEFAULT_COLORS[0]!.start },
    "stream1End": { value: DEFAULT_COLORS[0]!.end },
    "stream2Start": { value: DEFAULT_COLORS[1]!.start },
    "stream2End": { value: DEFAULT_COLORS[1]!.end },
    "stream3Start": { value: DEFAULT_COLORS[2]!.start },
    "stream3End": { value: DEFAULT_COLORS[2]!.end },
    "stream4Start": { value: DEFAULT_COLORS[3]!.start },
    "stream4End": { value: DEFAULT_COLORS[3]!.end },
  });

  const streamColors = [
    { start: colors.stream1Start, end: colors.stream1End },
    { start: colors.stream2Start, end: colors.stream2End },
    { start: colors.stream3Start, end: colors.stream3End },
    { start: colors.stream4Start, end: colors.stream4End },
  ];

  const streamsRef = useRef<StreamState[]>(createStreams(ctrl.streamCount));

  // Recreate streams when count changes
  const prevCount = useRef(ctrl.streamCount);
  if (ctrl.streamCount !== prevCount.current) {
    streamsRef.current = createStreams(ctrl.streamCount);
    prevCount.current = ctrl.streamCount;
  }

  // One-shot: reset streams when visible flips true
  const prevVisible = useRef(false);

  useFrame(({ clock }, delta) => {
    // Detect visible rising edge → reset streams for fresh climb
    if (visible && !prevVisible.current) {
      streamsRef.current = createStreams(ctrl.streamCount);
    }
    prevVisible.current = visible;

    if (!visible) return;

    const { emit } = vfxStore.getState();
    const t = clock.getElapsedTime();
    const streams = streamsRef.current;

    // Check if all streams are done
    const allDone = streams.every((s) => s.done);
    if (allDone) return;

    const [px, py, pz] = position;

    for (let i = 0; i < streams.length; i++) {
      const stream = streams[i]!;
      if (stream.done) continue;

      const color = streamColors[i % streamColors.length]!;

      // Advance comet head along helix
      stream.angle += ctrl.angularSpeed * delta;
      stream.y += ctrl.climbSpeed * delta;

      // Stop this stream when it reaches maxHeight
      if (stream.y >= ctrl.maxHeight) {
        stream.done = true;
        continue;
      }

      // Cone shape: radius grows from radiusBase (bottom) to radiusTop (top)
      const heightFrac = stream.y / ctrl.maxHeight;
      const r =
        ctrl.radiusBase +
        (ctrl.radiusTop - ctrl.radiusBase) * heightFrac +
        stream.helixRadius * 0.3;
      const headX = r * Math.cos(stream.angle + stream.phaseOffset) + px;
      const headZ = r * Math.sin(stream.angle + stream.phaseOffset) + pz;
      const headY = stream.y + py;

      // Trail direction: opposite to head velocity
      const headVelX = -r * ctrl.angularSpeed * Math.sin(stream.angle + stream.phaseOffset);
      const headVelZ = r * ctrl.angularSpeed * Math.cos(stream.angle + stream.phaseOffset);
      const headVelY = ctrl.climbSpeed;
      const velLen =
        Math.sqrt(headVelX * headVelX + headVelY * headVelY + headVelZ * headVelZ) || 1;
      const trailDirX = -headVelX / velLen;
      const trailDirY = -headVelY / velLen;
      const trailDirZ = -headVelZ / velLen;

      // Emit trail particles
      emit("hologramBeam", ctrl.emitPerStream, () => {
        const jx = (Math.random() - 0.5) * ctrl.trailSpread;
        const jy = (Math.random() - 0.5) * ctrl.trailSpread;
        const jz = (Math.random() - 0.5) * ctrl.trailSpread;
        const s = ctrl.trailScale * (0.5 + Math.random() * 0.5);

        return {
          position: [headX + jx, headY + jy, headZ + jz] as [number, number, number],
          direction: [
            trailDirX + (Math.random() - 0.5) * ctrl.trailDrift,
            trailDirY + (Math.random() - 0.5) * ctrl.trailDrift,
            trailDirZ + (Math.random() - 0.5) * ctrl.trailDrift,
          ] as [number, number, number],
          scale: [s, s, s] as [number, number, number],
          rotation: [0, 0, 0] as [number, number, number],
          rotationSpeed: [0, 0, 0] as [number, number, number],
          lifetime: [t, ctrl.trailLifetime + Math.random() * ctrl.trailLifetimeJitter] as [
            number,
            number,
          ],
          colorStart: color.start,
          colorEnd: color.end,
          speed: [ctrl.trailSpeed * (0.5 + Math.random())] as [number],
        };
      });

      // Emit bright "head" particle
      emit("hologramBeam", 1, () => {
        const hs = ctrl.headScale;
        return {
          position: [headX, headY, headZ] as [number, number, number],
          direction: [0, 0, 0] as [number, number, number],
          scale: [hs, hs, hs] as [number, number, number],
          rotation: [0, 0, 0] as [number, number, number],
          rotationSpeed: [0, 0, 0] as [number, number, number],
          lifetime: [t, 0.08] as [number, number],
          colorStart: "#ffffff",
          colorEnd: color.start,
          speed: [0] as [number],
        };
      });
    }
  });

  return (
    <group visible={visible}>
      <VFXParticles
        name="hologramBeam"
        settings={{
          nbParticles: pool.nbParticles,
          renderMode: RenderMode.Billboard,
          intensity: pool.intensity,
          appearance: AppearanceMode.Circular,
          gravity: [0, -0.01, 0],
          fadeSize: [0, 0.1],
          fadeAlpha: [0, 0.85],
          blendingMode: THREE.AdditiveBlending,
          frustumCulled: false,
          depthTest: false,
          easeFunction: "easeOutCubic",
        }}
      />
    </group>
  );
}
