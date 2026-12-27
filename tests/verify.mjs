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
const DIST_HTML = path.join(ROOT, 'dist', 'babuino-creed-3d.html');

const JS_FILES = [
  'config.js',
  'i18n.js',
  'levels.js',
  'baboon3d.js',
  'sprites.js',
  'world3d.js',
  'vfx3d.js',
  'engine3d.js',
  'audio.js',
  'hud.js',
  'main.js'
];

const ALL_8_MOVES = [
  'backflip',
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

console.log('\n=== Creed of the Canopy 3D: Babuino — Automated Verification ===\n');

// 1. Syntax check all 11 src/*.js files
await test('All 11 src/*.js modules exist and pass node --check', () => {
  for (const file of JS_FILES) {
    const full = path.join(SRC_DIR, file);
    assert.ok(fs.existsSync(full), `Missing file: src/${file}`);
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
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

const { CFG, MOVES, MOVE_ORDER, KEY_TO_MOVE, PALETTES } = configMod;
const { I18N, t, getLang, setLang, onLangChange, getMoveText, getLevelText } = i18nMod;
const { LEVELS, cloneLevel, validateLevels } = levelsMod;
const { Engine3D } = engineMod;
const { BaboonRig3D } = baboonMod;
const { BaboonSprites } = spritesMod;
const { AudioEngine } = audioMod;
const { VFX3D } = vfxMod;

// 3. Config contract
await test('config.js defines CFG, all 8 MOVES, KEY_TO_MOVE, and 4 PALETTES', () => {
  assert.ok(CFG && CFG.GRAVITY > 0 && CFG.VAULT_RANGE > 0, 'Invalid CFG');
  assert.deepEqual(Array.from(MOVE_ORDER), ALL_8_MOVES);

  const expectedKeys = {
    backflip: ['1', 'Q'],
    frontflip: ['2', 'Z'],
    sideflip: ['3', 'X'],
    kong: ['4', 'K'],
    reverse: ['5', 'R'],
    gainer: ['6', 'G'],
    cork: ['7', 'C'],
    thief: ['8', 'T']
  };

  for (const id of ALL_8_MOVES) {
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

// 4. Levels & physics reachability validation
await test('levels.js has 3 sequences and validateLevels().ok === true', () => {
  assert.equal(LEVELS.length, 3, 'Expected 3 sequences');
  const res = validateLevels();
  assert.ok(res && res.ok === true, `validateLevels() failed: ${JSON.stringify(res && res.issues)}`);
  for (let i = 0; i < 3; i++) {
    const lv = cloneLevel(i);
    assert.ok(lv.solids && lv.solids.length >= 6, `Level ${i} needs solids`);
    assert.ok(lv.vaults && lv.vaults.length >= 3, `Level ${i} needs vaults`);
    assert.ok(lv.relics && lv.relics.length >= 5, `Level ${i} needs relics`);
    assert.ok(lv.viewpoint, `Level ${i} missing viewpoint`);
  }
});

// 5. All 3 levels load & settle cleanly in Engine3D
await test('All 3 sequences load cleanly in Engine3D and settle grounded on spawn solid', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  for (let i = 0; i < 3; i++) {
    engine.loadLevel(i);
    for (let f = 0; f < 12; f++) engine.update(1 / 60);
    const st = engine.getState();
    assert.equal(st.levelIndex, i);
    assert.ok(st.player, `Level ${i} missing player`);
    assert.ok(st.player.grounded, `Level ${i} player not grounded after spawn`);
    assertFiniteVec3(st.player, `Level ${i} player pos`);
    assertFiniteVec3(st.camera.pos, `Level ${i} camera pos`);
    assertFiniteVec3(st.camera.lookAt, `Level ${i} camera lookAt`);
  }
});

// 6. All 8 3D parkour moves trigger cleanly
await test('All 8 3D parkour moves mutate 3D velocity, state, score, and mastery', () => {
  for (const moveId of ALL_8_MOVES) {
    const events = [];
    const engine = new Engine3D({
      onEvent: (type, payload) => events.push({ type, payload })
    });
    engine.loadLevel(0);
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

// 7. 3D Vault detection & Perfect Vault bonus
await test('3D vault detection locks nearVault and awards Perfect Vault on kong/thief/reverse', () => {
  for (const moveId of ['kong', 'thief', 'reverse']) {
    const events = [];
    const engine = new Engine3D({
      onEvent: (type, payload) => events.push({ type, payload })
    });
    engine.loadLevel(0);
    const st0 = engine.getState();
    const vault = st0.level.vaults[0];
    assert.ok(vault, 'Level 0 missing vault');

    // Place baboon right in front (+Z side, facing -Z) of vault flush on supporting solid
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

// 8. Smart Vault contextual trigger
await test('triggerSmartVault() triggers contextual vault move near a vault', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);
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

// 9. Dual 3D Camera Modes & pointer orbit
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

// 10. Eagle Vision smooth interpolation
await test('Eagle Vision toggles on/off and smoothly interpolates 0 -> 1 -> 0', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);

  assert.equal(getEagleVision(engine.getState()), 0);
  engine.toggleEagleVision();
  for (let i = 0; i < 30; i++) engine.update(1 / 60);
  assert.ok(getEagleVision(engine.getState()) > 0.85, `Eagle Vision did not ramp up (got ${getEagleVision(engine.getState())})`);

  engine.toggleEagleVision();
  for (let i = 0; i < 30; i++) engine.update(1 / 60);
  assert.ok(getEagleVision(engine.getState()) < 0.15, `Eagle Vision did not ramp down (got ${getEagleVision(engine.getState())})`);
  assert.ok(events.filter((e) => e.type === 'eagle_vision').length >= 2, 'Expected 2 eagle_vision events');
});

// 11. Viewpoint Sync + 360 orbit + Leap of Faith into Hay Bed
await test('Viewpoint Synchronization & Leap of Faith into Hay Bed completes sequence', () => {
  const events = [];
  const engine = new Engine3D({
    onEvent: (type, payload) => events.push({ type, payload })
  });
  engine.loadLevel(0);
  const st0 = engine.getState();
  const vp = st0.level.viewpoint;
  assert.ok(vp, 'Level 0 missing viewpoint');

  // Position baboon on the Eagle Perch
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

  // Step through 2.6s 360-degree camera orbit & verify camera sweeps around perch
  let minCamX = Infinity;
  let maxCamX = -Infinity;
  for (let i = 0; i < 168; i++) {
    engine.update(1 / 60);
    const camPos = engine.getState().camera.pos;
    if (camPos.x < minCamX) minCamX = camPos.x;
    if (camPos.x > maxCamX) maxCamX = camPos.x;
  }
  assert.ok(maxCamX - minCamX > 6, `Viewpoint sync camera did not orbit 360° (spanX=${(maxCamX - minCamX).toFixed(2)})`);

  // Leap forward (-Z) off the perch toward the Hay Bed
  engine.setInput('forward', true);
  engine.setInput('jump', true);
  for (let i = 0; i < 10; i++) engine.update(1 / 60);
  engine.setInput('jump', false);

  for (let i = 0; i < 280; i++) {
    engine.update(1 / 60);
    if (events.some((e) => e.type === 'level_complete')) break;
  }

  assert.ok(events.some((e) => e.type === 'leap_of_faith'), `Expected leap_of_faith (got: ${events.map((e) => e.type).join(', ')})`);
  assert.ok(events.some((e) => e.type === 'hay_land'), `Expected hay_land (got: ${events.map((e) => e.type).join(', ')})`);
  assert.ok(events.some((e) => e.type === 'level_complete'), `Expected level_complete (got: ${events.map((e) => e.type).join(', ')})`);
});

// 12. BaboonRig3D & VFX3D headless Three.js integrity (zero NaNs across all states)
await test('BaboonRig3D & VFX3D run all 8 moves in Three.js without NaNs', () => {
  const scene = new THREE.Scene();
  const rig = new BaboonRig3D();
  assert.ok(rig.group instanceof THREE.Object3D, 'rig.group missing');
  assert.ok(rig.worldClothGroup instanceof THREE.Object3D, 'rig.worldClothGroup missing');
  scene.add(rig.group);
  scene.add(rig.worldClothGroup);

  const vfx = new VFX3D(scene);
  rig.reset(0, 2, -5);

  const states = ['idle', 'run', 'sprint', 'jump', 'fall', 'synchronize', 'leap_of_faith', 'hay_land', ...ALL_8_MOVES];
  let t = 0;
  for (const stateName of states) {
    for (let step = 0; step <= 4; step++) {
      t += 1 / 60;
      const p = {
        x: 0,
        y: 2 + Math.sin(step),
        z: -5 - t * 4,
        vx: 0,
        vy: 3,
        vz: -8,
        yaw: 0,
        grounded: stateName === 'idle' || stateName === 'run' || stateName === 'sprint',
        state: stateName,
        moveProgress: step / 4,
        moveTimer: 0.5,
        perfectVault: stateName === 'kong',
        vaultAnchor: null,
        runCycle: t * 9,
        squashX: 1,
        squashY: 1,
        speedRatio: 0.8,
        invulnTimer: 0
      };
      rig.update(p, 1 / 60, t, stateName === 'cork' ? 1 : 0);
      const anchors = rig.getAnchorPoints();
      assertFiniteVec3(anchors.chest, `${stateName} chest`);
      assertFiniteVec3(anchors.handL, `${stateName} handL`);
      assertFiniteVec3(anchors.handR, `${stateName} handR`);
      assertFiniteVec3(anchors.footL, `${stateName} footL`);
      assertFiniteVec3(anchors.footR, `${stateName} footR`);
      assertFiniteVec3(anchors.sashTip, `${stateName} sashTip`);
      if (ALL_8_MOVES.includes(stateName)) {
        vfx.emitTrail(anchors, p, stateName);
      }
      vfx.update(1 / 60, t, p, 0);
    }
  }
  vfx.emitMoveBurst(new THREE.Vector3(0, 2, -10), 'cork', true);
  vfx.emitDoves(new THREE.Vector3(0, 5, -10), 8);
  vfx.emitSyncWave(new THREE.Vector3(0, 5, -10));
  vfx.emitRelicPickup(new THREE.Vector3(0, 3, -10));
  vfx.emitDust(new THREE.Vector3(0, 2, -10), 6);
  vfx.emitLeaves(new THREE.Vector3(0, 2, -10), 12);
  vfx.update(1 / 60, t + 0.02, { x: 0, y: 2, z: -10 }, 0);
});

// 13. BaboonSprites zero-emoji inline SVGs
await test('BaboonSprites provides valid inline SVG icons with zero emojis', () => {
  assert.ok(BaboonSprites, 'BaboonSprites missing');
  for (const id of ALL_8_MOVES) {
    const svg = BaboonSprites.getMoveIconSvg(id);
    assert.ok(typeof svg === 'string' && svg.includes('<svg'), `Invalid SVG for ${id}`);
  }
  assert.ok(BaboonSprites.getCrestSvg().includes('<svg'), 'Invalid Crest SVG');
  assert.ok(BaboonSprites.getFeatherSvg().includes('<svg'), 'Invalid Feather SVG');
  assert.ok(BaboonSprites.getEagleSvg().includes('<svg'), 'Invalid Eagle SVG');
});

// 14. AudioEngine headless safety
await test('AudioEngine runs safely without AudioContext in headless Node', () => {
  const audio = new AudioEngine();
  audio.unlock();
  audio.startAmbience('dawn');
  audio.setFlowIntensity(0.6);
  audio.playJump();
  audio.playLand(true);
  audio.playStep();
  for (const id of ALL_8_MOVES) audio.playMove(id, true);
  audio.playRelic();
  audio.playEagleVision(true);
  audio.playSynchronize();
  audio.playLeapOfFaith();
  audio.playHayLand();
  audio.playDesync();
  audio.toggleMute();
  assert.equal(typeof audio.isMuted(), 'boolean');
});

// 14b. Virtual 360-degree analog joystick integration
await test('Engine3D.setJoystick(nx, ny) drives continuous 3D movement & respects deadzone', () => {
  const engine = new Engine3D({ onEvent: () => {} });
  engine.loadLevel(0);
  for (let i = 0; i < 6; i++) engine.update(1 / 60);
  const startZ = engine.getState().player.z;

  // Deadzone should keep player stationary
  engine.setJoystick(0.03, -0.03);
  for (let i = 0; i < 6; i++) engine.update(1 / 60);
  assert.ok(Math.abs(engine.getState().player.vz) < 0.25, 'Deadzone should not accelerate player');

  // Pushing joystick forward (ny = -1) moves forward along -Z
  engine.setJoystick(0, -1);
  for (let i = 0; i < 20; i++) engine.update(1 / 60);
  const afterFwd = engine.getState().player;
  assert.ok(afterFwd.z < startZ - 1.0, `Expected forward -Z motion (startZ=${startZ}, afterZ=${afterFwd.z})`);
  assert.ok(afterFwd.vz < -2.0, `Expected negative vz while pushing forward (vz=${afterFwd.vz})`);

  // Triggering a parkour move while joystick stays held does not zero joystick
  engine.triggerMove('kong');
  engine.update(1 / 60);
  assert.equal(engine.getState().player.state, 'kong');
  engine.setJoystick(0, 0);
});

// 14c. Internationalization (EN / CA / ES) completeness, zero emojis, interpolation & subscribers
await test('i18n.js supports EN/CA/ES with full key parity, zero emojis, moves/levels & live subscribers', () => {
  assert.ok(I18N && Array.isArray(I18N.SUPPORTED), 'I18N.SUPPORTED missing');
  assert.deepEqual(Array.from(I18N.SUPPORTED), ['en', 'ca', 'es']);

  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const enKeys = Object.keys(I18N.STRINGS.en).sort();
  assert.ok(enKeys.length >= 60, `Expected >= 60 translation keys, got ${enKeys.length}`);

  for (const lang of ['en', 'ca', 'es']) {
    const dict = I18N.STRINGS[lang];
    assert.deepEqual(Object.keys(dict).sort(), enKeys, `Key parity mismatch for ${lang}`);
    for (const k of enKeys) {
      assert.ok(typeof dict[k] === 'string' && dict[k].trim().length > 0, `Empty translation ${lang}.${k}`);
      assert.ok(!emojiRe.test(dict[k]), `Emoji found in ${lang}.${k}: ${dict[k]}`);
    }
  }

  const events = [];
  const unsub = onLangChange((lang) => events.push(lang));

  setLang('ca');
  assert.equal(getLang(), 'ca');
  assert.equal(t('title.main'), 'EL CREDO DEL DOSSEL 3D');
  assert.equal(t('callout.leapTitle'), 'SALT DE FE');
  assert.equal(t('callout.leapSub'), 'Res és veritat · Tot està permès');
  assert.equal(t('title.enterAnimus'), "ENTRAR A L'ANIMUS 3D");
  assert.equal(t('title.installApp'), 'INSTAL·LAR APP');
  assert.equal(t('hud.movesCount', { done: 5, total: 8 }), '5/8 MOVS');

  setLang('es');
  assert.equal(getLang(), 'es');
  assert.equal(t('title.main'), 'EL CREDO DEL DOSEL 3D');
  assert.equal(t('callout.leapTitle'), 'SALTO DE FE');
  assert.equal(t('callout.leapSub'), 'Nada es verdad · Todo está permitido');
  assert.equal(t('title.enterAnimus'), 'ENTRAR EN EL ANIMUS 3D');
  assert.equal(t('title.installApp'), 'INSTALAR APP');

  setLang('en');
  assert.equal(getLang(), 'en');
  assert.equal(t('title.main'), 'CREED OF THE CANOPY 3D');
  assert.equal(t('callout.leapTitle'), 'LEAP OF FAITH');
  assert.equal(t('callout.leapSub'), 'Nothing is true · Everything is permitted');

  assert.ok(events.includes('ca') && events.includes('es') && events.includes('en'), `Expected lang change notifications, got ${JSON.stringify(events)}`);
  unsub();

  // Verify all 8 moves & 3 sequences across all 3 languages (universal move names preserved)
  const expectedShort = {
    backflip: 'Backflip',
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
    for (const id of ALL_8_MOVES) {
      const m = getMoveText(id);
      assert.equal(m.shortName, expectedShort[id], `Universal move name changed for ${lang}.${id}`);
      assert.ok(m.creedTitle && m.description, `Missing move metadata for ${lang}.${id}`);
      assert.ok(!emojiRe.test(m.creedTitle) && !emojiRe.test(m.description), `Emoji found in move ${lang}.${id}`);
    }
    for (let i = 0; i < 3; i++) {
      const lv = getLevelText(i);
      assert.ok(lv.name && lv.subtitle && lv.cardTitle && lv.hudLabel && lv.seqBadge, `Missing level text ${lang}[${i}]`);
      assert.ok(!emojiRe.test(lv.name) && !emojiRe.test(lv.subtitle), `Emoji found in level ${lang}[${i}]`);
    }
  }
  setLang('en');
});

// 15. Build outputs verification (if built)
if (fs.existsSync(ASSETS_BUNDLE) && fs.existsSync(DIST_HTML)) {
  await test('GitHub Pages assets & 100% offline dist/babuino-creed-3d.html are valid', () => {
    const indexHtml = fs.readFileSync(INDEX_HTML, 'utf8');
    assert.ok(indexHtml.includes('viewport-fit=cover'), 'index.html missing viewport-fit=cover');
    assert.ok(indexHtml.includes('data:image/svg+xml'), 'index.html missing inline SVG favicon');
    assert.ok(indexHtml.includes('./assets/styles.css'), 'index.html missing ./assets/styles.css');
    assert.ok(indexHtml.includes('./assets/bundle.js'), 'index.html missing ./assets/bundle.js');

    assert.ok(fs.existsSync(ASSETS_CSS), 'Missing assets/styles.css');
    const bundleJs = fs.readFileSync(ASSETS_BUNDLE, 'utf8');
    assert.ok(bundleJs.length > 50_000, 'assets/bundle.js suspiciously small');
    assert.ok(bundleJs.includes('BC3D'), 'assets/bundle.js missing BC3D handle');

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
