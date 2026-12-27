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
