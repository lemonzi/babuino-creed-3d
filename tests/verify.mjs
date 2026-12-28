#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const ASSETS_BUNDLE = path.join(ROOT, 'assets', 'bundle.js');
const ASSETS_CSS = path.join(ROOT, 'assets', 'styles.css');
const INDEX_HTML = path.join(ROOT, 'index.html');
const SW_JS = path.join(ROOT, 'sw.js');
const DIST_HTML = path.join(ROOT, 'dist', 'babuino-creed-3d.html');

const JS_FILES = [
  'config.js',
  'i18n.js',
  'levels.js',
  'baboon3d.js',
  'sprites.js',
  'world3d.js',
  'vfx3d.js',
  'canvas3d_fallback.js',
  'engine3d.js',
  'audio.js',
  'hud.js',
  'main.js'
];

const ALL_7_MOVES = [
  'frontflip',
  'sideflip',
  'kong',
  'reverse',
  'gainer',
  'cork',
  'thief'
];

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error(`         ${err && err.stack ? err.stack : err}`);
  }
}

function hasMastered(st, moveId) {
  const sources = [
    st.stats && st.stats.movesMastered,
    st.stats && st.stats.masteredMoves,
    st.player && st.player.movesMastered,
    st.movesMastered
  ];
  for (const s of sources) {
    if (!s) continue;
    if (Array.isArray(s) && s.includes(moveId)) return true;
    if (s instanceof Set && s.has(moveId)) return true;
    if (typeof s === 'object' && s[moveId]) return true;
  }
  return false;
}

function getScore(st) {
  if (st.stats && typeof st.stats.score === 'number') return st.stats.score;
  if (st.player && typeof st.player.score === 'number') return st.player.score;
  if (typeof st.score === 'number') return st.score;
  return 0;
}

function getEagleVision(st) {
  if (typeof st.eagleVision === 'number') return st.eagleVision;
  if (st.player && typeof st.player.eagleVision === 'number') return st.player.eagleVision;
  return 0;
}

function assertFiniteVec3(v, label) {
  assert.ok(v && typeof v.x === 'number' && typeof v.y === 'number' && typeof v.z === 'number', `${label} missing xyz`);
  assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), `${label} has non-finite values: (${v.x}, ${v.y}, ${v.z})`);
}

console.log('\n=== Canopy Runner: Babuino 3D v2.0 — Automated Verification ===\n');

// 1. Syntax check all 12 src/*.js files + zero active backflip move + zero ShaderMaterial
await test('All 12 src/*.js modules pass node --check, contain 0 backflip move defs & 0 ShaderMaterial', () => {
  const activeBackflipRe = /\bbackflip\s*:|case\s+['"]backflip['"]|['"]backflip['"]\s*:/i;
  for (const file of JS_FILES) {
    const full = path.join(SRC_DIR, file);
    assert.ok(fs.existsSync(full), `Missing file: src/${file}`);
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
    const src = fs.readFileSync(full, 'utf8');
    assert.ok(!activeBackflipRe.test(src), `Found forbidden active 'backflip' move definition/case in src/${file}`);
    assert.ok(!/new\s+THREE\.ShaderMaterial\b/.test(src), `Found ShaderMaterial in src/${file} (unsafe on Pixel/Android Mali/PowerVR)`);
  }
});

// 2. Import ES Modules
const configMod = await import('../src/config.js');
const i18nMod = await import('../src/i18n.js');
const levelsMod = await import('../src/levels.js');
const engineMod = await import('../src/engine3d.js');
const baboonMod = await import('../src/baboon3d.js');
const spritesMod = await import('../src/sprites.js');
const audioMod = await import('../src/audio.js');
const vfxMod = await import('../src/vfx3d.js');
const canvas3dMod = await import('../src/canvas3d_fallback.js');

const { CFG, MOVES, MOVE_ORDER, KEY_TO_MOVE, PALETTES } = configMod;
const { I18N, t, getLang, setLang, onLangChange, getMoveText, getLevelText, getLoreWhisper } = i18nMod;
const { LEVELS, cloneLevel, validateLevels } = levelsMod;
const { Engine3D } = engineMod;
const { BaboonRig3D } = baboonMod;
const { BaboonSprites } = spritesMod;
const { AudioEngine } = audioMod;
const { VFX3D } = vfxMod;
const { Canvas3DFallbackRenderer } = canvas3dMod;

// 3. Config contract (7 moves, tightened bounding box constants)
await test('config.js defines CFG, 7 MOVES (1-7), KEY_TO_MOVE, tightened bounds & 4 PALETTES', () => {
  assert.ok(CFG && CFG.GRAVITY > 0 && CFG.VAULT_RANGE > 0, 'Invalid CFG');
  assert.ok(CFG.PLAYER_RADIUS <= 0.42, `Expected tightened PLAYER_RADIUS <= 0.42, got ${CFG.PLAYER_RADIUS}`);
  assert.ok(CFG.HAZARD_SHRINK >= 0.2, `Expected player-favorable HAZARD_SHRINK >= 0.2, got ${CFG.HAZARD_SHRINK}`);
  assert.ok(CFG.VICTORY_SALUTE_DURATION >= 2.0, `Expected VICTORY_SALUTE_DURATION >= 2.0, got ${CFG.VICTORY_SALUTE_DURATION}`);
  assert.deepEqual(Array.from(MOVE_ORDER), ALL_7_MOVES);
  assert.equal(MOVES.backflip, undefined, 'MOVES.backflip must not exist');

  const expectedKeys = {
    frontflip: ['1', 'Z'],
    sideflip: ['2', 'X'],
    kong: ['3', 'K'],
    reverse: ['4', 'R'],
    gainer: ['5', 'G'],
    cork: ['6', 'C'],
    thief: ['7', 'T']
  };

  for (const id of ALL_7_MOVES) {
    const m = MOVES[id];
    assert.ok(m, `Missing move: ${id}`);
    assert.equal(m.id, id);
    assert.ok(m.name && m.creedTitle && m.description, `Move ${id} missing metadata`);
    assert.equal(String(m.key).toUpperCase(), expectedKeys[id][0], `Move ${id} key mismatch`);
    assert.equal(String(m.altKey).toUpperCase(), expectedKeys[id][1], `Move ${id} altKey mismatch`);
    assert.equal(KEY_TO_MOVE[expectedKeys[id][0].toLowerCase()], id, `KEY_TO_MOVE missing ${expectedKeys[id][0]}`);
    assert.equal(KEY_TO_MOVE[expectedKeys[id][1].toLowerCase()], id, `KEY_TO_MOVE missing ${expectedKeys[id][1]}`);
    assert.ok(typeof m.duration === 'number' && m.duration > 0, `Move ${id} invalid duration`);
    assert.ok(typeof m.score === 'number' && m.score > 0, `Move ${id} invalid score`);
  }

  for (const theme of ['dawn', 'aqueduct', 'sanctum', 'eagleVision']) {
    assert.ok(PALETTES[theme], `Missing palette: ${theme}`);
  }
});

// 4. Levels, progressive shrines, crumbling slabs, low lintels & parkour-only reachability
await test('levels.js has 3 chapters, validateLevels().ok === true, 7 shrines, lintels & crumbling slabs', () => {
  assert.equal(LEVELS.length, 3, 'Expected 3 chapters');
  const res = validateLevels();
  assert.ok(res && res.ok === true, `validateLevels() failed: ${JSON.stringify(res && res.issues)}`);

  const lv0 = cloneLevel(0);
  assert.equal(lv0.shrines.length, 7, `Chapter I expected 7 Solar Shrines, got ${lv0.shrines.length}`);
  assert.deepEqual(
    lv0.shrines.map((s) => s.moveId),
    ['kong', 'thief', 'frontflip', 'sideflip', 'reverse', 'gainer', 'cork'],
    'Chapter I shrines teaching order mismatch'
  );

  for (let i = 0; i < 3; i++) {
    const lv = cloneLevel(i);
    assert.ok(lv.solids && lv.solids.length >= 6, `Chapter ${i} needs solids`);
    assert.ok(lv.vaults && lv.vaults.length >= 3, `Chapter ${i} needs vaults`);
    assert.ok(lv.relics && lv.relics.length >= 5, `Chapter ${i} needs talismans`);
    assert.ok(lv.crumblePlatforms && lv.crumblePlatforms.length >= 1, `Chapter ${i} needs crumbling slabs`);
    assert.ok(lv.lintels && lv.lintels.length >= 1, `Chapter ${i} needs low arch lintels`);
    assert.ok(lv.viewpoint, `Chapter ${i} missing Sky Perch viewpoint`);
  }
});

// 5. All 3 chapters load & settle cleanly in Engine3D
await test('All 3 chapters load cleanly in Engine3D and settle grounded on spawn solid', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  for (let i = 0; i < 3; i++) {
    engine.loadLevel(i);
    for (let f = 0; f < 12; f++) engine.update(1 / 60);
    const st = engine.getState();
    assert.equal(st.levelIndex, i);
    assert.ok(st.player, `Chapter ${i} missing player`);
    assert.ok(st.player.grounded, `Chapter ${i} player not grounded after spawn`);
    assertFiniteVec3(st.player, `Chapter ${i} player pos`);
    assertFiniteVec3(st.camera.pos, `Chapter ${i} camera pos`);
    assertFiniteVec3(st.camera.lookAt, `Chapter ${i} camera lookAt`);
  }
});

// 6. Progressive Shrine unlock & Free-Run toggle
await test('Chapter I progressively unlocks moves at Solar Shrines; Chapters II/III & setUnlockAll unlock all 7', () => {
  const events = [];
  const engine = new Engine3D({ onEvent: (type, payload) => events.push({ type, payload }) });
  engine.loadLevel(0);
  for (let f = 0; f < 6; f++) engine.update(1 / 60);

  // Cork should be locked initially in Chapter I
  assert.equal(engine.isMoveUnlocked('cork'), false, 'cork should start locked in Chapter I');
  const blocked = engine.triggerMove('cork');
  assert.equal(blocked, false, 'Triggering locked move should return false');
  assert.ok(events.some((e) => e.type === 'move_locked'), 'Expected move_locked event for locked move');

  // Move baboon onto the Thief shrine to unlock it
  const st0 = engine.getState();
  const thiefShrine = st0.level.shrines.find((s) => s.moveId === 'thief');
  assert.ok(thiefShrine, 'Missing thief shrine');
  st0.player.x = thiefShrine.x;
  st0.player.y = thiefShrine.y;
  st0.player.z = thiefShrine.z;
  engine.update(1 / 60);

  assert.equal(engine.isMoveUnlocked('thief'), true, 'thief should unlock upon reaching its Shrine');
  assert.ok(events.some((e) => e.type === 'unlock_move' && e.payload.moveId === 'thief'), 'Expected unlock_move event for thief');

  // Free-Run toggle unlocks all 7
  engine.setUnlockAll(true);
  for (const id of ALL_7_MOVES) {
    assert.equal(engine.isMoveUnlocked(id), true, `setUnlockAll(true) failed to unlock ${id}`);
  }
  engine.setUnlockAll(false);

  // Chapter II auto-unlocks all 7
  engine.loadLevel(1);
  for (const id of ALL_7_MOVES) {
    assert.equal(engine.isMoveUnlocked(id), true, `Chapter II should auto-unlock ${id}`);
  }
});

// 7. All 7 3D parkour moves trigger cleanly
await test('All 7 3D parkour moves mutate 3D velocity, state, score, and mastery', () => {
  for (const moveId of ALL_7_MOVES) {
    const events = [];
    const engine = new Engine3D({
      onEvent: (type, payload) => events.push({ type, payload })
    });
    engine.loadLevel(0);
    engine.setUnlockAll(true);
    for (let f = 0; f < 6; f++) engine.update(1 / 60);

    const scoreBefore = getScore(engine.getState());
    engine.triggerMove(moveId);
    engine.update(1 / 60);

    const after = engine.getState();
    const moveEv = events.find((e) => e.type === 'move');
    assert.ok(moveEv, `Move "${moveId}" did not emit 'move' event`);
    assert.equal(after.player.state, moveId, `Expected player.state === "${moveId}", got "${after.player.state}"`);
    const speed3d = Math.hypot(after.player.vx, after.player.vy, after.player.vz);
    assert.ok(speed3d > 2.5, `Move "${moveId}" did not mutate 3D velocity (speed=${speed3d.toFixed(2)})`);
    assert.ok(getScore(after) > scoreBefore, `Move "${moveId}" did not increase score`);
    assert.ok(hasMastered(after, moveId), `Move "${moveId}" not recorded in mastery state`);
  }
});

// 8. 3D Vault detection & Perfect Vault bonus
await test('3D vault detection locks nearVault and awards Perfect Vault on kong/thief/reverse', () => {
  for (const moveId of ['kong', 'thief', 'reverse']) {
    const events = [];
    const engine = new Engine3D({
      onEvent: (type, payload) => events.push({ type, payload })
    });
    engine.loadLevel(0);
    engine.setUnlockAll(true);
    const st0 = engine.getState();
    const vault = st0.level.vaults[0];
    assert.ok(vault, 'Chapter I missing vault');

    st0.player.x = vault.x;
    st0.player.y = vault.y;
    st0.player.z = vault.z + vault.d * 0.5 + 1.1;
    st0.player.vx = 0;
    st0.player.vy = 0;
    st0.player.vz = -7.0;
    st0.player.yaw = 0;
    st0.player.grounded = true;

    engine.update(1 / 60);
    const stNear = engine.getState();
    const nearVault = stNear.nearVault || stNear.player.nearVault;
    assert.ok(nearVault, `nearVault not detected before ${moveId}`);

    engine.triggerMove(moveId);
    engine.update(1 / 60);

    const stAfter = engine.getState();
    const moveEv = events.find((e) => e.type === 'move');
    assert.ok(moveEv, `Vault move ${moveId} did not emit 'move'`);
    const isPerfect = !!(
      stAfter.player.perfectVault ||
      (moveEv.payload && (moveEv.payload.perfect || moveEv.payload.perfectVault))
    );
    assert.ok(isPerfect, `Vault move ${moveId} near vault did not award Perfect Vault bonus`);
  }
});

// 9. Smart Vault contextual trigger
await test('triggerSmartVault() triggers contextual vault move near a vault', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);
  engine.setUnlockAll(true);
  const st0 = engine.getState();
  const vault = st0.level.vaults[0];

  st0.player.x = vault.x;
  st0.player.y = vault.y;
  st0.player.z = vault.z + vault.d * 0.5 + 1.1;
  st0.player.vz = -7.5;
  st0.player.yaw = 0;
  st0.player.grounded = true;

  engine.update(1 / 60);
  engine.triggerSmartVault();
  engine.update(1 / 60);

  const stAfter = engine.getState();
  assert.ok(events.some((e) => e.type === 'move'), 'triggerSmartVault did not emit move');
  assert.ok(['kong', 'thief', 'reverse'].includes(stAfter.player.state), `Unexpected smart vault move: ${stAfter.player.state}`);
});

// 10. Crumbling slabs shake -> fall -> respawn lifecycle
await test('Crumbling stone slabs tremble, drop away, and re-materialize cleanly', () => {
  const events = [];
  const engine = new Engine3D({ onEvent: (type, payload) => events.push({ type, payload }) });
  engine.loadLevel(1);
  const st = engine.getState();
  const slab = st.level.crumblePlatforms[0];
  assert.ok(slab, 'Chapter II missing crumblePlatforms');
  assert.equal(slab.state, 'intact');

  // Stand directly on slab
  st.player.x = slab.x;
  st.player.y = slab.y;
  st.player.z = slab.z;
  st.player.vx = 0;
  st.player.vy = 0;
  st.player.vz = 0;
  st.player.grounded = true;

  engine.update(1 / 60);
  assert.equal(slab.state, 'shaking', 'Slab should enter shaking state when stepped on');
  assert.ok(events.some((e) => e.type === 'crumble_shake'), 'Expected crumble_shake event');

  // Move player safely away while stepping time through shake -> fallen -> respawn
  const safeSolid = st.level.solids[0];
  st.player.x = safeSolid.x;
  st.player.y = safeSolid.y;
  st.player.z = safeSolid.z;

  for (let i = 0; i < 45; i++) engine.update(1 / 60);
  assert.equal(slab.state, 'fallen', 'Slab should fall after CFG.CRUMBLE_SHAKE_TIME');
  assert.ok(events.some((e) => e.type === 'crumble_fall'), 'Expected crumble_fall event');

  for (let i = 0; i < 175; i++) engine.update(1 / 60);
  assert.equal(slab.state, 'intact', 'Slab should respawn back to intact after CFG.CRUMBLE_RESPAWN_TIME');
});

// 11. Shrunk hazard hitboxes + Desync dissolve + Falling severity ramp
await test('Shrunk hazard hitboxes spare outer graze, core hit triggers desync dissolve, and freefall ramps fallSeverity', () => {
  const events = [];
  const engine = new Engine3D({ onEvent: (type, payload) => events.push({ type, payload }) });
  engine.loadLevel(0);
  const st = engine.getState();
  const haz = st.level.hazards[0];
  assert.ok(haz, 'Chapter I missing hazard');

  // Outer graze near tip of hazard should NOT hit due to 24% inward shrink
  st.player.x = haz.x + haz.w * 0.48 + CFG.PLAYER_RADIUS * 0.9;
  st.player.y = haz.y;
  st.player.z = haz.z;
  st.player.grounded = true;
  engine.update(1 / 60);
  assert.notEqual(engine.getState().player.state, 'desync', 'Outer hazard graze should not trigger desync');

  // Direct core hit triggers desync dissolve
  st.player.x = haz.x;
  st.player.y = haz.y;
  st.player.z = haz.z;
  engine.update(1 / 60);
  assert.equal(engine.getState().player.state, 'desync', 'Direct hazard center hit should enter desync state');
  assert.ok(engine.getState().player.desyncTimer > 0, 'Expected desyncTimer > 0 during dissolve');
  assert.ok(events.some((e) => e.type === 'desync'), 'Expected desync event');

  // Complete dissolve and test freefall severity ramp
  for (let i = 0; i < 50; i++) engine.update(1 / 60);
  const p = engine.getState().player;
  p.x = 50; // open sky away from platforms
  p.y = 12;
  p.z = -10;
  p.vy = -1;
  p.grounded = false;
  for (let i = 0; i < 42; i++) engine.update(1 / 60);
  assert.ok(p.fallTime > 0.4, `Expected fallTime > 0.4, got ${p.fallTime}`);
  assert.ok(p.fallSeverity > 0.35, `Expected fallSeverity > 0.35, got ${p.fallSeverity}`);
});

// 12. Dual 3D Camera Modes & pointer orbit
await test('Dual 3D camera modes (chase <-> side) toggle cleanly and addCameraOrbit works', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);
  for (let i = 0; i < 10; i++) engine.update(1 / 60);

  const stChase = engine.getState();
  assert.equal(stChase.cameraMode, 'chase');
  const chaseX = stChase.camera.pos.x;

  engine.addCameraOrbit(40, -15);
  engine.update(1 / 60);
  assertFiniteVec3(engine.getState().camera.pos, 'orbited chase camera');

  engine.toggleCameraMode();
  for (let i = 0; i < 45; i++) engine.update(1 / 60);
  const stSide = engine.getState();
  assert.equal(stSide.cameraMode, 'side');
  assert.ok(events.some((e) => e.type === 'camera_mode'), 'Expected camera_mode event');
  assert.ok(Math.abs(stSide.camera.pos.x - chaseX) > 4, `Side camera did not offset laterally (chaseX=${chaseX}, sideX=${stSide.camera.pos.x})`);

  engine.toggleCameraMode();
  assert.equal(engine.getState().cameraMode, 'chase');
});

// 13. Canopy Sight (Eagle Vision) smooth interpolation
await test('Canopy Sight toggles on/off and smoothly interpolates 0 -> 1 -> 0', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);

  assert.equal(getEagleVision(engine.getState()), 0);
  engine.toggleEagleVision();
  for (let i = 0; i < 30; i++) engine.update(1 / 60);
  assert.ok(getEagleVision(engine.getState()) > 0.85, `Canopy Sight did not ramp up (got ${getEagleVision(engine.getState())})`);

  engine.toggleEagleVision();
  for (let i = 0; i < 30; i++) engine.update(1 / 60);
  assert.ok(getEagleVision(engine.getState()) < 0.15, `Canopy Sight did not ramp down (got ${getEagleVision(engine.getState())})`);
  assert.ok(events.filter((e) => e.type === 'eagle_vision').length >= 2, 'Expected 2 eagle_vision events');
});

// 14. Sky Perch Summit Call + 360 orbit + Canopy Plunge -> Hay Land -> 2.2s victory_salute -> level_complete
await test('Sky Perch Summit Call, Canopy Plunge, 2.2s victory_salute hero-orbit & chapter completion', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);
  const st0 = engine.getState();
  const vp = st0.level.viewpoint;
  assert.ok(vp, 'Chapter I missing viewpoint');

  st0.player.x = vp.x;
  st0.player.y = vp.y;
  st0.player.z = vp.perchZ != null ? vp.perchZ : vp.z;
  st0.player.vx = 0;
  st0.player.vy = 0;
  st0.player.vz = 0;
  st0.player.yaw = 0;
  st0.player.grounded = true;

  engine.update(1 / 60);
  engine.triggerSynchronize();
  engine.update(1 / 60);

  assert.ok(events.some((e) => e.type === 'synchronize'), 'triggerSynchronize() did not emit synchronize');
  assert.ok(events.some((e) => e.type === 'doves'), 'triggerSynchronize() did not emit doves');

  let minCamX = Infinity;
  let maxCamX = -Infinity;
  for (let i = 0; i < 168; i++) {
    engine.update(1 / 60);
    const camPos = engine.getState().camera.pos;
    if (camPos.x < minCamX) minCamX = camPos.x;
    if (camPos.x > maxCamX) maxCamX = camPos.x;
  }
  assert.ok(maxCamX - minCamX > 6, `Summit Call camera did not orbit 360° (spanX=${(maxCamX - minCamX).toFixed(2)})`);

  // Leap forward (-Z) off the Sky Perch toward the flower-moss landing bed
  engine.setInput('forward', true);
  engine.setInput('jump', true);
  for (let i = 0; i < 10; i++) engine.update(1 / 60);
  engine.setInput('jump', false);

  let sawVictorySalute = false;
  for (let i = 0; i < 420; i++) {
    engine.update(1 / 60);
    if (engine.getState().player.state === 'victory_salute') sawVictorySalute = true;
    if (events.some((e) => e.type === 'level_complete')) break;
  }

  assert.ok(events.some((e) => e.type === 'leap_of_faith'), `Expected leap_of_faith (got: ${events.map((e) => e.type).join(', ')})`);
  assert.ok(events.some((e) => e.type === 'hay_land'), `Expected hay_land`);
  assert.ok(sawVictorySalute || events.some((e) => e.type === 'victory_salute'), 'Expected victory_salute cinematic beat before level_complete');
  assert.ok(events.some((e) => e.type === 'level_complete'), 'Expected level_complete after victory_salute');
});

// 15. BaboonRig3D (Desktop & Mobile fast-path) & VFX3D headless Three.js integrity
await test('BaboonRig3D (desktop & mobile) & VFX3D run all 7 moves + fall/desync/salute without NaNs', () => {
  for (const isMobile of [false, true]) {
    const scene = new THREE.Scene();
    const rig = new BaboonRig3D({ isMobile });
    assert.ok(rig.group instanceof THREE.Object3D, 'rig.group missing');
    assert.ok(rig.worldClothGroup instanceof THREE.Object3D, 'rig.worldClothGroup missing');
    scene.add(rig.group);
    scene.add(rig.worldClothGroup);

    const vfx = new VFX3D(scene);
    rig.reset(0, 2, -5);

    const states = ['idle', 'run', 'sprint', 'jump', 'fall', 'desync', 'synchronize', 'leap_of_faith', 'hay_land', 'victory_salute', ...ALL_7_MOVES];
    let tNow = 0;
    for (const stateName of states) {
      for (let step = 0; step <= 4; step++) {
        tNow += 1 / 60;
        const p = {
          x: 0,
          y: 2 + Math.sin(step),
          z: -5 - tNow * 4,
          vx: 0,
          vy: stateName === 'fall' ? -18 : 3,
          vz: -8,
          yaw: 0,
          grounded: stateName === 'idle' || stateName === 'run' || stateName === 'sprint' || stateName === 'victory_salute',
          state: stateName,
          moveProgress: step / 4,
          moveTimer: 0.5,
          fallTime: stateName === 'fall' ? 0.8 : 0,
          fallSeverity: stateName === 'fall' ? 0.85 : 0,
          desyncTimer: stateName === 'desync' ? 0.35 : 0,
          perfectVault: stateName === 'kong',
          vaultAnchor: null,
          runCycle: tNow * 9,
          squashX: 1,
          squashY: 1,
          speedRatio: 0.8,
          invulnTimer: 0
        };
        rig.update(p, 1 / 60, tNow, stateName === 'cork' ? 1 : 0);
        const anchors = rig.getAnchorPoints();
        assertFiniteVec3(anchors.chest, `${stateName} chest`);
        assertFiniteVec3(anchors.handL, `${stateName} handL`);
        assertFiniteVec3(anchors.handR, `${stateName} handR`);
        assertFiniteVec3(anchors.footL, `${stateName} footL`);
        assertFiniteVec3(anchors.footR, `${stateName} footR`);
        assertFiniteVec3(anchors.sashTip, `${stateName} sashTip`);
        if (ALL_7_MOVES.includes(stateName)) {
          vfx.emitTrail(anchors, p, stateName);
        }
        vfx.update(1 / 60, tNow, p, 0);
      }
    }
    vfx.emitMoveBurst(new THREE.Vector3(0, 2, -10), 'cork', true);
    vfx.emitDoves(new THREE.Vector3(0, 5, -10), 8);
    vfx.emitSyncWave(new THREE.Vector3(0, 5, -10));
    vfx.emitRelicPickup(new THREE.Vector3(0, 3, -10));
    vfx.emitUnlockWave(new THREE.Vector3(0, 3, -10));
    vfx.emitDesyncShards(new THREE.Vector3(0, 3, -10));
    vfx.emitFallWind(new THREE.Vector3(0, 3, -10), 0.85);
    vfx.emitDust(new THREE.Vector3(0, 2, -10), 6);
    vfx.emitLeaves(new THREE.Vector3(0, 2, -10), 12);
    vfx.update(1 / 60, tNow + 0.02, { x: 0, y: 2, z: -10 }, 0);
  }
});

// 16. BaboonSprites & AudioEngine headless safety
await test('BaboonSprites & AudioEngine support all 7 moves + v2.0 chimes cleanly in headless Node', () => {
  assert.ok(BaboonSprites, 'BaboonSprites missing');
  for (const id of ALL_7_MOVES) {
    const svg = BaboonSprites.getMoveIconSvg(id);
    assert.ok(typeof svg === 'string' && svg.includes('<svg'), `Invalid SVG for ${id}`);
  }
  assert.ok(BaboonSprites.getCrestSvg().includes('<svg'), 'Invalid Crest SVG');
  assert.ok(BaboonSprites.getFeatherSvg().includes('<svg'), 'Invalid Talisman SVG');
  assert.ok(BaboonSprites.getEagleSvg().includes('<svg'), 'Invalid Canopy Sight SVG');

  const audio = new AudioEngine();
  audio.unlock();
  audio.startAmbience('dawn');
  audio.setFlowIntensity(0.6);
  audio.playJump();
  audio.playLand(true);
  audio.playStep();
  for (const id of ALL_7_MOVES) audio.playMove(id, true);
  audio.playRelic();
  audio.playCheckpoint();
  audio.playEagleVision(true);
  audio.playSynchronize();
  audio.playLeapOfFaith();
  audio.playHayLand();
  audio.playDesync();
  audio.playUnlock();
  audio.playVictoryChord();
  audio.playLoreWhisper();
  audio.playCrumble();
  audio.toggleMute();
  assert.equal(typeof audio.isMuted(), 'boolean');
});

// 17. Virtual 360-degree analog joystick integration
await test('Engine3D.setJoystick(nx, ny) drives continuous 3D movement & respects deadzone', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  engine.loadLevel(0);
  engine.setUnlockAll(true);
  for (let i = 0; i < 6; i++) engine.update(1 / 60);
  const startZ = engine.getState().player.z;

  engine.setJoystick(0.03, -0.03);
  for (let i = 0; i < 6; i++) engine.update(1 / 60);
  assert.ok(Math.abs(engine.getState().player.vz) < 0.25, 'Deadzone should not accelerate player');

  engine.setJoystick(0, -1);
  for (let i = 0; i < 20; i++) engine.update(1 / 60);
  const afterFwd = engine.getState().player;
  assert.ok(afterFwd.z < startZ - 1.0, `Expected forward -Z motion (startZ=${startZ}, afterZ=${afterFwd.z})`);
  assert.ok(afterFwd.vz < -2.0, `Expected negative vz while pushing forward (vz=${afterFwd.vz})`);

  engine.triggerMove('kong');
  engine.update(1 / 60);
  assert.equal(engine.getState().player.state, 'kong');
  engine.setJoystick(0, 0);
});

// 18. Internationalization (EN / CA / ES) completeness, zero emojis, zero AC jargon, 7 moves & 3-act Girona lore
await test('i18n.js supports EN/CA/ES with key parity, zero emojis, zero AC jargon, 7 moves & 3-act lore', () => {
  assert.ok(I18N && Array.isArray(I18N.SUPPORTED), 'I18N.SUPPORTED missing');
  assert.deepEqual(Array.from(I18N.SUPPORTED), ['en', 'ca', 'es']);

  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const acJargonRe = /\b(assassin|assassí|asesino|animus|templar|templer|templario|brotherhood|germandat|hermandad|creed|credo)\b/i;
  const enKeys = Object.keys(I18N.STRINGS.en).sort();
  assert.ok(enKeys.length >= 80, `Expected >= 80 translation keys, got ${enKeys.length}`);

  for (const lang of ['en', 'ca', 'es']) {
    const dict = I18N.STRINGS[lang];
    assert.deepEqual(Object.keys(dict).sort(), enKeys, `Key parity mismatch for ${lang}`);
    for (const k of enKeys) {
      assert.ok(typeof dict[k] === 'string' && dict[k].trim().length > 0, `Empty translation ${lang}.${k}`);
      assert.ok(!emojiRe.test(dict[k]), `Emoji found in ${lang}.${k}: ${dict[k]}`);
      assert.ok(!acJargonRe.test(dict[k]), `AC jargon found in ${lang}.${k}: ${dict[k]}`);
    }
  }

  const events = [];
  const unsub = onLangChange((lang) => events.push(lang));

  setLang('ca');
  assert.equal(getLang(), 'ca');
  assert.equal(t('title.main'), 'CORREDOR DEL DOSSEL: BABUÍ');
  assert.equal(t('title.subtitle'), 'RUÏNES DELS QUATRE RIUS');
  assert.equal(t('callout.leapTitle'), 'SALT DEL DOSSEL');
  assert.equal(t('title.enterAnimus'), 'INICIAR LA CURSA');
  assert.equal(t('hud.movesCount', { done: 5, total: 7 }), '5/7 MOVS');

  setLang('es');
  assert.equal(getLang(), 'es');
  assert.equal(t('title.main'), 'CORREDOR DEL DOSEL: BABUINO');
  assert.equal(t('title.subtitle'), 'RUINAS DE LOS CUATRO RÍOS');
  assert.equal(t('callout.leapTitle'), 'SALTO DEL DOSEL');
  assert.equal(t('title.enterAnimus'), 'INICIAR LA CARRERA');

  setLang('en');
  assert.equal(getLang(), 'en');
  assert.equal(t('title.main'), 'CANOPY RUNNER: BABUINO');
  assert.equal(t('title.subtitle'), 'RUINS OF THE FOUR RIVERS');
  assert.equal(t('callout.leapTitle'), 'CANOPY PLUNGE');
  assert.equal(t('title.enterAnimus'), 'BEGIN THE RUN');

  assert.ok(events.includes('ca') && events.includes('es') && events.includes('en'), `Expected lang change notifications`);
  unsub();

  const expectedShort = {
    frontflip: 'Front Flip',
    sideflip: 'Side Flip',
    kong: 'Kong',
    reverse: 'Reverse',
    gainer: 'Gainer',
    cork: 'Cork',
    thief: 'Thief'
  };
  for (const lang of ['en', 'ca', 'es']) {
    setLang(lang);
    assert.equal(Object.keys(I18N.MOVE_TEXT[lang]).length, 7, `Expected 7 moves in MOVE_TEXT.${lang}`);
    for (const id of ALL_7_MOVES) {
      const m = getMoveText(id);
      assert.equal(m.shortName, expectedShort[id], `Universal move name changed for ${lang}.${id}`);
      assert.ok(m.creedTitle && m.description && m.tutorialTip, `Missing move metadata/tutorialTip for ${lang}.${id}`);
      assert.ok(!emojiRe.test(m.tutorialTip) && !acJargonRe.test(m.description), `Invalid text in move ${lang}.${id}`);
    }
    for (let i = 0; i < 3; i++) {
      const lv = getLevelText(i);
      assert.ok(lv.name && lv.subtitle && lv.cardTitle && lv.hudLabel && lv.seqBadge && lv.actBadge, `Missing chapter text ${lang}[${i}]`);
      assert.ok(Array.isArray(lv.briefLines) && lv.briefLines.length === 1, `Expected 1 concise briefLine for ${lang}[${i}]`);
      assert.ok(lv.epilogueQuote && lv.epilogueTitle && lv.epilogueBody, `Missing epilogue for ${lang}[${i}]`);
      assert.ok(lv.epilogueBody.length <= 130, `epilogueBody too long (${lv.epilogueBody.length} chars) for ${lang}[${i}]`);
      assert.ok(Array.isArray(lv.loreWhispers) && lv.loreWhispers.length === 4, `Expected 4 landmark loreWhispers for ${lang}[${i}]`);
      for (let w = 0; w < lv.loreWhispers.length; w++) {
        assert.ok(lv.loreWhispers[w].length <= 88, `loreWhisper too verbose (${lv.loreWhispers[w].length} chars) in ${lang}[${i}][${w}]`);
      }
      assert.ok(getLoreWhisper(i, `seq${i + 1}_lore_2`).length > 10, `getLoreWhisper failed for ${lang}[${i}]`);
      assert.ok(!acJargonRe.test(lv.epilogueBody) && !acJargonRe.test(lv.briefLines.join(' ')), `AC jargon found in ${lang}[${i}] lore`);
    }
  }
  setLang('en');
});

// 19. Desktop Camera Zoom clamp [0.75, 1.35] & dynamic distance scaling
await test('Engine3D setCameraZoom/addCameraZoom clamps [0.75, 1.35] and scales Chase & Side camera distance', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  engine.loadLevel(0);
  for (let i = 0; i < 12; i++) engine.update(1 / 60);
  const baseZ = engine.getState().camera.pos.z;

  assert.equal(engine.setCameraZoom(0.4), 0.75, 'Zoom must clamp at 0.75 min');
  for (let i = 0; i < 45; i++) engine.update(1 / 60);
  const nearZ = engine.getState().camera.pos.z;
  assert.ok(nearZ < baseZ - 1.0, `Expected closer chase camera at 0.75x (baseZ=${baseZ}, nearZ=${nearZ})`);

  assert.equal(engine.setCameraZoom(2.5), 1.35, 'Zoom must clamp at 1.35 max');
  for (let i = 0; i < 60; i++) engine.update(1 / 60);
  const farZ = engine.getState().camera.pos.z;
  assert.ok(farZ > baseZ + 1.5, `Expected farther chase camera at 1.35x (baseZ=${baseZ}, farZ=${farZ})`);

  assert.equal(engine.addCameraZoom(-0.35), 1.0, 'addCameraZoom(-0.35) should return to 1.0');
  assert.equal(engine.getState().camera.zoom, 1.0);
});

// 20. Dynamic Input-Mode Auto-Hide, W3C Gamepad API & Enhanced Mouse handlers
await test('Input-mode auto-hide, W3C Gamepad API & Mouse Left/Right-Drag + Wheel handlers are wired across src/*', () => {
  const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8');
  const hudSrc = fs.readFileSync(path.join(SRC_DIR, 'hud.js'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(SRC_DIR, 'styles.css'), 'utf8');

  // Input-mode auto-hide on html[data-input-mode]
  assert.ok(mainSrc.includes('dataset.inputMode'), 'main.js missing documentElement.dataset.inputMode');
  assert.ok(mainSrc.includes('detectInitialInputMode'), 'main.js missing detectInitialInputMode');
  assert.ok(mainSrc.includes('bindInputModeListeners'), 'main.js missing bindInputModeListeners');
  assert.ok(cssSrc.includes("html[data-input-mode='touch'] .ac-touch-controls"), 'styles.css missing touch-gated .ac-touch-controls');
  assert.ok(cssSrc.includes("html[data-input-mode='desktop'] .ac-joystick-pad"), 'styles.css missing desktop auto-hide for .ac-joystick-pad');
  assert.ok(cssSrc.includes("html[data-input-mode='gamepad'] .ac-touch-actions"), 'styles.css missing gamepad auto-hide for .ac-touch-actions');

  // Standard W3C Gamepad API + menu + 7-move keycap swap
  assert.ok(mainSrc.includes('navigator.getGamepads'), 'main.js missing navigator.getGamepads polling');
  assert.ok(mainSrc.includes('gamepadconnected'), 'main.js missing gamepadconnected listener');
  assert.ok(mainSrc.includes('GP_DEADZONE = 0.16'), 'main.js missing 0.16 stick deadzone');
  assert.ok(hudSrc.includes('GAMEPAD_MOVE_KEYS'), 'hud.js missing GAMEPAD_MOVE_KEYS mapping');
  assert.ok(hudSrc.includes("reverse: 'LB+RB'"), 'hud.js missing LB+RB gamepad keycap');
  assert.ok(hudSrc.includes('setInputMode(mode)'), 'hud.js missing setInputMode()');

  // Enhanced desktop mouse Left/Right-Drag + contextmenu + wheel zoom
  assert.ok(mainSrc.includes("'contextmenu'"), 'main.js missing canvas contextmenu suppression');
  assert.ok(mainSrc.includes('e.button !== 0 && e.button !== 2'), 'main.js missing Left + Right drag orbit');
  assert.ok(mainSrc.includes("'wheel'"), 'main.js missing mouse wheel camera zoom listener');

  // Localized gamepad connected callout across EN / CA / ES
  for (const lang of ['en', 'ca', 'es']) {
    setLang(lang);
    assert.ok(t('callout.gamepadConnectedTitle').length > 4, `Missing gamepadConnectedTitle in ${lang}`);
    assert.ok(t('controls.gamepadHeading').length > 4, `Missing gamepadHeading in ${lang}`);
  }
  setLang('en');
});

// 21. Canvas3DFallbackRenderer projects all 3 chapters & all 7 parkour moves with 0 NaNs & 0 negative arc radii
await test('Canvas3DFallbackRenderer renders all 3 chapters, Canopy Sight & all 7 moves with 0 NaNs and 0 negative radii', () => {
  let negRadiusCount = 0;
  let nonFiniteCallCount = 0;
  const checkFinite = (...nums) => {
    for (const n of nums) {
      if (typeof n !== 'number' || !Number.isFinite(n)) nonFiniteCallCount++;
    }
  };
  const makeGrad = () => ({ addColorStop: () => {} });
  const mockCtx = {
    save: () => {},
    restore: () => {},
    setTransform: (...a) => checkFinite(...a),
    createLinearGradient: (...a) => { checkFinite(...a); return makeGrad(); },
    createRadialGradient: (x0, y0, r0, x1, y1, r1) => {
      checkFinite(x0, y0, r0, x1, y1, r1);
      if (r0 < 0 || r1 < 0) negRadiusCount++;
      return makeGrad();
    },
    fillRect: (...a) => checkFinite(...a),
    beginPath: () => {},
    closePath: () => {},
    moveTo: (x, y) => checkFinite(x, y),
    lineTo: (x, y) => checkFinite(x, y),
    quadraticCurveTo: (cx, cy, x, y) => checkFinite(cx, cy, x, y),
    arc: (x, y, r, s, e) => { checkFinite(x, y, r, s, e); if (r < 0) negRadiusCount++; },
    ellipse: (x, y, rx, ry, rot, s, e) => { checkFinite(x, y, rx, ry, rot, s, e); if (rx < 0 || ry < 0) negRadiusCount++; },
    fill: () => {},
    stroke: () => {}
  };
  const mockCanvas = {
    width: 0,
    height: 0,
    style: {},
    getContext: (kind) => (kind === '2d' ? mockCtx : null)
  };

  const c3d = new Canvas3DFallbackRenderer(mockCanvas, { isMobile: true });
  c3d.setSize(844, 390, 3);
  assert.equal(c3d.dpr, 1.5, 'Mobile DPR should cap cleanly at 1.5');

  const engine = new Engine3D({ onEvent: () => {} });
  for (let lvl = 0; lvl < 3; lvl++) {
    engine.loadLevel(lvl);
    engine.setUnlockAll(true);
    for (let f = 0; f < 5; f++) engine.update(1 / 60);
    const st = engine.getState();
    c3d.setLevel(st.level);
    c3d.reset();
    c3d.update(1 / 60, lvl * 2.5, st);
    c3d.render(st, st.camera, lvl * 2.5);
    const stats = c3d.getLastFrameStats();
    assert.ok(stats.polyCount > 30, `Chapter ${lvl} rendered too few 3D primitives (${stats.polyCount})`);
    assert.ok(stats.projectedPoints > 80, `Chapter ${lvl} projected too few 3D points (${stats.projectedPoints})`);
    assert.equal(stats.nanCount, 0, `Chapter ${lvl} produced NaNs during projection`);

    // Also render with Canopy Sight active & Side camera
    engine.toggleEagleVision();
    engine.toggleCameraMode();
    for (let f = 0; f < 20; f++) engine.update(1 / 60);
    const stSideEv = engine.getState();
    c3d.render(stSideEv, stSideEv.camera, lvl * 2.5 + 0.5);
    assert.equal(c3d.getLastFrameStats().nanCount, 0, `Chapter ${lvl} side+EV produced NaNs`);
    engine.toggleEagleVision();
    engine.toggleCameraMode();
  }

  // Exercise all 7 moves + fall stages + synchronize + leap_of_faith + victory_salute + all VFX emitters
  engine.loadLevel(0);
  engine.setUnlockAll(true);
  const baseSt = engine.getState();
  c3d.setLevel(baseSt.level);
  const allStates = ['idle', 'run', 'sprint', 'jump', 'fall', 'desync', 'synchronize', 'leap_of_faith', 'victory_salute', ...ALL_7_MOVES];
  for (let idx = 0; idx < allStates.length; idx++) {
    const stName = allStates[idx];
    const p = baseSt.player;
    p.state = stName;
    p.moveProgress = 0.45;
    p.fallSeverity = stName === 'fall' ? 0.85 : 0;
    if (ALL_7_MOVES.includes(stName)) {
      c3d.emitMoveBurst({ x: p.x, y: p.y, z: p.z }, stName, stName === 'kong');
      c3d.emitTrail(null, p, stName);
    }
    c3d.update(1 / 60, idx * 0.25, baseSt);
    c3d.render(baseSt, baseSt.camera, idx * 0.25);
    assert.equal(c3d.getLastFrameStats().nanCount, 0, `State ${stName} produced NaNs`);
  }
  c3d.emitUnlockWave({ x: 0, y: 1, z: -6 });
  c3d.emitSyncWave({ x: 0, y: 1, z: -6 });
  c3d.emitDoves({ x: 0, y: 3, z: -6 }, 8);
  c3d.emitRelicPickup({ x: 0, y: 1, z: -6 });
  c3d.emitDust({ x: 0, y: 0, z: -6 }, 6);
  c3d.emitLeaves({ x: 0, y: 1, z: -6 }, 14);
  c3d.emitDesyncShards({ x: 0, y: 1, z: -6 });
  c3d.emitFallWind({ x: 0, y: 4, z: -6 }, 0.9);
  c3d.update(1 / 60, 5.0, baseSt);
  c3d.render(baseSt, baseSt.camera, 5.0);

  assert.equal(negRadiusCount, 0, `Detected ${negRadiusCount} negative arc/ellipse radii`);
  assert.equal(nonFiniteCallCount, 0, `Detected ${nonFiniteCallCount} non-finite canvas draw coordinates`);

  // Verify resilient WebGL + Canvas3D wiring in main.js & hud.js
  const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8');
  const hudSrc = fs.readFileSync(path.join(SRC_DIR, 'hud.js'), 'utf8');
  assert.ok(mainSrc.includes('WebGL1Renderer'), 'main.js missing Three.js WebGL1Renderer fallback');
  assert.ok(mainSrc.includes('replaceCanvasElement'), 'main.js missing fresh canvas swap on WebGL retry');
  assert.ok(mainSrc.includes('rendererMode'), 'main.js missing BC3D.rendererMode');
  assert.ok(mainSrc.includes('rendererInfo'), 'main.js missing BC3D.rendererInfo');
  assert.ok(hudSrc.includes('setRendererInfo'), 'hud.js missing setRendererInfo footer helper');
});

// 22. Spatial loreZones trigger cleanly in Engine3D & zero blocking briefing wall
await test('Spatial Girona landmark loreZones trigger once per run, reset on loadLevel, and Start skips briefing modal', () => {
  for (let lvlIdx = 0; lvlIdx < 3; lvlIdx++) {
    const events = [];
    const engine = new Engine3D({ onEvent: (type, payload) => events.push({ type, payload }) });
    engine.loadLevel(lvlIdx);
    const st = engine.getState();
    assert.ok(Array.isArray(st.level.loreZones) && st.level.loreZones.length === 4, `Chapter ${lvlIdx} must have 4 loreZones`);

    // Standing at spawn should NOT trigger any loreZone prematurely
    for (let f = 0; f < 4; f++) engine.update(1 / 60);
    assert.equal(events.filter((e) => e.type === 'lore').length, 0, `Chapter ${lvlIdx} triggered loreZone at spawn`);

    // Passing through each spatial loreZone emits 'lore' with source === 'landmark' exactly once
    for (let i = 0; i < st.level.loreZones.length; i++) {
      const lz = st.level.loreZones[i];
      assert.equal(lz.triggered, false, `loreZone ${lz.id} should start untriggered`);
      st.player.x = 0;
      st.player.z = lz.z;
      st.player.y = 10;
      st.player.vx = 0;
      st.player.vy = 0;
      st.player.vz = 0;
      st.player.state = 'run';
      engine.update(1 / 60);
      assert.equal(lz.triggered, true, `loreZone ${lz.id} did not mark triggered=true`);
    }

    const loreEvents = events.filter((e) => e.type === 'lore');
    assert.equal(loreEvents.length, 4, `Expected 4 landmark lore events in Chapter ${lvlIdx}, got ${loreEvents.length}`);
    for (const ev of loreEvents) {
      assert.equal(ev.payload.source, 'landmark', `Expected source==='landmark', got ${ev.payload.source}`);
    }

    // Re-running update on the same zone must NOT double-fire
    engine.update(1 / 60);
    assert.equal(events.filter((e) => e.type === 'lore').length, 4, `Duplicate lore event fired in Chapter ${lvlIdx}`);

    // Reloading resets triggered=false cleanly
    engine.loadLevel(lvlIdx);
    assert.ok(engine.getState().level.loreZones.every((lz) => lz.triggered === false), `loadLevel(${lvlIdx}) did not reset loreZones`);
  }

  // Verify zero blocking briefing overlay in main.js & hud.js
  const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8');
  const hudSrc = fs.readFileSync(path.join(SRC_DIR, 'hud.js'), 'utf8');
  assert.ok(!mainSrc.includes("setScreen('briefing'"), 'main.js must not enter blocking briefing screen');
  assert.ok(!hudSrc.includes('data-screen="briefing"'), 'hud.js must not render blocking briefing modal');
  assert.ok(hudSrc.includes('_pendingLore'), 'hud.js missing tutorial/whisper deferral guard');
});

// 23. Decorative pedestal hitboxes & solid stair undersides (no clipping through pedestals or jumping up through stairs)
await test('Decorative pedestals (braziers, shrines, checkpoints, La Lleona, lintel pillars) & stairs are true 3D solids', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  engine.loadLevel(0);
  engine.setUnlockAll(true);

  const props = engine.getPropColliders();
  const kinds = new Set(props.map((pr) => pr.kind));
  for (const expectedKind of ['brazier', 'shrine_base', 'shrine_shaft', 'checkpoint_base', 'checkpoint_shaft', 'lleona', 'lintel_pillar']) {
    assert.ok(kinds.has(expectedKind), `Missing prop collider kind '${expectedKind}' in Chapter I`);
  }

  // Test horizontal blocking AND standable top on every pedestal kind!
  const testKinds = ['brazier', 'shrine_base', 'checkpoint_base', 'lleona', 'lintel_pillar'];
  for (const k of testKinds) {
    const pr = props.find((item) => item.kind === k);
    assert.ok(pr, `Could not find prop collider '${k}'`);
    const st = engine.getState();
    const p = st.player;

    if (k === 'lintel_pillar') {
      // Lintel pillar frames the left (-X) rim of the causeway; walk left (-X) from the deck into its inner face
      p.x = pr.x + pr.w * 0.5 + 1.1;
      p.y = pr.y + 0.05;
      p.z = pr.z;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.grounded = true;
      p.state = 'run';
      p.activeMove = null;

      engine.setInput('left', true);
      for (let f = 0; f < 35; f++) engine.update(1 / 60);
      engine.setInput('left', false);

      const minAllowedX = pr.x + pr.w * 0.5 + 0.36 - 0.04;
      assert.ok(
        p.x >= minAllowedX,
        `Player clipped horizontally into ${k} pillar (x=${p.x.toFixed(3)}, expected >= ${minAllowedX.toFixed(3)})`
      );
      continue;
    }

    // Approach from +Z side horizontally into the pedestal center
    p.x = pr.x;
    p.y = pr.y + 0.05;
    p.z = pr.z + pr.d * 0.5 + 1.1;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = true;
    p.state = 'run';
    p.activeMove = null;

    engine.setInput('forward', true);
    for (let f = 0; f < 35; f++) engine.update(1 / 60);
    engine.setInput('forward', false);

    const minAllowedZ = pr.z + pr.d * 0.5 + 0.36 - 0.04;
    assert.ok(
      p.z >= minAllowedZ,
      `Player clipped horizontally into ${k} pedestal (z=${p.z.toFixed(3)}, expected >= ${minAllowedZ.toFixed(3)})`
    );

    // Drop cleanly onto top of pedestal (except tall shafts topped by upper obelisk)
    if (k === 'brazier' || k === 'lleona') {
      p.x = pr.x;
      p.z = pr.z;
      p.y = pr.y + pr.h + 0.35;
      p.vx = 0;
      p.vy = -1.0;
      p.vz = 0;
      p.grounded = false;
      for (let f = 0; f < 20; f++) engine.update(1 / 60);
      assert.ok(p.grounded, `Player failed to land on top of ${k} pedestal`);
      assert.ok(
        Math.abs(p.y - (pr.y + pr.h)) < 0.06,
        `Player Y on ${k} top mismatch (y=${p.y.toFixed(3)}, expected ${(pr.y + pr.h).toFixed(3)})`
      );
    }
  }

  // Verify ALL beams/stairs across ALL 3 chapters block upward jumps from underneath (both standard Jump & high-vy Reverse)
  for (let lvlIdx = 0; lvlIdx < 3; lvlIdx++) {
    engine.loadLevel(lvlIdx);
    engine.setUnlockAll(true);
    const lvl = engine.getState().level;
    const timberStairs = (lvl.beams || []).filter((b) => b.kind === 'timber');
    assert.ok(timberStairs.length >= 3, `Chapter ${lvlIdx} should have >= 3 timber Spire Ascent stairs`);

    // Confirm consecutive timber stairs have non-overlapping Z footprints so climbing never snags on an overhang
    for (let i = 1; i < timberStairs.length; i++) {
      const prev = timberStairs[i - 1];
      const curr = timberStairs[i];
      const prevMinZ = prev.z - prev.d * 0.5;
      const currMaxZ = curr.z + curr.d * 0.5;
      assert.ok(
        currMaxZ <= prevMinZ + 0.01,
        `Chapter ${lvlIdx} stairs ${i - 1} & ${i} overlap in Z (${currMaxZ} > ${prevMinZ})`
      );
    }

    // Stand directly underneath every beam/stair with walkable headroom and jump straight up at both normal & high vy!
    const effH = CFG.PLAYER_HEIGHT;
    const playerR = CFG.PLAYER_RADIUS;
    for (const b of lvl.beams) {
      const botY = b.y - b.h;
      const underSolid = (lvl.solids || []).find(
        (s) =>
          b.x >= s.x - s.w * 0.5 &&
          b.x <= s.x + s.w * 0.5 &&
          b.z >= s.z - s.d * 0.5 &&
          b.z <= s.z + s.d * 0.5 &&
          s.y < b.y
      );
      const minSafeY = underSolid ? underSolid.y : botY - effH - 1.5;

      if (botY - minSafeY < effH - 0.05) {
        // Low bottom stair (< player height above base deck): cannot walk into/under it horizontally
        const p = engine.getState().player;
        p.x = b.x;
        p.y = minSafeY;
        p.z = b.z + b.d * 0.5 + 1.1;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.grounded = true;
        p.state = 'run';
        p.activeMove = null;
        engine.setInput('forward', true);
        for (let f = 0; f < 30; f++) engine.update(1 / 60);
        engine.setInput('forward', false);
        assert.ok(
          p.z >= b.z + b.d * 0.5 + playerR - 0.04,
          `Chapter ${lvlIdx} low stair at z=${b.z} let player clip underneath horizontally (z=${p.z.toFixed(3)})`
        );
        continue;
      }

      for (const jumpVy of [13.0, 16.8]) {
        const p = engine.getState().player;
        p.x = b.x;
        p.z = b.z;
        p.y = Math.max(minSafeY, botY - effH - 0.22);
        p.vx = 0;
        p.vy = jumpVy;
        p.vz = 0;
        p.grounded = false;
        p.state = 'jump';
        p.activeMove = null;

        let passedThrough = false;
        for (let f = 0; f < 18; f++) {
          engine.update(1 / 60);
          if (p.y + effH > botY + 0.05 && p.y < b.y) {
            passedThrough = true;
            break;
          }
          if (p.y >= b.y - 0.02) {
            passedThrough = true;
            break;
          }
        }
        assert.equal(
          passedThrough,
          false,
          `Chapter ${lvlIdx} beam at z=${b.z} allowed jump pass-through from underneath (vy=${jumpVy}, final y=${p.y.toFixed(2)}, botY=${botY.toFixed(2)})`
        );
      }
    }

    // Verify full step-by-step climbing of the staggered Spire Ascent staircase all the way to the summit!
    const baseSolid = lvl.solids.find((s) => Math.abs(s.z - timberStairs[0].z) <= s.d * 0.5 + 1);
    const summitSolid = lvl.solids.find(
      (s) => s.y > timberStairs[timberStairs.length - 1].y && Math.abs(s.z - timberStairs[timberStairs.length - 1].z) < 10
    );
    assert.ok(baseSolid && summitSolid, `Chapter ${lvlIdx} missing Spire base or summit solid`);
    const p = engine.getState().player;
    p.x = 0;
    p.y = baseSolid.y;
    p.z = timberStairs[0].z + 2.2;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = true;
    p.state = 'idle';
    p.activeMove = null;

    const climbTargets = [...timberStairs, summitSolid];
    for (let tIdx = 0; tIdx < climbTargets.length; tIdx++) {
      const target = climbTargets[tIdx];
      engine.setInput('forward', true);
      engine.setInput('jump', true);
      let landed = false;
      for (let f = 0; f < 90; f++) {
        if (f === 22) engine.setInput('jump', false);
        if (p.z <= target.z) engine.setInput('forward', false);
        engine.update(1 / 60);
        if (p.grounded && Math.abs(p.y - target.y) < 0.08 && Math.abs(p.z - target.z) <= target.d * 0.5 + 0.4) {
          landed = true;
          break;
        }
      }
      engine.setInput('forward', false);
      engine.setInput('jump', false);
      for (let s = 0; s < 4; s++) engine.update(1 / 60);
      assert.ok(landed, `Chapter ${lvlIdx} failed to climb Spire step ${tIdx} (y=${p.y.toFixed(2)}, target y=${target.y})`);
    }
  }
});

// 24. Build outputs & Network-First SW v10 verification (if built)
if (fs.existsSync(ASSETS_BUNDLE) && fs.existsSync(DIST_HTML)) {
  await test('GitHub Pages assets, Network-First sw.js v10 & 100% offline dist HTML are valid', () => {
    const swSrc = fs.readFileSync(SW_JS, 'utf8');
    assert.ok(swSrc.includes('babuino-3d-v10'), 'sw.js missing babuino-3d-v10 cache name');
    assert.ok(swSrc.includes('networkFirst'), 'sw.js missing Network-First handler');
    assert.ok(swSrc.includes('./assets/bundle.js?v=26'), 'sw.js missing ./assets/bundle.js?v=26');

    const indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
    assert.ok(indexHtml.includes('viewport-fit=cover'), 'index.html missing viewport-fit=cover');
    assert.ok(indexHtml.includes('data:image/svg+xml'), 'index.html missing inline SVG favicon');
    assert.ok(indexHtml.includes('./assets/styles.css?v=26'), 'index.html missing ./assets/styles.css?v=26');
    assert.ok(indexHtml.includes('./assets/bundle.js?v=26'), 'index.html missing ./assets/bundle.js?v=26');

    assert.ok(fs.existsSync(ASSETS_CSS), 'Missing assets/styles.css');
    const bundleJs = fs.readFileSync(ASSETS_BUNDLE, 'utf8');
    assert.ok(bundleJs.length > 50_000, 'assets/bundle.js suspiciously small');
    assert.ok(bundleJs.includes('BC3D'), 'assets/bundle.js missing BC3D handle');
    assert.ok(bundleJs.includes('CANOPY RUNNER: BABUINO'), 'assets/bundle.js missing new original title');
    assert.ok(bundleJs.includes('GAMEPAD CONNECTED'), 'assets/bundle.js missing Gamepad Connected callout');

    const distHtml = fs.readFileSync(DIST_HTML, 'utf8');
    assert.ok(distHtml.includes('viewport-fit=cover'), 'dist HTML missing viewport-fit=cover');
    assert.ok(distHtml.includes('data:image/svg+xml'), 'dist HTML missing inline SVG favicon');
    assert.ok(!/<(?:link|script)[^>]+(?:href|src)\s*=\s*["']https?:/i.test(distHtml), 'dist HTML loads external script/stylesheet');
  });
}

console.log(`\nSummary: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) {
  process.exit(1);
}
