import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { type GlyphMaterial } from "@/vfx/materials/GlyphMaterial";
import "@/vfx/materials/GlyphMaterial";

interface GlyphLayerProps {
  getOpacity?: () => number;
  visible?: boolean;
}

export function GlyphLayer({ getOpacity, visible = true }: GlyphLayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glyphRefs = useRef<Array<THREE.Mesh | null>>([]);
  const materialRefs = useRef<Array<GlyphMaterial | null>>([]);

  const glyphs = useMemo(() => {
    const radius = 0.15;
    const baseY = 0.3;

    return Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      return {
        index: i,
        baseY,
        position: [Math.cos(angle) * radius, baseY, Math.sin(angle) * radius] as [number, number, number],
      };
    });
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y += delta * 0.15;

    const t = state.clock.elapsedTime;

    for (let i = 0; i < materialRefs.current.length; i += 1) {
      const mat = materialRefs.current[i];
      if (mat) {
        mat.uTime = t;
        mat.uOpacity = getOpacity ? getOpacity() : 1;
      }

      const mesh = glyphRefs.current[i];
      if (mesh) {
        const baseY = glyphs[i]?.baseY ?? 0.3;
        mesh.position.y = baseY + Math.sin(t * 0.6 + i * 1.0) * 0.008;
      }
    }
  });

  return (
    <group ref={groupRef} visible={visible}>
      {glyphs.map((glyph, i) => (
        <Billboard key={glyph.index} position={glyph.position}>
          <mesh
            ref={(el) => {
              glyphRefs.current[i] = el;
            }}
            renderOrder={3}
          >
            <planeGeometry args={[0.06, 0.06]} />
            <glyphMaterial
              ref={(el) => {
                materialRefs.current[i] = el;
              }}
              uGlyphIndex={glyph.index}
              uOpacity={1}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </Billboard>
      ))}
    </group>
  );
}
