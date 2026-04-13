import { shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import * as THREE from "three";

export const HologramPanelMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#88ccff"),
    uOpacity: 1,
    uScanlineCount: 80,
    uScanlineSpeed: 0.5,
    uFresnelPower: 2,
  },
  /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    uniform float uTime;
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uScanlineCount;
    uniform float uScanlineSpeed;
    uniform float uFresnelPower;

    void main() {
      float scanline = sin((vUv.y * uScanlineCount + uTime * uScanlineSpeed) * 3.14159) * 0.5 + 0.5;
      scanline = smoothstep(0.3, 0.7, scanline) * 0.15 + 0.85;

      vec3 viewDir = normalize(-vViewPosition);
      vec3 normal = normalize(vNormal);
      float fresnel = pow(1.0 - abs(dot(viewDir, normal)), uFresnelPower);

      float edgeFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
      float vertFade = smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.95, vUv.y);

      float flicker = 0.97 + 0.03 * sin(uTime * 15.0 + sin(uTime * 3.0) * 2.0);

      float alpha = (0.15 + fresnel * 0.4) * scanline * edgeFade * vertFade * flicker * uOpacity;
      gl_FragColor = vec4(uColor * (1.0 + fresnel * 0.5) * 1.8, alpha);
    }
  `,
);

extend({ HologramPanelMaterial: HologramPanelMaterialImpl });

export type HologramPanelMaterial = InstanceType<typeof HologramPanelMaterialImpl>;

declare module "@react-three/fiber" {
  interface ThreeElements {
    hologramPanelMaterial: ThreeElement<typeof HologramPanelMaterialImpl> & {
      uTime?: number;
      uColor?: THREE.ColorRepresentation;
      uOpacity?: number;
      uScanlineCount?: number;
      uScanlineSpeed?: number;
      uFresnelPower?: number;
    };
  }
}
