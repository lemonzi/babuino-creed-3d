/* ============================================================================
 * Canopy Runner: Babuino 3D — 3D Gameplay Physics, 7-Move Parkour State Machine
 * & Cinematic Dual-Mode Camera Engine (v2.0)
 *
 * Coordinate system (Right-handed Three.js meters):
 *   +Y = UP | -Z = FORWARD along temple course | +X = RIGHT
 *   yaw = 0 faces -Z | +PI/2 faces -X | -PI/2 faces +X | PI faces +Z
 * ============================================================================ */

import { CFG, MOVES, MOVE_ORDER } from './config.js';
import { cloneLevel } from './levels.js';

const FIXED_DT = 1 / 60;
const VAULT_MOVE_IDS = new Set(['kong', 'reverse', 'thief']);

const DEFAULT_CFG = {
  GRAVITY: 32,
  RUN_SPEED: 9.2,
  SPRINT_SPEED: 11.8,
  JUMP_VEL: 13.0,
  WALL_SLIDE_MAX: 3.6,
  COYOTE_TIME: 0.14,
  JUMP_BUFFER: 0.15,
  MOVE_BUFFER: 0.18,
  PLAYER_RADIUS: 0.38,
  PLAYER_HEIGHT: 1.75,
  VAULT_RANGE: 2.9,
  COMBO_WINDOW: 3.6,
  LEDGE_GRAB_RANGE: 0.85,
  MANTLE_DURATION: 0.22,
  ROLL_DURATION: 0.28,
  SYNC_DURATION: 2.6,
  HAY_BOUNCE_TIME: 0.55,
  VICTORY_SALUTE_DURATION: 2.2,
  DESYNC_DISSOLVE_DURATION: 0.65,
  HAZARD_SHRINK: 0.24,
  CEILING_NUDGE: 0.35,
  CRUMBLE_SHAKE_TIME: 0.6,
  CRUMBLE_RESPAWN_TIME: 2.6,
  INVULN_DURATION: 1.25
};

const FALLBACK_MOVES = {
  frontflip: { id: 'frontflip', name: 'Front Flip',    creedTitle: 'Sunburst Roll',  category: 'flip',  duration: 0.60, speed: 11.6, vy: 9.4,  effHeight: 0.92, vaultBonusSpeed: 13.2, vaultBonusVy: 10.2, score: 200 },
  sideflip:  { id: 'sideflip',  name: 'Side Flip',     creedTitle: 'Canopy Barrel',  category: 'flip',  duration: 0.58, speed: 11.0, vy: 9.8,  effHeight: 0.94, vaultBonusSpeed: 12.4, vaultBonusVy: 10.6, score: 240 },
  kong:      { id: 'kong',      name: 'Kong Vault',    creedTitle: 'Primate Surge',  category: 'vault', duration: 0.64, speed: 14.2, vy: 10.8, effHeight: 1.12, vaultBonusSpeed: 18.0, vaultBonusVy: 12.6, score: 280 },
  reverse:   { id: 'reverse',   name: 'Reverse Vault', creedTitle: 'Whirlwind Rise', category: 'vault', duration: 0.68, speed: 6.6,  vy: 15.6, effHeight: 1.24, vaultBonusSpeed: 8.2,  vaultBonusVy: 16.8, score: 310 },
  gainer:    { id: 'gainer',    name: 'Gainer',        creedTitle: 'Moon-Kick Arc',  category: 'trick', duration: 0.80, speed: 15.4, vy: 14.0, effHeight: 1.24, vaultBonusSpeed: 16.8, vaultBonusVy: 14.6, score: 360 },
  cork:      { id: 'cork',      name: 'Cork',          creedTitle: 'Solar Helix',    category: 'trick', duration: 0.86, speed: 14.8, vy: 15.2, effHeight: 1.24, vaultBonusSpeed: 16.0, vaultBonusVy: 15.8, score: 450 },
  thief:     { id: 'thief',     name: 'Thief Vault',   creedTitle: 'Phantom Stride', category: 'vault', duration: 0.50, speed: 14.8, vy: 6.4,  effHeight: 0.98, vaultBonusSpeed: 17.4, vaultBonusVy: 7.4,  score: 260 }
};

function cfgVal(key) {
  if (CFG && CFG[key] !== undefined) return CFG[key];
  return DEFAULT_CFG[key];
}

function getMoveDef(moveId) {
  if (MOVES && MOVES[moveId]) return MOVES[moveId];
  return FALLBACK_MOVES[moveId] || null;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function expLerp(a, b, rate, dt) {
  return a + (b - a) * (1 - Math.exp(-rate * dt));
}

function approach(cur, target, maxDelta) {
  if (cur < target) return Math.min(cur + maxDelta, target);
  if (cur > target) return Math.max(cur - maxDelta, target);
  return target;
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, rate, dt) {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * (1 - Math.exp(-rate * dt)));
}

function yawForward(yaw) {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

function boxesOverlap3D(ax0, ay0, az0, ax1, ay1, az1, bx0, by0, bz0, bx1, by1, bz1) {
  return ax0 < bx1 && ax1 > bx0 && ay0 < by1 && ay1 > by0 && az0 < bz1 && az1 > bz0;
}

function parseLoreIndex(loreKey) {
  if (typeof loreKey === 'number' && Number.isFinite(loreKey)) {
    return Math.max(0, loreKey | 0);
  }
  if (typeof loreKey === 'string') {
    const m = loreKey.match(/(\d+)\s*$/);
    if (m) {
      const n = parseInt(m[1], 10);
      return Math.max(0, n > 0 ? n - 1 : n);
    }
  }
  return 0;
}

export class Engine3D {
  constructor(options = {}) {
    this._onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;

    this.level = null;
    this.levelIndex = 0;
    this.time = 0;
    this.completed = false;
    this.cameraMode = 'chase'; // 'chase' | 'side'
    this.nearVault = null;
    this.nearViewpoint = null;
    this._unlockAll = !!options.unlockAll;

    this._input = {
      forward: false,
      back: false,
      left: false,
      right: false,
      jump: false,
      vault: false
    };
    this._joyX = 0; // Continuous virtual 360° joystick X (-1 left .. +1 right)
    this._joyY = 0; // Continuous virtual 360° joystick Y (-1 up/forward .. +1 down/back)

    this._accum = 0;
    this._hitstopTimer = 0;
    this._slowMoTimer = 0;
    this._slowMoScale = 1;
    this._slowMoTriggeredForMove = false;

    this._coyoteTimer = 0;
    this._jumpBufferTimer = 0;
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._airMoveUsed = false;
    this._runHoldTimer = 0;
    this._lastStepHalfCycle = 0;

    this._ignoreVault = null;
    this._ignoreVaultTimer = 0;

    this._wallNormalX = 0;
    this._wallNormalZ = 0;
    this._wallObj = null;
    this._wallCoyoteTimer = 0;
    this._wallKickLockTimer = 0;

    this._ledgeCooldown = 0;
    this._mantleStart = { x: 0, y: 0, z: 0 };
    this._mantleEnd = { x: 0, y: 0, z: 0 };
    this._mantleTimer = 0;
    this._mantleDuration = cfgVal('MANTLE_DURATION');
    this._mantleTargetCrumble = null;

    this._rollTimer = 0;
    this._rollDuration = cfgVal('ROLL_DURATION');

    this._syncTimer = 0;
    this._syncDuration = cfgVal('SYNC_DURATION');
    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._leapTotalTime = 1.0;
    this._hayLandTimer = 0;
    this._victoryTimer = 0;
    this._fallWindAccum = 0;
    this._emittedLoreKeys = new Set();

    this._respawnPoint = { x: 0, y: 0, z: 0 };
    this._abyssY = -14;
    this._lastMoveId = null;

    // Camera internal state
    this._camOrbitYaw = 0;
    this._camOrbitPitch = 0;
    this._camOrbitHoldTimer = 0;
    this._camZoom = 1.0;
    this._camBasePos = { x: 0, y: 4, z: 9 };
    this._camBaseLookAt = { x: 0, y: 1.5, z: -4 };
    this._shakeMag = 0;
    this._shakePhase = 0;

    this.player = this._createPlayer(0, 0, 0, true);
    this.stats = this._createStats(0);
    this.camera = {
      pos: { x: 0, y: 4, z: 9 },
      lookAt: { x: 0, y: 1.5, z: -4 },
      fov: 58,
      shake: 0,
      zoom: 1.0
    };
  }

  _buildUnlockedMap(allUnlocked) {
    const map = {};
    for (let i = 0; i < MOVE_ORDER.length; i++) {
      map[MOVE_ORDER[i]] = !!allUnlocked;
    }
    return map;
  }

  _createPlayer(x, y, z, allUnlocked = true) {
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0, // 0 faces -Z
      facing: 1,
      grounded: true,
      state: 'idle',
      activeMove: null,
      moveTimer: 0,
      moveDuration: 0,
      moveProgress: 0,
      perfectVault: false,
      vaultAnchor: null,
      runCycle: 0,
      squashX: 1,
      squashY: 1,
      speedRatio: 0,
      invulnTimer: 0,
      desyncFlash: 0,
      desyncTimer: 0,
      fallTime: 0,
      fallSeverity: 0,
      health: 5,
      maxHealth: 5,
      sync: 5,
      maxSync: 5,
      eagleVision: 0,
      eagleVisionActive: false,
      nearVault: null,
      nearViewpoint: null,
      viewpointSynced: false,
      wallSide: 0,
      mantleProgress: 0,
      sideflipDir: 1,
      unlockedMoves: this._buildUnlockedMap(allUnlocked)
    };
  }

  _createStats(relicsTotal) {
    return {
      score: 0,
      combo: 0,
      maxCombo: 0,
      comboTimer: 0,
      comboRatio: 0,
      multiplier: 1,
      flow: 0,
      relicsCollected: 0,
      relicsTotal: relicsTotal || 0,
      movesMastered: new Set(),
      movesUsed: 0,
      perfectVaults: 0,
      timeElapsed: 0,
      desyncs: 0,
      grade: 'B'
    };
  }

  _emit(type, payload) {
    if (this._onEvent) {
      try {
        this._onEvent(type, payload || {});
      } catch (_err) {
        // Never allow listener errors to break simulation loop
      }
    }
  }

  _emitLore(loreKey, source, obj) {
    if (!loreKey || this._emittedLoreKeys.has(loreKey)) return;
    this._emittedLoreKeys.add(loreKey);
    const x = obj && typeof obj.x === 'number' ? obj.x : this.player.x;
    const y = obj && typeof obj.y === 'number' ? obj.y : this.player.y;
    const z = obj && typeof obj.z === 'number' ? obj.z : this.player.z;
    this._emit('lore', {
      loreKey,
      loreIndex: parseLoreIndex(loreKey),
      levelIndex: this.levelIndex,
      source,
      x,
      y,
      z,
      pos: { x, y, z }
    });
  }

  _addShake(amount) {
    this._shakeMag = Math.min(1.0, Math.max(this._shakeMag, amount));
  }

  _getPlayerHeight() {
    const p = this.player;
    if (p.activeMove && p.moveProgress >= 0.04 && p.moveProgress <= 0.94) {
      const def = getMoveDef(p.activeMove);
      if (def && typeof def.effHeight === 'number') return def.effHeight;
    }
    if (p.state === 'roll') return 1.05;
    return cfgVal('PLAYER_HEIGHT');
  }

  /* --------------------------------------------------------------------------
   * Public API
   * -------------------------------------------------------------------------- */

  loadLevel(idx = 0) {
    const lvl = cloneLevel(idx);
    this.level = lvl;
    this.levelIndex = typeof lvl.index === 'number' ? lvl.index : (idx | 0);
    this.time = 0;
    this.completed = false;

    const sp = lvl.spawn || { x: 0, y: 0, z: 0 };
    this._respawnPoint = { x: sp.x, y: sp.y, z: sp.z };

    // Determine safe abyss threshold (default -14, or below viewpoint hay bed if deeper)
    let abyssY = typeof lvl.abyssY === 'number' ? lvl.abyssY : -14;
    if (lvl.viewpoint && typeof lvl.viewpoint.hayY === 'number') {
      abyssY = Math.min(abyssY, lvl.viewpoint.hayY - 8);
    }
    this._abyssY = abyssY;

    // Chapter I uses progressive Mastery Shrines unless Free-Run (unlockAll) is enabled;
    // Chapters II & III always unlock all 7 disciplines!
    const hasShrines = Array.isArray(lvl.shrines) && lvl.shrines.length > 0;
    const startAllUnlocked = this._unlockAll || this.levelIndex > 0 || !hasShrines;

    this.player = this._createPlayer(sp.x, sp.y, sp.z, startAllUnlocked);
    this.stats = this._createStats(Array.isArray(lvl.relics) ? lvl.relics.length : 0);

    // Reset transient timers & buffers
    this._accum = 0;
    this._hitstopTimer = 0;
    this._slowMoTimer = 0;
    this._slowMoScale = 1;
    this._slowMoTriggeredForMove = false;
    this._coyoteTimer = cfgVal('COYOTE_TIME');
    this._jumpBufferTimer = 0;
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._airMoveUsed = false;
    this._runHoldTimer = 0;
    this._lastStepHalfCycle = 0;
    this._ignoreVault = null;
    this._ignoreVaultTimer = 0;
    this._wallNormalX = 0;
    this._wallNormalZ = 0;
    this._wallObj = null;
    this._wallCoyoteTimer = 0;
    this._wallKickLockTimer = 0;
    this._ledgeCooldown = 0;
    this._mantleTimer = 0;
    this._mantleTargetCrumble = null;
    this._rollTimer = 0;
    this._syncTimer = 0;
    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._hayLandTimer = 0;
    this._victoryTimer = 0;
    this._fallWindAccum = 0;
    this._emittedLoreKeys = new Set();
    if (Array.isArray(lvl.loreZones)) {
      for (let i = 0; i < lvl.loreZones.length; i++) {
        lvl.loreZones[i].triggered = false;
      }
    }
    this._lastMoveId = null;

    // Reset input state cleanly on level load
    this._input.forward = false;
    this._input.back = false;
    this._input.left = false;
    this._input.right = false;
    this._input.jump = false;
    this._input.vault = false;
    this._joyX = 0;
    this._joyY = 0;

    // Reset camera orbit and snap immediately behind spawn
    this._camOrbitYaw = 0;
    this._camOrbitPitch = 0;
    this._camOrbitHoldTimer = 0;
    this._shakeMag = 0;
    this._shakePhase = 0;

    this._propColliders = this._buildPropColliders(lvl);
    this._updateSensors();
    this._snapCameraImmediate();

    return this.getState();
  }

  getPropColliders() {
    return Array.isArray(this._propColliders) ? this._propColliders : [];
  }

  _buildPropColliders(lvl) {
    const props = [];
    if (!lvl) return props;

    // 1. Stone Fire Braziers (matching World3D._buildBrazier: base 0.84m, bowl rim 1.12m, height 1.22m)
    if (Array.isArray(lvl.braziers)) {
      for (let i = 0; i < lvl.braziers.length; i++) {
        const br = lvl.braziers[i];
        props.push({
          x: br.x,
          y: br.y,
          z: br.z,
          w: 0.92,
          h: 1.22,
          d: 0.92,
          kind: 'brazier'
        });
      }
    }

    // 2. Solar Mastery Shrine Steles (matching World3D._buildShrine steleOffsetX & stepped plinth + obelisk)
    if (Array.isArray(lvl.shrines)) {
      for (let i = 0; i < lvl.shrines.length; i++) {
        const sh = lvl.shrines[i];
        const steleOffsetX = Math.abs(sh.x) < 1.3 ? -2.35 : 0;
        const sx = sh.x + steleOffsetX;
        props.push({
          x: sx,
          y: sh.y,
          z: sh.z,
          w: 1.34,
          h: 0.62,
          d: 1.34,
          kind: 'shrine_base'
        });
        props.push({
          x: sx,
          y: sh.y + 0.62,
          z: sh.z,
          w: 0.88,
          h: 2.35,
          d: 0.54,
          kind: 'shrine_shaft'
        });
      }
    }

    // 3. Checkpoint Obelisks (matching World3D._buildCheckpoint offsetX = 2.8)
    if (Array.isArray(lvl.checkpoints)) {
      for (let i = 0; i < lvl.checkpoints.length; i++) {
        const cp = lvl.checkpoints[i];
        const cx = cp.x + 2.8;
        props.push({
          x: cx,
          y: cp.y,
          z: cp.z,
          w: 1.12,
          h: 0.45,
          d: 1.12,
          kind: 'checkpoint_base'
        });
        props.push({
          x: cx,
          y: cp.y + 0.45,
          z: cp.z,
          w: 0.72,
          h: 3.10,
          d: 0.72,
          kind: 'checkpoint_shaft'
        });
      }
    }

    // 4. Chapter I La Lleona Stone Lioness Column (matching World3D._buildGironaLionessColumn)
    if ((lvl.index || 0) === 0 && Array.isArray(lvl.solids) && lvl.solids.length > 0) {
      const gateSolid = lvl.solids[0];
      const lx = gateSolid.x - Math.min(3.5, gateSolid.w * 0.44);
      const lz = Math.min(-3.2, gateSolid.z + gateSolid.d * 0.36);
      props.push({
        x: lx,
        y: gateSolid.y,
        z: lz,
        w: 0.86,
        h: 2.94,
        d: 0.86,
        kind: 'lleona'
      });
    }

    // 5. Low Archway Lintel Left Support Pillars (matching World3D._buildLintel leftPillar)
    if (Array.isArray(lvl.lintels)) {
      for (let i = 0; i < lvl.lintels.length; i++) {
        const l = lvl.lintels[i];
        const bottomY = l.bottomY != null ? l.bottomY : (l.y - l.h);
        const clearance = l.clearance != null ? l.clearance : 2.55;
        const floorY = typeof l.floorY === 'number' ? l.floorY : (bottomY - clearance);
        const pillarH = Math.max(1.2, l.y - floorY);
        props.push({
          x: l.x - (l.w * 0.5 + 0.42),
          y: floorY,
          z: l.z,
          w: 0.95,
          h: pillarH,
          d: l.d * 0.92,
          kind: 'lintel_pillar'
        });
      }
    }

    return props;
  }

  setUnlockAll(enabled) {
    this._unlockAll = !!enabled;
    if (this.player) {
      const hasShrines = !!(this.level && Array.isArray(this.level.shrines) && this.level.shrines.length > 0);
      if (this._unlockAll || this.levelIndex > 0 || !hasShrines) {
        this.player.unlockedMoves = this._buildUnlockedMap(true);
      } else {
        const nextMap = this._buildUnlockedMap(false);
        for (let i = 0; i < this.level.shrines.length; i++) {
          const sh = this.level.shrines[i];
          if (sh.unlocked && sh.moveId) {
            nextMap[sh.moveId] = true;
          }
        }
        this.player.unlockedMoves = nextMap;
      }
    }
    this._emit('unlock_all', {
      enabled: this._unlockAll,
      unlockedMoves: this.player ? { ...this.player.unlockedMoves } : this._buildUnlockedMap(true)
    });
    return this._unlockAll;
  }

  getUnlockAll() {
    return this._unlockAll;
  }

  isMoveUnlocked(moveId) {
    if (!getMoveDef(moveId)) return false;
    if (this._unlockAll || this.levelIndex > 0) return true;
    return !!(this.player && this.player.unlockedMoves && this.player.unlockedMoves[moveId]);
  }

  setJoystick(x, y) {
    const nx = clamp(Number(x) || 0, -1, 1);
    const ny = clamp(Number(y) || 0, -1, 1);
    const prevMag = Math.hypot(this._joyX, this._joyY);
    this._joyX = Math.abs(nx) < 0.08 ? 0 : nx;
    this._joyY = Math.abs(ny) < 0.08 ? 0 : ny;

    if (!this.level || this.completed) return;
    const vp = this.level.viewpoint;
    const pushedForward = this.cameraMode === 'side'
      ? (this._joyX > 0.55 || this._joyY < -0.55)
      : (this._joyY < -0.55);
    if (prevMag < 0.45 && pushedForward && vp && vp.synced && this._canLaunchLeapOfFaith()) {
      this._startLeapOfFaith();
    }
  }

  setMoveVector(x, y) {
    this.setJoystick(x, y);
  }

  setInput(action, pressed) {
    if (action === 'joystick' && pressed && typeof pressed === 'object') {
      this.setJoystick(pressed.x, pressed.y);
      return;
    }
    const key = action === 'up' ? 'forward' : (action === 'down' ? 'back' : action);
    if (!Object.prototype.hasOwnProperty.call(this._input, key)) return;

    const next = !!pressed;
    const prev = this._input[key];
    this._input[key] = next;

    if (!this.level || this.completed) return;

    const p = this.player;
    const vp = this.level.viewpoint;
    const vpSynced = !!(vp && vp.synced);

    // Rising edge handling
    if (!prev && next) {
      if (key === 'jump') {
        if (this._canLaunchLeapOfFaith()) {
          this._startLeapOfFaith();
          return;
        }
        this._jumpBufferTimer = cfgVal('JUMP_BUFFER');
      } else if (key === 'vault') {
        this.triggerSmartVault();
      } else if (
        (key === 'forward' || (this.cameraMode === 'side' && key === 'right')) &&
        vpSynced &&
        this._canLaunchLeapOfFaith()
      ) {
        this._startLeapOfFaith();
      }
    }

    // Variable jump height on release (skip during brief wall-kick launch grace)
    if (prev && !next && key === 'jump') {
      if (p.state === 'jump' && !p.activeMove && this._wallKickLockTimer <= 0 && p.vy > 5.5) {
        p.vy *= 0.62;
      }
    }
  }

  addCameraOrbit(dx, dy) {
    const x = Number(dx) || 0;
    const y = Number(dy) || 0;
    this._camOrbitYaw = clamp(this._camOrbitYaw - x * 0.0055, -1.15, 1.15);
    this._camOrbitPitch = clamp(this._camOrbitPitch + y * 0.0042, -0.35, 0.45);
    this._camOrbitHoldTimer = 0.65;
  }

  setCameraZoom(mult) {
    const next = clamp(Number(mult) || 1.0, 0.75, 1.35);
    this._camZoom = next;
    if (this.camera) this.camera.zoom = next;
    return next;
  }

  addCameraZoom(delta) {
    return this.setCameraZoom(this._camZoom + (Number(delta) || 0));
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'chase' ? 'side' : 'chase';
    this._emit('camera_mode', {
      mode: this.cameraMode,
      cameraMode: this.cameraMode
    });
    return this.cameraMode;
  }

  toggleEagleVision() {
    this.player.eagleVisionActive = !this.player.eagleVisionActive;
    this._emit('eagle_vision', {
      active: this.player.eagleVisionActive,
      enabled: this.player.eagleVisionActive
    });
    return this.player.eagleVisionActive;
  }

  triggerMove(moveId) {
    if (!this.level || this.completed) return false;
    const def = getMoveDef(moveId);
    if (!def) return false;

    if (!this.isMoveUnlocked(moveId)) {
      const p = this.player;
      this._emit('move_locked', {
        moveId,
        move: def,
        x: p.x,
        y: p.y,
        z: p.z,
        pos: { x: p.x, y: p.y, z: p.z }
      });
      return false;
    }

    this._moveBufferId = moveId;
    this._moveBufferTimer = cfgVal('MOVE_BUFFER');
    return this._tryExecuteBufferedMove();
  }

  triggerSmartVault() {
    if (!this.level || this.completed) return null;
    this._updateSensors();
    const nv = this.nearVault;
    let chosen = 'kong';

    if (nv) {
      const prefs = Array.isArray(nv.preferred)
        ? nv.preferred
        : (typeof nv.preferred === 'string' ? [nv.preferred] : []);
      const vaultPrefs = prefs.filter((id) => VAULT_MOVE_IDS.has(id) && this.isMoveUnlocked(id));

      if (this._input.back && this.isMoveUnlocked('reverse') && (vaultPrefs.includes('reverse') || vaultPrefs.length === 0)) {
        chosen = 'reverse';
      } else if (vaultPrefs.length > 0) {
        const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
        if (vaultPrefs.includes('thief') && horizSpeed >= cfgVal('RUN_SPEED') * 0.92 && vaultPrefs[0] !== 'kong') {
          chosen = 'thief';
        } else {
          chosen = vaultPrefs[0];
        }
      } else {
        const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
        const preferredFallback = horizSpeed >= cfgVal('RUN_SPEED') * 0.95
          ? ['kong', 'thief', 'reverse']
          : ['thief', 'kong', 'reverse'];
        chosen = preferredFallback.find((id) => this.isMoveUnlocked(id)) || (prefs[0] || 'kong');
      }
    } else {
      const fallbackOrder = ['kong', 'thief', 'reverse'];
      chosen = fallbackOrder.find((id) => this.isMoveUnlocked(id)) || 'kong';
    }

    this.triggerMove(chosen);
    return chosen;
  }

  triggerSynchronize() {
    if (!this.level || this.completed) return false;
    const p = this.player;
    const vp = this.level.viewpoint;
    if (!vp) return false;
    if (
      p.state === 'synchronize' ||
      p.state === 'leap_of_faith' ||
      p.state === 'hay_land' ||
      p.state === 'victory_salute' ||
      p.state === 'desync'
    ) {
      return false;
    }

    this._updateSensors();
    if (!this.nearViewpoint) return false;

    const perchZ = typeof vp.perchZ === 'number' ? vp.perchZ : vp.z;
    p.x = vp.x;
    p.y = vp.y;
    p.z = perchZ;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.yaw = 0; // Face -Z over the jungle chasm & landing bed
    p.facing = 1;
    p.grounded = true;
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.moveTimer = 0;
    p.moveProgress = 0;
    p.fallTime = 0;
    p.fallSeverity = 0;
    p.state = 'synchronize';

    this._syncTimer = 0;
    this._syncDuration = cfgVal('SYNC_DURATION');
    this._readyForLeap = false;
    this._airMoveUsed = false;
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._jumpBufferTimer = 0;

    const firstSync = !vp.synced;
    vp.synced = true;
    p.viewpointSynced = true;

    if (firstSync) {
      this.stats.score += Math.round(cfgVal('VIEWPOINT_SCORE') * this.stats.multiplier);
      this.stats.flow = 1.0;
      p.health = p.maxHealth;
      p.sync = p.maxSync;
    }

    const pos = { x: p.x, y: p.y, z: p.z };
    this._emit('synchronize', { viewpoint: vp, x: p.x, y: p.y, z: p.z, pos });
    this._emit('doves', {
      x: p.x,
      y: p.y + 1.2,
      z: p.z,
      pos: { x: p.x, y: p.y + 1.2, z: p.z },
      count: 12
    });
    return true;
  }

  update(dt) {
    if (!this.level) return this.getState();

    const rawDt = clamp(Number(dt) || 0, 0, 0.05);
    this.time += rawDt;

    const p = this.player;

    // Canopy Sight / Eagle Vision smooth lerp (4.5/s) independent of hitstop/slow-mo
    const targetEv = p.eagleVisionActive ? 1 : 0;
    p.eagleVision = approach(p.eagleVision, targetEv, 4.5 * rawDt);

    if (p.desyncFlash > 0) {
      p.desyncFlash = Math.max(0, p.desyncFlash - rawDt);
    }
    if (p.invulnTimer > 0) {
      p.invulnTimer = Math.max(0, p.invulnTimer - rawDt);
    }

    // Micro-hitstop on Perfect Vaults (~0.04s)
    if (this._hitstopTimer > 0) {
      this._hitstopTimer = Math.max(0, this._hitstopTimer - rawDt);
      this._updateCamera(rawDt);
      return this.getState();
    }

    // Slow-motion apex scaling (0.42x on Cork / Gainer / Canopy Plunge)
    let timeScale = 1.0;
    if (this._slowMoTimer > 0) {
      this._slowMoTimer = Math.max(0, this._slowMoTimer - rawDt);
      const blend = this._slowMoTimer < 0.08 ? (1 - this._slowMoTimer / 0.08) : 0;
      timeScale = this._slowMoScale + (1.0 - this._slowMoScale) * blend;
    }

    const scaledDt = rawDt * timeScale;
    this._accum += scaledDt;

    let steps = 0;
    const maxSteps = 4;
    while (this._accum >= FIXED_DT - 1e-7 && steps < maxSteps) {
      this._fixedStep(FIXED_DT);
      this._accum -= FIXED_DT;
      steps++;
    }
    if (this._accum > FIXED_DT * 2) {
      this._accum = 0;
    }

    this._updateCamera(rawDt);
    return this.getState();
  }

  getState() {
    return {
      level: this.level,
      levelIndex: this.levelIndex,
      player: this.player,
      camera: this.camera,
      cameraMode: this.cameraMode,
      time: this.time,
      stats: this.stats,
      nearVault: this.nearVault,
      nearViewpoint: this.nearViewpoint,
      eagleVision: this.player ? this.player.eagleVision : 0,
      unlockAll: this._unlockAll,
      unlockedMoves: this.player ? this.player.unlockedMoves : null,
      completed: this.completed
    };
  }

  /* --------------------------------------------------------------------------
   * Fixed 60Hz Simulation Step
   * -------------------------------------------------------------------------- */

  _fixedStep(dt) {
    const p = this.player;
    if (!this.completed) {
      this.stats.timeElapsed += dt;
    }

    // Combo & Flow decay
    this._updateComboAndFlow(dt);

    // Advance crumbling stone slabs every tick
    this._stepCrumblePlatforms(dt);

    // Squash & stretch recovery
    p.squashX = expLerp(p.squashX, 1.0, 12, dt);
    p.squashY = expLerp(p.squashY, 1.0, 12, dt);

    // Cooldowns & buffers
    if (this._jumpBufferTimer > 0) this._jumpBufferTimer = Math.max(0, this._jumpBufferTimer - dt);
    if (this._moveBufferTimer > 0) {
      this._moveBufferTimer = Math.max(0, this._moveBufferTimer - dt);
      if (this._moveBufferTimer <= 0) this._moveBufferId = null;
    }
    if (this._coyoteTimer > 0 && !p.grounded) {
      this._coyoteTimer = Math.max(0, this._coyoteTimer - dt);
    }
    if (this._wallCoyoteTimer > 0) {
      this._wallCoyoteTimer = Math.max(0, this._wallCoyoteTimer - dt);
    }
    if (this._wallKickLockTimer > 0) {
      this._wallKickLockTimer = Math.max(0, this._wallKickLockTimer - dt);
    }
    if (this._ledgeCooldown > 0) {
      this._ledgeCooldown = Math.max(0, this._ledgeCooldown - dt);
    }
    if (this._ignoreVaultTimer > 0) {
      this._ignoreVaultTimer = Math.max(0, this._ignoreVaultTimer - dt);
      if (this._ignoreVaultTimer <= 0) this._ignoreVault = null;
    }

    // Special cinematic / locked states
    if (p.state === 'desync') {
      this._stepDesync(dt);
      this._updateSensors();
      return;
    }
    if (p.state === 'synchronize') {
      this._stepSynchronize(dt);
      this._updateSensors();
      return;
    }
    if (p.state === 'leap_of_faith') {
      this._stepLeapOfFaith(dt);
      this._updateSensors();
      return;
    }
    if (p.state === 'hay_land') {
      this._stepHayLand(dt);
      this._updateSensors();
      return;
    }
    if (p.state === 'victory_salute') {
      this._stepVictorySalute(dt);
      this._updateSensors();
      return;
    }
    if (p.state === 'mantle') {
      this._stepMantle(dt);
      this._updateSensors();
      return;
    }

    // Update vault/viewpoint sensors before evaluating buffered inputs
    this._updateSensors();

    // Try buffered parkour move first
    if (this._moveBufferId) {
      this._tryExecuteBufferedMove();
    }

    // Compute wish movement vector based on active 3D camera mode
    const wish = this._computeWishDirection();
    const wishMag = Math.hypot(wish.x, wish.z);

    // Try buffered jump (Canopy Plunge, wall-kick while airborne on wall, or ground/coyote jump)
    if (this._jumpBufferTimer > 0) {
      if (this._canLaunchLeapOfFaith()) {
        this._jumpBufferTimer = 0;
        this._startLeapOfFaith();
        return;
      } else if (!p.grounded && (p.state === 'wallslide' || this._wallCoyoteTimer > 0)) {
        this._performWallKick();
      } else if (p.grounded || this._coyoteTimer > 0) {
        this._performJump();
      }
    }

    // Advance active parkour move timer & slow-mo apex triggers
    this._stepActiveMove(dt);

    // Advance parkour landing roll timer
    if (p.state === 'roll') {
      this._rollTimer -= dt;
      if (this._rollTimer <= 0) {
        this._rollTimer = 0;
        p.state = p.grounded ? (wishMag > 0.1 ? 'run' : 'idle') : 'fall';
      }
    }

    // Horizontal acceleration / responsive mid-air control / landing assist
    this._stepHorizontalMovement(wish, wishMag, dt);

    // Gravity (with wall-slide cap)
    const grav = cfgVal('GRAVITY');
    if (!p.grounded) {
      p.vy -= grav * dt;
      if (p.state === 'wallslide') {
        const slideCap = -cfgVal('WALL_SLIDE_MAX');
        if (p.vy < slideCap) p.vy = slideCap;
      } else if (p.vy < -34) {
        p.vy = -34;
      }
    }

    // Integrate & resolve 3D collisions (solids, crumblePlatforms, lintels, vaults, walls, beams)
    const prevY = p.y;
    const prevVy = p.vy;
    const wasGrounded = p.grounded;
    this._integrateAndCollide(dt, prevY);

    // Wall-slide detection when airborne near a vertical wall
    this._checkWallSlide();

    // Automatic 3D Ledge Grab & Mantle when falling near a solid or crumbling slab rim (0.85m catch)
    if (!p.grounded && p.state !== 'mantle') {
      if (this._tryAutoMantle(wish)) {
        this._updateSensors();
        return;
      }
    }

    // Landing transition & coyote refresh
    if (p.grounded) {
      this._coyoteTimer = cfgVal('COYOTE_TIME');
      this._airMoveUsed = false;
      this._wallObj = null;
      p.wallSide = 0;
      p.fallTime = 0;
      p.fallSeverity = 0;
      this._fallWindAccum = 0;

      if (!wasGrounded) {
        this._handleLanding(prevVy);
      }
    } else {
      // Multi-stage falling telemetry for expressive 3D falling choreography & wind-streaks
      this._updateFallTelemetry(dt);
    }

    // Update character yaw, runCycle, footsteps, speedRatio, and locomotion state
    this._updateLocomotionVisuals(wish, wishMag, dt);

    // World interactions: Shrines, Relics, Checkpoints, Spatial Lore Landmarks, Hay Bed, Hazards & Abyss
    this._checkShrines();
    this._checkRelics();
    this._checkCheckpoints();
    this._checkLoreZones();
    this._checkHayBed();
    this._checkHazardsAndAbyss();

    // Refresh sensors after movement
    this._updateSensors();
  }

  _updateFallTelemetry(dt) {
    const p = this.player;
    if (p.vy < -0.5 && p.state !== 'wallslide' && p.state !== 'mantle') {
      p.fallTime += dt;
      const speedFactor = clamp((-p.vy - 3.0) / 14.0, 0, 1);
      const timeFactor = clamp(p.fallTime / 1.05, 0, 1);
      p.fallSeverity = clamp(Math.max(speedFactor, timeFactor * 0.85), 0, 1);

      if (p.fallSeverity > 0.48) {
        this._fallWindAccum += dt;
        if (this._fallWindAccum >= 0.09) {
          this._fallWindAccum = 0;
          this._emit('fall_wind', {
            severity: p.fallSeverity,
            fallTime: p.fallTime,
            vy: p.vy,
            x: p.x,
            y: p.y,
            z: p.z,
            pos: { x: p.x, y: p.y, z: p.z }
          });
        }
      }
    } else if (p.vy > 0.5 || p.state === 'wallslide') {
      p.fallTime = 0;
      p.fallSeverity = approach(p.fallSeverity, 0, 6.0 * dt);
      this._fallWindAccum = 0;
    }
  }

  /* --------------------------------------------------------------------------
   * Crumbling Ancient Stone Slabs Lifecycle
   * -------------------------------------------------------------------------- */

  _stepCrumblePlatforms(dt) {
    const list = this.level && this.level.crumblePlatforms;
    if (!Array.isArray(list)) return;

    const respawnTime = cfgVal('CRUMBLE_RESPAWN_TIME');

    for (let i = 0; i < list.length; i++) {
      const cp = list[i];
      if (cp.state === 'shaking') {
        cp.timer = Math.max(0, (cp.timer || 0) - dt);
        cp.shakePhase = (cp.shakePhase || 0) + dt * 44;
        if (cp.timer <= 0) {
          cp.state = 'fallen';
          cp.timer = respawnTime;
          cp.dropOffset = 0;
          cp.respawnAlpha = 0;
          this._emit('crumble_fall', {
            platform: cp,
            index: i,
            x: cp.x,
            y: cp.y,
            z: cp.z,
            pos: { x: cp.x, y: cp.y, z: cp.z }
          });
        }
      } else if (cp.state === 'fallen') {
        cp.timer = Math.max(0, (cp.timer || 0) - dt);
        cp.dropOffset = Math.min(14, (cp.dropOffset || 0) + dt * 16);
        cp.respawnAlpha = cp.timer < 0.45 ? clamp(1 - cp.timer / 0.45, 0, 1) : 0;
        if (cp.timer <= 0) {
          cp.state = 'intact';
          cp.timer = 0;
          cp.shakePhase = 0;
          cp.dropOffset = 0;
          cp.respawnAlpha = 1;
          this._emit('crumble_respawn', {
            platform: cp,
            index: i,
            x: cp.x,
            y: cp.y,
            z: cp.z,
            pos: { x: cp.x, y: cp.y, z: cp.z }
          });
        }
      }
    }
  }

  _triggerCrumble(cp, index) {
    if (!cp || cp.state !== 'intact') return;
    cp.state = 'shaking';
    cp.timer = cfgVal('CRUMBLE_SHAKE_TIME');
    cp.shakePhase = 0;
    this._emit('crumble_shake', {
      platform: cp,
      index,
      x: cp.x,
      y: cp.y,
      z: cp.z,
      pos: { x: cp.x, y: cp.y, z: cp.z }
    });
  }

  _resetCrumblePlatforms() {
    const list = this.level && this.level.crumblePlatforms;
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      const cp = list[i];
      cp.state = 'intact';
      cp.timer = 0;
      cp.shakePhase = 0;
      cp.dropOffset = 0;
      cp.respawnAlpha = 1;
    }
  }

  /* --------------------------------------------------------------------------
   * Navigation, Lane Guidance & Movement
   * -------------------------------------------------------------------------- */

  _computeWishDirection() {
    const inp = this._input;
    const jx = this._joyX;
    const jy = this._joyY;
    let wishX = 0;
    let wishZ = 0;

    if (this.cameraMode === 'side') {
      // Camera sits at +X looking -X, so -Z runs left-to-right on screen!
      const digitalFwd = ((inp.right || inp.forward) ? 1 : 0) - ((inp.left || inp.back) ? 1 : 0);
      const analogFwd = Math.abs(jx) >= Math.abs(jy) ? jx : -jy;
      const sideFwd = clamp(digitalFwd + analogFwd, -1, 1);
      wishZ = -sideFwd;

      // Subtle gentle X-centering toward active/upcoming solid, crumbling slab, or vault centerline
      if (Math.abs(sideFwd) > 0.05) {
        const targetX = this._findSideGuideX();
        const dx = targetX - this.player.x;
        if (Math.abs(dx) > 0.08) {
          wishX = clamp(dx * 0.55, -0.55, 0.55);
        }
      }
    } else {
      // 'chase' mode: W/Up -> -Z, S/Down -> +Z, A/Left -> -X, D/Right -> +X
      const inFwd = clamp(((inp.forward ? 1 : 0) - (inp.back ? 1 : 0)) - jy, -1, 1);
      const inRight = clamp(((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) + jx, -1, 1);
      const oy = this._camOrbitYaw;
      const sinY = Math.sin(oy);
      const cosY = Math.cos(oy);

      wishX = inFwd * (-sinY) + inRight * cosY;
      wishZ = inFwd * (-cosY) + inRight * (-sinY);
    }

    const len = Math.hypot(wishX, wishZ);
    if (len > 1) {
      wishX /= len;
      wishZ /= len;
    }

    return { x: wishX, z: wishZ };
  }

  _findLandingGuide(lookAheadMin = -1.0, lookAheadMax = 15.0) {
    const p = this.player;
    const lvl = this.level;
    if (!lvl) return null;

    let best = null;
    let bestScore = Infinity;

    const considerList = (list, isCrumble) => {
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (isCrumble && s.state === 'fallen') continue;
        const zMin = s.z - s.d * 0.5;
        const zMax = s.z + s.d * 0.5;
        // Distance forward along -Z from player to platform's near edge (zMax)
        const aheadStart = p.z - zMax;
        const aheadEnd = p.z - zMin;
        if (aheadEnd < lookAheadMin || aheadStart > lookAheadMax) continue;

        const zDist = (p.z <= zMax && p.z >= zMin) ? 0 : Math.abs(aheadStart);
        const yDist = Math.abs(s.y - p.y);
        if (yDist > 5.5) continue;
        const xDist = Math.abs(s.x - p.x);
        const score = zDist + yDist * 1.15 + xDist * 0.35;
        if (score < bestScore) {
          bestScore = score;
          best = s;
        }
      }
    };

    considerList(lvl.solids, false);
    considerList(lvl.crumblePlatforms, true);
    considerList(lvl.beams, false);
    return best;
  }

  _findSideGuideX() {
    const p = this.player;
    const lvl = this.level;
    if (!lvl) return p.x;

    // 1. If near viewpoint, align gently to perch X
    if (this.nearViewpoint && typeof this.nearViewpoint.x === 'number') {
      return this.nearViewpoint.x;
    }

    // 2. If a vault is directly ahead within 8.5m along -Z, align gently with it
    if (Array.isArray(lvl.vaults)) {
      let bestV = null;
      let bestDz = Infinity;
      for (let i = 0; i < lvl.vaults.length; i++) {
        const v = lvl.vaults[i];
        const dz = p.z - v.z;
        if (dz >= -1.2 && dz <= 8.5 && Math.abs(v.y - p.y) <= 3.0) {
          if (dz < bestDz) {
            bestDz = dz;
            bestV = v;
          }
        }
      }
      if (bestV) return bestV.x;
    }

    // 3. Otherwise align toward the centerline of the active/upcoming solid, crumbling slab, or beam
    const guide = this._findLandingGuide(-1.0, 14.5);
    return guide ? guide.x : 0;
  }

  _stepHorizontalMovement(wish, wishMag, dt) {
    const p = this.player;
    const runSpeed = cfgVal('RUN_SPEED');
    const sprintSpeed = cfgVal('SPRINT_SPEED');

    if (p.grounded && wishMag > 0.15) {
      this._runHoldTimer = Math.min(2.0, this._runHoldTimer + dt);
    } else if (p.grounded) {
      this._runHoldTimer = Math.max(0, this._runHoldTimer - dt * 3.0);
    }

    const sprintBlend = clamp(
      Math.max((this._runHoldTimer - 0.35) / 0.55, this.stats.flow * 1.15),
      0,
      1
    );
    const maxGroundSpeed = runSpeed + (sprintSpeed - runSpeed) * sprintBlend;

    // During an active 3D parkour move:
    // - Crisp launch momentum early (<= 0.30), responsive full mid-air steering after (> 0.30) on ALL 7 moves!
    // - Gentle forward-platform X-centering landing assist so diagonal/offset leaps stay safely on bridges!
    if (p.activeMove) {
      const steerAccel = p.moveProgress > 0.30 ? 28 : 14;
      if (wishMag > 0.08) {
        const curSpd = Math.hypot(p.vx, p.vz);
        const cap = Math.max(sprintSpeed * 1.52, curSpd);
        p.vx += wish.x * steerAccel * dt;
        p.vz += wish.z * steerAccel * dt;
        const nextSpd = Math.hypot(p.vx, p.vz);
        if (nextSpd > cap) {
          p.vx = (p.vx / nextSpd) * cap;
          p.vz = (p.vz / nextSpd) * cap;
        }
      }

      // Gentle forward-platform X-centering landing assist when moving forward (-Z) without strong sideways steering
      if (!p.grounded && p.vz < -1.5 && Math.abs(wish.x) < 0.25) {
        const ahead = this._findLandingGuide(0.4, 15.0);
        if (ahead) {
          const dx = ahead.x - p.x;
          const deadband = Math.max(0.45, ahead.w * 0.16);
          if (Math.abs(dx) > deadband) {
            p.vx += clamp(dx * 3.6, -4.8, 4.8) * dt;
          }
        }
      }
      return;
    }

    if (p.grounded) {
      const accel = 54;
      const friction = p.state === 'roll' ? 10 : 42;
      if (wishMag > 0.05) {
        const curSpd = Math.hypot(p.vx, p.vz);
        const targetSpd = Math.max(maxGroundSpeed * wishMag, curSpd - 9.5 * dt);
        const targetVx = wish.x * targetSpd;
        const targetVz = wish.z * targetSpd;
        p.vx = approach(p.vx, targetVx, accel * dt);
        p.vz = approach(p.vz, targetVz, accel * dt);
      } else {
        const curSpd = Math.hypot(p.vx, p.vz);
        if (curSpd > 0.001) {
          const nextSpd = Math.max(0, curSpd - friction * dt);
          const ratio = nextSpd / curSpd;
          p.vx *= ratio;
          p.vz *= ratio;
        } else {
          p.vx = 0;
          p.vz = 0;
        }
      }
    } else {
      // Responsive airborne steering while conserving vault/trick velocity
      const airAccel = 28;
      const curSpd = Math.hypot(p.vx, p.vz);
      if (wishMag > 0.05) {
        const targetSpd = Math.max(maxGroundSpeed * wishMag, curSpd);
        const targetVx = wish.x * targetSpd;
        const targetVz = wish.z * targetSpd;
        p.vx = approach(p.vx, targetVx, airAccel * dt);
        p.vz = approach(p.vz, targetVz, airAccel * dt);
      } else {
        const drag = Math.exp(-1.5 * dt);
        p.vx *= drag;
        p.vz *= drag;
      }
    }
  }

  _performJump() {
    const p = this.player;
    p.vy = cfgVal('JUMP_VEL');
    p.grounded = false;
    this._coyoteTimer = 0;
    this._jumpBufferTimer = 0;
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.moveTimer = 0;
    p.moveProgress = 0;
    p.state = 'jump';
    p.squashX = 0.86;
    p.squashY = 1.18;

    this._emit('jump', {
      x: p.x,
      y: p.y,
      z: p.z,
      pos: { x: p.x, y: p.y, z: p.z },
      wallKick: false
    });
  }

  _performWallKick() {
    const p = this.player;
    const nx = this._wallNormalX;
    const nz = this._wallNormalZ;

    p.vx = nx * 8.4;
    p.vz = nz * 8.4 - 7.8;
    p.vy = cfgVal('WALL_JUMP_VY') || cfgVal('JUMP_VEL') * 1.03;
    p.grounded = false;
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.state = 'jump';
    p.wallSide = 0;
    p.squashX = 0.84;
    p.squashY = 1.20;
    if (Math.hypot(p.vx, p.vz) > 0.2) {
      p.yaw = Math.atan2(-p.vx, -p.vz);
    }

    this._wallObj = null;
    this._wallCoyoteTimer = 0;
    this._wallKickLockTimer = 0.16;
    this._jumpBufferTimer = 0;
    this._airMoveUsed = false; // Wall-kick resets air chain!

    this._emit('jump', {
      x: p.x,
      y: p.y,
      z: p.z,
      pos: { x: p.x, y: p.y, z: p.z },
      wallKick: true
    });
  }

  /* --------------------------------------------------------------------------
   * 7-Move 3D Parkour Execution (lane-aware & bridge-safe!)
   * -------------------------------------------------------------------------- */

  _tryExecuteBufferedMove() {
    const moveId = this._moveBufferId;
    if (!moveId) return false;
    const def = getMoveDef(moveId);
    if (!def) {
      this._moveBufferId = null;
      return false;
    }
    if (!this.isMoveUnlocked(moveId)) {
      this._moveBufferId = null;
      return false;
    }

    const p = this.player;
    if (
      p.state === 'synchronize' ||
      p.state === 'leap_of_faith' ||
      p.state === 'hay_land' ||
      p.state === 'victory_salute' ||
      p.state === 'desync' ||
      p.state === 'mantle'
    ) {
      return false;
    }

    const isVaultMove = VAULT_MOVE_IDS.has(moveId);
    const nv = isVaultMove ? this._findNearVault() : null;
    const isPerfectVault = !!(isVaultMove && nv);

    // Don't interrupt an active move mid-flight unless near completion or chaining a Perfect Vault
    if (p.activeMove && p.moveProgress < 0.72 && !isPerfectVault) {
      return false;
    }

    // Anti-infinite-flight gate
    const onSurface = p.grounded || this._coyoteTimer > 0 || p.state === 'wallslide' || this._wallCoyoteTimer > 0;
    if (!onSurface && !isPerfectVault && this._airMoveUsed) {
      return false;
    }

    // Consume buffer and execute!
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._jumpBufferTimer = 0;

    // Orient yaw toward current directional input if held, else keep facing
    const wish = this._computeWishDirection();
    const wishMag = Math.hypot(wish.x, wish.z);
    if (wishMag > 0.15) {
      p.yaw = Math.atan2(-wish.x, -wish.z);
    }

    const fwd = yawForward(p.yaw);
    const curFwdSpeed = p.vx * fwd.x + p.vz * fwd.z;

    let launchSpeed = def.speed || cfgVal('RUN_SPEED');
    let launchVy = def.vy || cfgVal('JUMP_VEL');

    if (isPerfectVault) {
      p.perfectVault = true;
      p.vaultAnchor = {
        x: clamp(p.x, nv.x - nv.w * 0.35, nv.x + nv.w * 0.35),
        y: nv.y + nv.h,
        z: nv.z
      };
      this._ignoreVault = nv;
      this._ignoreVaultTimer = (def.duration || 0.6) + 0.22;

      // Gently lift feet clear of vault base if approaching flush (zero toe-snags)
      if (p.y < nv.y + 0.2) {
        p.y = nv.y + 0.2;
      }

      launchSpeed = def.vaultBonusSpeed || launchSpeed * 1.18;
      launchVy = def.vaultBonusVy || launchVy * 1.12;

      // Perfect vault resets air chain so player can combo into an aerial trick!
      this._airMoveUsed = false;
      this._hitstopTimer = 0.04;
      this._addShake(0.22);
      this.stats.perfectVaults += 1;
    } else {
      p.perfectVault = false;
      p.vaultAnchor = null;
      this._airMoveUsed = true;
    }

    const rightX = Math.cos(p.yaw);
    const rightZ = -Math.sin(p.yaw);

    if (moveId === 'sideflip') {
      // Lane-aware 3D lateral barrel-roll carve — weaves stylishly ON the causeway, NEVER yeets off bridges!
      const speed = Math.max(curFwdSpeed, launchSpeed);
      const lateralInput = clamp(((this._input.right ? 1 : 0) - (this._input.left ? 1 : 0)) + this._joyX, -1, 1);
      const guide = this._findLandingGuide(-1.5, 11.0);
      const guideX = guide ? guide.x : p.x;
      const safeHalfW = guide ? Math.max(1.2, guide.w * 0.5 - 0.95) : 3.2;

      let lateralCarve = 0;
      if (Math.abs(lateralInput) > 0.15) {
        p.sideflipDir = lateralInput < 0 ? -1 : 1;
        lateralCarve = this.cameraMode === 'chase' ? lateralInput * 2.4 : p.sideflipDir * 1.1;
      } else {
        const offsetFromCenter = p.x - guideX;
        if (Math.abs(offsetFromCenter) > 0.45) {
          // Carve back toward the platform centerline!
          p.sideflipDir = offsetFromCenter > 0 ? -1 : 1;
          lateralCarve = clamp(-offsetFromCenter * 2.1, -2.0, 2.0);
        } else {
          p.sideflipDir = -(p.sideflipDir || -1);
          lateralCarve = p.sideflipDir * 1.25;
        }
      }

      let vx = fwd.x * speed + rightX * lateralCarve;
      const vz = fwd.z * speed + rightZ * lateralCarve;

      // Clamp predicted X after ~0.42s so sideflip never yeets off the bridge edge!
      if (guide) {
        const predX = p.x + vx * 0.42;
        const minSafeX = guideX - safeHalfW;
        const maxSafeX = guideX + safeHalfW;
        if (predX < minSafeX) {
          vx = (minSafeX - p.x) / 0.42;
        } else if (predX > maxSafeX) {
          vx = (maxSafeX - p.x) / 0.42;
        }
      }

      p.vx = vx;
      p.vz = vz;
      p.vy = launchVy;
    } else if (moveId === 'kong') {
      // Head-first high-arc Superman catapult across wide chasms
      const speed = Math.max(curFwdSpeed, isPerfectVault ? Math.max(launchSpeed, 18.0) : Math.max(launchSpeed, 14.2));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.max(launchVy, 12.6) : Math.max(launchVy, 10.8);
    } else if (moveId === 'thief') {
      // Feet-first ultra-low razor-flat speed hurdle beneath low stone archways
      const speed = Math.max(curFwdSpeed + 1.2, isPerfectVault ? Math.max(launchSpeed, 17.4) : Math.max(launchSpeed, 14.8));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.min(launchVy, 7.4) : Math.min(launchVy, 6.4);
    } else if (moveId === 'reverse') {
      // Steep vertical-axis 360° pirouette vault straight up onto elevated temple balconies
      const speed = isPerfectVault ? Math.min(launchSpeed, 8.2) : Math.min(launchSpeed, 6.6);
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.max(launchVy, 16.8) : Math.max(launchVy, 15.6);
    } else if (moveId === 'gainer') {
      // Wide forward-soaring laid-out moon-kick somersault across waterfall gorges
      const speed = Math.max(curFwdSpeed, Math.max(launchSpeed, 15.4));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = Math.max(launchVy, 14.0);
    } else if (moveId === 'cork') {
      // Peak-hangtime Solar Helix corkscrew — centered cleanly toward upcoming terrace (NO blind sideways drift!)
      const speed = Math.max(curFwdSpeed, Math.max(launchSpeed, 14.8));
      const ahead = this._findLandingGuide(1.0, 16.0);
      const centerAssistX = ahead ? clamp((ahead.x - p.x) * 1.15, -1.6, 1.6) : 0;
      p.vx = fwd.x * speed + centerAssistX;
      p.vz = fwd.z * speed;
      p.vy = Math.max(launchVy, 15.2);
    } else {
      // frontflip & fallback: compact tucked forward cannonball under low lintels -> landing roll
      const speed = Math.max(curFwdSpeed, launchSpeed);
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = launchVy;
    }

    p.grounded = false;
    this._coyoteTimer = 0;
    this._wallObj = null;
    p.wallSide = 0;
    p.activeMove = moveId;
    p.state = moveId;
    p.moveDuration = def.duration || 0.60;
    p.moveTimer = p.moveDuration;
    p.moveProgress = 0;
    p.squashX = 0.84;
    p.squashY = 1.22;
    this._slowMoTriggeredForMove = false;

    // Score, combo, variety & flow
    const varietyBonus = this._lastMoveId && this._lastMoveId !== moveId ? 0.15 : 0;
    this._lastMoveId = moveId;

    this.stats.movesMastered.add(moveId);
    this.stats.movesUsed += 1;
    this.stats.combo = this.stats.comboTimer > 0 ? this.stats.combo + 1 : 1;
    if (this.stats.combo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.combo;
    }
    this.stats.comboTimer = cfgVal('COMBO_WINDOW');
    this.stats.comboRatio = 1;
    this.stats.multiplier = 1 + Math.min(4, this.stats.combo * 0.5);
    this.stats.flow = clamp(
      this.stats.flow + (isPerfectVault ? 0.24 : 0.14) + varietyBonus,
      0,
      1
    );

    const baseScore = def.score || 220;
    const gained = Math.round(baseScore * (isPerfectVault ? 1.5 : 1.0) * this.stats.multiplier);
    this.stats.score += gained;
    this._updateGrade();

    this._emit('move', {
      moveId,
      id: moveId,
      move: def,
      perfect: isPerfectVault,
      perfectVault: isPerfectVault,
      score: gained,
      combo: this.stats.combo,
      multiplier: this.stats.multiplier,
      x: p.x,
      y: p.y,
      z: p.z,
      pos: { x: p.x, y: p.y, z: p.z },
      player: p
    });

    return true;
  }

  _stepActiveMove(dt) {
    const p = this.player;
    if (!p.activeMove) return;

    p.moveTimer = Math.max(0, p.moveTimer - dt);
    const dur = Math.max(0.05, p.moveDuration || 0.6);
    p.moveProgress = clamp(1 - p.moveTimer / dur, 0, 1);

    // Brief 0.42x slow-mo apex on Cork & Gainer for cinematic flair!
    if (
      !this._slowMoTriggeredForMove &&
      (p.activeMove === 'cork' || p.activeMove === 'gainer') &&
      p.moveProgress >= 0.30 &&
      p.vy <= 3.2
    ) {
      this._slowMoTriggeredForMove = true;
      this._slowMoScale = 0.42;
      this._slowMoTimer = p.activeMove === 'cork' ? 0.22 : 0.16;
    }

    if (p.moveTimer <= 0) {
      p.activeMove = null;
      p.perfectVault = false;
      p.vaultAnchor = null;
      p.moveProgress = 0;
      if (!p.grounded) {
        p.state = p.vy > 0 ? 'jump' : 'fall';
      }
    }
  }

  /* --------------------------------------------------------------------------
   * Tightened 3D Bounding-Box Collision, Ceiling Corner Nudge & Crumbling Slabs
   * -------------------------------------------------------------------------- */

  _resolveCeilingHit(box, r, effH, prevY) {
    const p = this.player;
    const botY = box.y - box.h;
    if (!(p.vy > 0 && prevY + effH <= botY + 0.38 && p.y + effH > botY)) return;

    const minX = box.x - box.w * 0.5;
    const maxX = box.x + box.w * 0.5;
    const minZ = box.z - box.d * 0.5;
    const maxZ = box.z + box.d * 0.5;

    // 3D Ceiling Corner Nudge (0.35m): smoothly slip past outer overhang corners without losing momentum!
    const nudgeLimit = cfgVal('CEILING_NUDGE');
    const penLeft = (p.x + r) - minX;
    const penRight = maxX - (p.x - r);
    const penFront = (p.z + r) - minZ;
    const penBack = maxZ - (p.z - r);
    const minPen = Math.min(penLeft, penRight, penFront, penBack);

    if (minPen > 0 && minPen <= nudgeLimit) {
      const push = minPen + 0.02;
      if (minPen === penLeft) {
        p.x -= push;
      } else if (minPen === penRight) {
        p.x += push;
      } else if (minPen === penFront) {
        p.z -= push;
      } else {
        p.z += push;
      }
      return;
    }

    // Solid overhead bonk (e.g. plain Jump hitting a low stone archway lintel or stair underside!)
    p.y = botY - effH;
    p.vy = 0;
  }

  _integrateAndCollide(dt, prevY) {
    const p = this.player;
    const lvl = this.level;
    const r = cfgVal('PLAYER_RADIUS');
    const effH = this._getPlayerHeight();

    // 1. Horizontal integration (X & Z)
    p.x += p.vx * dt;
    p.z += p.vz * dt;

    this._resolveHorizontalCollisions(lvl.solids, r, effH, 'solid');
    this._resolveHorizontalCollisions(lvl.crumblePlatforms, r, effH, 'crumble');
    this._resolveHorizontalCollisions(lvl.lintels, r, effH, 'solid');
    this._resolveHorizontalCollisions(lvl.beams, r, effH, 'solid');
    this._resolveHorizontalCollisions(lvl.vaults, r, effH, 'vault');
    this._resolveHorizontalCollisions(lvl.walls, r, effH, 'wall');
    this._resolveHorizontalCollisions(this._propColliders, r, effH, 'prop');

    // 2. Vertical integration (Y)
    p.y += p.vy * dt;
    p.grounded = false;

    // Resolve solids top & underside (with 0.35m ceiling corner nudge)
    if (Array.isArray(lvl.solids)) {
      for (let i = 0; i < lvl.solids.length; i++) {
        const s = lvl.solids[i];
        const minX = s.x - s.w * 0.5;
        const maxX = s.x + s.w * 0.5;
        const minZ = s.z - s.d * 0.5;
        const maxZ = s.z + s.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = s.y;
        if (p.vy <= 0 && prevY >= topY - 0.36 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy > 0) {
          this._resolveCeilingHit(s, r, effH, prevY);
        }
      }
    }

    // Resolve crumbling ancient stone slabs (walkable while intact or shaking; triggers shake on contact!)
    if (Array.isArray(lvl.crumblePlatforms)) {
      for (let i = 0; i < lvl.crumblePlatforms.length; i++) {
        const cp = lvl.crumblePlatforms[i];
        if (cp.state === 'fallen') continue;
        const minX = cp.x - cp.w * 0.5;
        const maxX = cp.x + cp.w * 0.5;
        const minZ = cp.z - cp.d * 0.5;
        const maxZ = cp.z + cp.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = cp.y;
        if (p.vy <= 0 && prevY >= topY - 0.36 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
          if (cp.state === 'intact') {
            this._triggerCrumble(cp, i);
          }
        } else if (p.vy > 0) {
          this._resolveCeilingHit(cp, r, effH, prevY);
        }
      }
    }

    // Resolve low 3D stone archway lintels (overhead ceiling bonk on plain Jump; passable underneath for Thief/FrontFlip/SideFlip!)
    if (Array.isArray(lvl.lintels)) {
      for (let i = 0; i < lvl.lintels.length; i++) {
        const ln = lvl.lintels[i];
        const minX = ln.x - ln.w * 0.5;
        const maxX = ln.x + ln.w * 0.5;
        const minZ = ln.z - ln.d * 0.5;
        const maxZ = ln.z + ln.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = ln.y;
        if (p.vy <= 0 && prevY >= topY - 0.36 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy > 0) {
          this._resolveCeilingHit(ln, r, effH, prevY);
        }
      }
    }

    // Resolve vaults top (clean pass-through during kong/thief/reverse with zero far-edge toe snags!)
    if (Array.isArray(lvl.vaults)) {
      const inVaultPass = !!(p.activeMove && VAULT_MOVE_IDS.has(p.activeMove));
      for (let i = 0; i < lvl.vaults.length; i++) {
        const v = lvl.vaults[i];
        if (v === this._ignoreVault) continue;
        if (inVaultPass && (p.perfectVault || p.moveProgress < 0.88)) continue;

        const minX = v.x - v.w * 0.5;
        const maxX = v.x + v.w * 0.5;
        const minZ = v.z - v.d * 0.5;
        const maxZ = v.z + v.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = v.y + v.h;
        if (p.vy <= 0 && prevY >= topY - 0.30 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        }
      }
    }

    // Resolve decorative pedestal & pillar tops (braziers, Solar Shrines, Checkpoints, La Lleona, lintel pillars)
    if (Array.isArray(this._propColliders)) {
      for (let i = 0; i < this._propColliders.length; i++) {
        const pr = this._propColliders[i];
        const minX = pr.x - pr.w * 0.5;
        const maxX = pr.x + pr.w * 0.5;
        const minZ = pr.z - pr.d * 0.5;
        const maxZ = pr.z + pr.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = pr.y + pr.h;
        if (p.vy <= 0 && prevY >= topY - 0.32 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        }
      }
    }

    // Resolve stairs & stone balconies (beams) as TRUE 3D SOLIDS: standable top + solid underside bonk!
    if (Array.isArray(lvl.beams)) {
      for (let i = 0; i < lvl.beams.length; i++) {
        const b = lvl.beams[i];
        const minX = b.x - b.w * 0.5;
        const maxX = b.x + b.w * 0.5;
        const minZ = b.z - b.d * 0.5;
        const maxZ = b.z + b.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = b.y;
        if (p.vy <= 0 && prevY >= topY - 0.34 && p.y <= topY + 0.04) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy > 0) {
          this._resolveCeilingHit(b, r, effH, prevY);
        }
      }
    }

    // Resolve Sky Perch / Viewpoint beam as standable one-way perch
    const vp = lvl.viewpoint;
    if (vp) {
      const z0 = Math.min(vp.z, typeof vp.perchZ === 'number' ? vp.perchZ : vp.z) - 0.85;
      const z1 = Math.max(vp.z, typeof vp.perchZ === 'number' ? vp.perchZ : vp.z) + 0.85;
      const halfW = 1.0;
      if (p.x + r > vp.x - halfW && p.x - r < vp.x + halfW && p.z + r > z0 && p.z - r < z1) {
        if (p.vy <= 0 && prevY >= vp.y - 0.36 && p.y <= vp.y + 0.04) {
          p.y = vp.y;
          p.vy = 0;
          p.grounded = true;
        }
      }
    }
  }

  _resolveHorizontalCollisions(list, r, effH, kind) {
    if (!Array.isArray(list)) return;
    const p = this.player;
    const inVaultPass = !!(p.activeMove && VAULT_MOVE_IDS.has(p.activeMove));

    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (kind === 'crumble' && b.state === 'fallen') continue;
      if (kind === 'vault') {
        if (b === this._ignoreVault) continue;
        if (inVaultPass && (p.perfectVault || p.moveProgress < 0.88)) continue;
      }

      let topY;
      let botY;
      if (kind === 'solid' || kind === 'crumble') {
        topY = b.y;
        botY = b.y - b.h;
      } else {
        // vaults & walls have baseY = b.y, extending up to b.y + b.h
        botY = b.y;
        topY = b.y + b.h;
      }

      // Skip if cleanly above top surface (with small step tolerance) or cleanly underneath
      if (p.y >= topY - 0.18 || p.y + effH <= botY + 0.05) continue;

      const minX = b.x - b.w * 0.5;
      const maxX = b.x + b.w * 0.5;
      const minZ = b.z - b.d * 0.5;
      const maxZ = b.z + b.d * 0.5;

      const ox1 = (p.x + r) - minX;
      const ox2 = maxX - (p.x - r);
      const oz1 = (p.z + r) - minZ;
      const oz2 = maxZ - (p.z - r);

      if (ox1 <= 0 || ox2 <= 0 || oz1 <= 0 || oz2 <= 0) continue;

      const minOx = ox1 < ox2 ? ox1 : ox2;
      const minOz = oz1 < oz2 ? oz1 : oz2;

      if (minOx < minOz) {
        if (ox1 < ox2) {
          p.x -= ox1;
          if (p.vx > 0) p.vx = 0;
          if (kind === 'wall') {
            this._wallNormalX = -1;
            this._wallNormalZ = 0;
            this._wallObj = b;
            this._wallCoyoteTimer = 0.15;
          }
        } else {
          p.x += ox2;
          if (p.vx < 0) p.vx = 0;
          if (kind === 'wall') {
            this._wallNormalX = 1;
            this._wallNormalZ = 0;
            this._wallObj = b;
            this._wallCoyoteTimer = 0.15;
          }
        }
      } else {
        if (oz1 < oz2) {
          p.z -= oz1;
          if (p.vz > 0) p.vz = 0;
          if (kind === 'wall') {
            this._wallNormalX = 0;
            this._wallNormalZ = -1;
            this._wallObj = b;
            this._wallCoyoteTimer = 0.15;
          }
        } else {
          p.z += oz2;
          if (p.vz < 0) p.vz = 0;
          if (kind === 'wall') {
            this._wallNormalX = 0;
            this._wallNormalZ = 1;
            this._wallObj = b;
            this._wallCoyoteTimer = 0.15;
          }
        }
      }
    }
  }

  _checkWallSlide() {
    const p = this.player;
    const walls = this.level && this.level.walls;
    if (p.grounded || !Array.isArray(walls) || walls.length === 0 || p.activeMove) {
      if (p.state === 'wallslide') p.state = p.grounded ? 'idle' : 'fall';
      return;
    }

    const r = cfgVal('PLAYER_RADIUS');
    const h = cfgVal('PLAYER_HEIGHT');
    const probe = 0.22;

    let touching = null;
    let nx = 0;
    let nz = 0;

    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      if (p.y + h * 0.2 > w.y + w.h || p.y + h * 0.85 < w.y) continue;

      const minX = w.x - w.w * 0.5;
      const maxX = w.x + w.w * 0.5;
      const minZ = w.z - w.d * 0.5;
      const maxZ = w.z + w.d * 0.5;

      const nearZ = p.z + r > minZ && p.z - r < maxZ;
      const nearX = p.x + r > minX && p.x - r < maxX;

      if (nearZ && Math.abs((p.x + r) - minX) <= probe) {
        touching = w;
        nx = -1;
        nz = 0;
        break;
      }
      if (nearZ && Math.abs((p.x - r) - maxX) <= probe) {
        touching = w;
        nx = 1;
        nz = 0;
        break;
      }
      if (nearX && Math.abs((p.z + r) - minZ) <= probe) {
        touching = w;
        nx = 0;
        nz = -1;
        break;
      }
      if (nearX && Math.abs((p.z - r) - maxZ) <= probe) {
        touching = w;
        nx = 0;
        nz = 1;
        break;
      }
    }

    if (touching && p.vy <= 0.5) {
      this._wallObj = touching;
      this._wallNormalX = nx;
      this._wallNormalZ = nz;
      this._wallCoyoteTimer = 0.16;
      this._airMoveUsed = false;
      p.wallSide = nx !== 0 ? -nx : (touching.side === 'left' ? -1 : 1);
      p.state = 'wallslide';
      const cap = -cfgVal('WALL_SLIDE_MAX');
      if (p.vy < cap) p.vy = cap;
    } else if (p.state === 'wallslide') {
      p.state = 'fall';
      p.wallSide = 0;
    }
  }

  _tryAutoMantle(wish) {
    const p = this.player;
    if (!this.level || this._ledgeCooldown > 0) return false;
    if (p.vy > 3.2) return false; // Catch near apex or descent

    const r = cfgVal('PLAYER_RADIUS');
    const maxCatchDy = cfgVal('LEDGE_GRAB_RANGE'); // 0.85m vertical catch (generous, respects 3.75m+ high-balcony gates!)
    const grabMargin = 0.62;

    const tryList = (list, isCrumble) => {
      if (!Array.isArray(list)) return false;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (isCrumble && s.state === 'fallen') continue;
        const topY = s.y;
        const dy = topY - p.y;
        if (dy < 0.15 || dy > maxCatchDy) continue;

        const minX = s.x - s.w * 0.5;
        const maxX = s.x + s.w * 0.5;
        const minZ = s.z - s.d * 0.5;
        const maxZ = s.z + s.d * 0.5;

        const insideX = p.x > minX + 0.12 && p.x < maxX - 0.12;
        const insideZ = p.z > minZ + 0.12 && p.z < maxZ - 0.12;
        if (insideX && insideZ) continue;

        if (
          p.x < minX - (r + grabMargin) ||
          p.x > maxX + (r + grabMargin) ||
          p.z < minZ - (r + grabMargin) ||
          p.z > maxZ + (r + grabMargin)
        ) {
          continue;
        }

        const inset = Math.min(0.52, s.w * 0.25, s.d * 0.25);
        const targetX = clamp(p.x, minX + inset, maxX - inset);
        const targetZ = clamp(p.z, minZ + inset, maxZ - inset);

        const toLedgeX = targetX - p.x;
        const toLedgeZ = targetZ - p.z;
        const dotWish = toLedgeX * wish.x + toLedgeZ * wish.z;
        if (dotWish < -0.55) continue;

        // Initiate smooth automatic 3D Ledge Mantle!
        this._mantleStart = { x: p.x, y: p.y, z: p.z };
        this._mantleEnd = { x: targetX, y: topY, z: targetZ };
        this._mantleDuration = cfgVal('MANTLE_DURATION');
        this._mantleTimer = this._mantleDuration;
        this._mantleTargetCrumble = isCrumble ? { platform: s, index: i } : null;
        p.state = 'mantle';
        p.mantleProgress = 0;
        p.activeMove = null;
        p.perfectVault = false;
        p.vaultAnchor = null;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.grounded = false;
        p.fallTime = 0;
        p.fallSeverity = 0;
        if (Math.hypot(toLedgeX, toLedgeZ) > 0.05) {
          p.yaw = Math.atan2(-toLedgeX, -toLedgeZ);
        }
        this._airMoveUsed = false;
        this._emit('step', { x: targetX, y: topY, z: targetZ, pos: { x: targetX, y: topY, z: targetZ } });
        return true;
      }
      return false;
    };

    return tryList(this.level.solids, false) || tryList(this.level.crumblePlatforms, true);
  }

  _stepMantle(dt) {
    const p = this.player;
    this._mantleTimer = Math.max(0, this._mantleTimer - dt);
    const t = clamp(1 - this._mantleTimer / this._mantleDuration, 0, 1);
    p.mantleProgress = t;

    const upT = Math.min(1, t * 1.45);
    const easeUp = 1 - Math.pow(1 - upT, 2);
    const pullT = clamp((t - 0.22) / 0.78, 0, 1);
    const easePull = pullT * pullT * (3 - 2 * pullT);

    p.x = this._mantleStart.x + (this._mantleEnd.x - this._mantleStart.x) * easePull;
    p.y = this._mantleStart.y + (this._mantleEnd.y - this._mantleStart.y) * easeUp;
    p.z = this._mantleStart.z + (this._mantleEnd.z - this._mantleStart.z) * easePull;

    if (this._mantleTimer <= 0) {
      p.x = this._mantleEnd.x;
      p.y = this._mantleEnd.y;
      p.z = this._mantleEnd.z;
      p.grounded = true;
      p.state = 'idle';
      p.mantleProgress = 0;
      this._ledgeCooldown = 0.28;
      this._coyoteTimer = cfgVal('COYOTE_TIME');
      this._airMoveUsed = false;

      if (this._mantleTargetCrumble) {
        this._triggerCrumble(this._mantleTargetCrumble.platform, this._mantleTargetCrumble.index);
        this._mantleTargetCrumble = null;
      }

      const fwd = yawForward(p.yaw);
      p.vx = fwd.x * 4.6;
      p.vz = fwd.z * 4.6;
      this._emit('land', {
        x: p.x,
        y: p.y,
        z: p.z,
        pos: { x: p.x, y: p.y, z: p.z },
        hard: false
      });
    }
  }

  _handleLanding(prevVy) {
    const p = this.player;
    const hard = prevVy < -14.5;
    p.squashX = hard ? 1.26 : 1.12;
    p.squashY = hard ? 0.74 : 0.88;
    if (hard) this._addShake(0.16);

    const horizSpeed = Math.hypot(p.vx, p.vz);
    const wasFrontflip = p.activeMove === 'frontflip';

    if (p.activeMove) {
      p.activeMove = null;
      p.perfectVault = false;
      p.vaultAnchor = null;
      p.moveTimer = 0;
      p.moveProgress = 0;
    }

    if (wasFrontflip || (hard && horizSpeed > 3.8)) {
      p.state = 'roll';
      this._rollTimer = this._rollDuration;
    }

    this._emit('land', {
      x: p.x,
      y: p.y,
      z: p.z,
      pos: { x: p.x, y: p.y, z: p.z },
      hard,
      impactVy: Math.abs(prevVy)
    });
  }

  _updateLocomotionVisuals(wish, wishMag, dt) {
    const p = this.player;
    const horizSpeed = Math.hypot(p.vx, p.vz);
    const sprintSpeed = cfgVal('SPRINT_SPEED');
    const runSpeed = cfgVal('RUN_SPEED');
    p.speedRatio = clamp(horizSpeed / sprintSpeed, 0, 1.5);

    if (!p.activeMove && p.state !== 'wallslide') {
      if (wishMag > 0.1) {
        const targetYaw = Math.atan2(-wish.x, -wish.z);
        p.yaw = lerpAngle(p.yaw, targetYaw, p.grounded ? 15 : 8, dt);
      } else if (horizSpeed > 0.8) {
        const targetYaw = Math.atan2(-p.vx, -p.vz);
        p.yaw = lerpAngle(p.yaw, targetYaw, 10, dt);
      }
    }
    p.facing = Math.cos(p.yaw) >= 0 ? 1 : -1;

    if (p.grounded && horizSpeed > 1.2 && p.state !== 'roll') {
      p.runCycle += horizSpeed * dt * 1.18;
      const halfCycle = Math.floor(p.runCycle / Math.PI);
      if (halfCycle !== this._lastStepHalfCycle) {
        this._lastStepHalfCycle = halfCycle;
        this._emit('step', {
          x: p.x,
          y: p.y,
          z: p.z,
          pos: { x: p.x, y: p.y, z: p.z }
        });
      }
    } else if (p.grounded) {
      p.runCycle = approach(p.runCycle, Math.round(p.runCycle / Math.PI) * Math.PI, 6 * dt);
    }

    if (!p.activeMove && p.state !== 'roll' && p.state !== 'wallslide') {
      if (p.grounded) {
        if (horizSpeed > runSpeed * 1.04) {
          p.state = 'sprint';
        } else if (horizSpeed > 0.65) {
          p.state = 'run';
        } else {
          p.state = 'idle';
        }
      } else {
        p.state = p.vy > 0.5 ? 'jump' : 'fall';
      }
    }
  }

  /* --------------------------------------------------------------------------
   * Sky Perch Summit Call, Canopy Plunge & 2.2s Hero-Orbit Victory Salute
   * -------------------------------------------------------------------------- */

  _canLaunchLeapOfFaith() {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;
    if (!vp || !vp.synced || this.completed) return false;
    if (p.state === 'leap_of_faith' || p.state === 'hay_land' || p.state === 'victory_salute' || p.state === 'desync') {
      return false;
    }
    if (p.state === 'synchronize') {
      return this._syncTimer >= this._syncDuration - 0.35;
    }
    return !!(this._readyForLeap || this.nearViewpoint);
  }

  _stepSynchronize(dt) {
    const p = this.player;
    this._syncTimer += dt;
    p.moveProgress = clamp(this._syncTimer / this._syncDuration, 0, 1);

    if (this._syncTimer >= this._syncDuration) {
      this._readyForLeap = true;
      p.state = 'idle';
      p.moveProgress = 0;

      if (
        this._input.forward ||
        this._input.jump ||
        (this.cameraMode === 'side' && this._input.right)
      ) {
        this._startLeapOfFaith();
      }
    }
  }

  _startLeapOfFaith() {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;
    if (!vp) return;

    const hayX = typeof vp.hayX === 'number' ? vp.hayX : vp.x;
    const hayY = typeof vp.hayY === 'number' ? vp.hayY : (vp.y - 12);
    const hayZ = typeof vp.hayZ === 'number' ? vp.hayZ : (vp.z - 12);
    const grav = cfgVal('GRAVITY');

    const popVy = 5.4;
    const dropH = Math.max(1.0, p.y - (hayY + 0.35));
    const totalT = (popVy + Math.sqrt(popVy * popVy + 2 * grav * dropH)) / grav;

    p.vx = (hayX - p.x) / totalT;
    p.vz = (hayZ - p.z) / totalT;
    p.vy = popVy;
    p.yaw = Math.atan2(-p.vx, -p.vz);
    p.facing = 1;
    p.grounded = false;
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.state = 'leap_of_faith';
    p.moveProgress = 0;
    p.fallTime = 0;
    p.fallSeverity = 0;

    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._leapTotalTime = totalT;
    this._slowMoScale = 0.42;
    this._slowMoTimer = 0.26;

    const pos = { x: p.x, y: p.y, z: p.z };
    this._emit('leap_of_faith', { viewpoint: vp, x: p.x, y: p.y, z: p.z, pos });
    this._emit('doves', {
      x: p.x,
      y: p.y + 0.8,
      z: p.z,
      pos: { x: p.x, y: p.y + 0.8, z: p.z },
      count: 8
    });
  }

  _stepLeapOfFaith(dt) {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;
    const grav = cfgVal('GRAVITY');

    this._leapElapsed += dt;
    p.moveProgress = clamp(this._leapElapsed / Math.max(0.1, this._leapTotalTime), 0, 1);

    p.vy -= grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;

    const hayY = vp && typeof vp.hayY === 'number' ? vp.hayY : -10;
    if (this._leapElapsed >= this._leapTotalTime || p.y <= hayY + 0.45) {
      this._enterHayLand();
    }
  }

  _enterHayLand() {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;
    const hayX = vp && typeof vp.hayX === 'number' ? vp.hayX : p.x;
    const hayY = vp && typeof vp.hayY === 'number' ? vp.hayY : p.y;
    const hayZ = vp && typeof vp.hayZ === 'number' ? vp.hayZ : p.z;

    p.x = hayX;
    p.y = hayY; // Flush contact on landing bed floor!
    p.z = hayZ;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = true;
    p.state = 'hay_land';
    p.moveProgress = 0;
    p.fallTime = 0;
    p.fallSeverity = 0;
    p.squashX = 1.28;
    p.squashY = 0.72;

    this._hayLandTimer = cfgVal('HAY_BOUNCE_TIME'); // 0.55s petal explosion
    this._addShake(0.28);

    const pos = { x: p.x, y: p.y, z: p.z };
    this._emit('hay_land', { x: p.x, y: p.y, z: p.z, pos });
  }

  _stepHayLand(dt) {
    const p = this.player;
    const dur = Math.max(0.1, cfgVal('HAY_BOUNCE_TIME'));
    this._hayLandTimer = Math.max(0, this._hayLandTimer - dt);
    p.moveProgress = clamp(1 - this._hayLandTimer / dur, 0, 1);

    if (this._hayLandTimer <= 0) {
      this._enterVictorySalute();
    }
  }

  _enterVictorySalute() {
    const p = this.player;
    p.state = 'victory_salute';
    p.yaw = 0;
    p.facing = 1;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = true;
    p.moveProgress = 0;
    p.squashX = 0.94;
    p.squashY = 1.08;

    this._victoryTimer = cfgVal('VICTORY_SALUTE_DURATION'); // 2.2s hero-orbit beat

    const pos = { x: p.x, y: p.y, z: p.z };
    this._emit('victory_salute', {
      levelIndex: this.levelIndex,
      level: this.level,
      duration: this._victoryTimer,
      x: p.x,
      y: p.y,
      z: p.z,
      pos
    });
  }

  _stepVictorySalute(dt) {
    const p = this.player;
    const dur = Math.max(0.1, cfgVal('VICTORY_SALUTE_DURATION'));
    this._victoryTimer = Math.max(0, this._victoryTimer - dt);
    p.moveProgress = clamp(1 - this._victoryTimer / dur, 0, 1);

    if (this._victoryTimer <= 0 && !this.completed) {
      this.completed = true;
      this.stats.score += 500;
      this._updateGrade();

      const pos = { x: p.x, y: p.y, z: p.z };
      this._emit('level_complete', {
        levelIndex: this.levelIndex,
        level: this.level,
        stats: this.stats,
        x: p.x,
        y: p.y,
        z: p.z,
        pos
      });
    }
  }

  /* --------------------------------------------------------------------------
   * Sensors, Shrines, Pickups, Checkpoints, Shrunk Hazards & Desync Dissolve
   * -------------------------------------------------------------------------- */

  _updateSensors() {
    this.nearVault = this._findNearVault();
    this.nearViewpoint = this._findNearViewpoint();
    this.player.nearVault = this.nearVault;
    this.player.nearViewpoint = this.nearViewpoint;
  }

  _findNearVault() {
    const lvl = this.level;
    if (!lvl || !Array.isArray(lvl.vaults) || lvl.vaults.length === 0) return null;

    const p = this.player;
    const range = cfgVal('VAULT_RANGE');
    const fwd = yawForward(p.yaw);

    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < lvl.vaults.length; i++) {
      const v = lvl.vaults[i];
      if (v === this._ignoreVault) continue;
      if (p.y < v.y - 1.15 || p.y > v.y + v.h + 0.75) continue;

      const minX = v.x - v.w * 0.5;
      const maxX = v.x + v.w * 0.5;
      const minZ = v.z - v.d * 0.5;
      const maxZ = v.z + v.d * 0.5;

      const cx = clamp(p.x, minX, maxX);
      const cz = clamp(p.z, minZ, maxZ);
      const distXZ = Math.hypot(p.x - cx, p.z - cz);
      if (distXZ > range) continue;

      const toX = v.x - p.x;
      const toZ = v.z - p.z;
      const dotFwd = toX * fwd.x + toZ * fwd.z;
      if (dotFwd < -(v.d * 0.55 + 0.35)) continue;

      if (distXZ < bestDist) {
        bestDist = distXZ;
        best = v;
      }
    }

    return best;
  }

  _findNearViewpoint() {
    const lvl = this.level;
    const vp = lvl && lvl.viewpoint;
    if (!vp) return null;

    const p = this.player;
    const perchZ = typeof vp.perchZ === 'number' ? vp.perchZ : vp.z;
    const zMin = Math.min(vp.z, perchZ) - 2.6;
    const zMax = Math.max(vp.z, perchZ) + 3.2;

    if (
      Math.abs(p.x - vp.x) <= 3.4 &&
      p.z >= zMin &&
      p.z <= zMax &&
      Math.abs(p.y - vp.y) <= 2.6
    ) {
      return vp;
    }

    return null;
  }

  _checkShrines() {
    const shrines = this.level && this.level.shrines;
    if (!Array.isArray(shrines) || shrines.length === 0) return;
    const p = this.player;

    for (let i = 0; i < shrines.length; i++) {
      const sh = shrines[i];
      if (sh.unlocked) continue;
      if (
        Math.hypot(p.x - sh.x, p.z - sh.z) <= 2.5 &&
        Math.abs(p.y - sh.y) <= 2.4
      ) {
        sh.unlocked = true;
        if (sh.moveId) {
          p.unlockedMoves[sh.moveId] = true;
        }
        this.stats.score += 150;
        this.stats.flow = clamp(this.stats.flow + 0.16, 0, 1);
        this._updateGrade();

        const pos = { x: sh.x, y: sh.y + 1.2, z: sh.z };
        this._emit('unlock_move', {
          moveId: sh.moveId,
          move: getMoveDef(sh.moveId),
          shrine: sh,
          index: i,
          levelIndex: this.levelIndex,
          loreKey: sh.loreKey || null,
          x: pos.x,
          y: pos.y,
          z: pos.z,
          pos
        });

        if (sh.loreKey) {
          this._emitLore(sh.loreKey, 'shrine', sh);
        }
      }
    }
  }

  _checkRelics() {
    const relics = this.level && this.level.relics;
    if (!Array.isArray(relics)) return;
    const p = this.player;
    const py = p.y + 0.9;

    for (let i = 0; i < relics.length; i++) {
      const r = relics[i];
      if (r.collected) continue;
      const dx = p.x - r.x;
      const dy = py - r.y;
      const dz = p.z - r.z;
      if (dx * dx + dy * dy + dz * dz <= 1.75 * 1.75) {
        r.collected = true;
        this.stats.relicsCollected += 1;
        const gained = Math.round(cfgVal('RELIC_SCORE') * this.stats.multiplier);
        this.stats.score += gained;
        this.stats.comboTimer = Math.max(this.stats.comboTimer, cfgVal('COMBO_WINDOW') * 0.85);
        this.stats.flow = clamp(this.stats.flow + 0.18, 0, 1);
        this._updateGrade();

        this._emit('relic', {
          relic: r,
          collected: this.stats.relicsCollected,
          total: this.stats.relicsTotal,
          score: gained,
          loreKey: r.loreKey || null,
          x: r.x,
          y: r.y,
          z: r.z,
          pos: { x: r.x, y: r.y, z: r.z }
        });

        if (r.loreKey) {
          this._emitLore(r.loreKey, 'relic', r);
        }
      }
    }
  }

  _checkCheckpoints() {
    const cps = this.level && this.level.checkpoints;
    if (!Array.isArray(cps)) return;
    const p = this.player;

    for (let i = 0; i < cps.length; i++) {
      const cp = cps[i];
      if (cp.reached) continue;
      if (
        Math.hypot(p.x - cp.x, p.z - cp.z) <= 2.9 &&
        Math.abs(p.y - cp.y) <= 2.6
      ) {
        cp.reached = true;
        this._respawnPoint = { x: cp.x, y: cp.y, z: cp.z };
        p.health = Math.min(p.maxHealth, p.health + 1);
        p.sync = p.health;

        this._emit('checkpoint', {
          checkpoint: cp,
          index: i,
          loreKey: cp.loreKey || null,
          x: cp.x,
          y: cp.y,
          z: cp.z,
          pos: { x: cp.x, y: cp.y, z: cp.z }
        });

        if (cp.loreKey) {
          this._emitLore(cp.loreKey, 'checkpoint', cp);
        }
      }
    }
  }

  _checkLoreZones() {
    const zones = this.level && this.level.loreZones;
    if (!Array.isArray(zones) || zones.length === 0) return;
    const p = this.player;
    if (!p || p.state === 'desync') return;

    for (let i = 0; i < zones.length; i++) {
      const lz = zones[i];
      if (!lz || lz.triggered) continue;
      const r = typeof lz.radius === 'number' ? lz.radius : 4.0;
      if (Math.abs(p.z - lz.z) <= r) {
        lz.triggered = true;
        this._emitLore(lz.loreKey, 'landmark', lz);
      }
    }
  }

  _checkHayBed() {
    const vp = this.level && this.level.viewpoint;
    if (!vp || this.completed) return;
    const p = this.player;
    if (!vp.synced) return;

    const halfW = (vp.hayW || 3.6) * 0.5 + 1.1;
    const halfD = (vp.hayD || 3.6) * 0.5 + 1.1;
    if (
      Math.abs(p.x - vp.hayX) <= halfW &&
      Math.abs(p.z - vp.hayZ) <= halfD &&
      p.y >= vp.hayY - 1.2 &&
      p.y <= vp.hayY + 1.5 &&
      p.vy <= 1.0
    ) {
      this._enterHayLand();
    }
  }

  _checkHazardsAndAbyss() {
    const p = this.player;
    const lvl = this.level;
    if (!lvl || p.state === 'desync') return;

    // 1. Abyss fall
    if (p.y < this._abyssY) {
      this._beginDesync('abyss');
      return;
    }

    // 2. Player-favorable 3D Hazards (shrunk inward by 24% on X, Z, and top Y!)
    if (p.invulnTimer > 0 || !Array.isArray(lvl.hazards)) return;

    let r = cfgVal('PLAYER_RADIUS') * 0.85;
    let bottomLift = 0;
    const effH = this._getPlayerHeight();

    if (p.activeMove && p.moveProgress >= 0.08 && p.moveProgress <= 0.90) {
      if (p.activeMove === 'frontflip') {
        bottomLift = 0.72;
      } else if (p.activeMove === 'sideflip') {
        bottomLift = 0.68;
        r *= 0.78;
      } else if (p.activeMove === 'thief' || p.activeMove === 'kong') {
        bottomLift = 0.48;
      } else if (p.activeMove === 'gainer' || p.activeMove === 'cork') {
        bottomLift = 0.56;
      }
    }

    const px0 = p.x - r;
    const px1 = p.x + r;
    const py0 = p.y + bottomLift;
    const py1 = p.y + effH;
    const pz0 = p.z - r;
    const pz1 = p.z + r;

    const shrink = cfgVal('HAZARD_SHRINK'); // 0.24 (24% inward shrink on X, Z, and top Y)
    const keep = 1 - shrink;

    for (let i = 0; i < lvl.hazards.length; i++) {
      const hz = lvl.hazards[i];
      const halfW = hz.w * 0.5 * keep;
      const halfD = hz.d * 0.5 * keep;
      const hx0 = hz.x - halfW;
      const hx1 = hz.x + halfW;
      const hy0 = hz.y;
      const hy1 = hz.y + hz.h * keep;
      const hz0 = hz.z - halfD;
      const hz1 = hz.z + halfD;

      if (boxesOverlap3D(px0, py0, pz0, px1, py1, pz1, hx0, hy0, hz0, hx1, hy1, hz1)) {
        this._beginDesync('hazard');
        return;
      }
    }
  }

  _beginDesync(reason) {
    const p = this.player;
    const oldPos = { x: p.x, y: p.y, z: p.z };
    const dissolveDur = cfgVal('DESYNC_DISSOLVE_DURATION'); // 0.65s shard dissolve

    p.health = Math.max(0, p.health - 1);
    const refilled = p.health <= 0;
    if (refilled) {
      p.health = p.maxHealth;
    }
    p.sync = p.health;
    p.desyncFlash = dissolveDur;
    p.desyncTimer = dissolveDur;
    p.invulnTimer = cfgVal('INVULN_DURATION') + dissolveDur;

    this.stats.desyncs += 1;
    this.stats.combo = 0;
    this.stats.comboTimer = 0;
    this.stats.comboRatio = 0;
    this.stats.multiplier = 1;
    this.stats.flow = Math.max(0, this.stats.flow - 0.35);

    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = false;
    p.state = 'desync';
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.moveTimer = 0;
    p.moveProgress = 0;
    p.wallSide = 0;

    this._airMoveUsed = false;
    this._ignoreVault = null;
    this._ignoreVaultTimer = 0;
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._jumpBufferTimer = 0;
    this._addShake(0.38);

    this._emit('desync', {
      reason,
      dissolving: true,
      duration: dissolveDur,
      health: p.health,
      refilled,
      respawned: false,
      x: oldPos.x,
      y: oldPos.y,
      z: oldPos.z,
      pos: oldPos,
      respawn: { ...this._respawnPoint }
    });
  }

  _stepDesync(dt) {
    const p = this.player;
    const dur = Math.max(0.05, cfgVal('DESYNC_DISSOLVE_DURATION'));
    p.desyncTimer = Math.max(0, (p.desyncTimer || 0) - dt);
    p.moveProgress = clamp(1 - p.desyncTimer / dur, 0, 1);

    if (p.desyncTimer <= 0) {
      // Respawn cleanly flush on latest Checkpoint (or spawn) & restore crumbling slabs
      p.x = this._respawnPoint.x;
      p.y = this._respawnPoint.y;
      p.z = this._respawnPoint.z;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.yaw = 0;
      p.facing = 1;
      p.grounded = true;
      p.state = 'idle';
      p.moveProgress = 0;
      p.fallTime = 0;
      p.fallSeverity = 0;
      p.invulnTimer = cfgVal('INVULN_DURATION');
      this._coyoteTimer = cfgVal('COYOTE_TIME');
      this._resetCrumblePlatforms();

      const pos = { x: p.x, y: p.y, z: p.z };
      this._emit('respawn', {
        x: p.x,
        y: p.y,
        z: p.z,
        pos
      });
    }
  }

  _updateComboAndFlow(dt) {
    const win = cfgVal('COMBO_WINDOW');
    if (this.stats.comboTimer > 0) {
      this.stats.comboTimer = Math.max(0, this.stats.comboTimer - dt);
      this.stats.comboRatio = win > 0 ? this.stats.comboTimer / win : 0;
      if (this.stats.comboTimer <= 0) {
        this.stats.combo = 0;
        this.stats.multiplier = 1;
        this.stats.comboRatio = 0;
      }
    }

    const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
    if (horizSpeed > cfgVal('RUN_SPEED') * 0.75) {
      this.stats.flow = clamp(this.stats.flow + 0.04 * dt, 0, 1);
    } else if (!this.player.activeMove && this.player.state !== 'synchronize' && this.player.state !== 'victory_salute') {
      this.stats.flow = Math.max(0, this.stats.flow - 0.14 * dt);
    }
  }

  _updateGrade() {
    const mastered = this.stats.movesMastered.size;
    const totalMoves = Array.isArray(MOVE_ORDER) && MOVE_ORDER.length ? MOVE_ORDER.length : 7;
    const relRatio = this.stats.relicsTotal > 0 ? this.stats.relicsCollected / this.stats.relicsTotal : 1;
    const pts =
      (mastered / totalMoves) * 50 +
      relRatio * 24 +
      Math.min(18, this.stats.score / 320) +
      Math.min(12, this.stats.maxCombo * 2) -
      this.stats.desyncs * 4;
    if (mastered >= 6 || pts >= 82) {
      this.stats.grade = 'S';
    } else if (mastered >= 4 || pts >= 56) {
      this.stats.grade = 'A';
    } else {
      this.stats.grade = 'B';
    }
  }

  /* --------------------------------------------------------------------------
   * Cinematic 3D Dual-Mode Camera (Including Low-Angle Victory Hero Orbit!)
   * -------------------------------------------------------------------------- */

  _snapCameraImmediate() {
    const target = this._computeCameraTarget();
    this._camBasePos.x = target.pos.x;
    this._camBasePos.y = target.pos.y;
    this._camBasePos.z = target.pos.z;
    this._camBaseLookAt.x = target.lookAt.x;
    this._camBaseLookAt.y = target.lookAt.y;
    this._camBaseLookAt.z = target.lookAt.z;

    this.camera.pos.x = target.pos.x;
    this.camera.pos.y = target.pos.y;
    this.camera.pos.z = target.pos.z;
    this.camera.lookAt.x = target.lookAt.x;
    this.camera.lookAt.y = target.lookAt.y;
    this.camera.lookAt.z = target.lookAt.z;
    this.camera.fov = target.fov;
    this.camera.shake = 0;
  }

  _computeCameraTarget() {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;

    // 1. Full 360° Orbital Summit Call Sweep!
    if (p.state === 'synchronize') {
      const t = clamp(this._syncTimer / this._syncDuration, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const angle = eased * Math.PI * 2;
      const radius = 10.0;
      const lift = 3.4 + Math.sin(t * Math.PI) * 2.4;
      return {
        pos: {
          x: p.x + Math.sin(angle) * radius,
          y: p.y + lift,
          z: p.z + Math.cos(angle) * radius
        },
        lookAt: {
          x: p.x,
          y: p.y + 1.35,
          z: p.z
        },
        fov: 64
      };
    }

    // 2. Dramatic Canopy Plunge camera
    if (p.state === 'leap_of_faith') {
      const hayX = vp && typeof vp.hayX === 'number' ? vp.hayX : p.x;
      const hayY = vp && typeof vp.hayY === 'number' ? vp.hayY : (p.y - 10);
      const hayZ = vp && typeof vp.hayZ === 'number' ? vp.hayZ : (p.z - 8);
      if (this.cameraMode === 'side') {
        return {
          pos: { x: p.x + 15.0, y: p.y + 3.5, z: p.z - 1.5 },
          lookAt: {
            x: (p.x + hayX) * 0.5,
            y: p.y * 0.65 + hayY * 0.35,
            z: p.z * 0.65 + hayZ * 0.35
          },
          fov: 64
        };
      }
      return {
        pos: { x: p.x + 4.8, y: p.y + 5.2, z: p.z + 6.8 },
        lookAt: {
          x: p.x * 0.7 + hayX * 0.3,
          y: p.y * 0.6 + hayY * 0.4,
          z: p.z * 0.65 + hayZ * 0.35
        },
        fov: 70
      };
    }

    // 3. Landing Bed blossom explosion impact beat (0.55s)
    if (p.state === 'hay_land') {
      if (this.cameraMode === 'side') {
        return {
          pos: { x: p.x + 11.5, y: p.y + 2.8, z: p.z + 1.0 },
          lookAt: { x: p.x, y: p.y + 1.0, z: p.z },
          fov: 54
        };
      }
      return {
        pos: { x: p.x + 3.4, y: p.y + 2.8, z: p.z + 6.2 },
        lookAt: { x: p.x, y: p.y + 1.0, z: p.z },
        fov: 56
      };
    }

    // 4. Heroic 2.2s Post-Landing Low-Angle Victory Salute Orbit!
    if (p.state === 'victory_salute') {
      const t = clamp(p.moveProgress, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const angle = -0.58 + eased * 1.42;
      const radius = 5.6 - eased * 1.1;
      const camY = p.y + 1.5 + Math.sin(t * Math.PI) * 0.45;
      return {
        pos: {
          x: p.x + Math.sin(angle) * radius,
          y: camY,
          z: p.z - Math.cos(angle) * radius
        },
        lookAt: {
          x: p.x,
          y: p.y + 1.15,
          z: p.z
        },
        fov: 48 - eased * 4
      };
    }

    // 5. Dramatic 3D Side-Profile Diorama Camera ('side')
    const zoom = clamp(this._camZoom || 1.0, 0.75, 1.35);
    if (this.cameraMode === 'side') {
      const speedSurge = clamp(p.speedRatio * 4.5 + this.stats.flow * 2.5, 0, 7);
      const zLead = clamp(p.vz * 0.14, -2.5, 1.5);
      return {
        pos: {
          x: p.x + 13.5 * zoom,
          y: p.y + (3.2 + this._camOrbitPitch * 3.0) * (0.85 + 0.15 * zoom),
          z: p.z - 2.2 + zLead * 0.4 + this._camOrbitYaw * 2.0
        },
        lookAt: {
          x: p.x,
          y: p.y + 1.4,
          z: p.z - 3.5 + zLead * 0.3
        },
        fov: 54 + speedSurge
      };
    }

    // 6. Third-Person Sun-Runner Chase Camera ('chase')
    const oy = this._camOrbitYaw;
    const op = this._camOrbitPitch;
    const dist = 8.2 * zoom;
    const height = (3.4 + op * 3.6) * (0.85 + 0.15 * zoom);

    const offsetX = Math.sin(oy) * dist;
    const offsetZ = Math.cos(oy) * dist;

    const lookAheadX = clamp(p.vx * 0.22, -2.4, 2.4);
    const lookAheadZ = -4.6 + clamp(p.vz * 0.22, -4.0, 2.2);
    const lookAheadY = 1.55 + clamp(p.vy * 0.075, -1.1, 1.6);

    const moveFovBoost = p.activeMove
      ? (p.perfectVault || p.activeMove === 'cork' || p.activeMove === 'gainer' ? 6.5 : 4.0)
      : 0;
    const targetFov = clamp(
      58 + p.speedRatio * 4.8 + this.stats.flow * 2.4 + moveFovBoost,
      58,
      68
    );

    return {
      pos: {
        x: p.x + offsetX + lookAheadX * 0.25,
        y: p.y + height,
        z: p.z + offsetZ
      },
      lookAt: {
        x: p.x + lookAheadX,
        y: p.y + lookAheadY,
        z: p.z + lookAheadZ
      },
      fov: targetFov
    };
  }

  _updateCamera(dt) {
    const p = this.player;

    if (this._camOrbitHoldTimer > 0) {
      this._camOrbitHoldTimer = Math.max(0, this._camOrbitHoldTimer - dt);
    } else {
      const horizSpeed = Math.hypot(p.vx, p.vz);
      if (horizSpeed > 1.5) {
        this._camOrbitYaw = expLerp(this._camOrbitYaw, 0, 2.4, dt);
        this._camOrbitPitch = expLerp(this._camOrbitPitch, 0, 2.4, dt);
      }
    }

    const target = this._computeCameraTarget();
    const posRate = (p.state === 'synchronize' || p.state === 'victory_salute') ? 8.5 : 7.2;
    const lookRate = (p.state === 'synchronize' || p.state === 'victory_salute') ? 10.5 : 9.5;

    this._camBasePos.x = expLerp(this._camBasePos.x, target.pos.x, posRate, dt);
    this._camBasePos.y = expLerp(this._camBasePos.y, target.pos.y, posRate * 0.85, dt);
    this._camBasePos.z = expLerp(this._camBasePos.z, target.pos.z, posRate, dt);

    this._camBaseLookAt.x = expLerp(this._camBaseLookAt.x, target.lookAt.x, lookRate, dt);
    this._camBaseLookAt.y = expLerp(this._camBaseLookAt.y, target.lookAt.y, lookRate, dt);
    this._camBaseLookAt.z = expLerp(this._camBaseLookAt.z, target.lookAt.z, lookRate, dt);

    this.camera.fov = expLerp(this.camera.fov, target.fov, 5.5, dt);

    if (this._shakeMag > 0.003) {
      this._shakePhase += dt * 58;
      this._shakeMag *= Math.exp(-12 * dt);
    } else {
      this._shakeMag = 0;
    }

    this.camera.pos.x = this._camBasePos.x;
    this.camera.pos.y = this._camBasePos.y;
    this.camera.pos.z = this._camBasePos.z;

    this.camera.lookAt.x = this._camBaseLookAt.x;
    this.camera.lookAt.y = this._camBaseLookAt.y;
    this.camera.lookAt.z = this._camBaseLookAt.z;
    this.camera.shake = this._shakeMag * 0.24;
    this.camera.zoom = this._camZoom;
  }
}

export default Engine3D;
