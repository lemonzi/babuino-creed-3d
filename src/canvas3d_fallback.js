/* ============================================================================
 * Canopy Runner: Babuino 3D — True 3D Perspective Canvas-2D Fallback Renderer
 * Zero-WebGL 60fps Painter's-Algorithm 3D Renderer for devices where WebGL2/1
 * is unavailable, blocklisted, or fails context creation (e.g. Pixel Chrome).
 * Drives the exact same Engine3D, LEVELS, HUD, AudioEngine, i18n, 3D cameras,
 * and 7 parkour moves with sunlit Girona jungle vistas & atmospheric fog!
 * ============================================================================ */

import { MOVES, PALETTES } from './config.js';

const NEAR_Z = 0.35;
const FAR_Z = 240;

const ONYAR_COLORS = Object.freeze([
  '#df9e44', // Girona ochre
  '#e7b854', // Saffron gold
  '#ce6642', // Terracotta
  '#d58064', // Rose-coral
  '#e5d6b8', // Warm limestone cream
  '#c97e3d'  // Burnt sienna
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function posMod(v, m) {
  return ((v % m) + m) % m;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  if (typeof hex !== 'string') return { r: 128, g: 128, b: 128 };
  const s = hex.charAt(0) === '#' ? hex.slice(1) : hex;
  const full = s.length === 3
    ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2]
    : s.slice(0, 6);
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return { r: 128, g: 128, b: 128 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k
  };
}

function shadeAndFog(rgb, shade, fogRgb, fogAmt, alpha = 1) {
  const f = clamp(fogAmt, 0, 0.9);
  const sr = clamp(rgb.r * shade, 0, 255);
  const sg = clamp(rgb.g * shade, 0, 255);
  const sb = clamp(rgb.b * shade, 0, 255);
  const r = Math.round(sr + (fogRgb.r - sr) * f);
  const g = Math.round(sg + (fogRgb.g - sg) * f);
  const b = Math.round(sb + (fogRgb.b - sb) * f);
  if (alpha < 0.995) {
    return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
  }
  return `rgb(${r},${g},${b})`;
}

function rgbStr(rgb, alpha = 1) {
  const r = Math.round(clamp(rgb.r, 0, 255));
  const g = Math.round(clamp(rgb.g, 0, 255));
  const b = Math.round(clamp(rgb.b, 0, 255));
  if (alpha < 0.995) {
    return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
  }
  return `rgb(${r},${g},${b})`;
}

// Deterministic seeded pseudo-random helper for Girona cliff houses & trees
function seededHash(seed) {
  let x = (seed | 0) * 1664525 + 1013904223;
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return ((x >>> 0) % 10000) / 10000;
}

// Parse and cache palette RGBs once
const PALETTE_RGB_CACHE = new Map();
function getParsedPalette(theme) {
  const key = PALETTES[theme] ? theme : 'dawn';
  if (PALETTE_RGB_CACHE.has(key)) return PALETTE_RGB_CACHE.get(key);
  const src = PALETTES[key];
  const parsed = {
    raw: src,
    fogDensity: src.fogDensity || 0.0085,
    sunPos: src.sunPos || [40, 48, -68]
  };
  for (const k of Object.keys(src)) {
    if (typeof src[k] === 'string' && src[k].startsWith('#')) {
      parsed[k] = hexToRgb(src[k]);
    }
  }
  PALETTE_RGB_CACHE.set(key, parsed);
  return parsed;
}

const EV_PARSED = getParsedPalette('eagleVision');
const ONYAR_RGB = ONYAR_COLORS.map(hexToRgb);
const EIFFEL_IRON_RGB = hexToRgb('#a63226');
const EIFFEL_IRON_HI_RGB = hexToRgb('#cf4a38');
const HIBISCUS_RED_RGB = hexToRgb('#e8453c');
const HIBISCUS_GOLD_RGB = hexToRgb('#ffd359');
const BABOON_FUR_RGB = hexToRgb('#78553a');
const BABOON_MANE_RGB = hexToRgb('#593d28');
const BABOON_LIGHT_RGB = hexToRgb('#a87e58');
const BABOON_SNOUT_RGB = hexToRgb('#3d2b22');
const BABOON_BANDANA_RGB = hexToRgb('#e85d3f');
const BABOON_BANDANA_DARK_RGB = hexToRgb('#2d2522');
const BABOON_SCARF_RGB = hexToRgb('#f09d38');
const BABOON_JADE_RGB = hexToRgb('#2ee6a6');
const BABOON_GOLD_RGB = hexToRgb('#f0b84b');

export class Canvas3DFallbackRenderer {
  constructor(canvas, opts = {}) {
    this.canvas = canvas || null;
    this.ctx = this.canvas && typeof this.canvas.getContext === 'function'
      ? this.canvas.getContext('2d', { alpha: false })
      : null;
    this.isMobile = !!opts.isMobile;
    this.width = 1280;
    this.height = 720;
    this.dpr = 1;

    // Camera basis (right-handed +Y up, -Z forward, +X right)
    this._camPos = { x: 0, y: 3, z: 6 };
    this._camF = { x: 0, y: 0, z: -1 };
    this._camR = { x: 1, y: 0, z: 0 };
    this._camU = { x: 0, y: 1, z: 0 };
    this._fov = 60;
    this._focal = 620;
    this._cx = 640;
    this._cy = 360;

    // Level vista cache
    this._levelId = null;
    this._level = null;
    this._onyarHouses = [];
    this._eiffelBridges = [];
    this._canopyTrees = [];
    this._citadels = [];
    this._lionessPos = null;
    this._ambientMotes = [];

    // Dynamic 3D trails & particles
    this._trails = []; // { color, width, life, maxLife, points: [{x,y,z}] }
    this._activeTrails = new Map(); // key -> trail ref
    this._particles = []; // sparks, leaves, dust, petals, wind, macaws
    this._rings = []; // expanding 3D XZ rings (shrine unlock / sync)
    this._scarfNodes = [];

    // Reusable per-frame draw list
    this._drawList = [];
    this._lastFrameStats = { polyCount: 0, nanCount: 0, projectedPoints: 0 };
    this._activePal = null;

    this._initAmbientMotes();
  }

  _initAmbientMotes() {
    this._ambientMotes.length = 0;
    for (let i = 0; i < 36; i++) {
      this._ambientMotes.push({
        seed: i * 17 + 3,
        rx: (seededHash(i * 13 + 7) - 0.5) * 24,
        ry: 0.8 + seededHash(i * 29 + 11) * 9.5,
        rz: (seededHash(i * 41 + 19) - 0.5) * 34,
        phase: seededHash(i * 53 + 5) * Math.PI * 2,
        size: 1.4 + seededHash(i * 61 + 2) * 2.2
      });
    }
  }

  setSize(width, height, dpr = 1) {
    this.width = Math.max(320, Math.round(width || 1280));
    this.height = Math.max(240, Math.round(height || 720));
    const maxDpr = this.isMobile ? 1.5 : 2;
    this.dpr = clamp(Number(dpr) || 1, 1, maxDpr);
    if (this.canvas) {
      const targetW = Math.max(1, Math.round(this.width * this.dpr));
      const targetH = Math.max(1, Math.round(this.height * this.dpr));
      if (this.canvas.width !== targetW) this.canvas.width = targetW;
      if (this.canvas.height !== targetH) this.canvas.height = targetH;
      if (this.canvas.style) {
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
      }
    }
  }

  reset() {
    this._trails.length = 0;
    this._activeTrails.clear();
    this._particles.length = 0;
    this._rings.length = 0;
    this._scarfNodes.length = 0;
  }

  setLevel(level) {
    if (!level) return;
    this._level = level;
    if (this._levelId === level.id) return;
    this._levelId = level.id;
    this._buildVistaProps(level);
  }

  _buildVistaProps(level) {
    this._onyarHouses.length = 0;
    this._eiffelBridges.length = 0;
    this._canopyTrees.length = 0;
    this._citadels.length = 0;
    this._lionessPos = null;

    const lvlIdx = level.index || 0;
    const solids = Array.isArray(level.solids) ? level.solids : [];
    const courseLen = level.length || 250;

    // 1. Overgrown Cases de l'Onyar pastel cliff-houses lining both gorge cliffs
    const addOnyarCluster = (startX, startZ, sideSign, count, baseSeed) => {
      let curZ = startZ;
      for (let i = 0; i < count; i++) {
        const s = baseSeed + i * 37;
        const w = 4.6 + seededHash(s + 1) * 2.8;
        const d = 5.4 + seededHash(s + 2) * 3.4;
        const h = 9.5 + seededHash(s + 3) * 8.5;
        const baseY = -8.5 + seededHash(s + 4) * 4.5 + (lvlIdx === 1 ? 1.5 : 0);
        const colorIdx = Math.floor(seededHash(s + 5) * ONYAR_RGB.length) % ONYAR_RGB.length;
        const xOff = sideSign * (seededHash(s + 6) * 4.0);
        this._onyarHouses.push({
          x: startX + xOff,
          topY: baseY + h,
          h,
          z: curZ,
          w,
          d,
          color: ONYAR_RGB[colorIdx],
          vineSeed: s,
          windows: 2 + (i % 2)
        });
        curZ -= d * 0.94 + 0.35;
      }
    };

    addOnyarCluster(-26, -18, -1, 5, 101 + lvlIdx * 71);
    addOnyarCluster(-30, -96, -1, 5, 211 + lvlIdx * 71);
    addOnyarCluster(-28, -172, -1, 4, 307 + lvlIdx * 71);
    addOnyarCluster(28, -32, 1, 5, 409 + lvlIdx * 71);
    addOnyarCluster(31, -116, 1, 5, 503 + lvlIdx * 71);
    addOnyarCluster(30, -188, 1, 4, 601 + lvlIdx * 71);

    // 2. Weathered Crimson-Rust Pont Eiffel Iron Lattice Bridges
    if (lvlIdx === 1) {
      this._eiffelBridges.push({ x: -16, y: 2.8, z: -78, span: 28, h: 4.4, bays: 6, yaw: 0.36 });
      this._eiffelBridges.push({ x: 20, y: 5.2, z: -158, span: 26, h: 4.2, bays: 6, yaw: -0.45 });
    } else {
      this._eiffelBridges.push({ x: -22, y: 3.2, z: -102, span: 26, h: 4.2, bays: 6, yaw: 0.42 });
      this._eiffelBridges.push({ x: 24, y: 4.4, z: -176, span: 24, h: 4.0, bays: 5, yaw: -0.38 });
    }

    // 3. Reclaimed Girona Cathedral & Bell-Tower Citadel behind Sky Perch
    const vp = level.viewpoint || { x: 0, y: 12, z: -courseLen + 20 };
    this._citadels.push({
      x: vp.x - 16,
      baseY: vp.y - 14,
      z: vp.z - 52,
      w: 18,
      h: 22,
      d: 14,
      hasSpire: true
    });
    this._citadels.push({
      x: vp.x + 26,
      baseY: vp.y - 16,
      z: vp.z - 64,
      w: 15,
      h: 17,
      d: 12,
      hasSpire: false
    });

    // 4. Flanking 3D Rainforest Canopy Trees along the canyon edges
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      const count = Math.max(1, Math.min(3, Math.round(s.d / 11)));
      for (let k = 0; k < count; k++) {
        const frac = count === 1 ? 0.5 : k / (count - 1);
        const tz = s.z + s.d * 0.42 - frac * s.d * 0.84;
        for (const side of [-1, 1]) {
          const seed = i * 97 + k * 31 + (side > 0 ? 17 : 5) + lvlIdx * 13;
          if (seededHash(seed) < 0.25) continue;
          const distX = s.w * 0.5 + 4.2 + seededHash(seed + 1) * 7.5;
          const trunkH = 6.5 + seededHash(seed + 2) * 6.5;
          const crownR = 2.6 + seededHash(seed + 3) * 2.2;
          this._canopyTrees.push({
            x: s.x + side * distX,
            baseY: s.y - 4.5 - seededHash(seed + 4) * 3.0,
            z: tz + (seededHash(seed + 5) - 0.5) * 3.0,
            trunkH,
            crownR,
            seed
          });
        }
      }
    }

    // 5. La Lleona stone column beside Chapter I gate
    if (lvlIdx === 0 && solids.length > 0) {
      const gate = solids[0];
      this._lionessPos = {
        x: gate.x - Math.min(3.5, gate.w * 0.44),
        y: gate.y,
        z: Math.min(-3.2, gate.z + gate.d * 0.36)
      };
    }
  }

  /* --------------------------------------------------------------------------
   * 3D VFX Emitters (Drop-in compatible with main.js event handlers)
   * -------------------------------------------------------------------------- */
  emitMoveBurst(pos, moveId, isPerfect) {
    if (!pos) return;
    const mv = MOVES && MOVES[moveId];
    const c1 = hexToRgb((mv && mv.trailColor) || '#f0b84b');
    const c2 = hexToRgb((mv && mv.trailColor2) || '#2ee6a6');
    const count = isPerfect ? 18 : 11;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const spd = 2.2 + Math.random() * (isPerfect ? 5.2 : 3.4);
      this._particles.push({
        kind: 'spark',
        x: pos.x,
        y: pos.y + 0.85,
        z: pos.z,
        vx: Math.cos(a) * spd,
        vy: 1.5 + Math.random() * 3.5,
        vz: Math.sin(a) * spd,
        color: i % 2 === 0 ? c1 : c2,
        size: isPerfect ? 0.16 : 0.12,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.25
      });
    }
    if (isPerfect) {
      this._rings.push({
        x: pos.x,
        y: pos.y + 0.3,
        z: pos.z,
        r0: 0.4,
        r1: 3.1,
        color: BABOON_GOLD_RGB,
        life: 0,
        maxLife: 0.48
      });
    }
  }

  emitTrail(_anchors, player, moveId) {
    if (!player) return;
    const mv = MOVES && MOVES[moveId];
    const c1 = (mv && mv.trailColor) || '#f0b84b';
    const c2 = (mv && mv.trailColor2) || '#2ee6a6';
    const px = player.x || 0;
    const py = (player.y || 0) + 0.9;
    const pz = player.z || 0;

    if (moveId === 'cork') {
      // Twin cyan-gold solar DNA helix spiraling around baboon's flight axis!
      const prog = clamp(player.moveProgress || 0, 0, 1);
      const ang = prog * Math.PI * 6.0;
      const rad = 0.62;
      const yaw = player.yaw || 0;
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const p1 = { x: px + rx * Math.cos(ang) * rad, y: py + Math.sin(ang) * rad, z: pz + rz * Math.cos(ang) * rad };
      const p2 = { x: px - rx * Math.cos(ang) * rad, y: py - Math.sin(ang) * rad, z: pz - rz * Math.cos(ang) * rad };
      this._appendTrailPoint('cork_a', p1, '#2ee6a6', 4.4);
      this._appendTrailPoint('cork_b', p2, '#ffd86b', 4.4);
      return;
    }

    const offset = moveId === 'sideflip' ? 0.42 : 0.26;
    const yaw = player.yaw || 0;
    const rx = Math.cos(yaw) * offset;
    const rz = -Math.sin(yaw) * offset;
    this._appendTrailPoint(`${moveId}_1`, { x: px + rx, y: py + 0.14, z: pz + rz }, c1, 3.6);
    this._appendTrailPoint(`${moveId}_2`, { x: px - rx, y: py - 0.14, z: pz - rz }, c2, 2.8);
  }

  _appendTrailPoint(key, pt, color, width) {
    let tr = this._activeTrails.get(key);
    const nowFresh = tr && tr.life < 0.08 && tr.points.length < 32;
    if (!nowFresh) {
      tr = { color, width, life: 0, maxLife: 0.45, points: [] };
      this._trails.push(tr);
      this._activeTrails.set(key, tr);
    }
    tr.life = 0;
    tr.points.push({ x: pt.x, y: pt.y, z: pt.z, age: 0 });
    if (tr.points.length > 26) tr.points.shift();
    if (this._trails.length > 24) this._trails.shift();
  }

  emitUnlockWave(pos) {
    if (!pos) return;
    this._rings.push({ x: pos.x, y: pos.y, z: pos.z, r0: 0.5, r1: 5.2, color: BABOON_GOLD_RGB, life: 0, maxLife: 0.85 });
    this._rings.push({ x: pos.x, y: pos.y + 0.4, z: pos.z, r0: 0.3, r1: 3.8, color: BABOON_JADE_RGB, life: 0, maxLife: 0.72 });
    this.emitRelicPickup(pos);
  }

  emitSyncWave(pos) {
    if (!pos) return;
    this._rings.push({ x: pos.x, y: pos.y, z: pos.z, r0: 0.6, r1: 7.5, color: BABOON_JADE_RGB, life: 0, maxLife: 1.05 });
    this._rings.push({ x: pos.x, y: pos.y + 0.25, z: pos.z, r0: 0.4, r1: 5.5, color: BABOON_GOLD_RGB, life: 0, maxLife: 0.85 });
  }

  emitDoves(pos, count = 10) {
    if (!pos) return;
    const n = clamp(count | 0, 4, 16);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 4.2 + Math.random() * 4.0;
      this._particles.push({
        kind: 'macaw',
        x: pos.x + Math.cos(a) * 0.7,
        y: pos.y + 0.6 + Math.random() * 0.8,
        z: pos.z + Math.sin(a) * 0.7,
        vx: Math.cos(a) * spd,
        vy: 2.8 + Math.random() * 2.6,
        vz: Math.sin(a) * spd - 1.5,
        color: i % 2 === 0 ? HIBISCUS_RED_RGB : BABOON_GOLD_RGB,
        size: 0.48,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 2.2 + Math.random() * 0.8
      });
    }
  }

  emitRelicPickup(pos) {
    if (!pos) return;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const spd = 2.0 + Math.random() * 3.8;
      this._particles.push({
        kind: 'spark',
        x: pos.x,
        y: pos.y + 0.3,
        z: pos.z,
        vx: Math.cos(a) * spd,
        vy: 2.2 + Math.random() * 3.2,
        vz: Math.sin(a) * spd,
        color: i % 3 === 0 ? BABOON_JADE_RGB : BABOON_GOLD_RGB,
        size: 0.15,
        life: 0,
        maxLife: 0.58 + Math.random() * 0.22
      });
    }
  }

  emitDust(pos, count = 6) {
    if (!pos) return;
    const n = clamp(count | 0, 2, 14);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.2;
      this._particles.push({
        kind: 'dust',
        x: pos.x + (Math.random() - 0.5) * 0.5,
        y: pos.y + 0.12,
        z: pos.z + (Math.random() - 0.5) * 0.5,
        vx: Math.cos(a) * spd,
        vy: 0.8 + Math.random() * 1.4,
        vz: Math.sin(a) * spd,
        color: { r: 215, g: 192, b: 152 },
        size: 0.18 + Math.random() * 0.14,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.25
      });
    }
  }

  emitLeaves(pos, count = 12) {
    if (!pos) return;
    const n = clamp(count | 0, 4, 28);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      const isHibiscus = i % 3 !== 0;
      this._particles.push({
        kind: 'petal',
        x: pos.x + (Math.random() - 0.5) * 1.2,
        y: pos.y + 0.25 + Math.random() * 0.4,
        z: pos.z + (Math.random() - 0.5) * 1.2,
        vx: Math.cos(a) * spd,
        vy: 2.6 + Math.random() * 4.2,
        vz: Math.sin(a) * spd,
        color: isHibiscus ? (i % 2 === 0 ? HIBISCUS_RED_RGB : HIBISCUS_GOLD_RGB) : BABOON_JADE_RGB,
        size: 0.17 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.6
      });
    }
  }

  emitDesyncShards(pos) {
    if (!pos) return;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this._particles.push({
        kind: 'spark',
        x: pos.x + (Math.random() - 0.5) * 0.5,
        y: pos.y + Math.random() * 1.0,
        z: pos.z + (Math.random() - 0.5) * 0.5,
        vx: Math.cos(a) * 2.8,
        vy: 1.5 + Math.random() * 3.0,
        vz: Math.sin(a) * 2.8,
        color: i % 2 === 0 ? BABOON_JADE_RGB : BABOON_BANDANA_RGB,
        size: 0.16,
        life: 0,
        maxLife: 0.55
      });
    }
  }

  emitFallWind(pos, severity = 0.7) {
    if (!pos) return;
    const n = severity > 0.7 ? 4 : 2;
    for (let i = 0; i < n; i++) {
      this._particles.push({
        kind: 'wind',
        x: pos.x + (Math.random() - 0.5) * 1.5,
        y: pos.y - 0.8 + Math.random() * 1.4,
        z: pos.z + (Math.random() - 0.5) * 1.5,
        vx: 0,
        vy: 11 + severity * 8,
        vz: 0,
        color: { r: 235, g: 248, b: 242 },
        size: 0.9 + severity * 0.8,
        life: 0,
        maxLife: 0.24
      });
    }
  }

  update(dt, _time, state) {
    const safeDt = clamp(Number(dt) || 0.016, 0.001, 0.05);

    // Update trails
    for (let i = this._trails.length - 1; i >= 0; i--) {
      const tr = this._trails[i];
      tr.life += safeDt;
      for (let j = tr.points.length - 1; j >= 0; j--) {
        tr.points[j].age += safeDt;
        if (tr.points[j].age > tr.maxLife) {
          tr.points.splice(j, 1);
        }
      }
      if (tr.points.length === 0 || tr.life > tr.maxLife + 0.25) {
        this._trails.splice(i, 1);
      }
    }

    // Update rings
    for (let i = this._rings.length - 1; i >= 0; i--) {
      const rg = this._rings[i];
      rg.life += safeDt;
      if (rg.life >= rg.maxLife) this._rings.splice(i, 1);
    }

    // Update particles
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const pt = this._particles[i];
      pt.life += safeDt;
      if (pt.life >= pt.maxLife) {
        this._particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * safeDt;
      pt.y += pt.vy * safeDt;
      pt.z += pt.vz * safeDt;
      if (pt.kind === 'petal') {
        pt.vy -= 4.8 * safeDt;
        pt.vx *= 0.97;
        pt.vz *= 0.97;
      } else if (pt.kind === 'spark') {
        pt.vy -= 9.5 * safeDt;
      } else if (pt.kind === 'dust') {
        pt.vy *= 0.92;
        pt.vx *= 0.92;
        pt.vz *= 0.92;
      } else if (pt.kind === 'macaw') {
        pt.phase += safeDt * 13;
        pt.vy += 0.5 * safeDt;
      }
    }
    if (this._particles.length > 140) {
      this._particles.splice(0, this._particles.length - 140);
    }

    // Update trailing 3D traveler scarf nodes behind baboon's neck
    const p = state && state.player;
    if (p) {
      const yaw = p.yaw || 0;
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const neckX = p.x - fx * 0.14;
      const neckY = p.y + 1.18;
      const neckZ = p.z - fz * 0.14;

      if (this._scarfNodes.length === 0) {
        for (let i = 0; i < 5; i++) {
          this._scarfNodes.push({
            x: neckX - fx * i * 0.22,
            y: neckY - i * 0.06,
            z: neckZ - fz * i * 0.22
          });
        }
      } else {
        this._scarfNodes[0].x = neckX;
        this._scarfNodes[0].y = neckY;
        this._scarfNodes[0].z = neckZ;
        const speed = Math.hypot(p.vx || 0, p.vz || 0);
        const flutter = 0.08 + Math.min(0.24, speed * 0.015);
        for (let i = 1; i < this._scarfNodes.length; i++) {
          const prev = this._scarfNodes[i - 1];
          const cur = this._scarfNodes[i];
          const targetX = prev.x - fx * 0.24 + Math.cos(yaw) * Math.sin((_time || 0) * 9 + i * 1.1) * flutter;
          const targetY = prev.y + ((p.vy || 0) < -6 ? 0.18 : -0.05) + Math.cos((_time || 0) * 7 + i) * 0.04;
          const targetZ = prev.z - fz * 0.24 - Math.sin(yaw) * Math.sin((_time || 0) * 9 + i * 1.1) * flutter;
          const k = clamp(safeDt * 18, 0.15, 0.85);
          cur.x = lerp(cur.x, targetX, k);
          cur.y = lerp(cur.y, targetY, k);
          cur.z = lerp(cur.z, targetZ, k);
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 3D Perspective Projection & Near-Plane Clipping (Right-Handed +Y up, -Z fwd)
   * -------------------------------------------------------------------------- */
  _setupCamera(camPos, camLookAt, fovDeg) {
    const cx = Number.isFinite(camPos.x) ? camPos.x : 0;
    const cy = Number.isFinite(camPos.y) ? camPos.y : 3;
    const cz = Number.isFinite(camPos.z) ? camPos.z : 6;
    const tx = Number.isFinite(camLookAt.x) ? camLookAt.x : cx;
    const ty = Number.isFinite(camLookAt.y) ? camLookAt.y : cy - 0.4;
    const tz = Number.isFinite(camLookAt.z) ? camLookAt.z : cz - 6;

    this._camPos.x = cx;
    this._camPos.y = cy;
    this._camPos.z = cz;

    let fx = tx - cx;
    let fy = ty - cy;
    let fz = tz - cz;
    const fLen = Math.hypot(fx, fy, fz);
    if (fLen < 1e-5) {
      fx = 0; fy = 0; fz = -1;
    } else {
      fx /= fLen; fy /= fLen; fz /= fLen;
    }

    // Right = normalize(F x WorldUp(0,1,0)) = (-fz, 0, fx)
    let rx = -fz;
    let ry = 0;
    let rz = fx;
    const rLen = Math.hypot(rx, rz);
    if (rLen < 1e-5) {
      rx = 1; ry = 0; rz = 0;
    } else {
      rx /= rLen; rz /= rLen;
    }

    // Up = R x F
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    this._camF.x = fx; this._camF.y = fy; this._camF.z = fz;
    this._camR.x = rx; this._camR.y = ry; this._camR.z = rz;
    this._camU.x = ux; this._camU.y = uy; this._camU.z = uz;

    this._fov = clamp(Number(fovDeg) || 60, 35, 95);
    this._cx = this.width * 0.5;
    this._cy = this.height * 0.5;
    this._focal = (this.height * 0.5) / Math.tan((this._fov * Math.PI) / 360);
  }

  _toCamSpace(wx, wy, wz) {
    const dx = wx - this._camPos.x;
    const dy = wy - this._camPos.y;
    const dz = wz - this._camPos.z;
    return {
      x: dx * this._camR.x + dy * this._camR.y + dz * this._camR.z,
      y: dx * this._camU.x + dy * this._camU.y + dz * this._camU.z,
      z: dx * this._camF.x + dy * this._camF.y + dz * this._camF.z
    };
  }

  _projectPoint(wx, wy, wz) {
    const c = this._toCamSpace(wx, wy, wz);
    if (!Number.isFinite(c.z) || c.z <= NEAR_Z || c.z > FAR_Z) return null;
    const inv = this._focal / c.z;
    const sx = this._cx + c.x * inv;
    const sy = this._cy - c.y * inv;
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) {
      this._lastFrameStats.nanCount++;
      return null;
    }
    this._lastFrameStats.projectedPoints++;
    return { sx, sy, z: c.z, scale: inv };
  }

  _clipAndProjectPoly(worldVerts) {
    const n = worldVerts.length;
    if (n < 3) return null;

    let anyInFront = false;
    let anyWithinFar = false;
    const camPts = new Array(n);
    for (let i = 0; i < n; i++) {
      const v = worldVerts[i];
      const c = this._toCamSpace(v[0], v[1], v[2]);
      camPts[i] = c;
      if (c.z > NEAR_Z) anyInFront = true;
      if (c.z < FAR_Z) anyWithinFar = true;
    }
    if (!anyInFront || !anyWithinFar) return null;

    // Sutherland-Hodgman clip against z = NEAR_Z
    const clipped = [];
    let prev = camPts[n - 1];
    let prevIn = prev.z >= NEAR_Z;
    for (let i = 0; i < n; i++) {
      const curr = camPts[i];
      const currIn = curr.z >= NEAR_Z;
      if (currIn !== prevIn) {
        const denom = curr.z - prev.z;
        const t = Math.abs(denom) > 1e-6 ? (NEAR_Z - prev.z) / denom : 0;
        clipped.push({
          x: prev.x + (curr.x - prev.x) * t,
          y: prev.y + (curr.y - prev.y) * t,
          z: NEAR_Z
        });
      }
      if (currIn) clipped.push(curr);
      prev = curr;
      prevIn = currIn;
    }
    if (clipped.length < 3) return null;

    let sumZ = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const screen = new Array(clipped.length);
    for (let i = 0; i < clipped.length; i++) {
      const cp = clipped[i];
      const inv = this._focal / Math.max(NEAR_Z, cp.z);
      const sx = this._cx + cp.x * inv;
      const sy = this._cy - cp.y * inv;
      if (!Number.isFinite(sx) || !Number.isFinite(sy)) {
        this._lastFrameStats.nanCount++;
        return null;
      }
      screen[i] = [sx, sy];
      sumZ += cp.z;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const pad = 160;
    if (maxX < -pad || minX > this.width + pad || maxY < -pad || minY > this.height + pad) {
      return null;
    }
    this._lastFrameStats.projectedPoints += clipped.length;
    return { pts: screen, avgZ: sumZ / clipped.length };
  }

  _clipAndProjectSegment(a, b) {
    let ca = this._toCamSpace(a[0], a[1], a[2]);
    let cb = this._toCamSpace(b[0], b[1], b[2]);
    if (ca.z <= NEAR_Z && cb.z <= NEAR_Z) return null;
    if (ca.z > FAR_Z && cb.z > FAR_Z) return null;
    if (ca.z < NEAR_Z) {
      const t = (NEAR_Z - ca.z) / Math.max(1e-6, cb.z - ca.z);
      ca = { x: ca.x + (cb.x - ca.x) * t, y: ca.y + (cb.y - ca.y) * t, z: NEAR_Z };
    } else if (cb.z < NEAR_Z) {
      const t = (NEAR_Z - cb.z) / Math.max(1e-6, ca.z - cb.z);
      cb = { x: cb.x + (ca.x - cb.x) * t, y: cb.y + (ca.y - cb.y) * t, z: NEAR_Z };
    }
    const invA = this._focal / Math.max(NEAR_Z, ca.z);
    const invB = this._focal / Math.max(NEAR_Z, cb.z);
    const ax = this._cx + ca.x * invA;
    const ay = this._cy - ca.y * invA;
    const bx = this._cx + cb.x * invB;
    const by = this._cy - cb.y * invB;
    if (!Number.isFinite(ax) || !Number.isFinite(ay) || !Number.isFinite(bx) || !Number.isFinite(by)) {
      this._lastFrameStats.nanCount++;
      return null;
    }
    return { ax, ay, bx, by, avgZ: (ca.z + cb.z) * 0.5, scale: (invA + invB) * 0.5 };
  }

  _fogFactor(z) {
    const dens = this._activePal ? this._activePal.fogDensity : 0.0085;
    const d = Math.max(0, z - 12);
    return clamp(1 - Math.exp(-Math.pow(d * dens * 1.18, 1.32)), 0, 0.86);
  }

  _pushPoly(worldVerts, rgb, shade, opts = null) {
    const proj = this._clipAndProjectPoly(worldVerts);
    if (!proj) return;
    const fogAmt = opts && opts.noFog ? 0 : this._fogFactor(proj.avgZ);
    const alpha = opts && typeof opts.alpha === 'number' ? opts.alpha : 1;
    const fill = shadeAndFog(rgb, shade, this._activePal.fogColor, fogAmt, alpha);
    const stroke = opts && opts.stroke ? opts.stroke : null;
    const strokeW = opts && opts.strokeW ? opts.strokeW : 1;
    const bias = opts && typeof opts.bias === 'number' ? opts.bias : 0;
    this._drawList.push({
      type: 'poly',
      sortZ: proj.avgZ + bias,
      pts: proj.pts,
      fill,
      stroke,
      strokeW
    });
  }

  _pushBox(x0, x1, y0, y1, z0, z1, baseRgb, opts = null) {
    // Quick frustum-depth reject using center
    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const cCam = this._toCamSpace(cx, cy, cz);
    const radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.52;
    if (cCam.z + radius < NEAR_Z || cCam.z - radius > FAR_Z) return;

    const topRgb = (opts && opts.topRgb) || baseRgb;
    const sideRgb = (opts && opts.sideRgb) || baseRgb;
    const alpha = opts && typeof opts.alpha === 'number' ? opts.alpha : 1;
    const bias = opts && typeof opts.bias === 'number' ? opts.bias : 0;
    const topStroke = opts && opts.topStroke ? opts.topStroke : null;
    const sideStroke = opts && opts.sideStroke ? opts.sideStroke : null;

    // World-space backface culling (only emit the <= 3 faces facing the camera!)
    // Top face (+Y)
    if (this._camPos.y > y1) {
      this._pushPoly(
        [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]],
        topRgb, 1.15, { alpha, bias, stroke: topStroke, strokeW: 1.1 }
      );
    }
    // Bottom face (-Y)
    if (this._camPos.y < y0) {
      this._pushPoly(
        [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
        sideRgb, 0.54, { alpha, bias }
      );
    }
    // Front face (+Z, facing camera when moving -Z)
    if (this._camPos.z > z1) {
      this._pushPoly(
        [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
        sideRgb, 0.88, { alpha, bias, stroke: sideStroke, strokeW: 0.9 }
      );
    }
    // Back face (-Z)
    if (this._camPos.z < z0) {
      this._pushPoly(
        [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
        sideRgb, 0.70, { alpha, bias, stroke: sideStroke, strokeW: 0.9 }
      );
    }
    // Left face (-X)
    if (this._camPos.x < x0) {
      this._pushPoly(
        [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
        sideRgb, 0.95, { alpha, bias, stroke: sideStroke, strokeW: 0.9 }
      );
    }
    // Right face (+X)
    if (this._camPos.x > x1) {
      this._pushPoly(
        [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]],
        sideRgb, 0.74, { alpha, bias, stroke: sideStroke, strokeW: 0.9 }
      );
    }
  }

  /* --------------------------------------------------------------------------
   * Blended Theme Palette (supports smooth Canopy Sight / Eagle Vision!)
   * -------------------------------------------------------------------------- */
  _computeActivePalette(theme, ev) {
    const base = getParsedPalette(theme);
    const k = clamp(Number(ev) || 0, 0, 1);
    if (k < 0.005) return base;
    const blended = {
      raw: base.raw,
      fogDensity: lerp(base.fogDensity, EV_PARSED.fogDensity, k),
      sunPos: base.sunPos
    };
    for (const key of Object.keys(base)) {
      if (base[key] && typeof base[key].r === 'number' && EV_PARSED[key]) {
        blended[key] = mixRgb(base[key], EV_PARSED[key], k);
      }
    }
    return blended;
  }

  /* --------------------------------------------------------------------------
   * 1. Sky, Sun, Volumetric God Rays, Distant Mountains & Soaring Hawk
   * -------------------------------------------------------------------------- */
  _drawSkyAndAtmosphere(ctx, pal, time, ev, level) {
    const W = this.width;
    const H = this.height;
    const horizonShift = clamp(this._camF.y * H * 0.65, -H * 0.35, H * 0.35);
    const horizonY = clamp(H * 0.52 + horizonShift, H * 0.15, H * 0.88);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, rgbStr(pal.skyTop));
    skyGrad.addColorStop(clamp(horizonY / H * 0.55, 0.08, 0.55), rgbStr(pal.skyMid));
    skyGrad.addColorStop(clamp(horizonY / H, 0.25, 0.82), rgbStr(pal.skyHorizon));
    skyGrad.addColorStop(1, rgbStr(pal.skyBottom));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Project Sun position onto sky
    const sp = pal.sunPos || [40, 48, -68];
    const sunWorldX = this._camPos.x + sp[0] * 1.4;
    const sunWorldY = this._camPos.y + sp[1] * 1.25;
    const sunWorldZ = this._camPos.z + sp[2] * 1.4;
    const sunProj = this._projectPoint(sunWorldX, sunWorldY, sunWorldZ);
    const sunX = sunProj ? clamp(sunProj.sx, -W * 0.2, W * 1.2) : W * 0.72;
    const sunY = sunProj ? clamp(sunProj.sy, -H * 0.15, H * 0.65) : H * 0.20;

    // Multi-layered glowing sun halo
    const outerR = Math.max(40, Math.min(W, H) * 0.34);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, outerR);
    sunGlow.addColorStop(0, rgbStr(pal.sunColor, 0.92));
    sunGlow.addColorStop(0.22, rgbStr(pal.sunHalo, 0.55));
    sunGlow.addColorStop(0.6, rgbStr(pal.rayColor, 0.16));
    sunGlow.addColorStop(1, rgbStr(pal.rayColor, 0));
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(0.5, outerR), 0, Math.PI * 2);
    ctx.fill();

    // Crisp sun core disc
    const coreR = Math.max(10, Math.min(W, H) * 0.048);
    ctx.fillStyle = rgbStr(pal.sunColor, 0.96);
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(0.5, coreR), 0, Math.PI * 2);
    ctx.fill();

    // Angled translucent volumetric god-ray shafts
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.22 + i * 1.7) * 28;
      const spread = (i - 1.5) * (W * 0.19) + sway;
      const topW = 24 + i * 8;
      const botW = 86 + i * 24;
      const rayGrad = ctx.createLinearGradient(sunX, sunY, sunX + spread, H);
      rayGrad.addColorStop(0, rgbStr(pal.rayColor, ev > 0.3 ? 0.14 : 0.12));
      rayGrad.addColorStop(0.65, rgbStr(pal.rayColor, 0.045));
      rayGrad.addColorStop(1, rgbStr(pal.rayColor, 0));
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(sunX - topW * 0.5, sunY);
      ctx.lineTo(sunX + topW * 0.5, sunY);
      ctx.lineTo(sunX + spread + botW, H);
      ctx.lineTo(sunX + spread - botW, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Parallax misty jungle mountain ridges along horizon
    const camYaw = Math.atan2(this._camF.x, -this._camF.z);
    const drawRidge = (color, baseY, amp, freq, phase, alpha) => {
      ctx.fillStyle = rgbStr(color, alpha);
      ctx.beginPath();
      ctx.moveTo(0, H);
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * W;
        const ang = u * freq + camYaw * 1.4 + phase;
        const y = baseY - Math.abs(Math.sin(ang)) * amp - Math.sin(ang * 2.3 + 1.1) * (amp * 0.32);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    };

    drawRidge(pal.distantMountain, horizonY + H * 0.06, H * 0.14, 5.2, 0.4, 0.72);
    drawRidge(pal.midRuin, horizonY + H * 0.13, H * 0.10, 7.6, 2.1, 0.78);
    drawRidge(pal.canopyDark, horizonY + H * 0.22, H * 0.075, 10.5, 4.0, 0.82);

    // Subtle canyon mist band at lower horizon
    const mistGrad = ctx.createLinearGradient(0, horizonY - 24, 0, H);
    mistGrad.addColorStop(0, rgbStr(pal.fogColor, 0));
    mistGrad.addColorStop(0.45, rgbStr(pal.fogColor, 0.22));
    mistGrad.addColorStop(1, rgbStr(pal.fogColor, 0.45));
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - 24, W, H - horizonY + 24);

    // Soaring golden sun-hawk circling high over the temple valley
    const vp = (level && level.viewpoint) || { x: 0, y: 12, z: -120 };
    const hawkAng = time * 0.42;
    const hawkX = (this._camPos.x * 0.65 + vp.x * 0.35) + Math.cos(hawkAng) * 26;
    const hawkY = Math.max(this._camPos.y + 11, 16) + Math.sin(time * 0.9) * 1.4;
    const hawkZ = this._camPos.z - 42 + Math.sin(hawkAng) * 16;
    const hp = this._projectPoint(hawkX, hawkY, hawkZ);
    if (hp && hp.z > 8 && hp.z < 160) {
      const wingSpan = clamp(hp.scale * 1.5, 8, 28);
      const flap = Math.sin(time * 5.2) * wingSpan * 0.26;
      ctx.save();
      ctx.strokeStyle = ev > 0.3 ? rgbStr(pal.animusGold, 0.9) : rgbStr(pal.stoneDark, 0.85);
      ctx.lineWidth = Math.max(1.5, wingSpan * 0.11);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hp.sx - wingSpan, hp.sy - flap);
      ctx.quadraticCurveTo(hp.sx - wingSpan * 0.45, hp.sy - wingSpan * 0.28, hp.sx, hp.sy);
      ctx.quadraticCurveTo(hp.sx + wingSpan * 0.45, hp.sy - wingSpan * 0.28, hp.sx + wingSpan, hp.sy - flap);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* --------------------------------------------------------------------------
   * 2. Overgrown Girona Vista (Onyar Cliff-Houses, Pont Eiffel, Cathedral, Trees)
   * -------------------------------------------------------------------------- */
  _enqueueVista(pal, time) {
    // A. Far-horizon Reclaimed Girona Cathedral & Bell-Spire
    for (let i = 0; i < this._citadels.length; i++) {
      const c = this._citadels[i];
      const hw = c.w * 0.5;
      const hd = c.d * 0.5;
      this._pushBox(c.x - hw, c.x + hw, c.baseY, c.baseY + c.h, c.z - hd, c.z + hd, pal.stoneBase, {
        topRgb: pal.moss,
        bias: 12
      });
      // Stepped upper tier
      this._pushBox(
        c.x - hw * 0.65, c.x + hw * 0.65,
        c.baseY + c.h, c.baseY + c.h + 7.5,
        c.z - hd * 0.65, c.z + hd * 0.65,
        pal.stoneLight,
        { topRgb: pal.stoneTrim, bias: 11.5 }
      );
      if (c.hasSpire) {
        // Gothic bell-tower spire silhouette
        const sx = c.x + hw * 0.4;
        const sz = c.z;
        const spireBase = c.baseY + c.h + 7.5;
        this._pushBox(sx - 2.2, sx + 2.2, spireBase, spireBase + 13.5, sz - 2.2, sz + 2.2, pal.stoneLight, {
          topRgb: pal.stoneTrim,
          bias: 11.2
        });
        // Pointed crown triangle
        this._pushPoly(
          [[sx - 2.4, spireBase + 13.5, sz], [sx + 2.4, spireBase + 13.5, sz], [sx, spireBase + 21.5, sz]],
          pal.stoneTrim, 1.05, { bias: 11.1 }
        );
      }
    }

    // B. Overgrown Cases de l'Onyar pastel cliff-houses
    for (let i = 0; i < this._onyarHouses.length; i++) {
      const h = this._onyarHouses[i];
      const dZ = Math.abs(h.z - this._camPos.z);
      if (dZ > 155) continue;
      const hw = h.w * 0.5;
      const hd = h.d * 0.5;
      const y0 = h.topY - h.h;
      const y1 = h.topY;
      this._pushBox(h.x - hw, h.x + hw, y0, y1, h.z - hd, h.z + hd, h.color, {
        topRgb: pal.clothCrimson, // terracotta tiled roof
        sideStroke: 'rgba(36,24,18,0.18)',
        bias: 6.5
      });

      // Arched window silhouettes on canyon-facing facade
      const faceX = h.x < 0 ? h.x + hw + 0.05 : h.x - hw - 0.05;
      for (let wIdx = 0; wIdx < h.windows; wIdx++) {
        const wy = y1 - 2.3 - wIdx * 2.9;
        if (wy < y0 + 1.4) continue;
        this._pushPoly(
          [
            [faceX, wy - 0.9, h.z - 0.65],
            [faceX, wy - 0.9, h.z + 0.65],
            [faceX, wy + 0.7, h.z + 0.65],
            [faceX, wy + 0.7, h.z - 0.65]
          ],
          pal.stoneDark, 0.55, { bias: 6.2 }
        );
      }

      // Hanging jungle vine curtain draped over the house roof
      const vx = faceX;
      const vz = h.z + (seededHash(h.vineSeed + 9) - 0.5) * (h.d * 0.55);
      const sway = Math.sin(time * 1.5 + h.vineSeed) * 0.25;
      const seg = this._clipAndProjectSegment([vx, y1, vz], [vx, y1 - 4.2, vz + sway]);
      if (seg) {
        this._drawList.push({
          type: 'line',
          sortZ: seg.avgZ + 6.1,
          ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
          color: shadeAndFog(pal.mossLight, 1.0, pal.fogColor, this._fogFactor(seg.avgZ), 0.85),
          width: clamp(seg.scale * 0.22, 1.5, 5)
        });
      }
    }

    // C. Weathered Crimson-Rust Pont Eiffel Iron Lattice Viaducts
    for (let i = 0; i < this._eiffelBridges.length; i++) {
      const br = this._eiffelBridges[i];
      if (Math.abs(br.z - this._camPos.z) > 155) continue;
      const cosY = Math.cos(br.yaw);
      const sinY = Math.sin(br.yaw);
      const halfSpan = br.span * 0.5;
      const bayLen = br.span / br.bays;

      const ptAt = (s, dy) => [br.x + cosY * s, br.y + dy, br.z + sinY * s];
      const pushStrut = (pA, pB, thick, hi) => {
        const seg = this._clipAndProjectSegment(pA, pB);
        if (!seg) return;
        const col = shadeAndFog(hi ? EIFFEL_IRON_HI_RGB : EIFFEL_IRON_RGB, 1.0, pal.fogColor, this._fogFactor(seg.avgZ), 0.94);
        this._drawList.push({
          type: 'line',
          sortZ: seg.avgZ + 4.5,
          ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
          color: col,
          width: clamp(seg.scale * thick, 1.2, 5.5)
        });
      };

      // Top & bottom iron chords
      pushStrut(ptAt(-halfSpan, 0), ptAt(halfSpan, 0), 0.24, true);
      pushStrut(ptAt(-halfSpan, br.h), ptAt(halfSpan, br.h), 0.24, true);

      // Vertical posts & X-truss lattice bays
      for (let b = 0; b <= br.bays; b++) {
        const s0 = -halfSpan + b * bayLen;
        pushStrut(ptAt(s0, 0), ptAt(s0, br.h), 0.18, false);
        if (b < br.bays) {
          const s1 = s0 + bayLen;
          pushStrut(ptAt(s0, 0), ptAt(s1, br.h), 0.12, true);
          pushStrut(ptAt(s0, br.h), ptAt(s1, 0), 0.12, false);
        }
      }
    }

    // D. Flanking 3D Rainforest Canopy Trees
    for (let i = 0; i < this._canopyTrees.length; i++) {
      const tr = this._canopyTrees[i];
      if (Math.abs(tr.z - this._camPos.z) > 130) continue;
      const topY = tr.baseY + tr.trunkH;
      // Trunk segment
      const seg = this._clipAndProjectSegment([tr.x, tr.baseY, tr.z], [tr.x, topY, tr.z]);
      if (seg) {
        this._drawList.push({
          type: 'line',
          sortZ: seg.avgZ + 3.2,
          ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
          color: shadeAndFog(pal.barkColor, 0.9, pal.fogColor, this._fogFactor(seg.avgZ)),
          width: clamp(seg.scale * 0.55, 2, 16)
        });
      }
      // Layered foliage crown puffs
      const pCrown = this._projectPoint(tr.x, topY + 0.5, tr.z);
      if (pCrown) {
        const fog = this._fogFactor(pCrown.z);
        const r = clamp(pCrown.scale * tr.crownR, 4, 110);
        const sway = Math.sin(time * 1.1 + tr.seed) * clamp(pCrown.scale * 0.12, 0.5, 4);
        this._drawList.push({
          type: 'treeCrown',
          sortZ: pCrown.z + 3.0,
          sx: pCrown.sx + sway,
          sy: pCrown.sy,
          r,
          darkCol: shadeAndFog(pal.canopyDark, 0.95, pal.fogColor, fog),
          midCol: shadeAndFog(pal.canopyMid, 1.0, pal.fogColor, fog),
          topCol: shadeAndFog(pal.canopyTop, 1.08, pal.fogColor, fog)
        });
      }
    }

    // E. La Lleona mossy stone column (Chapter I poetic Girona nod)
    if (this._lionessPos) {
      const lp = this._lionessPos;
      if (Math.abs(lp.z - this._camPos.z) < 75) {
        // Carved limestone column
        this._pushBox(lp.x - 0.42, lp.x + 0.42, lp.y, lp.y + 3.4, lp.z - 0.42, lp.z + 0.42, pal.stoneLight, {
          topRgb: pal.mossLight,
          bias: -0.15
        });
        // Capital & sculpted stone lioness clinging to column
        this._pushBox(lp.x - 0.56, lp.x + 0.56, lp.y + 3.35, lp.y + 3.7, lp.z - 0.56, lp.z + 0.56, pal.stoneBase, {
          topRgb: pal.stoneTrim,
          bias: -0.18
        });
        this._pushBox(lp.x + 0.25, lp.x + 0.72, lp.y + 1.65, lp.y + 2.55, lp.z - 0.22, lp.z + 0.22, pal.stoneLight, {
          topRgb: pal.mossLight,
          bias: -0.22
        });
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 3. Gameplay Architecture & Props (Subdivided Solids, Crumbles, Lintels, etc.)
   * -------------------------------------------------------------------------- */
  _enqueueLevelGeometry(level, state, pal, time, ev) {
    const nearVault = state && (state.nearVault || (state.player && state.player.nearVault));

    // A. Solids (subdivided along Z into ~7.5m masonry blocks for razor-clean sorting & temple stonework!)
    const solids = level.solids || [];
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      const hw = s.w * 0.5;
      const hd = s.d * 0.5;
      const zMin = s.z - hd;
      const zMax = s.z + hd;
      if (zMax < this._camPos.z - FAR_Z || zMin > this._camPos.z + 45) continue;

      const segCount = Math.max(1, Math.ceil(s.d / 7.5));
      const segD = s.d / segCount;
      const topRgb = s.moss ? pal.moss : pal.stoneLight;
      const trimStroke = ev > 0.25 ? rgbStr(pal.ledgeHighlight, 0.7) : 'rgba(240, 184, 75, 0.24)';

      for (let k = 0; k < segCount; k++) {
        const sz0 = zMin + k * segD;
        const sz1 = sz0 + segD;
        // Main carved stone body
        this._pushBox(s.x - hw, s.x + hw, s.y - s.h, s.y - 0.26, sz0, sz1, pal.stoneBase, {
          topRgb: pal.stoneLight,
          sideStroke: 'rgba(35, 25, 18, 0.22)',
          bias: 0.45
        });
        // Sunlit moss & carved temple cornice cap
        this._pushBox(s.x - hw - 0.08, s.x + hw + 0.08, s.y - 0.28, s.y, sz0, sz1, topRgb, {
          topRgb: s.moss ? pal.moss : pal.stoneBase,
          sideRgb: pal.stoneLight,
          topStroke: trimStroke,
          bias: 0.35
        });
        // Carved warm sunlit limestone center walkway flagstones so platforms read as ancient temple masonry
        if (s.moss && s.w >= 4.2) {
          const rw = hw * 0.68;
          this._pushPoly(
            [
              [s.x - rw, s.y + 0.015, sz1 - 0.12],
              [s.x + rw, s.y + 0.015, sz1 - 0.12],
              [s.x + rw, s.y + 0.015, sz0 + 0.12],
              [s.x - rw, s.y + 0.015, sz0 + 0.12]
            ],
            pal.stoneLight, 1.04, { stroke: 'rgba(85, 65, 44, 0.25)', strokeW: 1, bias: 0.28 }
          );
        }

        // Optional hanging Sun-Runner banners on temple sides
        if (s.banner && k === Math.floor(segCount * 0.5)) {
          const bCol = s.banner === 'crimson' ? pal.clothCrimson : pal.clothWhite;
          const bZ = (sz0 + sz1) * 0.5;
          const sway = Math.sin(time * 2.4 + i) * 0.16;
          for (const side of [-1, 1]) {
            const bx = s.x + side * (hw + 0.14);
            this._pushPoly(
              [
                [bx, s.y - 0.35, bZ - 0.55],
                [bx, s.y - 0.35, bZ + 0.55],
                [bx + side * sway, s.y - 2.9, bZ + 0.42],
                [bx + side * sway, s.y - 2.9, bZ - 0.42]
              ],
              bCol, 0.96, { bias: 0.1 }
            );
          }
        }
      }
    }

    // B. Crumbling Stone Slabs (with live jitter, dropOffset & amber fracture cracks!)
    const crumbles = level.crumblePlatforms || [];
    for (let i = 0; i < crumbles.length; i++) {
      const cp = crumbles[i];
      const drop = Number(cp.dropOffset) || 0;
      if (cp.state === 'fallen' && drop > 12) continue;
      const alpha = typeof cp.respawnAlpha === 'number' ? clamp(cp.respawnAlpha, 0.08, 1) : 1;
      const isShaking = cp.state === 'shaking';
      const jitterX = isShaking ? Math.sin((cp.shakePhase || time * 42) * 1.1) * 0.14 : 0;
      const jitterZ = isShaking ? Math.cos((cp.shakePhase || time * 38) * 1.3) * 0.1 : 0;
      const topY = cp.y - drop;
      const hw = cp.w * 0.5;
      const hd = cp.d * 0.5;
      const baseRgb = isShaking ? mixRgb(pal.stoneBase, pal.clothCrimson, 0.35) : pal.stoneBase;
      this._pushBox(
        cp.x + jitterX - hw, cp.x + jitterX + hw,
        topY - cp.h, topY,
        cp.z + jitterZ - hd, cp.z + jitterZ + hd,
        baseRgb,
        {
          topRgb: isShaking ? pal.clothGold : pal.stoneLight,
          topStroke: isShaking ? 'rgba(255, 110, 64, 0.95)' : 'rgba(240, 184, 75, 0.65)',
          alpha,
          bias: 0.2
        }
      );
    }

    // C. Carved Overhead Arch Lintels (twin flanking pillars + overhead beam, open beneath!)
    const lintels = level.lintels || [];
    for (let i = 0; i < lintels.length; i++) {
      const ln = lintels[i];
      if (Math.abs(ln.z - this._camPos.z) > 120) continue;
      const hw = ln.w * 0.5;
      const hd = ln.d * 0.5;
      const bottomY = ln.bottomY != null ? ln.bottomY : (ln.y - ln.h);
      const floorY = ln.floorY != null ? ln.floorY : (bottomY - 2.55);
      const pillarW = 0.72;
      // Left & right arch pillars
      this._pushBox(ln.x - hw, ln.x - hw + pillarW, floorY, bottomY, ln.z - hd * 0.7, ln.z + hd * 0.7, pal.stoneBase, {
        topRgb: pal.stoneLight, bias: -0.05
      });
      this._pushBox(ln.x + hw - pillarW, ln.x + hw, floorY, bottomY, ln.z - hd * 0.7, ln.z + hd * 0.7, pal.stoneBase, {
        topRgb: pal.stoneLight, bias: -0.05
      });
      // Overhead lintel beam
      this._pushBox(ln.x - hw - 0.15, ln.x + hw + 0.15, bottomY, ln.y, ln.z - hd, ln.z + hd, pal.stoneLight, {
        topRgb: pal.mossLight,
        topStroke: 'rgba(240, 184, 75, 0.55)',
        bias: -0.08
      });
    }

    // D. Vault Altars & Rails (draped in terracotta/gold cloth + pulsing golden glow when nearVault!)
    const vaults = level.vaults || [];
    for (let i = 0; i < vaults.length; i++) {
      const v = vaults[i];
      if (Math.abs(v.z - this._camPos.z) > 110) continue;
      const hw = v.w * 0.5;
      const hd = v.d * 0.5;
      const isNear = nearVault === v;
      const pulse = isNear ? 0.55 + Math.sin(time * 9) * 0.45 : (ev > 0.2 ? 0.5 : 0);
      const stoneCol = pulse > 0 ? mixRgb(pal.stoneLight, pal.vaultHighlight, pulse * 0.38) : pal.stoneBase;
      this._pushBox(v.x - hw, v.x + hw, v.y, v.y + v.h, v.z - hd, v.z + hd, stoneCol, {
        topRgb: pal.stoneLight,
        topStroke: pulse > 0 ? 'rgba(255, 224, 102, 0.95)' : 'rgba(240, 184, 75, 0.45)',
        bias: -0.18
      });
      // Draped woven sun-cloth runner across center of altar
      if (v.cloth !== false) {
        const cw = Math.min(hw * 0.7, 1.15);
        const clothCol = isNear ? pal.vaultHighlight : (v.kind === 'rail' ? pal.animusCyan : pal.clothCrimson);
        this._pushBox(
          v.x - cw, v.x + cw,
          v.y + v.h * 0.15, v.y + v.h + 0.06,
          v.z - hd - 0.06, v.z + hd + 0.06,
          clothCol,
          { topRgb: isNear ? pal.relicCore : pal.clothGold, bias: -0.24 }
        );
      }
      // Subtle floating gold chevron above active vault target
      if (isNear) {
        const vp = this._projectPoint(v.x, v.y + v.h + 0.65 + Math.sin(time * 7) * 0.12, v.z);
        if (vp) {
          this._drawList.push({
            type: 'chevron',
            sortZ: vp.z - 0.4,
            sx: vp.sx,
            sy: vp.sy,
            r: clamp(vp.scale * 0.28, 6, 18),
            color: '#ffd86b'
          });
        }
      }
    }

    // E. Parkour Beams & Timber Perches
    const beams = level.beams || [];
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      if (Math.abs(b.z - this._camPos.z) > 115) continue;
      const hw = b.w * 0.5;
      const hd = b.d * 0.5;
      const isTimber = b.kind === 'timber';
      this._pushBox(
        b.x - hw, b.x + hw, b.y - b.h, b.y, b.z - hd, b.z + hd,
        isTimber ? pal.woodBase : pal.stoneBase,
        {
          topRgb: isTimber ? pal.woodLight : pal.stoneLight,
          topStroke: ev > 0.25 ? rgbStr(pal.ledgeHighlight, 0.9) : 'rgba(255, 224, 150, 0.4)',
          bias: -0.12
        }
      );
    }

    // F. Climbable Monolith Walls
    const walls = level.walls || [];
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      if (Math.abs(w.z - this._camPos.z) > 125) continue;
      const hw = w.w * 0.5;
      const hd = w.d * 0.5;
      this._pushBox(w.x - hw, w.x + hw, w.y, w.y + w.h, w.z - hd, w.z + hd, pal.stoneBase, {
        topRgb: pal.mossLight,
        topStroke: rgbStr(pal.ledgeHighlight, 0.5),
        bias: 0.15
      });
    }

    // G. Crimson-Coral Jungle Thorns & Spikes (Hazards)
    const hazards = level.hazards || [];
    for (let i = 0; i < hazards.length; i++) {
      const hz = hazards[i];
      if (Math.abs(hz.z - this._camPos.z) > 105) continue;
      const hw = hz.w * 0.5;
      const hd = hz.d * 0.5;
      // Dark thorn bed base
      this._pushBox(hz.x - hw, hz.x + hw, hz.y, hz.y + 0.18, hz.z - hd, hz.z + hd, pal.hazardPrimary, {
        topRgb: pal.hazardPrimary,
        bias: -0.16
      });
      // Jagged crimson-coral spikes protruding upward
      const cols = clamp(Math.round(hz.w * 1.15), 3, 7);
      const rows = 2;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const sx = hz.x - hw * 0.8 + (cols > 1 ? (c / (cols - 1)) * (hz.w * 0.8) : 0);
          const sz = hz.z - hd * 0.45 + r * (hd * 0.9);
          const tipH = hz.h * (0.85 + ((c + r) % 2) * 0.25);
          this._pushPoly(
            [
              [sx - 0.22, hz.y + 0.14, sz],
              [sx + 0.22, hz.y + 0.14, sz],
              [sx, hz.y + tipH, sz]
            ],
            pal.hazardTip, 1.05, { bias: -0.22 }
          );
        }
      }
    }

    // H. Flickering Torch Braziers
    const braziers = level.braziers || [];
    for (let i = 0; i < braziers.length; i++) {
      const br = braziers[i];
      if (Math.abs(br.z - this._camPos.z) > 95) continue;
      // Stone bowl pedestal
      this._pushBox(br.x - 0.34, br.x + 0.34, br.y, br.y + 0.92, br.z - 0.34, br.z + 0.34, pal.stoneDark, {
        topRgb: pal.stoneTrim,
        bias: -0.2
      });
      const fp = this._projectPoint(br.x, br.y + 1.22, br.z);
      if (fp) {
        const flick = 0.86 + Math.sin(time * 15 + i * 2.3) * 0.18;
        this._drawList.push({
          type: 'flame',
          sortZ: fp.z - 0.25,
          sx: fp.sx,
          sy: fp.sy,
          r: clamp(fp.scale * 0.34 * flick, 3, 28),
          outerCol: rgbStr(pal.fireOuter, 0.88),
          coreCol: rgbStr(pal.fireCore, 0.96),
          glowCol: rgbStr(pal.fireOuter, 0.28)
        });
      }
    }

    // I. Cascading Cyan-White Waterfalls
    const waterfalls = level.waterfalls || [];
    for (let i = 0; i < waterfalls.length; i++) {
      const wf = waterfalls[i];
      if (Math.abs(wf.z - this._camPos.z) > 150) continue;
      const hw = wf.w * 0.5;
      const y1 = wf.y;
      const y0 = wf.y - wf.h;
      const isLeft = wf.side === 'left';
      const xA = isLeft ? wf.x : wf.x - hw * 0.4;
      const xB = isLeft ? wf.x + hw * 0.4 : wf.x;
      // Main luminous water sheet
      this._pushPoly(
        [[xA, y0, wf.z - hw], [xB, y0, wf.z + hw], [xB, y1, wf.z + hw], [xA, y1, wf.z - hw]],
        pal.water, 1.05, { alpha: 0.72, bias: 2.2 }
      );
      // Animated falling foam streaks
      const phase = posMod(time * 0.85 + i * 0.37, 1);
      for (let s = 0; s < 3; s++) {
        const sy = y1 - posMod(phase + s * 0.33, 1) * wf.h;
        const fz = wf.z + (s - 1) * (hw * 0.48);
        const seg = this._clipAndProjectSegment([(xA + xB) * 0.5, sy, fz], [(xA + xB) * 0.5, sy - 4.2, fz]);
        if (seg) {
          this._drawList.push({
            type: 'line',
            sortZ: seg.avgZ + 2.0,
            ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
            color: rgbStr(pal.waterFoam, 0.72),
            width: clamp(seg.scale * 0.24, 1.5, 6)
          });
        }
      }
    }

    // J. Solar Shrines (glowing golden-jade crystal stele!)
    const shrines = level.shrines || [];
    for (let i = 0; i < shrines.length; i++) {
      const sh = shrines[i];
      if (Math.abs(sh.z - this._camPos.z) > 110) continue;
      // Stone stele base
      this._pushBox(sh.x - 0.58, sh.x + 0.58, sh.y, sh.y + 0.52, sh.z - 0.58, sh.z + 0.58, pal.stoneLight, {
        topRgb: sh.unlocked ? pal.animusCyan : pal.clothGold,
        bias: -0.2
      });
      // Floating crystal diamond
      const bob = Math.sin(time * 3.2 + i * 1.4) * 0.16;
      const cy = sh.y + 1.55 + bob;
      const sp = this._projectPoint(sh.x, cy, sh.z);
      if (sp) {
        const col = sh.unlocked ? pal.animusCyan : pal.clothGold;
        this._drawList.push({
          type: 'crystal',
          sortZ: sp.z - 0.3,
          sx: sp.sx,
          sy: sp.sy,
          r: clamp(sp.scale * 0.44, 5, 34),
          color: rgbStr(col, 0.95),
          glowCol: rgbStr(col, 0.34),
          unlocked: !!sh.unlocked
        });
      }
    }

    // K. Golden Sun Talismans (Relics)
    const relics = level.relics || [];
    for (let i = 0; i < relics.length; i++) {
      const rl = relics[i];
      if (rl.collected || Math.abs(rl.z - this._camPos.z) > 105) continue;
      const bob = Math.sin(time * 4.2 + i * 1.1) * 0.18;
      const rp = this._projectPoint(rl.x, rl.y + bob, rl.z);
      if (rp) {
        const spin = Math.abs(Math.cos(time * 3.2 + i));
        this._drawList.push({
          type: 'relic',
          sortZ: rp.z - 0.32,
          sx: rp.sx,
          sy: rp.sy,
          rx: clamp(rp.scale * (0.14 + spin * 0.2), 3, 24),
          ry: clamp(rp.scale * 0.36, 5, 30),
          coreCol: rgbStr(pal.relicCore, 0.98),
          glowCol: rgbStr(pal.relicGlow, 0.38)
        });
      }
    }

    // L. Waystone Checkpoints
    const checkpoints = level.checkpoints || [];
    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      if (Math.abs(cp.z - this._camPos.z) > 110) continue;
      const col = cp.reached ? pal.animusCyan : pal.stoneTrim;
      this._pushBox(cp.x - 1.35, cp.x - 0.95, cp.y, cp.y + 2.4, cp.z - 0.25, cp.z + 0.25, pal.stoneDark, {
        topRgb: col, bias: -0.18
      });
      this._pushBox(cp.x + 0.95, cp.x + 1.35, cp.y, cp.y + 2.4, cp.z - 0.25, cp.z + 0.25, pal.stoneDark, {
        topRgb: col, bias: -0.18
      });
      const orb = this._projectPoint(cp.x, cp.y + 2.65, cp.z);
      if (orb) {
        this._drawList.push({
          type: 'orb',
          sortZ: orb.z - 0.24,
          sx: orb.sx,
          sy: orb.sy,
          r: clamp(orb.scale * 0.26, 3, 20),
          color: rgbStr(col, 0.95),
          glowCol: rgbStr(col, 0.32)
        });
      }
    }

    // M. Sky Perch Viewpoint Beam + Emerald Moss & Hibiscus Flower Bed
    const vp = level.viewpoint;
    if (vp) {
      // Jutting wooden Sky Perch beam
      const pZ0 = Math.min(vp.z, vp.perchZ != null ? vp.perchZ : vp.z - 2.8);
      const pZ1 = Math.max(vp.z, vp.perchZ != null ? vp.perchZ : vp.z - 2.8);
      this._pushBox(vp.x - 0.55, vp.x + 0.55, vp.y - 0.32, vp.y + 0.02, pZ0, pZ1 + 1.2, pal.woodBase, {
        topRgb: pal.woodLight,
        topStroke: rgbStr(pal.clothGold, 0.85),
        bias: -0.25
      });
      // Golden Sky Perch summit beacon
      const bp = this._projectPoint(vp.x, vp.y + 1.45, pZ0 + 0.3);
      if (bp) {
        this._drawList.push({
          type: 'crystal',
          sortZ: bp.z - 0.35,
          sx: bp.sx,
          sy: bp.sy,
          r: clamp(bp.scale * 0.42, 5, 32),
          color: rgbStr(vp.synced ? pal.animusCyan : pal.clothGold, 0.95),
          glowCol: rgbStr(vp.synced ? pal.animusCyan : pal.clothGold, 0.4),
          unlocked: !!vp.synced
        });
      }

      // Emerald Moss & Hibiscus Flower Bed for Canopy Plunge
      const hx = vp.hayX != null ? vp.hayX : vp.x;
      const hy = vp.hayY != null ? vp.hayY : 1.0;
      const hz = vp.hayZ != null ? vp.hayZ : (pZ0 - 11.2);
      const hhw = (vp.hayW || 5.4) * 0.5;
      const hhd = (vp.hayD || 5.8) * 0.5;
      this._pushBox(hx - hhw, hx + hhw, hy, hy + 0.72, hz - hhd, hz + hhd, pal.moss, {
        topRgb: pal.mossLight,
        topStroke: rgbStr(pal.animusCyan, 0.75),
        bias: -0.22
      });
      // Vivid Hibiscus flowers dotted on top of the moss cushion
      for (let f = 0; f < 9; f++) {
        const fx = hx + (((f % 3) - 1) * hhw * 0.58) + Math.sin(f * 3.1) * 0.35;
        const fz = hz + ((Math.floor(f / 3) - 1) * hhd * 0.58) + Math.cos(f * 2.7) * 0.35;
        const fp = this._projectPoint(fx, hy + 0.78, fz);
        if (fp) {
          this._drawList.push({
            type: 'orb',
            sortZ: fp.z - 0.35,
            sx: fp.sx,
            sy: fp.sy,
            r: clamp(fp.scale * 0.2, 2.5, 14),
            color: rgbStr(f % 3 === 0 ? HIBISCUS_GOLD_RGB : HIBISCUS_RED_RGB, 0.96),
            glowCol: rgbStr(HIBISCUS_RED_RGB, 0.25)
          });
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 4. Expressive 3D-Projected Sun-Runner Baboon Assassin (All 7 Moves + Fall + Salute!)
   * -------------------------------------------------------------------------- */
  _findGroundYBelow(level, px, py, pz) {
    let best = -999;
    if (!level) return best;
    const scan = (arr, isCrumble) => {
      if (!Array.isArray(arr)) return;
      for (let i = 0; i < arr.length; i++) {
        const s = arr[i];
        if (isCrumble && s.state === 'fallen') continue;
        const topY = isCrumble ? s.y - (s.dropOffset || 0) : s.y;
        if (topY <= py + 0.25 && topY > best) {
          if (Math.abs(px - s.x) <= s.w * 0.55 && Math.abs(pz - s.z) <= s.d * 0.55) {
            best = topY;
          }
        }
      }
    };
    scan(level.solids, false);
    scan(level.crumblePlatforms, true);
    scan(level.beams, false);
    return best;
  }

  _enqueueBaboon(player, level, pal, time, ev) {
    if (!player) return;
    const px = player.x || 0;
    const py = player.y || 0;
    const pz = player.z || 0;
    const yaw = player.yaw || 0;
    const st = player.state || 'idle';
    const mp = clamp(player.moveProgress || 0, 0, 1);
    const runC = player.runCycle || time * 9;
    const sqX = clamp(player.squashX || 1, 0.72, 1.35);
    const sqY = clamp(player.squashY || 1, 0.72, 1.35);

    // Ground Contact Shadow Disc
    const groundY = this._findGroundYBelow(level, px, py, pz);
    if (groundY > -500) {
      const hAbove = Math.max(0, py - groundY);
      if (hAbove < 14) {
        const sp = this._projectPoint(px, groundY + 0.04, pz);
        if (sp) {
          const shrink = clamp(1 - hAbove / 14, 0.28, 1);
          const rx = clamp(sp.scale * 0.56 * shrink, 4, 48);
          const ry = clamp(rx * 0.42, 2, 22);
          this._drawList.push({
            type: 'shadow',
            sortZ: sp.z - 0.08,
            sx: sp.sx,
            sy: sp.sy,
            rx,
            ry,
            alpha: clamp(0.46 * shrink, 0.1, 0.48)
          });
        }
      }
    }

    // Desync flicker transparency
    const alpha = st === 'desync'
      ? clamp(0.35 + Math.sin(time * 38) * 0.3, 0.15, 0.85)
      : 1;

    // Determine 3D body Euler angles (pitch around local X, roll around local Z, yawExtra around local Y)
    // plus limb kinematics for EVERY state & all 7 parkour moves!
    let pitch = 0;
    let roll = 0;
    let yawExtra = 0;
    let hipY = 0.82;
    let torsoLean = 0.22;
    let armLAng = 0.35;
    let armRAng = -0.35;
    let armLSplay = 0.18;
    let armRSplay = 0.18;
    let legLAng = 0.25;
    let legRAng = -0.25;
    let kneeBend = 0.32;
    let tailLift = 0.25;

    if (st === 'idle') {
      const breath = Math.sin(time * 3.1) * 0.04;
      hipY = 0.78 + breath;
      torsoLean = 0.24;
      armLAng = 0.22 + breath;
      armRAng = -0.18 - breath;
      legLAng = 0.14;
      legRAng = -0.14;
      tailLift = 0.32 + Math.sin(time * 2.2) * 0.15;
    } else if (st === 'run' || st === 'sprint') {
      const bound = Math.sin(runC);
      const stride = st === 'sprint' ? 0.92 : 0.72;
      hipY = 0.74 + Math.abs(bound) * 0.14;
      torsoLean = st === 'sprint' ? 0.56 : 0.42;
      armLAng = bound * stride + 0.28;
      armRAng = -bound * stride + 0.28;
      legLAng = -bound * stride;
      legRAng = bound * stride;
      kneeBend = 0.48;
      tailLift = 0.55 + bound * 0.2;
    } else if (st === 'jump') {
      hipY = 0.88;
      torsoLean = 0.16;
      armLAng = -1.2;
      armRAng = -0.9;
      legLAng = 0.65;
      legRAng = -0.35;
      kneeBend = 0.78;
    } else if (st === 'fall') {
      const sev = clamp(player.fallSeverity || 0, 0, 1);
      hipY = 0.86;
      if (sev < 0.35) {
        // Stage 1: Apex float & spotter glance
        torsoLean = 0.15;
        armLAng = -0.5; armRAng = -0.4;
        armLSplay = 0.55; armRSplay = 0.55;
        legLAng = 0.35; legRAng = -0.25;
      } else if (sev < 0.7) {
        // Stage 2: Spotter spread
        torsoLean = -0.1;
        armLAng = -1.0; armRAng = -1.0;
        armLSplay = 1.05; armRSplay = 1.05;
        legLAng = 0.45; legRAng = -0.45;
        tailLift = 1.1;
      } else {
        // Stage 3: Dramatic windmilling freefall!
        const mill = time * 18;
        torsoLean = -0.25 + Math.sin(mill * 0.5) * 0.2;
        armLAng = Math.sin(mill) * 1.4 - 0.9;
        armRAng = Math.cos(mill) * 1.4 - 0.9;
        armLSplay = 1.15; armRSplay = 1.15;
        legLAng = Math.sin(mill + 1.2) * 0.9;
        legRAng = -Math.sin(mill + 1.2) * 0.9;
        tailLift = 1.4;
      }
    } else if (st === 'frontflip') {
      // 1. Compact tucked forward somersault
      pitch = -mp * Math.PI * 2;
      hipY = 0.9;
      torsoLean = 0.65;
      armLAng = 0.95; armRAng = 0.95;
      legLAng = 1.15; legRAng = 1.15;
      kneeBend = 1.15;
    } else if (st === 'sideflip') {
      // 2. Tight lateral Z-axis barrel roll
      roll = mp * Math.PI * 2;
      hipY = 0.92;
      torsoLean = 0.45;
      armLAng = 0.85; armRAng = 0.85;
      armLSplay = 0.45; armRSplay = 0.45;
      legLAng = 1.05; legRAng = 1.05;
      kneeBend = 1.1;
    } else if (st === 'kong') {
      // 3. Explosive horizontal Superman dive-vault!
      pitch = -1.32 + Math.sin(mp * Math.PI) * -0.18;
      hipY = 0.95;
      torsoLean = 0.08;
      armLAng = mp < 0.38 ? 0.9 : -1.55;
      armRAng = mp < 0.38 ? 0.9 : -1.55;
      armLSplay = 0.32; armRSplay = 0.32;
      legLAng = -0.35; legRAng = -0.25;
      kneeBend = 0.14;
      tailLift = 0.1;
    } else if (st === 'reverse') {
      // 4. 360-degree vertical yaw pirouette!
      yawExtra = mp * Math.PI * 2;
      pitch = Math.sin(mp * Math.PI) * 0.32;
      hipY = 0.98;
      torsoLean = -0.12;
      armLAng = -1.25; armRAng = -0.65;
      armLSplay = 0.85; armRSplay = 0.85;
      legLAng = 0.55; legRAng = -0.45;
      kneeBend = 0.5;
    } else if (st === 'gainer') {
      // 5. Arched backward moon-kick flip while soaring forward!
      pitch = mp * Math.PI * 2;
      hipY = 0.96;
      torsoLean = -0.35;
      armLAng = -1.1; armRAng = -0.8;
      armLSplay = 0.72; armRSplay = 0.72;
      legLAng = 1.25; // dramatic kicked-out lead leg!
      legRAng = -0.55;
      kneeBend = 0.22;
    } else if (st === 'cork') {
      // 6. Extended twisting 3D solar-helix layout!
      yawExtra = mp * Math.PI * 4;
      roll = mp * Math.PI * 2.1;
      pitch = -0.38 + Math.sin(mp * Math.PI) * 0.35;
      hipY = 1.02;
      torsoLean = -0.05;
      armLAng = -1.35; armRAng = 0.55;
      armLSplay = 0.55; armRSplay = 0.35;
      legLAng = 0.32; legRAng = -0.32;
      kneeBend = 0.12;
    } else if (st === 'thief') {
      // 7. Reclined legs-first razor-low hurdle!
      pitch = 0.82 * Math.sin(mp * Math.PI);
      hipY = 0.72;
      torsoLean = -0.58;
      armLAng = 0.95; // trailing vault hand skimming altar
      armRAng = -0.65;
      armLSplay = 0.35; armRSplay = 0.6;
      legLAng = 1.38; // both legs shot straight forward!
      legRAng = 1.18;
      kneeBend = 0.16;
    } else if (st === 'synchronize') {
      hipY = 0.92;
      torsoLean = -0.05;
      armLAng = -0.65; armRAng = -0.65;
      armLSplay = 1.28; armRSplay = 1.28;
      legLAng = 0.12; legRAng = -0.12;
    } else if (st === 'leap_of_faith') {
      pitch = -1.15;
      hipY = 0.95;
      torsoLean = -0.25;
      armLAng = -0.4; armRAng = -0.4;
      armLSplay = 1.35; armRSplay = 1.35;
      legLAng = -0.2; legRAng = -0.2;
      kneeBend = 0.12;
    } else if (st === 'victory_salute') {
      hipY = 0.88 + Math.sin(time * 3.5) * 0.03;
      torsoLean = -0.08;
      armRAng = -2.45; // heroic fist raised high toward the sun!
      armRSplay = 0.25;
      armLAng = 0.32;
      armLSplay = 0.38;
      legLAng = 0.2; legRAng = -0.2;
      tailLift = 0.85;
    }

    // 3D local-to-world transform helper (Roll Z -> Pitch X -> Yaw Y)
    const totalYaw = yaw + yawExtra;
    const cy = Math.cos(totalYaw), sy = Math.sin(totalYaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);

    const pivotX = px;
    const pivotY = py + hipY;
    const pivotZ = pz;

    const toWorld = (lx, ly, lz) => {
      const sx = lx * sqX;
      const syv = (ly - hipY) * sqY;
      const sz = lz;
      // 1. Roll around Z
      const x1 = sx * cr - syv * sr;
      const y1 = sx * sr + syv * cr;
      const z1 = sz;
      // 2. Pitch around X (positive pitch tilts top backward/+Z; negative tilts top forward/-Z)
      const x2 = x1;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      // 3. Yaw around Y (yaw=0 faces -Z; forward = (-sin(yaw), 0, -cos(yaw)))
      const x3 = x2 * cy + z2 * sy;
      const y3 = y2;
      const z3 = -x2 * sy + z2 * cy;
      return [pivotX + x3, pivotY + y3, pivotZ + z3];
    };

    const pushLimb = (aLocal, bLocal, radius, rgb, bias = -0.35) => {
      const wa = toWorld(aLocal[0], aLocal[1], aLocal[2]);
      const wb = toWorld(bLocal[0], bLocal[1], bLocal[2]);
      const seg = this._clipAndProjectSegment(wa, wb);
      if (!seg) return;
      const fog = this._fogFactor(seg.avgZ);
      this._drawList.push({
        type: 'capsule',
        sortZ: seg.avgZ + bias,
        ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
        color: shadeAndFog(rgb, 1.0, pal.fogColor, fog, alpha),
        width: clamp(seg.scale * radius * 2, 2.5, 42)
      });
    };

    const pushJoint = (pLocal, radius, rgb, outline = null, bias = -0.38) => {
      const wp = toWorld(pLocal[0], pLocal[1], pLocal[2]);
      const pr = this._projectPoint(wp[0], wp[1], wp[2]);
      if (!pr) return null;
      const fog = this._fogFactor(pr.z);
      this._drawList.push({
        type: 'sphere',
        sortZ: pr.z + bias,
        sx: pr.sx,
        sy: pr.sy,
        r: clamp(pr.scale * radius, 2, 42),
        color: shadeAndFog(rgb, 1.05, pal.fogColor, fog, alpha),
        hiCol: shadeAndFog(rgb, 1.28, pal.fogColor, fog, alpha * 0.7),
        outline
      });
      return pr;
    };

    // Torso spine coordinates in local baboon space (-Z is forward!)
    const hip = [0, hipY, 0];
    const chest = [0, hipY + Math.cos(torsoLean) * 0.46, -Math.sin(torsoLean) * 0.46];
    const head = [0, chest[1] + 0.30, chest[2] - 0.14];
    const snout = [0, head[1] - 0.05, head[2] - 0.24];

    // Shaggy mane, torso & Sun-Runner harness
    pushLimb(hip, chest, 0.21, BABOON_FUR_RGB, -0.36);
    pushJoint(chest, 0.26, BABOON_MANE_RGB, null, -0.38);
    // Terracotta harness strap + glowing Jade-Gold chest medallion
    pushLimb([-0.18, chest[1] + 0.08, chest[2] - 0.04], [0.16, hip[1] + 0.04, hip[2] - 0.06], 0.055, BABOON_BANDANA_RGB, -0.40);
    pushJoint([0, chest[1] - 0.02, chest[2] - 0.20], 0.085, ev > 0.25 ? BABOON_JADE_RGB : BABOON_GOLD_RGB, null, -0.42);

    // Sculpted Baboon Head + Elongated Snout + Rounded Ears + Charcoal-Terracotta Bandana
    pushJoint(head, 0.21, BABOON_FUR_RGB, null, -0.41);
    pushLimb(head, snout, 0.115, BABOON_SNOUT_RGB, -0.43);
    pushJoint(snout, 0.095, BABOON_SNOUT_RGB, null, -0.44);
    // Rounded primate ears
    pushJoint([-0.21, head[1] + 0.05, head[2] + 0.02], 0.075, BABOON_LIGHT_RGB, null, -0.40);
    pushJoint([0.21, head[1] + 0.05, head[2] + 0.02], 0.075, BABOON_LIGHT_RGB, null, -0.40);
    // Terracotta Sun-Runner bandana brow-strip
    pushLimb([-0.19, head[1] + 0.08, head[2] - 0.12], [0.19, head[1] + 0.08, head[2] - 0.12], 0.058, BABOON_BANDANA_RGB, -0.45);
    pushLimb([-0.18, head[1] + 0.11, head[2] + 0.08], [0.18, head[1] + 0.11, head[2] + 0.08], 0.052, BABOON_BANDANA_DARK_RGB, -0.42);

    // Articulated Arms (Left & Right)
    const buildArm = (side, ang, splay) => {
      const sh = [side * 0.26, chest[1] + 0.04, chest[2]];
      const el = [
        sh[0] + side * (0.14 + splay * 0.24),
        sh[1] - Math.cos(ang) * 0.30,
        sh[2] - Math.sin(ang) * 0.30
      ];
      const ha = [
        el[0] + side * (0.06 + splay * 0.18),
        el[1] - Math.cos(ang - 0.35) * 0.30,
        el[2] - Math.sin(ang - 0.35) * 0.30
      ];
      pushLimb(sh, el, 0.088, BABOON_FUR_RGB, -0.37);
      pushLimb(el, ha, 0.076, BABOON_LIGHT_RGB, -0.38);
      pushJoint(ha, 0.075, BABOON_SNOUT_RGB, null, -0.39);
    };
    buildArm(-1, armLAng, armLSplay);
    buildArm(1, armRAng, armRSplay);

    // Articulated Legs (Left & Right)
    const buildLeg = (side, ang) => {
      const hp = [side * 0.15, hip[1], hip[2]];
      const kn = [
        hp[0] + side * 0.04,
        hp[1] - Math.cos(ang) * 0.34,
        hp[2] - Math.sin(ang) * 0.34
      ];
      const ft = [
        kn[0],
        kn[1] - Math.cos(ang - kneeBend) * 0.36,
        kn[2] - Math.sin(ang - kneeBend) * 0.36
      ];
      pushLimb(hp, kn, 0.105, BABOON_FUR_RGB, -0.35);
      pushLimb(kn, ft, 0.082, BABOON_LIGHT_RGB, -0.36);
      pushJoint(ft, 0.08, BABOON_SNOUT_RGB, null, -0.37);
    };
    buildLeg(-1, legLAng);
    buildLeg(1, legRAng);

    // Iconic Broken-Arch Inverted-J Baboon Tail!
    const t0 = [0, hip[1] + 0.02, hip[2] + 0.14];
    const t1 = [0, hip[1] + 0.32 + tailLift * 0.25, hip[2] + 0.34];
    const t2 = [Math.sin(time * 4.5) * 0.08, hip[1] + 0.18 + tailLift * 0.12, hip[2] + 0.56];
    const t3 = [Math.sin(time * 4.5 + 0.8) * 0.12, hip[1] - 0.12 + tailLift * 0.06, hip[2] + 0.62];
    pushLimb(t0, t1, 0.052, BABOON_MANE_RGB, -0.34);
    pushLimb(t1, t2, 0.046, BABOON_FUR_RGB, -0.34);
    pushLimb(t2, t3, 0.04, BABOON_SNOUT_RGB, -0.34);

    // Sunset-Amber & Terracotta Trailing Traveler Scarf (World-Space Ribbon!)
    if (this._scarfNodes.length >= 2) {
      for (let i = 0; i < this._scarfNodes.length - 1; i++) {
        const a = this._scarfNodes[i];
        const b = this._scarfNodes[i + 1];
        const seg = this._clipAndProjectSegment([a.x, a.y, a.z], [b.x, b.y, b.z]);
        if (seg) {
          const t = i / (this._scarfNodes.length - 1);
          const col = mixRgb(BABOON_BANDANA_RGB, BABOON_SCARF_RGB, t);
          this._drawList.push({
            type: 'capsule',
            sortZ: seg.avgZ - 0.32,
            ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
            color: shadeAndFog(col, 1.08, pal.fogColor, this._fogFactor(seg.avgZ), alpha * (1 - t * 0.2)),
            width: clamp(seg.scale * (0.14 - t * 0.055), 2, 16)
          });
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 5. 3D Projected Trails, Rings, Particles & Ambient Sun-Motes
   * -------------------------------------------------------------------------- */
  _enqueueVFX(pal, time, ev) {
    // Move trails (including twin cyan-gold Cork helix!)
    for (let i = 0; i < this._trails.length; i++) {
      const tr = this._trails[i];
      if (tr.points.length < 2) continue;
      for (let j = 0; j < tr.points.length - 1; j++) {
        const a = tr.points[j];
        const b = tr.points[j + 1];
        const seg = this._clipAndProjectSegment([a.x, a.y, a.z], [b.x, b.y, b.z]);
        if (!seg) continue;
        const frac = j / (tr.points.length - 1);
        const fade = clamp(1 - a.age / tr.maxLife, 0, 1) * (0.25 + frac * 0.75);
        this._drawList.push({
          type: 'trail',
          sortZ: seg.avgZ - 0.5,
          ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
          color: tr.color,
          width: clamp(tr.width * (0.35 + frac * 0.95), 1.2, 11),
          alpha: clamp(fade, 0, 0.92)
        });
      }
    }

    // Expanding 3D horizontal rings (Shrine unlock / Summit Call / Perfect Vault)
    for (let i = 0; i < this._rings.length; i++) {
      const rg = this._rings[i];
      const frac = clamp(rg.life / rg.maxLife, 0, 1);
      const rad = lerp(rg.r0, rg.r1, 1 - Math.pow(1 - frac, 2));
      const alpha = (1 - frac) * 0.88;
      const segs = 16;
      const screenPts = [];
      let sumZ = 0;
      for (let k = 0; k <= segs; k++) {
        const ang = (k / segs) * Math.PI * 2;
        const pr = this._projectPoint(rg.x + Math.cos(ang) * rad, rg.y, rg.z + Math.sin(ang) * rad);
        if (pr) {
          screenPts.push([pr.sx, pr.sy]);
          sumZ += pr.z;
        }
      }
      if (screenPts.length >= 4) {
        this._drawList.push({
          type: 'ring',
          sortZ: sumZ / screenPts.length - 0.45,
          pts: screenPts,
          color: rgbStr(rg.color, alpha),
          width: clamp(4.5 * (1 - frac) + 1, 1, 5.5)
        });
      }
    }

    // 3D Particles (sparks, dust, hibiscus petals, falling wind streaks, macaws)
    for (let i = 0; i < this._particles.length; i++) {
      const pt = this._particles[i];
      const frac = clamp(pt.life / pt.maxLife, 0, 1);
      const alpha = 1 - frac;

      if (pt.kind === 'wind') {
        const seg = this._clipAndProjectSegment([pt.x, pt.y, pt.z], [pt.x, pt.y + pt.size, pt.z]);
        if (seg) {
          this._drawList.push({
            type: 'line',
            sortZ: seg.avgZ - 0.55,
            ax: seg.ax, ay: seg.ay, bx: seg.bx, by: seg.by,
            color: rgbStr(pt.color, alpha * 0.72),
            width: 1.8
          });
        }
        continue;
      }

      const pr = this._projectPoint(pt.x, pt.y, pt.z);
      if (!pr) continue;

      if (pt.kind === 'macaw') {
        const span = clamp(pr.scale * pt.size, 4, 24);
        const flap = Math.sin(pt.phase) * span * 0.5;
        this._drawList.push({
          type: 'macaw',
          sortZ: pr.z - 0.5,
          sx: pr.sx,
          sy: pr.sy,
          span,
          flap,
          color: rgbStr(pt.color, alpha)
        });
      } else {
        const r = clamp(pr.scale * pt.size * (pt.kind === 'dust' ? 1 + frac : 1 - frac * 0.4), 1.5, 22);
        this._drawList.push({
          type: 'orb',
          sortZ: pr.z - 0.48,
          sx: pr.sx,
          sy: pr.sy,
          r,
          color: rgbStr(pt.color, alpha * (pt.kind === 'dust' ? 0.48 : 0.92)),
          glowCol: pt.kind === 'spark' ? rgbStr(pt.color, alpha * 0.3) : null
        });
      }
    }

    // Ambient sunlit jungle motes / Canopy Sight fireflies
    const moteCol = ev > 0.25 ? pal.animusCyan : pal.sunColor;
    for (let i = 0; i < this._ambientMotes.length; i++) {
      const m = this._ambientMotes[i];
      const wx = this._camPos.x + m.rx + Math.sin(time * 0.7 + m.phase) * 1.4;
      const wy = this._camPos.y - 2.0 + m.ry + Math.cos(time * 0.9 + m.phase) * 0.8;
      const wz = this._camPos.z - 16 + m.rz;
      const pr = this._projectPoint(wx, wy, wz);
      if (!pr || pr.z > 48) continue;
      const pulse = 0.25 + Math.sin(time * 2.5 + m.phase) * 0.25;
      this._drawList.push({
        type: 'mote',
        sortZ: pr.z,
        sx: pr.sx,
        sy: pr.sy,
        r: Math.max(0.8, m.size * clamp(14 / pr.z, 0.5, 1.8)),
        color: rgbStr(moteCol, clamp(pulse, 0.08, 0.65))
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 6. Flush Depth-Sorted Render Queue
   * -------------------------------------------------------------------------- */
  _flushDrawList(ctx) {
    const list = this._drawList;
    list.sort((a, b) => b.sortZ - a.sortZ);
    this._lastFrameStats.polyCount = list.length;

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      switch (item.type) {
        case 'poly': {
          const pts = item.pts;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < pts.length; k++) {
            ctx.lineTo(pts[k][0], pts[k][1]);
          }
          ctx.closePath();
          ctx.fillStyle = item.fill;
          ctx.fill();
          if (item.stroke) {
            ctx.strokeStyle = item.stroke;
            ctx.lineWidth = item.strokeW || 1;
            ctx.stroke();
          }
          break;
        }
        case 'line': {
          ctx.beginPath();
          ctx.moveTo(item.ax, item.ay);
          ctx.lineTo(item.bx, item.by);
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(0.5, item.width);
          ctx.lineCap = 'round';
          ctx.stroke();
          break;
        }
        case 'capsule': {
          ctx.beginPath();
          ctx.moveTo(item.ax, item.ay);
          ctx.lineTo(item.bx, item.by);
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(1, item.width);
          ctx.lineCap = 'round';
          ctx.stroke();
          break;
        }
        case 'sphere': {
          const r = Math.max(0.5, item.r);
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, r, 0, Math.PI * 2);
          ctx.fill();
          if (r > 3.5 && item.hiCol) {
            ctx.fillStyle = item.hiCol;
            ctx.beginPath();
            ctx.arc(item.sx - r * 0.24, item.sy - r * 0.24, Math.max(0.5, r * 0.42), 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case 'shadow': {
          ctx.save();
          ctx.fillStyle = `rgba(8, 12, 10, ${item.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(item.sx, item.sy, Math.max(0.5, item.rx), Math.max(0.5, item.ry), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          break;
        }
        case 'treeCrown': {
          const r = Math.max(2, item.r);
          ctx.fillStyle = item.darkCol;
          ctx.beginPath();
          ctx.arc(item.sx + r * 0.22, item.sy + r * 0.16, Math.max(0.5, r * 0.86), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.midCol;
          ctx.beginPath();
          ctx.arc(item.sx - r * 0.18, item.sy + r * 0.05, Math.max(0.5, r * 0.82), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.topCol;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy - r * 0.22, Math.max(0.5, r * 0.72), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'flame': {
          const r = Math.max(1.5, item.r);
          ctx.fillStyle = item.glowCol;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, Math.max(0.5, r * 2.1), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.outerCol;
          ctx.beginPath();
          ctx.moveTo(item.sx - r * 0.8, item.sy + r * 0.35);
          ctx.quadraticCurveTo(item.sx - r * 0.9, item.sy - r * 0.5, item.sx, item.sy - r * 1.65);
          ctx.quadraticCurveTo(item.sx + r * 0.9, item.sy - r * 0.5, item.sx + r * 0.8, item.sy + r * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = item.coreCol;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy - r * 0.1, Math.max(0.5, r * 0.48), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'crystal': {
          const r = Math.max(2, item.r);
          ctx.fillStyle = item.glowCol;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, Math.max(0.5, r * 1.9), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.moveTo(item.sx, item.sy - r * 1.45);
          ctx.lineTo(item.sx + r * 0.72, item.sy);
          ctx.lineTo(item.sx, item.sy + r * 1.35);
          ctx.lineTo(item.sx - r * 0.72, item.sy);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          break;
        }
        case 'relic': {
          const rx = Math.max(1, item.rx);
          const ry = Math.max(1.5, item.ry);
          ctx.fillStyle = item.glowCol;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, Math.max(0.5, ry * 1.65), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.coreCol;
          ctx.beginPath();
          ctx.moveTo(item.sx, item.sy - ry);
          ctx.lineTo(item.sx + rx, item.sy);
          ctx.lineTo(item.sx, item.sy + ry);
          ctx.lineTo(item.sx - rx, item.sy);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'orb': {
          const r = Math.max(0.8, item.r);
          if (item.glowCol) {
            ctx.fillStyle = item.glowCol;
            ctx.beginPath();
            ctx.arc(item.sx, item.sy, Math.max(0.5, r * 1.9), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, r, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'mote': {
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, Math.max(0.5, item.r), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'trail': {
          ctx.save();
          ctx.globalAlpha = item.alpha;
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(0.8, item.width);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(item.ax, item.ay);
          ctx.lineTo(item.bx, item.by);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case 'ring': {
          const pts = item.pts;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.closePath();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(1, item.width);
          ctx.stroke();
          break;
        }
        case 'chevron': {
          const r = Math.max(3, item.r);
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(item.sx - r, item.sy - r * 0.45);
          ctx.lineTo(item.sx, item.sy + r * 0.55);
          ctx.lineTo(item.sx + r, item.sy - r * 0.45);
          ctx.stroke();
          break;
        }
        case 'macaw': {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(1.6, item.span * 0.16);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(item.sx - item.span, item.sy - item.flap);
          ctx.lineTo(item.sx, item.sy);
          ctx.lineTo(item.sx + item.span, item.sy - item.flap);
          ctx.stroke();
          break;
        }
        default:
          break;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * Main Frame Render Entry Point
   * -------------------------------------------------------------------------- */
  render(state, camState, time = 0) {
    const ctx = this.ctx;
    if (!ctx || !state) return;

    this._lastFrameStats.polyCount = 0;
    this._lastFrameStats.nanCount = 0;
    this._lastFrameStats.projectedPoints = 0;
    this._drawList.length = 0;

    const level = state.level || this._level;
    if (level && level.id !== this._levelId) {
      this.setLevel(level);
    }

    const ev = clamp(
      typeof state.eagleVision === 'number'
        ? state.eagleVision
        : (state.player && typeof state.player.eagleVision === 'number' ? state.player.eagleVision : 0),
      0,
      1
    );
    const theme = (level && level.theme) || 'dawn';
    const pal = this._computeActivePalette(theme, ev);
    this._activePal = pal;

    const camPos = (camState && camState.pos) || (state.camera && state.camera.pos) || { x: 0, y: 3, z: 6 };
    const camLookAt = (camState && camState.lookAt) || (state.camera && state.camera.lookAt) || { x: 0, y: 1.5, z: -4 };
    const camFov = (camState && camState.fov) || (state.camera && state.camera.fov) || 60;
    this._setupCamera(camPos, camLookAt, camFov);

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Sky, Sun, Volumetric God Rays, Misty Mountain Ridges & Soaring Hawk
    this._drawSkyAndAtmosphere(ctx, pal, time, ev, level);

    // 2. Build 3D Painter's-Algorithm Queue
    this._enqueueVista(pal, time);
    if (level) {
      this._enqueueLevelGeometry(level, state, pal, time, ev);
    }
    this._enqueueBaboon(state.player, level, pal, time, ev);
    this._enqueueVFX(pal, time, ev);

    // 3. Depth-sort & paint crisp 3D frame
    this._flushDrawList(ctx);

    // 4. Subtle Canopy Sight emerald vignette when active
    if (ev > 0.04) {
      const vGrad = ctx.createRadialGradient(
        this._cx, this._cy, Math.min(this.width, this.height) * 0.28,
        this._cx, this._cy, Math.max(this.width, this.height) * 0.72
      );
      vGrad.addColorStop(0, 'rgba(46, 230, 166, 0)');
      vGrad.addColorStop(1, `rgba(4, 38, 32, ${(ev * 0.36).toFixed(3)})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  getLastFrameStats() {
    return {
      polyCount: this._lastFrameStats.polyCount,
      nanCount: this._lastFrameStats.nanCount,
      projectedPoints: this._lastFrameStats.projectedPoints
    };
  }
}
