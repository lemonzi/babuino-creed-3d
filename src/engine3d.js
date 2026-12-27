/* ============================================================================
 * Creed of the Canopy 3D: Babuino — 3D Gameplay Physics, Parkour State Machine
 * & Cinematic Dual-Mode Camera Engine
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
  PLAYER_RADIUS: 0.45,
  PLAYER_HEIGHT: 1.75,
  VAULT_RANGE: 2.8,
  COMBO_WINDOW: 3.6
};

const FALLBACK_MOVES = {
  backflip:  { id: 'backflip',  name: 'Backflip',      creedTitle: 'Shadow Ascent',   category: 'flip',  duration: 0.68, speed: 2.5,  backHop: 3.2, vy: 14.8, score: 220 },
  frontflip: { id: 'frontflip', name: 'Front Flip',    creedTitle: 'Crimson Roll',    category: 'flip',  duration: 0.62, speed: 11.2, backHop: 0,   vy: 11.2, score: 200 },
  sideflip:  { id: 'sideflip',  name: 'Side Flip',     creedTitle: 'Canopy Barrel',   category: 'flip',  duration: 0.60, speed: 10.4, backHop: 0,   vy: 11.8, score: 240 },
  kong:      { id: 'kong',      name: 'Kong Vault',    creedTitle: 'Primate Surge',   category: 'vault', duration: 0.62, speed: 13.5, backHop: 0,   vy: 9.2,  vaultBonusSpeed: 16.5, vaultBonusVy: 10.6, score: 280 },
  reverse:   { id: 'reverse',   name: 'Reverse Vault', creedTitle: 'Whirlwind Feint', category: 'vault', duration: 0.68, speed: 6.2,  backHop: 0,   vy: 14.2, vaultBonusSpeed: 7.8,  vaultBonusVy: 15.8, score: 310 },
  gainer:    { id: 'gainer',    name: 'Gainer',        creedTitle: 'Moon-Kick Arc',   category: 'trick', duration: 0.78, speed: 13.2, backHop: 0,   vy: 13.0, score: 360 },
  cork:      { id: 'cork',      name: 'Cork',          creedTitle: 'Animus Helix',    category: 'trick', duration: 0.86, speed: 12.6, backHop: 0,   vy: 14.0, score: 450 },
  thief:     { id: 'thief',     name: 'Thief Vault',   creedTitle: 'Phantom Stride',  category: 'vault', duration: 0.52, speed: 14.0, backHop: 0,   vy: 7.4,  vaultBonusSpeed: 16.2, vaultBonusVy: 8.2,  score: 260 }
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
    this._mantleDuration = 0.24;

    this._rollTimer = 0;
    this._rollDuration = 0.26;

    this._syncTimer = 0;
    this._syncDuration = 2.6;
    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._leapTotalTime = 1.0;
    this._hayLandTimer = 0;

    this._respawnPoint = { x: 0, y: 0, z: 0 };
    this._abyssY = -14;
    this._lastMoveId = null;

    // Camera internal state
    this._camOrbitYaw = 0;
    this._camOrbitPitch = 0;
    this._camOrbitHoldTimer = 0;
    this._camBasePos = { x: 0, y: 4, z: 9 };
    this._camBaseLookAt = { x: 0, y: 1.5, z: -4 };
    this._shakeMag = 0;
    this._shakePhase = 0;

    this.player = this._createPlayer(0, 0, 0);
    this.stats = this._createStats(0);
    this.camera = {
      pos: { x: 0, y: 4, z: 9 },
      lookAt: { x: 0, y: 1.5, z: -4 },
      fov: 58,
      shake: 0
    };
  }

  _createPlayer(x, y, z) {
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
      sideflipDir: 1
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

  _addShake(amount) {
    this._shakeMag = Math.min(1.0, Math.max(this._shakeMag, amount));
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

    this.player = this._createPlayer(sp.x, sp.y, sp.z);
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
    this._rollTimer = 0;
    this._syncTimer = 0;
    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._hayLandTimer = 0;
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

    this._updateSensors();
    this._snapCameraImmediate();

    return this.getState();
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
      const vaultPrefs = prefs.filter((id) => VAULT_MOVE_IDS.has(id));

      if (this._input.back && (vaultPrefs.includes('reverse') || vaultPrefs.length === 0)) {
        chosen = 'reverse';
      } else if (vaultPrefs.length > 0) {
        // If multiple vault moves are preferred, pick contextually by speed / input
        const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
        if (vaultPrefs.includes('thief') && horizSpeed >= cfgVal('RUN_SPEED') * 0.92 && vaultPrefs[0] !== 'kong') {
          chosen = 'thief';
        } else {
          chosen = vaultPrefs[0];
        }
      } else {
        // Contextual fallback based on speed and elevation
        const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
        chosen = horizSpeed >= cfgVal('RUN_SPEED') * 0.95 ? 'kong' : 'thief';
      }
    } else {
      chosen = 'kong';
    }

    this.triggerMove(chosen);
    return chosen;
  }

  triggerSynchronize() {
    if (!this.level || this.completed) return false;
    const p = this.player;
    const vp = this.level.viewpoint;
    if (!vp) return false;
    if (p.state === 'synchronize' || p.state === 'leap_of_faith' || p.state === 'hay_land') {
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
    p.yaw = 0; // Face -Z over the jungle chasm & Hay Bed
    p.facing = 1;
    p.grounded = true;
    p.activeMove = null;
    p.perfectVault = false;
    p.vaultAnchor = null;
    p.moveTimer = 0;
    p.moveProgress = 0;
    p.state = 'synchronize';

    this._syncTimer = 0;
    this._syncDuration = 2.6;
    this._readyForLeap = false;
    this._airMoveUsed = false;
    this._moveBufferId = null;
    this._moveBufferTimer = 0;
    this._jumpBufferTimer = 0;

    const firstSync = !vp.synced;
    vp.synced = true;
    p.viewpointSynced = true;

    if (firstSync) {
      this.stats.score += Math.round(1000 * this.stats.multiplier);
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

    // Eagle Vision smooth lerp (4.5/s) independent of hitstop/slow-mo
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

    // Slow-motion apex scaling (0.42x on Cork / Gainer / Leap of Faith)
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

    // Try buffered jump (Leap of Faith, wall-kick while airborne on wall, or ground/coyote jump)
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

    // Horizontal acceleration / air control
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

    // Integrate & resolve 3D collisions
    const prevY = p.y;
    const prevVy = p.vy;
    const wasGrounded = p.grounded;
    this._integrateAndCollide(dt, prevY);

    // Wall-slide detection when airborne near a vertical wall
    this._checkWallSlide();

    // Automatic 3D Ledge Grab & Mantle when falling near a solid top rim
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

      if (!wasGrounded) {
        this._handleLanding(prevVy);
      }
    }

    // Update character yaw, runCycle, footsteps, speedRatio, and locomotion state
    this._updateLocomotionVisuals(wish, wishMag, dt);

    // World interactions: Relics, Checkpoints, Hazards, Abyss, Hay Bed
    this._checkRelics();
    this._checkCheckpoints();
    this._checkHayBed();
    this._checkHazardsAndAbyss();

    // Refresh sensors after movement
    this._updateSensors();
  }

  /* --------------------------------------------------------------------------
   * Navigation & Movement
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

      // Subtle gentle X-centering toward active/upcoming solid or vault centerline
      if (Math.abs(sideFwd) > 0.05) {
        const targetX = this._findSideGuideX();
        const dx = targetX - this.player.x;
        if (Math.abs(dx) > 0.08) {
          wishX = clamp(dx * 0.55, -0.55, 0.55);
        }
      }
    } else {
      // 'chase' mode: W/Up -> -Z, S/Down -> +Z, A/Left -> -X, D/Right -> +X
      // Seamlessly combines digital keys + 360-degree analog virtual joystick, rotated by camera orbit yaw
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

  _findSideGuideX() {
    const p = this.player;
    const lvl = this.level;
    if (!lvl) return p.x;

    // 1. If near viewpoint, align gently to perch X
    if (this.nearViewpoint && typeof this.nearViewpoint.x === 'number') {
      return this.nearViewpoint.x;
    }

    // 2. If a vault is directly ahead within 8m along -Z, align gently with it
    if (Array.isArray(lvl.vaults)) {
      let bestV = null;
      let bestDz = Infinity;
      for (let i = 0; i < lvl.vaults.length; i++) {
        const v = lvl.vaults[i];
        const dz = p.z - v.z; // positive when vault is ahead (-Z)
        if (dz >= -1.2 && dz <= 8.5 && Math.abs(v.y - p.y) <= 3.0) {
          if (dz < bestDz) {
            bestDz = dz;
            bestV = v;
          }
        }
      }
      if (bestV) return bestV.x;
    }

    // 3. Otherwise align toward the centerline of the solid directly under or next ahead
    if (Array.isArray(lvl.solids)) {
      let bestS = null;
      let bestScore = Infinity;
      for (let i = 0; i < lvl.solids.length; i++) {
        const s = lvl.solids[i];
        const zMin = s.z - s.d * 0.5;
        const zMax = s.z + s.d * 0.5;
        // Solid containing current Z or immediately ahead within 14m
        if (p.z >= zMin - 1.0 && p.z <= zMax + 14.0) {
          const zDist = p.z <= zMax && p.z >= zMin ? 0 : Math.abs(p.z - zMax);
          const yDist = Math.abs(s.y - p.y);
          const score = zDist + yDist * 1.4;
          if (score < bestScore) {
            bestScore = score;
            bestS = s;
          }
        }
      }
      if (bestS) return bestS.x;
    }

    return 0;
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

    // During an active parkour move, preserve launch momentum with gentle air steering
    if (p.activeMove) {
      if (wishMag > 0.1) {
        const steerAccel = p.activeMove === 'backflip' ? 16 : 12;
        p.vx += wish.x * steerAccel * dt;
        p.vz += wish.z * steerAccel * dt;
        const curSpd = Math.hypot(p.vx, p.vz);
        const cap = Math.max(sprintSpeed * 1.45, curSpd);
        if (curSpd > cap) {
          p.vx = (p.vx / curSpd) * cap;
          p.vz = (p.vz / curSpd) * cap;
        }
      }
      return;
    }

    if (p.grounded) {
      const accel = 54;
      const friction = p.state === 'roll' ? 10 : 42;
      if (wishMag > 0.05) {
        const curSpd = Math.hypot(p.vx, p.vz);
        // Preserve high exit momentum from vaults/rolls smoothly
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
      const airAccel = 26;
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
    p.vz = nz * 8.4 - 7.8; // Forward bias along -Z to chain canyon wall-kicks
    p.vy = cfgVal('JUMP_VEL') * 1.03;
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
   * All 8 Parkour Moves Execution
   * -------------------------------------------------------------------------- */

  _tryExecuteBufferedMove() {
    const moveId = this._moveBufferId;
    if (!moveId) return false;
    const def = getMoveDef(moveId);
    if (!def) {
      this._moveBufferId = null;
      return false;
    }

    const p = this.player;
    if (
      p.state === 'synchronize' ||
      p.state === 'leap_of_faith' ||
      p.state === 'hay_land' ||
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

    // Anti-infinite-flight gate:
    // Allowed if grounded, coyote, wallslide, perfectVault, OR airMove not yet used!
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
      this._ignoreVaultTimer = (def.duration || 0.6) + 0.14;

      // Gently nudge feet clear of vault base if approaching flush
      if (p.y < nv.y + 0.2) {
        p.y = nv.y + 0.2;
      }

      launchSpeed = def.vaultBonusSpeed || launchSpeed * 1.18;
      launchVy = def.vaultBonusVy || launchVy * 1.12;

      // Perfect vault resets air chain so player can combo into an aerial trick!
      this._airMoveUsed = false;
      this._hitstopTimer = 0.04; // Crisp 40ms micro-hitstop
      this._addShake(0.22);
      this.stats.perfectVaults += 1;
    } else {
      p.perfectVault = false;
      p.vaultAnchor = null;
      // Consume 1-per-air-chain token if triggered off-ground without a vault
      if (!onSurface) {
        this._airMoveUsed = true;
      } else {
        // Also mark airborne launch so player can't chain infinite flips without touching ground/vault/wall/ledge
        this._airMoveUsed = true;
      }
    }

    // Apply unmistakably distinct 3D trajectories across all 4 move pairs:
    //   frontflip vs sideflip | kong vs thief | backflip vs cork | reverse vs gainer
    const rightX = Math.cos(p.yaw);
    const rightZ = -Math.sin(p.yaw);

    if (moveId === 'backflip') {
      // Pure high vertical moon-arc somersault with slight backward hop
      const hop = def.backHop || 3.2;
      p.vx = -fwd.x * hop;
      p.vz = -fwd.z * hop;
      p.vy = Math.max(launchVy, 15.0);
    } else if (moveId === 'sideflip') {
      // Unmistakable 3D sideways lateral barrel-roll carve
      const speed = Math.max(curFwdSpeed, launchSpeed);
      const lateralInput = clamp(((this._input.right ? 1 : 0) - (this._input.left ? 1 : 0)) + this._joyX, -1, 1);
      const dir = lateralInput < -0.15 ? -1 : 1;
      p.sideflipDir = dir;
      const lateralCarve = this.cameraMode === 'chase'
        ? (Math.abs(lateralInput) > 0.15 ? lateralInput * 4.0 : dir * 2.2)
        : dir * 1.4;
      p.vx = fwd.x * speed + rightX * lateralCarve;
      p.vz = fwd.z * speed + rightZ * lateralCarve;
      p.vy = launchVy;
    } else if (moveId === 'kong') {
      // Head-first high-arc Superman catapult across wide chasms
      const speed = Math.max(curFwdSpeed, isPerfectVault ? Math.max(launchSpeed, 16.8) : Math.max(launchSpeed, 13.8));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.max(launchVy, 11.8) : Math.max(launchVy, 10.4);
    } else if (moveId === 'thief') {
      // Feet-first ultra-low razor-flat speed-skimming hurdle
      const speed = Math.max(curFwdSpeed + 1.2, isPerfectVault ? Math.max(launchSpeed, 17.2) : Math.max(launchSpeed, 14.6));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.min(launchVy, 7.2) : Math.min(launchVy, 6.4);
    } else if (moveId === 'reverse') {
      // Steep vertical-axis 360° pirouette vault straight up onto upper ledges
      const speed = isPerfectVault ? Math.min(launchSpeed, 7.6) : Math.min(launchSpeed, 6.2);
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = isPerfectVault ? Math.max(launchVy, 16.2) : Math.max(launchVy, 14.6);
    } else if (moveId === 'gainer') {
      // Wide forward-soaring laid-out moon-kick backflip across grand gorges
      const speed = Math.max(curFwdSpeed, Math.max(launchSpeed, 13.8));
      p.vx = fwd.x * speed;
      p.vz = fwd.z * speed;
      p.vy = Math.max(launchVy, 13.2);
    } else if (moveId === 'cork') {
      // Extended diagonal J-step twisting rocket with peak aerial hangtime
      const speed = Math.max(curFwdSpeed, Math.max(launchSpeed, 13.0));
      p.vx = fwd.x * speed + rightX * 1.1;
      p.vz = fwd.z * speed + rightZ * 1.1;
      p.vy = Math.max(launchVy, 14.4);
    } else {
      // frontflip & fallback: forward cannonball arc -> automatic landing roll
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
    p.moveDuration = def.duration || 0.62;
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
   * 3D Collision Detection & Swept Axis Resolution
   * -------------------------------------------------------------------------- */

  _integrateAndCollide(dt, prevY) {
    const p = this.player;
    const lvl = this.level;
    const r = cfgVal('PLAYER_RADIUS');
    const h = cfgVal('PLAYER_HEIGHT');

    // 1. Horizontal integration (X & Z)
    p.x += p.vx * dt;
    p.z += p.vz * dt;

    this._resolveHorizontalCollisions(lvl.solids, r, h, 'solid');
    this._resolveHorizontalCollisions(lvl.vaults, r, h, 'vault');
    this._resolveHorizontalCollisions(lvl.walls, r, h, 'wall');

    // 2. Vertical integration (Y)
    p.y += p.vy * dt;
    p.grounded = false;

    // Resolve solids top & underside
    if (Array.isArray(lvl.solids)) {
      for (let i = 0; i < lvl.solids.length; i++) {
        const s = lvl.solids[i];
        const minX = s.x - s.w * 0.5;
        const maxX = s.x + s.w * 0.5;
        const minZ = s.z - s.d * 0.5;
        const maxZ = s.z + s.d * 0.5;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = s.y;
        const botY = s.y - s.h;

        if (p.vy <= 0 && prevY >= topY - 0.36 && p.y <= topY + 0.03) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy > 0 && prevY + h <= botY + 0.25 && p.y + h > botY) {
          p.y = botY - h;
          p.vy = 0;
        }
      }
    }

    // Resolve vaults top (unless temporarily ignored during vault clearance)
    if (Array.isArray(lvl.vaults)) {
      for (let i = 0; i < lvl.vaults.length; i++) {
        const v = lvl.vaults[i];
        if (v === this._ignoreVault) continue;
        if (p.perfectVault && VAULT_MOVE_IDS.has(p.activeMove)) continue;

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

    // Resolve one-way beams (landing from above only)
    if (Array.isArray(lvl.beams)) {
      const margin = 0.16;
      for (let i = 0; i < lvl.beams.length; i++) {
        const b = lvl.beams[i];
        const minX = b.x - b.w * 0.5 - margin;
        const maxX = b.x + b.w * 0.5 + margin;
        const minZ = b.z - b.d * 0.5 - margin;
        const maxZ = b.z + b.d * 0.5 + margin;
        if (p.x + r <= minX || p.x - r >= maxX || p.z + r <= minZ || p.z - r >= maxZ) continue;

        const topY = b.y;
        if (p.vy <= 0 && prevY >= topY - 0.34 && p.y <= topY + 0.04) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        }
      }
    }

    // Resolve Viewpoint Eagle Perch beam as standable one-way perch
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

  _resolveHorizontalCollisions(list, r, h, kind) {
    if (!Array.isArray(list)) return;
    const p = this.player;

    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (kind === 'vault') {
        if (b === this._ignoreVault) continue;
        if (p.perfectVault && VAULT_MOVE_IDS.has(p.activeMove)) continue;
      }

      let topY;
      let botY;
      if (kind === 'solid') {
        topY = b.y;
        botY = b.y - b.h;
      } else {
        // vaults & walls have baseY = b.y, extending up to b.y + b.h
        botY = b.y;
        topY = b.y + b.h;
      }

      // Skip if cleanly above top surface (with small step tolerance) or below bottom
      if (p.y >= topY - 0.18 || p.y + h <= botY + 0.05) continue;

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
      this._airMoveUsed = false; // Wall contact resets air chain!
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
    const solids = this.level && this.level.solids;
    if (!Array.isArray(solids) || this._ledgeCooldown > 0) return false;
    if (p.vy > 3.2) return false; // Wait until apex or descent

    const r = cfgVal('PLAYER_RADIUS');
    const grabMargin = 0.58;

    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      const topY = s.y;
      const dy = topY - p.y;
      // Feet must be between 0.30m and 2.05m below the ledge rim
      if (dy < 0.30 || dy > 2.05) continue;

      const minX = s.x - s.w * 0.5;
      const maxX = s.x + s.w * 0.5;
      const minZ = s.z - s.d * 0.5;
      const maxZ = s.z + s.d * 0.5;

      // Must not already be cleanly inside top footprint
      const insideX = p.x > minX + 0.12 && p.x < maxX - 0.12;
      const insideZ = p.z > minZ + 0.12 && p.z < maxZ - 0.12;
      if (insideX && insideZ) continue;

      // Must be within horizontal grab reach of rim
      if (
        p.x < minX - (r + grabMargin) ||
        p.x > maxX + (r + grabMargin) ||
        p.z < minZ - (r + grabMargin) ||
        p.z > maxZ + (r + grabMargin)
      ) {
        continue;
      }

      // Compute clean landing spot inside the solid's top surface
      const inset = Math.min(0.55, s.w * 0.25, s.d * 0.25);
      const targetX = clamp(p.x, minX + inset, maxX - inset);
      const targetZ = clamp(p.z, minZ + inset, maxZ - inset);

      // Don't mantle if player is explicitly pushing strongly away from ledge
      const toLedgeX = targetX - p.x;
      const toLedgeZ = targetZ - p.z;
      const dotWish = toLedgeX * wish.x + toLedgeZ * wish.z;
      if (dotWish < -0.55) continue;

      // Initiate smooth automatic 3D Ledge Mantle!
      this._mantleStart = { x: p.x, y: p.y, z: p.z };
      this._mantleEnd = { x: targetX, y: topY, z: targetZ };
      this._mantleDuration = 0.22;
      this._mantleTimer = this._mantleDuration;
      p.state = 'mantle';
      p.mantleProgress = 0;
      p.activeMove = null;
      p.perfectVault = false;
      p.vaultAnchor = null;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.grounded = false;
      if (Math.hypot(toLedgeX, toLedgeZ) > 0.05) {
        p.yaw = Math.atan2(-toLedgeX, -toLedgeZ);
      }
      this._airMoveUsed = false; // Ledge mantle resets air chain!
      this._emit('step', { x: targetX, y: topY, z: targetZ, pos: { x: targetX, y: topY, z: targetZ } });
      return true;
    }

    return false;
  }

  _stepMantle(dt) {
    const p = this.player;
    this._mantleTimer = Math.max(0, this._mantleTimer - dt);
    const t = clamp(1 - this._mantleTimer / this._mantleDuration, 0, 1);
    p.mantleProgress = t;

    // Two-phase curve: rise fast vertically first, then pull cleanly onto top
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

      // Preserve smooth parkour momentum out of mantle
      const fwd = yawForward(p.yaw);
      p.vx = fwd.x * 4.2;
      p.vz = fwd.z * 4.2;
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
    const hard = prevVy < -15.5;
    p.squashX = hard ? 1.24 : 1.12;
    p.squashY = hard ? 0.76 : 0.88;
    if (hard) this._addShake(0.14);

    const horizSpeed = Math.hypot(p.vx, p.vz);
    const wasFrontflip = p.activeMove === 'frontflip';

    // End active move on landing (except let frontflip flow straight into parkour roll!)
    if (p.activeMove) {
      p.activeMove = null;
      p.perfectVault = false;
      p.vaultAnchor = null;
      p.moveTimer = 0;
      p.moveProgress = 0;
    }

    if (wasFrontflip || (hard && horizSpeed > 4.2)) {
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

    // Smooth character facing yaw toward movement direction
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

    // Ground footstep cadence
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

    // Core state selection when not in a move/roll/wallslide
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
   * Viewpoint Synchronization & Leap of Faith
   * -------------------------------------------------------------------------- */

  _canLaunchLeapOfFaith() {
    const p = this.player;
    const vp = this.level && this.level.viewpoint;
    if (!vp || !vp.synced || this.completed) return false;
    if (p.state === 'leap_of_faith' || p.state === 'hay_land') return false;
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

      // If player is already holding forward or jump at end of sync, dive smoothly!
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

    // Compute exact ballistic trajectory into the Hay Bed!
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

    this._readyForLeap = false;
    this._leapElapsed = 0;
    this._leapTotalTime = totalT;
    this._slowMoScale = 0.42;
    this._slowMoTimer = 0.26; // Iconic slow-mo eagle spread at apex!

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
    if (this._leapElapsed >= this._leapTotalTime || p.y <= hayY + 0.55) {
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
    p.y = hayY + 0.25;
    p.z = hayZ;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.grounded = true;
    p.state = 'hay_land';
    p.moveProgress = 0;
    p.squashX = 1.28;
    p.squashY = 0.72;

    this._hayLandTimer = 0.85;
    this._addShake(0.28);

    const pos = { x: p.x, y: p.y, z: p.z };
    this._emit('hay_land', { x: p.x, y: p.y, z: p.z, pos });
  }

  _stepHayLand(dt) {
    const p = this.player;
    this._hayLandTimer = Math.max(0, this._hayLandTimer - dt);
    p.moveProgress = clamp(1 - this._hayLandTimer / 0.85, 0, 1);

    if (this._hayLandTimer <= 0 && !this.completed) {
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
   * Sensors, Pickups, Checkpoints, Hazards & Respawn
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

      // Vertical alignment: feet roughly near vault base or top
      if (p.y < v.y - 1.15 || p.y > v.y + v.h + 0.75) continue;

      const minX = v.x - v.w * 0.5;
      const maxX = v.x + v.w * 0.5;
      const minZ = v.z - v.d * 0.5;
      const maxZ = v.z + v.d * 0.5;

      const cx = clamp(p.x, minX, maxX);
      const cz = clamp(p.z, minZ, maxZ);
      const distXZ = Math.hypot(p.x - cx, p.z - cz);
      if (distXZ > range) continue;

      // Vault should be ahead of or beneath the player along facing direction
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
      if (dx * dx + dy * dy + dz * dz <= 1.7 * 1.7) {
        r.collected = true;
        this.stats.relicsCollected += 1;
        const gained = Math.round(250 * this.stats.multiplier);
        this.stats.score += gained;
        this.stats.comboTimer = Math.max(this.stats.comboTimer, cfgVal('COMBO_WINDOW') * 0.85);
        this.stats.flow = clamp(this.stats.flow + 0.18, 0, 1);
        this._updateGrade();

        this._emit('relic', {
          relic: r,
          collected: this.stats.relicsCollected,
          total: this.stats.relicsTotal,
          score: gained,
          x: r.x,
          y: r.y,
          z: r.z,
          pos: { x: r.x, y: r.y, z: r.z }
        });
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
          x: cp.x,
          y: cp.y,
          z: cp.z,
          pos: { x: cp.x, y: cp.y, z: cp.z }
        });
      }
    }
  }

  _checkHayBed() {
    const vp = this.level && this.level.viewpoint;
    if (!vp || this.completed) return;
    const p = this.player;

    // If player synced viewpoint and jumped manually into the Hay Bed, complete cleanly!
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
    if (!lvl) return;

    // 1. Abyss fall
    if (p.y < this._abyssY) {
      this._desyncAndRespawn('abyss');
      return;
    }

    // 2. 3D Hazards (thorns / spikes)
    if (p.invulnTimer > 0 || !Array.isArray(lvl.hazards)) return;

    // Compute tucked hurtbox during frontflip / sideflip / aerials so flips cleanly clear low thorns!
    let r = cfgVal('PLAYER_RADIUS') * 0.85;
    let bottomLift = 0;
    const h = cfgVal('PLAYER_HEIGHT');

    if (p.activeMove && p.moveProgress >= 0.08 && p.moveProgress <= 0.90) {
      if (p.activeMove === 'frontflip') {
        bottomLift = 0.72;
      } else if (p.activeMove === 'sideflip') {
        bottomLift = 0.65;
        r *= 0.75;
      } else if (p.activeMove === 'thief' || p.activeMove === 'kong') {
        bottomLift = 0.46;
      } else if (p.activeMove === 'gainer' || p.activeMove === 'cork') {
        bottomLift = 0.52;
      }
    }

    const px0 = p.x - r;
    const px1 = p.x + r;
    const py0 = p.y + bottomLift;
    const py1 = p.y + h;
    const pz0 = p.z - r;
    const pz1 = p.z + r;

    const inset = 0.14;
    for (let i = 0; i < lvl.hazards.length; i++) {
      const hz = lvl.hazards[i];
      const hx0 = hz.x - hz.w * 0.5 + inset;
      const hx1 = hz.x + hz.w * 0.5 - inset;
      const hy0 = hz.y;
      const hy1 = hz.y + hz.h - 0.10;
      const hz0 = hz.z - hz.d * 0.5 + inset;
      const hz1 = hz.z + hz.d * 0.5 - inset;

      if (boxesOverlap3D(px0, py0, pz0, px1, py1, pz1, hx0, hy0, hz0, hx1, hy1, hz1)) {
        this._desyncAndRespawn('hazard');
        return;
      }
    }
  }

  _desyncAndRespawn(reason) {
    const p = this.player;
    const oldPos = { x: p.x, y: p.y, z: p.z };

    p.health = Math.max(0, p.health - 1);
    const refilled = p.health <= 0;
    if (refilled) {
      p.health = p.maxHealth;
    }
    p.sync = p.health;
    p.desyncFlash = 0.48;
    p.invulnTimer = 1.25;

    this.stats.desyncs += 1;
    this.stats.combo = 0;
    this.stats.comboTimer = 0;
    this.stats.comboRatio = 0;
    this.stats.multiplier = 1;
    this.stats.flow = Math.max(0, this.stats.flow - 0.35);

    // Respawn cleanly at latest Checkpoint (or spawn)
    p.x = this._respawnPoint.x;
    p.y = this._respawnPoint.y + 0.05;
    p.z = this._respawnPoint.z;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.yaw = 0;
    p.facing = 1;
    p.grounded = true;
    p.state = 'idle';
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
    this._coyoteTimer = cfgVal('COYOTE_TIME');
    this._addShake(0.38);

    this._emit('desync', {
      reason,
      health: p.health,
      refilled,
      respawned: true,
      x: oldPos.x,
      y: oldPos.y,
      z: oldPos.z,
      pos: oldPos,
      respawn: { ...this._respawnPoint }
    });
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
    } else if (!this.player.activeMove && this.player.state !== 'synchronize') {
      this.stats.flow = Math.max(0, this.stats.flow - 0.14 * dt);
    }
  }

  _updateGrade() {
    const mastered = this.stats.movesMastered.size;
    const totalMoves = Array.isArray(MOVE_ORDER) && MOVE_ORDER.length ? MOVE_ORDER.length : 8;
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
   * Cinematic 3D Dual-Mode Camera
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

    // 1. Full 360° Orbital Viewpoint Synchronization Sweep!
    if (p.state === 'synchronize') {
      const t = clamp(this._syncTimer / this._syncDuration, 0, 1);
      // Smoothly ease in & out across a complete 2π revolution around the perched Baboon Assassin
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

    // 2. Dramatic Leap of Faith camera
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

    // 3. Hay Bed celebratory settle
    if (p.state === 'hay_land') {
      if (this.cameraMode === 'side') {
        return {
          pos: { x: p.x + 12.0, y: p.y + 3.0, z: p.z + 1.0 },
          lookAt: { x: p.x, y: p.y + 1.1, z: p.z },
          fov: 54
        };
      }
      return {
        pos: { x: p.x + 3.6, y: p.y + 3.0, z: p.z + 6.4 },
        lookAt: { x: p.x, y: p.y + 1.1, z: p.z },
        fov: 56
      };
    }

    // 4. Dramatic 3D Side-Profile Diorama Camera ('side')
    if (this.cameraMode === 'side') {
      const speedSurge = clamp(p.speedRatio * 4.5 + this.stats.flow * 2.5, 0, 7);
      const zLead = clamp(p.vz * 0.14, -2.5, 1.5);
      return {
        pos: {
          x: p.x + 13.5,
          y: p.y + 3.2 + this._camOrbitPitch * 3.0,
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

    // 5. Iconic Third-Person Assassin Chase Camera ('chase')
    const oy = this._camOrbitYaw;
    const op = this._camOrbitPitch;
    const dist = 8.2;
    const height = 3.4 + op * 3.6;

    const offsetX = Math.sin(oy) * dist;
    const offsetZ = Math.cos(oy) * dist;

    // Smooth velocity look-ahead down -Z and gentle vertical anticipation
    const lookAheadX = clamp(p.vx * 0.22, -2.4, 2.4);
    const lookAheadZ = -4.6 + clamp(p.vz * 0.22, -4.0, 2.2);
    const lookAheadY = 1.55 + clamp(p.vy * 0.075, -1.1, 1.6);

    // Dynamic FOV surge (58 -> 68) on sprints, perfect vaults & aerial flips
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

    // Softly recenter user camera orbit while running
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
    const posRate = p.state === 'synchronize' ? 10 : 7.2;
    const lookRate = p.state === 'synchronize' ? 12 : 9.5;

    this._camBasePos.x = expLerp(this._camBasePos.x, target.pos.x, posRate, dt);
    this._camBasePos.y = expLerp(this._camBasePos.y, target.pos.y, posRate * 0.85, dt);
    this._camBasePos.z = expLerp(this._camBasePos.z, target.pos.z, posRate, dt);

    this._camBaseLookAt.x = expLerp(this._camBaseLookAt.x, target.lookAt.x, lookRate, dt);
    this._camBaseLookAt.y = expLerp(this._camBaseLookAt.y, target.lookAt.y, lookRate, dt);
    this._camBaseLookAt.z = expLerp(this._camBaseLookAt.z, target.lookAt.z, lookRate, dt);

    this.camera.fov = expLerp(this.camera.fov, target.fov, 5.5, dt);

    // High-frequency damped camera shake (in meters, applied by renderer)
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
  }
}

export default Engine3D;
