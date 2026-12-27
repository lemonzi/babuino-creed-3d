import * as THREE from 'three';
import { CFG, MOVES, MOVE_ORDER, KEY_TO_MOVE, PALETTES } from './config.js';
import { LEVELS } from './levels.js';
import { BaboonRig3D } from './baboon3d.js';
import { World3D } from './world3d.js';
import { VFX3D } from './vfx3d.js';
import { Engine3D } from './engine3d.js';
import { AudioEngine } from './audio.js';
import { HUD } from './hud.js';
import { I18N, t, getLang, setLang, onLangChange, getMoveText, getLevelText } from './i18n.js';

const MOVE_CODE_MAP = {
  Digit1: 'backflip',
  Numpad1: 'backflip',
  KeyQ: 'backflip',
  Digit2: 'frontflip',
  Numpad2: 'frontflip',
  KeyZ: 'frontflip',
  Digit3: 'sideflip',
  Numpad3: 'sideflip',
  KeyX: 'sideflip',
  Digit4: 'kong',
  Numpad4: 'kong',
  KeyK: 'kong',
  Digit5: 'reverse',
  Numpad5: 'reverse',
  KeyR: 'reverse',
  Digit6: 'gainer',
  Numpad6: 'gainer',
  KeyG: 'gainer',
  Digit7: 'cork',
  Numpad7: 'cork',
  KeyC: 'cork',
  Digit8: 'thief',
  Numpad8: 'thief',
  KeyT: 'thief'
};

const SCROLL_BLOCK_CODES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'Tab',
  'Backspace'
]);

const _tmpVec = new THREE.Vector3();

let canvas = null;
let hudRoot = null;
let renderer = null;
let scene = null;
let camera = null;
let world = null;
let baboon = null;
let vfx = null;
let engine = null;
let audio = null;
let hud = null;

let viewW = 1280;
let viewH = 720;
let isMobile = false;
let contextLost = false;
let builtLevelIndex = -1;
let deferredInstallPrompt = null;
let screenMode = 'title'; // 'title' | 'playing' | 'pause' | 'complete'
let selectedLevel = 0;
let rafId = 0;
let lastTs = 0;
let animTime = 0;
let trailAccum = 0;
let pendingComplete = false;
let completeTimer = 0;
const keysDown = Object.create(null);

// Smooth left-mouse-drag camera orbit state
let isOrbitDragging = false;
let orbitPointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;

function detectMobile() {
  if (typeof window === 'undefined') return false;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const touch = (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
  const w = window.innerWidth || viewW || 1280;
  const h = window.innerHeight || viewH || 720;
  return !!(coarse || touch || Math.min(w, h) < 760);
}

function syncDocumentTitle() {
  if (typeof document === 'undefined') return;
  const titleText = t('docTitle');
  document.title = titleText;
  if (canvas) {
    canvas.setAttribute('aria-label', titleText);
  }
}

function escapeHtmlBasic(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderWebGLFallback() {
  if (!hudRoot) return;
  syncDocumentTitle();
  const fallback2dUrl = 'https://lemonzi.github.io/babuino-creed/';
  hudRoot.innerHTML =
    '<section class="ac-overlay ac-title-overlay" style="display:flex;background:#090d11;pointer-events:auto;">' +
      '<div class="ac-bevel ac-title-card" style="max-width:460px;">' +
        '<div class="ac-bevel-body ac-title-body" style="text-align:center;gap:14px;">' +
          '<h1 class="ac-main-title">' + escapeHtmlBasic(t('title.main')) + '</h1>' +
          '<p style="color:#d6cfc2;font-size:13px;line-height:1.5;margin:0;">' +
            escapeHtmlBasic(t('webgl.unavailable')) +
          '</p>' +
          '<div class="ac-cta-row">' +
            '<a class="ac-btn-primary" href="' + fallback2dUrl + '" style="text-decoration:none;display:inline-block;">' +
              '<span class="ac-btn-primary-inner">' + escapeHtmlBasic(t('webgl.play2d')) + '</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
}

function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || typeof location === 'undefined') return;
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!isSecure) return;
  try {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  } catch (_e) {
    // Safe silent fallback
  }
}

function unlockAudio() {
  if (audio && typeof audio.unlock === 'function') {
    try {
      audio.unlock();
    } catch (_e) {
      // Safe fallback in headless/restricted audio contexts
    }
  }
}

function clearInputs() {
  for (const k of Object.keys(keysDown)) {
    delete keysDown[k];
  }
  isOrbitDragging = false;
  orbitPointerId = null;
  if (engine && typeof engine.setInput === 'function') {
    engine.setInput('forward', false);
    engine.setInput('back', false);
    engine.setInput('left', false);
    engine.setInput('right', false);
    engine.setInput('jump', false);
    engine.setInput('vault', false);
  }
  if (engine && typeof engine.setJoystick === 'function') {
    engine.setJoystick(0, 0);
  }
}

function getEagleVisionValue(state) {
  if (!state) return 0;
  if (typeof state.eagleVision === 'number') return state.eagleVision;
  if (state.player && typeof state.player.eagleVision === 'number') return state.player.eagleVision;
  return 0;
}

function getCurrentState() {
  const st = engine && typeof engine.getState === 'function' ? engine.getState() : {};
  st.screenMode = screenMode;
  st.selectedLevel = selectedLevel;
  st.muted = audio && typeof audio.isMuted === 'function' ? audio.isMuted() : false;
  return st;
}

function extractEventPos(payload, state) {
  const p = payload || {};
  const player = p.player || (state && state.player) || { x: 0, y: 0, z: 0 };
  if (p.pos && typeof p.pos.x === 'number') {
    return new THREE.Vector3(p.pos.x, p.pos.y, p.pos.z);
  }
  const x = typeof p.x === 'number' ? p.x : (player.x || 0);
  const y = typeof p.y === 'number' ? p.y : (player.y || 0);
  const z = typeof p.z === 'number' ? p.z : (player.z || 0);
  return new THREE.Vector3(x, y, z);
}

function setScreen(mode, data) {
  if (mode !== 'title' && mode !== 'playing' && mode !== 'pause' && mode !== 'complete') {
    return;
  }
  screenMode = mode;
  if (mode !== 'playing') {
    clearInputs();
  }
  if (engine) {
    if (typeof engine.setScreenMode === 'function') {
      engine.setScreenMode(mode);
    } else {
      engine.screenMode = mode;
    }
  }
  if (hud && typeof hud.showScreen === 'function') {
    hud.showScreen(mode, data || getCurrentState());
  }
}

function loadLevel(idx, keepTitle = false, forceRebuild = false) {
  const safeIdx = LEVELS.length > 0 ? Math.max(0, Math.min(LEVELS.length - 1, idx | 0)) : 0;
  selectedLevel = safeIdx;
  pendingComplete = false;
  completeTimer = 0;

  if (engine && typeof engine.loadLevel === 'function') {
    engine.loadLevel(safeIdx);
  }

  const st = getCurrentState();
  if (world && st.level) {
    if (!forceRebuild && builtLevelIndex === safeIdx && typeof world.resetDynamicState === 'function') {
      world.resetDynamicState(st.level);
    } else if (typeof world.buildLevel === 'function') {
      world.buildLevel(st.level);
      builtLevelIndex = safeIdx;
    }
  }
  if (baboon && typeof baboon.reset === 'function' && st.player) {
    baboon.reset(st.player.x, st.player.y, st.player.z);
  }
  if (vfx && typeof vfx.reset === 'function') {
    vfx.reset();
  }

  if (!keepTitle) {
    unlockAudio();
    if (audio && typeof audio.startAmbience === 'function' && st.level) {
      audio.startAmbience(st.level.theme || 'dawn');
    }
  }
  return st;
}

function tryLockLandscape() {
  try {
    const isTouch =
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) ||
      ('ontouchstart' in window) ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
    if (!isTouch) return;
    if (
      typeof document !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      !navigator.webdriver &&
      document.fullscreenEnabled &&
      !document.fullscreenElement
    ) {
      const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (typeof req === 'function') {
        const fp = req.call(document.documentElement);
        if (fp && typeof fp.catch === 'function') fp.catch(() => {});
      }
    }
    if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.lock === 'function') {
      const p = screen.orientation.lock('landscape');
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch (_e) {
    // Safe silent fallback when orientation lock or fullscreen is unsupported or disallowed
  }
}

function startGame(levelIdx) {
  const targetIdx = typeof levelIdx === 'number' ? levelIdx : selectedLevel;
  tryLockLandscape();
  const st = loadLevel(targetIdx, false);
  setScreen('playing', st);
  if (hud && typeof hud.showCallout === 'function' && st.level) {
    const lvText = getLevelText(targetIdx);
    hud.showCallout(
      (lvText && lvText.name) || st.level.name || `SEQUENCE ${targetIdx + 1}`,
      (lvText && lvText.subtitle) || st.level.subtitle || t('callout.startFallbackSub'),
      'gold'
    );
  }
}

function handleEvent(type, payload) {
  const p = payload || {};
  const st = getCurrentState();
  const player = p.player || st.player || { x: 0, y: 0, z: 0, yaw: 0 };
  const pos = extractEventPos(p, st);

  switch (type) {
    case 'move': {
      const moveId = p.moveId || p.id || player.state;
      const moveDef = (MOVES && MOVES[moveId]) || p.move || null;
      const mvText = getMoveText(moveId);
      const isPerfect = !!(p.perfect || p.perfectVault || player.perfectVault);

      if (vfx && typeof vfx.emitMoveBurst === 'function') {
        vfx.emitMoveBurst(pos, moveId, isPerfect);
      }
      if (vfx && typeof vfx.emitTrail === 'function' && baboon && typeof baboon.getAnchorPoints === 'function') {
        vfx.emitTrail(baboon.getAnchorPoints(), player, moveId);
      }
      if (audio && typeof audio.playMove === 'function') {
        audio.playMove(moveId, isPerfect);
      }
      if (hud && typeof hud.showCallout === 'function') {
        const moveName = (
          (mvText && mvText.name) ||
          (moveDef && moveDef.name) ||
          String(moveId || 'MOVE')
        ).toUpperCase();
        const title = isPerfect ? `${moveName} · ${t('callout.perfectVault')}` : moveName;
        const pts = typeof p.score === 'number' ? `+${Math.round(p.score)}` : (moveDef && moveDef.score ? `+${moveDef.score}` : '');
        const creed = (mvText && mvText.creedTitle) || (moveDef && moveDef.creedTitle) || '';
        const subtitle = [pts, creed].filter(Boolean).join(' · ');
        const accent = isPerfect
          ? 'gold'
          : (moveId === 'cork' ? 'cyan' : (moveId === 'gainer' || moveId === 'reverse' ? 'crimson' : 'gold'));
        hud.showCallout(title, subtitle, accent);
      }
      break;
    }

    case 'jump': {
      if (audio && typeof audio.playJump === 'function') {
        audio.playJump();
      }
      if (vfx && typeof vfx.emitDust === 'function') {
        vfx.emitDust(pos, 7);
      }
      break;
    }

    case 'land': {
      const hard = !!p.hard;
      if (audio && typeof audio.playLand === 'function') {
        audio.playLand(hard);
      }
      if (vfx && typeof vfx.emitDust === 'function') {
        vfx.emitDust(pos, hard ? 14 : 6);
      }
      if (hard && vfx && typeof vfx.emitLeaves === 'function') {
        vfx.emitLeaves(pos, 7);
      }
      break;
    }

    case 'step': {
      if (audio && typeof audio.playStep === 'function') {
        audio.playStep();
      }
      if (vfx && typeof vfx.emitDust === 'function' && Math.random() < 0.4) {
        vfx.emitDust(pos, 2);
      }
      break;
    }

    case 'relic': {
      if (audio && typeof audio.playRelic === 'function') {
        audio.playRelic();
      }
      if (vfx && typeof vfx.emitRelicPickup === 'function') {
        vfx.emitRelicPickup(pos);
      }
      if (hud && typeof hud.showCallout === 'function') {
        const collected = p.collected != null ? p.collected : (st.stats ? st.stats.relicsCollected : null);
        const total = p.total != null ? p.total : (st.stats ? st.stats.relicsTotal : null);
        const sub = (collected != null && total != null)
          ? t('callout.featherSubCount', { collected, total })
          : t('callout.featherSub');
        hud.showCallout(t('callout.featherTitle'), sub, 'gold');
      }
      break;
    }

    case 'checkpoint': {
      if (audio && typeof audio.playRelic === 'function') {
        audio.playRelic();
      }
      if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 1.0, pos.z));
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.checkpointTitle'), t('callout.checkpointSub'), 'cyan');
      }
      break;
    }

    case 'eagle_vision': {
      const active = !!(p.active != null ? p.active : p.enabled);
      if (audio && typeof audio.playEagleVision === 'function') {
        audio.playEagleVision(active);
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(
          active ? t('callout.eagleOnTitle') : t('callout.eagleOffTitle'),
          active ? t('callout.eagleOnSub') : t('callout.eagleOffSub'),
          'cyan'
        );
      }
      break;
    }

    case 'synchronize': {
      if (audio && typeof audio.playSynchronize === 'function') {
        audio.playSynchronize();
      }
      if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 1.2, pos.z));
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.syncTitle'), t('callout.syncSub'), 'gold');
      }
      break;
    }

    case 'doves': {
      if (vfx && typeof vfx.emitDoves === 'function') {
        vfx.emitDoves(new THREE.Vector3(pos.x, pos.y + 1.0, pos.z), p.count || 10);
      }
      break;
    }

    case 'leap_of_faith': {
      if (audio && typeof audio.playLeapOfFaith === 'function') {
        audio.playLeapOfFaith();
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.leapTitle'), t('callout.leapSub'), 'gold');
      }
      break;
    }

    case 'hay_land': {
      if (audio && typeof audio.playHayLand === 'function') {
        audio.playHayLand();
      }
      if (vfx && typeof vfx.emitLeaves === 'function') {
        vfx.emitLeaves(new THREE.Vector3(pos.x, pos.y + 0.5, pos.z), 36);
      }
      if (vfx && typeof vfx.emitDust === 'function') {
        vfx.emitDust(pos, 14);
      }
      break;
    }

    case 'desync': {
      if (audio && typeof audio.playDesync === 'function') {
        audio.playDesync();
      }
      if (vfx && typeof vfx.emitDust === 'function') {
        vfx.emitDust(new THREE.Vector3(pos.x, pos.y + 0.8, pos.z), 14);
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.desyncTitle'), t('callout.desyncSub'), 'crimson');
      }
      break;
    }

    case 'level_complete': {
      if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 1.0, pos.z));
      }
      if (hud && typeof hud.showCallout === 'function') {
        const lvlIdx = typeof st.levelIndex === 'number' ? st.levelIndex : selectedLevel;
        const lvText = getLevelText(lvlIdx);
        hud.showCallout(
          t('complete.heading'),
          (lvText && lvText.name) || (st.level && st.level.name) || t('complete.memoryComplete'),
          'gold'
        );
      }
      pendingComplete = true;
      completeTimer = 0.95;
      break;
    }

    case 'camera_mode': {
      const mode = p.mode || st.cameraMode || 'chase';
      if (hud && typeof hud.showCallout === 'function') {
        const isChase = mode === 'chase';
        hud.showCallout(
          isChase ? t('callout.camChaseTitle') : t('callout.camSideTitle'),
          isChase ? t('callout.camChaseSub') : t('callout.camSideSub'),
          'cyan'
        );
      }
      break;
    }

    default:
      break;
  }
}

function handleResize() {
  if (!canvas || !renderer || !camera) return;
  viewW = Math.max(320, window.innerWidth || 1280);
  viewH = Math.max(240, window.innerHeight || 720);
  isMobile = detectMobile();
  const maxDpr = isMobile ? 1.5 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  renderer.setPixelRatio(dpr);
  renderer.setSize(viewW, viewH, false);
  canvas.style.width = `${viewW}px`;
  canvas.style.height = `${viewH}px`;

  camera.aspect = viewW / viewH;
  camera.updateProjectionMatrix();
}

function resolveMoveId(e) {
  if (e.code && MOVE_CODE_MAP[e.code]) {
    return MOVE_CODE_MAP[e.code];
  }
  const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
  if (keyLower && KEY_TO_MOVE && KEY_TO_MOVE[keyLower]) {
    return KEY_TO_MOVE[keyLower];
  }
  return null;
}

function onKeyDown(e) {
  const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  const code = e.code || '';
  if (SCROLL_BLOCK_CODES.has(code)) {
    e.preventDefault();
  }

  unlockAudio();

  const isRepeat = !!e.repeat;
  keysDown[code] = true;

  // Global Mute
  if (code === 'KeyM' && !isRepeat) {
    if (audio && typeof audio.toggleMute === 'function') {
      audio.toggleMute();
    }
    return;
  }

  // Title Screen quick start
  if (screenMode === 'title') {
    if ((code === 'Enter' || code === 'Space') && !isRepeat) {
      startGame(selectedLevel);
    }
    return;
  }

  // Pause / Codex toggle
  if ((code === 'KeyP' || code === 'Escape') && !isRepeat) {
    if (screenMode === 'playing') {
      setScreen('pause');
    } else if (screenMode === 'pause') {
      setScreen('playing');
    }
    return;
  }

  // Quick Restart
  if (code === 'Backspace' && !isRepeat) {
    if (screenMode === 'playing' || screenMode === 'pause' || screenMode === 'complete') {
      startGame(selectedLevel);
    }
    return;
  }

  if (screenMode !== 'playing' || !engine) return;

  // Dual 3D Camera Mode toggle
  if (code === 'Tab' && !isRepeat) {
    if (typeof engine.toggleCameraMode === 'function') {
      engine.toggleCameraMode();
    }
    return;
  }

  // 3D Directional Movement
  if (code === 'KeyW' || code === 'ArrowUp') {
    engine.setInput('forward', true);
    return;
  }
  if (code === 'KeyS' || code === 'ArrowDown') {
    engine.setInput('back', true);
    return;
  }
  if (code === 'KeyA' || code === 'ArrowLeft') {
    engine.setInput('left', true);
    return;
  }
  if (code === 'KeyD' || code === 'ArrowRight') {
    engine.setInput('right', true);
    return;
  }

  // Jump / Mantle
  if (code === 'Space') {
    engine.setInput('jump', true);
    return;
  }

  // Smart Vault
  if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyV') {
    engine.setInput('vault', true);
    if (!isRepeat && typeof engine.triggerSmartVault === 'function') {
      engine.triggerSmartVault();
    }
    return;
  }

  // Eagle Vision
  if (code === 'KeyE' && !isRepeat) {
    if (typeof engine.toggleEagleVision === 'function') {
      engine.toggleEagleVision();
    }
    return;
  }

  // Viewpoint Synchronize
  if (code === 'KeyF' && !isRepeat) {
    if (typeof engine.triggerSynchronize === 'function') {
      engine.triggerSynchronize();
    }
    return;
  }

  // All 8 Parkour Moves (1–8 & Q/Z/X/K/R/G/C/T)
  const moveId = resolveMoveId(e);
  if (moveId && !isRepeat && typeof engine.triggerMove === 'function') {
    engine.triggerMove(moveId);
  }
}

function onKeyUp(e) {
  const code = e.code || '';
  delete keysDown[code];
  if (!engine) return;

  if (code === 'KeyW' || code === 'ArrowUp') {
    if (!keysDown.KeyW && !keysDown.ArrowUp) engine.setInput('forward', false);
  } else if (code === 'KeyS' || code === 'ArrowDown') {
    if (!keysDown.KeyS && !keysDown.ArrowDown) engine.setInput('back', false);
  } else if (code === 'KeyA' || code === 'ArrowLeft') {
    if (!keysDown.KeyA && !keysDown.ArrowLeft) engine.setInput('left', false);
  } else if (code === 'KeyD' || code === 'ArrowRight') {
    if (!keysDown.KeyD && !keysDown.ArrowRight) engine.setInput('right', false);
  } else if (code === 'Space') {
    engine.setInput('jump', false);
  } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyV') {
    if (!keysDown.ShiftLeft && !keysDown.ShiftRight && !keysDown.KeyV) {
      engine.setInput('vault', false);
    }
  }
}

function bindPointerOrbit() {
  if (!canvas) return;

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (screenMode !== 'playing') return;
    if (e.button !== 0) return;
    if (e.pointerType === 'touch') return;
    isOrbitDragging = true;
    orbitPointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (typeof canvas.setPointerCapture === 'function') {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_err) {
        // Ignore capture issues in synthetic tests
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isOrbitDragging || e.pointerId !== orbitPointerId) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (engine && typeof engine.addCameraOrbit === 'function') {
      engine.addCameraOrbit(dx, dy);
    }
  });

  const endDrag = (e) => {
    if (!isOrbitDragging) return;
    if (orbitPointerId !== null && e.pointerId !== orbitPointerId) return;
    isOrbitDragging = false;
    orbitPointerId = null;
  };

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
}

function applyCamera(state, time) {
  if (!camera || !state) return;
  const player = state.player || { x: 0, y: 0, z: 0 };

  if (screenMode === 'title') {
    // Majestic slow orbiting hero showcase around the perched Assassin Baboon & sunlit temple ruins
    const orbitAngle = 0.55 + Math.sin(time * 0.22) * 0.72;
    const radius = 5.4;
    const camX = player.x + Math.sin(orbitAngle) * radius;
    const camZ = player.z + Math.cos(orbitAngle) * radius;
    const camY = player.y + 2.35 + Math.sin(time * 0.35) * 0.22;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(player.x, player.y + 1.35, player.z - 2.6);

    const titleFov = 54;
    if (Math.abs(camera.fov - titleFov) > 0.05) {
      camera.fov = titleFov;
      camera.updateProjectionMatrix();
    }
    return;
  }

  const cam = state.camera;
  if (!cam || !cam.pos || !cam.lookAt) return;

  const shake = typeof cam.shake === 'number' ? cam.shake : 0;
  const shakeX = shake > 0.001 ? Math.sin(time * 67.3) * shake : 0;
  const shakeY = shake > 0.001 ? Math.cos(time * 53.7) * shake * 0.75 : 0;
  const shakeZ = shake > 0.001 ? Math.sin(time * 43.1) * shake * 0.5 : 0;

  camera.position.set(
    cam.pos.x + shakeX,
    cam.pos.y + shakeY,
    cam.pos.z + shakeZ
  );
  camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);

  const targetFov = typeof cam.fov === 'number' ? cam.fov : 60;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }
}

function tick(ts) {
  rafId = window.requestAnimationFrame(tick);

  if (!lastTs) lastTs = ts;
  const rawDt = (ts - lastTs) / 1000;
  lastTs = ts;
  const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
  animTime += dt;

  // Step physics & camera state when playing (and keep idle/title animations alive)
  if (engine && typeof engine.update === 'function') {
    if (screenMode === 'playing' || screenMode === 'complete') {
      engine.update(dt);
    }
  }

  // Transition to sequence complete overlay after celebratory beat
  if (screenMode === 'playing' && pendingComplete) {
    completeTimer -= dt;
    if (completeTimer <= 0) {
      pendingComplete = false;
      setScreen('complete', getCurrentState());
    }
  }

  const state = getCurrentState();
  const player = state.player;
  const ev = getEagleVisionValue(state);
  const simTime = screenMode === 'playing' && typeof state.time === 'number' ? state.time : animTime;

  // Advance 3D character rig, cloth physics, world atmosphere, and VFX
  if (screenMode !== 'pause') {
    if (baboon && typeof baboon.update === 'function' && player) {
      baboon.update(player, dt, animTime, ev);
    }

    // Emit continuous 3D motion-trail ribbons during all 8 parkour moves & Leap of Faith
    if (screenMode === 'playing' && player && vfx && typeof vfx.emitTrail === 'function') {
      const isParkourMove = !!(MOVES && MOVES[player.state]) || player.state === 'leap_of_faith';
      if (isParkourMove) {
        trailAccum += dt;
        if (trailAccum >= 0.014) {
          trailAccum = 0;
          const anchors = baboon && typeof baboon.getAnchorPoints === 'function'
            ? baboon.getAnchorPoints()
            : null;
          vfx.emitTrail(anchors, player, player.state);
        }
      } else {
        trailAccum = 0;
      }
    }

    applyCamera(state, animTime);

    if (world && typeof world.update === 'function') {
      world.update(dt, animTime, player, camera, ev);
    }

    if (vfx && typeof vfx.update === 'function') {
      vfx.update(dt, animTime, player, ev);
    }
  } else {
    applyCamera(state, animTime);
  }

  // Adaptive Web Audio flow intensity
  if (audio && typeof audio.setFlowIntensity === 'function' && state.stats) {
    const flow = typeof state.stats.flow === 'number'
      ? Math.max(0, Math.min(1, state.stats.flow))
      : Math.max(0, Math.min(1, ((state.stats.combo || 1) - 1) / 4));
    audio.setFlowIntensity(screenMode === 'playing' ? flow : 0.14);
  }

  // Render Three.js WebGL scene (paused safely while WebGL context is lost)
  if (!contextLost && renderer && scene && camera) {
    renderer.render(scene, camera);
  }

  // Diff-cached HUD update
  if (hud && typeof hud.update === 'function') {
    hud.update(state);
  }
}

function createResilientRenderer() {
  let r = null;
  let shadowsEnabled = true;

  // Attempt 1: Mobile-tuned (no MSAA, default powerPreference) or Desktop high-performance
  try {
    r = new THREE.WebGLRenderer(
      isMobile
        ? {
            canvas,
            antialias: false,
            alpha: false,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: false
          }
        : {
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            failIfMajorPerformanceCaveat: false
          }
    );
  } catch (_err1) {
    r = null;
  }

  // Attempt 2: Minimal WebGL fallback without shadows
  if (!r) {
    shadowsEnabled = false;
    try {
      r = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false
      });
    } catch (_err2) {
      r = null;
    }
  }

  if (!r) return null;

  r.setClearColor(0x0b1016, 1);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.12;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = shadowsEnabled;
  if (shadowsEnabled) {
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  r.setSize(viewW, viewH, false);
  return r;
}

function init() {
  canvas = document.getElementById('game-canvas');
  hudRoot = document.getElementById('hud-root');

  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'game-canvas';
    document.body.appendChild(canvas);
  }
  if (!hudRoot) {
    hudRoot = document.createElement('div');
    hudRoot.id = 'hud-root';
    document.body.appendChild(hudRoot);
  }

  syncDocumentTitle();
  onLangChange(syncDocumentTitle);
  registerServiceWorker();

  viewW = Math.max(320, window.innerWidth || 1280);
  viewH = Math.max(240, window.innerHeight || 720);
  isMobile = detectMobile();

  renderer = createResilientRenderer();
  if (!renderer) {
    renderWebGLFallback();
    onLangChange(renderWebGLFallback);
    return;
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  });

  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    builtLevelIndex = -1;
    try {
      renderer.setClearColor(0x0b1016, 1);
      handleResize();
      const st = getCurrentState();
      if (world && st.level && typeof world.buildLevel === 'function') {
        world.buildLevel(st.level);
        builtLevelIndex = selectedLevel;
      }
      applyCamera(st, animTime);
      if (world && typeof world.update === 'function') {
        world.update(0.016, animTime, st.player, camera, getEagleVisionValue(st));
      }
      renderer.render(scene, camera);
    } catch (_restoreErr) {
      // Safe recovery fallback
    }
  });

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, viewW / viewH, 0.15, 420);

  world = new World3D(scene, { isMobile });
  baboon = new BaboonRig3D();
  if (baboon.group) scene.add(baboon.group);
  if (baboon.worldClothGroup) scene.add(baboon.worldClothGroup);

  vfx = new VFX3D(scene);
  engine = new Engine3D({ onEvent: handleEvent });
  audio = new AudioEngine();

  const hudCallbacks = {
    onStart: (levelIdx) => {
      startGame(typeof levelIdx === 'number' ? levelIdx : selectedLevel);
    },
    onResume: () => {
      unlockAudio();
      setScreen('playing');
    },
    onRestart: () => {
      startGame(selectedLevel);
    },
    onSelectLevel: (idx) => {
      const keepTitle = screenMode === 'title';
      const st = loadLevel(idx, keepTitle);
      if (keepTitle) {
        setScreen('title', st);
      } else {
        startGame(idx);
      }
    },
    onMove: (moveId) => {
      unlockAudio();
      if (screenMode === 'playing' && engine && typeof engine.triggerMove === 'function') {
        engine.triggerMove(moveId);
      }
    },
    onToggleEagleVision: () => {
      unlockAudio();
      if (engine && typeof engine.toggleEagleVision === 'function') {
        engine.toggleEagleVision();
      }
    },
    onToggleCamera: () => {
      unlockAudio();
      if (engine && typeof engine.toggleCameraMode === 'function') {
        engine.toggleCameraMode();
      }
    },
    onToggleMute: () => {
      unlockAudio();
      if (audio && typeof audio.toggleMute === 'function') {
        audio.toggleMute();
      }
    },
    onTogglePause: () => {
      if (screenMode === 'playing') {
        setScreen('pause');
      } else if (screenMode === 'pause') {
        setScreen('playing');
      }
    },
    onSynchronize: () => {
      unlockAudio();
      if (engine && typeof engine.triggerSynchronize === 'function') {
        engine.triggerSynchronize();
      }
    },
    onTouchInput: (action, pressed) => {
      unlockAudio();
      if (screenMode !== 'playing' || !engine) return;
      if (action === 'vault') {
        engine.setInput('vault', !!pressed);
        if (pressed && typeof engine.triggerSmartVault === 'function') {
          engine.triggerSmartVault();
        }
      } else if (action === 'sync') {
        if (pressed && typeof engine.triggerSynchronize === 'function') {
          engine.triggerSynchronize();
        }
      } else {
        engine.setInput(action, !!pressed);
      }
    },
    onJoystick: (nx, ny) => {
      unlockAudio();
      if (!engine || typeof engine.setJoystick !== 'function') return;
      if (screenMode !== 'playing') {
        engine.setJoystick(0, 0);
        return;
      }
      engine.setJoystick(nx, ny);
    },
    onInstallApp: () => {
      if (!deferredInstallPrompt) return;
      try {
        const promptEv = deferredInstallPrompt;
        deferredInstallPrompt = null;
        if (hud && typeof hud.setInstallAvailable === 'function') {
          hud.setInstallAvailable(false);
        }
        promptEv.prompt();
        if (promptEv.userChoice && typeof promptEv.userChoice.then === 'function') {
          promptEv.userChoice.catch(() => {});
        }
      } catch (_installErr) {
        // Safe ignore
      }
    }
  };

  hud = new HUD(hudRoot, hudCallbacks);

  // PWA install prompt wiring
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (hud && typeof hud.setInstallAvailable === 'function') {
      hud.setInstallAvailable(true);
    }
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (hud && typeof hud.setInstallAvailable === 'function') {
      hud.setInstallAvailable(false);
    }
  });

  handleResize();
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => {
    handleResize();
    setTimeout(handleResize, 120);
  });
  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearInputs);
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  bindPointerOrbit();

  // Load Sequence I live behind the Title Screen
  const initState = loadLevel(0, true);
  setScreen('title', initState);
  applyCamera(initState, 0);

  // Render frame 0 synchronously so the 3D canopy scene is immediately visible on load
  try {
    if (baboon && typeof baboon.update === 'function' && initState.player) {
      baboon.update(initState.player, 1 / 60, 0, 0);
    }
    if (world && typeof world.update === 'function') {
      world.update(1 / 60, 0, initState.player, camera, 0);
    }
    if (vfx && typeof vfx.update === 'function') {
      vfx.update(1 / 60, 0, initState.player, 0);
    }
    if (!contextLost && renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  } catch (_initRenderErr) {
    // Safe fallback — animation loop will retry
  }

  // Public WebGL QA & debugging handle
  window.BC3D = {
    start: (idx) => startGame(typeof idx === 'number' ? idx : selectedLevel),
    engine,
    baboon,
    world,
    vfx,
    hud,
    audio,
    i18n: I18N,
    getLang,
    setLang,
    renderer,
    camera,
    scene,
    getState: () => getCurrentState(),
    triggerMove: (id) => (engine && typeof engine.triggerMove === 'function' ? engine.triggerMove(id) : false),
    toggleEagleVision: () => (engine && typeof engine.toggleEagleVision === 'function' ? engine.toggleEagleVision() : false),
    toggleCameraMode: () => (engine && typeof engine.toggleCameraMode === 'function' ? engine.toggleCameraMode() : 'chase'),
    setJoystick: (x, y) => (engine && typeof engine.setJoystick === 'function' ? engine.setJoystick(x, y) : undefined),
    setScreen: (mode) => setScreen(mode)
  };

  lastTs = 0;
  rafId = window.requestAnimationFrame(tick);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
