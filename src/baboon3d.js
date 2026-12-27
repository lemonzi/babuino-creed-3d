/**
 * Creed of the Canopy 3D: Babuino — Sculptural Stylized-PBR 3D Baboon Assassin & Procedural Animator
 *
 * Exports:
 *   - BaboonRig3D: Articulated True Papio / Hamadryas-Olive 3D Baboon Assassin (feet at local y=0, facing -Z),
 *     featuring authentic forward-hunched primate spine, quadrupedal knuckle-bounding sprint gait,
 *     long muscular furry forearms with 5-fingered grasping dark monkey hands, shorter deeply crouched
 *     hind legs with wide grasping feet & opposable hallux, bold projecting dog-like dark baboon snout,
 *     heavy overhanging brow ridge, close-set amber/cyan eyes, rounded furry baboon ears peeking past
 *     the pointed Eagle-Beak ivory hood, massive 3-tier shaggy Hamadryas shoulder cape-mane,
 *     cropped Ezio-style Assassin mantle & twin crimson silk sashes (leaving furry back, stylized rump cue,
 *     and iconic 7-segment broken-arch inverted-J baboon tail 100% visible from 3D Chase rear camera!),
 *     Eagle Vision hero pop, multi-stage 3D freefall choreography, Animus desync shimmer, heroic victory salute,
 *     and unmistakable 3D biomechanical choreography for all 7 parkour moves & core locomotion states.
 */

import * as THREE from 'three';

const PI = Math.PI;
const TAU = Math.PI * 2;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smooth(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function smoother(t) {
  const c = clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function damp(curr, target, lambda, dt) {
  return lerp(curr, target, 1 - Math.exp(-lambda * dt));
}

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function wrapPi(a) {
  let r = (a + PI) % TAU;
  if (r < 0) r += TAU;
  return r - PI;
}

// ---------------------------------------------------------------------------
// Procedural Canvas Textures (Cached, 100% Offline, Safe in Headless Node)
// ---------------------------------------------------------------------------

let _cachedTextures = null;

function createProceduralTextures() {
  if (_cachedTextures) return _cachedTextures;
  if (typeof document === 'undefined' || !document.createElement) {
    _cachedTextures = {
      furMap: null,
      furBump: null,
      ivoryMap: null,
      ivoryBump: null,
      capeMap: null,
      crimsonMap: null,
      leatherMap: null,
      leatherBump: null
    };
    return _cachedTextures;
  }

  function makeCanvas(w, h, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // Deterministic pseudo-random for crisp repeatable procedural grain
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  // 1. Shaggy Olive-Ochre & Charcoal Hamadryas Baboon Fur Diffuse & Bump
  const furMap = makeCanvas(256, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#856c45');
    grad.addColorStop(0.5, '#634c30');
    grad.addColorStop(1, '#443220');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 2100; i++) {
      const x = hash(i * 1.13) * w;
      const y = hash(i * 2.37) * h;
      const len = 10 + hash(i * 3.71) * 22;
      const ang = (hash(i * 4.91) - 0.5) * 0.34;
      const tone = hash(i * 5.23);
      if (tone > 0.76) ctx.strokeStyle = 'rgba(202, 174, 118, 0.52)';
      else if (tone > 0.42) ctx.strokeStyle = 'rgba(122, 95, 58, 0.52)';
      else ctx.strokeStyle = 'rgba(38, 26, 16, 0.58)';
      ctx.lineWidth = 1.3 + hash(i * 6.17) * 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
      ctx.stroke();
    }
  }, 2, 2, true);

  const furBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const x = hash(i * 1.73) * w;
      const y = hash(i * 2.89) * h;
      const len = 9 + hash(i * 3.41) * 19;
      const v = Math.floor(68 + hash(i * 5.19) * 170);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash(i * 6.31) - 0.5) * 3.5, y + len);
      ctx.stroke();
    }
  }, 2, 2, false);

  // 2. Woven Obsidian-Charcoal & Terracotta Jungle Runner Cloth (replaces AC white linen)
  const ivoryMap = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#382d26';
    ctx.fillRect(0, 0, w, h);
    // Warm organic diagonal textile weave
    ctx.strokeStyle = 'rgba(220, 145, 92, 0.20)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(30, 22, 18, 0.34)';
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Subtle woven jade-gold diamond runner band
    ctx.strokeStyle = 'rgba(46, 230, 166, 0.36)';
    ctx.lineWidth = 2;
    for (let x = 16; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, h * 0.5 - 10);
      ctx.lineTo(x + 10, h * 0.5);
      ctx.lineTo(x, h * 0.5 + 10);
      ctx.lineTo(x - 10, h * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
  }, 2, 2, true);

  const ivoryBump = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9e9e9e';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  }, 3, 3, false);

  // 3. Sunset-Amber & Jade-Trimmed Woven Traveler Scarf/Mantle Texture
  const capeMap = makeCanvas(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f08640');
    g.addColorStop(0.55, '#d95732');
    g.addColorStop(1, '#992e1f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Hand-loomed horizontal slub weave
    ctx.strokeStyle = 'rgba(255, 224, 160, 0.16)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < h; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Luminous Turquoise-Jade woven border bands
    ctx.fillStyle = '#22c997';
    ctx.fillRect(10, 0, 12, h);
    ctx.fillRect(w - 22, 0, 12, h);
    ctx.fillRect(0, h - 32, w, 11);

    // Burnished Sun-Gold edge trim
    ctx.fillStyle = '#f0b84b';
    ctx.fillRect(0, 0, 9, h);
    ctx.fillRect(w - 9, 0, 9, h);
    ctx.fillRect(0, h - 18, w, 18);

    // Woven Golden Sun-Spiral emblem near mantle tip
    ctx.strokeStyle = '#ffdf80';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 78, 30, 0, PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 78, 15, PI * 0.4, PI * 2.0);
    ctx.stroke();
  }, 1, 1, true);
  capeMap.wrapS = THREE.ClampToEdgeWrapping;
  capeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 4. Terracotta-Gold & Jade Woven Ribbon Sashes
  const crimsonMap = makeCanvas(128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f0743e');
    g.addColorStop(0.55, '#cf492b');
    g.addColorStop(1, '#8c2818');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 212, 130, 0.22)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 48, h);
      ctx.stroke();
    }
    // Luminous jade & burnished gold tassel stripes
    ctx.fillStyle = '#2ee6a6';
    ctx.fillRect(0, h - 38, w, 11);
    ctx.fillStyle = '#f0b84b';
    ctx.fillRect(0, h - 22, w, 11);
    ctx.fillRect(0, 0, 6, h);
    ctx.fillRect(w - 6, 0, 6, h);
  }, 1, 1, true);
  crimsonMap.wrapS = THREE.ClampToEdgeWrapping;
  crimsonMap.wrapT = THREE.ClampToEdgeWrapping;

  // 5. Tooled Dark Espresso Leather
  const leatherMap = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3b2419';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = hash(i * 3.1) * w;
      const y = hash(i * 4.7) * h;
      const r = 1 + hash(i * 6.9) * 3.5;
      ctx.fillStyle = hash(i * 8.1) > 0.5 ? 'rgba(92, 58, 40, 0.28)' : 'rgba(26, 15, 10, 0.34)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(218, 168, 76, 0.48)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  }, 1, 1, true);

  const leatherBump = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      const x = hash(i * 2.1) * w;
      const y = hash(i * 5.3) * h;
      const v = Math.floor(95 + hash(i * 7.7) * 65);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 3, 3);
    }
  }, 1, 1, false);

  _cachedTextures = {
    furMap,
    furBump,
    ivoryMap,
    ivoryBump,
    capeMap,
    crimsonMap,
    leatherMap,
    leatherBump
  };
  return _cachedTextures;
}

/**
 * Helper to create a sculpted tapered limb segment (rounded capsule-like silhouette).
 */
function makeTaperedLimbMesh(rTop, rBot, len, mat, radialSegs = 10) {
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, radialSegs, 1), mat);
  cyl.position.y = -len * 0.5;
  cyl.castShadow = true;
  cyl.receiveShadow = true;
  g.add(cyl);

  const topCap = new THREE.Mesh(new THREE.SphereGeometry(rTop * 0.99, radialSegs, 8), mat);
  topCap.castShadow = true;
  g.add(topCap);

  const botCap = new THREE.Mesh(new THREE.SphereGeometry(rBot * 0.99, radialSegs, 8), mat);
  botCap.position.y = -len;
  botCap.castShadow = true;
  g.add(botCap);

  return g;
}

// ---------------------------------------------------------------------------
// World-Space Verlet 3D Cloth Chain & Dynamic Ribbon Mesh
// ---------------------------------------------------------------------------

function createClothChain(nodeCount, segLen) {
  const nodes = [];
  for (let i = 0; i < nodeCount; i++) {
    nodes.push({
      pos: new THREE.Vector3(0, 1.3 - i * 0.05, i * segLen),
      prev: new THREE.Vector3(0, 1.3 - i * 0.05, i * segLen)
    });
  }
  return { nodes, segLen };
}

/**
 * Creates a reusable 3-column (curved profile) or 2-column (flat silk) BufferGeometry ribbon.
 */
function createRibbonGeometry(rowCount, cols = 2) {
  const vertCount = rowCount * cols;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let r = 0; r < rowCount; r++) {
    const v = r / Math.max(1, rowCount - 1);
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      uvs[idx * 2] = c / Math.max(1, cols - 1);
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let r = 0; r < rowCount - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b);
      indices.push(b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

// ---------------------------------------------------------------------------
// BaboonRig3D — Main Exported Class
// ---------------------------------------------------------------------------

export class BaboonRig3D {
  constructor(options = {}) {
    this.isMobile = !!(options && options.isMobile);
    this.group = new THREE.Group();
    this.group.name = 'BaboonSunRunner3D';

    // World-space cloth container (added directly to scene so scarf & ribbons flow in world space!)
    this.worldClothGroup = new THREE.Group();
    this.worldClothGroup.name = 'BaboonWorldCloth3D';

    this._tex = createProceduralTextures();
    this._time = 0;
    this._initialized = false;
    this._prevState = 'idle';
    this._leapTimer = 0;
    this._fallTimer = 0;
    this._peakFallSev = 0;
    this._landImpactTimer = 0;
    this._landImpactStrength = 0;
    this._saluteTimer = 0;
    this._desyncActive = false;

    // Reusable scratch vectors (zero per-frame GC churn)
    this._vA = new THREE.Vector3();
    this._vB = new THREE.Vector3();
    this._vC = new THREE.Vector3();
    this._vRight = new THREE.Vector3();
    this._vFwd = new THREE.Vector3();
    this._vUp = new THREE.Vector3(0, 1, 0);
    this._vTangent = new THREE.Vector3();
    this._vSide = new THREE.Vector3();
    this._vNorm = new THREE.Vector3();
    this._wCapeL = new THREE.Vector3();
    this._wCapeC = new THREE.Vector3();
    this._wCapeR = new THREE.Vector3();
    this._wSashL = new THREE.Vector3();
    this._wSashR = new THREE.Vector3();
    this._wChest = new THREE.Vector3();
    this._wHandL = new THREE.Vector3();
    this._wHandR = new THREE.Vector3();
    this._wFootL = new THREE.Vector3();
    this._wFootR = new THREE.Vector3();
    this._lastAnchor = new THREE.Vector3();

    // Base & Canopy Sight reference colors (Original Sun-Jungle Mythology)
    this._col = {
      eyeAmber: new THREE.Color('#ffb82e'),
      eyeAmberEm: new THREE.Color('#ff9b12'),
      eyeCyan: new THREE.Color('#2ee6a6'),        // Luminous Canopy Sight Jade
      desyncCrimson: new THREE.Color('#ff5247'),  // Sunset-Coral Spirit Rewind
      ivoryBase: new THREE.Color('#47382e'),      // Woven Charcoal-Terracotta Cloth
      ivoryEV: new THREE.Color('#24594c'),
      ivoryEmOff: new THREE.Color('#000000'),
      ivoryEmEV: new THREE.Color('#18b885'),
      crimsonBase: new THREE.Color('#e05d3a'),    // Sunset Terracotta-Amber
      crimsonEV: new THREE.Color('#ff7a48'),
      crimsonEmOff: new THREE.Color('#240a04'),
      crimsonEmEV: new THREE.Color('#7a2810'),
      goldBase: new THREE.Color('#f0b84b'),       // Burnished Sun-Gold
      goldEV: new THREE.Color('#ffea8a'),
      goldEmOff: new THREE.Color('#2a1a04'),
      goldEmGlint: new THREE.Color('#ffd860'),
      goldEmEV: new THREE.Color('#2ee6a6'),
      furBase: new THREE.Color('#765c3a'),
      furEV: new THREE.Color('#2c5c52'),
      furEmOff: new THREE.Color('#000000'),
      furEmEV: new THREE.Color('#0e4038')
    };

    this._buildMaterials();
    this._buildRig();
    this._buildWorldCloth();

    if (this.isMobile) {
      const stripShadows = (root) => {
        root.traverse((obj) => {
          if (obj && obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = false;
          }
        });
      };
      stripShadows(this.group);
      stripShadows(this.worldClothGroup);
    }

    this._initPoseState();

    this.reset(0, 0, 0);
  }

  _makeMat(opts) {
    if (this.isMobile) {
      const lambertOpts = {};
      if (opts.color !== undefined) lambertOpts.color = opts.color;
      if (opts.map !== undefined) lambertOpts.map = opts.map;
      if (opts.emissive !== undefined) lambertOpts.emissive = opts.emissive;
      if (opts.emissiveIntensity !== undefined) lambertOpts.emissiveIntensity = opts.emissiveIntensity;
      if (opts.side !== undefined) lambertOpts.side = opts.side;
      return new THREE.MeshLambertMaterial(lambertOpts);
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  _buildMaterials() {
    const t = this._tex;

    this.matFur = this._makeMat({
      color: 0x765c3a,
      map: t.furMap,
      bumpMap: t.furBump,
      bumpScale: 0.024,
      roughness: 0.85,
      metalness: 0.03
    });

    this.matMane = this._makeMat({
      color: 0x523e26,
      map: t.furMap,
      bumpMap: t.furBump,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.02
    });

    this.matManeLight = this._makeMat({
      color: 0xa79066,
      map: t.furMap,
      bumpMap: t.furBump,
      bumpScale: 0.028,
      roughness: 0.86,
      metalness: 0.03
    });

    this.matFurDark = this._makeMat({
      color: 0x332418,
      map: t.furMap,
      roughness: 0.88,
      metalness: 0.03
    });

    // Authentic dark charcoal-umber baboon dog-snout skin
    this.matMuzzle = this._makeMat({
      color: 0x45332b,
      roughness: 0.62,
      metalness: 0.05
    });

    this.matMuzzleRidge = this._makeMat({
      color: 0x674e41,
      roughness: 0.58,
      metalness: 0.04
    });

    this.matNose = this._makeMat({
      color: 0x1b1310,
      roughness: 0.36,
      metalness: 0.12
    });

    // Dark grasping primate hand & foot skin
    this.matSkin = this._makeMat({
      color: 0x3e2d25,
      roughness: 0.68,
      metalness: 0.04
    });

    this.matEarInner = this._makeMat({
      color: 0x654437,
      roughness: 0.74,
      metalness: 0.03
    });

    // Subtle stylized warm russet-umber baboon rump / callosity cue under tail base
    this.matRump = this._makeMat({
      color: 0x8a5242,
      roughness: 0.74,
      metalness: 0.03
    });

    this.matEyeSocket = this._makeMat({
      color: 0x130c09,
      roughness: 0.9,
      metalness: 0.0
    });

    this.matEyeGlow = this._makeMat({
      color: 0xffc640,
      emissive: 0xffa018,
      emissiveIntensity: 1.55,
      roughness: 0.12,
      metalness: 0.1
    });

    // Woven Obsidian-Charcoal & Terracotta Jungle Runner Cloth
    this.matIvory = this._makeMat({
      color: 0x47382e,
      map: t.ivoryMap,
      bumpMap: t.ivoryBump,
      bumpScale: 0.012,
      roughness: 0.72,
      metalness: 0.04
    });

    // Deep Jungle Teal-Jade Inner Accent Lining
    this.matHoodInner = this._makeMat({
      color: 0x176357,
      emissive: 0x062620,
      emissiveIntensity: 0.32,
      roughness: 0.74,
      metalness: 0.05
    });

    // Rich Sunset Terracotta-Amber Woven Trim
    this.matCrimson = this._makeMat({
      color: 0xe05d3a,
      map: t.crimsonMap,
      roughness: 0.58,
      metalness: 0.06
    });

    // Distressed Espresso Leather (harness, belt, bracers, greaves)
    this.matLeather = this._makeMat({
      color: 0x452b1e,
      map: t.leatherMap,
      bumpMap: t.leatherBump,
      bumpScale: 0.014,
      roughness: 0.62,
      metalness: 0.14
    });

    // Gleaming Burnished Sun-Gold Trim & Sun-Spiral Medallion
    this.matGold = this._makeMat({
      color: 0xf0b84b,
      emissive: 0x2a1a04,
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.86
    });

    // Individual Left/Right Bracer Gold Plate Materials (for crisp vault hand-plant glint!)
    this.matBracerGoldL = this.matGold.clone();
    this.matBracerGoldR = this.matGold.clone();

    // Luminous Turquoise-Jade Beads & Sun-Medallion Cabochon (#2ee6a6)
    this.matAnimusCyan = this._makeMat({
      color: 0x2ee6a6,
      emissive: 0x1ec98e,
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.16
    });

    // Dynamic World-Space Cloth Materials (Sunset-Amber & Jade Traveler Scarf + Terracotta-Gold Ribbons)
    this.matCapeOuter = this._makeMat({
      color: 0xffffff,
      map: t.capeMap,
      bumpMap: t.ivoryBump,
      bumpScale: 0.010,
      roughness: 0.64,
      metalness: 0.05,
      side: THREE.FrontSide
    });

    this.matCapeInner = this._makeMat({
      color: 0x1c7563,
      map: t.ivoryMap,
      roughness: 0.70,
      metalness: 0.05,
      side: THREE.BackSide
    });

    this.matSashRibbon = this._makeMat({
      color: 0xffffff,
      map: t.crimsonMap,
      roughness: 0.54,
      metalness: 0.07,
      side: THREE.DoubleSide
    });

    // Subtle Additive Solar-Jade Corkscrew & Canopy Sight Spirit Aura Materials
    this.matAuraCyan = new THREE.MeshBasicMaterial({
      color: 0x2ee6a6,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.matAuraGold = new THREE.MeshBasicMaterial({
      color: 0xffe07a,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // Track opaque body/outfit/cloth materials for brief translucent Animus Desync shimmer
    this._dissolveMats = [
      this.matFur,
      this.matMane,
      this.matManeLight,
      this.matFurDark,
      this.matMuzzle,
      this.matMuzzleRidge,
      this.matNose,
      this.matSkin,
      this.matEarInner,
      this.matRump,
      this.matIvory,
      this.matHoodInner,
      this.matCrimson,
      this.matLeather,
      this.matGold,
      this.matBracerGoldL,
      this.matBracerGoldR,
      this.matCapeOuter,
      this.matCapeInner,
      this.matSashRibbon
    ];
  }

  _buildRig() {
    // Center-of-mass pivot (lower athletic primate crouch height; feet stay anchored cleanly at y=0)
    this.bodyRoot = new THREE.Group();
    this.bodyRoot.position.set(0, 0.78, 0);
    this.bodyRoot.rotation.order = 'YXZ';
    this.group.add(this.bodyRoot);

    // =========================================================================
    // 1. PELVIS, BABOON RUMP CUE, WAIST SASH, CROPPED COATTAILS & BROKEN-ARCH TAIL
    // =========================================================================
    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.set(0, -0.05, 0);
    this.bodyRoot.add(this.pelvisGroup);

    // Sculpted Muscular Furry Baboon Pelvis & Hindquarters (narrower tapered primate waist!)
    const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), this.matFur);
    pelvisMesh.scale.set(1.06, 0.88, 1.08);
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    this.pelvisGroup.add(pelvisMesh);

    // Subtle Stylized Natural Baboon Ischial Callosity / Furred Rump Cue under Tail Base!
    for (const side of [-1, 1]) {
      const callosity = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), this.matRump);
      callosity.position.set(side * 0.056, -0.042, 0.142);
      callosity.scale.set(0.95, 1.15, 0.58);
      callosity.castShadow = true;
      this.pelvisGroup.add(callosity);

      // Framing warm olive-umber rump fur tufts flanking the tail base
      const rumpTuft = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.125, 6), this.matMane);
      rumpTuft.position.set(side * 0.122, -0.015, 0.128);
      rumpTuft.rotation.x = PI * 0.65;
      rumpTuft.rotation.z = -side * 0.45;
      rumpTuft.castShadow = true;
      this.pelvisGroup.add(rumpTuft);
    }

    // Sculpted Crimson Silk Waist Sash Wrap (high-contrast Assassin belt framing the narrow primate waist)
    const sashWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.158, 0.172, 0.12, 16),
      this.matCrimson
    );
    sashWrap.position.y = 0.092;
    sashWrap.scale.set(1.05, 1.0, 0.94);
    sashWrap.castShadow = true;
    this.pelvisGroup.add(sashWrap);

    // Angled Leather Assassin Utility Belt over Sash
    const beltMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.168, 0.022, 8, 20),
      this.matLeather
    );
    beltMesh.rotation.x = PI * 0.5;
    beltMesh.rotation.y = 0.09;
    beltMesh.position.y = 0.118;
    beltMesh.scale.set(1.04, 0.94, 1.0);
    beltMesh.castShadow = true;
    this.pelvisGroup.add(beltMesh);

    // Gleaming Burnished-Gold Sun-Disc Waist Clasp with Turquoise-Jade Center (Front Center)
    const waistClasp = new THREE.Group();
    waistClasp.position.set(0, 0.118, -0.165);
    const claspPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 14), this.matGold);
    claspPlate.rotation.x = PI * 0.5;
    waistClasp.add(claspPlate);
    const claspInlay = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), this.matAnimusCyan);
    claspInlay.position.z = -0.010;
    claspInlay.scale.set(1.0, 1.0, 0.45);
    waistClasp.add(claspInlay);
    this.pelvisGroup.add(waistClasp);

    // 4 Agile Cropped Split-Coattail Panels (wide-open rear V-channel so rump & baboon tail ALWAYS read cleanly!)
    this.coattails = this._buildSplitCoattails();
    this.pelvisGroup.add(this.coattails.group);

    // Twin World-Space Crimson Sash Anchor Markers on Back-Left & Back-Right Waist
    this.anchorSashL = new THREE.Object3D();
    this.anchorSashL.position.set(-0.14, 0.078, 0.155);
    this.pelvisGroup.add(this.anchorSashL);

    this.anchorSashR = new THREE.Object3D();
    this.anchorSashR.position.set(0.135, 0.068, 0.162);
    this.pelvisGroup.add(this.anchorSashR);

    // 7-Segment Articulated Thick Furry Broken-Arch Baboon Tail (`tailSegs[0..6]`)
    this.tailRoot = new THREE.Group();
    this.tailRoot.position.set(0, 0.038, 0.182);
    this.pelvisGroup.add(this.tailRoot);
    this.tailSegs = this._buildBaboonTail(this.tailRoot);

    // =========================================================================
    // 2. SHORTER, DEEPLY CROUCHED PRIMATE HIND LEGS (wide grasping feet + opposable hallux!)
    // =========================================================================
    this.legL = this._buildLeg(-1);
    this.legL.hip.position.set(-0.135, -0.025, 0);
    this.pelvisGroup.add(this.legL.hip);

    this.legR = this._buildLeg(1);
    this.legR.hip.position.set(0.135, -0.025, 0);
    this.pelvisGroup.add(this.legR.hip);

    // =========================================================================
    // 3. FORWARD-HUNCHED PRIMATE SPINE, EXPOSED FURRY BACK, CROPPED ASSASSIN VEST & HUGE MANE
    // =========================================================================
    this.spineGroup = new THREE.Group();
    this.spineGroup.position.set(0, 0.09, 0);
    this.pelvisGroup.add(this.spineGroup);

    // Chest anchor for VFX3D trails
    this.anchorChest = new THREE.Object3D();
    this.anchorChest.position.set(0, 0.28, 0);
    this.spineGroup.add(this.anchorChest);

    // Tapered Muscular Furry Primate Lower Torso / Narrow Waist (visibly furry from rear & side!)
    const torsoLower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.182, 0.145, 0.25, 14),
      this.matFur
    );
    torsoLower.position.set(0, 0.12, 0.01);
    torsoLower.scale.set(1.06, 1.0, 0.90);
    torsoLower.castShadow = true;
    torsoLower.receiveShadow = true;
    this.spineGroup.add(torsoLower);

    // Broad Powerful Hunched Primate Upper Ribcage & Back (wide shoulders, strong forward primate posture!)
    const torsoUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.268, 0.182, 0.29, 16),
      this.matFur
    );
    torsoUpper.position.set(0, 0.355, -0.012);
    torsoUpper.scale.set(1.12, 1.0, 0.92);
    torsoUpper.castShadow = true;
    torsoUpper.receiveShadow = true;
    this.spineGroup.add(torsoUpper);

    // Sculpted Muscular Hunched Primate Upper-Back Trapezius Hump (gives unmistakable crouched baboon silhouette!)
    const backHump = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 12), this.matMane);
    backHump.position.set(0, 0.425, 0.085);
    backHump.scale.set(1.22, 0.88, 0.92);
    backHump.castShadow = true;
    this.spineGroup.add(backHump);

    // Agile Cropped Assassin Ivory Front Vest / Tabard (leaves hunched furry back & mane prominently visible!)
    const frontTabard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.232, 0.165, 0.44, 14, 1, false, PI * 0.56, PI * 0.88),
      this.matIvory
    );
    frontTabard.position.set(0, 0.255, -0.025);
    frontTabard.scale.set(1.12, 1.0, 0.96);
    frontTabard.castShadow = true;
    frontTabard.receiveShadow = true;
    this.spineGroup.add(frontTabard);

    // Side Ivory Harness Flanks framing the furry ribcage
    const chestCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.245, 0.228, 0.14, 14, 1, false, PI * 0.44, PI * 1.12),
      this.matIvory
    );
    chestCollar.position.set(0, 0.415, -0.02);
    chestCollar.scale.set(1.12, 1.0, 0.95);
    chestCollar.castShadow = true;
    this.spineGroup.add(chestCollar);

    // Sculpted Crimson Assassin Lapel V-Collar on Front Chest
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.27, 0.045), this.matCrimson);
    lapelL.position.set(-0.075, 0.34, -0.205);
    lapelL.rotation.z = -0.28;
    lapelL.rotation.x = -0.14;
    this.spineGroup.add(lapelL);

    const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.27, 0.045), this.matCrimson);
    lapelR.position.set(0.075, 0.34, -0.205);
    lapelR.rotation.z = 0.28;
    lapelR.rotation.x = -0.14;
    this.spineGroup.add(lapelR);

    // Shaggy Olive-Ochre Chest Fur Bursting Inside V-Neck
    const chestFur = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), this.matManeLight);
    chestFur.position.set(0, 0.41, -0.168);
    chestFur.scale.set(0.95, 0.95, 0.65);
    this.spineGroup.add(chestFur);

    // Turquoise-Jade Beaded Jungle Runner Chest Harness (Left Shoulder -> Right Hip)
    const bandolierGroup = new THREE.Group();
    const strapFront = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.56, 0.024), this.matLeather);
    strapFront.position.set(0.0, 0.28, -0.220);
    strapFront.rotation.z = 0.58;
    strapFront.castShadow = true;
    bandolierGroup.add(strapFront);

    const strapBack = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.54, 0.022), this.matLeather);
    strapBack.position.set(0.0, 0.28, 0.205);
    strapBack.rotation.z = -0.58;
    bandolierGroup.add(strapBack);

    // Carved Luminous Turquoise-Jade Beads & Gold Spacers strung along the front & back harness!
    const beadGeo = new THREE.SphereGeometry(0.022, 8, 7);
    const spacerGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.014, 7);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue; // center reserved for Sun-Spiral Medallion
      const bx = -i * 0.044;
      const by = 0.28 + i * 0.056;
      const bead = new THREE.Mesh(beadGeo, i % 2 === 0 ? this.matGold : this.matAnimusCyan);
      bead.position.set(bx, by, -0.236);
      bead.scale.set(1.05, 0.85, 0.72);
      bandolierGroup.add(bead);

      const backBead = new THREE.Mesh(spacerGeo, i % 2 === 0 ? this.matAnimusCyan : this.matGold);
      backBead.position.set(-bx, by, 0.218);
      backBead.rotation.z = -0.58;
      bandolierGroup.add(backBead);
    }

    // Gleaming 3D Sculpted Burnished-Gold Sun-Spiral Medallion on Chest!
    const sunMedallion = this._buildSunSpiralMedallion();
    sunMedallion.position.set(0.020, 0.282, -0.242);
    bandolierGroup.add(sunMedallion);

    // Layered Leather & Jade-Trimmed Left Shoulder Guard (nestled into the shaggy mane!)
    const pauldron = new THREE.Group();
    pauldron.position.set(-0.275, 0.455, -0.02);
    pauldron.rotation.z = 0.26;
    const paulPlate = new THREE.Mesh(
      new THREE.SphereGeometry(0.122, 12, 10, 0, TAU, 0, PI * 0.56),
      this.matLeather
    );
    paulPlate.scale.set(1.12, 0.86, 1.02);
    paulPlate.castShadow = true;
    pauldron.add(paulPlate);
    const paulGoldRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.012, 6, 16),
      this.matGold
    );
    paulGoldRim.rotation.x = PI * 0.5;
    paulGoldRim.position.y = 0.01;
    paulGoldRim.scale.set(1.10, 1.0, 1.0);
    pauldron.add(paulGoldRim);
    const paulJadeStud = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 7), this.matAnimusCyan);
    paulJadeStud.position.set(-0.04, 0.075, -0.05);
    pauldron.add(paulJadeStud);
    bandolierGroup.add(pauldron);

    this.spineGroup.add(bandolierGroup);

    // HUGE 3-Tier Shaggy Hamadryas-Olive Baboon Shoulder Cape-Mane (CRITICAL FOR 3D CHASE REAR VIEW!)
    this.maneGroup = this._buildShoulderMane();
    this.maneGroup.position.set(0, 0.455, 0.025);
    this.spineGroup.add(this.maneGroup);

    // Flowing Sunset-Amber & Jade-Trimmed Woven Traveler Scarf/Mantle Anchors (Left Shoulder!)
    // Offset slightly to the left shoulder so it flows heroically WITHOUT hiding the shaggy mane, furry back, or arched tail!
    this.anchorCapeL = new THREE.Object3D();
    this.anchorCapeL.position.set(-0.29, 0.44, 0.14);
    this.spineGroup.add(this.anchorCapeL);

    this.anchorCapeC = new THREE.Object3D();
    this.anchorCapeC.position.set(-0.15, 0.46, 0.19);
    this.spineGroup.add(this.anchorCapeC);

    this.anchorCapeR = new THREE.Object3D();
    this.anchorCapeR.position.set(0.02, 0.45, 0.18);
    this.spineGroup.add(this.anchorCapeR);

    // =========================================================================
    // 4. LONGER, THICKER MUSCULAR FURRY PRIMATE ARMS (reaching down past knees!)
    // =========================================================================
    this.armL = this._buildArm(-1, this.matBracerGoldL);
    this.armL.shoulder.position.set(-0.285, 0.435, -0.025);
    this.spineGroup.add(this.armL.shoulder);

    this.armR = this._buildArm(1, this.matBracerGoldR);
    this.armR.shoulder.position.set(0.285, 0.435, -0.025);
    this.spineGroup.add(this.armR.shoulder);

    // =========================================================================
    // 5. SHORT POWERFUL PRIMATE NECK, LONG DOG-SNOUT BABOON HEAD, ROUNDED EARS & BROW-BAND
    // =========================================================================
    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.49, -0.065);
    this.spineGroup.add(this.neckGroup);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.135, 0.10, 10),
      this.matMane
    );
    neckMesh.position.set(0, 0.03, 0.01);
    this.neckGroup.add(neckMesh);

    this.headGroup = this._buildBaboonHeadAndHood();
    this.headGroup.position.set(0, 0.072, -0.025);
    this.neckGroup.add(this.headGroup);

    // =========================================================================
    // 6. CORKSCREW & CANOPY SIGHT SUBTLE SOLAR-JADE SPIRIT AURA RINGS
    // =========================================================================
    this.corkAuraGroup = this._buildAnimusAura();
    this.corkAuraGroup.position.set(0, 0.16, 0);
    this.bodyRoot.add(this.corkAuraGroup);
  }

  /**
   * Gleaming Original Burnished-Gold Sun-Spiral Medallion with Luminous Turquoise-Jade Center!
   */
  _buildSunSpiralMedallion() {
    const g = new THREE.Group();

    // Carved gold solar disc backing
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.014, 16), this.matGold);
    disc.rotation.x = PI * 0.5;
    g.add(disc);

    // Raised concentric gold sun-spiral ring
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0085, 6, 18), this.matGold);
    outerRing.position.z = -0.008;
    g.add(outerRing);

    const innerSpiral = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 14, PI * 1.55), this.matGold);
    innerSpiral.position.z = -0.011;
    g.add(innerSpiral);

    // 8 radiating burnished-gold solar rays around the medallion rim
    const rayGeo = new THREE.ConeGeometry(0.010, 0.024, 4);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU;
      const ray = new THREE.Mesh(rayGeo, this.matGold);
      ray.position.set(Math.cos(ang) * 0.062, Math.sin(ang) * 0.062, -0.002);
      ray.rotation.z = ang - PI * 0.5;
      g.add(ray);
    }

    // Glowing luminous turquoise-jade sun cabochon at center
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), this.matAnimusCyan);
    gem.position.set(0, 0, -0.012);
    gem.scale.set(1.0, 1.0, 0.58);
    g.add(gem);

    return g;
  }

  /**
   * Massive 3-tier voluminous shaggy Hamadryas-Olive baboon cape-mane bursting around
   * the neck, hunched upper back, and both broad shoulders! Built to scream BABOON from
   * the 3D Chase rear camera AND side/3/4 profile!
   */
  _buildShoulderMane() {
    const g = new THREE.Group();

    // Tier 1: Core thick primate shoulder-ruff collar
    const baseCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.245, 0.098, 9, 18),
      this.matMane
    );
    baseCollar.rotation.x = PI * 0.52;
    baseCollar.scale.set(1.24, 1.02, 0.92);
    baseCollar.position.set(0, 0.01, 0.02);
    baseCollar.castShadow = true;
    g.add(baseCollar);

    // High shaggy nape crest rising behind the hood collar
    const napeCrest = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), this.matManeLight);
    napeCrest.position.set(0, 0.075, 0.115);
    napeCrest.scale.set(1.32, 0.72, 0.85);
    napeCrest.castShadow = true;
    g.add(napeCrest);

    // Tier 2: 18 lush thick cascading olive-brown & dark charcoal mane locks over shoulders & upper back!
    const innerCount = 18;
    for (let i = 0; i < innerCount; i++) {
      const frac = i / (innerCount - 1);
      const ang = lerp(-PI * 0.84, PI * 0.84, frac);
      const sx = Math.sin(ang) * 0.295;
      const sz = Math.cos(ang) * 0.245;
      const len = 0.22 + Math.cos(ang * 0.65) * 0.085;

      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.072, len, 6),
        i % 3 === 0 ? this.matFurDark : (i % 2 === 0 ? this.matMane : this.matFur)
      );
      tuft.position.set(sx, -0.045, sz);
      tuft.rotation.x = PI + Math.cos(ang) * 0.52;
      tuft.rotation.z = -Math.sin(ang) * 0.62;
      tuft.scale.set(1.05, 1.0, 0.68);
      tuft.castShadow = true;
      g.add(tuft);
    }

    // Tier 3: 14 outer silvery olive-ochre Hamadryas highlight spikes fanning boldly wide!
    const outerCount = 14;
    for (let i = 0; i < outerCount; i++) {
      const frac = i / (outerCount - 1);
      const ang = lerp(-PI * 0.76, PI * 0.76, frac);
      const sx = Math.sin(ang) * 0.335;
      const sz = Math.cos(ang) * 0.265;
      const len = 0.24 + Math.cos(ang * 0.5) * 0.095;

      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.060, len, 5),
        i % 2 === 0 ? this.matManeLight : this.matFur
      );
      spike.position.set(sx, 0.025, sz);
      spike.rotation.x = PI + Math.cos(ang) * 0.72;
      spike.rotation.z = -Math.sin(ang) * 0.82;
      spike.scale.set(0.95, 1.0, 0.62);
      spike.castShadow = true;
      g.add(spike);
    }

    // Extra lower-cape mane cascade down center upper back (between shoulder blades)
    for (let i = -2; i <= 2; i++) {
      const backLock = new THREE.Mesh(
        new THREE.ConeGeometry(0.068, 0.26 - Math.abs(i) * 0.025, 6),
        Math.abs(i) === 1 ? this.matManeLight : this.matMane
      );
      backLock.position.set(i * 0.092, -0.11, 0.215 - Math.abs(i) * 0.022);
      backLock.rotation.x = PI + 0.24;
      backLock.rotation.z = -i * 0.14;
      backLock.scale.set(1.0, 1.0, 0.6);
      backLock.castShadow = true;
      g.add(backLock);
    }

    return g;
  }

  /**
   * Cropped, splayed Split-Coattail Panels: sleek front Assassin tabard flaps + short
   * side-flanked rear flaps leaving a WIDE OPEN rear V-channel so the baboon's furry rump,
   * crouched hind legs, and broken-arch tail are 100% unobstructed from behind!
   */
  _buildSplitCoattails() {
    const group = new THREE.Group();
    group.position.y = 0.045;

    const makePanel = (wTop, wBot, h, isBack) => {
      const pivot = new THREE.Group();
      const shape = new THREE.Shape();
      shape.moveTo(-wTop * 0.5, 0);
      shape.lineTo(wTop * 0.5, 0);
      shape.lineTo(wBot * 0.5, -h * 0.78);
      shape.lineTo(0, -h);
      shape.lineTo(-wBot * 0.5, -h * 0.78);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.015,
        bevelEnabled: false
      });
      extrudeGeo.translate(0, 0, -0.0075);

      const panelMesh = new THREE.Mesh(extrudeGeo, this.matIvory);
      panelMesh.castShadow = true;
      panelMesh.receiveShadow = true;
      pivot.add(panelMesh);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(wBot * 0.72, 0.020, 0.020),
        this.matGold
      );
      trim.position.set(0, -h * 0.80, 0);
      pivot.add(trim);

      const inner = new THREE.Mesh(
        new THREE.BoxGeometry(wTop * 0.58, h * 0.70, 0.008),
        this.matCrimson
      );
      inner.position.set(0, -h * 0.38, isBack ? -0.008 : 0.008);
      pivot.add(inner);

      return pivot;
    };

    const frontL = makePanel(0.13, 0.15, 0.34, false);
    frontL.position.set(-0.095, 0, -0.15);
    frontL.rotation.y = 0.28;
    group.add(frontL);

    const frontR = makePanel(0.13, 0.15, 0.34, false);
    frontR.position.set(0.095, 0, -0.15);
    frontR.rotation.y = -0.28;
    group.add(frontR);

    // Cropped side-hip back flaps angled wide outward so center rump & arched tail stay 100% clear!
    const backL = makePanel(0.12, 0.145, 0.29, true);
    backL.position.set(-0.148, 0, 0.095);
    backL.rotation.y = -0.82;
    group.add(backL);

    const backR = makePanel(0.12, 0.145, 0.29, true);
    backR.position.set(0.148, 0, 0.095);
    backR.rotation.y = 0.82;
    group.add(backR);

    return { group, frontL, frontR, backL, backR };
  }

  /**
   * Sculpted TRUE PAPIO BABOON HEAD:
   * - MUCH longer, broader dog-like dark charcoal-umber baboon muzzle/snout projecting BOLDLY
   *   forward OUT beyond the pointed ivory Eagle-Beak hood!
   * - Sculpted snout bridge ridges, visible nostrils, pronounced strong jaw/chin line,
   *   heavy overhanging primate brow ridge, close-set glowing amber-gold eyes (cyan in Eagle Vision),
   *   fluffy olive-ochre cheek-ruffs, and ROUNDED FURRY BABOON EARS peeking clearly out past hood sides!
   */
  _buildBaboonHeadAndHood() {
    const head = new THREE.Group();

    // 1. Sculpted Primate Cranium (elongated slightly rearward & forward for authentic baboon skull)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 14), this.matFur);
    cranium.position.set(0, 0.088, 0.005);
    cranium.scale.set(0.92, 0.94, 1.12);
    cranium.castShadow = true;
    head.add(cranium);

    // 2. HEAVY Overhanging Supraorbital Primate Brow Ridge (casts fierce shadow over close-set eyes!)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.052, 0.115), this.matFurDark);
    brow.position.set(0, 0.122, -0.128);
    brow.rotation.x = 0.22;
    brow.castShadow = true;
    head.add(brow);

    for (const side of [-1, 1]) {
      const browPeak = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), this.matMane);
      browPeak.position.set(side * 0.056, 0.128, -0.148);
      browPeak.scale.set(1.25, 0.68, 1.12);
      head.add(browPeak);
    }

    // 3. Intense Close-Set Deep Eye Sockets + Glowing Amber-Gold Eyes (Electric Cyan in Eagle Vision!)
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), this.matEyeSocket);
      socket.position.set(side * 0.042, 0.088, -0.142);
      socket.scale.set(1.02, 0.78, 0.72);
      head.add(socket);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), this.matEyeGlow);
      eye.position.set(side * 0.042, 0.088, -0.158);
      eye.scale.set(1.02, 0.78, 0.65);
      head.add(eye);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), this.matNose);
      pupil.position.set(side * 0.042, 0.088, -0.171);
      pupil.scale.set(0.7, 1.05, 0.5);
      head.add(pupil);
    }

    // 4. BOLD, LONG, BROAD DOG-LIKE BABOON MUZZLE / SNOUT (projects far out beyond the Eagle-Beak hood!)
    const muzzleGroup = new THREE.Group();
    muzzleGroup.position.set(0, 0.035, -0.112);
    muzzleGroup.rotation.x = 0.14; // Authentic downward-sloping Papio dog-snout profile!

    // Primary elongated muscular upper snout (0.265m long, protruding dramatically forward!)
    const snoutMain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054, 0.084, 0.255, 14),
      this.matMuzzle
    );
    snoutMain.rotation.x = PI * 0.5;
    snoutMain.position.set(0, 0.012, -0.115);
    snoutMain.scale.set(1.12, 1.0, 0.84);
    snoutMain.castShadow = true;
    muzzleGroup.add(snoutMain);

    // Raised sculpted dorsal nasal bridge ridge running down top of snout
    const nasalBridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.036, 0.235),
      this.matMuzzleRidge
    );
    nasalBridge.position.set(0, 0.048, -0.112);
    nasalBridge.rotation.x = 0.08;
    nasalBridge.castShadow = true;
    muzzleGroup.add(nasalBridge);

    // Classic parallel sculpted baboon maxillary muzzle-cheek ridges (iconic Papio dog-face anatomy!)
    for (const side of [-1, 1]) {
      const ridge = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028, 0.165, 6, 8),
        this.matMuzzleRidge
      );
      ridge.rotation.x = PI * 0.5;
      ridge.rotation.z = side * 0.12;
      ridge.position.set(side * 0.056, 0.010, -0.105);
      ridge.castShadow = true;
      muzzleGroup.add(ridge);
    }

    // Broad Squared Dark Baboon Nose Pad with Twin Clearly Visible Nostrils!
    const nosePad = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.068, 0.058), this.matNose);
    nosePad.position.set(0, 0.016, -0.242);
    nosePad.castShadow = true;
    muzzleGroup.add(nosePad);

    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), this.matNose);
    noseTip.position.set(0, 0.022, -0.256);
    noseTip.scale.set(1.12, 0.82, 0.72);
    muzzleGroup.add(noseTip);

    for (const side of [-1, 1]) {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.015, 7, 7), this.matEyeSocket);
      nostril.position.set(side * 0.024, 0.024, -0.282);
      nostril.scale.set(0.88, 1.15, 0.55);
      muzzleGroup.add(nostril);
    }

    // Strong Pronounced Baboon Lower Jaw & Chin Line
    const jaw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.068, 0.215, 10),
      this.matMuzzle
    );
    jaw.rotation.x = PI * 0.5;
    jaw.position.set(0, -0.038, -0.102);
    jaw.scale.set(0.98, 1.0, 0.68);
    jaw.castShadow = true;
    muzzleGroup.add(jaw);

    // Subtle dark mouth seam between upper muzzle & strong lower jaw
    const mouthLine = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.012, 0.175), this.matNose);
    mouthLine.position.set(0, -0.016, -0.142);
    muzzleGroup.add(mouthLine);

    // Shaggy baboon chin beard tuft
    const chinTuft = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.088, 6), this.matManeLight);
    chinTuft.position.set(0, -0.072, -0.125);
    chinTuft.rotation.x = PI - 0.28;
    muzzleGroup.add(chinTuft);

    head.add(muzzleGroup);

    // 5. HUGE Shaggy Olive-Ochre Cheek Ruffs & Clearly Visible ROUNDED FURRY BABOON EARS!
    for (const side of [-1, 1]) {
      // Dramatic flaring baboon cheek-ruff whiskers bursting beneath both sides of the hood!
      const cheekUpper = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.165, 6), this.matManeLight);
      cheekUpper.position.set(side * 0.155, 0.022, -0.032);
      cheekUpper.rotation.z = side * 1.15;
      cheekUpper.rotation.y = side * 0.25;
      cheekUpper.scale.set(0.92, 1.0, 0.68);
      cheekUpper.castShadow = true;
      head.add(cheekUpper);

      const cheekMid = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.15, 6), this.matMane);
      cheekMid.position.set(side * 0.165, 0.055, 0.008);
      cheekMid.rotation.z = side * 1.32;
      cheekMid.scale.set(0.88, 1.0, 0.65);
      cheekMid.castShadow = true;
      head.add(cheekMid);

      const cheekLower = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.135, 6), this.matFur);
      cheekLower.position.set(side * 0.132, -0.025, -0.055);
      cheekLower.rotation.z = side * 1.52;
      cheekLower.scale.set(0.85, 1.0, 0.62);
      head.add(cheekLower);

      // ROUNDED FURRY BABOON EARS peeking unmistakably out past the hood sides (visible from front, side & rear!)
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.178, 0.105, 0.012);
      earGroup.rotation.y = side * 0.26;
      earGroup.rotation.z = -side * 0.18;

      const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), this.matFurDark);
      earOuter.scale.set(0.42, 0.98, 0.88);
      earOuter.castShadow = true;
      earGroup.add(earOuter);

      const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.matEarInner);
      earInner.position.set(side * 0.008, -0.002, -0.010);
      earInner.scale.set(0.35, 0.82, 0.72);
      earGroup.add(earInner);

      const earTuft = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.068, 5), this.matManeLight);
      earTuft.position.set(side * 0.012, 0.036, 0.012);
      earTuft.rotation.z = -side * 0.68;
      earGroup.add(earTuft);

      head.add(earGroup);
    }

    // 6. ORIGINAL SUN-RUNNER OPEN-TOPPED WOVEN BANDANA/COWL + BURNISHED-GOLD BROW-BAND + SHAGGY CROWN CREST!
    // Leaves his shaggy olive-ochre baboon crown, rounded furry ears, massive mane & long snout 100% prominent!
    const headgear = new THREE.Group();
    headgear.position.set(0, 0.142, 0.004);

    // Woven charcoal-terracotta open-topped headband wrap gripping the temples & forehead
    const bandWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.144, 0.156, 0.072, 18, 1, true),
      this.matIvory
    );
    bandWrap.scale.set(0.96, 1.0, 1.15);
    bandWrap.rotation.x = 0.16;
    bandWrap.castShadow = true;
    headgear.add(bandWrap);

    // Terracotta-gold braided trim torus right along the lower brow-band edge
    const clothBandTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.150, 0.017, 7, 20),
      this.matCrimson
    );
    clothBandTrim.rotation.x = PI * 0.5 + 0.16;
    clothBandTrim.scale.set(0.96, 1.15, 1.0);
    clothBandTrim.position.y = -0.024;
    clothBandTrim.castShadow = true;
    headgear.add(clothBandTrim);

    // Gleaming Burnished-Gold Brow-Band Diadem arcing across the fierce primate brow!
    const goldBrowBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.154, 0.011, 7, 20, PI * 1.15),
      this.matGold
    );
    goldBrowBand.rotation.x = PI * 0.5 + 0.16;
    goldBrowBand.rotation.z = -PI * 0.075;
    goldBrowBand.scale.set(0.96, 1.15, 1.0);
    goldBrowBand.position.y = -0.004;
    goldBrowBand.castShadow = true;
    headgear.add(goldBrowBand);

    // Sculpted Gold Solar Crest + Luminous Turquoise-Jade Gem centered on the brow-band
    const browPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12), this.matGold);
    browPlate.rotation.x = PI * 0.5 + 0.16;
    browPlate.position.set(0, 0.008, -0.175);
    headgear.add(browPlate);

    const browGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.017, 0), this.matAnimusCyan);
    browGem.position.set(0, 0.008, -0.184);
    browGem.scale.set(0.95, 1.15, 0.65);
    headgear.add(browGem);

    // Shaggy Olive-Ochre Baboon Crown Fur Crest bursting WILDLY out of the open-topped bandana!
    const crownTuftSpecs = [
      { x: 0, y: 0.075, z: -0.03, rx: -0.35, rz: 0, r: 0.068, h: 0.155, mat: this.matManeLight },
      { x: 0, y: 0.088, z: 0.035, rx: 0.25, rz: 0, r: 0.072, h: 0.165, mat: this.matMane },
      { x: -0.068, y: 0.065, z: 0.005, rx: 0.08, rz: 0.52, r: 0.056, h: 0.135, mat: this.matManeLight },
      { x: 0.068, y: 0.065, z: 0.005, rx: 0.08, rz: -0.52, r: 0.056, h: 0.135, mat: this.matManeLight },
      { x: -0.048, y: 0.068, z: 0.078, rx: 0.58, rz: 0.32, r: 0.054, h: 0.140, mat: this.matFur },
      { x: 0.048, y: 0.068, z: 0.078, rx: 0.58, rz: -0.32, r: 0.054, h: 0.140, mat: this.matFur }
    ];
    for (let i = 0; i < crownTuftSpecs.length; i++) {
      const sp = crownTuftSpecs[i];
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(sp.r, sp.h, 6), sp.mat);
      tuft.position.set(sp.x, sp.y, sp.z);
      tuft.rotation.set(sp.rx, 0, sp.rz);
      tuft.castShadow = true;
      headgear.add(tuft);
    }

    // Jaunty Rear Bandana Knot + Twin Fluttering Terracotta-Gold Tails (animate with wind & freefall!)
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 7), this.matCrimson);
    knot.position.set(0, -0.025, 0.175);
    knot.scale.set(1.15, 0.85, 0.85);
    headgear.add(knot);

    const makeBandanaTail = (len, w, xOff, yRot) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOff, -0.028, 0.185);
      pivot.rotation.y = yRot;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, len), this.matCrimson);
      strip.position.set(0, -0.01, len * 0.5);
      strip.castShadow = true;
      pivot.add(strip);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.014, 0.038), this.matGold);
      tip.position.set(0, -0.01, len - 0.018);
      pivot.add(tip);
      return pivot;
    };

    this.bandanaTailL = makeBandanaTail(0.24, 0.044, -0.028, -0.26);
    this.bandanaTailR = makeBandanaTail(0.20, 0.038, 0.028, 0.28);
    headgear.add(this.bandanaTailL);
    headgear.add(this.bandanaTailR);

    head.add(headgear);

    return head;
  }

  /**
   * LONGER, thicker furry primate arms (upper 0.36m + forearm 0.42m = 0.78m + 0.14m hand = 0.92m!)
   * with shaggy olive-brown elbow/wrist fur tufts, leather/gold Assassin bracer, and wide
   * 5-fingered grasping dark monkey hands capable of quadrupedal knuckle-bounding!
   */
  _buildArm(side, bracerGoldMat) {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = 'XYZ';

    // Thick Muscular Furry Baboon Upper Arm (0.36m)
    const upperArm = makeTaperedLimbMesh(0.084, 0.068, 0.36, this.matFur, 10);
    shoulder.add(upperArm);

    // Shaggy upper-arm / deltoid fur tufts bursting below the shoulder
    const deltoidTuft = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.14, 6), this.matManeLight);
    deltoidTuft.position.set(side * 0.062, -0.10, 0.032);
    deltoidTuft.rotation.z = side * 0.45;
    deltoidTuft.rotation.x = PI + 0.25;
    deltoidTuft.castShadow = true;
    shoulder.add(deltoidTuft);

    // Compact Ivory Assassin Shoulder Band + Gold Hem (keeps furry muscular arm clearly visible!)
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.094, 0.084, 0.115, 10),
      this.matIvory
    );
    sleeve.position.y = -0.055;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const sleeveTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.084, 0.008, 6, 14),
      this.matGold
    );
    sleeveTrim.rotation.x = PI * 0.5;
    sleeveTrim.position.y = -0.112;
    shoulder.add(sleeveTrim);

    // Elbow & LONGER Muscular Furry Primate Forearm (0.42m!)
    const elbow = new THREE.Group();
    elbow.position.y = -0.36;
    elbow.rotation.order = 'XYZ';
    shoulder.add(elbow);

    const forearm = makeTaperedLimbMesh(0.068, 0.050, 0.42, this.matFur, 10);
    elbow.add(forearm);

    // Distinct Thick Olive-Brown Fur Tufts at Elbow & Upper Forearm!
    for (let i = 0; i < 2; i++) {
      const elbowTuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.044, 0.115, 5),
        i === 0 ? this.matMane : this.matManeLight
      );
      elbowTuft.position.set(side * (0.042 + i * 0.01), -0.04 - i * 0.085, 0.046);
      elbowTuft.rotation.x = PI + 0.55;
      elbowTuft.rotation.z = side * 0.32;
      elbowTuft.castShadow = true;
      elbow.add(elbowTuft);
    }

    // Compact Dark Leather Assassin Forearm Bracer (leaves furry upper forearm & wrist tufts visible!)
    const bracer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.054, 0.19, 10),
      this.matLeather
    );
    bracer.position.y = -0.275;
    bracer.castShadow = true;
    elbow.add(bracer);

    // Wrist Fur Fringe peeking out right above the monkey hand!
    const wristFur = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 6, 10), this.matMane);
    wristFur.rotation.x = PI * 0.5;
    wristFur.position.y = -0.382;
    elbow.add(wristFur);

    // Gleaming Metallic Gold Wrist Plates (Outer Guard + Wrist Cuff — flashes on vault hand-plants!)
    const wristPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.135, 0.072),
      bracerGoldMat
    );
    wristPlate.position.set(side * 0.048, -0.275, -0.006);
    wristPlate.castShadow = true;
    elbow.add(wristPlate);

    const wristCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.011, 6, 14),
      bracerGoldMat
    );
    wristCuff.rotation.x = PI * 0.5;
    wristCuff.position.y = -0.365;
    elbow.add(wristCuff);

    const bladeHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.145, 0.018),
      this.matLeather
    );
    bladeHousing.position.set(-side * 0.034, -0.27, -0.028);
    elbow.add(bladeHousing);

    // WIDE 5-FINGERED GRASPING DARK MONKEY HAND (4 distinct fingers + opposable thumb!)
    const hand = new THREE.Group();
    hand.position.y = -0.42;
    elbow.add(hand);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.096, 0.042), this.matSkin);
    palm.position.y = -0.046;
    palm.castShadow = true;
    hand.add(palm);

    // 4 Distinct Articulated Long Primate Fingers (knuckle-walking / grasping silhouette!)
    for (let f = 0; f < 4; f++) {
      const fx = lerp(-0.034, 0.034, f / 3);
      const fLen = f === 1 || f === 2 ? 0.068 : 0.056;
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, fLen, 4, 6), this.matSkin);
      finger.position.set(fx, -0.106 - fLen * 0.2, -0.016);
      finger.rotation.x = 0.42;
      finger.rotation.z = -fx * 1.8;
      finger.castShadow = true;
      hand.add(finger);
    }

    // Prominent Opposable Primate Thumb
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.052, 4, 6), this.matSkin);
    thumb.position.set(-side * 0.054, -0.052, -0.022);
    thumb.rotation.z = side * 0.72;
    thumb.rotation.x = 0.35;
    thumb.castShadow = true;
    hand.add(thumb);

    // World anchor marker for VFX3D motion trails
    const anchor = new THREE.Object3D();
    anchor.position.set(0, -0.08, 0);
    hand.add(anchor);

    return { shoulder, elbow, hand, anchor };
  }

  /**
   * SHORTER, muscular deeply crouched baboon hind legs (thigh 0.36m + shin 0.34m) with
   * furry calves, compact leather shin wrap, and wide grasping primate feet with prominent
   * splayed opposable big toe (hallux)!
   */
  _buildLeg(side) {
    const hip = new THREE.Group();
    hip.rotation.order = 'XYZ';

    // Powerful Muscular Furry Baboon Thigh (0.36m — shorter crouched primate proportion!)
    const thigh = makeTaperedLimbMesh(0.098, 0.072, 0.36, this.matFur, 10);
    hip.add(thigh);

    // Shaggy outer thigh fur tuft (authentic primate haunch silhouette!)
    const thighTuft = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.145, 6), this.matMane);
    thighTuft.position.set(side * 0.072, -0.14, 0.042);
    thighTuft.rotation.x = PI + 0.35;
    thighTuft.rotation.z = side * 0.42;
    thighTuft.castShadow = true;
    hip.add(thighTuft);

    // Knee & Muscular Furry Baboon Shin (0.34m)
    const knee = new THREE.Group();
    knee.position.y = -0.36;
    knee.rotation.order = 'XYZ';
    hip.add(knee);

    const shin = makeTaperedLimbMesh(0.068, 0.046, 0.34, this.matFur, 10);
    knee.add(shin);

    // Furry Calf Tuft sticking out behind shin (clearly visible in rear Chase view!)
    const calfTuft = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.11, 5), this.matManeLight);
    calfTuft.position.set(side * 0.02, -0.095, 0.055);
    calfTuft.rotation.x = PI + 0.42;
    calfTuft.castShadow = true;
    knee.add(calfTuft);

    // Compact Leather Assassin Shin Wrap + Gold Clasp (leaves furry knee & ankle visible!)
    const greave = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.050, 0.16, 10),
      this.matLeather
    );
    greave.position.y = -0.19;
    greave.castShadow = true;
    knee.add(greave);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.054, 8, 8), this.matLeather);
    kneeCap.position.set(0, -0.015, -0.028);
    kneeCap.scale.set(0.95, 1.05, 0.68);
    knee.add(kneeCap);

    const greaveBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.062, 0.008, 6, 12),
      this.matGold
    );
    greaveBand.rotation.x = PI * 0.5;
    greaveBand.position.y = -0.115;
    knee.add(greaveBand);

    // WIDE GRASPING PRIMATE FOOT (4 articulated toes + prominent splayed opposable BIG TOE / HALLUX!)
    const foot = new THREE.Group();
    foot.position.y = -0.34;
    knee.add(foot);

    const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.052, 0.215), this.matSkin);
    footBase.position.set(0, -0.032, -0.058);
    footBase.castShadow = true;
    foot.add(footBase);

    const footWrap = new THREE.Mesh(new THREE.BoxGeometry(0.100, 0.038, 0.082), this.matLeather);
    footWrap.position.set(0, -0.018, -0.022);
    foot.add(footWrap);

    // 4 Grasping Primate Toes extending forward
    for (let t = 0; t < 4; t++) {
      const tx = lerp(-0.034, 0.034, t / 3);
      const toe = new THREE.Mesh(new THREE.CapsuleGeometry(0.010, 0.044, 4, 6), this.matSkin);
      toe.position.set(tx, -0.036, -0.175);
      toe.rotation.x = PI * 0.48;
      toe.rotation.z = -tx * 1.4;
      foot.add(toe);
    }

    // Prominent Splayed Opposable Primate Hallux (Big Toe!)
    const hallux = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.056, 4, 6), this.matSkin);
    hallux.position.set(-side * 0.068, -0.036, -0.105);
    hallux.rotation.x = PI * 0.46;
    hallux.rotation.z = side * 0.68;
    hallux.castShadow = true;
    foot.add(hallux);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, -0.045, -0.06);
    foot.add(anchor);

    return { hip, knee, foot, anchor };
  }

  /**
   * 7-Segment Articulated Thick Furry Broken-Arch Baboon Tail (`tailSegs[0..6]`)
   * ending in a bold multi-lobe dark fur tassel!
   */
  _buildBaboonTail(root) {
    const segs = [];
    const segLen = 0.165;
    let parent = root;

    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Group();
      seg.rotation.order = 'XYZ';
      if (i > 0) seg.position.set(0, 0, segLen);
      parent.add(seg);

      const t0 = i / 7;
      const t1 = (i + 1) / 7;
      const r0 = lerp(0.056, 0.026, t0);
      const r1 = lerp(0.056, 0.024, t1);

      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(r1, r0, segLen, 8),
        i >= 5 ? this.matFurDark : (i <= 1 ? this.matMane : this.matFur)
      );
      cyl.rotation.x = PI * 0.5;
      cyl.position.z = segLen * 0.5;
      cyl.castShadow = true;
      seg.add(cyl);

      const joint = new THREE.Mesh(
        new THREE.SphereGeometry(r0 * 1.05, 8, 7),
        i >= 5 ? this.matFurDark : this.matFur
      );
      seg.add(joint);

      // Subtle shaggy fur tuft accents on upper arch kink for wild baboon silhouette
      if (i === 1 || i === 2) {
        const kinkFur = new THREE.Mesh(new THREE.ConeGeometry(r0 * 0.78, 0.085, 5), this.matManeLight);
        kinkFur.position.set(0, r0 * 0.65, segLen * 0.55);
        kinkFur.rotation.x = 0.65;
        seg.add(kinkFur);
      }

      // HUGE Lush Multi-Lobe Dark Fur Tassel at Tail Tip (`tailSegs[6]`)!
      if (i === 6) {
        const tuftMain = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.21, 7), this.matFurDark);
        tuftMain.rotation.x = PI * 0.5;
        tuftMain.position.z = segLen + 0.072;
        tuftMain.castShadow = true;
        seg.add(tuftMain);

        const tuftBrush = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 7), this.matMane);
        tuftBrush.position.z = segLen + 0.015;
        tuftBrush.scale.set(1.05, 1.05, 1.65);
        tuftBrush.castShadow = true;
        seg.add(tuftBrush);

        const tuftTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 6), this.matManeLight);
        tuftTip.rotation.x = PI * 0.5 + 0.25;
        tuftTip.position.set(0, 0.016, segLen + 0.045);
        seg.add(tuftTip);
      }

      segs.push(seg);
      parent = seg;
    }
    return segs;
  }

  _buildAnimusAura() {
    const g = new THREE.Group();
    g.visible = false;

    const ringCyan = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.018, 8, 36),
      this.matAuraCyan
    );
    ringCyan.rotation.x = PI * 0.36;
    g.add(ringCyan);

    const ringGold = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.014, 8, 36),
      this.matAuraGold
    );
    ringGold.rotation.x = -PI * 0.32;
    ringGold.rotation.y = PI * 0.28;
    g.add(ringGold);

    const shards = [];
    for (let i = 0; i < 6; i++) {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.048, 0),
        i % 2 === 0 ? this.matAuraCyan : this.matAuraGold
      );
      shard.scale.set(0.6, 1.45, 0.6);
      g.add(shard);
      shards.push(shard);
    }

    this._auraRingCyan = ringCyan;
    this._auraRingGold = ringGold;
    this._auraShards = shards;
    return g;
  }

  _buildWorldCloth() {
    // 1. Agile Cropped Ezio-Style Left-Shoulder Ivory-and-Crimson Assassin Mantle (7 rows × 3 cols, ~0.53m!)
    // Shortened & asymmetric so it NEVER hides the hunched furry back, shaggy mane, or broken-arch baboon tail!
    this.capeChain = createClothChain(7, 0.088);
    this.capeGeo = createRibbonGeometry(7, 3);

    this.capeOuterMesh = new THREE.Mesh(this.capeGeo, this.matCapeOuter);
    this.capeOuterMesh.frustumCulled = false;
    this.capeOuterMesh.castShadow = true;
    this.capeOuterMesh.receiveShadow = true;
    this.worldClothGroup.add(this.capeOuterMesh);

    this.capeInnerMesh = new THREE.Mesh(this.capeGeo, this.matCapeInner);
    this.capeInnerMesh.frustumCulled = false;
    this.worldClothGroup.add(this.capeInnerMesh);

    // 2. Primary Crimson Silk Waist Sash (9 rows × 2 cols, ~0.92m)
    this.sashLChain = createClothChain(9, 0.114);
    this.sashLGeo = createRibbonGeometry(9, 2);
    this.sashLMesh = new THREE.Mesh(this.sashLGeo, this.matSashRibbon);
    this.sashLMesh.frustumCulled = false;
    this.sashLMesh.castShadow = true;
    this.worldClothGroup.add(this.sashLMesh);

    // 3. Secondary Crimson Silk Waist Sash (9 rows × 2 cols, ~0.80m asymmetric flourish!)
    this.sashRChain = createClothChain(9, 0.098);
    this.sashRGeo = createRibbonGeometry(9, 2);
    this.sashRMesh = new THREE.Mesh(this.sashRGeo, this.matSashRibbon);
    this.sashRMesh.frustumCulled = false;
    this.sashRMesh.castShadow = true;
    this.worldClothGroup.add(this.sashRMesh);
  }

  _initPoseState() {
    // Smoothly interpolated joint channels (true crouched primate defaults!)
    this._p = {
      bodyY: 0.78,
      bodyX: 0,
      bodyZ: 0,
      bodyRotX: 0,
      bodyRotY: 0,
      bodyRotZ: 0,
      pelvisY: -0.05,
      pelvisRotX: 0,
      pelvisRotY: 0,
      spineRotX: -0.62,
      spineRotY: 0,
      spineRotZ: 0,
      headRotX: 0.52,
      headRotY: 0,
      headRotZ: 0,
      shLX: 0.68, shLY: 0, shLZ: -0.18, elLX: 0.18,
      shRX: 0.42, shRY: 0, shRZ: 0.24, elRX: 0.64,
      hipLX: 0.85, hipLZ: -0.12, kneeLX: -1.42, footLX: 0.56,
      hipRX: 0.66, hipRZ: 0.12, kneeRX: -1.18, footRX: 0.52,
      bracerGlintL: 0,
      bracerGlintR: 0
    };
    this._t = { ...this._p };
  }

  /**
   * Resets rig transform and all world-space Verlet cloth chains cleanly on spawn/teleport!
   * Guarantees zero stretched triangles.
   */
  reset(x = 0, y = 0, z = 0) {
    const px = safeNum(x, 0);
    const py = safeNum(y, 0);
    const pz = safeNum(z, 0);

    this.group.position.set(px, py, pz);
    this.group.rotation.set(0, 0, 0);
    this.group.scale.set(1, 1, 1);
    this._prevState = 'idle';
    this._leapTimer = 0;
    this._fallTimer = 0;
    this._peakFallSev = 0;
    this._landImpactTimer = 0;
    this._landImpactStrength = 0;
    this._saluteTimer = 0;

    if (this._desyncActive && this._dissolveMats) {
      for (let i = 0; i < this._dissolveMats.length; i++) {
        const m = this._dissolveMats[i];
        m.transparent = false;
        m.opacity = 1.0;
        m.depthWrite = true;
      }
      this._desyncActive = false;
    }

    this._initPoseState();
    this._applyPoseToJoints(0, 0, 0);
    this.group.updateWorldMatrix(true, true);

    this.anchorCapeC.getWorldPosition(this._wCapeC);
    this.anchorCapeL.getWorldPosition(this._wCapeL);
    this.anchorCapeR.getWorldPosition(this._wCapeR);
    this.anchorSashL.getWorldPosition(this._wSashL);
    this.anchorSashR.getWorldPosition(this._wSashR);
    this._lastAnchor.copy(this._wCapeC);

    const backDir = this._vFwd.set(0, -0.35, 0.94).normalize();
    const initChain = (chain, anchorPos, extraX = 0) => {
      for (let i = 0; i < chain.nodes.length; i++) {
        const n = chain.nodes[i];
        n.pos.set(
          anchorPos.x + backDir.x * i * chain.segLen + extraX * i * 0.025,
          anchorPos.y + backDir.y * i * chain.segLen,
          anchorPos.z + backDir.z * i * chain.segLen
        );
        n.prev.copy(n.pos);
      }
    };

    initChain(this.capeChain, this._wCapeC, 0);
    initChain(this.sashLChain, this._wSashL, -1);
    initChain(this.sashRChain, this._wSashR, 1);

    this._rebuildClothMeshes(0, 'idle', 0);
    this._initialized = true;
  }

  /**
   * Main per-frame update.
   */
  update(player, dt, time, eagleVision = 0) {
    if (!player) return;

    const safeDt = clamp(safeNum(dt, 0.016), 0.001, 0.05);
    const t = Number.isFinite(time) ? time : (this._time + safeDt);
    this._time = t;

    const px = safeNum(player.x, 0);
    const py = safeNum(player.y, 0);
    const pz = safeNum(player.z, 0);
    const yaw = safeNum(player.yaw, 0);
    const vy = safeNum(player.vy, 0);
    const sqX = clamp(safeNum(player.squashX, 1), 0.65, 1.45);
    const sqY = clamp(safeNum(player.squashY, 1), 0.65, 1.45);
    const ev = clamp(safeNum(eagleVision, 0), 0, 1);
    const state = player.state || 'idle';
    const p = clamp(safeNum(player.moveProgress, 0), 0, 1);
    const speedRatio = clamp(safeNum(player.speedRatio, 0), 0, 1.6);
    const runCycle = safeNum(player.runCycle, t * 10);
    const desyncTimer = Math.max(0, safeNum(player.desyncTimer, 0));

    if (!this._initialized) {
      this.reset(px, py, pz);
    }

    // Track continuous airborne fall time & severity (derives cleanly from vy if undefined!)
    const derivedSev = clamp((-vy - 3) / 14, 0, 1);
    const fallSev = Number.isFinite(player.fallSeverity)
      ? clamp(player.fallSeverity, 0, 1)
      : derivedSev;

    if (state === 'fall') {
      this._fallTimer = this._prevState === 'fall'
        ? (Number.isFinite(player.fallTime) ? Math.max(0, player.fallTime) : this._fallTimer + safeDt)
        : (Number.isFinite(player.fallTime) ? Math.max(0, player.fallTime) : 0);
      this._peakFallSev = Math.max(this._peakFallSev, fallSev);
    } else {
      if (
        (this._prevState === 'fall' || this._prevState === 'jump') &&
        (state === 'idle' || state === 'run' || state === 'sprint' || state === 'roll') &&
        this._peakFallSev > 0.22
      ) {
        this._landImpactTimer = 0.26;
        this._landImpactStrength = clamp(this._peakFallSev, 0.25, 1.0);
      }
      this._fallTimer = 0;
      if (state !== 'jump' && state !== 'leap_of_faith') {
        this._peakFallSev = 0;
      }
    }

    if (this._landImpactTimer > 0) {
      this._landImpactTimer = Math.max(0, this._landImpactTimer - safeDt);
    }

    if (state === 'leap_of_faith') {
      this._leapTimer = this._prevState === 'leap_of_faith' ? this._leapTimer + safeDt : 0;
    } else {
      this._leapTimer = 0;
    }

    if (state === 'victory_salute') {
      this._saluteTimer = this._prevState === 'victory_salute' ? this._saluteTimer + safeDt : 0;
    } else {
      this._saluteTimer = 0;
    }

    // 1. Place Root Group (feet at player (x, y, z), facing -Z rotated by player.yaw)
    this.group.position.set(px, py, pz);
    this.group.rotation.set(0, yaw, 0);
    this.group.scale.set(sqX, sqY, sqX);

    // 2. Compute Target 3D Biomechanical Pose for all 7 moves & core states
    const snapFast = this._computeTargetPose(state, p, runCycle, speedRatio, t, player, fallSev);

    // 3. Smoothly Blend Joint Angles (Instant crisp tracking during acrobatic moves!)
    const blendRate = snapFast ? 34 : (state === 'fall' && fallSev > 0.45 ? 24 : 16);
    const isAcroFlip =
      state === 'frontflip' ||
      state === 'sideflip' ||
      state === 'reverse' ||
      state === 'gainer' ||
      state === 'cork' ||
      state === 'roll';

    for (const k in this._t) {
      if (isAcroFlip && (k === 'bodyRotX' || k === 'bodyRotY' || k === 'bodyRotZ')) {
        // Direct exact phase angle during 360° spins so we never unwrap/lag!
        this._p[k] = this._t[k];
      } else {
        let curr = this._p[k];
        if (!isAcroFlip && (k === 'bodyRotX' || k === 'bodyRotY' || k === 'bodyRotZ')) {
          curr = wrapPi(curr);
        }
        this._p[k] = damp(curr, this._t[k], blendRate, safeDt);
      }
    }

    this._applyPoseToJoints(speedRatio, state === 'fall' ? fallSev : 0, t, desyncTimer);

    // 4. Animate 7-Segment Articulated Broken-Arch Baboon Tail
    this._updateBaboonTail(state, p, runCycle, speedRatio, t, fallSev, vy);

    // 5. Update Canopy Sight Hero Pop, Bracer Vault Glint, Spirit Rewind Shimmer & Cork Aura
    this._updateMaterialsAndAura(state, p, t, ev, safeNum(player.invulnTimer, 0), desyncTimer);

    // 6. Commit World Matrices so Cloth Anchors & VFX Anchor Points are Exact!
    this.group.updateWorldMatrix(true, true);

    // 7. Simulate & Rebuild Real-Time World-Space 3D Verlet Traveler Scarf & Twin Ribbons
    this._updateWorldCloth(player, state, p, safeDt, t, fallSev);

    this._prevState = state;
  }

  /**
   * Computes distinct, unmistakable 3D biomechanical targets for all 7 parkour moves & core states.
   * Returns true if the state is an active move needing crisp responsive tracking.
   */
  _computeTargetPose(state, p, runCycle, speedRatio, t, player, fallSev = 0) {
    const T = this._t;

    // Neutral crouched primate defaults (forward-hunched baboon posture!)
    T.bodyY = 0.76;
    T.bodyX = 0;
    T.bodyZ = 0;
    T.bodyRotX = 0;
    T.bodyRotY = 0;
    T.bodyRotZ = 0;
    T.pelvisY = -0.06;
    T.pelvisRotX = 0;
    T.pelvisRotY = 0;
    T.spineRotX = -0.60;
    T.spineRotY = 0;
    T.spineRotZ = 0;
    T.headRotX = 0.50;
    T.headRotY = 0;
    T.headRotZ = 0;
    T.shLX = 0.65; T.shLY = 0; T.shLZ = -0.18; T.elLX = 0.35;
    T.shRX = 0.65; T.shRY = 0; T.shRZ = 0.18; T.elRX = 0.35;
    T.hipLX = 0.76; T.hipLZ = -0.10; T.kneeLX = -1.32; T.footLX = 0.54;
    T.hipRX = 0.76; T.hipRZ = 0.10; T.kneeRX = -1.32; T.footRX = 0.54;
    T.bracerGlintL = 0;
    T.bracerGlintR = 0;

    // Subtle shock-absorption compression factor right after a hard landing
    const impactCurve = this._landImpactTimer > 0
      ? Math.sin((this._landImpactTimer / 0.26) * PI) * this._landImpactStrength
      : 0;

    // =========================================================================
    // CORE LOCOMOTION, MULTI-STAGE FALLING, REWIND & VICTORY SALUTE STATES
    // =========================================================================
    if (state === 'idle') {
      // LOW, COILED PRIMATE CROUCH: ~41° forward-hunched spine, deeply bent athletic baboon knees,
      // feet planted cleanly at y=0, left long muscular knuckle resting right at the stone ground!
      const breathe = Math.sin(t * 2.4);
      const scan = Math.sin(t * 0.85) * 0.28 + Math.sin(t * 0.37) * 0.15;
      T.bodyY = 0.65 - impactCurve * 0.14;
      T.pelvisY = -0.09 + breathe * 0.014 - impactCurve * 0.08;
      T.spineRotX = -0.74 + breathe * 0.03 - impactCurve * 0.18;
      T.spineRotY = scan * 0.26;
      T.headRotX = 0.64 - breathe * 0.02 + impactCurve * 0.12;
      T.headRotY = scan;
      T.hipLX = 0.98 + impactCurve * 0.34; T.hipLZ = -0.16; T.kneeLX = -1.62 - impactCurve * 0.36; T.footLX = 0.64;
      T.hipRX = 0.78 + impactCurve * 0.34; T.hipRZ = 0.16; T.kneeRX = -1.38 - impactCurve * 0.34; T.footRX = 0.60;
      T.shLX = 0.78 + breathe * 0.03 + impactCurve * 0.22; T.shLZ = -0.14 - impactCurve * 0.16; T.elLX = 0.06 + impactCurve * 0.25;
      T.shRX = 0.44 - breathe * 0.04 + impactCurve * 0.32; T.shRZ = 0.24 + impactCurve * 0.16; T.elRX = 0.68 - impactCurve * 0.35;
      return false;
    }

    if (state === 'run' || state === 'sprint') {
      // QUADRUPEDAL / KNUCKLE-BOUNDING BABOON GALLOP!
      const isSprint = state === 'sprint' || speedRatio > 0.88;
      const ph = runCycle;
      const s = Math.sin(ph);
      const c = Math.cos(ph);

      const boundLift = Math.max(0, s) * (isSprint ? 0.16 : 0.10);
      const gatherDrop = Math.max(0, -s) * (isSprint ? 0.04 : 0.025);

      T.bodyY = (isSprint ? 0.75 : 0.76) + boundLift - gatherDrop - impactCurve * 0.14;
      T.pelvisY = -0.06 - impactCurve * 0.06;
      T.pelvisRotX = s * (isSprint ? 0.20 : 0.14);
      T.pelvisRotY = c * (isSprint ? 0.16 : 0.12);

      T.spineRotX = (isSprint ? -0.82 : -0.68) + s * (isSprint ? 0.14 : 0.09) - impactCurve * 0.14;
      T.spineRotY = -c * (isSprint ? 0.22 : 0.16);
      T.spineRotZ = -c * 0.06;
      T.headRotX = -T.spineRotX * 0.86 + 0.06;
      T.headRotY = c * 0.08;

      const frontPhaseL = ph;
      const frontPhaseR = ph + (isSprint ? 0.82 : PI);
      const hindPhaseL = ph + PI;
      const hindPhaseR = ph + PI + (isSprint ? 0.72 : PI);

      const driveArm = (armPh, sideSign) => {
        const as = Math.sin(armPh);
        const ac = Math.cos(armPh);
        const shX = (isSprint ? 0.68 : 0.62) + as * (isSprint ? 0.86 : 0.70);
        const elX = clamp(0.06 + Math.max(0, -ac) * (isSprint ? 0.95 : 0.72), 0.05, 1.12);
        const shZ = sideSign * (0.14 + Math.max(0, -as) * 0.14);
        return { shX, shZ, elX };
      };

      const aL = driveArm(frontPhaseL, -1);
      const aR = driveArm(frontPhaseR, 1);
      T.shLX = aL.shX; T.shLZ = aL.shZ; T.elLX = aL.elX;
      T.shRX = aR.shX; T.shRZ = aR.shZ; T.elRX = aR.elX;

      const driveLeg = (legPh, sideSign) => {
        const ls = Math.sin(legPh);
        const lc = Math.cos(legPh);
        const hipX = (isSprint ? 0.64 : 0.60) + ls * (isSprint ? 0.86 : 0.70) + impactCurve * 0.24;
        const kneeX = -clamp(0.62 + Math.max(0, ls) * 1.05 + Math.max(0, lc) * 0.45 + impactCurve * 0.35, 0.56, 1.94);
        const footX = clamp(-hipX - kneeX * 0.65, -0.55, 0.65);
        const hipZ = sideSign * (0.13 + Math.max(0, ls) * 0.08);
        return { hipX, hipZ, kneeX, footX };
      };

      const lL = driveLeg(hindPhaseL, -1);
      const lR = driveLeg(hindPhaseR, 1);
      T.hipLX = lL.hipX; T.hipLZ = lL.hipZ; T.kneeLX = lL.kneeX; T.footLX = lL.footX;
      T.hipRX = lR.hipX; T.hipRZ = lR.hipZ; T.kneeRX = lR.kneeX; T.footRX = lR.footX;
      return false;
    }

    if (state === 'jump') {
      T.bodyY = 0.88;
      T.pelvisY = -0.02;
      T.spineRotX = -0.34;
      T.headRotX = 0.24;
      T.hipRX = 1.32; T.kneeRX = -1.52; T.footRX = -0.25;
      T.hipLX = -0.38; T.kneeLX = -0.38; T.footLX = -0.35;
      T.shLX = 1.56; T.shLZ = -0.35; T.elLX = 0.52;
      T.shRX = 0.82; T.shRZ = 0.35; T.elRX = 0.86;
      return false;
    }

    if (state === 'fall') {
      // =======================================================================
      // MULTI-STAGE 3D PRIMATE FALLING CHOREOGRAPHY!
      // Stage 1: Apex Weightlessness (-3 < vy < 3) — poised airborne crouch
      // Stage 2: Controlled Descent (vy -3..-11) — active landing-spotter posture
      // Stage 3: High-Speed Plunge (vy < -11 or fallSeverity > 0.55) — wind-whipped freefall!
      // =======================================================================
      const vy = safeNum(player.vy, -6);
      const s2 = smooth(clamp(Math.max((-vy - 3) / 8, fallSev / 0.55), 0, 1));
      const s3 = smooth(clamp(Math.max((-vy - 11) / 8, (fallSev - 0.55) / 0.45), 0, 1));

      // Stage 1 -> Stage 2: Apex poised crouch transitions smoothly into active landing-spotter reach!
      const floatBob = Math.sin(t * 5.2) * 0.03 * (1 - s3);
      let bodyY = lerp(0.86, 0.82, s2) + floatBob;
      let pelvisY = lerp(-0.02, -0.05, s2);
      let bodyRotX = lerp(-0.04, -0.14, s2);
      let bodyRotZ = Math.sin(t * 4.5) * 0.04 * s2;
      let spineRotX = lerp(-0.42, -0.64, s2);
      let spineRotY = Math.sin(t * 3.8) * 0.06 * s2;
      let headRotX = lerp(0.32, 0.22, s2); // Spotting the landing stone below!
      let headRotY = 0;

      // Long furry baboon forearms reach forward & down to spot & absorb stone landing in Stage 2
      let shLX = lerp(0.72, 1.18, s2);
      let shLZ = lerp(-0.46, -0.34, s2);
      let elLX = lerp(0.78, 0.34, s2);
      let shRX = lerp(0.58, 1.02, s2);
      let shRZ = lerp(0.46, 0.38, s2);
      let elRX = lerp(0.86, 0.42, s2);

      // Coiled grasping hind legs poised to spring-absorb touchdown
      let hipLX = lerp(0.96, 1.18, s2);
      let hipLZ = -0.18;
      let kneeLX = lerp(-1.42, -1.64, s2);
      let footLX = lerp(-0.18, 0.24, s2);

      let hipRX = lerp(0.68, 0.94, s2);
      let hipRZ = 0.18;
      let kneeRX = lerp(-1.16, -1.38, s2);
      let footRX = lerp(-0.22, 0.18, s2);

      // Stage 3 overlay: Expressive wind-whipped high-speed primate freefall plunge!
      if (s3 > 0.005) {
        const flailA = Math.sin(t * 17.5);
        const flailB = Math.cos(t * 17.5);
        const kick = Math.sin(t * 19.2);

        bodyY = lerp(bodyY, 0.88 + Math.sin(t * 14) * 0.03, s3);
        pelvisY = lerp(pelvisY, 0.0, s3);
        // Pitched slightly back against roaring updraft with frantic roll sway
        bodyRotX = lerp(bodyRotX, 0.38 + flailB * 0.08, s3);
        bodyRotZ = lerp(bodyRotZ, flailA * 0.18, s3);
        spineRotX = lerp(spineRotX, -0.14 + flailB * 0.10, s3);
        spineRotY = lerp(spineRotY, flailA * 0.26, s3);
        // Snout lifted skyward / braced against rushing air!
        headRotX = lerp(headRotX, -0.34 + flailA * 0.10, s3);
        headRotY = lerp(headRotY, -flailA * 0.22, s3);

        // Long baboon arms scrambling & windmilling skyward!
        shLX = lerp(shLX, 2.52 + flailA * 0.56, s3);
        shLZ = lerp(shLZ, -0.82 - Math.abs(flailB) * 0.46, s3);
        elLX = lerp(elLX, 0.42 + Math.max(0, -flailA) * 0.68, s3);

        shRX = lerp(shRX, 2.52 - flailA * 0.56, s3);
        shRZ = lerp(shRZ, 0.82 + Math.abs(flailB) * 0.46, s3);
        elRX = lerp(elRX, 0.42 + Math.max(0, flailA) * 0.68, s3);

        // Grasping baboon feet kicking & bicycling wildly in mid-air!
        hipLX = lerp(hipLX, 0.42 + kick * 0.78, s3);
        hipLZ = lerp(hipLZ, -0.26 - Math.max(0, kick) * 0.18, s3);
        kneeLX = lerp(kneeLX, -0.96 - Math.max(0, kick) * 0.82, s3);
        footLX = lerp(footLX, -0.25 + kick * 0.35, s3);

        hipRX = lerp(hipRX, 0.42 - kick * 0.78, s3);
        hipRZ = lerp(hipRZ, 0.26 + Math.max(0, -kick) * 0.18, s3);
        kneeRX = lerp(kneeRX, -0.96 - Math.max(0, -kick) * 0.82, s3);
        footRX = lerp(footRX, -0.25 - kick * 0.35, s3);
      }

      T.bodyY = bodyY;
      T.pelvisY = pelvisY;
      T.bodyRotX = bodyRotX;
      T.bodyRotZ = bodyRotZ;
      T.spineRotX = spineRotX;
      T.spineRotY = spineRotY;
      T.headRotX = headRotX;
      T.headRotY = headRotY;
      T.shLX = shLX; T.shLZ = shLZ; T.elLX = elLX;
      T.shRX = shRX; T.shRZ = shRZ; T.elRX = elRX;
      T.hipLX = hipLX; T.hipLZ = hipLZ; T.kneeLX = kneeLX; T.footLX = footLX;
      T.hipRX = hipRX; T.hipRZ = hipRZ; T.kneeRX = kneeRX; T.footRX = footRX;
      return s3 > 0.35;
    }

    if (state === 'desync') {
      // Suspended spirit-rewind recoil frame while translucent jade-coral shards scatter
      const pulse = Math.sin(t * 24);
      T.bodyY = 0.84;
      T.bodyRotX = 0.24;
      T.spineRotX = -0.22 + pulse * 0.06;
      T.headRotX = -0.25;
      T.shLX = 1.65; T.shLZ = -0.95; T.elLX = 0.55;
      T.shRX = 1.65; T.shRZ = 0.95; T.elRX = 0.55;
      T.hipLX = 0.58; T.kneeLX = -1.05;
      T.hipRX = 0.45; T.kneeRX = -0.88;
      return true;
    }

    if (state === 'wallslide') {
      const wallSide = safeNum(player.wallSide, 1) >= 0 ? 1 : -1;
      T.bodyY = 0.82;
      T.pelvisY = -0.06;
      T.bodyRotY = wallSide * 0.42;
      T.bodyRotZ = -wallSide * 0.14;
      T.spineRotX = -0.28;
      T.headRotX = 0.22;
      T.headRotY = -wallSide * 0.35;
      if (wallSide > 0) {
        T.shRX = 2.35; T.shRZ = 0.24; T.elRX = 0.42;
        T.shLX = 0.36; T.shLZ = -0.68; T.elLX = 0.75;
        T.hipRX = 1.15; T.kneeRX = -1.55;
        T.hipLX = 0.42; T.kneeLX = -0.72;
      } else {
        T.shLX = 2.35; T.shLZ = -0.24; T.elLX = 0.42;
        T.shRX = 0.36; T.shRZ = 0.68; T.elRX = 0.75;
        T.hipLX = 1.15; T.kneeLX = -1.55;
        T.hipRX = 0.42; T.kneeRX = -0.72;
      }
      return false;
    }

    if (state === 'ledge_hang') {
      const sway = Math.sin(t * 2.8) * 0.05;
      T.bodyY = 0.78;
      T.spineRotX = 0.04 + sway;
      T.headRotX = -0.22;
      T.shLX = 2.82; T.shLZ = -0.18; T.elLX = 0.22;
      T.shRX = 2.82; T.shRZ = 0.18; T.elRX = 0.22;
      T.hipLX = 0.38 + sway; T.kneeLX = -0.92;
      T.hipRX = 0.22 - sway; T.kneeRX = -0.68;
      return false;
    }

    if (state === 'mantle') {
      const m = smooth(p > 0 ? p : 0.5);
      T.bodyY = 0.78;
      T.pelvisY = lerp(-0.20, -0.06, m);
      T.spineRotX = lerp(-0.72, -0.44, m);
      T.headRotX = 0.42;
      T.shLX = lerp(1.6, -0.20, m); T.shLZ = -0.26; T.elLX = lerp(1.1, 0.35, m);
      T.shRX = lerp(1.6, -0.20, m); T.shRZ = 0.26; T.elRX = lerp(1.1, 0.35, m);
      T.hipRX = lerp(1.42, 0.68, m); T.kneeRX = lerp(-1.75, -1.05, m);
      T.hipLX = lerp(0.0, 0.45, m); T.kneeLX = lerp(-0.5, -0.82, m);
      T.bracerGlintL = m < 0.6 ? 0.55 : 0;
      T.bracerGlintR = m < 0.6 ? 0.55 : 0;
      return true;
    }

    if (state === 'roll') {
      // Deep shock-absorption primate compression -> crisp forward shoulder roll!
      const rawR = p > 0 ? p : (t * 2.2) % 1;
      const r = smoother(rawR);
      const tuck = Math.sin(r * PI);
      const squashBoost = rawR < 0.22 ? Math.sin((rawR / 0.22) * PI) * 0.12 : 0;
      T.bodyY = 0.56 + (1 - tuck) * 0.22 - squashBoost;
      T.pelvisY = -0.10 * tuck - squashBoost * 0.5;
      T.bodyRotX = -r * TAU;
      T.bodyRotZ = 0.32 * tuck;
      T.spineRotX = -0.68 * tuck;
      T.headRotX = -0.48 * tuck;
      T.hipLX = 1.74 * tuck + 0.22; T.kneeLX = -2.18 * tuck - 0.32;
      T.hipRX = 1.60 * tuck + 0.22; T.kneeRX = -2.06 * tuck - 0.30;
      T.shLX = 1.22 * tuck; T.shLZ = -0.22; T.elLX = 1.52 * tuck;
      T.shRX = 0.98 * tuck; T.shRZ = 0.22; T.elRX = 1.40 * tuck;
      return true;
    }

    if (state === 'synchronize') {
      // SKY PERCH SUMMIT CALL CROUCH!
      const scan = Math.sin(t * 1.15) * 0.46;
      const breathe = Math.sin(t * 2.1) * 0.015;
      T.bodyY = 0.72;
      T.pelvisY = -0.22 + breathe;
      T.spineRotX = -0.68;
      T.spineRotY = scan * 0.24;
      T.headRotX = 0.58;
      T.headRotY = scan;
      T.hipLX = 1.54; T.hipLZ = -0.36; T.kneeLX = -2.16; T.footLX = 0.60;
      T.hipRX = 1.42; T.hipRZ = 0.36; T.kneeRX = -2.00; T.footRX = 0.56;
      T.shLX = 1.02; T.shLZ = -0.22; T.elLX = 0.22;
      T.shRX = 0.72; T.shRZ = 0.28; T.elRX = 1.12;
      return false;
    }

    if (state === 'leap_of_faith') {
      // CANOPY PLUNGE DIVE!
      T.bodyY = 0.90;
      const lt = clamp(this._leapTimer / 1.15, 0, 1);
      if (lt < 0.62) {
        const dive = smooth(lt / 0.35);
        T.bodyRotX = lerp(-0.35, -1.22, dive);
        T.spineRotX = 0.34;
        T.headRotX = 0.42;
        T.shLX = 0.12; T.shLZ = -1.48; T.elLX = 0.14;
        T.shRX = 0.12; T.shRZ = 1.48; T.elRX = 0.14;
        T.hipLX = -0.24; T.hipLZ = -0.12; T.kneeLX = -0.38;
        T.hipRX = -0.10; T.hipRZ = 0.12; T.kneeRX = -0.55;
      } else {
        const rollBack = smooth((lt - 0.62) / 0.38);
        T.bodyRotX = lerp(-1.22, -2.55, rollBack);
        T.spineRotX = lerp(0.34, -0.35, rollBack);
        T.headRotX = lerp(0.42, -0.32, rollBack);
        T.shLX = lerp(0.12, 1.05, rollBack); T.shLZ = lerp(-1.48, -0.32, rollBack); T.elLX = lerp(0.14, 1.35, rollBack);
        T.shRX = lerp(0.12, 1.05, rollBack); T.shRZ = lerp(1.48, 0.32, rollBack); T.elRX = lerp(0.14, 1.35, rollBack);
        T.hipLX = lerp(-0.24, 1.35, rollBack); T.kneeLX = lerp(-0.38, -1.65, rollBack);
        T.hipRX = lerp(-0.10, 1.25, rollBack); T.kneeRX = lerp(-0.55, -1.55, rollBack);
      }
      return true;
    }

    if (state === 'hay_land') {
      const r = smooth(p > 0 ? p : 0.7);
      T.bodyY = 0.70;
      T.pelvisY = lerp(-0.26, -0.12, r);
      T.spineRotX = lerp(-0.80, -0.66, r);
      T.headRotX = 0.56;
      T.hipLX = lerp(1.48, 0.96, r); T.kneeLX = lerp(-2.08, -1.56, r);
      T.hipRX = lerp(1.36, 0.78, r); T.kneeRX = lerp(-1.94, -1.32, r);
      T.shLX = lerp(0.95, 0.82, r); T.shLZ = lerp(-0.48, -0.16, r); T.elLX = 0.22;
      T.shRX = lerp(0.95, 0.44, r); T.shRZ = lerp(0.48, 0.24, r); T.elRX = 0.65;
      return false;
    }

    if (state === 'victory_salute') {
      // HEROIC SUN-RUNNER VICTORY SALUTE!
      // Smoothly rises out of the Emerald Moss & Sunset-Hibiscus Canopy Bed into a proud, grounded
      // Master Primate crouch salute: left knuckle resting firmly on stone, shaggy-maned chest lifted,
      // right arm sweeping across the gleaming Sun-Spiral Medallion, snout gazing to the sunlit horizon!
      const prog = p > 0 ? p : clamp(this._saluteTimer / 2.2, 0, 1);
      const rise = smooth(clamp(prog / 0.38, 0, 1));
      const hold = smooth(clamp((prog - 0.28) / 0.34, 0, 1));
      const breathe = Math.sin(t * 2.4) * 0.014;

      T.bodyY = lerp(0.64, 0.78, rise) + breathe;
      T.pelvisY = lerp(-0.20, -0.06, rise);
      T.pelvisRotY = lerp(0, -0.18, hold);

      // Proud lifted broad shaggy-maned chest
      T.spineRotX = lerp(-0.74, -0.32, rise) + breathe * 1.2;
      T.spineRotY = lerp(0, -0.16, hold);
      T.spineRotZ = lerp(0, 0.04, hold);

      // Long baboon snout gazing heroically across the sunlit valley horizon
      T.headRotX = lerp(0.56, 0.18, rise);
      T.headRotY = lerp(0, 0.22 + Math.sin(t * 0.9) * 0.08, hold);

      // Grounded heroic one-knee-low primate crouch stance
      T.hipLX = lerp(1.25, 0.92, rise); T.hipLZ = -0.18; T.kneeLX = lerp(-1.82, -1.46, rise); T.footLX = 0.54;
      T.hipRX = lerp(1.05, 0.62, rise); T.hipRZ = 0.22; T.kneeRX = lerp(-1.60, -1.06, rise); T.footRX = 0.44;

      // Left long muscular arm planted firmly knuckle-down on stone
      T.shLX = lerp(0.95, 0.68, rise); T.shLZ = -0.22; T.elLX = 0.08;
      // Right arm rises into proud Sun-Runner chest-salute across the golden Sun-Spiral Medallion!
      T.shRX = lerp(0.55, 1.02, hold);
      T.shRY = lerp(0, -0.46, hold);
      T.shRZ = lerp(0.28, -0.20, hold);
      T.elRX = lerp(0.62, 1.48, hold);
      T.bracerGlintR = hold * (0.65 + 0.25 * Math.sin(t * 5.0));
      return false;
    }

    // =========================================================================
    // ALL 7 PARKOUR MOVES IN TRUE 3D (100% Unmistakable Silhouettes!)
    // =========================================================================

    // 1. FRONTFLIP (vs Sideflip): Tight forward cannonball pitch (-2π around X) -> shoulder-roll exit!
    if (state === 'frontflip') {
      T.bodyY = 0.88;
      if (p < 0.12) {
        const k = smooth(p / 0.12);
        T.pelvisY = lerp(-0.18, 0.02, k);
        T.spineRotX = lerp(-0.64, -0.78, k);
        T.headRotX = -0.35 * k;
        T.shLX = lerp(2.25, 0.55, k); T.shLZ = -0.20; T.elLX = 0.68;
        T.shRX = lerp(2.25, 0.55, k); T.shRZ = 0.20; T.elRX = 0.68;
      } else if (p < 0.78) {
        const k = smoother((p - 0.12) / 0.66);
        const tuck = Math.sin(k * PI);
        T.bodyRotX = -k * TAU;
        T.bodyRotY = 0;
        T.bodyRotZ = 0;
        T.spineRotX = -0.64 * tuck;
        T.headRotX = -0.56 * tuck;
        T.hipLX = 2.02 * tuck + 0.25; T.kneeLX = -2.35 * tuck - 0.30;
        T.hipRX = 2.02 * tuck + 0.25; T.kneeRX = -2.35 * tuck - 0.30;
        T.shLX = 1.38 * tuck + 0.22; T.shLZ = -0.18; T.elLX = 1.72 * tuck + 0.25;
        T.shRX = 1.38 * tuck + 0.22; T.shRZ = 0.18; T.elRX = 1.72 * tuck + 0.25;
      } else {
        const k = smooth((p - 0.78) / 0.22);
        T.bodyRotX = -TAU - Math.sin(k * PI) * 0.45;
        T.bodyRotZ = Math.sin(k * PI) * 0.34;
        T.bodyY = lerp(0.88, 0.74, k);
        T.pelvisY = lerp(-0.08, -0.16, k);
        T.spineRotX = -0.68;
        T.shLX = 0.85; T.shLZ = -0.34; T.elLX = 0.95;
        T.shRX = 0.65; T.shRZ = 0.34; T.elRX = 0.85;
        T.hipLX = lerp(0.55, 1.02, k); T.kneeLX = lerp(-0.85, -1.52, k);
        T.hipRX = lerp(0.65, 1.12, k); T.kneeRX = lerp(-0.92, -1.58, k);
      }
      return true;
    }

    // 3. SIDEFLIP (vs Frontflip): Unmistakable 3D SIDEWAYS LATERAL BARREL-ROLL (±2π around Z, body turned sideways!)
    if (state === 'sideflip') {
      const dir = safeNum(player.sideflipDir, 1) >= 0 ? 1 : -1;
      T.bodyY = 0.88;
      if (p < 0.12) {
        const k = smooth(p / 0.12);
        T.pelvisY = lerp(-0.18, 0.0, k);
        T.bodyRotY = lerp(0, dir * 1.32, k);
        T.bodyRotZ = lerp(0, dir * 0.24, k);
        T.bodyRotX = 0;
        T.shLX = 1.45; T.shLZ = -0.82; T.elLX = 0.45;
        T.shRX = 0.85; T.shRZ = 0.95; T.elRX = 0.65;
      } else if (p < 0.84) {
        const k = smoother((p - 0.12) / 0.72);
        const tuck = Math.sin(k * PI);
        T.bodyRotZ = lerp(dir * 0.24, dir * TAU, k);
        T.bodyRotY = dir * 1.32;
        T.bodyRotX = 0;
        T.spineRotX = -0.32 * tuck;
        T.spineRotZ = dir * 0.26 * tuck;
        T.hipLX = 1.82 * tuck + 0.26; T.hipLZ = -0.36 * tuck; T.kneeLX = -2.22 * tuck - 0.30;
        T.hipRX = 1.82 * tuck + 0.26; T.hipRZ = 0.36 * tuck; T.kneeRX = -2.22 * tuck - 0.30;
        T.shLX = 1.18 * tuck + 0.18; T.shLY = 0.28 * tuck; T.shLZ = -0.38 * tuck - 0.15; T.elLX = 1.86 * tuck + 0.24;
        T.shRX = 1.18 * tuck + 0.18; T.shRY = -0.28 * tuck; T.shRZ = 0.38 * tuck + 0.15; T.elRX = 1.86 * tuck + 0.24;
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyRotZ = dir * TAU;
        T.bodyRotY = lerp(dir * 1.32, 0, k);
        T.bodyRotX = 0;
        T.bodyY = lerp(0.88, 0.74, k);
        T.pelvisY = lerp(-0.04, -0.12, k);
        T.spineRotX = -0.58;
        T.shLX = 0.48; T.shLZ = -0.68; T.elLX = 0.45;
        T.shRX = 0.48; T.shRZ = 0.68; T.elRX = 0.45;
        T.hipLX = 0.72; T.kneeLX = -1.24;
        T.hipRX = 0.62; T.kneeRX = -1.10;
      }
      return true;
    }

    // 4. KONG VAULT (vs Thief): HEAD-FIRST HORIZONTAL SUPERMAN DIVE -> Two-Hand Plant -> High Catapult!
    if (state === 'kong') {
      if (p < 0.42) {
        const k = smooth(p / 0.42);
        T.bodyY = lerp(0.82, 1.08, k);
        T.bodyRotX = lerp(-0.52, -1.54, k);
        T.spineRotX = 0.30 * k;
        T.headRotX = 0.82 * k;
        T.shLX = lerp(1.35, 2.56, k); T.shLZ = -0.12; T.elLX = lerp(0.38, 0.06, k);
        T.shRX = lerp(1.35, 2.56, k); T.shRZ = 0.12; T.elRX = lerp(0.38, 0.06, k);
        T.hipLX = lerp(0.08, -0.34, k); T.kneeLX = lerp(-0.22, -0.08, k);
        T.hipRX = lerp(0.08, -0.28, k); T.kneeRX = lerp(-0.22, -0.10, k);
        const glint = p > 0.14 ? 1.0 : 0.45;
        T.bracerGlintL = glint;
        T.bracerGlintR = glint;
      } else if (p < 0.74) {
        const k = smoother((p - 0.42) / 0.32);
        T.bodyY = lerp(1.08, 1.00, k);
        T.bodyRotX = lerp(-1.54, -0.14, k);
        T.spineRotX = lerp(0.30, -0.44, k);
        T.headRotX = lerp(0.82, 0.34, k);
        T.shLX = lerp(2.56, -1.26, k); T.shLZ = lerp(-0.12, -0.56, k); T.elLX = lerp(0.06, 0.42, k);
        T.shRX = lerp(2.56, -1.26, k); T.shRZ = lerp(0.12, 0.56, k); T.elRX = lerp(0.06, 0.42, k);
        const tuck = Math.sin(k * PI);
        T.hipLX = lerp(-0.34, 1.64, k) + tuck * 0.48; T.kneeLX = -2.04 * tuck - 0.52;
        T.hipRX = lerp(-0.28, 1.74, k) + tuck * 0.48; T.kneeRX = -1.96 * tuck - 0.46;
        T.bracerGlintL = (1 - k) * 0.95;
        T.bracerGlintR = (1 - k) * 0.95;
      } else {
        const k = smooth((p - 0.74) / 0.26);
        T.bodyY = lerp(1.00, 0.76, k);
        T.bodyRotX = lerp(-0.14, -0.22, k);
        T.spineRotX = lerp(-0.44, -0.62, k);
        T.headRotX = 0.48;
        T.shLX = lerp(-1.26, 0.62, k); T.shLZ = lerp(-0.56, -0.28, k); T.elLX = 0.52;
        T.shRX = lerp(-1.26, 0.74, k); T.shRZ = lerp(0.56, 0.28, k); T.elRX = 0.52;
        T.hipLX = lerp(1.64, 0.68, k); T.kneeLX = lerp(-0.52, -1.16, k);
        T.hipRX = lerp(1.74, 0.92, k); T.kneeRX = lerp(-0.46, -1.32, k);
      }
      return true;
    }

    // 5. REVERSE VAULT (vs Gainer): HAND-PLANTED 360° VERTICAL-AXIS PIROUETTE / BREAKDANCE FLAIR VAULT!
    if (state === 'reverse') {
      T.bodyY = 0.88;
      if (p < 0.20) {
        const k = smooth(p / 0.20);
        T.bodyRotY = lerp(0, 0.98, k);
        T.bodyRotX = lerp(-0.15, 0.26, k);
        T.shRX = lerp(0.8, 1.82, k); T.shRZ = 0.54; T.elRX = 0.10;
        T.shLX = lerp(0.5, 1.42, k); T.shLZ = -0.64; T.elLX = 0.24;
        T.hipLX = 0.98 * k; T.hipLZ = -0.48 * k; T.kneeLX = -0.28;
        T.hipRX = 1.18 * k; T.hipRZ = 0.48 * k; T.kneeRX = -0.28;
        T.bracerGlintR = 1.0;
        T.bracerGlintL = 0.92;
      } else if (p < 0.84) {
        const k = smoother((p - 0.20) / 0.64);
        const arc = Math.sin(k * PI);
        T.bodyRotY = lerp(0.98, TAU, k);
        T.bodyRotZ = arc * 1.22;
        T.bodyRotX = arc * 0.40;
        T.bodyY = 0.88 + arc * 0.24;
        T.spineRotX = -0.18 * arc;
        T.headRotY = -0.48 * arc;
        T.shRX = lerp(1.82, -0.48, k); T.shRZ = lerp(0.54, 1.38, arc); T.elRX = 0.12;
        T.shLX = lerp(1.42, 0.35, k); T.shLZ = -1.46 * arc - 0.25; T.elLX = 0.28;
        T.hipLX = 1.72 * arc + 0.25; T.hipLZ = -0.82 * arc; T.kneeLX = -0.16 * arc - 0.12;
        T.hipRX = 1.48 * arc + 0.20; T.hipRZ = 0.86 * arc; T.kneeRX = -0.18 * arc - 0.12;
        T.bracerGlintR = Math.max(0, 1 - k * 1.35);
        T.bracerGlintL = Math.max(0, 0.92 - k * 1.35);
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyY = lerp(0.88, 0.74, k);
        T.bodyRotY = TAU;
        T.bodyRotZ = 0;
        T.bodyRotX = -0.16 * k;
        T.spineRotX = -0.58;
        T.shLX = 0.52; T.shLZ = -0.46; T.elLX = 0.48;
        T.shRX = 0.52; T.shRZ = 0.46; T.elRX = 0.48;
        T.hipLX = 0.72; T.kneeLX = -1.24;
        T.hipRX = 0.62; T.kneeRX = -1.12;
      }
      return true;
    }

    // 6. GAINER (vs Reverse): ZERO-HAND-PLANT WIDE FORWARD-FLYING LAID-OUT MOON-KICK BACKFLIP!
    if (state === 'gainer') {
      T.bodyY = 0.90;
      T.bracerGlintL = 0;
      T.bracerGlintR = 0;
      T.bodyRotY = 0;
      T.bodyRotZ = 0;
      if (p < 0.22) {
        const k = smooth(p / 0.22);
        T.bodyRotX = lerp(-0.15, 0.50, k);
        T.spineRotX = lerp(-0.24, 0.66, k);
        T.headRotX = 0.48 * k;
        T.hipRX = lerp(0.65, 2.46, k); T.kneeRX = lerp(-0.42, -0.06, k); T.footRX = -0.42;
        T.hipLX = lerp(0.10, -1.02, k); T.kneeLX = -0.18;
        T.shLX = lerp(0.55, 1.90, k); T.shLZ = lerp(-0.35, -1.52, k); T.elLX = 0.16;
        T.shRX = lerp(0.55, 1.90, k); T.shRZ = lerp(0.35, 1.52, k); T.elRX = 0.16;
      } else if (p < 0.84) {
        const k = smoother((p - 0.22) / 0.62);
        const arc = Math.sin(k * PI);
        T.bodyRotX = lerp(0.50, TAU, k);
        T.spineRotX = 0.62 * arc;
        T.headRotX = 0.46 * arc;
        T.shLX = 0.48 * arc + 0.25; T.shLZ = -1.52 * arc - 0.36; T.elLX = 0.16;
        T.shRX = 0.48 * arc + 0.25; T.shRZ = 1.52 * arc + 0.36; T.elRX = 0.16;
        T.hipRX = lerp(2.46, 0.32, k); T.kneeRX = lerp(-0.06, -0.58, k);
        T.hipLX = lerp(-1.02, 0.72, k); T.kneeLX = lerp(-0.18, -0.72, k);
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyY = lerp(0.90, 0.74, k);
        T.bodyRotX = TAU;
        T.spineRotX = -0.56;
        T.shLX = 0.48; T.shLZ = -0.56; T.elLX = 0.48;
        T.shRX = 0.48; T.shRZ = 0.56; T.elRX = 0.48;
        T.hipLX = 0.76; T.kneeLX = -1.28;
        T.hipRX = 0.64; T.kneeRX = -1.14;
      }
      return true;
    }

    // 7. CORK (vs Backflip): EXTENDED DIAGONAL J-STEP TWISTING ROCKET (LONG LAYOUT + 360° LONGITUDINAL SPIN!)
    if (state === 'cork') {
      T.bodyY = 0.90;
      if (p < 0.18) {
        const k = smooth(p / 0.18);
        T.bodyRotY = lerp(0, 0.64, k);
        T.bodyRotZ = lerp(0, 0.56, k);
        T.bodyRotX = lerp(0, 0.38, k);
        T.spineRotX = lerp(-0.38, 0.12, k);
        T.hipRX = lerp(0.4, 2.14, k); T.hipRZ = 0.48 * k; T.kneeRX = -0.10;
        T.hipLX = -0.56 * k; T.kneeLX = -0.18;
        T.shLX = 1.95 * k; T.shLZ = -0.96 * k; T.elLX = 0.30;
        T.shRX = 1.68 * k; T.shRZ = 0.88 * k; T.elRX = 0.30;
      } else if (p < 0.88) {
        const k = smoother((p - 0.18) / 0.70);
        const mid = Math.sin(k * PI);
        T.bodyRotX = lerp(0.38, TAU, k);
        T.bodyRotY = lerp(0.64, TAU, k);
        T.bodyRotZ = 0.56 * (1 - k) + mid * 0.84;
        T.spineRotX = 0.18 * mid;
        T.shLX = 0.64 * mid + 0.22; T.shLY = 0.52 * mid; T.shLZ = 0.44 * mid - 0.10; T.elLX = 2.12 * mid + 0.30;
        T.shRX = 0.64 * mid + 0.22; T.shRY = -0.52 * mid; T.shRZ = -0.44 * mid + 0.10; T.elRX = 2.12 * mid + 0.30;
        T.hipLX = 0.08 * mid + 0.04; T.hipLZ = 0.16 * mid; T.kneeLX = -0.06 * mid - 0.06;
        T.hipRX = 0.14 * mid + 0.06; T.hipRZ = -0.16 * mid; T.kneeRX = -0.08 * mid - 0.06;
      } else {
        const k = smooth((p - 0.88) / 0.12);
        T.bodyY = lerp(0.90, 0.74, k);
        T.bodyRotX = TAU;
        T.bodyRotY = TAU;
        T.bodyRotZ = 0;
        T.pelvisY = lerp(-0.04, -0.14, k);
        T.spineRotX = -0.58;
        T.shLX = 0.48; T.shLZ = -0.68; T.elLX = 0.45;
        T.shRX = 0.48; T.shRZ = 0.68; T.elRX = 0.45;
        T.hipLX = 0.76; T.kneeLX = -1.28;
        T.hipRX = 0.64; T.kneeRX = -1.16;
      }
      return true;
    }

    // 8. THIEF VAULT (vs Kong): FEET-FIRST RECLINED (~38°) SPEED-HURDLE (BOTH LEGS STRAIGHT AHEAD, ONE trailing hand!)
    if (state === 'thief') {
      if (p < 0.30) {
        const k = smooth(p / 0.30);
        T.bodyY = lerp(0.76, 0.78, k);
        T.bodyRotX = lerp(0.06, 0.66, k);
        T.bodyRotY = lerp(0, 0.34, k);
        T.bodyRotZ = lerp(0, -0.18, k);
        T.spineRotX = -0.10;
        T.headRotX = -0.34;
        T.headRotY = -0.28 * k;
        T.hipLX = lerp(0.55, 1.38, k); T.kneeLX = lerp(-0.35, -0.08, k); T.footLX = 0.24;
        T.hipRX = lerp(0.40, 1.24, k); T.kneeRX = lerp(-0.35, -0.10, k); T.footRX = 0.22;
        T.shRX = lerp(0.1, -1.16, k); T.shRZ = 0.40; T.elRX = 0.08;
        T.shLX = lerp(0.5, 1.06, k); T.shLZ = -0.58; T.elLX = 0.52;
        T.bracerGlintR = 1.0;
        T.bracerGlintL = 0;
      } else if (p < 0.72) {
        const k = smoother((p - 0.30) / 0.42);
        T.bodyY = 0.78 + Math.sin(k * PI) * 0.05;
        T.bodyRotX = lerp(0.66, 0.48, k);
        T.bodyRotY = lerp(0.34, -0.34, k);
        T.bodyRotZ = lerp(-0.18, 0.18, k);
        T.spineRotX = -0.10;
        T.headRotX = -0.28;
        T.headRotY = lerp(-0.28, 0.26, k);
        T.hipLX = lerp(1.38, 1.22, k); T.kneeLX = lerp(-0.08, -0.14, k);
        T.hipRX = lerp(1.24, 1.40, k); T.kneeRX = lerp(-0.10, -0.08, k);
        T.shRX = lerp(-1.16, 1.10, k); T.shRZ = lerp(0.40, 0.52, k); T.elRX = lerp(0.08, 0.54, k);
        T.shLX = lerp(1.06, -1.18, k); T.shLZ = lerp(-0.58, -0.40, k); T.elLX = lerp(0.52, 0.08, k);
        T.bracerGlintR = Math.max(0, 1 - k * 2.2);
        T.bracerGlintL = clamp((k - 0.22) * 1.9, 0, 1);
      } else {
        const k = smooth((p - 0.72) / 0.28);
        T.bodyY = lerp(0.78, 0.74, k);
        T.bodyRotX = lerp(0.48, -0.12, k);
        T.bodyRotY = lerp(-0.34, 0, k);
        T.bodyRotZ = lerp(0.18, 0, k);
        T.spineRotX = -0.64;
        T.headRotX = 0.52;
        T.shLX = lerp(-1.18, 0.64, k); T.shLZ = -0.20; T.elLX = 0.45;
        T.shRX = lerp(1.10, 0.18, k); T.shRZ = 0.20; T.elRX = 0.65;
        T.hipLX = lerp(1.22, 0.64, k); T.kneeLX = lerp(-0.14, -1.12, k);
        T.hipRX = lerp(1.40, 0.92, k); T.kneeRX = lerp(-0.08, -1.36, k);
      }
      return true;
    }

    return false;
  }

  _applyPoseToJoints(speedRatio, fallSev = 0, t = 0, desyncTimer = 0) {
    const P = this._p;

    const jitterX = desyncTimer > 0 ? Math.sin(t * 78) * 0.045 * clamp(desyncTimer * 2, 0, 1) : 0;
    this.bodyRoot.position.set(P.bodyX + jitterX, P.bodyY, P.bodyZ);
    this.bodyRoot.rotation.set(P.bodyRotX, P.bodyRotY, P.bodyRotZ);

    this.pelvisGroup.position.y = P.pelvisY;
    this.pelvisGroup.rotation.set(P.pelvisRotX, P.pelvisRotY, 0);

    this.spineGroup.rotation.set(P.spineRotX, P.spineRotY, P.spineRotZ);
    this.headGroup.rotation.set(P.headRotX, P.headRotY, P.headRotZ);

    // Arms
    this.armL.shoulder.rotation.set(P.shLX, P.shLY, P.shLZ);
    this.armL.elbow.rotation.set(P.elLX, 0, 0);

    this.armR.shoulder.rotation.set(P.shRX, P.shRY, P.shRZ);
    this.armR.elbow.rotation.set(P.elRX, 0, 0);

    // Legs
    this.legL.hip.rotation.set(P.hipLX, 0, P.hipLZ);
    this.legL.knee.rotation.set(P.kneeLX, 0, 0);
    this.legL.foot.rotation.set(P.footLX, 0, 0);

    this.legR.hip.rotation.set(P.hipRX, 0, P.hipRZ);
    this.legR.knee.rotation.set(P.kneeRX, 0, 0);
    this.legR.foot.rotation.set(P.footRX, 0, 0);

    // Fluttering Rear Bandana Tails (lift & whip upward during freefall!)
    if (this.bandanaTailL && this.bandanaTailR) {
      const flutterFreq = 7.5 + speedRatio * 6.0 + fallSev * 14.0;
      const liftUp = -0.18 - speedRatio * 0.22 - fallSev * 1.15;
      const amp = 0.14 + speedRatio * 0.16 + fallSev * 0.34;
      this.bandanaTailL.rotation.x = liftUp + Math.sin(t * flutterFreq) * amp;
      this.bandanaTailL.rotation.y = -0.26 + Math.cos(t * flutterFreq * 0.85) * (0.12 + fallSev * 0.22);
      this.bandanaTailR.rotation.x = liftUp + Math.cos(t * flutterFreq * 1.07 + 1.1) * amp;
      this.bandanaTailR.rotation.y = 0.28 + Math.sin(t * flutterFreq * 0.92 + 0.7) * (0.12 + fallSev * 0.22);
    }

    // Dynamic Split-Hip Panels (automatically clear moving thighs & flare wide off the baboon rump!)
    const windLift = speedRatio * 0.28 + fallSev * 0.72;
    const flClear = Math.max(0, P.hipLX) * 0.55;
    const frClear = Math.max(0, P.hipRX) * 0.55;
    const blClear = Math.max(0, -P.hipLX) * 0.45;
    const brClear = Math.max(0, -P.hipRX) * 0.45;

    this.coattails.frontL.rotation.x = 0.18 + flClear;
    this.coattails.frontL.rotation.z = -0.10 - flClear * 0.16;
    this.coattails.frontR.rotation.x = 0.18 + frClear;
    this.coattails.frontR.rotation.z = 0.10 + frClear * 0.16;

    this.coattails.backL.rotation.x = -0.14 - windLift - blClear;
    this.coattails.backL.rotation.z = -0.22 - windLift * 0.18;
    this.coattails.backR.rotation.x = -0.14 - windLift - brClear;
    this.coattails.backR.rotation.z = 0.22 + windLift * 0.18;
  }

  /**
   * Drives the iconic 7-segment Papio Baboon "BROKEN-ARCH" (Inverted-J) Tail!
   * Note: tail segments extend along +Z, so rx < 0 shoots SHARPLY UPWARD (+Y),
   * and rx > 0 kinks/arches dramatically DOWNWARD (-Y) into the unmistakable baboon hook!
   */
  _updateBaboonTail(state, p, runCycle, speedRatio, t, fallSev = 0, vy = 0) {
    // Seg 0..1 shoot sharply UP (+56° -> +69°), Seg 2..6 kink boldly DOWNWARD in an inverted-J hook!
    const basePitch = [-0.98, -0.22, 0.68, 0.72, 0.52, 0.32, 0.18];
    const segs = this.tailSegs;

    for (let i = 0; i < segs.length; i++) {
      const f = i / 6;
      let rx = basePitch[i];
      let ry = 0;

      if (state === 'idle') {
        rx += Math.sin(t * 2.2 - f * 1.8) * 0.08;
        ry = Math.sin(t * 1.75 - f * 2.1) * (0.14 + f * 0.14);
      } else if (state === 'run' || state === 'sprint') {
        const stretch = state === 'sprint' ? 0.30 : 0.18;
        rx = lerp(basePitch[i], basePitch[i] * 0.72, stretch) + Math.sin(runCycle - f * 1.8) * (0.12 + f * 0.08);
        ry = Math.cos(runCycle - f * 2.0) * (0.20 + speedRatio * 0.10);
      } else if (state === 'fall') {
        // Stage 1: poised arch -> Stage 2: lifted higher for landing-spotter balance ->
        // Stage 3: whipping frantically straight UPWARD in roaring updraft!
        const s2 = smooth(clamp(Math.max((-vy - 3) / 8, fallSev / 0.55), 0, 1));
        const s3 = smooth(clamp(Math.max((-vy - 11) / 8, (fallSev - 0.55) / 0.45), 0, 1));
        const stage2Rx = lerp(basePitch[i] * 0.9, basePitch[i] * 0.52 - 0.16 * (1 - f), s2);
        const straightUpRx = i === 0 ? -1.32 : (i === 1 ? -0.34 : -0.06);
        rx = lerp(stage2Rx, straightUpRx, s3) + Math.sin(t * (7 + s3 * 16) - f * 2.8) * (0.10 + s3 * 0.24 * (0.3 + f));
        ry = Math.cos(t * (6 + s3 * 15) - f * 2.6) * (0.16 + s3 * 0.42 * (0.3 + f));
      } else if (state === 'kong' || state === 'thief' || state === 'leap_of_faith') {
        rx = lerp(basePitch[i] * 0.45, -0.12 + f * 0.22, 0.55) + Math.sin(t * 14 - f * 2.8) * 0.08;
        ry = Math.sin(t * 11 - f * 2.5) * 0.12;
      } else if (state === 'reverse' || state === 'cork') {
        const whip = Math.sin(p * PI);
        rx = basePitch[i] * 0.65 + Math.cos(p * TAU - f * 1.5) * 0.28 * whip;
        ry = (state === 'cork' ? -0.52 : 0.56) * whip * (0.45 + f * 0.85);
      } else if (state === 'frontflip' || state === 'sideflip' || state === 'gainer') {
        const sign = state === 'frontflip' ? 1 : -1;
        rx = basePitch[i] * 0.62 + sign * (0.26 + f * 0.16) * Math.sin(p * PI);
        ry = state === 'sideflip' ? Math.sin(p * PI) * 0.45 : Math.sin(t * 9 - f) * 0.14;
      } else if (state === 'synchronize' || state === 'victory_salute') {
        // Regal perched / saluting baboon broken-arch swaying proudly in warm canyon wind!
        rx = basePitch[i] * 0.96 + Math.sin(t * 3.6 - f * 2.1) * 0.10;
        ry = 0.22 + Math.sin(t * 2.8 - f * 2.4) * 0.26;
      } else {
        rx = basePitch[i] * 0.82 + Math.sin(t * 6.0 - f * 2.0) * 0.11;
        ry = Math.sin(t * 4.8 - f * 2.0) * 0.18;
      }

      segs[i].rotation.x = rx;
      segs[i].rotation.y = ry;
    }
  }

  /**
   * Canopy Sight hero pop, gold bracer vault glint, translucent Spirit Rewind shimmer, and Corkscrew aura!
   */
  _updateMaterialsAndAura(state, p, t, ev, invulnTimer, desyncTimer = 0) {
    const C = this._col;

    // 1. Glowing Eyes: Warm Sun-Amber -> Luminous Canopy Sight Jade (#2ee6a6)!
    this.matEyeGlow.color.lerpColors(C.eyeAmber, C.eyeCyan, ev);
    this.matEyeGlow.emissive.lerpColors(C.eyeAmberEm, C.eyeCyan, ev);
    this.matEyeGlow.emissiveIntensity = lerp(1.5, 2.8, ev) + Math.sin(t * 6) * 0.12;

    // 2. Woven Charcoal-Terracotta Cloth & Sunset-Amber Traveler Scarf Pop in Canopy Sight
    this.matIvory.color.lerpColors(C.ivoryBase, C.ivoryEV, ev * 0.85);
    this.matIvory.emissive.lerpColors(C.ivoryEmOff, C.ivoryEmEV, ev);
    this.matIvory.emissiveIntensity = ev * 0.46;

    this.matCapeOuter.emissive.lerpColors(C.ivoryEmOff, C.ivoryEmEV, ev * 0.85);
    this.matCapeOuter.emissiveIntensity = ev * 0.42;

    // 3. Sunset Terracotta Trim & Flowing Ribbons
    this.matCrimson.color.lerpColors(C.crimsonBase, C.crimsonEV, ev * 0.65);
    this.matCrimson.emissive.lerpColors(C.crimsonEmOff, C.crimsonEmEV, ev);
    this.matCrimson.emissiveIntensity = 0.18 + ev * 0.50;

    this.matSashRibbon.emissive.copy(this.matCrimson.emissive);
    this.matSashRibbon.emissiveIntensity = 0.12 + ev * 0.48;

    // 4. Fur & Massive Shaggy Mane Subtle Moonlit-Emerald Shift in Canopy Sight!
    this.matFur.color.lerpColors(C.furBase, C.furEV, ev * 0.68);
    this.matFur.emissive.lerpColors(C.furEmOff, C.furEmEV, ev);
    this.matFur.emissiveIntensity = ev * 0.34;

    this.matMane.emissive.lerpColors(C.furEmOff, C.furEmEV, ev);
    this.matMane.emissiveIntensity = ev * 0.28;
    this.matManeLight.emissive.lerpColors(C.furEmOff, C.ivoryEmEV, ev * 0.45);
    this.matManeLight.emissiveIntensity = ev * 0.34;

    // 5. Burnished Sun-Gold Trim, Medallion & Vault Bracer Glint!
    const saluteBoost = state === 'victory_salute' ? 0.35 + 0.15 * Math.sin(t * 4.5) : 0;
    this.matGold.color.lerpColors(C.goldBase, C.goldEV, ev * 0.55);
    this.matGold.emissive.lerpColors(C.goldEmOff, C.goldEmEV, ev);
    this.matGold.emissiveIntensity = 0.28 + ev * 0.65 + saluteBoost;

    const gL = clamp(this._p.bracerGlintL, 0, 1);
    const gR = clamp(this._p.bracerGlintR, 0, 1);
    this.matBracerGoldL.color.copy(this.matGold.color);
    this.matBracerGoldL.emissive.lerpColors(this.matGold.emissive, C.goldEmGlint, gL);
    this.matBracerGoldL.emissiveIntensity = this.matGold.emissiveIntensity + gL * 2.2;

    this.matBracerGoldR.color.copy(this.matGold.color);
    this.matBracerGoldR.emissive.lerpColors(this.matGold.emissive, C.goldEmGlint, gR);
    this.matBracerGoldR.emissiveIntensity = this.matGold.emissiveIntensity + gR * 2.2;

    // 6. Brief Translucent Jade-Coral Spirit Rewind Shimmer (`player.desyncTimer > 0` or `state === 'desync'`)
    const isDesync = desyncTimer > 0 || state === 'desync';
    if (isDesync && this._dissolveMats) {
      const flicker = 0.5 + 0.5 * Math.sin(t * 44);
      const op = clamp(0.28 + flicker * 0.44, 0.22, 0.80);
      for (let i = 0; i < this._dissolveMats.length; i++) {
        const m = this._dissolveMats[i];
        m.transparent = true;
        m.opacity = op;
        m.depthWrite = false;
      }
      this._desyncActive = true;
      const glitchCol = flicker > 0.5 ? C.eyeCyan : C.desyncCrimson;
      this.matIvory.emissive.lerp(glitchCol, 0.85);
      this.matIvory.emissiveIntensity = 1.45;
      this.matFur.emissive.lerp(glitchCol, 0.72);
      this.matFur.emissiveIntensity = 1.15;
    } else if (this._desyncActive && this._dissolveMats) {
      for (let i = 0; i < this._dissolveMats.length; i++) {
        const m = this._dissolveMats[i];
        m.transparent = false;
        m.opacity = 1.0;
        m.depthWrite = true;
      }
      this._desyncActive = false;
    }

    // Invulnerability spirit-jade shimmer
    if (invulnTimer > 0 && !isDesync) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 36);
      this.matIvory.emissive.lerp(C.eyeCyan, pulse * 0.65);
      this.matIvory.emissiveIntensity = Math.max(this.matIvory.emissiveIntensity, pulse * 1.15);
    }

    // 7. Corkscrew Glowing Solar-Jade Aura Ring (plus subtle Canopy Sight & Rewind shimmer!)
    const corkStrength = state === 'cork' ? Math.sin(p * PI) : 0;
    const evRing = ev * 0.24;
    const desyncRing = isDesync ? 0.72 : 0;
    const auraAlpha = Math.max(corkStrength * 0.96, evRing, desyncRing);

    if (auraAlpha > 0.02) {
      this.corkAuraGroup.visible = true;
      this.matAuraCyan.opacity = auraAlpha;
      this.matAuraGold.opacity = Math.max(corkStrength * 0.88, evRing * 0.55, desyncRing * 0.6);
      const scale = state === 'cork' ? 1.12 + corkStrength * 0.42 : (isDesync ? 1.16 : 1.04 + Math.sin(t * 3.5) * 0.04);
      this.corkAuraGroup.scale.setScalar(scale);
      this._auraRingCyan.rotation.z = t * (state === 'cork' ? 12.5 : (isDesync ? 15.0 : 1.8));
      this._auraRingGold.rotation.z = -t * (state === 'cork' ? 10.6 : (isDesync ? -12.0 : 1.4));
      for (let i = 0; i < this._auraShards.length; i++) {
        const ang = t * (state === 'cork' ? 9.4 : (isDesync ? 11.0 : 1.6)) + (i * TAU) / this._auraShards.length;
        const rad = 0.72;
        this._auraShards[i].position.set(
          Math.cos(ang) * rad,
          Math.sin(ang * 2) * 0.34,
          Math.sin(ang) * rad
        );
        this._auraShards[i].rotation.y = ang * 2;
      }
    } else {
      this.corkAuraGroup.visible = false;
    }
  }

  /**
   * Steps real-time world-space Verlet 3D cloth chains and rebuilds Sunset-Amber traveler scarf & twin ribbons!
   */
  _updateWorldCloth(player, state, p, dt, t, fallSev = 0) {
    this.anchorCapeC.getWorldPosition(this._wCapeC);
    this.anchorCapeL.getWorldPosition(this._wCapeL);
    this.anchorCapeR.getWorldPosition(this._wCapeR);
    this.anchorSashL.getWorldPosition(this._wSashL);
    this.anchorSashR.getWorldPosition(this._wSashR);

    // Auto-snap on sudden teleports/respawns (zero stretched triangles!)
    if (this._wCapeC.distanceToSquared(this._lastAnchor) > 12.25) {
      this.reset(player.x, player.y, player.z);
      return;
    }
    this._lastAnchor.copy(this._wCapeC);

    const yaw = safeNum(player.yaw, 0);
    const backX = Math.sin(yaw);
    const backZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const vx = safeNum(player.vx, 0);
    const vy = safeNum(player.vy, 0);
    const vz = safeNum(player.vz, 0);

    let windX = backX * 4.2 - vx * 0.55;
    let windY = -vy * 0.24;
    let windZ = backZ * 4.2 - vz * 0.55;
    let gravity = -11.5;
    let waveAmp = 4.6;
    let waveFreq = 7.4;
    let swirl = 0;

    if (state === 'synchronize' || state === 'victory_salute') {
      const gust = (state === 'victory_salute' ? 10.4 : 11.5) + Math.sin(t * 2.2) * 3.6;
      windX = backX * gust + rightX * 3.4;
      windZ = backZ * gust + rightZ * 3.4;
      windY = 2.4 + Math.cos(t * 3.4) * 1.5;
      gravity = -5.2;
      waveAmp = 9.2;
      waveFreq = 10.0;
    } else if (state === 'fall') {
      // Multi-Stage Falling Cloth Physics:
      // Stage 1: Weightless gentle float -> Stage 2: Streaming cleanly UPWARD past shaggy mane ->
      // Stage 3: Roaring vertical updraft flapping scarf & ribbons wildly overhead!
      const s2 = smooth(clamp(Math.max((-vy - 3) / 8, fallSev / 0.55), 0, 1));
      const s3 = smooth(clamp(Math.max((-vy - 11) / 8, (fallSev - 0.55) / 0.45), 0, 1));
      windX = backX * lerp(3.4, 2.2, s3) - vx * 0.42;
      windZ = backZ * lerp(3.4, 2.2, s3) - vz * 0.42;
      windY = lerp(2.2, 16.5, s2) + s3 * 16.5;
      gravity = lerp(-4.2, -1.8, s3);
      waveAmp = lerp(4.2, 10.5, s2) + s3 * 6.5;
      waveFreq = lerp(6.8, 12.8, s2) + s3 * 8.5;
    } else if (state === 'leap_of_faith') {
      windX = backX * 4.5 - vx * 0.4;
      windZ = backZ * 4.5 - vz * 0.4;
      windY = 18.5;
      gravity = -3.2;
      waveAmp = 10.5;
      waveFreq = 13.5;
    } else if (state === 'cork') {
      swirl = 18.5;
      gravity = -5.2;
      waveAmp = 9.8;
      waveFreq = 13.5;
    } else if (state === 'sideflip') {
      const sDir = safeNum(player.sideflipDir, 1) >= 0 ? 1 : -1;
      swirl = sDir * 14.5;
      windX += rightX * sDir * 7.2 * Math.cos(p * TAU);
      windZ += rightZ * sDir * 7.2 * Math.cos(p * TAU);
      gravity = -5.8;
      waveAmp = 9.2;
      waveFreq = 11.8;
    } else if (state === 'reverse') {
      swirl = -16.5;
      windY += 5.2 * Math.sin(p * PI);
      gravity = -6.2;
      waveAmp = 10.2;
      waveFreq = 11.8;
    } else if (state === 'gainer') {
      windX = backX * 11.5 - vx * 0.65;
      windZ = backZ * 11.5 - vz * 0.65;
      windY = 6.5 * Math.sin(p * PI) - vy * 0.18;
      gravity = -4.5;
      waveAmp = 11.0;
      waveFreq = 10.5;
    } else if (state === 'kong' || state === 'thief') {
      const speedMult = state === 'thief' ? 1.28 : 1.05;
      windX = backX * (10.2 * speedMult) - vx * 0.7;
      windZ = backZ * (10.2 * speedMult) - vz * 0.7;
      windY += state === 'kong' ? 2.4 : 0.8;
      gravity = -7.2;
      waveAmp = 9.2;
      waveFreq = 13.0;
    } else if (state === 'sprint' || state === 'run') {
      const mult = state === 'sprint' ? 1.35 : 1.0;
      windX = backX * (6.2 * mult) - vx * 0.5;
      windZ = backZ * (6.2 * mult) - vz * 0.5;
      waveAmp = 6.8 * mult;
      waveFreq = 9.6 * mult;
    }

    const floorY = safeNum(player.y, 0) + 0.08;
    const stepChain = (chain, anchor, phase, windScale, gravScale, sideBias) => {
      const nodes = chain.nodes;
      const dt2 = dt * dt;
      const dampFactor = 0.90;

      nodes[0].pos.copy(anchor);
      nodes[0].prev.copy(anchor);

      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        const frac = i / (nodes.length - 1);

        const velX = (n.pos.x - n.prev.x) * dampFactor;
        const velY = (n.pos.y - n.prev.y) * dampFactor;
        const velZ = (n.pos.z - n.prev.z) * dampFactor;

        n.prev.copy(n.pos);

        const wave = Math.sin(t * waveFreq - i * 0.72 + phase) * waveAmp * frac;
        const liftWave = Math.cos(t * waveFreq * 0.78 - i * 0.55 + phase) * waveAmp * 0.28 * frac;

        let sx = 0;
        let sz = 0;
        if (Math.abs(swirl) > 0.01) {
          const rx = n.pos.x - anchor.x;
          const rz = n.pos.z - anchor.z;
          sx = -rz * swirl;
          sz = rx * swirl;
        }

        const ax = windX * windScale + rightX * (wave + sideBias * 1.4) + sx;
        const ay = gravity * gravScale + windY * windScale + liftWave;
        const az = windZ * windScale + rightZ * (wave + sideBias * 1.4) + sz;

        n.pos.x += velX + ax * dt2;
        n.pos.y += velY + ay * dt2;
        n.pos.z += velZ + az * dt2;

        if (player.grounded && n.pos.y < floorY) {
          n.pos.y = floorY;
        }
      }

      const segLen = chain.segLen;
      for (let iter = 0; iter < 4; iter++) {
        nodes[0].pos.copy(anchor);
        for (let i = 1; i < nodes.length; i++) {
          const a = nodes[i - 1].pos;
          const b = nodes[i].pos;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dz = b.z - a.z;
          const d = Math.hypot(dx, dy, dz) || 0.0001;
          const diff = (d - segLen) / d;
          if (i === 1) {
            b.x -= dx * diff;
            b.y -= dy * diff;
            b.z -= dz * diff;
          } else {
            const half = diff * 0.5;
            a.x += dx * half;
            a.y += dy * half;
            a.z += dz * half;
            b.x -= dx * half;
            b.y -= dy * half;
            b.z -= dz * half;
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const p3 = nodes[i].pos;
        if (!Number.isFinite(p3.x) || !Number.isFinite(p3.y) || !Number.isFinite(p3.z)) {
          p3.copy(anchor);
          nodes[i].prev.copy(anchor);
        }
      }
    };

    // Slight left bias keeps the cropped Ezio shoulder mantle draping off the left shoulder,
    // leaving the center/right hunched shaggy mane, warm rump cue & broken-arch tail 100% unobstructed!
    stepChain(this.capeChain, this._wCapeC, 0.0, 1.0, 0.92, -0.85);
    stepChain(this.sashLChain, this._wSashL, 1.85, 1.18, 0.85, -1.1);
    stepChain(this.sashRChain, this._wSashR, 3.35, 1.06, 0.92, 1.1);

    this._rebuildClothMeshes(yaw, state, t);
  }

  _rebuildClothMeshes(yaw, state, t) {
    const rightRef = this._vRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const tan = this._vTangent;
    const side = this._vSide;
    const norm = this._vNorm;

    // 1. Rebuild Cropped Agile Left-Shoulder Assassin Mantle Geometry (sleeker so baboon back & tail pop!)
    const capePos = this.capeGeo.attributes.position.array;
    const capeNodes = this.capeChain.nodes;
    const nCape = capeNodes.length;

    const shSide = this._vA.subVectors(this._wCapeR, this._wCapeL);
    const shHalfW = clamp(shSide.length() * 0.48, 0.12, 0.165);
    if (shSide.lengthSq() > 0.0001) shSide.normalize();
    else shSide.copy(rightRef);

    for (let i = 0; i < nCape; i++) {
      const f = i / (nCape - 1);
      const curr = capeNodes[i].pos;
      if (i === 0) tan.subVectors(capeNodes[1].pos, curr);
      else if (i === nCape - 1) tan.subVectors(curr, capeNodes[i - 1].pos);
      else tan.subVectors(capeNodes[i + 1].pos, capeNodes[i - 1].pos);
      if (tan.lengthSq() < 1e-6) tan.set(0, -1, 0);
      else tan.normalize();

      norm.crossVectors(tan, shSide);
      if (norm.lengthSq() < 1e-5) norm.set(0, 1, 0);
      else norm.normalize();
      side.crossVectors(norm, tan).normalize();

      // Sleek cropped Ezio shoulder-mantle profile: drapes stylishly off left shoulder to sharp V-tip!
      let halfW;
      if (f < 0.50) {
        halfW = lerp(shHalfW, 0.195, smooth(f / 0.50));
      } else {
        halfW = lerp(0.195, 0.014, Math.pow((f - 0.50) / 0.50, 1.25));
      }

      const bow = (0.020 + Math.sin(t * 7 - i * 0.6) * 0.010) * Math.sin(f * PI);

      const baseIdx = i * 9;
      capePos[baseIdx + 0] = curr.x - side.x * halfW;
      capePos[baseIdx + 1] = curr.y - side.y * halfW;
      capePos[baseIdx + 2] = curr.z - side.z * halfW;
      capePos[baseIdx + 3] = curr.x + norm.x * bow;
      capePos[baseIdx + 4] = curr.y + norm.y * bow;
      capePos[baseIdx + 5] = curr.z + norm.z * bow;
      capePos[baseIdx + 6] = curr.x + side.x * halfW;
      capePos[baseIdx + 7] = curr.y + side.y * halfW;
      capePos[baseIdx + 8] = curr.z + side.z * halfW;
    }
    this.capeGeo.attributes.position.needsUpdate = true;
    this.capeGeo.computeVertexNormals();

    // 2. Rebuild Twin Crimson Silk Waist Sashes (2-Column Ribbons with subtle twist!)
    const rebuildSash = (chain, geo, maxHalfW, twistPhase) => {
      const arr = geo.attributes.position.array;
      const nodes = chain.nodes;
      const count = nodes.length;
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1);
        const curr = nodes[i].pos;
        if (i === 0) tan.subVectors(nodes[1].pos, curr);
        else if (i === count - 1) tan.subVectors(curr, nodes[i - 1].pos);
        else tan.subVectors(nodes[i + 1].pos, nodes[i - 1].pos);
        if (tan.lengthSq() < 1e-6) tan.set(0, -1, 0);
        else tan.normalize();

        // Twist ribbon gracefully along length so light catches the crimson silk!
        const tw = Math.sin(t * 5.2 - i * 0.65 + twistPhase) * 0.55 * f;
        norm.crossVectors(tan, rightRef);
        if (norm.lengthSq() < 1e-5) norm.set(0, 1, 0);
        else norm.normalize();
        side.crossVectors(norm, tan).normalize();

        const cs = Math.cos(tw);
        const sn = Math.sin(tw);
        const sx = side.x * cs + norm.x * sn;
        const sy = side.y * cs + norm.y * sn;
        const sz = side.z * cs + norm.z * sn;

        const halfW = f < 0.78
          ? lerp(maxHalfW * 0.85, maxHalfW, f / 0.78)
          : lerp(maxHalfW, 0.008, (f - 0.78) / 0.22);

        const idx = i * 6;
        arr[idx + 0] = curr.x - sx * halfW;
        arr[idx + 1] = curr.y - sy * halfW;
        arr[idx + 2] = curr.z - sz * halfW;
        arr[idx + 3] = curr.x + sx * halfW;
        arr[idx + 4] = curr.y + sy * halfW;
        arr[idx + 5] = curr.z + sz * halfW;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    };

    rebuildSash(this.sashLChain, this.sashLGeo, 0.052, 0.4);
    rebuildSash(this.sashRChain, this.sashRGeo, 0.044, 2.1);
  }

  /**
   * Returns exact world-space anchor points for VFX3D motion-trail ribbons!
   * Returns freshly cloned Vector3s so callers can safely store trail history points.
   */
  getAnchorPoints() {
    this.group.updateWorldMatrix(true, true);

    this.anchorChest.getWorldPosition(this._wChest);
    this.armL.anchor.getWorldPosition(this._wHandL);
    this.armR.anchor.getWorldPosition(this._wHandR);
    this.legL.anchor.getWorldPosition(this._wFootL);
    this.legR.anchor.getWorldPosition(this._wFootR);

    const lastSashNode = this.sashLChain.nodes[this.sashLChain.nodes.length - 1];
    const sashTip = lastSashNode ? lastSashNode.pos.clone() : this._wChest.clone();

    return {
      chest: this._wChest.clone(),
      handL: this._wHandL.clone(),
      handR: this._wHandR.clone(),
      footL: this._wFootL.clone(),
      footR: this._wFootR.clone(),
      sashTip
    };
  }
}

export default BaboonRig3D;
