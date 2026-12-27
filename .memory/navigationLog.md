# Navigation Log — Creed of the Canopy 3D: Babuino

## Repository Root
- `/home/antigravity/babuino-creed-3d/` (git branch `main`, ES Modules)

## Architecture & Module Map
- `package.json` — `"type": "module"`, dependencies: `three`, `esbuild`.
- `index.html` — GitHub Pages entry point (`viewport-fit=cover`, original Sun-Spiral inline SVG favicon, `#0a1210` dark inline base, loads `./assets/styles.css?v=22` and `./assets/bundle.js?v=22`).
- `src/config.js` — Exports `CFG` (3D meter physics, `GRAVITY: 32`, `PLAYER_RADIUS: 0.38`, `HAZARD_SHRINK: 0.24`, `VICTORY_SALUTE_DURATION: 2.2`, `CRUMBLE_SHAKE_TIME: 0.6`), `MOVE_ORDER` (7 moves, zero `backflip`), `MOVES` (1–7 / Z,X,K,R,G,C,T specs & trail colors), `KEY_TO_MOVE`, and `PALETTES` (`dawn`, `aqueduct`, `sanctum`, `eagleVision`).
- `src/i18n.js` — Zero-dependency, zero-emoji ES Module exporting `I18N`, `t`, `getLang`, `setLang`, `onLangChange`, `getMoveText`, `getLevelText`, `getLoreWhisper` for English (`en`), Catalan (`ca`), and Spanish (`es`) with `Canopy Runner: Babuino — Ruins of the Four Rivers` 3-Act Girona lore plus Desktop Mouse & Gamepad controls/prompts.
- `src/levels.js` — Exports `LEVELS` (3 chapters with `shrines`, `crumblePlatforms`, `lintels`, `loreKey`), `cloneLevel(idx)`, and `validateLevels()` (0 `backflip`, flush placement, low lintel check, `reachableStd === false && reachableParkour === true`).
- `src/baboon3d.js` — `BaboonRig3D({ isMobile })`: original Sun-Runner baboon (terracotta brow-band, jade-beaded harness + Sun-Spiral medallion, Verlet traveler scarf + twin ribbons), `isMobile` Lambert fast-path + ground contact shadow disc, multi-stage falling, rewind shimmer, and heroic `victory_salute`.
- `src/sprites.js` — `BaboonSprites`: crisp zero-emoji inline SVGs for the 7 moves, original Golden Sun-Spiral & Baboon Silhouette Crest, Sun-Jade Talisman, Canopy Sight, and camera icons.
- `src/world3d.js` — `World3D(scene, { isMobile })`: zero `ShaderMaterial`s (`CanvasTexture` Sky Dome & God Rays), `isMobile` Lambert fast-path, crumbling slabs, carved cutaway lintels, Solar Shrines, subtle post-apocalyptic Girona vista (*Cases de l'Onyar*, *Pont Eiffel* crimson iron lattice, Cathedral steps/bell-tower, mossy *La Lleona* column), and Emerald Moss & Hibiscus landing bed.
- `src/vfx3d.js` — `VFX3D`: 3D motion trails, scarlet-and-gold macaws, jade-gold Canopy Sight spirit rings, `emitUnlockWave`, `emitDesyncShards`, `emitFallWind`.
- `src/canvas3d_fallback.js` — `Canvas3DFallbackRenderer`: Zero-WebGL true 3D perspective painter's-algorithm Canvas-2D renderer with near-plane clipping (`zCam > 0.35`), directional lighting + atmospheric fog, Girona vistas, subdivided temple sandstone walkways, articulated 3D baboon (all 7 moves + 3-stage fall + salute), and 3D trails/VFX (including twin cyan-gold Cork helix).
- `src/engine3d.js` — `Engine3D`: 60Hz sub-stepped 3D physics, 7 moves, lane-aware `sideflip`, mid-air steering + landing assist, auto-ledge mantle, progressive Shrine unlock + `setUnlockAll(bool)`, crumbling slabs, shrunk hazard hurtboxes, `fallTime`/`fallSeverity`, `desyncTimer`, 2.2s `victory_salute` hero-orbit, and clamped `[0.75, 1.35]` `setCameraZoom`/`addCameraZoom`.
- `src/audio.js` — `AudioEngine`: procedural Web Audio synthesis including `playUnlock`, `playVictoryChord`, `playLoreWhisper`, `playCrumble`.
- `src/hud.js` & `src/styles.css` — Original Obsidian Jungle Stone + Sun-Gold + Jade + Terracotta UI, `html[data-input-mode]` auto-hide for touch controls & rotate overlay, dynamic Gamepad (`X`, `LB`, `RB`, `LB+RB`, `Y`, `LT`, `RT`) ↔ Keyboard (`1`–`7`) medallion keycap swapping, localized Keyboard+Mouse & Gamepad sections in Sun-Stone Guide (`P`) + 1-line renderer diagnostic footer (`setRendererInfo`), compact `<=900px` top bar, Chapter Briefing, Solar Shrine Tutorial Banner, Sun-Stone Inscriptions, Free-Run toggle, cinematic letterbox, and `#ac-diag-bar` recovery bar.
- `src/main.js` — Two-layer Pixel/Android-hardened renderer bootstrap (bare stock Three.js WebGL2 Attempt 1 -> fresh DOM `<canvas>` Attempt 2 -> seamless `Canvas3DFallbackRenderer` with `?renderer=canvas` override), dynamic `dataset.inputMode` auto-hide, zero-allocation Standard W3C Gamepad API polling + menu navigation, Left/Right-Drag camera orbit + Wheel zoom, `Q` Smart Vault alias, Chapter Briefing flow, global error/context-lost diagnostic recovery bar, and `window.BC3D` (`rendererMode`, `rendererInfo`, `canvas3d`) QA handle.
- `sw.js` — Network-First PWA Service Worker (`CACHE_NAME = 'babuino-3d-v6'`) with offline fallback.
- `scripts/build.js` — `esbuild` bundler producing `assets/bundle.js`, `assets/styles.css`, and 100% offline `dist/babuino-creed-3d.html`.
- `tests/verify.mjs` — Automated 21-test Node verification suite (including zero `backflip`, zero `ShaderMaterial`, progressive shrines, crumbling slabs, shrunk hazard boxes, fall severity, victory salute, EN/CA/ES parity, camera zoom clamp, input-mode auto-hide + Gamepad API + mouse handlers, `Canvas3DFallbackRenderer` 0-NaN/0-negative-radius projection across all 3 chapters & 7 moves, and Network-First SW v6).
- `assets/bundle.js` & `assets/styles.css` — Built GitHub Pages static bundle (committed on `main`).
- `dist/babuino-creed-3d.html` — 100% offline single-file HTML build (generated by `scripts/build.js`, gitignored via `dist/`).

## Commands
- Validate all 3D chapters & reachability:
  ```bash
  npm run validate:levels
  ```
- Build GitHub Pages assets & 100% offline single-file HTML:
  ```bash
  node scripts/build.js
  ```
- Run 20-check automated Node verification suite:
  ```bash
  node tests/verify.mjs
  ```

## Gotchas
- `npm install` warns about `esbuild` postinstall scripts under `allowScripts`, but `./node_modules/.bin/esbuild` (0.25.12) works directly out of the box.
- Keep `node_modules/`, `dist/`, `qa-screenshots/`, and `/tmp` ignored via `.gitignore`.
- When running SwiftShader headless Chromium WebGL QA, step physics deterministically via `window.BC3D.engine.update(1/60)` between rAF renders to avoid slow multi-minute software WebGL frame waits.

