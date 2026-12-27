# Navigation Log — Creed of the Canopy 3D: Babuino

## Repository Root
- `/home/antigravity/babuino-creed-3d/` (git branch `main`, ES Modules)

## Architecture & Module Map
- `package.json` — `"type": "module"`, dependencies: `three`, `esbuild`.
- `src/config.js` — Exports `CFG` (3D meter physics, `GRAVITY: 32`), `MOVE_ORDER` (8 moves), `MOVES` (1–8 / Q,Z,X,K,R,G,C,T specs & trail colors), `KEY_TO_MOVE`, and `PALETTES` (`dawn`, `aqueduct`, `sanctum`, `eagleVision`).
- `src/levels.js` — Exports `LEVELS` (3 sequences), `cloneLevel(idx)`, and `validateLevels()` (flush-placement + 3D BFS reachability validator).
- `src/baboon3d.js` — `BaboonRig3D`: articulated 3D Baboon Assassin + real-time Verlet cloth cape/sashes + 20 animation states (owned by `baboon-3d`).
- `src/sprites.js` — `BaboonSprites`: crisp zero-emoji inline SVGs for moves, crest, feather, eagle, camera (owned by `baboon-3d`).
- `src/world3d.js` — `World3D`: procedural Canvas PBR textures, sky dome, god-rays, Ceiba rainforest, carved temple architecture, waterfalls, Eagle Vision shader/emissive swap (owned by `world-3d`).
- `src/vfx3d.js` — `VFX3D`: true 3D motion-trail ribbons (including twin DNA helix for Cork), butterflies, doves, Animus shockwaves (owned by `world-3d`).
- `src/engine3d.js` — `Engine3D`: 60Hz sub-stepped 3D physics, 8 parkour moves, vault sensor, ledge mantle, wall-kick, Chase/Side 3D cameras, Viewpoint 360° Sync + Leap of Faith (owned by `engine-3d`).
- `src/audio.js`, `src/hud.js`, `src/styles.css` — Procedural Web Audio + responsive Animus 3D HUD (owned by `ui-audio-3d`).
- `src/main.js`, `index.html`, `scripts/build.js`, `tests/verify.mjs` — WebGL entry point, esbuild bundler, and automated verification suite (owned by `integrator-3d`).

## Commands
- Validate all 3D levels & reachability:
  ```bash
  npm run validate:levels
  ```
- Build bundle & offline HTML (once `scripts/build.js` lands):
  ```bash
  node scripts/build.js
  ```

## Gotchas
- `npm install` warns about `esbuild` postinstall scripts under `allowScripts`, but `./node_modules/.bin/esbuild` (0.25.12) works directly out of the box.
- Keep `node_modules/`, `dist/`, `qa-screenshots/`, and `/tmp` ignored via `.gitignore`.
