# Decisions Made — Creed of the Canopy 3D: Babuino

## 2026-12-27 — 3D Coordinate System & Geometry Schema
- **Decision**: Standardize on right-handed Three.js meters (`+Y` up, `-Z` forward along the course from `z = 0` to `z ≈ -206..-230`, `+X` right).
- **Surface Convention**:
  - `solids` and `beams`: `y` represents **top surface Y** (`topY`), extending downward to `y - h`, with `(x, z)` as center. Makes platformer landing physics, flush placement, and level authoring bug-free.
  - `vaults`, `hazards`, `braziers`, `checkpoints`: `y` represents **base Y** resting flush on `solid.y` (`item.y === solid.y`), extending upward to `y + h`.
  - `walls`: `y` represents **bottom Y**, extending upward to `y + h`.
- **Alternative Considered**: Center-Y box coordinates for all entities. Rejected because computing `solid.y + solid.h/2` everywhere is error-prone and leads to floating/sunken props.

## 2026-12-27 — Clean Hex Palettes for Three.js PBR + Eagle Vision
- **Decision**: Keep all `PALETTES` color properties in `src/config.js` as clean `#rrggbb` hex strings (no `rgba(...)` strings), plus explicit 3D lighting parameters (`sunPos`, `sunIntensity`, `hemiSky`, `hemiGround`, `fogColor`, `fogDensity`).
- **Rationale**: `THREE.Color` parses hex strings natively without warnings, enabling smooth per-frame lerp between `dawn`/`aqueduct`/`sanctum` and `eagleVision` palettes.

## 2026-12-27 — Dual-Path Reachability Validation
- **Decision**: `validateLevels()` performs a full 3D BFS reachability check from `spawn` to the Viewpoint Spire solid AND verifies flush placement for every vault, hazard, brazier, checkpoint, perch, and Hay Bed.
- **Rationale**: Every dramatic Kong/Gainer/Cork/Reverse chasm is cleanly clearable by its signature parkour move while also providing mid-chasm safety timber beams so players never soft-lock.

## 2026-12-27 — Tooling & Dual Output Bundling (GitHub Pages + Offline HTML)
- **Decision**: Pure ES Modules (`"type": "module"`) with minimal dependencies (`three`, `esbuild`) via `scripts/build.js` to emit both GitHub Pages assets (`assets/bundle.js` + `assets/styles.css` referenced by `index.html`) and a 100% offline single-file HTML build (`dist/babuino-creed-3d.html`), audited for zero external network URLs.
- **Rationale**: GitHub Pages serves fast cached static assets from `index.html` while `dist/babuino-creed-3d.html` remains an instantaneously portable single-file offline artifact.

## 2026-12-27 — Landscape-First Multi-Touch 360° Joystick Architecture
- **Decision**: Use screen-space normalized coordinates `(nx, ny) ∈ [-1, 1]` (`nx` left/right, `ny < 0` up/forward) from the bottom-left virtual joystick (`.ac-joystick-pad`) with independent `pointerId` tracking + `setPointerCapture` + `touch-action: none`, wired via `hudCallbacks.onJoystick(nx, ny)` -> `engine.setJoystick(nx, ny)`, separated from bottom-right action buttons and `4×2` parkour move pad (triggering on `pointerdown`).
- **Rationale**: Eliminates thumb collisions and dropped multi-touch inputs on mobile landscape (`844×390`) while keeping desktop (`> 860px` & `pointer: fine`) completely uncluttered.

## 2026-12-27 — Pixel/Android GPU Bulletproofing & Network-First PWA (`babuino-3d-v4`)
- **Decision**: Eliminate all custom `THREE.ShaderMaterial`s across the codebase (using `MeshBasicMaterial` + procedural `CanvasTexture`s for Sky Dome & God Rays), run a dedicated `isMobile` fast-path (`MeshLambertMaterial`, zero `bumpMap`, `shadowMap.enabled = false`, `NoToneMapping`, `precision: 'mediump'`, `stencil: false`, `dpr <= 1.5`) paired with a crisp ground-projected contact shadow disc, switch `sw.js` (`babuino-3d-v4`) to **Network-First** for HTML/JS/CSS/manifest, add `?v=20` cache-busting params in `index.html`, and wire a lightweight on-error diagnostic recovery bar (`Reset Cache & Reload`).
- **Rationale**: Google Pixel Tensor (Mali-G715 / PowerVR DXT) Chrome Vulkan/ANGLE drivers can blank-white on heavy PBR + `PCFSoftShadowMap` depth-texture FBOs or stay pinned to stale cache-first SW bundles. Desktop retains full `MeshStandardMaterial` + `2048px` `PCFSoftShadowMap` + `ACESFilmicToneMapping`.

## 2026-12-27 — Original Identity, Post-Apocalyptic Girona Layer & Balanced 7-Move Mobile Grid
- **Decision**: Rebrand to **Canopy Runner: Babuino — Ruins of the Four Rivers** (EN/CA/ES) with an Obsidian Jungle Stone + Sun-Gold (`#f0b84b`) + Jade-Turquoise (`#2ee6a6`) + Terracotta (`#e85d3f`) UI palette, subtle Girona architectural/lore hints, and a 7-move parkour roster (`1–7`, `backflip` removed). On Desktop, render a centered 7-medallion ribbon (`.ac-medallion-codex { display: none }`); on Mobile `4×2` grids, reveal `.ac-medallion-codex` as the 8th balanced `GUIDE` tile so there is zero empty orphan gap.

## 2026-12-27 — Dynamic Input-Mode Auto-Hide, Zero-Alloc W3C Gamepad API & Mouse Wheel Zoom (`babuino-3d-v5`)
- **Decision**: Drive all touch-control and rotate-overlay visibility from `html[data-input-mode="touch" | "desktop" | "gamepad"]` rather than viewport-width breakpoints (`max-width: 860px`), switching live on `keydown`, mouse `pointerdown`/`mousemove`, `touchstart`, and Gamepad activity.
- **Rationale**: Narrow desktop browser windows (`760×700`) and touchscreen laptops using keyboard/mouse/gamepad should never be cluttered by virtual touch joysticks or portrait-rotate overlays, while real touch input immediately reveals the full handheld pad.
- **Gamepad LB Tap vs Shift**: Track `gpLbUsedAsShift` and `gpLbHoldTime` in pre-allocated module state (zero per-frame allocations in `pollGamepad(dt)`) so tapping `LB` fires `Side Flip` on release while holding `LB + RB` (or `LB + Y`) cleanly fires `Reverse` without double-triggering `Side Flip`.
- **Desktop Camera Zoom**: Add clamped `[0.75, 1.35]` `setCameraZoom`/`addCameraZoom` in `Engine3D` driven by canvas `wheel` (`passive: false`), paired with Left-Drag and Right-Drag orbit (`contextmenu` suppressed).

## 2026-12-27 — Two-Layer Pixel Chrome WebGL Resilience & Zero-WebGL 3D Canvas-2D Fallback (`babuino-3d-v6`)
- **Decision**: Remove non-default WebGL context attributes (`stencil: false`, `precision: 'mediump'`, `alpha: false`) from `createResilientRenderer()`, never reuse a `<canvas>` after a failed `getContext` call (swap via `replaceCanvasElement()`), pre-probe offscreen WebGL availability (releasing probe contexts immediately via `WEBGL_lose_context`), and fall back seamlessly to a dedicated true 3D perspective painter's-algorithm renderer (`src/canvas3d_fallback.js`, `Canvas3DFallbackRenderer`) instead of ever blocking players behind a dead-end "WebGL unavailable" wall.
- **Rationale**: Android Chrome ANGLE/Vulkan drivers on Pixel devices can reject custom WebGL attributes or disable WebGL completely; a zero-WebGL 3D Canvas-2D renderer driving the exact same `Engine3D`, `LEVELS`, `HUD`, `AudioEngine`, `i18n`, 3D cameras, and 7 parkour moves guarantees 100% playability on every phone and browser while keeping full Three.js WebGL2 untouched on capable devices.
- **Painter's-Algorithm Depth Stability**: Subdivide long solid temple platforms (`d > 8m`) into ~7.5m Z masonry segments with carved sandstone center walkways and perform Sutherland-Hodgman near-plane clipping (`zCam >= 0.35`) plus world-space backface culling so polygons never invert behind the camera and props/player sort cleanly against long platforms.

## 2026-12-28 — Zero-Wall-of-Text Environmental Storytelling via Spatial `loreZones` (`babuino-3d-v8`)
- **Decision**: Eliminate the blocking pre-run Chapter Briefing modal completely (`openBriefing` and `beginMemory` pass straight through to `startGame`), and trigger short poetic 1-line whispers (<= 78 chars across EN/CA/ES) from spatial `loreZones` in `src/levels.js` / `Engine3D._checkLoreZones()` right as the runner passes each 3D Girona landmark.
- **UI Coordination & Legibility**: Render whispers as box-free golden-ivory italic text with multi-layer soft shadow fading after `3.8s`, anchored in the unobstructed bottom-center corridor on Mobile Landscape (`left: 136px; right: 296px; bottom: 52px;`). Suppress and queue (`_pendingLore`) whispers whenever a Solar Shrine Tutorial Banner is active so two reading elements never compete or collide.
- **Pacing Adjustment**: Spaced Chapter I `shrine_kong` from `z = -6.2` to `z = -10.5` on `s0` so *La Lleona*'s opening whisper at `z = -3.2` gets clean breathing room before the Kong Shrine Tutorial Banner fires.

## 2026-12-28 — True 3D Solid Stairs (`beams`) & Visual-Matched Pedestal Colliders (`babuino-3d-v9`)
- **Decision**: Derive `_propColliders` inside `Engine3D._buildPropColliders(lvl)` using the exact world offsets and bounding dimensions rendered by `World3D` (Braziers, Solar Shrine steles, Checkpoint obelisks, Ch I *La Lleona* column, Lintel left support pillars), and upgrade `level.beams` from one-way pass-through ledges into full 3D solids (horizontal sides + solid `_resolveCeilingHit` undersides with `0.38m` vertical sweep tolerance).
- **Stair Geometry Rule**: Keep all Spire Ascent timber stair steps cleanly non-overlapping in Z (`d: 2.0`, `2.2m` step pitch = `0.2m` clear horizontal separation) so solid undersides never create false overhead snagging while climbing step-by-step, yet jumping from underneath any step or stone balcony bonks cleanly.

## 2026-12-28 — Pole-Colliding Spring Cloth for Flags (`babuino-3d-v10`)
- **Decision**: Pole-mounted banners use `_registerAnimatedCloth(mesh, phase, amp, { x, z, r })` (cloth-local pole collider) to opt into a per-vertex damped spring sim (STIFF 46, DAMP 3.2, gust-modulated wave target) with clamp-and-reflect collision against the pole; pole-less cloth (drapes, pennants, lintel banners) keeps the cheap analytic wave. Zero per-frame allocations (pre-allocated `vel` Float32Array).
