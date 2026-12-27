/**
 * Creed of the Canopy 3D: Babuino — Sculptural Stylized-PBR 3D Baboon Assassin & Procedural Animator
 *
 * Exports:
 *   - BaboonRig3D: Articulated ~1.85m tall 3D Baboon Assassin (feet at local y=0, facing -Z),
 *     featuring custom sculpted anatomy, elongated baboon muzzle, glowing amber/cyan eyes,
 *     layered 3D shoulder mane, custom pointed Eagle-Beak ivory hood with crimson inner lining
 *     & metallic gold-filigree trim, split-coattail Assassin tunic, leather bandolier & brass
 *     Assassin Crest buckle, leather/gold bracers with vault glint, 7-segment articulated curved
 *     baboon tail, real-time world-space Verlet 3D cape & twin crimson silk waist sashes,
 *     Eagle Vision hero pop, and distinct 3D biomechanical choreography for all 20 states.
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

  // 1. Olive-Russet Primate Fur Diffuse & Bump
  const furMap = makeCanvas(256, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#785a39');
    grad.addColorStop(0.5, '#5b4229');
    grad.addColorStop(1, '#46311e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1600; i++) {
      const x = hash(i * 1.13) * w;
      const y = hash(i * 2.37) * h;
      const len = 8 + hash(i * 3.71) * 18;
      const ang = (hash(i * 4.91) - 0.5) * 0.28;
      const tone = hash(i * 5.23);
      if (tone > 0.78) ctx.strokeStyle = 'rgba(182, 144, 92, 0.42)';
      else if (tone > 0.42) ctx.strokeStyle = 'rgba(116, 86, 52, 0.46)';
      else ctx.strokeStyle = 'rgba(46, 31, 18, 0.48)';
      ctx.lineWidth = 1.2 + hash(i * 6.17) * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
      ctx.stroke();
    }
  }, 2, 2, true);

  const furBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = hash(i * 1.73) * w;
      const y = hash(i * 2.89) * h;
      const len = 7 + hash(i * 3.41) * 16;
      const v = Math.floor(80 + hash(i * 5.19) * 145);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash(i * 6.31) - 0.5) * 3, y + len);
      ctx.stroke();
    }
  }, 2, 2, false);

  // 2. Assassin Ivory Linen Weave
  const ivoryMap = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f5efe0';
    ctx.fillRect(0, 0, w, h);
    // Subtle diagonal herringbone linen weave
    ctx.strokeStyle = 'rgba(190, 176, 150, 0.26)';
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.4, h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.35)';
    for (let y = 0; y < h; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Subtle sunlit warmth variation
    for (let i = 0; i < 120; i++) {
      const x = hash(i * 7.1) * w;
      const y = hash(i * 8.3) * h;
      ctx.fillStyle = hash(i * 9.7) > 0.5 ? 'rgba(220, 206, 178, 0.14)' : 'rgba(255, 253, 245, 0.16)';
      ctx.fillRect(x, y, 18, 4);
    }
  }, 2, 2, true);

  const ivoryBump = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9a9a9a';
    ctx.lineWidth = 1;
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

  // 3. Pointed Assassin Cape Texture (Ivory linen center + crimson edge inset + gold filigree border!)
  const capeMap = makeCanvas(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fbf6ea');
    g.addColorStop(0.7, '#efe6d2');
    g.addColorStop(1, '#dfd2b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen cross-hatch
    ctx.strokeStyle = 'rgba(176, 162, 136, 0.22)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Crimson side trim stripes
    ctx.fillStyle = '#a81828';
    ctx.fillRect(8, 0, 10, h);
    ctx.fillRect(w - 18, 0, 10, h);

    // Metallic gold outer border trim
    ctx.fillStyle = '#dfa940';
    ctx.fillRect(0, 0, 8, h);
    ctx.fillRect(w - 8, 0, 8, h);
    ctx.fillRect(0, h - 18, w, 18);

    // Subtle Assassin chevron embroidery along lower cape
    ctx.strokeStyle = '#d9a23b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, h - 54);
    ctx.lineTo(w * 0.5, h - 22);
    ctx.lineTo(w - 28, h - 54);
    ctx.stroke();
  }, 1, 1, true);
  capeMap.wrapS = THREE.ClampToEdgeWrapping;
  capeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 4. Crimson Silk Texture (with subtle gold hem on sash tips)
  const crimsonMap = makeCanvas(128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#d62436');
    g.addColorStop(0.55, '#a81526');
    g.addColorStop(1, '#7a0e1b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 160, 150, 0.14)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 48, h);
      ctx.stroke();
    }
    // Gold filigree border at trailing sash tip
    ctx.fillStyle = '#e5b048';
    ctx.fillRect(0, h - 22, w, 10);
    ctx.fillRect(0, 0, 5, h);
    ctx.fillRect(w - 5, 0, 5, h);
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
    // Subtle saddle stitching along edges
    ctx.strokeStyle = 'rgba(180, 134, 72, 0.45)';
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

// ---------------------------------------------------------------------------
// Custom Sculptural Geometries (Pointed Eagle-Beak Hood & Gold Rim Curve)
// ---------------------------------------------------------------------------

/**
 * Builds the iconic Assassin's Creed Pointed Eagle-Beak Hood as a sculpted 3D surface
 * wrapping cleanly around the baboon's cranium and arching forward into a razor beak
 * above the brow ridge! Also returns the exact rim Curve3D points for the gold-filigree trim.
 */
function buildEagleHoodGeometry() {
  const segU = 28; // Around the perimeter from back-center -> left -> front beak -> right -> back-center
  const segV = 14; // From crown apex (0) down to hood rim & draped collar (1)

  const positions = [];
  const uvs = [];
  const indices = [];
  const frontRimPoints = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = crown apex, 1 = rim/edge
    const sinV = Math.sin(v * PI * 0.56);
    const cosV = Math.cos(v * PI * 0.56);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      // theta = 0 at front (-Z), ±PI at back (+Z)
      const theta = (u - 0.5) * TAU;
      const absT = Math.abs(theta);
      const frontFactor = Math.pow(Math.max(0, Math.cos(theta)), 2.2);
      const beakFocus = Math.exp(-Math.pow(theta / 0.34, 2));
      const sideFactor = Math.pow(Math.sin(absT), 1.6);
      const backFactor = Math.pow(Math.max(0, -Math.cos(theta)), 1.6);

      // Base dome radii (slightly generous so hood frames baboon head & cheek tufts cleanly)
      let rx = 0.185 * sinV;
      let rz = 0.205 * sinV;

      // Sculpted dorsal seam ridge along top-back to eagle-beak point
      const dorsalCrest = Math.exp(-Math.pow(theta / 0.24, 2)) * 0.022 * Math.sin(v * PI);

      // Iconic forward Eagle-Beak projection at the brow!
      const beakExtendZ = beakFocus * Math.pow(v, 1.35) * 0.175;
      const beakDipY = -beakFocus * Math.pow(v, 2.2) * 0.055;

      // Side cheek-drape flare & shoulder collar flare at back
      const cheekFlareX = sideFactor * Math.pow(v, 1.8) * 0.036;
      const backDrapeZ = backFactor * Math.pow(v, 1.5) * 0.055;

      let x = Math.sin(theta) * (rx + cheekFlareX);
      let z = -Math.cos(theta) * rz - beakExtendZ + backDrapeZ;

      // Height profile: crown at +0.29, dipping gracefully at front beak (+0.075),
      // lower along cheeks (-0.11) and back collar (-0.14)
      const baseDropY = 0.285 * cosV - 0.035;
      const frontLiftY = frontFactor * Math.pow(v, 1.15) * 0.135;
      const sideBackDropY = (sideFactor * 0.095 + backFactor * 0.12) * Math.pow(v, 1.5);
      let y = baseDropY + frontLiftY + beakDipY - sideBackDropY + dorsalCrest;

      // Subtle organic cloth folds along sides
      const fold = Math.sin(theta * 5) * 0.006 * v * sideFactor;
      x += Math.sin(theta) * fold;
      z += -Math.cos(theta) * fold;

      positions.push(x, y, z);
      uvs.push(u, v);

      // Capture front & cheek rim curve for metallic gold-filigree trim tube
      if (iv === segV && absT <= PI * 0.68) {
        frontRimPoints.push(new THREE.Vector3(x, y, z));
      }
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      // Winding oriented outward: (b - a) x (c - a) points radially away from head center!
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const hoodGeo = new THREE.BufferGeometry();
  hoodGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  hoodGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  hoodGeo.setIndex(indices);
  hoodGeo.computeVertexNormals();

  // Gold filigree rim trim along front eagle-beak opening
  let trimGeo = null;
  if (frontRimPoints.length >= 4) {
    const curve = new THREE.CatmullRomCurve3(frontRimPoints, false, 'centripetal', 0.45);
    trimGeo = new THREE.TubeGeometry(curve, 32, 0.011, 7, false);
  }

  return { hoodGeo, trimGeo };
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
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'BaboonAssassin3D';

    // World-space cloth container (added directly to scene so cape & sashes flow in world space!)
    this.worldClothGroup = new THREE.Group();
    this.worldClothGroup.name = 'BaboonWorldCloth3D';

    this._tex = createProceduralTextures();
    this._time = 0;
    this._initialized = false;
    this._prevState = 'idle';
    this._leapTimer = 0;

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

    // Base & Eagle Vision reference colors
    this._col = {
      eyeAmber: new THREE.Color('#ffb82e'),
      eyeAmberEm: new THREE.Color('#ff9b12'),
      eyeCyan: new THREE.Color('#38f6ff'),
      ivoryBase: new THREE.Color('#f7f1e3'),
      ivoryEV: new THREE.Color('#eaf8ff'),
      ivoryEmOff: new THREE.Color('#000000'),
      ivoryEmEV: new THREE.Color('#1ea9d6'),
      crimsonBase: new THREE.Color('#c41b2e'),
      crimsonEV: new THREE.Color('#e82c58'),
      crimsonEmOff: new THREE.Color('#1a0205'),
      crimsonEmEV: new THREE.Color('#5a0b24'),
      goldBase: new THREE.Color('#e4b044'),
      goldEV: new THREE.Color('#ffe88a'),
      goldEmOff: new THREE.Color('#241604'),
      goldEmGlint: new THREE.Color('#ffcf54'),
      goldEmEV: new THREE.Color('#32b8d8'),
      furBase: new THREE.Color('#6b4f32'),
      furEV: new THREE.Color('#38527a'),
      furEmOff: new THREE.Color('#000000'),
      furEmEV: new THREE.Color('#0e2f52')
    };

    this._buildMaterials();
    this._buildRig();
    this._buildWorldCloth();
    this._initPoseState();

    this.reset(0, 0, 0);
  }

  _buildMaterials() {
    const t = this._tex;

    this.matFur = new THREE.MeshStandardMaterial({
      color: 0x765838,
      map: t.furMap,
      bumpMap: t.furBump,
      bumpScale: 0.018,
      roughness: 0.84,
      metalness: 0.04
    });

    this.matMane = new THREE.MeshStandardMaterial({
      color: 0x5c4227,
      map: t.furMap,
      bumpMap: t.furBump,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.03
    });

    this.matFurDark = new THREE.MeshStandardMaterial({
      color: 0x3a2819,
      map: t.furMap,
      roughness: 0.88,
      metalness: 0.04
    });

    this.matMuzzle = new THREE.MeshStandardMaterial({
      color: 0xb18863,
      roughness: 0.68,
      metalness: 0.04
    });

    this.matNose = new THREE.MeshStandardMaterial({
      color: 0x241915,
      roughness: 0.42,
      metalness: 0.1
    });

    this.matSkin = new THREE.MeshStandardMaterial({
      color: 0x7f5d45,
      roughness: 0.72,
      metalness: 0.04
    });

    this.matEyeSocket = new THREE.MeshStandardMaterial({
      color: 0x160f0c,
      roughness: 0.9,
      metalness: 0.0
    });

    this.matEyeGlow = new THREE.MeshStandardMaterial({
      color: 0xffc640,
      emissive: 0xffa018,
      emissiveIntensity: 1.5,
      roughness: 0.12,
      metalness: 0.1
    });

    // Iconic Assassin Ivory Tunic & Hood
    this.matIvory = new THREE.MeshStandardMaterial({
      color: 0xf7f1e3,
      map: t.ivoryMap,
      bumpMap: t.ivoryBump,
      bumpScale: 0.008,
      roughness: 0.64,
      metalness: 0.04
    });

    // Deep Crimson Inner Hood Shadow Lining
    this.matHoodInner = new THREE.MeshStandardMaterial({
      color: 0x7a0d1a,
      emissive: 0x1f0307,
      emissiveIntensity: 0.35,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.BackSide
    });

    // Rich Assassin Crimson Silk
    this.matCrimson = new THREE.MeshStandardMaterial({
      color: 0xc41b2e,
      map: t.crimsonMap,
      roughness: 0.56,
      metalness: 0.08
    });

    // Distressed Espresso Leather (bandolier, belt, bracers, greaves)
    this.matLeather = new THREE.MeshStandardMaterial({
      color: 0x452b1e,
      map: t.leatherMap,
      bumpMap: t.leatherBump,
      bumpScale: 0.014,
      roughness: 0.62,
      metalness: 0.14
    });

    // Gleaming Burnished Gold / Brass Trim & Assassin Crest Buckle
    this.matGold = new THREE.MeshStandardMaterial({
      color: 0xe6b245,
      emissive: 0x261704,
      emissiveIntensity: 0.25,
      roughness: 0.26,
      metalness: 0.84
    });

    // Individual Left/Right Bracer Gold Plate Materials (for crisp vault hand-plant glint!)
    this.matBracerGoldL = this.matGold.clone();
    this.matBracerGoldR = this.matGold.clone();

    // Animus Cyan Jewel (in chest crest & Cork aura)
    this.matAnimusCyan = new THREE.MeshStandardMaterial({
      color: 0x62f8ff,
      emissive: 0x38f6ff,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      metalness: 0.2
    });

    // Dynamic World-Space Cloth Materials
    this.matCapeOuter = new THREE.MeshStandardMaterial({
      color: 0xf8f2e4,
      map: t.capeMap,
      bumpMap: t.ivoryBump,
      bumpScale: 0.008,
      roughness: 0.62,
      metalness: 0.05,
      side: THREE.FrontSide
    });

    this.matCapeInner = new THREE.MeshStandardMaterial({
      color: 0xa61324,
      map: t.crimsonMap,
      roughness: 0.68,
      metalness: 0.06,
      side: THREE.BackSide
    });

    this.matSashRibbon = new THREE.MeshStandardMaterial({
      color: 0xd01f33,
      map: t.crimsonMap,
      roughness: 0.52,
      metalness: 0.08,
      side: THREE.DoubleSide
    });

    // Subtle Additive Animus Corkscrew / Eagle Vision Aura Materials
    this.matAuraCyan = new THREE.MeshBasicMaterial({
      color: 0x38f6ff,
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
  }

  _buildRig() {
    // Center-of-mass pivot for clean 3D flips, barrel rolls, dives & twists
    this.bodyRoot = new THREE.Group();
    this.bodyRoot.position.set(0, 0.95, 0);
    this.bodyRoot.rotation.order = 'YXZ';
    this.group.add(this.bodyRoot);

    // =========================================================================
    // 1. PELVIS, WAIST SASH, SPLIT COATTAILS & 7-SEGMENT CURVED BABOON TAIL
    // =========================================================================
    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.set(0, -0.05, 0);
    this.bodyRoot.add(this.pelvisGroup);

    // Sculpted Pelvis & Hindquarters
    const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), this.matFurDark);
    pelvisMesh.scale.set(1.12, 0.85, 0.96);
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    this.pelvisGroup.add(pelvisMesh);

    // Sculpted Crimson Silk Waist Sash Wrap
    const sashWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.178, 0.19, 0.14, 16),
      this.matCrimson
    );
    sashWrap.position.y = 0.085;
    sashWrap.scale.set(1.06, 1.0, 0.92);
    sashWrap.castShadow = true;
    this.pelvisGroup.add(sashWrap);

    // Angled Leather Assassin Utility Belt over Sash
    const beltMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.184, 0.024, 8, 20),
      this.matLeather
    );
    beltMesh.rotation.x = PI * 0.5;
    beltMesh.rotation.y = 0.09;
    beltMesh.position.y = 0.115;
    beltMesh.scale.set(1.05, 0.92, 1.0);
    beltMesh.castShadow = true;
    this.pelvisGroup.add(beltMesh);

    // Golden Assassin Waist Clasp (Front Center)
    const waistClasp = new THREE.Group();
    waistClasp.position.set(0, 0.115, -0.178);
    const claspPlate = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), this.matGold);
    claspPlate.scale.set(1.1, 1.25, 0.35);
    waistClasp.add(claspPlate);
    const claspInlay = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), this.matCrimson);
    claspInlay.position.z = -0.012;
    claspInlay.scale.set(0.9, 1.1, 0.35);
    waistClasp.add(claspInlay);
    this.pelvisGroup.add(waistClasp);

    // 4 Hinged Split-Coattail Ivory Assassin Tunic Flaps (frontL, frontR, backL, backR)
    this.coattails = this._buildSplitCoattails();
    this.pelvisGroup.add(this.coattails.group);

    // Twin World-Space Crimson Sash Anchor Markers on Back-Left & Back-Right Waist
    this.anchorSashL = new THREE.Object3D();
    this.anchorSashL.position.set(-0.125, 0.075, 0.165);
    this.pelvisGroup.add(this.anchorSashL);

    this.anchorSashR = new THREE.Object3D();
    this.anchorSashR.position.set(0.115, 0.065, 0.172);
    this.pelvisGroup.add(this.anchorSashR);

    // 7-Segment Articulated 3D Curved Baboon Tail (`tailSegs[0..6]`)
    this.tailRoot = new THREE.Group();
    this.tailRoot.position.set(0, -0.01, 0.165);
    this.pelvisGroup.add(this.tailRoot);
    this.tailSegs = this._buildBaboonTail(this.tailRoot);

    // =========================================================================
    // 2. ARTICULATED MUSCULAR LEGS (hip -> thigh -> knee -> shin -> grasping foot)
    // =========================================================================
    this.legL = this._buildLeg(-1);
    this.legL.hip.position.set(-0.12, -0.025, 0);
    this.pelvisGroup.add(this.legL.hip);

    this.legR = this._buildLeg(1);
    this.legR.hip.position.set(0.12, -0.025, 0);
    this.pelvisGroup.add(this.legR.hip);

    // =========================================================================
    // 3. SPINE, MUSCULAR TORSO, IVORY TUNIC, BANDOLIER, BRASS CREST & SHOULDER MANE
    // =========================================================================
    this.spineGroup = new THREE.Group();
    this.spineGroup.position.set(0, 0.09, 0);
    this.pelvisGroup.add(this.spineGroup);

    // Chest anchor for VFX3D trails
    this.anchorChest = new THREE.Object3D();
    this.anchorChest.position.set(0, 0.28, 0);
    this.spineGroup.add(this.anchorChest);

    // Athletic Tapered Assassin Tunic Torso
    const torsoLower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.162, 0.24, 14),
      this.matIvory
    );
    torsoLower.position.y = 0.12;
    torsoLower.scale.set(1.06, 1.0, 0.86);
    torsoLower.castShadow = true;
    torsoLower.receiveShadow = true;
    this.spineGroup.add(torsoLower);

    const torsoUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.245, 0.192, 0.28, 16),
      this.matIvory
    );
    torsoUpper.position.y = 0.35;
    torsoUpper.scale.set(1.08, 1.0, 0.88);
    torsoUpper.castShadow = true;
    torsoUpper.receiveShadow = true;
    this.spineGroup.add(torsoUpper);

    // Sculpted Pectoral / Ribcage Relief & Crimson Assassin Lapel V-Collar
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.25, 0.045), this.matCrimson);
    lapelL.position.set(-0.07, 0.35, -0.185);
    lapelL.rotation.z = -0.28;
    lapelL.rotation.x = -0.12;
    this.spineGroup.add(lapelL);

    const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.25, 0.045), this.matCrimson);
    lapelR.position.set(0.07, 0.35, -0.185);
    lapelR.rotation.z = 0.28;
    lapelR.rotation.x = -0.12;
    this.spineGroup.add(lapelR);

    // Fur chest patch visible inside V-neck
    const chestFur = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.matFur);
    chestFur.position.set(0, 0.41, -0.145);
    chestFur.scale.set(0.85, 0.9, 0.55);
    this.spineGroup.add(chestFur);

    // Dark Leather Cross-Chest Bandolier Strap (Left Shoulder -> Right Hip)
    const bandolierGroup = new THREE.Group();
    const strapFront = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.56, 0.026), this.matLeather);
    strapFront.position.set(0.0, 0.28, -0.198);
    strapFront.rotation.z = 0.58;
    strapFront.castShadow = true;
    bandolierGroup.add(strapFront);

    const strapBack = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.56, 0.026), this.matLeather);
    strapBack.position.set(0.0, 0.28, 0.185);
    strapBack.rotation.z = -0.58;
    bandolierGroup.add(strapBack);

    // Gold-studded Bandolier Pouches (2 small leather throw-knife pouches)
    for (let i = 0; i < 2; i++) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.072, 0.036), this.matLeather);
      pouch.position.set(-0.085 + i * 0.052, 0.37 - i * 0.048, -0.208);
      pouch.rotation.z = 0.58;
      bandolierGroup.add(pouch);
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), this.matGold);
      rivet.position.set(0, 0.015, -0.02);
      pouch.add(rivet);
    }

    // Gleaming 3D Sculpted Brass Assassin A-Crest Buckle on Chest!
    const crestBuckle = this._buildAssassinCrestBuckle();
    crestBuckle.position.set(0.025, 0.275, -0.214);
    bandolierGroup.add(crestBuckle);

    // Layered Assassin Leather Left Shoulder Pauldron + Crimson Rim
    const pauldron = new THREE.Group();
    pauldron.position.set(-0.245, 0.455, -0.01);
    pauldron.rotation.z = 0.22;
    const paulPlate = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 12, 10, 0, TAU, 0, PI * 0.58),
      this.matLeather
    );
    paulPlate.scale.set(1.15, 0.9, 1.05);
    paulPlate.castShadow = true;
    pauldron.add(paulPlate);
    const paulGoldRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.118, 0.012, 6, 16),
      this.matGold
    );
    paulGoldRim.rotation.x = PI * 0.5;
    paulGoldRim.position.y = 0.01;
    paulGoldRim.scale.set(1.12, 1.02, 1.0);
    pauldron.add(paulGoldRim);
    bandolierGroup.add(pauldron);

    this.spineGroup.add(bandolierGroup);

    // Rich Layered 3D Baboon Shoulder Mane / Ruff (Olive-Russet Fur Mantle!)
    this.maneGroup = this._buildShoulderMane();
    this.maneGroup.position.set(0, 0.45, 0.02);
    this.spineGroup.add(this.maneGroup);

    // Cape World-Space Anchor Points (Left Shoulder, Back Collar Center, Right Shoulder)
    this.anchorCapeL = new THREE.Object3D();
    this.anchorCapeL.position.set(-0.21, 0.44, 0.16);
    this.spineGroup.add(this.anchorCapeL);

    this.anchorCapeC = new THREE.Object3D();
    this.anchorCapeC.position.set(0, 0.47, 0.19);
    this.spineGroup.add(this.anchorCapeC);

    this.anchorCapeR = new THREE.Object3D();
    this.anchorCapeR.position.set(0.21, 0.44, 0.16);
    this.spineGroup.add(this.anchorCapeR);

    // =========================================================================
    // 4. ARTICULATED MUSCULAR ARMS (shoulder -> upperArm -> elbow -> forearm -> hand)
    // =========================================================================
    this.armL = this._buildArm(-1, this.matBracerGoldL);
    this.armL.shoulder.position.set(-0.255, 0.43, -0.01);
    this.spineGroup.add(this.armL.shoulder);

    this.armR = this._buildArm(1, this.matBracerGoldR);
    this.armR.shoulder.position.set(0.255, 0.43, -0.01);
    this.spineGroup.add(this.armR.shoulder);

    // =========================================================================
    // 5. NECK, SCULPTED BABOON HEAD, ELONGATED MUZZLE, GLOWING EYES & EAGLE-BEAK HOOD
    // =========================================================================
    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.50, -0.02);
    this.spineGroup.add(this.neckGroup);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.115, 0.11, 10),
      this.matMane
    );
    neckMesh.position.y = 0.04;
    this.neckGroup.add(neckMesh);

    this.headGroup = this._buildBaboonHeadAndHood();
    this.headGroup.position.set(0, 0.085, -0.015);
    this.neckGroup.add(this.headGroup);

    // =========================================================================
    // 6. CORKSCREW & EAGLE VISION SUBTLE ANIMUS AURA RINGS
    // =========================================================================
    this.corkAuraGroup = this._buildAnimusAura();
    this.corkAuraGroup.position.set(0, 0.18, 0);
    this.bodyRoot.add(this.corkAuraGroup);
  }

  _buildAssassinCrestBuckle() {
    const g = new THREE.Group();
    // Iconic Assassin A-Frame Blades
    const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.016), this.matGold);
    bladeL.position.set(-0.022, 0, 0);
    bladeL.rotation.z = -0.34;
    g.add(bladeL);

    const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.016), this.matGold);
    bladeR.position.set(0.022, 0, 0);
    bladeR.rotation.z = 0.34;
    g.add(bladeR);

    // Curved Crescent Crossbar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, 0.016), this.matGold);
    bar.position.set(0, -0.026, -0.004);
    g.add(bar);

    // Tiny Glowing Animus Cyan Diamond Center Gem
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.014, 0), this.matAnimusCyan);
    gem.position.set(0, 0.008, -0.008);
    gem.scale.set(0.85, 1.25, 0.6);
    g.add(gem);

    return g;
  }

  _buildShoulderMane() {
    const g = new THREE.Group();
    // Core thick upper-back primate mane collar
    const baseCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.215, 0.078, 8, 16),
      this.matMane
    );
    baseCollar.rotation.x = PI * 0.52;
    baseCollar.scale.set(1.12, 0.96, 0.85);
    baseCollar.position.set(0, 0.0, 0.02);
    baseCollar.castShadow = true;
    g.add(baseCollar);

    // Sculpted layered radial olive-russet fur tufts cascading over shoulders & upper back
    const tuftCount = 12;
    for (let i = 0; i < tuftCount; i++) {
      // Fan from left-front (-110°) around back (+180°) to right-front (+110°)
      const frac = i / (tuftCount - 1);
      const ang = lerp(-PI * 0.72, PI * 0.72, frac);
      // Center on back (+Z), wrap around sides (±X)
      const backAng = ang;
      const sx = Math.sin(backAng) * 0.245;
      const sz = Math.cos(backAng) * 0.205;
      const len = 0.14 + Math.cos(backAng * 0.8) * 0.05;

      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.056, len, 6),
        i % 2 === 0 ? this.matMane : this.matFur
      );
      tuft.position.set(sx, -0.02, sz);
      // Point outward and slightly down like lush primate mane hair
      tuft.rotation.x = PI + Math.cos(backAng) * 0.45;
      tuft.rotation.z = -Math.sin(backAng) * 0.55;
      tuft.scale.set(1.0, 1.0, 0.65);
      tuft.castShadow = true;
      g.add(tuft);
    }
    return g;
  }

  _buildSplitCoattails() {
    const group = new THREE.Group();
    group.position.y = 0.04;

    const makePanel = (wTop, wBot, h, isBack) => {
      const pivot = new THREE.Group();
      const shape = new THREE.Shape();
      shape.moveTo(-wTop * 0.5, 0);
      shape.lineTo(wTop * 0.5, 0);
      shape.lineTo(wBot * 0.5, -h * 0.82);
      shape.lineTo(0, -h); // Iconic pointed Assassin coattail V-tip!
      shape.lineTo(-wBot * 0.5, -h * 0.82);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.016,
        bevelEnabled: false
      });
      extrudeGeo.translate(0, 0, -0.008);

      const panelMesh = new THREE.Mesh(extrudeGeo, this.matIvory);
      panelMesh.castShadow = true;
      panelMesh.receiveShadow = true;
      pivot.add(panelMesh);

      // Gold V-hem trim strip along bottom tip
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(wBot * 0.72, 0.022, 0.022),
        this.matGold
      );
      trim.position.set(0, -h * 0.84, 0);
      pivot.add(trim);

      // Subtle crimson inner accent stripe
      const inner = new THREE.Mesh(
        new THREE.BoxGeometry(wTop * 0.6, h * 0.72, 0.008),
        this.matCrimson
      );
      inner.position.set(0, -h * 0.4, isBack ? -0.008 : 0.008);
      pivot.add(inner);

      return pivot;
    };

    const frontL = makePanel(0.145, 0.17, 0.44, false);
    frontL.position.set(-0.10, 0, -0.155);
    frontL.rotation.y = 0.24;
    group.add(frontL);

    const frontR = makePanel(0.145, 0.17, 0.44, false);
    frontR.position.set(0.10, 0, -0.155);
    frontR.rotation.y = -0.24;
    group.add(frontR);

    const backL = makePanel(0.165, 0.21, 0.54, true);
    backL.position.set(-0.105, 0, 0.145);
    backL.rotation.y = -0.22;
    group.add(backL);

    const backR = makePanel(0.165, 0.21, 0.54, true);
    backR.position.set(0.105, 0, 0.145);
    backR.rotation.y = 0.22;
    group.add(backR);

    return { group, frontL, frontR, backL, backR };
  }

  _buildBaboonHeadAndHood() {
    const head = new THREE.Group();

    // 1. Sculpted Primate Cranium
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 14), this.matFur);
    cranium.position.set(0, 0.085, 0.01);
    cranium.scale.set(0.92, 0.96, 1.08);
    cranium.castShadow = true;
    head.add(cranium);

    // 2. Pronounced Supraorbital Brow Ridge (Intense Predatory Assassin Focus!)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.044, 0.09), this.matFurDark);
    brow.position.set(0, 0.112, -0.115);
    brow.rotation.x = 0.16;
    brow.castShadow = true;
    head.add(brow);

    // Slight angled brow peaks over each eye
    for (const side of [-1, 1]) {
      const browPeak = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), this.matFur);
      browPeak.position.set(side * 0.056, 0.118, -0.132);
      browPeak.scale.set(1.2, 0.65, 1.0);
      head.add(browPeak);
    }

    // 3. Dark Eye Sockets + Glowing Golden-Amber Eyes (shift to Electric Cyan in Eagle Vision!)
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), this.matEyeSocket);
      socket.position.set(side * 0.048, 0.082, -0.132);
      socket.scale.set(1.05, 0.82, 0.72);
      head.add(socket);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), this.matEyeGlow);
      eye.position.set(side * 0.049, 0.082, -0.148);
      eye.scale.set(1.05, 0.82, 0.68);
      head.add(eye);

      // Sharp focused pupil
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), this.matNose);
      pupil.position.set(side * 0.049, 0.082, -0.161);
      pupil.scale.set(0.7, 1.05, 0.5);
      head.add(pupil);
    }

    // 4. Pronounced Elongated 3D Baboon Muzzle / Snout!
    const muzzleGroup = new THREE.Group();
    muzzleGroup.position.set(0, 0.032, -0.115);
    muzzleGroup.rotation.x = 0.15; // Classic downward-angled olive baboon dog-snout profile!

    // Upper snout bridge (tapered muscular ridge projecting cleanly forward along -Z)
    const snoutBridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.072, 0.175, 12),
      this.matMuzzle
    );
    snoutBridge.rotation.x = PI * 0.5;
    snoutBridge.position.set(0, 0.015, -0.078);
    snoutBridge.scale.set(1.06, 1.0, 0.82);
    snoutBridge.castShadow = true;
    muzzleGroup.add(snoutBridge);

    // Classic parallel baboon muzzle-cheek ridges (gives unmistakable baboon sculpture!)
    for (const side of [-1, 1]) {
      const ridge = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, 0.10, 6, 8),
        this.matMuzzle
      );
      ridge.rotation.x = PI * 0.5;
      ridge.rotation.z = side * 0.14;
      ridge.position.set(side * 0.045, 0.008, -0.068);
      muzzleGroup.add(ridge);
    }

    // Dark Sculpted Nose Tip with Twin Nostrils
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), this.matNose);
    noseTip.position.set(0, 0.014, -0.166);
    noseTip.scale.set(1.02, 0.78, 0.85);
    muzzleGroup.add(noseTip);

    // Articulated Lower Jaw & Chin
    const jaw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.056, 0.145, 10),
      this.matMuzzle
    );
    jaw.rotation.x = PI * 0.5;
    jaw.position.set(0, -0.028, -0.068);
    jaw.scale.set(0.92, 1.0, 0.65);
    muzzleGroup.add(jaw);

    // Subtle beard/chin tuft
    const chinTuft = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.06, 6), this.matMane);
    chinTuft.position.set(0, -0.055, -0.09);
    chinTuft.rotation.x = PI - 0.25;
    muzzleGroup.add(chinTuft);

    head.add(muzzleGroup);

    // 5. Expressive Side Cheek Hair Tufts & Subtle Primate Ears
    for (const side of [-1, 1]) {
      const cheekUpper = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 6), this.matMane);
      cheekUpper.position.set(side * 0.135, 0.028, -0.025);
      cheekUpper.rotation.z = side * 1.18;
      cheekUpper.rotation.y = side * 0.28;
      cheekUpper.scale.set(0.85, 1.0, 0.6);
      head.add(cheekUpper);

      const cheekLower = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.105, 6), this.matFur);
      cheekLower.position.set(side * 0.118, -0.018, -0.048);
      cheekLower.rotation.z = side * 1.48;
      cheekLower.scale.set(0.8, 1.0, 0.6);
      head.add(cheekLower);

      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.matSkin);
      ear.position.set(side * 0.138, 0.088, 0.02);
      ear.scale.set(0.45, 0.95, 0.8);
      head.add(ear);
    }

    // 6. Iconic Pointed 3D Eagle-Beak Ivory Hood + Crimson Inner Lining + Gold-Filigree Trim!
    const { hoodGeo, trimGeo } = buildEagleHoodGeometry();

    this.hoodOuterMesh = new THREE.Mesh(hoodGeo, this.matIvory);
    this.hoodOuterMesh.position.set(0, 0.025, 0.015);
    this.hoodOuterMesh.castShadow = true;
    this.hoodOuterMesh.receiveShadow = true;
    head.add(this.hoodOuterMesh);

    this.hoodInnerMesh = new THREE.Mesh(hoodGeo, this.matHoodInner);
    this.hoodInnerMesh.position.set(0, 0.025, 0.015);
    head.add(this.hoodInnerMesh);

    if (trimGeo) {
      this.hoodTrimMesh = new THREE.Mesh(trimGeo, this.matGold);
      this.hoodTrimMesh.position.set(0, 0.025, 0.015);
      this.hoodTrimMesh.castShadow = true;
      head.add(this.hoodTrimMesh);
    }

    return head;
  }

  _buildArm(side, bracerGoldMat) {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = 'XYZ';

    // Muscular Deltoid & Upper Arm (0.33m long)
    const upperArm = makeTaperedLimbMesh(0.072, 0.056, 0.33, this.matFur, 10);
    shoulder.add(upperArm);

    // Ivory Assassin Short Tunic Sleeve Cap + Gold Hem Ring
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.086, 0.076, 0.145, 10),
      this.matIvory
    );
    sleeve.position.y = -0.065;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const sleeveTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.077, 0.008, 6, 14),
      this.matGold
    );
    sleeveTrim.rotation.x = PI * 0.5;
    sleeveTrim.position.y = -0.136;
    shoulder.add(sleeveTrim);

    // Elbow & Forearm (0.35m long)
    const elbow = new THREE.Group();
    elbow.position.y = -0.33;
    elbow.rotation.order = 'XYZ';
    shoulder.add(elbow);

    const forearm = makeTaperedLimbMesh(0.056, 0.044, 0.35, this.matFur, 10);
    elbow.add(forearm);

    // Dark Leather Assassin Forearm Bracer
    const bracer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.059, 0.050, 0.21, 10),
      this.matLeather
    );
    bracer.position.y = -0.215;
    bracer.castShadow = true;
    elbow.add(bracer);

    // Gleaming Metallic Gold Wrist Plates (Outer Guard + Wrist Cuff — flashes on vault hand-plants!)
    const wristPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.14, 0.072),
      bracerGoldMat
    );
    wristPlate.position.set(side * 0.045, -0.225, -0.006);
    wristPlate.castShadow = true;
    elbow.add(wristPlate);

    const wristCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.011, 6, 14),
      bracerGoldMat
    );
    wristCuff.rotation.x = PI * 0.5;
    wristCuff.position.y = -0.312;
    elbow.add(wristCuff);

    // Subtle Assassin Hidden-Blade Housing Rail under inner wrist
    const bladeHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.15, 0.018),
      this.matLeather
    );
    bladeHousing.position.set(-side * 0.032, -0.22, -0.028);
    elbow.add(bladeHousing);

    // Grasping Agile Primate Hand
    const hand = new THREE.Group();
    hand.position.y = -0.35;
    elbow.add(hand);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.038), this.matSkin);
    palm.position.y = -0.042;
    palm.castShadow = true;
    hand.add(palm);

    // Curled fingers block
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.065, 0.028), this.matSkin);
    fingers.position.set(0, -0.098, -0.014);
    fingers.rotation.x = 0.42;
    hand.add(fingers);

    // Opposable Primate Thumb
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.042, 4, 6), this.matSkin);
    thumb.position.set(-side * 0.042, -0.046, -0.018);
    thumb.rotation.z = side * 0.55;
    thumb.rotation.x = 0.35;
    hand.add(thumb);

    // World anchor marker for VFX3D motion trails
    const anchor = new THREE.Object3D();
    anchor.position.set(0, -0.07, 0);
    hand.add(anchor);

    return { shoulder, elbow, hand, anchor };
  }

  _buildLeg(side) {
    const hip = new THREE.Group();
    hip.rotation.order = 'XYZ';

    // Muscular Baboon Thigh (0.43m long)
    const thigh = makeTaperedLimbMesh(0.088, 0.065, 0.43, this.matFur, 10);
    hip.add(thigh);

    // Dark Assassin Riding Trousers / Upper Thigh Wrap
    const upperWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.094, 0.078, 0.24, 10),
      this.matFurDark
    );
    upperWrap.position.y = -0.12;
    upperWrap.castShadow = true;
    hip.add(upperWrap);

    // Knee & Agile Shin (0.40m long)
    const knee = new THREE.Group();
    knee.position.y = -0.43;
    knee.rotation.order = 'XYZ';
    hip.add(knee);

    const shin = makeTaperedLimbMesh(0.063, 0.044, 0.40, this.matFur, 10);
    knee.add(shin);

    // Leather Assassin Shin Greave + Gold Strap
    const greave = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.049, 0.24, 10),
      this.matLeather
    );
    greave.position.y = -0.21;
    greave.castShadow = true;
    knee.add(greave);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), this.matLeather);
    kneeCap.position.set(0, -0.02, -0.025);
    kneeCap.scale.set(0.95, 1.1, 0.7);
    knee.add(kneeCap);

    const greaveBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.063, 0.008, 6, 12),
      this.matGold
    );
    greaveBand.rotation.x = PI * 0.5;
    greaveBand.position.y = -0.11;
    knee.add(greaveBand);

    // Grasping Primate Foot (soles at local y = -0.07 from ankle)
    const foot = new THREE.Group();
    foot.position.y = -0.40;
    knee.add(foot);

    const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.056, 0.20), this.matSkin);
    footBase.position.set(0, -0.036, -0.052);
    footBase.castShadow = true;
    foot.add(footBase);

    // Leather Foot-Wrap Band
    const footWrap = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.042, 0.095), this.matLeather);
    footWrap.position.set(0, -0.022, -0.025);
    foot.add(footWrap);

    // Opposable Primate Hallux (Big Toe)
    const hallux = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.042, 4, 6), this.matSkin);
    hallux.position.set(-side * 0.052, -0.042, -0.085);
    hallux.rotation.x = PI * 0.45;
    hallux.rotation.z = side * 0.45;
    foot.add(hallux);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, -0.05, -0.06);
    foot.add(anchor);

    return { hip, knee, foot, anchor };
  }

  /**
   * 7-Segment Articulated 3D Curved Baboon Tail (`tailSegs[0..6]`) ending in a lush dark fur tuft!
   */
  _buildBaboonTail(root) {
    const segs = [];
    const segLen = 0.148;
    let parent = root;

    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Group();
      seg.rotation.order = 'XYZ';
      if (i > 0) seg.position.set(0, 0, segLen);
      parent.add(seg);

      const t0 = i / 7;
      const t1 = (i + 1) / 7;
      const r0 = lerp(0.042, 0.018, t0);
      const r1 = lerp(0.042, 0.016, t1);

      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(r1, r0, segLen, 8),
        i >= 5 ? this.matFurDark : this.matFur
      );
      cyl.rotation.x = PI * 0.5;
      cyl.position.z = segLen * 0.5;
      cyl.castShadow = true;
      seg.add(cyl);

      const joint = new THREE.Mesh(
        new THREE.SphereGeometry(r0 * 1.02, 7, 7),
        i >= 5 ? this.matFurDark : this.matFur
      );
      seg.add(joint);

      // Lush Multi-Lobe Dark Fur Tuft at Tail Tip (`tailSegs[6]`)!
      if (i === 6) {
        const tuftMain = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.16, 7), this.matFurDark);
        tuftMain.rotation.x = PI * 0.5;
        tuftMain.position.z = segLen + 0.055;
        tuftMain.castShadow = true;
        seg.add(tuftMain);

        const tuftBrush = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 7), this.matMane);
        tuftBrush.position.z = segLen + 0.01;
        tuftBrush.scale.set(1.0, 1.0, 1.55);
        seg.add(tuftBrush);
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

    // 6 Orbiting Animus Diamond Shards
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
    // 1. Flowing Pointed Ivory-and-Crimson Assassin Cape (10 rows × 3 cols = curved 3D volume!)
    this.capeChain = createClothChain(10, 0.125);
    this.capeGeo = createRibbonGeometry(10, 3);

    this.capeOuterMesh = new THREE.Mesh(this.capeGeo, this.matCapeOuter);
    this.capeOuterMesh.frustumCulled = false;
    this.capeOuterMesh.castShadow = true;
    this.capeOuterMesh.receiveShadow = true;
    this.worldClothGroup.add(this.capeOuterMesh);

    this.capeInnerMesh = new THREE.Mesh(this.capeGeo, this.matCapeInner);
    this.capeInnerMesh.frustumCulled = false;
    this.worldClothGroup.add(this.capeInnerMesh);

    // 2. Primary Crimson Silk Waist Sash (9 rows × 2 cols, ~0.96m)
    this.sashLChain = createClothChain(9, 0.118);
    this.sashLGeo = createRibbonGeometry(9, 2);
    this.sashLMesh = new THREE.Mesh(this.sashLGeo, this.matSashRibbon);
    this.sashLMesh.frustumCulled = false;
    this.sashLMesh.castShadow = true;
    this.worldClothGroup.add(this.sashLMesh);

    // 3. Secondary Crimson Silk Waist Sash (9 rows × 2 cols, ~0.82m asymmetric flourish!)
    this.sashRChain = createClothChain(9, 0.102);
    this.sashRGeo = createRibbonGeometry(9, 2);
    this.sashRMesh = new THREE.Mesh(this.sashRGeo, this.matSashRibbon);
    this.sashRMesh.frustumCulled = false;
    this.sashRMesh.castShadow = true;
    this.worldClothGroup.add(this.sashRMesh);
  }

  _initPoseState() {
    // Smoothly interpolated joint channels (radians & meters)
    this._p = {
      bodyY: 0.95,
      bodyX: 0,
      bodyZ: 0,
      bodyRotX: 0,
      bodyRotY: 0,
      bodyRotZ: 0,
      pelvisY: -0.05,
      pelvisRotX: 0,
      pelvisRotY: 0,
      spineRotX: -0.14,
      spineRotY: 0,
      spineRotZ: 0,
      headRotX: 0.08,
      headRotY: 0,
      headRotZ: 0,
      shLX: 0.25, shLY: 0, shLZ: -0.18, elLX: 0.55,
      shRX: 0.25, shRY: 0, shRZ: 0.18, elRX: 0.55,
      hipLX: 0.24, hipLZ: -0.06, kneeLX: -0.44, footLX: 0.18,
      hipRX: 0.24, hipRZ: 0.06, kneeRX: -0.44, footRX: 0.18,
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

    this._initPoseState();
    this._applyPoseToJoints(0);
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
    const sqX = clamp(safeNum(player.squashX, 1), 0.65, 1.45);
    const sqY = clamp(safeNum(player.squashY, 1), 0.65, 1.45);
    const ev = clamp(safeNum(eagleVision, 0), 0, 1);
    const state = player.state || 'idle';
    const p = clamp(safeNum(player.moveProgress, 0), 0, 1);
    const speedRatio = clamp(safeNum(player.speedRatio, 0), 0, 1.6);
    const runCycle = safeNum(player.runCycle, t * 10);

    if (!this._initialized) {
      this.reset(px, py, pz);
    }

    if (state === 'leap_of_faith') {
      this._leapTimer = this._prevState === 'leap_of_faith' ? this._leapTimer + safeDt : 0;
    } else {
      this._leapTimer = 0;
    }

    // 1. Place Root Group (feet at player (x, y, z), facing -Z rotated by player.yaw)
    this.group.position.set(px, py, pz);
    this.group.rotation.set(0, yaw, 0);
    this.group.scale.set(sqX, sqY, sqX);

    // 2. Compute Target 3D Biomechanical Pose for ALL 20 States
    const snapFast = this._computeTargetPose(state, p, runCycle, speedRatio, t, player);

    // 3. Smoothly Blend Joint Angles (Instant crisp tracking during acrobatic moves!)
    const blendRate = snapFast ? 34 : 16;
    const isAcroFlip =
      state === 'backflip' ||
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

    this._applyPoseToJoints(speedRatio);

    // 4. Animate 7-Segment Articulated Curved Baboon Tail
    this._updateBaboonTail(state, p, runCycle, speedRatio, t);

    // 5. Update Eagle Vision Hero Pop, Bracer Vault Glint, Invuln Shimmer & Cork Aura
    this._updateMaterialsAndAura(state, p, t, ev, safeNum(player.invulnTimer, 0));

    // 6. Commit World Matrices so Cloth Anchors & VFX Anchor Points are Exact!
    this.group.updateWorldMatrix(true, true);

    // 7. Simulate & Rebuild Real-Time World-Space 3D Verlet Cape & Twin Crimson Sashes
    this._updateWorldCloth(player, state, p, safeDt, t);

    this._prevState = state;
  }

  /**
   * Computes distinct, unmistakable 3D biomechanical targets for all 20 states.
   * Returns true if the state is an active move needing crisp responsive tracking.
   */
  _computeTargetPose(state, p, runCycle, speedRatio, t, player) {
    const T = this._t;

    // Neutral agile baboon defaults
    T.bodyY = 0.95;
    T.bodyX = 0;
    T.bodyZ = 0;
    T.bodyRotX = 0;
    T.bodyRotY = 0;
    T.bodyRotZ = 0;
    T.pelvisY = -0.05;
    T.pelvisRotX = 0;
    T.pelvisRotY = 0;
    T.spineRotX = -0.16;
    T.spineRotY = 0;
    T.spineRotZ = 0;
    T.headRotX = 0.12;
    T.headRotY = 0;
    T.headRotZ = 0;
    T.shLX = 0.24; T.shLY = 0; T.shLZ = -0.18; T.elLX = 0.62;
    T.shRX = 0.24; T.shRY = 0; T.shRZ = 0.18; T.elRX = 0.62;
    T.hipLX = 0.28; T.hipLZ = -0.07; T.kneeLX = -0.52; T.footLX = 0.22;
    T.hipRX = 0.28; T.hipRZ = 0.07; T.kneeRX = -0.52; T.footRX = 0.22;
    T.bracerGlintL = 0;
    T.bracerGlintR = 0;

    // =========================================================================
    // CORE 12 STATES
    // =========================================================================
    if (state === 'idle') {
      const breathe = Math.sin(t * 2.4);
      const scan = Math.sin(t * 0.85) * 0.26 + Math.sin(t * 0.37) * 0.14;
      T.pelvisY = -0.09 + breathe * 0.014;
      T.spineRotX = -0.22 + breathe * 0.025;
      T.spineRotY = scan * 0.28;
      T.headRotX = 0.16 - breathe * 0.02;
      T.headRotY = scan;
      // Coiled athletic predator stance (subtle stagger)
      T.hipLX = 0.42; T.hipLZ = -0.10; T.kneeLX = -0.76; T.footLX = 0.34;
      T.hipRX = 0.22; T.hipRZ = 0.11; T.kneeRX = -0.52; T.footRX = 0.28;
      // Ready Assassin arms
      T.shLX = 0.32 + breathe * 0.04; T.shLZ = -0.22; T.elLX = 0.78;
      T.shRX = -0.10 - breathe * 0.04; T.shRZ = 0.26; T.elRX = 0.86;
      return false;
    }

    if (state === 'run' || state === 'sprint') {
      const isSprint = state === 'sprint' || speedRatio > 0.88;
      const ph = runCycle;
      const s = Math.sin(ph);
      const c = Math.cos(ph);
      const stride = isSprint ? 1.12 : 0.82;
      const bounce = Math.abs(c) * (isSprint ? 0.09 : 0.06);

      T.pelvisY = (isSprint ? -0.13 : -0.08) + bounce;
      T.pelvisRotY = s * (isSprint ? 0.24 : 0.16);
      T.spineRotX = isSprint ? -0.46 : -0.28;
      T.spineRotY = -s * (isSprint ? 0.30 : 0.20);
      T.spineRotZ = -s * 0.06;
      T.headRotX = isSprint ? 0.36 : 0.20;
      T.headRotY = s * 0.08;

      // Reciprocal powerful primate leg stride
      const lSwing = s * stride;
      const rSwing = -s * stride;
      T.hipLX = lSwing + (isSprint ? 0.24 : 0.14);
      T.kneeLX = -Math.max(0.18, (c > 0 ? c * 1.45 : -c * 0.35) + (lSwing > 0 ? 0.45 : 0.35));
      T.footLX = clamp(-T.hipLX - T.kneeLX * 0.6, -0.5, 0.5);

      T.hipRX = rSwing + (isSprint ? 0.24 : 0.14);
      T.kneeRX = -Math.max(0.18, (-c > 0 ? -c * 1.45 : c * 0.35) + (rSwing > 0 ? 0.45 : 0.35));
      T.footRX = clamp(-T.hipRX - T.kneeRX * 0.6, -0.5, 0.5);

      // Pumping parkour arms (opposite to legs!)
      const armAmp = isSprint ? 1.18 : 0.85;
      T.shLX = -s * armAmp + 0.12;
      T.shLZ = -0.18 - Math.abs(s) * 0.08;
      T.elLX = isSprint ? 1.38 + Math.max(0, -s) * 0.32 : 1.05;

      T.shRX = s * armAmp + 0.12;
      T.shRZ = 0.18 + Math.abs(s) * 0.08;
      T.elRX = isSprint ? 1.38 + Math.max(0, s) * 0.32 : 1.05;
      return false;
    }

    if (state === 'jump') {
      T.pelvisY = -0.02;
      T.spineRotX = -0.18;
      T.headRotX = 0.06;
      // Lead knee driven high, trailing leg extended back
      T.hipRX = 1.25; T.kneeRX = -1.42; T.footRX = -0.25;
      T.hipLX = -0.42; T.kneeLX = -0.32; T.footLX = -0.35;
      // Arms sweeping up-forward for explosive lift
      T.shLX = 1.48; T.shLZ = -0.35; T.elLX = 0.58;
      T.shRX = 0.72; T.shRZ = 0.35; T.elRX = 0.92;
      return false;
    }

    if (state === 'fall') {
      const vy = safeNum(player.vy, -6);
      const fallUrgency = clamp(-vy / 18, 0, 1);
      T.pelvisY = -0.04;
      T.spineRotX = -0.24 - fallUrgency * 0.12;
      T.headRotX = 0.28;
      // Cat-like aerial balance arms & ready landing knees
      T.shLX = 0.55 + fallUrgency * 0.4; T.shLZ = -0.78 - fallUrgency * 0.28; T.elLX = 0.52;
      T.shRX = 0.55 + fallUrgency * 0.4; T.shRZ = 0.78 + fallUrgency * 0.28; T.elRX = 0.52;
      T.hipLX = 0.65; T.hipLZ = -0.14; T.kneeLX = -1.05; T.footLX = -0.15;
      T.hipRX = 0.38; T.hipRZ = 0.14; T.kneeRX = -0.72; T.footRX = -0.2;
      return false;
    }

    if (state === 'wallslide') {
      const wallSide = safeNum(player.wallSide, 1) >= 0 ? 1 : -1;
      T.pelvisY = -0.06;
      T.bodyRotY = wallSide * 0.42;
      T.bodyRotZ = -wallSide * 0.14;
      T.spineRotX = -0.12;
      T.headRotY = -wallSide * 0.35;
      // Wall-side arm reaches high bracing stone; outer arm balances
      if (wallSide > 0) {
        T.shRX = 2.35; T.shRZ = 0.24; T.elRX = 0.42;
        T.shLX = 0.28; T.shLZ = -0.68; T.elLX = 0.75;
        T.hipRX = 1.05; T.kneeRX = -1.45;
        T.hipLX = 0.32; T.kneeLX = -0.58;
      } else {
        T.shLX = 2.35; T.shLZ = -0.24; T.elLX = 0.42;
        T.shRX = 0.28; T.shRZ = 0.68; T.elRX = 0.75;
        T.hipLX = 1.05; T.kneeLX = -1.45;
        T.hipRX = 0.32; T.kneeRX = -0.58;
      }
      return false;
    }

    if (state === 'ledge_hang') {
      const sway = Math.sin(t * 2.8) * 0.05;
      T.bodyY = 0.84;
      T.spineRotX = 0.08 + sway;
      T.headRotX = -0.22; // Looking up over the temple ledge rim
      // Both arms gripping high overhead
      T.shLX = 2.82; T.shLZ = -0.18; T.elLX = 0.24;
      T.shRX = 2.82; T.shRZ = 0.18; T.elRX = 0.24;
      // Legs dangling & slightly braced
      T.hipLX = 0.28 + sway; T.kneeLX = -0.78;
      T.hipRX = 0.12 - sway; T.kneeRX = -0.52;
      return false;
    }

    if (state === 'mantle') {
      const m = smooth(p > 0 ? p : 0.5);
      T.pelvisY = lerp(-0.22, -0.06, m);
      T.spineRotX = lerp(-0.62, -0.28, m);
      T.headRotX = 0.28;
      // Muscle-up push-down past hips while driving right knee up onto ledge
      T.shLX = lerp(1.6, -0.28, m); T.shLZ = -0.26; T.elLX = lerp(1.1, 0.35, m);
      T.shRX = lerp(1.6, -0.28, m); T.shRZ = 0.26; T.elRX = lerp(1.1, 0.35, m);
      T.hipRX = lerp(1.38, 0.45, m); T.kneeRX = lerp(-1.65, -0.65, m);
      T.hipLX = lerp(-0.1, 0.35, m); T.kneeLX = lerp(-0.4, -0.62, m);
      T.bracerGlintL = m < 0.6 ? 0.55 : 0;
      T.bracerGlintR = m < 0.6 ? 0.55 : 0;
      return true;
    }

    if (state === 'roll') {
      const r = smoother(p > 0 ? p : (t * 2.2) % 1);
      const tuck = Math.sin(r * PI);
      T.bodyY = 0.62 + (1 - tuck) * 0.28;
      // Crisp forward diagonal parkour shoulder-roll!
      T.bodyRotX = -r * TAU;
      T.bodyRotZ = 0.28 * tuck;
      T.spineRotX = -0.55 * tuck;
      T.headRotX = -0.45 * tuck;
      T.hipLX = 1.68 * tuck + 0.2; T.kneeLX = -2.12 * tuck - 0.3;
      T.hipRX = 1.55 * tuck + 0.2; T.kneeRX = -2.02 * tuck - 0.3;
      T.shLX = 1.15 * tuck; T.shLZ = -0.22; T.elLX = 1.45 * tuck;
      T.shRX = 0.95 * tuck; T.shRZ = 0.22; T.elRX = 1.35 * tuck;
      return true;
    }

    if (state === 'synchronize') {
      // ICONIC ASSASSIN'S CREED EAGLE PERCH POSE!
      const scan = Math.sin(t * 1.15) * 0.46;
      const breathe = Math.sin(t * 2.1) * 0.015;
      T.pelvisY = -0.34 + breathe;
      T.spineRotX = -0.54;
      T.spineRotY = scan * 0.24;
      T.headRotX = 0.44;
      T.headRotY = scan;
      // Deep perched crouch with knees splayed wide on the Eagle Beam!
      T.hipLX = 1.48; T.hipLZ = -0.34; T.kneeLX = -2.12; T.footLX = 0.58;
      T.hipRX = 1.36; T.hipRZ = 0.34; T.kneeRX = -1.96; T.footRX = 0.54;
      // Left hand braced forward on perch, right forearm resting heroically across thigh!
      T.shLX = 0.96; T.shLZ = -0.22; T.elLX = 0.28;
      T.shRX = 0.68; T.shRZ = 0.28; T.elRX = 1.18;
      return false;
    }

    if (state === 'leap_of_faith') {
      // ICONIC ARMS-SPREAD-WIDE EAGLE DIVE transitioning into mid-air Assassin tuck!
      const lt = clamp(this._leapTimer / 1.15, 0, 1);
      if (lt < 0.62) {
        const dive = smooth(lt / 0.35);
        // Heroic arched nose-down eagle dive with arms spread WIDE like eagle wings!
        T.bodyRotX = lerp(-0.35, -1.22, dive);
        T.spineRotX = 0.34; // Proud arched chest!
        T.headRotX = 0.42;  // Gaze locked straight down on the Hay Bed!
        T.shLX = 0.12; T.shLZ = -1.48; T.elLX = 0.14;
        T.shRX = 0.12; T.shRZ = 1.48; T.elRX = 0.14;
        T.hipLX = -0.24; T.hipLZ = -0.12; T.kneeLX = -0.38;
        T.hipRX = -0.10; T.hipRZ = 0.12; T.kneeRX = -0.55;
      } else {
        // Classic mid-air Assassin rotation onto back for Hay Bed landing!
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
      T.pelvisY = lerp(-0.32, -0.09, r);
      T.spineRotX = lerp(-0.46, -0.18, r);
      T.headRotX = 0.2;
      T.hipLX = lerp(1.35, 0.36, r); T.kneeLX = lerp(-1.95, -0.68, r);
      T.hipRX = lerp(1.22, 0.24, r); T.kneeRX = lerp(-1.82, -0.52, r);
      T.shLX = lerp(0.85, 0.22, r); T.shLZ = lerp(-0.55, -0.22, r); T.elLX = 0.75;
      T.shRX = lerp(0.85, -0.05, r); T.shRZ = lerp(0.55, 0.26, r); T.elRX = 0.85;
      return false;
    }

    // =========================================================================
    // ALL 8 PARKOUR MOVES IN TRUE 3D (4 Pairs — 100% Unmistakable Silhouettes!)
    // =========================================================================

    // 1. BACKFLIP (vs Cork): High vertical tightly-tucked backward somersault (pure X pitch, 0 twist, 0 roll!)
    if (state === 'backflip') {
      if (p < 0.14) {
        const k = smooth(p / 0.14);
        T.pelvisY = lerp(-0.26, 0.0, k);
        T.spineRotX = lerp(-0.22, 0.34, k);
        T.shLX = lerp(-0.55, 2.62, k); T.shLZ = -0.22; T.elLX = 0.28;
        T.shRX = lerp(-0.55, 2.62, k); T.shRZ = 0.22; T.elRX = 0.28;
        T.hipLX = lerp(0.92, 0.08, k); T.kneeLX = lerp(-1.5, -0.18, k);
        T.hipRX = lerp(0.92, 0.08, k); T.kneeRX = lerp(-1.5, -0.18, k);
      } else if (p < 0.84) {
        const k = smoother((p - 0.14) / 0.70);
        const tuck = Math.sin(k * PI);
        // Pure sagittal vertical tucked backward somersault (zero twist, zero tilt!)
        T.bodyRotX = k * TAU;
        T.bodyRotY = 0;
        T.bodyRotZ = 0;
        T.spineRotX = 0.18 - tuck * 0.65;
        T.headRotX = 0.32;
        // Ultra-tight compact tucked knees & shins hugged to chest!
        T.hipLX = 1.94 * tuck + 0.25; T.kneeLX = -2.32 * tuck - 0.32;
        T.hipRX = 1.94 * tuck + 0.25; T.kneeRX = -2.32 * tuck - 0.32;
        T.shLX = 1.24 * tuck + 0.32; T.shLZ = -0.20; T.elLX = 1.66 * tuck + 0.25;
        T.shRX = 1.24 * tuck + 0.32; T.shRZ = 0.20; T.elRX = 1.66 * tuck + 0.25;
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyRotX = TAU;
        T.pelvisY = lerp(-0.04, -0.16, k);
        T.spineRotX = -0.20;
        T.shLX = 0.42; T.shLZ = -0.58; T.elLX = 0.58;
        T.shRX = 0.42; T.shRZ = 0.58; T.elRX = 0.58;
        T.hipLX = lerp(0.32, 0.62, k); T.kneeLX = lerp(-0.48, -1.02, k);
        T.hipRX = lerp(0.32, 0.56, k); T.kneeRX = lerp(-0.48, -0.94, k);
      }
      return true;
    }

    // 2. FRONTFLIP (vs Sideflip): Tight forward cannonball pitch (-2π around X) -> shoulder-roll exit!
    if (state === 'frontflip') {
      if (p < 0.12) {
        const k = smooth(p / 0.12);
        T.pelvisY = lerp(-0.20, 0.02, k);
        T.spineRotX = lerp(-0.22, -0.68, k);
        T.headRotX = -0.35 * k;
        T.shLX = lerp(2.25, 0.55, k); T.shLZ = -0.20; T.elLX = 0.68;
        T.shRX = lerp(2.25, 0.55, k); T.shRZ = 0.20; T.elRX = 0.68;
      } else if (p < 0.78) {
        const k = smoother((p - 0.12) / 0.66);
        const tuck = Math.sin(k * PI);
        // Pure forward cannonball pitch (-2π around X, zero yaw/roll!)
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
        // Crisp diagonal parkour shoulder-roll exit!
        const k = smooth((p - 0.78) / 0.22);
        T.bodyRotX = -TAU - Math.sin(k * PI) * 0.45;
        T.bodyRotZ = Math.sin(k * PI) * 0.34;
        T.pelvisY = lerp(-0.10, -0.26, k);
        T.spineRotX = -0.52;
        T.shLX = 0.85; T.shLZ = -0.34; T.elLX = 1.15;
        T.shRX = 0.65; T.shRZ = 0.34; T.elRX = 1.05;
        T.hipLX = lerp(0.55, 0.96, k); T.kneeLX = lerp(-0.85, -1.42, k);
        T.hipRX = lerp(0.65, 1.08, k); T.kneeRX = lerp(-0.92, -1.48, k);
      }
      return true;
    }

    // 3. SIDEFLIP (vs Frontflip): Unmistakable 3D SIDEWAYS LATERAL BARREL-ROLL (±2π around Z, body turned sideways!)
    if (state === 'sideflip') {
      const dir = safeNum(player.sideflipDir, 1) >= 0 ? 1 : -1;
      if (p < 0.12) {
        const k = smooth(p / 0.12);
        T.pelvisY = lerp(-0.22, 0.0, k);
        T.bodyRotY = lerp(0, dir * 1.32, k); // Immediately pivots sideways (~76°)!
        T.bodyRotZ = lerp(0, dir * 0.24, k);
        T.bodyRotX = 0;
        T.shLX = 1.45; T.shLZ = -0.82; T.elLX = 0.45;
        T.shRX = 0.85; T.shRZ = 0.95; T.elRX = 0.65;
      } else if (p < 0.84) {
        const k = smoother((p - 0.12) / 0.72);
        const tuck = Math.sin(k * PI);
        // Pure 360° LATERAL BARREL-ROLL around Z (±2π) with body held cleanly sideways — zero forward pitch!
        T.bodyRotZ = lerp(dir * 0.24, dir * TAU, k);
        T.bodyRotY = dir * 1.32;
        T.bodyRotX = 0;
        T.spineRotX = -0.32 * tuck;
        T.spineRotZ = dir * 0.26 * tuck;
        // Knees hugged tightly across belly & arms clamped across shins in sideways barrel tuck!
        T.hipLX = 1.82 * tuck + 0.26; T.hipLZ = -0.36 * tuck; T.kneeLX = -2.22 * tuck - 0.30;
        T.hipRX = 1.82 * tuck + 0.26; T.hipRZ = 0.36 * tuck; T.kneeRX = -2.22 * tuck - 0.30;
        T.shLX = 1.18 * tuck + 0.18; T.shLY = 0.28 * tuck; T.shLZ = -0.38 * tuck - 0.15; T.elLX = 1.86 * tuck + 0.24;
        T.shRX = 1.18 * tuck + 0.18; T.shRY = -0.28 * tuck; T.shRZ = 0.38 * tuck + 0.15; T.elRX = 1.86 * tuck + 0.24;
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyRotZ = dir * TAU;
        T.bodyRotY = lerp(dir * 1.32, 0, k);
        T.bodyRotX = 0;
        T.pelvisY = lerp(-0.04, -0.16, k);
        T.shLX = 0.32; T.shLZ = -0.86; T.elLX = 0.52;
        T.shRX = 0.32; T.shRZ = 0.86; T.elRX = 0.52;
        T.hipLX = 0.52; T.kneeLX = -0.88;
        T.hipRX = 0.42; T.kneeRX = -0.76;
      }
      return true;
    }

    // 4. KONG VAULT (vs Thief): HEAD-FIRST HORIZONTAL SUPERMAN DIVE -> Two-Hand Plant -> High Catapult!
    if (state === 'kong') {
      if (p < 0.42) {
        // Completely flat HEAD-FIRST horizontal Superman dive (~ -88°)!
        const k = smooth(p / 0.42);
        T.bodyY = lerp(0.95, 1.14, k);
        T.bodyRotX = lerp(-0.52, -1.54, k); // Flat horizontal head-first dive!
        T.spineRotX = 0.30 * k;
        T.headRotX = 0.82 * k; // Peering intensely forward over both outstretched arms!
        // BOTH arms thrust straight forward/down in parallel to plant firmly on altar!
        T.shLX = lerp(1.35, 2.56, k); T.shLZ = -0.12; T.elLX = lerp(0.38, 0.06, k);
        T.shRX = lerp(1.35, 2.56, k); T.shRZ = 0.12; T.elRX = lerp(0.38, 0.06, k);
        // BOTH legs stretched straight BACK behind the hips like Superman!
        T.hipLX = lerp(0.08, -0.34, k); T.kneeLX = lerp(-0.22, -0.08, k);
        T.hipRX = lerp(0.08, -0.28, k); T.kneeRX = lerp(-0.22, -0.10, k);
        // Blazing dual gold bracer flash on two-hand plant!
        const glint = p > 0.14 ? 1.0 : 0.45;
        T.bracerGlintL = glint;
        T.bracerGlintR = glint;
      } else if (p < 0.74) {
        // Explosive TWO-HAND CATAPULT: arms whip far BACK while knees shoot forward BETWEEN arms!
        const k = smoother((p - 0.42) / 0.32);
        T.bodyY = lerp(1.14, 1.06, k);
        T.bodyRotX = lerp(-1.54, -0.14, k);
        T.spineRotX = lerp(0.30, -0.36, k);
        T.headRotX = lerp(0.82, 0.22, k);
        T.shLX = lerp(2.56, -1.26, k); T.shLZ = lerp(-0.12, -0.56, k); T.elLX = lerp(0.06, 0.42, k);
        T.shRX = lerp(2.56, -1.26, k); T.shRZ = lerp(0.12, 0.56, k); T.elRX = lerp(0.06, 0.42, k);
        const tuck = Math.sin(k * PI);
        T.hipLX = lerp(-0.34, 1.64, k) + tuck * 0.48; T.kneeLX = -2.04 * tuck - 0.52;
        T.hipRX = lerp(-0.28, 1.74, k) + tuck * 0.48; T.kneeRX = -1.96 * tuck - 0.46;
        T.bracerGlintL = (1 - k) * 0.95;
        T.bracerGlintR = (1 - k) * 0.95;
      } else {
        // High-arc superhero catapult exit!
        const k = smooth((p - 0.74) / 0.26);
        T.bodyRotX = lerp(-0.14, -0.22, k);
        T.spineRotX = -0.24;
        T.shLX = lerp(-1.26, 0.52, k); T.shLZ = lerp(-0.56, -0.34, k); T.elLX = 0.68;
        T.shRX = lerp(-1.26, 0.68, k); T.shRZ = lerp(0.56, 0.34, k); T.elRX = 0.68;
        T.hipLX = lerp(1.64, 0.44, k); T.kneeLX = lerp(-0.52, -0.66, k);
        T.hipRX = lerp(1.74, 0.88, k); T.kneeRX = lerp(-0.46, -0.88, k);
      }
      return true;
    }

    // 5. REVERSE VAULT (vs Gainer): HAND-PLANTED 360° VERTICAL-AXIS PIROUETTE / BREAKDANCE FLAIR VAULT!
    if (state === 'reverse') {
      if (p < 0.20) {
        // Approach & crisp hand-plant pivot beside hip!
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
        // Full 360° vertical-axis pirouette with dramatic sideways breakdance FLAIR straddle!
        T.bodyRotY = lerp(0.98, TAU, k);
        T.bodyRotZ = arc * 1.22;
        T.bodyRotX = arc * 0.40;
        T.bodyY = 0.95 + arc * 0.24;
        T.spineRotX = -0.18 * arc;
        T.headRotY = -0.48 * arc;
        // Pivoting hand drives off altar while free arm whips wide!
        T.shRX = lerp(1.82, -0.48, k); T.shRZ = lerp(0.54, 1.38, arc); T.elRX = 0.12;
        T.shLX = lerp(1.42, 0.35, k); T.shLZ = -1.46 * arc - 0.25; T.elLX = 0.28;
        // Wide helicopter / breakdance flair straddle sweeping high overhead!
        T.hipLX = 1.72 * arc + 0.25; T.hipLZ = -0.82 * arc; T.kneeLX = -0.16 * arc - 0.12;
        T.hipRX = 1.48 * arc + 0.20; T.hipRZ = 0.86 * arc; T.kneeRX = -0.18 * arc - 0.12;
        T.bracerGlintR = Math.max(0, 1 - k * 1.35);
        T.bracerGlintL = Math.max(0, 0.92 - k * 1.35);
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyRotY = TAU;
        T.bodyRotZ = 0;
        T.bodyRotX = -0.16 * k;
        T.shLX = 0.38; T.shLZ = -0.52; T.elLX = 0.62;
        T.shRX = 0.38; T.shRZ = 0.52; T.elRX = 0.62;
        T.hipLX = 0.48; T.kneeLX = -0.82;
        T.hipRX = 0.38; T.kneeRX = -0.72;
      }
      return true;
    }

    // 6. GAINER (vs Reverse): ZERO-HAND-PLANT WIDE FORWARD-FLYING LAID-OUT MOON-KICK BACKFLIP!
    if (state === 'gainer') {
      // Explicitly zero hand-plant glint & zero yaw/roll — pure soaring open crescent!
      T.bracerGlintL = 0;
      T.bracerGlintR = 0;
      T.bodyRotY = 0;
      T.bodyRotZ = 0;
      if (p < 0.22) {
        // Violent SKYWARD MOON-KICK takeoff!
        const k = smooth(p / 0.22);
        T.bodyRotX = lerp(-0.15, 0.50, k);
        T.spineRotX = lerp(-0.08, 0.66, k); // Huge heroic open backbend crescent!
        T.headRotX = 0.48 * k;
        // Lead right leg kicks STRAIGHT SKYWARD while left leg stretches far behind (giant scissor split!)
        T.hipRX = lerp(0.65, 2.46, k); T.kneeRX = lerp(-0.42, -0.06, k); T.footRX = -0.42;
        T.hipLX = lerp(0.10, -1.02, k); T.kneeLX = -0.18;
        // Both arms thrown WIDE OPEN like eagle wings!
        T.shLX = lerp(0.55, 1.90, k); T.shLZ = lerp(-0.35, -1.52, k); T.elLX = 0.16;
        T.shRX = lerp(0.55, 1.90, k); T.shRZ = lerp(0.35, 1.52, k); T.elRX = 0.16;
      } else if (p < 0.84) {
        // Full open laid-out +2π backward crescent somersault while soaring far forward!
        const k = smoother((p - 0.22) / 0.62);
        const arc = Math.sin(k * PI);
        T.bodyRotX = lerp(0.50, TAU, k);
        T.spineRotX = 0.62 * arc; // Iconic wide open backbend layout!
        T.headRotX = 0.46 * arc;
        // Wide-spread soaring eagle wings!
        T.shLX = 0.48 * arc + 0.25; T.shLZ = -1.52 * arc - 0.36; T.elLX = 0.16;
        T.shRX = 0.48 * arc + 0.25; T.shRZ = 1.52 * arc + 0.36; T.elRX = 0.16;
        // Dramatic extended moon-kick scissor legs!
        T.hipRX = lerp(2.46, 0.32, k); T.kneeRX = lerp(-0.06, -0.58, k);
        T.hipLX = lerp(-1.02, 0.72, k); T.kneeLX = lerp(-0.18, -0.72, k);
      } else {
        const k = smooth((p - 0.84) / 0.16);
        T.bodyRotX = TAU;
        T.spineRotX = -0.20;
        T.shLX = 0.35; T.shLZ = -0.68; T.elLX = 0.55;
        T.shRX = 0.35; T.shRZ = 0.68; T.elRX = 0.55;
        T.hipLX = 0.54; T.kneeLX = -0.88;
        T.hipRX = 0.40; T.kneeRX = -0.74;
      }
      return true;
    }

    // 7. CORK (vs Backflip): EXTENDED DIAGONAL J-STEP TWISTING ROCKET (LONG LAYOUT + 360° LONGITUDINAL SPIN!)
    if (state === 'cork') {
      if (p < 0.18) {
        // Explosive diagonal J-step whip — straight lead leg kicks diagonally skyward!
        const k = smooth(p / 0.18);
        T.bodyRotY = lerp(0, 0.64, k);
        T.bodyRotZ = lerp(0, 0.56, k);
        T.bodyRotX = lerp(0, 0.38, k);
        T.hipRX = lerp(0.4, 2.14, k); T.hipRZ = 0.48 * k; T.kneeRX = -0.10;
        T.hipLX = -0.56 * k; T.kneeLX = -0.18;
        T.shLX = 1.95 * k; T.shLZ = -0.96 * k; T.elLX = 0.30;
        T.shRX = 1.68 * k; T.shRZ = 0.88 * k; T.elRX = 0.30;
      } else if (p < 0.88) {
        // LONG FULLY-EXTENDED LAYOUT ROCKET (zero knee tuck!) spinning 360° longitudinally off-axis!
        const k = smoother((p - 0.18) / 0.70);
        const mid = Math.sin(k * PI);
        T.bodyRotX = lerp(0.38, TAU, k);
        T.bodyRotY = lerp(0.64, TAU, k);
        T.bodyRotZ = 0.56 * (1 - k) + mid * 0.84;
        T.spineRotX = 0.18 * mid; // Long stretched aerodynamic rocket spine!
        // Arms hugged TIGHT crossed across chest for rapid longitudinal twist!
        T.shLX = 0.64 * mid + 0.22; T.shLY = 0.52 * mid; T.shLZ = 0.44 * mid - 0.10; T.elLX = 2.12 * mid + 0.30;
        T.shRX = 0.64 * mid + 0.22; T.shRY = -0.52 * mid; T.shRZ = -0.44 * mid + 0.10; T.elRX = 2.12 * mid + 0.30;
        // Razor-straight pencil-layout crossed legs (total silhouette opposite of tucked Backflip!)
        T.hipLX = 0.08 * mid + 0.04; T.hipLZ = 0.16 * mid; T.kneeLX = -0.06 * mid - 0.06;
        T.hipRX = 0.14 * mid + 0.06; T.hipRZ = -0.16 * mid; T.kneeRX = -0.08 * mid - 0.06;
      } else {
        const k = smooth((p - 0.88) / 0.12);
        T.bodyRotX = TAU;
        T.bodyRotY = TAU;
        T.bodyRotZ = 0;
        T.pelvisY = lerp(-0.04, -0.18, k);
        T.spineRotX = -0.24;
        T.shLX = 0.35; T.shLZ = -0.92; T.elLX = 0.45;
        T.shRX = 0.35; T.shRZ = 0.92; T.elRX = 0.45;
        T.hipLX = 0.52; T.kneeLX = -0.92;
        T.hipRX = 0.42; T.kneeRX = -0.78;
      }
      return true;
    }

    // 8. THIEF VAULT (vs Kong): FEET-FIRST RECLINED (~38°) SPEED-HURDLE (BOTH LEGS STRAIGHT AHEAD, ONE trailing hand!)
    if (state === 'thief') {
      if (p < 0.30) {
        // Exact visual opposite of Kong: torso reclines CLEARLY BACKWARD (+0.66 rad ≈ 38°) while BOTH legs shoot STRAIGHT AHEAD!
        const k = smooth(p / 0.30);
        T.bodyY = lerp(0.95, 0.84, k); // Ultra-low flat ground-skimming speed-hurdle profile!
        T.bodyRotX = lerp(0.06, 0.66, k); // Reclined backward seated hurdle posture (~38°)!
        T.bodyRotY = lerp(0, 0.34, k);
        T.bodyRotZ = lerp(0, -0.18, k);
        T.spineRotX = -0.10;
        T.headRotX = -0.34; // Eyes locked forward over outstretched toes!
        T.headRotY = -0.28 * k;
        // BOTH LEGS EXTENDED STRAIGHT FORWARD ahead of body skimming the stone rail!
        T.hipLX = lerp(0.55, 1.38, k); T.kneeLX = lerp(-0.35, -0.08, k); T.footLX = 0.24;
        T.hipRX = lerp(0.40, 1.24, k); T.kneeRX = lerp(-0.35, -0.10, k); T.footRX = 0.22;
        // ONE trailing hand (Right) reaches straight BEHIND hip to tap the rail!
        T.shRX = lerp(0.1, -1.16, k); T.shRZ = 0.40; T.elRX = 0.08;
        T.shLX = lerp(0.5, 1.06, k); T.shLZ = -0.58; T.elLX = 0.52;
        T.bracerGlintR = 1.0;
        T.bracerGlintL = 0;
      } else if (p < 0.72) {
        // Seamless mid-hurdle hand-swap: legs stay straight ahead while trailing hand swaps R -> L behind hip!
        const k = smoother((p - 0.30) / 0.42);
        T.bodyY = 0.84 + Math.sin(k * PI) * 0.05;
        T.bodyRotX = lerp(0.66, 0.48, k);
        T.bodyRotY = lerp(0.34, -0.34, k);
        T.bodyRotZ = lerp(-0.18, 0.18, k);
        T.headRotX = -0.28;
        T.headRotY = lerp(-0.28, 0.26, k);
        // Legs stay laser-straight & sleek ahead of the hips!
        T.hipLX = lerp(1.38, 1.22, k); T.kneeLX = lerp(-0.08, -0.14, k);
        T.hipRX = lerp(1.24, 1.40, k); T.kneeRX = lerp(-0.10, -0.08, k);
        // Hand swap: Right swings up-forward, Left reaches straight BEHIND hip to push off!
        T.shRX = lerp(-1.16, 1.10, k); T.shRZ = lerp(0.40, 0.52, k); T.elRX = lerp(0.08, 0.54, k);
        T.shLX = lerp(1.06, -1.18, k); T.shLZ = lerp(-0.58, -0.40, k); T.elLX = lerp(0.52, 0.08, k);
        T.bracerGlintR = Math.max(0, 1 - k * 2.2);
        T.bracerGlintL = clamp((k - 0.22) * 1.9, 0, 1);
      } else {
        // Silky low-profile speed-preserving sprint touchdown!
        const k = smooth((p - 0.72) / 0.28);
        T.bodyY = lerp(0.84, 0.95, k);
        T.bodyRotX = lerp(0.48, -0.30, k);
        T.bodyRotY = lerp(-0.34, 0, k);
        T.bodyRotZ = lerp(0.18, 0, k);
        T.spineRotX = -0.38;
        T.shLX = lerp(-1.18, 0.58, k); T.shLZ = -0.22; T.elLX = 1.08;
        T.shRX = lerp(1.10, -0.38, k); T.shRZ = 0.22; T.elRX = 1.08;
        T.hipLX = lerp(1.22, 0.38, k); T.kneeLX = lerp(-0.14, -0.68, k);
        T.hipRX = lerp(1.40, 0.88, k); T.kneeRX = lerp(-0.08, -0.96, k);
      }
      return true;
    }

    return false;
  }

  _applyPoseToJoints(speedRatio) {
    const P = this._p;

    this.bodyRoot.position.set(P.bodyX, P.bodyY, P.bodyZ);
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

    // Dynamic Split-Coattail Panels (automatically clear moving thighs & flare with speed!)
    const windLift = speedRatio * 0.28;
    const flClear = Math.max(0, P.hipLX) * 0.65;
    const frClear = Math.max(0, P.hipRX) * 0.65;
    const blClear = Math.max(0, -P.hipLX) * 0.55;
    const brClear = Math.max(0, -P.hipRX) * 0.55;

    this.coattails.frontL.rotation.x = 0.14 + flClear;
    this.coattails.frontL.rotation.z = -0.08 - flClear * 0.18;
    this.coattails.frontR.rotation.x = 0.14 + frClear;
    this.coattails.frontR.rotation.z = 0.08 + frClear * 0.18;

    this.coattails.backL.rotation.x = -0.18 - windLift - blClear;
    this.coattails.backL.rotation.z = -0.06 - windLift * 0.15;
    this.coattails.backR.rotation.x = -0.18 - windLift - brClear;
    this.coattails.backR.rotation.z = 0.06 + windLift * 0.15;
  }

  /**
   * Drives the 7-segment articulated 3D curved baboon tail dynamically per state!
   */
  _updateBaboonTail(state, p, runCycle, speedRatio, t) {
    // Classic olive baboon "arched broken-stick" base curve (base rises up, mid arches, tip droops/curls)
    const basePitch = [0.46, 0.34, 0.12, -0.28, -0.34, -0.24, -0.14];
    const segs = this.tailSegs;

    for (let i = 0; i < segs.length; i++) {
      const f = i / 6;
      let rx = basePitch[i];
      let ry = 0;

      if (state === 'idle') {
        rx += Math.sin(t * 2.1 - f * 1.8) * 0.08;
        ry = Math.sin(t * 1.65 - f * 2.1) * (0.14 + f * 0.12);
      } else if (state === 'run' || state === 'sprint') {
        const flat = state === 'sprint' ? 0.68 : 0.45;
        rx = lerp(rx, 0.06 - f * 0.08, flat) + Math.cos(runCycle - f * 1.6) * 0.08;
        ry = Math.sin(runCycle - f * 1.9) * (0.18 + speedRatio * 0.10);
      } else if (state === 'kong' || state === 'thief' || state === 'leap_of_faith') {
        // Streams straight & taut like a feathered rudder behind the horizontal/diving assassin!
        rx = lerp(0.05, -0.04, f) + Math.sin(t * 14 - f * 2.8) * 0.06;
        ry = Math.sin(t * 11 - f * 2.5) * 0.09;
      } else if (state === 'reverse' || state === 'cork') {
        // Dramatic helical whip trailing the 360° spin!
        const whip = Math.sin(p * PI);
        rx = lerp(0.28, -0.18, f) + Math.cos(p * TAU - f * 1.5) * 0.22 * whip;
        ry = (state === 'cork' ? -0.42 : 0.46) * whip * (0.4 + f * 0.8);
      } else if (state === 'backflip' || state === 'frontflip' || state === 'sideflip' || state === 'gainer') {
        // Arches cleanly along the acrobatic rotation!
        const sign = state === 'frontflip' ? -1 : 1;
        rx = sign * (0.28 + f * 0.14) * Math.sin(p * PI);
        ry = state === 'sideflip' ? Math.sin(p * PI) * 0.35 : Math.sin(t * 8 - f) * 0.1;
      } else if (state === 'synchronize') {
        // Graceful windswept banner curl behind the Eagle Perch!
        rx = basePitch[i] * 0.72 + Math.sin(t * 4.2 - f * 2.2) * 0.12;
        ry = 0.22 + Math.sin(t * 3.1 - f * 2.4) * 0.24;
      } else {
        // Jump / Fall / Wallslide / Ledge / Mantle
        rx = basePitch[i] * 0.65 + Math.sin(t * 6.0 - f * 2.0) * 0.1;
        ry = Math.sin(t * 4.8 - f * 2.0) * 0.16;
      }

      segs[i].rotation.x = rx;
      segs[i].rotation.y = ry;
    }
  }

  /**
   * Eagle Vision hero pop, gold bracer vault glint, Animus invuln shimmer, and Corkscrew aura!
   */
  _updateMaterialsAndAura(state, p, t, ev, invulnTimer) {
    const C = this._col;

    // 1. Glowing Eyes: Golden-Amber -> Electric Animus Cyan (#38f6ff) in Eagle Vision!
    this.matEyeGlow.color.lerpColors(C.eyeAmber, C.eyeCyan, ev);
    this.matEyeGlow.emissive.lerpColors(C.eyeAmberEm, C.eyeCyan, ev);
    this.matEyeGlow.emissiveIntensity = lerp(1.45, 2.75, ev) + Math.sin(t * 6) * 0.12;

    // 2. Ivory Hood, Tunic & Outer Cape Hero Pop in Eagle Vision
    this.matIvory.color.lerpColors(C.ivoryBase, C.ivoryEV, ev * 0.85);
    this.matIvory.emissive.lerpColors(C.ivoryEmOff, C.ivoryEmEV, ev);
    this.matIvory.emissiveIntensity = ev * 0.52;

    this.matCapeOuter.color.lerpColors(C.ivoryBase, C.ivoryEV, ev * 0.85);
    this.matCapeOuter.emissive.lerpColors(C.ivoryEmOff, C.ivoryEmEV, ev);
    this.matCapeOuter.emissiveIntensity = ev * 0.48;

    // 3. Crimson Silk & Cape Lining
    this.matCrimson.color.lerpColors(C.crimsonBase, C.crimsonEV, ev * 0.65);
    this.matCrimson.emissive.lerpColors(C.crimsonEmOff, C.crimsonEmEV, ev);
    this.matCrimson.emissiveIntensity = 0.2 + ev * 0.55;

    this.matSashRibbon.color.copy(this.matCrimson.color);
    this.matSashRibbon.emissive.copy(this.matCrimson.emissive);
    this.matSashRibbon.emissiveIntensity = this.matCrimson.emissiveIntensity;

    // 4. Fur Subtle Cobalt-Silver Shift in Eagle Vision (keeps primate readable!)
    this.matFur.color.lerpColors(C.furBase, C.furEV, ev * 0.72);
    this.matFur.emissive.lerpColors(C.furEmOff, C.furEmEV, ev);
    this.matFur.emissiveIntensity = ev * 0.35;

    // 5. Gold Trim & Vault Bracer Glint!
    this.matGold.color.lerpColors(C.goldBase, C.goldEV, ev * 0.6);
    this.matGold.emissive.lerpColors(C.goldEmOff, C.goldEmEV, ev);
    this.matGold.emissiveIntensity = 0.25 + ev * 0.65;

    const gL = clamp(this._p.bracerGlintL, 0, 1);
    const gR = clamp(this._p.bracerGlintR, 0, 1);
    this.matBracerGoldL.color.copy(this.matGold.color);
    this.matBracerGoldL.emissive.lerpColors(this.matGold.emissive, C.goldEmGlint, gL);
    this.matBracerGoldL.emissiveIntensity = this.matGold.emissiveIntensity + gL * 2.2;

    this.matBracerGoldR.color.copy(this.matGold.color);
    this.matBracerGoldR.emissive.lerpColors(this.matGold.emissive, C.goldEmGlint, gR);
    this.matBracerGoldR.emissiveIntensity = this.matGold.emissiveIntensity + gR * 2.2;

    // 6. Brief Animus Holographic Cyan Flicker on Invulnerability/Desync
    if (invulnTimer > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 36);
      this.matIvory.emissive.lerp(C.eyeCyan, pulse * 0.65);
      this.matIvory.emissiveIntensity = Math.max(this.matIvory.emissiveIntensity, pulse * 1.15);
    }

    // 7. Corkscrew Glowing Animus Cyan-Gold Aura Ring (plus subtle EV rim ring!)
    const corkStrength = state === 'cork' ? Math.sin(p * PI) : 0;
    const evRing = ev * 0.22;
    const auraAlpha = Math.max(corkStrength * 0.96, evRing);

    if (auraAlpha > 0.02) {
      this.corkAuraGroup.visible = true;
      this.matAuraCyan.opacity = auraAlpha;
      this.matAuraGold.opacity = Math.max(corkStrength * 0.88, evRing * 0.5);
      const scale = state === 'cork' ? 1.12 + corkStrength * 0.42 : 1.04 + Math.sin(t * 3.5) * 0.04;
      this.corkAuraGroup.scale.setScalar(scale);
      this._auraRingCyan.rotation.z = t * (state === 'cork' ? 12.5 : 1.8);
      this._auraRingGold.rotation.z = -t * (state === 'cork' ? 10.6 : 1.4);
      for (let i = 0; i < this._auraShards.length; i++) {
        const ang = t * (state === 'cork' ? 9.4 : 1.6) + (i * TAU) / this._auraShards.length;
        const rad = state === 'cork' ? 0.72 : 0.72;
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
   * Steps real-time world-space Verlet 3D cloth chains and rebuilds cape & sash meshes!
   */
  _updateWorldCloth(player, state, p, dt, t) {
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
    // Character backward direction in world space (local +Z rotated by yaw)
    const backX = Math.sin(yaw);
    const backZ = Math.cos(yaw);
    // Character right direction in world space (local +X rotated by yaw)
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const vx = safeNum(player.vx, 0);
    const vy = safeNum(player.vy, 0);
    const vz = safeNum(player.vz, 0);

    // State-driven aerodynamic wind, gravity & sinusoidal wave-whip!
    let windX = backX * 4.2 - vx * 0.55;
    let windY = -vy * 0.24;
    let windZ = backZ * 4.2 - vz * 0.55;
    let gravity = -11.5;
    let waveAmp = 4.6;
    let waveFreq = 7.4;
    let swirl = 0;

    if (state === 'synchronize') {
      // Dramatic high-altitude temple wind billowing cape & crimson sashes wide!
      const gust = 11.5 + Math.sin(t * 2.2) * 3.8;
      windX = backX * gust + rightX * 3.2;
      windZ = backZ * gust + rightZ * 3.2;
      windY = 2.6 + Math.cos(t * 3.4) * 1.6;
      gravity = -5.2;
      waveAmp = 9.5;
      waveFreq = 10.2;
    } else if (state === 'leap_of_faith') {
      // Cape & sashes streaming dramatically skyward in the Eagle Dive!
      windX = backX * 4.5 - vx * 0.4;
      windZ = backZ * 4.5 - vz * 0.4;
      windY = 18.5;
      gravity = -3.2;
      waveAmp = 10.5;
      waveFreq = 13.5;
    } else if (state === 'cork') {
      // Tight helical twisting vortex around the spinning rocket body!
      swirl = 18.5;
      gravity = -5.2;
      waveAmp = 9.8;
      waveFreq = 13.5;
    } else if (state === 'sideflip') {
      // Lateral radial propeller flare perpendicular to flight path!
      const sDir = safeNum(player.sideflipDir, 1) >= 0 ? 1 : -1;
      swirl = sDir * 14.5;
      windX += rightX * sDir * 7.2 * Math.cos(p * TAU);
      windZ += rightZ * sDir * 7.2 * Math.cos(p * TAU);
      gravity = -5.8;
      waveAmp = 9.2;
      waveFreq = 11.8;
    } else if (state === 'reverse') {
      // Dramatic 360° S-ribbon crimson swirl flaring outward from pirouette!
      swirl = -16.5;
      windY += 5.2 * Math.sin(p * PI);
      gravity = -6.2;
      waveAmp = 10.2;
      waveFreq = 11.8;
    } else if (state === 'gainer') {
      // Cape & sashes billow WIDE like soaring crimson-lined eagle wings!
      windX = backX * 11.5 - vx * 0.65;
      windZ = backZ * 11.5 - vz * 0.65;
      windY = 6.5 * Math.sin(p * PI) - vy * 0.18;
      gravity = -4.5;
      waveAmp = 11.0;
      waveFreq = 10.5;
    } else if (state === 'kong' || state === 'thief') {
      // Razor-flat high-speed wind-stream behind the vault!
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

      // Pin root node cleanly to world anchor
      nodes[0].pos.copy(anchor);
      nodes[0].prev.copy(anchor);

      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        const frac = i / (nodes.length - 1);

        const velX = (n.pos.x - n.prev.x) * dampFactor;
        const velY = (n.pos.y - n.prev.y) * dampFactor;
        const velZ = (n.pos.z - n.prev.z) * dampFactor;

        n.prev.copy(n.pos);

        // Sinusoidal 3D perpendicular wave-whip ripple!
        const wave = Math.sin(t * waveFreq - i * 0.72 + phase) * waveAmp * frac;
        const liftWave = Math.cos(t * waveFreq * 0.78 - i * 0.55 + phase) * waveAmp * 0.28 * frac;

        // Swirl tangential impulse for Cork / Sideflip / Reverse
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

        // Soft ground clearance when player is near ground
        if (player.grounded && n.pos.y < floorY) {
          n.pos.y = floorY;
        }
      }

      // Distance constraint solver (4 passes for crisp inextensible silk!)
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

      // Final NaN guard
      for (let i = 0; i < nodes.length; i++) {
        const p3 = nodes[i].pos;
        if (!Number.isFinite(p3.x) || !Number.isFinite(p3.y) || !Number.isFinite(p3.z)) {
          p3.copy(anchor);
          nodes[i].prev.copy(anchor);
        }
      }
    };

    stepChain(this.capeChain, this._wCapeC, 0.0, 1.0, 1.0, 0);
    stepChain(this.sashLChain, this._wSashL, 1.85, 1.18, 0.85, -0.9);
    stepChain(this.sashRChain, this._wSashR, 3.35, 1.06, 0.92, 0.9);

    this._rebuildClothMeshes(yaw, state, t);
  }

  _rebuildClothMeshes(yaw, state, t) {
    const rightRef = this._vRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const tan = this._vTangent;
    const side = this._vSide;
    const norm = this._vNorm;

    // 1. Rebuild Curved 3-Column Pointed Assassin Cape Geometry
    const capePos = this.capeGeo.attributes.position.array;
    const capeNodes = this.capeChain.nodes;
    const nCape = capeNodes.length;

    // Shoulder span vector from actual 3D shoulder anchors for exact attachment!
    const shSide = this._vA.subVectors(this._wCapeR, this._wCapeL);
    const shHalfW = Math.max(0.18, shSide.length() * 0.5);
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

      // Blend shoulder orientation at top with smooth ribbon side vector along tail
      norm.crossVectors(tan, shSide);
      if (norm.lengthSq() < 1e-5) norm.set(0, 1, 0);
      else norm.normalize();
      side.crossVectors(norm, tan).normalize();

      // Iconic Assassin pointed cape profile: broad at shoulders -> lush billow -> razor V-tip!
      let halfW;
      if (f < 0.55) {
        halfW = lerp(shHalfW, 0.29, smooth(f / 0.55));
      } else {
        halfW = lerp(0.29, 0.018, Math.pow((f - 0.55) / 0.45, 1.25));
      }

      // Subtle 3D cloth camber (center bows slightly outward for volumetric folds!)
      const bow = (0.025 + Math.sin(t * 7 - i * 0.6) * 0.012) * Math.sin(f * PI);

      const baseIdx = i * 9; // 3 cols × 3 floats
      // Left edge
      capePos[baseIdx + 0] = curr.x - side.x * halfW;
      capePos[baseIdx + 1] = curr.y - side.y * halfW;
      capePos[baseIdx + 2] = curr.z - side.z * halfW;
      // Arched Center Spine
      capePos[baseIdx + 3] = curr.x + norm.x * bow;
      capePos[baseIdx + 4] = curr.y + norm.y * bow;
      capePos[baseIdx + 5] = curr.z + norm.z * bow;
      // Right edge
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
