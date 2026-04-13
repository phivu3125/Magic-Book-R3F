import { shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import * as THREE from "three";

export const BeamMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#88cfff"),
    uOpacity: 1,
  },
  /* glsl */ `
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* glsl */ `
    varying vec2 vUv;
    varying vec3 vPosition;

    uniform float uTime;
    uniform vec3 uColor;
    uniform float uOpacity;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(in vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);

      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));

      vec2 u = f * f * (3.0 - 2.0 * f);

      return mix(a, b, u.x) +
        (c - a) * u.y * (1.0 - u.x) +
        (d - b) * u.x * u.y;
    }

    void main() {
      float alpha = pow(1.0 - abs(vUv.y * 2.0 - 1.0), 1.5);
      alpha *= pow(1.0 - abs(vUv.x * 2.0 - 1.0), 0.8);

      float n = noise(vec2(vUv.x * 4.0, vUv.y * 3.0 - uTime * 0.5)) * 0.3 + 0.7;

      gl_FragColor = vec4(uColor * n * 2.0, alpha * uOpacity * n);
    }
  `,
);

extend({ BeamMaterial: BeamMaterialImpl });

export type BeamMaterial = InstanceType<typeof BeamMaterialImpl>;

declare module "@react-three/fiber" {
  interface ThreeElements {
    beamMaterial: ThreeElement<typeof BeamMaterialImpl> & {
      uTime?: number;
      uColor?: THREE.ColorRepresentation;
      uOpacity?: number;
    };
  }
}
