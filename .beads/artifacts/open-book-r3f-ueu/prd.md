# R3F Hologram Spellbook Demo

> **For Claude:** REQUIRED SUB-SKILL: Use skill({ name: "executing-plans" }) to implement this plan task-by-task.

**Bead:** open-book-r3f-ueu
**Created:** 2026-04-13
**Status:** Draft

## Bead Metadata

```yaml
depends_on: []
parallel: true
conflicts_with: []
blocks: []
estimated_hours: 16
```

---

## Problem Statement

### What problem are we solving?

We need a visually impressive React 19 + React Three Fiber demo that showcases a 3D book model opening to reveal a holographic projection above it — complete with volumetric beam, translucent panel, glowing runes/glyphs, particle effects, and postprocessing VFX. The project is greenfield (no existing `src/`, no `package.json`) with only a `book.glb` asset (1.56 MB, includes open animation).

### Why now?

The user wants a portfolio-quality R3F demo that demonstrates advanced VFX capabilities. The `book.glb` model is already available and ready for optimization.

### Who is affected?

- **Primary users:** Viewers of the demo (portfolio visitors, recruiters, developers)
- **Secondary users:** The developer maintaining and extending the demo

---

## Scope

### In-Scope

- Bootstrap a React 19 + Vite + R3F v9 project from scratch
- Optimize `book.glb` using gltfjsx + glTF-Transform (Draco geometry compression, WebP texture conversion)
- Generate typed React component from optimized GLB via gltfjsx
- Implement book open animation (play the embedded animation from the GLB)
- Build 5-layer hologram VFX rig above the open book:
  - Layer 1: Volumetric beam (cone geometry + custom GLSL noise shader, additive blending)
  - Layer 2: Holographic panel (plane + HolographicMaterial or custom shaderMaterial with scanlines/Fresnel)
  - Layer 3: Rune/glyph content (procedural SDF shader or texture atlas)
  - Layer 4: Particle field (drei `<Sparkles>` + optional custom `<Points>`)
  - Layer 5: Optional floating rune orbits around the beam
- Postprocessing: SelectiveBloom, ChromaticAberration, Noise
- Sequence controller: book opens → hologram fades in layer-by-layer
- Basic camera setup with OrbitControls
- Desktop-first with reasonable mobile fallback (reduced particles, no GodRays)
- Dev tuning panel via leva (optional)

### Out-of-Scope

- Server-side rendering (SSR) or Next.js — this is a pure Vite SPA
- KTX2/Basis texture compression (WebP is sufficient for a single hero GLB)
- MeshTransmissionMaterial (too expensive for reliable cross-device demo)
- GodRays postprocessing (complex setup, risk of artifacts — defer to polish pass)
- Sound/audio effects
- Multi-model loading (only one book model)
- CI/CD or deployment pipeline
- Unit/integration tests (this is a visual demo)
- Accessibility compliance (3D WebGL content)

---

## Proposed Solution

### Overview

A single-page Vite + React 19 application using `@react-three/fiber@^9` as the 3D rendering framework. The scene contains an optimized book model that plays its open animation on load (or on user trigger), then reveals a holographic projection effect built from layered shader materials and geometry. PostFX via `@react-three/postprocessing` adds bloom, chromatic aberration, and film noise for cinematic quality. The hologram effect uses additive blending, `depthWrite: false`, and explicit `renderOrder` on all transparent layers to prevent z-fighting.

### User Flow

1. Page loads → 3D scene renders with the book closed (or closing frame of animation)
2. After a brief delay (or on click), the book open animation plays
3. As the book reaches its open state, hologram layers fade in sequentially:
   - Beam appears first (grows upward from book center)
   - Panel materializes within the beam
   - Glyphs/runes shimmer into view on the panel
   - Particles start drifting upward through the beam
4. Hologram loops its idle animation (pulsing, rotating glyphs, drifting particles)
5. User can orbit the camera around the scene using mouse/touch

---

## Requirements

### Functional Requirements

#### FR-1: Project Bootstrap

Vite + React 19 + TypeScript project with R3F v9 and all dependencies installed and building.

**Scenarios:**

- **WHEN** `npm run dev` is executed **THEN** the development server starts without errors on `localhost:5173`
- **WHEN** `npm run build` is executed **THEN** production build completes without TypeScript or bundling errors

#### FR-2: GLB Optimization

`book.glb` is processed through glTF-Transform (tangents → Draco + WebP textures) and gltfjsx (typed React component generation).

**Scenarios:**

- **WHEN** the optimized GLB is inspected **THEN** Draco compression is applied to geometry and textures are in WebP format
- **WHEN** the GLB has normal maps **THEN** tangents are regenerated BEFORE Draco compression to prevent lighting artifacts
- **WHEN** the optimized GLB is loaded in the browser **THEN** it renders identically to the original (no visual regression)

#### FR-3: Book Model Rendering

The book model renders correctly in the R3F scene with proper materials and lighting.

**Scenarios:**

- **WHEN** the scene loads **THEN** the book model is visible with correct materials, textures, and lighting
- **WHEN** the Canvas is configured **THEN** `ACESFilmicToneMapping` is used for bloom-compatible color output

#### FR-4: Book Open Animation

The book's embedded animation plays to reveal the interior.

**Scenarios:**

- **WHEN** the animation trigger fires (auto or click) **THEN** the book open animation plays from start to end
- **WHEN** the animation completes **THEN** the book stays in its fully-open state
- **WHEN** the animation is in progress **THEN** the hologram layers remain hidden

#### FR-5: Hologram Beam

A volumetric beam of light rises from the open book's center.

**Scenarios:**

- **WHEN** the book is fully open **THEN** a cone/cylinder beam appears at the book center, growing upward
- **WHEN** the beam is visible **THEN** it uses custom GLSL with animated noise/turbulence, AdditiveBlending, depthWrite=false
- **WHEN** the beam renders **THEN** it has renderOrder=1 (after book at renderOrder=0)

#### FR-6: Holographic Panel

A translucent glowing panel floats within the beam.

**Scenarios:**

- **WHEN** the beam is visible **THEN** a holographic panel fades in at the beam center
- **WHEN** the panel is visible **THEN** it displays scanlines, Fresnel edge glow, and subtle pulsing opacity
- **WHEN** the panel renders **THEN** it uses AdditiveBlending, depthWrite=false, renderOrder=2

#### FR-7: Glyph/Rune Content

Mystical symbols appear on or around the holographic panel.

**Scenarios:**

- **WHEN** the panel is visible **THEN** glyphs/runes are drawn using a procedural SDF shader or texture atlas
- **WHEN** the glyphs animate **THEN** they pulse, rotate slowly, or shimmer with time-based GLSL uniforms

#### FR-8: Particle Field

Floating particles drift through and around the holographic beam.

**Scenarios:**

- **WHEN** the hologram is active **THEN** sparkle particles float upward through the beam volume
- **WHEN** on desktop **THEN** particle count is 200-400
- **WHEN** on mobile **THEN** particle count is reduced to 50-120

#### FR-9: Postprocessing

SelectiveBloom, ChromaticAberration, and Noise effects polish the final output.

**Scenarios:**

- **WHEN** the scene renders **THEN** bloom only affects hologram meshes (not the book) via SelectiveBloom
- **WHEN** bloom is applied **THEN** luminanceThreshold is ~0.6-0.8, intensity ~1.5-2.0
- **WHEN** ChromaticAberration is applied **THEN** offset is subtle (0.002-0.005)
- **WHEN** Noise is applied **THEN** opacity is very low (~0.015-0.02) for film grain texture

#### FR-10: Sequence Controller

Orchestrates the reveal sequence: book opens → beam → panel → glyphs → particles.

**Scenarios:**

- **WHEN** the page loads **THEN** the sequence begins after a brief initial delay
- **WHEN** each phase completes **THEN** the next phase starts with a smooth crossfade/easing
- **WHEN** all phases complete **THEN** the hologram enters its idle loop state

#### FR-11: Camera and Controls

User can orbit the scene with mouse/touch controls.

**Scenarios:**

- **WHEN** the scene loads **THEN** the camera is positioned at a 3/4 view angle showing the book and hologram
- **WHEN** the user drags/touches **THEN** OrbitControls allows rotation around the scene center
- **WHEN** the user zooms **THEN** min/max distance limits prevent clipping or losing the scene

### Non-Functional Requirements

- **Performance:** 60fps on mid-range desktop; 30fps minimum on mobile. DPR [1,2] desktop, [1,1.5] mobile. <20 draw calls for hologram overlay. Adaptive degradation via `performance={{ min: 0.5 }}` on Canvas.
- **Bundle Size:** Optimized GLB target <1MB (max 2MB). Total JS bundle (excluding GLB) <500KB gzipped.
- **Compatibility:** Modern browsers (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+). WebGL2 required.
- **Code Quality:** TypeScript strict mode. No `as any` or `@ts-ignore`. ESLint with R3F rules.

---

## Success Criteria

- [ ] `npm run dev` starts without errors and renders the 3D scene
  - Verify: `npm run dev` → opens in browser with visible book model
- [ ] `npm run build` completes with zero TypeScript or build errors
  - Verify: `npm run build`
- [ ] Optimized GLB is ≤1.5MB with Draco compression and WebP textures
  - Verify: `ls -lh public/models/book-optimized.glb`; `npx gltf-transform inspect public/models/book-optimized.glb`
- [ ] Book open animation plays correctly
  - Verify: Visual inspection — book transitions from closed to open state smoothly
- [ ] Hologram beam, panel, glyphs, and particles are all visible after book opens
  - Verify: Visual inspection — all 4 VFX layers render with correct blending and no z-fighting
- [ ] SelectiveBloom only affects hologram meshes (book is not bloomed)
  - Verify: Visual inspection — book surfaces remain non-bloomed while hologram glows
- [ ] No console errors or Three.js warnings in browser devtools
  - Verify: Open browser devtools Console tab → zero errors/warnings from Three.js or R3F
- [ ] Scene runs at ≥50fps on developer's machine
  - Verify: R3F `<Stats />` overlay or browser performance monitor shows ≥50fps

---

## Technical Context

### Stack

| Package                       | Version  | Purpose                                                         |
| ----------------------------- | -------- | --------------------------------------------------------------- |
| `react`                       | ^19.0.0  | UI framework                                                    |
| `react-dom`                   | ^19.0.0  | DOM rendering                                                   |
| `three`                       | ^0.163.0 | 3D engine                                                       |
| `@react-three/fiber`          | ^9.0.0   | React renderer for Three.js (React 19 required)                 |
| `@react-three/drei`           | latest   | Helpers: useGLTF, OrbitControls, Sparkles, shaderMaterial, etc. |
| `@react-three/postprocessing` | ^2.0.0   | Declarative postprocessing (Bloom, ChromaticAberration, Noise)  |
| `postprocessing`              | ^6.0.0   | Peer dep for react-postprocessing                               |
| `leva`                        | latest   | Dev tuning panel (optional)                                     |
| `@types/three`                | latest   | Three.js TypeScript types                                       |
| `vite`                        | ^6.0.0   | Build tool                                                      |
| `typescript`                  | ^5.0.0   | Language                                                        |

### Dev Dependencies for Asset Pipeline

| Package               | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| `gltfjsx`             | GLB → typed React component generator                         |
| `@gltf-transform/cli` | GLB optimization pipeline (tangents, draco, texture compress) |

### Existing Patterns

- **No existing code patterns** — greenfield project. Only asset is `book.glb` at project root.

### Key Files to Create

```
src/
├── main.tsx                              # Vite entry point
├── App.tsx                               # Canvas + scene composition
├── scene/
│   ├── BookScene.tsx                     # Main scene component
│   ├── lights.ts                         # Light configuration
│   └── controllers/
│       └── useBookSequence.ts            # Sequence orchestrator hook
├── models/
│   └── Book.tsx                          # Generated by gltfjsx (typed)
├── vfx/
│   ├── HologramRig.tsx                   # Parent group for all VFX layers
│   ├── HologramBeam.tsx                  # Beam cone + GLSL shader
│   ├── HologramPanel.tsx                 # Panel plane + holographic material
│   ├── GlyphLayer.tsx                    # Rune/glyph SDF or texture
│   ├── ParticleField.tsx                 # Sparkles + optional custom Points
│   └── PostFX.tsx                        # EffectComposer wrapper
│   └── materials/
│       ├── BeamMaterial.ts               # Custom GLSL beam shader
│       ├── HologramPanelMaterial.ts      # Scanline/Fresnel shader
│       └── GlyphMaterial.ts             # SDF rune shader
├── hooks/
│   ├── useQualityTier.ts                 # Desktop/mobile detection
│   └── useAnimationSequence.ts           # Timed reveal sequence
public/
├── models/
│   └── book-optimized.glb               # Optimized model
index.html                                # Vite entry HTML
vite.config.ts                            # Vite config
tsconfig.json                             # TypeScript config
package.json                              # Dependencies
```

### Affected Files

```yaml
files:
  - book.glb # Input asset (read-only, moved to public/ after optimization)
  - public/models/book-optimized.glb # Optimized output
  - src/**/*.tsx # All new source files
  - src/**/*.ts # All new source files
  - package.json # New
  - tsconfig.json # New
  - vite.config.ts # New
  - index.html # New
```

### Render Order Strategy

```
Canvas (gl.toneMapping = THREE.ACESFilmicToneMapping, gl.outputColorSpace = THREE.SRGBColorSpace)
├── Book mesh (renderOrder=0, depthWrite=true, opaque)
├── Beam cone (renderOrder=1, transparent, depthWrite=false, AdditiveBlending)
├── Holographic panel (renderOrder=2, transparent, depthWrite=false, AdditiveBlending)
├── Glyph plane (renderOrder=3, transparent, depthWrite=false, AdditiveBlending)
├── Sparkles (renderOrder=4, transparent, depthWrite=false)
└── EffectComposer
    ├── SelectiveBloom (selection=[panel, beam, glyphs], luminanceThreshold=0.7, intensity=1.5)
    ├── ChromaticAberration (offset=[0.003, 0.001])
    └── Noise (opacity=0.015)
```

---

## Risks & Mitigations

| Risk                                             | Likelihood | Impact | Mitigation                                                                                        |
| ------------------------------------------------ | ---------- | ------ | ------------------------------------------------------------------------------------------------- |
| React 19 + fiber@9 version mismatch              | Medium     | High   | Explicitly pin `@react-three/fiber@^9`; verify with `npm ls react` after install                  |
| Draco destroys pre-baked tangents in book.glb    | High       | High   | Run `gltf-transform tangents` BEFORE Draco compression; verify normal maps still render correctly |
| Transparent sorting artifacts (z-fighting)       | Medium     | Medium | Set `depthWrite=false` on all holographic geometry; use explicit `renderOrder` per layer          |
| Bloom bleeding onto book mesh                    | Medium     | Medium | Use `SelectiveBloom` with explicit `selection` refs, not global `Bloom`                           |
| Mobile overdraw from stacked additive quads      | Medium     | Medium | Detect mobile via `useQualityTier`; reduce particle count, simplify shaders                       |
| SelectiveBloom `selection` API may have changed  | Low        | Medium | Verify API against installed version; fall back to `Bloom` with luminance threshold               |
| Draco increases initial decode time (~100-300ms) | Low        | Low    | Add `useGLTF.preload()` call at module level; optionally prefetch decoder WASM                    |
| ektogamat HolographicMaterial not on npm         | Low        | Low    | Copy-paste from gist into project; pin in git. Or write custom equivalent                         |

---

## Open Questions

| Question                                                                                | Owner | Due Date       | Status |
| --------------------------------------------------------------------------------------- | ----- | -------------- | ------ |
| Should the book open automatically on load or require a click/trigger?                  | User  | Before Phase 3 | Open   |
| Should leva dev panel be included in production build or dev-only?                      | User  | Before Phase 1 | Open   |
| Are there specific rune/glyph designs to use, or should they be procedurally generated? | User  | Before Phase 4 | Open   |

---

## Tasks

### Task 1: Project Bootstrap [setup]

Vite + React 19 + TypeScript project is initialized with all R3F dependencies installed and a minimal Canvas rendering a test cube.

**Metadata:**

```yaml
depends_on: []
parallel: true
conflicts_with: []
files:
  - package.json
  - tsconfig.json
  - vite.config.ts
  - index.html
  - src/main.tsx
  - src/App.tsx
  - .gitignore
  - .eslintrc.cjs
```

**Verification:**

- `npm run dev` starts Vite dev server without errors
- Browser shows a rotating test cube in a Canvas
- `npm run build` completes without errors

### Task 2: GLB Asset Optimization [asset]

`book.glb` is optimized (tangents regenerated, Draco-compressed, textures converted to WebP) and placed in `public/models/`. A typed React component is generated via gltfjsx.

**Metadata:**

```yaml
depends_on: ["Project Bootstrap"]
parallel: false
conflicts_with: []
files:
  - public/models/book-optimized.glb
  - src/models/Book.tsx
```

**Verification:**

- `npx gltf-transform inspect public/models/book-optimized.glb` shows Draco compression and WebP textures
- Optimized GLB is ≤1.5MB
- `src/models/Book.tsx` exists with proper TypeScript types and `useGLTF` import

### Task 3: Book Model Integration [scene]

The optimized book model renders in the R3F scene with correct materials, lighting, and camera setup.

**Metadata:**

```yaml
depends_on: ["GLB Asset Optimization"]
parallel: false
conflicts_with: []
files:
  - src/scene/BookScene.tsx
  - src/scene/lights.ts
  - src/App.tsx
```

**Verification:**

- Book model is visible in the scene with correct textures and materials
- Camera is positioned at a 3/4 view angle
- OrbitControls allow rotation around the book
- No Three.js warnings in console

### Task 4: Book Animation Playback [animation]

The book's embedded open animation plays on load (or trigger) and holds at the final open frame.

**Metadata:**

```yaml
depends_on: ["Book Model Integration"]
parallel: false
conflicts_with: []
files:
  - src/models/Book.tsx
  - src/scene/controllers/useBookSequence.ts
```

**Verification:**

- Book animates from closed to open state
- Animation holds at the final frame (does not loop or reset)
- Animation can be triggered programmatically via the sequence hook

### Task 5: Hologram Beam [vfx]

A volumetric light beam rises from the open book center using a cone geometry with custom GLSL noise shader.

**Metadata:**

```yaml
depends_on: ["Book Animation Playback"]
parallel: true
conflicts_with: []
files:
  - src/vfx/HologramRig.tsx
  - src/vfx/HologramBeam.tsx
  - src/vfx/materials/BeamMaterial.ts
```

**Verification:**

- Beam appears at book center and extends upward
- Beam uses animated noise/turbulence (visible movement)
- AdditiveBlending is active (beam adds light, doesn't obscure)
- No z-fighting with the book mesh

### Task 6: Holographic Panel [vfx]

A translucent glowing panel with scanlines and Fresnel edge glow floats within the beam.

**Metadata:**

```yaml
depends_on: ["Book Animation Playback"]
parallel: true
conflicts_with: []
files:
  - src/vfx/HologramPanel.tsx
  - src/vfx/materials/HologramPanelMaterial.ts
```

**Verification:**

- Panel is visible within the beam volume
- Scanlines scroll vertically across the panel surface
- Fresnel effect creates brighter edges
- Panel uses AdditiveBlending and depthWrite=false

### Task 7: Glyph/Rune Layer [vfx]

Mystical rune symbols appear on or around the holographic panel.

**Metadata:**

```yaml
depends_on: ["Book Animation Playback"]
parallel: true
conflicts_with: []
files:
  - src/vfx/GlyphLayer.tsx
  - src/vfx/materials/GlyphMaterial.ts
```

**Verification:**

- Glyphs/runes are visible on or near the panel
- Glyphs animate (pulse, rotate, shimmer)
- Rendering uses AdditiveBlending and depthWrite=false

### Task 8: Particle Field [vfx]

Floating sparkle particles drift upward through the hologram beam volume.

**Metadata:**

```yaml
depends_on: ["Book Animation Playback"]
parallel: true
conflicts_with: []
files:
  - src/vfx/ParticleField.tsx
  - src/hooks/useQualityTier.ts
```

**Verification:**

- Particles are visible floating upward through the beam
- Particle count adjusts based on quality tier (desktop vs mobile)
- Particles use additive blending and don't z-fight

### Task 9: Sequence Controller [animation]

The reveal sequence orchestrates: book opens → beam fades in → panel materializes → glyphs appear → particles start.

**Metadata:**

```yaml
depends_on: ["Hologram Beam", "Holographic Panel", "Glyph/Rune Layer", "Particle Field"]
parallel: false
conflicts_with: []
files:
  - src/scene/controllers/useBookSequence.ts
  - src/hooks/useAnimationSequence.ts
  - src/vfx/HologramRig.tsx
```

**Verification:**

- Layers appear in sequence (not all at once)
- Each layer fades in smoothly with easing
- Hologram enters idle loop after all layers are visible

### Task 10: Postprocessing [vfx]

SelectiveBloom, ChromaticAberration, and Noise effects are applied. Bloom only affects hologram meshes.

**Metadata:**

```yaml
depends_on: ["Sequence Controller"]
parallel: false
conflicts_with: []
files:
  - src/vfx/PostFX.tsx
  - src/App.tsx
```

**Verification:**

- Bloom is visible on hologram elements (beam, panel, glyphs glow)
- Book mesh is NOT affected by bloom
- ChromaticAberration is subtle (slight color fringing at edges)
- Noise adds slight film grain
- No significant fps drop from postprocessing (still ≥50fps)

### Task 11: Performance and Polish Pass [optimization]

Mobile detection, adaptive quality, Suspense fallback, and final performance verification.

**Metadata:**

```yaml
depends_on: ["Postprocessing"]
parallel: false
conflicts_with: []
files:
  - src/hooks/useQualityTier.ts
  - src/App.tsx
  - src/vfx/ParticleField.tsx
  - src/vfx/PostFX.tsx
```

**Verification:**

- `useQualityTier` correctly detects mobile/desktop
- Mobile mode reduces particle count and simplifies postprocessing
- `<Suspense>` fallback shows while GLB loads
- `npm run build` succeeds with zero errors
- Scene runs at ≥50fps on developer's desktop
- No console errors or Three.js warnings

---

## Discovery

### Research Sources

- **R3F React 19 compatibility:** Confirmed from official R3F installation docs — `@react-three/fiber@9` required for React 19 (v8 = React 18 only)
- **HolographicMaterial:** ektogamat gist — production-tested hologram shader with scanlines, Fresnel, blink, additive blending. Not on npm; copy-paste from gist.
- **drei APIs:** Sparkles (GPU shader-based, single draw call), shaderMaterial (custom GLSL + hot-reload), useGLTF (Draco enabled by default, CDN decoder)
- **postprocessing APIs:** SelectiveBloom (requires selection[] + lights[] refs), GodRays (requires transparent lightSource mesh), ChromaticAberration, Noise
- **glTF-Transform:** Full pipeline CLI for tangents → dedup → prune → weld → draco → texture compress
- **gltfjsx:** Code generator with `--transform` flag that chains glTF-Transform internally. `--types --format webp --resolution 1024` for optimal output.
- **Performance patterns:** ACESFilmicToneMapping, depthWrite=false on transparents, renderOrder for painter's algorithm, adaptive DPR, no `new THREE.*` inside useFrame

### Key Insights

1. **Draco tangent destruction is the #1 silent bug** — must run `gltf-transform tangents` before any Draco pass
2. **SelectiveBloom prevents bloom bleeding onto the book** — critical for visual quality
3. **All hologram layers need `depthWrite: false` + `AdditiveBlending`** — this is the physically correct approach for volumetric light simulation
4. **ACESFilmicToneMapping on Canvas** makes bloom colors look correct (linear tonemapping would look flat)
5. **useGLTF in drei enables Draco by default** — no extra loader configuration needed

---

## Notes

- The `book.glb` file is at the project root. During optimization, the original stays untouched; the optimized version goes to `public/models/book-optimized.glb`.
- The HolographicMaterial from ektogamat is a copy-paste from a GitHub gist. If the gist is unavailable, a custom equivalent can be written using the same principles (scanlines via `fract(uv.y * scanlineCount + time)`, Fresnel via `pow(1.0 - dot(viewDir, normal), fresnelPower)`, additive blending).
- For the glyph/rune layer, if a texture atlas approach is chosen (faster), prepare a PNG sprite sheet with rune symbols on transparent background. If procedural SDF is chosen (premium), implement in GLSL fragment shader.
- The open questions (auto vs click trigger, leva in prod, rune designs) have sensible defaults that can be used: auto-trigger after 1s delay, leva dev-only via `import.meta.env.DEV`, procedural SDF glyphs.
