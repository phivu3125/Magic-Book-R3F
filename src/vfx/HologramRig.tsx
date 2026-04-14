import { HologramBeam } from "@/vfx/HologramBeam";
import { HologramPanel } from "@/vfx/HologramPanel";
import { GlyphLayer } from "@/vfx/GlyphLayer";
import { ParticleField } from "@/vfx/ParticleField";
import { useBookSequence } from "@/scene/controllers/useBookSequence";
import { useTexture } from "@react-three/drei";
import type * as THREE from "three";

type UseBookSequenceReturn = ReturnType<typeof useBookSequence>;

interface HologramRigProps {
  sequence: UseBookSequenceReturn;
  position?: [number, number, number];
  panelImage?: string;
}

/** Wrapper that loads texture via useTexture (must always be mounted to satisfy hooks rules) */
function HologramPanelTextured({
  visible,
  getOpacity,
  src,
}: {
  visible: boolean;
  getOpacity: () => number;
  src: string;
}) {
  const texture = useTexture(src) as THREE.Texture;
  return <HologramPanel visible={visible} getOpacity={getOpacity} map={texture} />;
}

export function HologramRig({ sequence, position = [0, 0.06, 0], panelImage }: HologramRigProps) {
  return (
    <group position={position}>
      <HologramBeam
        position={[-0.3, 0.15, 0]}
        visible={sequence.isLayerVisible("beam")}
        getOpacity={() => sequence.getLayerOpacity("beam")}
      />

      {panelImage ? (
        <HologramPanelTextured
          visible={sequence.isLayerVisible("panel")}
          getOpacity={() => sequence.getLayerOpacity("panel")}
          src={panelImage}
        />
      ) : (
        <HologramPanel
          visible={sequence.isLayerVisible("panel")}
          getOpacity={() => sequence.getLayerOpacity("panel")}
        />
      )}

      <GlyphLayer
        visible={sequence.isLayerVisible("glyphs")}
        getOpacity={() => sequence.getLayerOpacity("glyphs")}
      />

      <ParticleField
        visible={sequence.isLayerVisible("particles")}
        getOpacity={() => sequence.getLayerOpacity("particles")}
      />
    </group>
  );
}
