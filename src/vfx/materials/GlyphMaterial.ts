import { shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import * as THREE from "three";

export const GlyphMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#aaddff"),
    uOpacity: 1.0,
    uGlyphIndex: 0,
  },
  /* glsl */ `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* glsl */ `
    varying vec2 vUv;

    uniform float uTime;
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uGlyphIndex;

    const float PI = 3.14159265359;

    float sdCircle(vec2 p, float r) {
      return length(p) - r;
    }

    float sdSegment(vec2 p, vec2 a, vec2 b) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * h);
    }

    float sdBox(vec2 p, vec2 b) {
      vec2 d = abs(p) - b;
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    }

    float stroke(float sdf, float width) {
      return abs(sdf) - width;
    }

    vec2 pentagonPoint(float i, float radius) {
      float a = i * (2.0 * PI / 5.0) - PI * 0.5;
      return vec2(cos(a), sin(a)) * radius;
    }

    float glyph0(vec2 p) {
      float outer = stroke(sdCircle(p, 0.36), 0.02);
      float inner = stroke(sdCircle(p, 0.22), 0.016);
      return min(outer, inner);
    }

    float glyph1(vec2 p) {
      vec2 a = vec2(0.0, 0.34);
      vec2 b = vec2(-0.32, -0.24);
      vec2 c = vec2(0.32, -0.24);
      float tri = min(
        min(stroke(sdSegment(p, a, b), 0.015), stroke(sdSegment(p, b, c), 0.015)),
        stroke(sdSegment(p, c, a), 0.015)
      );
      float dotCenter = sdCircle(p, 0.05);
      return min(tri, dotCenter);
    }

    float glyph2(vec2 p) {
      float hBar = stroke(sdBox(p, vec2(0.26, 0.025)), 0.002);
      float vBar = stroke(sdBox(p, vec2(0.025, 0.26)), 0.002);

      float endpoints = 1e5;
      endpoints = min(endpoints, sdCircle(p - vec2(0.0, 0.30), 0.04));
      endpoints = min(endpoints, sdCircle(p - vec2(0.0, -0.30), 0.04));
      endpoints = min(endpoints, sdCircle(p - vec2(0.30, 0.0), 0.04));
      endpoints = min(endpoints, sdCircle(p - vec2(-0.30, 0.0), 0.04));

      return min(min(hBar, vBar), endpoints);
    }

    float glyph3(vec2 p) {
      float res = 1e5;
      for (int i = 0; i < 3; i++) {
        float a = float(i) * (2.0 * PI / 3.0);
        vec2 c = vec2(cos(a), sin(a)) * 0.19;
        vec2 q = p - c;
        float outer = sdCircle(q, 0.16);
        float innerCut = sdCircle(q - vec2(cos(a), sin(a)) * 0.07, 0.14);
        float crescent = max(outer, -innerCut);
        res = min(res, crescent);
      }
      return res;
    }

    float glyph4(vec2 p) {
      float res = 1e5;

      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        vec2 v0 = pentagonPoint(fi, 0.34);
        vec2 v1 = pentagonPoint(mod(fi + 1.0, 5.0), 0.34);
        res = min(res, stroke(sdSegment(p, v0, v1), 0.013));
      }

      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        vec2 s0 = pentagonPoint(fi, 0.25);
        vec2 s1 = pentagonPoint(mod(fi + 2.0, 5.0), 0.25);
        res = min(res, stroke(sdSegment(p, s0, s1), 0.01));
      }

      return res;
    }

    float glyph5(vec2 p) {
      float r = length(p);
      float theta = atan(p.y, p.x);
      if (theta < 0.0) theta += 2.0 * PI;

      float spiral = 1e5;
      float a = 0.03;
      float b = 0.048;
      for (int k = 0; k < 4; k++) {
        float t = theta + 2.0 * PI * float(k);
        float targetR = a + b * t;
        spiral = min(spiral, abs(r - targetR));
      }

      spiral = max(spiral - 0.012, r - 0.43);
      float core = sdCircle(p, 0.02);
      return min(spiral, core);
    }

    void main() {
      vec2 p = (vUv - 0.5) * 2.0;

      float idx = floor(uGlyphIndex + 0.5);
      float sdf = glyph0(p);

      if (idx > 0.5 && idx < 1.5) {
        sdf = glyph1(p);
      } else if (idx > 1.5 && idx < 2.5) {
        sdf = glyph2(p);
      } else if (idx > 2.5 && idx < 3.5) {
        sdf = glyph3(p);
      } else if (idx > 3.5 && idx < 4.5) {
        sdf = glyph4(p);
      } else if (idx > 4.5) {
        sdf = glyph5(p);
      }

      float shape = smoothstep(0.02, 0.0, sdf);
      float glow = exp(-abs(sdf) * 15.0) * (0.5 + 0.5 * sin(uTime * 2.0));

      float alpha = (shape + glow * 0.3) * uOpacity;
      alpha *= smoothstep(0.5, 0.35, length(vUv - 0.5));

      gl_FragColor = vec4(uColor * (1.0 + glow * 0.3) * 1.3, alpha);
    }
  `,
);

extend({ GlyphMaterial: GlyphMaterialImpl });

export type GlyphMaterial = InstanceType<typeof GlyphMaterialImpl>;

declare module "@react-three/fiber" {
  interface ThreeElements {
    glyphMaterial: ThreeElement<typeof GlyphMaterialImpl> & {
      uTime?: number;
      uColor?: THREE.ColorRepresentation;
      uOpacity?: number;
      uGlyphIndex?: number;
    };
  }
}
