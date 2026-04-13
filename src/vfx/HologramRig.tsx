import { HologramBeam } from "@/vfx/HologramBeam";
import { HologramPanel } from "@/vfx/HologramPanel";
import { GlyphLayer } from "@/vfx/GlyphLayer";
import { ParticleField } from "@/vfx/ParticleField";
import { useBookSequence } from "@/scene/controllers/useBookSequence";

type UseBookSequenceReturn = ReturnType<typeof useBookSequence>;

interface HologramRigProps {
  sequence: UseBookSequenceReturn;
}

export function HologramRig({ sequence }: HologramRigProps) {
  return (
    <group position={[0, 0.06, 0]}>
      <HologramBeam
        visible={sequence.isLayerVisible("beam")}
        opacity={sequence.getLayerOpacity("beam")}
      />

      <HologramPanel
        visible={sequence.isLayerVisible("panel")}
        opacity={sequence.getLayerOpacity("panel")}
      />

      <GlyphLayer
        visible={sequence.isLayerVisible("glyphs")}
        opacity={sequence.getLayerOpacity("glyphs")}
      />

      <ParticleField
        visible={sequence.isLayerVisible("particles")}
        opacity={sequence.getLayerOpacity("particles")}
      />
    </group>
  );
}
