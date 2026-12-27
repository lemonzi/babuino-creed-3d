import * as THREE from 'three';
import { CFG, MOVES, MOVE_ORDER, KEY_TO_MOVE, PALETTES } from './config.js';
import { LEVELS } from './levels.js';
import { BaboonRig3D } from './baboon3d.js';
import { World3D } from './world3d.js';
import { VFX3D } from './vfx3d.js';
import { Engine3D } from './engine3d.js';
import { AudioEngine } from './audio.js';
import { HUD } from './hud.js';
import { I18N, t, getLang, setLang, onLangChange, getMoveText, getLevelText, getLoreWhisper } from './i18n.js';
import { Canvas3DFallbackRenderer } from './canvas3d_fallback.js';

const MOVE_CODE_MAP = {
  Digit1: 'frontflip',
  Numpad1: 'frontflip',
  KeyZ: 'frontflip',
  Digit2: 'sideflip',
  Numpad2: 'sideflip',
  KeyX: 'sideflip',
  Digit3: 'kong',
  Numpad3: 'kong',
  KeyK: 'kong',
  Digit4: 'reverse',
  Numpad4: 'reverse',
  KeyR: 'reverse',
  Digit5: 'gainer',
  Numpad5: 'gainer',
  KeyG: 'gainer',
  Digit6: 'cork',
  Numpad6: 'cork',
  KeyC: 'cork',
  Digit7: 'thief',
  Numpad7: 'thief',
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

let canvas = null;
let hudRoot = null;
let renderer = null;
let canvas3d = null;
let rendererMode = 'webgl2'; // 'webgl2' | 'canvas3d'
let rendererInfo = '';
let scene = null;
let camera = null;
let world = null;
let baboon = null;
let vfx = null;
let engine = null;
let audio = null;
let hud = null;

const activeCamState = {
  pos: { x: 0, y: 3, z: 6 },
  lookAt: { x: 0, y: 1.5, z: -4 },
  fov: 60
};

let viewW = 1280;
let viewH = 720;
let isMobile = false;
let contextLost = false;
let builtLevelIndex = -1;
let deferredInstallPrompt = null;
let screenMode = 'title'; // 'title' | 'briefing' | 'playing' | 'pause' | 'complete'
let selectedLevel = 0;
let unlockAllFlag = false;
let rafId = 0;
let lastTs = 0;
let animTime = 0;
let trailAccum = 0;
let pendingComplete = false;
let completeTimer = 0;
let saluteChordPlayed = false;
let lastLoreTs = 0;
let loreWhisperSeq = 0;
const keysDown = Object.create(null);

// Dynamic input-mode auto-hide ('desktop' | 'gamepad' | 'touch')
let inputMode = 'desktop';
let lastTouchTs = 0;
let lastMouseClientX = -1;
let lastMouseClientY = -1;

// Pre-allocated Standard W3C Gamepad API state (zero per-frame allocations)
const GP_DEADZONE = 0.16;
const GP_TRIGGER_THRESHOLD = 0.35;
const GP_BTN_COUNT = 20;
const gpPrevButtons = new Uint8Array(GP_BTN_COUNT);
const gpCurrButtons = new Uint8Array(GP_BTN_COUNT);
let gpActiveIndex = -1;
let gpStickActive = false;
let gpJumpHeld = false;
let gpLbHoldTime = 0;
let gpLbUsedAsShift = false;
let gpMenuStickCooldown = 0;

// Smooth left- or right-mouse-drag camera orbit state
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

function detectInitialInputMode() {
  if (typeof window === 'undefined') return 'desktop';
  const hasMM = typeof window.matchMedia === 'function';
  const fine = hasMM && window.matchMedia('(pointer: fine)').matches;
  const coarse = hasMM && window.matchMedia('(pointer: coarse)').matches;
  if (fine && !coarse) return 'desktop';
  if (coarse) return 'touch';
  const touch = (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
  return touch && !fine ? 'touch' : 'desktop';
}

function setInputMode(mode) {
  const next = mode === 'gamepad' || mode === 'touch' ? mode : 'desktop';
  const changed = next !== inputMode;
  inputMode = next;
  if (typeof document !== 'undefined' && document.documentElement) {
    if (document.documentElement.dataset.inputMode !== next) {
      document.documentElement.dataset.inputMode = next;
    }
  }
  if (hud && typeof hud.setInputMode === 'function') {
    hud.setInputMode(next);
  }
  if (canvas) {
    canvas.classList.toggle('is-playing-desktop', screenMode === 'playing' && next === 'desktop');
    if (next !== 'desktop') {
      canvas.classList.remove('is-orbiting');
    }
  }
  return changed;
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
  const diagText = rendererInfo || 'WebGL2 & WebGL1 context creation returned null';
  hudRoot.innerHTML =
    '<section class="ac-overlay ac-title-overlay" style="display:flex;background:#0a1210;pointer-events:auto;">' +
      '<div class="ac-bevel ac-title-card" style="max-width:480px;">' +
        '<div class="ac-bevel-body ac-title-body" style="text-align:center;gap:14px;">' +
          '<h1 class="ac-main-title">' + escapeHtmlBasic(t('title.main')) + '</h1>' +
          '<p style="color:#e7dfd0;font-size:13.5px;line-height:1.5;margin:0;">' +
            escapeHtmlBasic(t('webgl.unavailable')) +
          '</p>' +
          '<p style="color:#a7b8ae;font-size:12px;line-height:1.45;margin:0;">' +
            'On Android Chrome, close all tabs of this site (or restart Chrome) to reset Chrome\u2019s WebGL GPU guard, then retry.' +
          '</p>' +
          '<div style="font-family:var(--ac-font-mono,monospace);font-size:11px;color:#f0b84b;background:rgba(0,0,0,0.45);border:1px solid rgba(240,184,75,0.28);padding:8px 10px;border-radius:4px;word-break:break-word;">' +
            escapeHtmlBasic(diagText) +
          '</div>' +
          '<div class="ac-cta-row" style="gap:10px;flex-wrap:wrap;justify-content:center;">' +
            '<button type="button" id="ac-retry-webgl-btn" class="ac-btn-primary">' +
              '<span class="ac-btn-primary-inner">RETRY 3D / CLEAR CACHE</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

  const retryBtn = document.getElementById('ac-retry-webgl-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', async () => {
      try {
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((reg) => reg.unregister().catch(() => {})));
        }
        if (typeof caches !== 'undefined' && caches.keys) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k).catch(() => {})));
        }
      } catch (_e) {
        // Proceed to reload
      }
      try {
        const u = new URL(window.location.href);
        u.searchParams.set('fresh', String(Date.now()));
        window.location.replace(u.toString());
      } catch (_e2) {
        window.location.reload();
      }
    });
  }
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
  gpStickActive = false;
  gpJumpHeld = false;
  gpLbHoldTime = 0;
  gpLbUsedAsShift = false;
  if (canvas) {
    canvas.classList.remove('is-orbiting');
  }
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
  if (typeof st.unlockAll !== 'boolean') {
    st.unlockAll = unlockAllFlag;
  }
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

function setUnlockAll(val) {
  unlockAllFlag = !!val;
  if (engine) {
    if (typeof engine.setUnlockAll === 'function') {
      engine.setUnlockAll(unlockAllFlag);
    } else if (unlockAllFlag && typeof engine.unlockAllMoves === 'function') {
      engine.unlockAllMoves();
    }
  }
  const st = getCurrentState();
  if (hud) {
    if (typeof hud._syncCodexAndVictory === 'function') hud._syncCodexAndVictory(st);
    if (typeof hud.update === 'function') hud.update(st);
  }
  return unlockAllFlag;
}

function setScreen(mode, data) {
  if (mode !== 'title' && mode !== 'briefing' && mode !== 'playing' && mode !== 'pause' && mode !== 'complete') {
    return;
  }
  screenMode = mode;
  if (mode !== 'playing') {
    clearInputs();
  }
  if (engine) {
    const engineMode = mode === 'briefing' ? 'title' : mode;
    if (typeof engine.setScreenMode === 'function') {
      engine.setScreenMode(engineMode);
    } else {
      engine.screenMode = engineMode;
    }
  }
  if (canvas) {
    canvas.classList.toggle('is-playing-desktop', mode === 'playing' && inputMode === 'desktop');
    if (mode !== 'playing') {
      canvas.classList.remove('is-orbiting');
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
  saluteChordPlayed = false;
  loreWhisperSeq = 0;
  lastLoreTs = 0;

  if (engine && typeof engine.loadLevel === 'function') {
    engine.loadLevel(safeIdx);
    if (unlockAllFlag && typeof engine.setUnlockAll === 'function') {
      engine.setUnlockAll(true);
    }
  }

  const st = getCurrentState();
  if (rendererMode === 'canvas3d' && canvas3d) {
    if (st.level && typeof canvas3d.setLevel === 'function') {
      canvas3d.setLevel(st.level);
    }
    if (typeof canvas3d.reset === 'function') {
      canvas3d.reset();
    }
  } else {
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
  }
  if (hud && typeof hud.hideCinematicQuote === 'function') {
    hud.hideCinematicQuote();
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

function openBriefing(levelIdx) {
  const targetIdx = typeof levelIdx === 'number' ? levelIdx : selectedLevel;
  const st = loadLevel(targetIdx, true);
  setScreen('briefing', st);
}

function beginMemory() {
  tryLockLandscape();
  unlockAudio();
  const st = getCurrentState();
  if (audio && typeof audio.startAmbience === 'function' && st.level) {
    audio.startAmbience(st.level.theme || 'dawn');
  }
  setScreen('playing', st);
  if (hud && typeof hud.showCallout === 'function' && st.level) {
    const lvText = getLevelText(selectedLevel);
    hud.showCallout(
      (lvText && lvText.name) || st.level.name || `CHAPTER ${selectedLevel + 1}`,
      (lvText && lvText.subtitle) || st.level.subtitle || t('callout.startFallbackSub'),
      'gold'
    );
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
      (lvText && lvText.name) || st.level.name || `CHAPTER ${targetIdx + 1}`,
      (lvText && lvText.subtitle) || st.level.subtitle || t('callout.startFallbackSub'),
      'gold'
    );
  }
}

function triggerLoreWhisper(keyOrIndex, levelIdx, force = false) {
  const now = Date.now();
  if (!force && now - lastLoreTs < 2400) return;
  lastLoreTs = now;
  const idx = typeof levelIdx === 'number' ? levelIdx : selectedLevel;
  const key = keyOrIndex !== undefined && keyOrIndex !== null ? keyOrIndex : loreWhisperSeq++;
  if (audio && typeof audio.playLoreWhisper === 'function') {
    audio.playLoreWhisper();
  }
  if (hud && typeof hud.showLoreWhisper === 'function') {
    hud.showLoreWhisper(key, idx);
  }
}

function handleEvent(type, payload) {
  const p = payload || {};
  const st = getCurrentState();
  const player = p.player || st.player || { x: 0, y: 0, z: 0, yaw: 0 };
  const pos = extractEventPos(p, st);
  const lvlIdx = typeof st.levelIndex === 'number' ? st.levelIndex : selectedLevel;

  switch (type) {
    case 'move': {
      const moveId = p.moveId || p.id || player.state;
      const moveDef = (MOVES && MOVES[moveId]) || p.move || null;
      const mvText = getMoveText(moveId);
      const isPerfect = !!(p.perfect || p.perfectVault || player.perfectVault);

      if (vfx && typeof vfx.emitMoveBurst === 'function') {
        vfx.emitMoveBurst(pos, moveId, isPerfect);
      }
      if (vfx && typeof vfx.emitTrail === 'function') {
        const anchors = baboon && typeof baboon.getAnchorPoints === 'function' ? baboon.getAnchorPoints() : null;
        if (anchors || rendererMode === 'canvas3d') {
          vfx.emitTrail(anchors, player, moveId);
        }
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

    case 'unlock_move': {
      const moveId = p.moveId || (p.shrine && p.shrine.moveId) || '';
      if (audio && typeof audio.playUnlock === 'function') {
        audio.playUnlock();
      }
      if (vfx && typeof vfx.emitUnlockWave === 'function') {
        vfx.emitUnlockWave(new THREE.Vector3(pos.x, pos.y + 0.9, pos.z));
      } else if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 0.9, pos.z));
      }
      if (hud && moveId) {
        if (typeof hud.pulseUnlockedMove === 'function') hud.pulseUnlockedMove(moveId);
        if (typeof hud.showTutorialBanner === 'function') hud.showTutorialBanner(moveId);
      }
      break;
    }

    case 'move_locked': {
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.moveLockedTitle'), t('callout.moveLockedSub'), 'cyan');
      }
      break;
    }

    case 'unlock_all': {
      if (typeof p.enabled === 'boolean') {
        unlockAllFlag = p.enabled;
      }
      break;
    }

    case 'lore': {
      triggerLoreWhisper(p.loreKey ?? p.text ?? p.index, typeof p.levelIndex === 'number' ? p.levelIndex : lvlIdx, true);
      break;
    }

    case 'fall_wind': {
      if (vfx && typeof vfx.emitFallWind === 'function') {
        vfx.emitFallWind(pos, typeof p.severity === 'number' ? p.severity : 0.7);
      }
      break;
    }

    case 'crumble':
    case 'crumble_shake':
    case 'crumble_fall': {
      if (audio && typeof audio.playCrumble === 'function') {
        audio.playCrumble();
      }
      if (vfx && typeof vfx.emitDust === 'function') {
        vfx.emitDust(pos, type === 'crumble_fall' ? 14 : 7);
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
      triggerLoreWhisper(p.loreKey ?? (p.relic && p.relic.loreKey), lvlIdx, false);
      break;
    }

    case 'checkpoint': {
      if (audio && typeof audio.playCheckpoint === 'function') {
        audio.playCheckpoint();
      } else if (audio && typeof audio.playRelic === 'function') {
        audio.playRelic();
      }
      if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 1.0, pos.z));
      }
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.checkpointTitle'), t('callout.checkpointSub'), 'cyan');
      }
      if (p.loreKey || (p.checkpoint && p.checkpoint.loreKey)) {
        triggerLoreWhisper(p.loreKey || p.checkpoint.loreKey, lvlIdx, false);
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

    case 'victory_salute': {
      if (!saluteChordPlayed) {
        saluteChordPlayed = true;
        if (audio && typeof audio.playVictoryChord === 'function') {
          audio.playVictoryChord();
        }
      }
      if (vfx && typeof vfx.emitSyncWave === 'function') {
        vfx.emitSyncWave(new THREE.Vector3(pos.x, pos.y + 1.0, pos.z));
      }
      if (hud && typeof hud.showCinematicQuote === 'function') {
        hud.showCinematicQuote(lvlIdx);
      }
      break;
    }

    case 'desync': {
      if (audio && typeof audio.playDesync === 'function') {
        audio.playDesync();
      }
      if (vfx && typeof vfx.emitDesyncShards === 'function') {
        vfx.emitDesyncShards(new THREE.Vector3(pos.x, pos.y + 0.9, pos.z));
      } else if (vfx && typeof vfx.emitDust === 'function') {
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
      if (!saluteChordPlayed && audio && typeof audio.playVictoryChord === 'function') {
        saluteChordPlayed = true;
        audio.playVictoryChord();
      }
      pendingComplete = true;
      completeTimer = saluteChordPlayed ? 0.22 : 0.85;
      break;
    }

    case 'camera_mode': {
      const mode = p.mode || st.cameraMode || 'chase';
      if (audio && typeof audio.playCameraMode === 'function') {
        audio.playCameraMode(mode);
      }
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
  if (!canvas) return;
  viewW = Math.max(320, window.innerWidth || 1280);
  viewH = Math.max(240, window.innerHeight || 720);
  isMobile = detectMobile();
  const maxDpr = isMobile ? 1.5 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  if (rendererMode === 'canvas3d' && canvas3d) {
    canvas3d.isMobile = isMobile;
    canvas3d.setSize(viewW, viewH, dpr);
    return;
  }

  if (!renderer || !camera) return;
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

  setInputMode('desktop');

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

  // Title Screen quick open briefing
  if (screenMode === 'title') {
    if ((code === 'Enter' || code === 'Space') && !isRepeat) {
      openBriefing(selectedLevel);
    }
    return;
  }

  // Memory Briefing quick begin / back
  if (screenMode === 'briefing') {
    if ((code === 'Enter' || code === 'Space') && !isRepeat) {
      beginMemory();
    } else if (code === 'Escape' && !isRepeat) {
      setScreen('title');
    }
    return;
  }

  // Pause / Guide toggle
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

  // Smart Vault (Shift / V / Q alias)
  if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyV' || code === 'KeyQ') {
    engine.setInput('vault', true);
    if (!isRepeat && typeof engine.triggerSmartVault === 'function') {
      engine.triggerSmartVault();
    }
    return;
  }

  // Canopy Sight (Eagle Vision)
  if (code === 'KeyE' && !isRepeat) {
    if (typeof engine.toggleEagleVision === 'function') {
      engine.toggleEagleVision();
    }
    return;
  }

  // Summit Call at Sky Perch
  if (code === 'KeyF' && !isRepeat) {
    if (typeof engine.triggerSynchronize === 'function') {
      engine.triggerSynchronize();
    }
    return;
  }

  // All 7 Parkour Moves (1–7 & Z/X/K/R/G/C/T)
  const moveId = resolveMoveId(e);
  if (moveId && !isRepeat && typeof engine.triggerMove === 'function') {
    const st = getCurrentState();
    const unlocked = st.player && st.player.unlockedMoves;
    if (unlocked && Object.prototype.hasOwnProperty.call(unlocked, moveId) && !unlocked[moveId] && !unlockAllFlag) {
      if (hud && typeof hud.showCallout === 'function') {
        hud.showCallout(t('callout.moveLockedTitle'), t('callout.moveLockedSub'), 'cyan');
      }
      return;
    }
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
  } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyV' || code === 'KeyQ') {
    if (!keysDown.ShiftLeft && !keysDown.ShiftRight && !keysDown.KeyV && !keysDown.KeyQ) {
      engine.setInput('vault', false);
    }
  }
}

function bindPointerOrbit() {
  if (!canvas) return;

  // Suppress native right-click menu on canvas so Right-Drag 3D orbit feels native
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse') {
      setInputMode('desktop');
    }
    if (screenMode !== 'playing') return;
    if (e.button !== 0 && e.button !== 2) return;
    if (e.button === 2) {
      e.preventDefault();
    }
    isOrbitDragging = true;
    orbitPointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.classList.add('is-orbiting');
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
    canvas.classList.remove('is-orbiting');
  };

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Smooth Mouse Wheel camera distance zoom (0.75x .. 1.35x)
  canvas.addEventListener('wheel', (e) => {
    if (screenMode !== 'playing' || !engine) return;
    e.preventDefault();
    setInputMode('desktop');
    if (typeof engine.addCameraZoom === 'function') {
      const raw = Number(e.deltaY) || 0;
      if (raw !== 0) {
        const step = Math.sign(raw) * Math.min(1, Math.abs(raw) / 100) * 0.08;
        engine.addCameraZoom(step);
      }
    }
  }, { passive: false });
}

function bindInputModeListeners() {
  if (typeof window === 'undefined') return;

  window.addEventListener('touchstart', () => {
    lastTouchTs = performance.now();
    setInputMode('touch');
  }, { passive: true, capture: true });

  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      lastTouchTs = performance.now();
      setInputMode('touch');
    } else if (e.pointerType === 'mouse') {
      setInputMode('desktop');
    }
  }, { passive: true, capture: true });

  const onMouseActivity = (clientX, clientY, moveX, moveY) => {
    const now = performance.now();
    if (now - lastTouchTs < 450) return;
    const moved =
      (moveX && Math.abs(moveX) > 0) ||
      (moveY && Math.abs(moveY) > 0) ||
      (lastMouseClientX >= 0 && Math.hypot(clientX - lastMouseClientX, clientY - lastMouseClientY) > 3);
    lastMouseClientX = clientX;
    lastMouseClientY = clientY;
    if (moved) {
      setInputMode('desktop');
    }
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      onMouseActivity(e.clientX, e.clientY, e.movementX, e.movementY);
    }
  }, { passive: true });

  window.addEventListener('mousemove', (e) => {
    onMouseActivity(e.clientX, e.clientY, e.movementX, e.movementY);
  }, { passive: true });

  window.addEventListener('gamepadconnected', (e) => {
    gpActiveIndex = e && e.gamepad && typeof e.gamepad.index === 'number' ? e.gamepad.index : 0;
    setInputMode('gamepad');
    if (hud && typeof hud.showCallout === 'function') {
      hud.showCallout(
        t('callout.gamepadConnectedTitle'),
        t('callout.gamepadConnectedSub'),
        'cyan'
      );
    }
  });

  window.addEventListener('gamepaddisconnected', (e) => {
    const disconnectedIdx = e && e.gamepad ? e.gamepad.index : -1;
    let replacementIdx = -1;
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads();
      if (pads) {
        for (let i = 0; i < pads.length; i++) {
          const pad = pads[i];
          if (pad && pad.connected !== false && pad.index !== disconnectedIdx) {
            replacementIdx = pad.index;
            break;
          }
        }
      }
    }
    gpActiveIndex = replacementIdx;
    if (replacementIdx === -1) {
      if (gpStickActive && engine && typeof engine.setJoystick === 'function') {
        gpStickActive = false;
        engine.setJoystick(0, 0);
      }
      if (gpJumpHeld && engine && typeof engine.setInput === 'function') {
        gpJumpHeld = false;
        engine.setInput('jump', false);
      }
      for (let i = 0; i < GP_BTN_COUNT; i++) {
        gpPrevButtons[i] = 0;
        gpCurrButtons[i] = 0;
      }
      if (inputMode === 'gamepad') {
        setInputMode(detectInitialInputMode());
      }
    }
  });
}

function pickActiveGamepad() {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return null;
  }
  const pads = navigator.getGamepads();
  if (!pads || !pads.length) return null;

  if (gpActiveIndex >= 0 && gpActiveIndex < pads.length) {
    const preferred = pads[gpActiveIndex];
    if (preferred && preferred.connected !== false) {
      return preferred;
    }
  }
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    if (p && p.connected !== false) {
      gpActiveIndex = i;
      return p;
    }
  }
  return null;
}

function pollGamepad(dt) {
  const gp = pickActiveGamepad();
  if (!gp) {
    if (gpStickActive && engine && typeof engine.setJoystick === 'function') {
      gpStickActive = false;
      engine.setJoystick(0, 0);
    }
    if (gpJumpHeld && engine && typeof engine.setInput === 'function') {
      gpJumpHeld = false;
      engine.setInput('jump', false);
    }
    return;
  }

  const btns = gp.buttons;
  const btnLen = btns ? Math.min(btns.length, GP_BTN_COUNT) : 0;
  let anyBtn = false;
  for (let i = 0; i < GP_BTN_COUNT; i++) {
    let pressed = 0;
    if (i < btnLen) {
      const b = btns[i];
      if (b) {
        if (i === 6 || i === 7) {
          pressed = (b.value > GP_TRIGGER_THRESHOLD || b.pressed) ? 1 : 0;
        } else {
          pressed = (b.pressed || b.value > 0.5) ? 1 : 0;
        }
      }
    }
    gpCurrButtons[i] = pressed;
    if (pressed) anyBtn = true;
  }

  // Left Stick (axes 0, 1) with radial deadzone 0.16 + D-Pad (buttons 12..15)
  const axes = gp.axes;
  const ax0 = axes && axes.length > 0 ? (Number(axes[0]) || 0) : 0;
  const ax1 = axes && axes.length > 1 ? (Number(axes[1]) || 0) : 0;
  const lMag = Math.hypot(ax0, ax1);
  let lx = 0;
  let ly = 0;
  if (lMag > GP_DEADZONE) {
    const lScale = Math.min(1, (lMag - GP_DEADZONE) / (1 - GP_DEADZONE)) / lMag;
    lx = ax0 * lScale;
    ly = ax1 * lScale;
  }
  if (gpCurrButtons[12]) ly = -1;
  else if (gpCurrButtons[13]) ly = 1;
  if (gpCurrButtons[14]) lx = -1;
  else if (gpCurrButtons[15]) lx = 1;

  // Right Stick (axes 2, 3) with radial deadzone 0.16
  const rxRaw = axes && axes.length > 2 ? (Number(axes[2]) || 0) : 0;
  const ryRaw = axes && axes.length > 3 ? (Number(axes[3]) || 0) : 0;
  const rMag = Math.hypot(rxRaw, ryRaw);
  let rx = 0;
  let ry = 0;
  if (rMag > GP_DEADZONE) {
    const rScale = Math.min(1, (rMag - GP_DEADZONE) / (1 - GP_DEADZONE)) / rMag;
    rx = rxRaw * rScale;
    ry = ryRaw * rScale;
  }

  if (anyBtn || lx !== 0 || ly !== 0 || rx !== 0 || ry !== 0) {
    setInputMode('gamepad');
    unlockAudio();
  }

  if (gpMenuStickCooldown > 0) {
    gpMenuStickCooldown = Math.max(0, gpMenuStickCooldown - dt);
  }

  // Edge-triggered button helpers (inline, zero allocations)
  const jp0 = gpCurrButtons[0] === 1 && gpPrevButtons[0] === 0; // A / Cross
  const jr0 = gpCurrButtons[0] === 0 && gpPrevButtons[0] === 1;
  const jp1 = gpCurrButtons[1] === 1 && gpPrevButtons[1] === 0; // B / Circle
  const jp2 = gpCurrButtons[2] === 1 && gpPrevButtons[2] === 0; // X / Square
  const jp3 = gpCurrButtons[3] === 1 && gpPrevButtons[3] === 0; // Y / Triangle
  const jp4 = gpCurrButtons[4] === 1 && gpPrevButtons[4] === 0; // LB / L1
  const jr4 = gpCurrButtons[4] === 0 && gpPrevButtons[4] === 1;
  const h4 = gpCurrButtons[4] === 1;
  const jp5 = gpCurrButtons[5] === 1 && gpPrevButtons[5] === 0; // RB / R1
  const jp6 = gpCurrButtons[6] === 1 && gpPrevButtons[6] === 0; // LT / L2
  const jp7 = gpCurrButtons[7] === 1 && gpPrevButtons[7] === 0; // RT / R2
  const jp8 = gpCurrButtons[8] === 1 && gpPrevButtons[8] === 0; // Select / Back
  const jp9 = gpCurrButtons[9] === 1 && gpPrevButtons[9] === 0; // Start / Options
  const jp10 = gpCurrButtons[10] === 1 && gpPrevButtons[10] === 0; // L3
  const jp11 = gpCurrButtons[11] === 1 && gpPrevButtons[11] === 0; // R3
  const jp14 = gpCurrButtons[14] === 1 && gpPrevButtons[14] === 0; // D-Pad Left
  const jp15 = gpCurrButtons[15] === 1 && gpPrevButtons[15] === 0; // D-Pad Right

  if (screenMode === 'title') {
    const navLeft = jp14 || jp4 || (lx < -0.55 && gpMenuStickCooldown <= 0);
    const navRight = jp15 || jp5 || (lx > 0.55 && gpMenuStickCooldown <= 0);
    if ((navLeft || navRight) && LEVELS.length > 0) {
      gpMenuStickCooldown = 0.24;
      const delta = navRight ? 1 : -1;
      const nextIdx = (selectedLevel + delta + LEVELS.length) % LEVELS.length;
      const st = loadLevel(nextIdx, true);
      setScreen('title', st);
    } else if (jp0 || jp9) {
      openBriefing(selectedLevel);
    }
  } else if (screenMode === 'briefing') {
    if (jp0 || jp9) {
      beginMemory();
    } else if (jp1) {
      setScreen('title');
    }
  } else if (screenMode === 'pause') {
    if (jp0 || jp9 || jp1) {
      setScreen('playing');
    } else if (jp3) {
      startGame(selectedLevel);
    }
  } else if (screenMode === 'complete') {
    if (jp0) {
      if (selectedLevel + 1 < LEVELS.length) {
        openBriefing(selectedLevel + 1);
      } else {
        startGame(selectedLevel);
      }
    } else if (jp2) {
      startGame(selectedLevel);
    } else if (jp1) {
      setScreen('title');
    }
  } else if (screenMode === 'playing' && engine) {
    if (jp9) {
      setScreen('pause');
    } else {
      // 3D movement via Left Stick + D-Pad (never fights keyboard when stick is idle)
      if (lx !== 0 || ly !== 0) {
        gpStickActive = true;
        if (typeof engine.setJoystick === 'function') {
          engine.setJoystick(lx, ly);
        }
      } else if (gpStickActive) {
        gpStickActive = false;
        if (typeof engine.setJoystick === 'function') {
          engine.setJoystick(0, 0);
        }
      }

      // Smooth 3D Camera Orbit via Right Stick
      if ((rx !== 0 || ry !== 0) && typeof engine.addCameraOrbit === 'function') {
        engine.addCameraOrbit(rx * dt * 165, ry * dt * 115);
      }

      // Canopy Sight (Select/Back or L3)
      if ((jp8 || jp10) && typeof engine.toggleEagleVision === 'function') {
        engine.toggleEagleVision();
      }

      // Toggle 3D Chase <-> Side Camera (R3)
      if (jp11 && typeof engine.toggleCameraMode === 'function') {
        engine.toggleCameraMode();
      }

      // Jump / Ledge Mantle / Wall-Kick (A / Cross held for variable jump)
      if (jp0 && typeof engine.setInput === 'function') {
        gpJumpHeld = true;
        engine.setInput('jump', true);
      } else if (jr0 && gpJumpHeld && typeof engine.setInput === 'function') {
        gpJumpHeld = false;
        engine.setInput('jump', false);
      }

      // Smart Vault (B / Circle)
      if (jp1 && typeof engine.triggerSmartVault === 'function') {
        engine.triggerSmartVault();
      }

      // LB / L1 acts as Side Flip on tap AND trick shift while held
      if (jp4) {
        gpLbUsedAsShift = false;
        gpLbHoldTime = 0;
      }
      if (h4) {
        gpLbHoldTime += dt;
      }

      // X / Square: Front Flip (or Side Flip if LB held)
      if (jp2 && typeof engine.triggerMove === 'function') {
        if (h4) {
          gpLbUsedAsShift = true;
          engine.triggerMove('sideflip');
        } else {
          engine.triggerMove('frontflip');
        }
      }

      // RB / R1: Kong (or Reverse if LB held)
      if (jp5 && typeof engine.triggerMove === 'function') {
        if (h4) {
          gpLbUsedAsShift = true;
          engine.triggerMove('reverse');
        } else {
          engine.triggerMove('kong');
        }
      }

      // Y / Triangle: Summit Call when nearViewpoint, else Gainer (or Reverse if LB held)
      if (jp3) {
        if (h4) {
          gpLbUsedAsShift = true;
          if (typeof engine.triggerMove === 'function') engine.triggerMove('reverse');
        } else {
          const nearVp = !!(engine.nearViewpoint || (engine.player && engine.player.nearViewpoint));
          if (nearVp && typeof engine.triggerSynchronize === 'function') {
            engine.triggerSynchronize();
          } else if (typeof engine.triggerMove === 'function') {
            engine.triggerMove('gainer');
          }
        }
      }

      // LT / L2 (> 0.35): Cork
      if (jp6 && typeof engine.triggerMove === 'function') {
        engine.triggerMove('cork');
      }

      // RT / R2 (> 0.35): Thief
      if (jp7 && typeof engine.triggerMove === 'function') {
        engine.triggerMove('thief');
      }

      // LB / L1 tap release -> Side Flip (when not used as trick shift)
      if (jr4 && !gpLbUsedAsShift && gpLbHoldTime < 0.35 && typeof engine.triggerMove === 'function') {
        engine.triggerMove('sideflip');
      }
    }
  }

  for (let i = 0; i < GP_BTN_COUNT; i++) {
    gpPrevButtons[i] = gpCurrButtons[i];
  }
}

function applyCamera(state, time) {
  if (!state) return;
  const player = state.player || { x: 0, y: 0, z: 0 };

  if (screenMode === 'title' || screenMode === 'briefing') {
    const orbitAngle = 0.55 + Math.sin(time * 0.22) * 0.72;
    const radius = screenMode === 'briefing' ? 6.2 : 5.4;
    const camX = player.x + Math.sin(orbitAngle) * radius;
    const camZ = player.z + Math.cos(orbitAngle) * radius;
    const camY = player.y + (screenMode === 'briefing' ? 2.75 : 2.35) + Math.sin(time * 0.35) * 0.22;
    const lookX = player.x;
    const lookY = player.y + 1.35;
    const lookZ = player.z - 2.6;
    const titleFov = 54;

    activeCamState.pos.x = camX;
    activeCamState.pos.y = camY;
    activeCamState.pos.z = camZ;
    activeCamState.lookAt.x = lookX;
    activeCamState.lookAt.y = lookY;
    activeCamState.lookAt.z = lookZ;
    activeCamState.fov = titleFov;

    if (camera) {
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lookX, lookY, lookZ);
      if (Math.abs(camera.fov - titleFov) > 0.05) {
        camera.fov = titleFov;
        camera.updateProjectionMatrix();
      }
    }
    return;
  }

  const cam = state.camera;
  if (!cam || !cam.pos || !cam.lookAt) return;

  const shake = typeof cam.shake === 'number' ? cam.shake : 0;
  const shakeX = shake > 0.001 ? Math.sin(time * 67.3) * shake : 0;
  const shakeY = shake > 0.001 ? Math.cos(time * 53.7) * shake * 0.75 : 0;
  const shakeZ = shake > 0.001 ? Math.sin(time * 43.1) * shake * 0.5 : 0;

  const px = cam.pos.x + shakeX;
  const py = cam.pos.y + shakeY;
  const pz = cam.pos.z + shakeZ;
  const targetFov = typeof cam.fov === 'number' ? cam.fov : 60;

  activeCamState.pos.x = px;
  activeCamState.pos.y = py;
  activeCamState.pos.z = pz;
  activeCamState.lookAt.x = cam.lookAt.x;
  activeCamState.lookAt.y = cam.lookAt.y;
  activeCamState.lookAt.z = cam.lookAt.z;
  activeCamState.fov = targetFov;

  if (camera) {
    camera.position.set(px, py, pz);
    camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }
}

function tick(ts) {
  rafId = window.requestAnimationFrame(tick);

  if (!lastTs) lastTs = ts;
  const rawDt = (ts - lastTs) / 1000;
  lastTs = ts;
  const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
  animTime += dt;

  // Poll Standard W3C Gamepad API smoothly every frame (zero allocations)
  pollGamepad(dt);

  // Step physics & camera state when playing (and keep idle/title animations alive)
  if (engine && typeof engine.update === 'function') {
    if (screenMode === 'playing' || screenMode === 'complete') {
      engine.update(dt);
    }
  }

  // Transition to Chapter Complete Epilogue overlay after celebratory beat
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

  // Trigger celebratory victory chord automatically if engine enters victory_salute state directly
  if (screenMode === 'playing' && player && player.state === 'victory_salute' && !saluteChordPlayed) {
    saluteChordPlayed = true;
    if (audio && typeof audio.playVictoryChord === 'function') {
      audio.playVictoryChord();
    }
  }

  // Advance 3D character rig, cloth physics, world atmosphere, and VFX
  if (screenMode !== 'pause') {
    if (baboon && typeof baboon.update === 'function' && player) {
      baboon.update(player, dt, animTime, ev);
    }

    // Emit continuous 3D motion-trail ribbons during all 7 parkour moves & Canopy Plunge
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

    if (rendererMode === 'canvas3d') {
      if (canvas3d && typeof canvas3d.update === 'function') {
        canvas3d.update(dt, animTime, state);
      }
    } else {
      if (world && typeof world.update === 'function') {
        world.update(dt, animTime, player, camera, ev);
      }

      if (vfx && typeof vfx.update === 'function') {
        vfx.update(dt, animTime, player, ev);
      }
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

  // Render active 3D scene (Three.js WebGL2 or True 3D Perspective Canvas-2D Fallback)
  if (rendererMode === 'canvas3d' && canvas3d) {
    try {
      canvas3d.render(state, activeCamState, animTime);
    } catch (renderErr) {
      showDiagnosticBar(`Canvas3D render error: ${renderErr && renderErr.message ? renderErr.message : String(renderErr)}`);
    }
  } else if (!contextLost && renderer && scene && camera) {
    try {
      renderer.render(scene, camera);
    } catch (renderErr) {
      showDiagnosticBar(`WebGL render error: ${renderErr && renderErr.message ? renderErr.message : String(renderErr)}`);
    }
  }

  // Diff-cached HUD update
  if (hud && typeof hud.update === 'function') {
    hud.update(state);
  }
}

function hideDiagnosticBar() {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('ac-diag-bar');
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
}

function showDiagnosticBar(message) {
  if (typeof document === 'undefined' || !document.body) return;
  const text = String(message || 'Graphics error detected').slice(0, 260);
  let bar = document.getElementById('ac-diag-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'ac-diag-bar';
    bar.setAttribute('role', 'alert');
    const msgEl = document.createElement('span');
    msgEl.className = 'ac-diag-msg';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ac-diag-btn';
    btn.textContent = 'Reset Cache & Reload';
    btn.addEventListener('click', async () => {
      try {
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((reg) => reg.unregister().catch(() => {})));
        }
        if (typeof caches !== 'undefined' && caches.keys) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k).catch(() => {})));
        }
      } catch (_resetErr) {
        // Proceed to hard reload
      }
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('fresh', String(Date.now()));
        window.location.replace(url.toString());
      } catch (_locErr) {
        window.location.reload();
      }
    });
    bar.appendChild(msgEl);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }
  const msgNode = bar.querySelector('.ac-diag-msg');
  if (msgNode) msgNode.textContent = text;
}

function replaceCanvasElement(oldCanvas) {
  const fresh = document.createElement('canvas');
  fresh.id = 'game-canvas';
  if (oldCanvas) {
    fresh.className = oldCanvas.className || '';
    const ariaLabel = oldCanvas.getAttribute('aria-label');
    if (ariaLabel) fresh.setAttribute('aria-label', ariaLabel);
    if (oldCanvas.parentNode) {
      oldCanvas.parentNode.replaceChild(fresh, oldCanvas);
    } else {
      document.body.appendChild(fresh);
    }
  } else {
    const shell = document.getElementById('game-shell') || document.body;
    shell.insertBefore(fresh, shell.firstChild);
  }
  canvas = fresh;
  return fresh;
}

function getForcedRendererFlag() {
  try {
    if (typeof window === 'undefined' || !window.location) return '';
    const params = new URLSearchParams(window.location.search || '');
    return (params.get('renderer') || '').toLowerCase();
  } catch (_e) {
    return '';
  }
}

function isForcedCanvasMode() {
  const flag = getForcedRendererFlag();
  return flag === 'canvas' || flag === 'canvas3d';
}

function createResilientRenderer() {
  const forced = getForcedRendererFlag();
  if (forced === 'canvas' || forced === 'canvas3d') {
    rendererInfo = 'mode=forced-canvas';
    return null;
  }

  let r = null;
  let shadowsEnabled = !isMobile;
  const errParts = [];
  let creationStatusMsg = '';

  const attachCreationListener = (el) => {
    if (!el || typeof el.addEventListener !== 'function') return;
    el.addEventListener(
      'webglcontextcreationerror',
      (ev) => {
        if (ev && ev.statusMessage) {
          creationStatusMsg = String(ev.statusMessage);
        }
      },
      { once: true }
    );
  };

  // Attempt 1: Hardware WebGL2 (stock Three.js options — NO pre-probe loseContext!)
  if (forced !== 'webgl1') {
    attachCreationListener(canvas);
    try {
      r = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        powerPreference: isMobile ? 'default' : 'high-performance'
      });
    } catch (err1) {
      errParts.push('wgl2-a:' + (err1 && err1.message ? err1.message : String(err1)));
      r = null;
    }

    // Attempt 2: Fresh <canvas> with bare zero-option Three.js WebGL2 defaults
    if (!r) {
      shadowsEnabled = false;
      const fresh2 = replaceCanvasElement(canvas);
      attachCreationListener(fresh2);
      try {
        r = new THREE.WebGLRenderer({ canvas: fresh2 });
      } catch (err2) {
        errParts.push('wgl2-b:' + (err2 && err2.message ? err2.message : String(err2)));
        r = null;
      }
    }
  }

  // Attempt 3: Real Hardware WebGL 1 via Three.js WebGL1Renderer on fresh <canvas>
  if (!r && typeof THREE.WebGL1Renderer === 'function') {
    shadowsEnabled = false;
    const fresh3 = replaceCanvasElement(canvas);
    attachCreationListener(fresh3);
    try {
      r = new THREE.WebGL1Renderer({
        canvas: fresh3,
        antialias: false
      });
    } catch (err3) {
      errParts.push('wgl1-a:' + (err3 && err3.message ? err3.message : String(err3)));
      r = null;
    }
  }

  // Attempt 4: Bare zero-option Hardware WebGL 1 on fresh <canvas>
  if (!r && typeof THREE.WebGL1Renderer === 'function') {
    shadowsEnabled = false;
    const fresh4 = replaceCanvasElement(canvas);
    attachCreationListener(fresh4);
    try {
      r = new THREE.WebGL1Renderer({ canvas: fresh4 });
    } catch (err4) {
      errParts.push('wgl1-b:' + (err4 && err4.message ? err4.message : String(err4)));
      r = null;
    }
  }

  if (!r) {
    const statusPart = creationStatusMsg ? `status=${creationStatusMsg}` : '';
    const errMsg = [statusPart, errParts.join(' | ')].filter(Boolean).join(' · ').slice(0, 220);
    rendererInfo = `webgl=failed · ${errMsg || 'context-null'}`;
    return null;
  }

  const isWgl2 = !!(r.capabilities && r.capabilities.isWebGL2);
  let gpuVendor = '';
  try {
    const gl = r.getContext && r.getContext();
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        gpuVendor = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').slice(0, 48);
      }
    }
  } catch (_gpuErr) {
    // Ignore restricted debug renderer info
  }
  rendererInfo = [
    isWgl2 ? 'WebGL2' : 'WebGL1',
    isMobile ? 'mobile-lambert' : 'desktop-pbr',
    gpuVendor || null
  ]
    .filter(Boolean)
    .join(' · ');

  r.setClearColor(isMobile ? 0x161210 : 0x0a1210, 1);
  if (isMobile || !shadowsEnabled || !isWgl2) {
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = false;
  } else {
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  r.setSize(viewW, viewH, false);
  return r;
}

function init() {
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (ev) => {
      const msg = (ev && ev.message) || (ev && ev.error && ev.error.message) || 'Runtime error';
      showDiagnosticBar(`Error: ${msg}`);
    });
    window.addEventListener('unhandledrejection', (ev) => {
      const reason = ev && ev.reason;
      const msg = reason && reason.message ? reason.message : String(reason || 'Unhandled promise rejection');
      showDiagnosticBar(`Async error: ${msg}`);
    });
  }

  try {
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
    if (renderer) {
      const isWgl2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
      rendererMode = isWgl2 ? 'webgl2' : 'webgl1';
      canvas3d = null;

      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        contextLost = true;
        showDiagnosticBar('WebGL context lost on device GPU. Waiting to restore or tap Reset Cache & Reload.');
      });

      canvas.addEventListener('webglcontextrestored', () => {
        contextLost = false;
        builtLevelIndex = -1;
        hideDiagnosticBar();
        try {
          renderer.setClearColor(isMobile ? 0x161210 : 0x0a1210, 1);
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
        } catch (restoreErr) {
          showDiagnosticBar(`WebGL restore failed: ${restoreErr && restoreErr.message ? restoreErr.message : String(restoreErr)}`);
        }
      });

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(60, viewW / viewH, 0.15, 420);

      const useLightPath = isMobile || !isWgl2;
      world = new World3D(scene, { isMobile: useLightPath });
      baboon = new BaboonRig3D({ isMobile: useLightPath });
      if (baboon.group) scene.add(baboon.group);
      if (baboon.worldClothGroup) scene.add(baboon.worldClothGroup);

      vfx = new VFX3D(scene);
    } else if (isForcedCanvasMode()) {
      rendererMode = 'canvas3d';
      replaceCanvasElement(canvas);
      canvas3d = new Canvas3DFallbackRenderer(canvas, { isMobile });
      if (!canvas3d.ctx) {
        renderWebGLFallback();
        onLangChange(renderWebGLFallback);
        return;
      }
      scene = null;
      camera = null;
      world = null;
      baboon = null;
      vfx = canvas3d;
    } else {
      // Hardware WebGL2 and WebGL1 both unavailable: show exact GPU diagnostic + Retry instead of flat Canvas fallback
      renderWebGLFallback();
      onLangChange(renderWebGLFallback);
      return;
    }

    engine = new Engine3D({ onEvent: handleEvent });
    audio = new AudioEngine();

    const hudCallbacks = {
      onOpenBriefing: (levelIdx) => {
        unlockAudio();
        openBriefing(typeof levelIdx === 'number' ? levelIdx : selectedLevel);
      },
      onBeginMemory: () => {
        beginMemory();
      },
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
      onToggleUnlockAll: () => {
        unlockAudio();
        setUnlockAll(!unlockAllFlag);
      },
      onSelectLevel: (idx) => {
        const keepTitle = screenMode === 'title';
        const st = loadLevel(idx, keepTitle);
        if (keepTitle) {
          setScreen('title', st);
        } else {
          openBriefing(idx);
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
    if (hud && typeof hud.setRendererInfo === 'function') {
      hud.setRendererInfo(rendererMode, rendererInfo);
    }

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
    setInputMode(detectInitialInputMode());
    bindInputModeListeners();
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

    // Load Chapter I live behind the Title Screen
    const initState = loadLevel(0, true);
    setScreen('title', initState);
    applyCamera(initState, 0);

    // Render frame 0 synchronously so the 3D canopy scene is immediately visible on load
    try {
      if (rendererMode === 'canvas3d' && canvas3d) {
        canvas3d.update(1 / 60, 0, initState);
        canvas3d.render(initState, activeCamState, 0);
      } else {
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
      }
    } catch (initRenderErr) {
      showDiagnosticBar(`Initial 3D render error: ${initRenderErr && initRenderErr.message ? initRenderErr.message : String(initRenderErr)}`);
    }

    // Public WebGL & Canvas3D QA & debugging handle
    window.BC3D = {
      start: (idx) => startGame(typeof idx === 'number' ? idx : selectedLevel),
      openBriefing: (idx) => openBriefing(typeof idx === 'number' ? idx : selectedLevel),
      beginMemory: () => beginMemory(),
      setUnlockAll: (val) => setUnlockAll(val),
      getInputMode: () => inputMode,
      setInputMode: (mode) => setInputMode(mode),
      pollGamepad: (dt = 1 / 60) => pollGamepad(dt),
      addCameraZoom: (d) => (engine && typeof engine.addCameraZoom === 'function' ? engine.addCameraZoom(d) : 1),
      setCameraZoom: (m) => (engine && typeof engine.setCameraZoom === 'function' ? engine.setCameraZoom(m) : 1),
      isMobile,
      rendererMode,
      rendererInfo,
      canvas3d,
      engine,
      baboon,
      world,
      vfx,
      hud,
      audio,
      i18n: I18N,
      getLang,
      setLang,
      getLoreWhisper,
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
  } catch (initErr) {
    showDiagnosticBar(`Init error: ${initErr && initErr.message ? initErr.message : String(initErr)}`);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
