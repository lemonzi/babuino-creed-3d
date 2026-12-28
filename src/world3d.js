/* ============================================================================
 * Creed of the Canopy 3D: Babuino — 3D Mayan/Khmer Jungle Sanctuary World
 * 100% offline procedural PBR CanvasTextures, custom atmospheric Sky Dome,
 * volumetric-look 3D God-Ray cones, soaring Golden Eagle, Mayan pyramids,
 * Ceiba/Banyan rainforest canopy, interactive parkour architecture, animated
 * waterfalls/braziers/banners, Viewpoint Eagle Perch + Hay Bed, and real-time
 * Assassin's Creed Eagle Vision material/lighting interpolation.
 * ============================================================================ */

import * as THREE from 'three';
import { PALETTES } from './config.js';

const _cA = new THREE.Color();
const _cB = new THREE.Color();
const _cOut = new THREE.Color();
const _vA = new THREE.Vector3();

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

/* Deterministic seeded PRNG for consistent organic forest & stone placement */
function makeRng(seed) {
  let s = (seed | 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/* --------------------------------------------------------------------------
 * Offline Procedural CanvasTexture Builders (Headless-Safe)
 * -------------------------------------------------------------------------- */
function buildCanvasTexture(w, h, drawFn, { repeat = true, srgb = true } = {}) {
  if (typeof document === 'undefined') {
    const data = new Uint8Array(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 185; data[i + 1] = 175; data[i + 2] = 155; data[i + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.needsUpdate = true;
    return tex;
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) drawFn(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createStoneTextures(pal) {
  const rng = makeRng(4019);

  // Diffuse weathered Mayan limestone ashlar + carved Assassin chevron frieze band
  const map = buildCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = pal.stoneMortar;
    ctx.fillRect(0, 0, w, h);

    const rows = 8;
    const rowH = h / rows;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const isFrieze = r === 1;
      const cols = isFrieze ? 4 : (4 + (r % 2));
      const colW = w / cols;
      const offsetX = (r % 2) * colW * 0.5;

      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offsetX;
        const pad = 4;
        const bw = colW - pad * 2;
        const bh = rowH - pad * 2;

        // Individual weathered limestone tone variation
        const shade = (rng() - 0.5) * 26;
        _cA.set(pal.stoneBase);
        const rr = Math.max(0, Math.min(255, Math.round(_cA.r * 255 + shade)));
        const gg = Math.max(0, Math.min(255, Math.round(_cA.g * 255 + shade * 0.95)));
        const bb = Math.max(0, Math.min(255, Math.round(_cA.b * 255 + shade * 0.85)));

        const grad = ctx.createLinearGradient(bx, y + pad, bx, y + pad + bh);
        grad.addColorStop(0, `rgb(${Math.min(255, rr + 18)},${Math.min(255, gg + 16)},${Math.min(255, bb + 12)})`);
        grad.addColorStop(0.55, `rgb(${rr},${gg},${bb})`);
        grad.addColorStop(1, `rgb(${Math.max(0, rr - 22)},${Math.max(0, gg - 20)},${Math.max(0, bb - 18)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(bx + pad, y + pad, bw, bh);

        // Chiseled sunlit top-left bevel highlight
        ctx.strokeStyle = 'rgba(255,248,225,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + pad + 1, y + pad + 1, bw - 2, bh - 2);

        // Carved Mayan Sun-Spiral & Step-Fret motif on frieze row
        if (isFrieze) {
          ctx.save();
          ctx.strokeStyle = pal.stoneTrim;
          ctx.globalAlpha = 0.56;
          ctx.lineWidth = 3.2;
          const cx = bx + colW * 0.5;
          const cy = y + rowH * 0.5;
          const r = Math.min(bw, bh) * 0.30;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 1.65);
          ctx.stroke();

          ctx.strokeStyle = pal.stoneDark;
          ctx.globalAlpha = 0.48;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.52, Math.PI * 0.35, Math.PI * 1.95);
          ctx.stroke();

          ctx.strokeStyle = pal.stoneTrim;
          ctx.globalAlpha = 0.42;
          ctx.strokeRect(bx + pad + 6, y + pad + 5, bw - 12, bh - 10);
          ctx.restore();
        }
      }
    }

    // Fine limestone porous grain & weathering speckles
    for (let i = 0; i < 2400; i++) {
      const gx = rng() * w;
      const gy = rng() * h;
      const sz = 1 + rng() * 2.4;
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,248,230,0.09)' : 'rgba(28,22,18,0.12)';
      ctx.fillRect(gx, gy, sz, sz);
    }

    // Subtle mossy seepage along top mortar courses
    const mossGrad = ctx.createLinearGradient(0, 0, 0, h * 0.24);
    mossGrad.addColorStop(0, pal.moss);
    mossGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = mossGrad;
    ctx.fillRect(0, 0, w, h * 0.24);
    ctx.globalAlpha = 1.0;
  }, { repeat: true, srgb: true });

  // Matching grayscale bump map for crisp directional-sun limestone relief
  const bump = buildCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, w, h);

    const rows = 8;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const isFrieze = r === 1;
      const cols = isFrieze ? 4 : (4 + (r % 2));
      const colW = w / cols;
      const offsetX = (r % 2) * colW * 0.5;
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offsetX;
        const pad = 2.5;
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(bx + pad, y + pad, colW - pad * 2, rowH - pad * 2);
        if (isFrieze) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          const cx = bx + colW * 0.5;
          const cy = y + rowH * 0.5;
          ctx.beginPath();
          ctx.moveTo(cx - colW * 0.28, cy + rowH * 0.2);
          ctx.lineTo(cx, cy - rowH * 0.24);
          ctx.lineTo(cx + colW * 0.28, cy + rowH * 0.2);
          ctx.stroke();
        }
      }
    }
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
  }, { repeat: true, srgb: false });

  return { map, bump };
}

function createMossCapTextures(pal) {
  const rng = makeRng(7717);
  const map = buildCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = pal.moss;
    ctx.fillRect(0, 0, w, h);

    // Rich layered jungle moss & sunlit golden-green lichen clusters
    for (let i = 0; i < 420; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = 4 + rng() * 14;
      const roll = rng();
      ctx.fillStyle = roll < 0.35 ? pal.mossDark : (roll < 0.78 ? pal.mossLight : pal.stoneBase);
      ctx.globalAlpha = roll >= 0.78 ? 0.26 : 0.42;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, { repeat: true, srgb: true });

  const bump = buildCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#777777';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rng() < 0.5 ? '#c4c4c4' : '#3a3a3a';
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 2 + rng() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, { repeat: true, srgb: false });

  return { map, bump };
}

function createWoodTextures(pal) {
  const rng = makeRng(9123);
  const map = buildCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = pal.woodBase;
    ctx.fillRect(0, 0, w, h);

    const planks = 4;
    const pH = h / planks;
    for (let p = 0; p < planks; p++) {
      const py = p * pH;
      ctx.fillStyle = p % 2 === 0 ? pal.woodBase : pal.woodLight;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(0, py, w, pH - 2);
      ctx.globalAlpha = 1;

      // Fine wood grain fibers
      for (let g = 0; g < 36; g++) {
        const gy = py + rng() * (pH - 3);
        ctx.strokeStyle = rng() < 0.5 ? pal.woodDark : pal.woodLight;
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 1 + rng() * 1.6;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.33, gy + (rng() - 0.5) * 6, w * 0.66, gy + (rng() - 0.5) * 6, w, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.woodDark;
      ctx.fillRect(0, py + pH - 2.5, w, 2.5);
    }
  }, { repeat: true, srgb: true });

  const bump = buildCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = rng() < 0.5 ? '#d0d0d0' : '#404040';
      ctx.lineWidth = 1.2;
      const y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, { repeat: true, srgb: false });

  return { map, bump };
}

function createBannerTexture(pal, variant = 'crimson') {
  // Original Woven Turquoise-Jade, Sunset-Terracotta & Golden Sun-Spiral Jungle Banners (zero AC chevrons!)
  const isTerracotta = variant === 'crimson' || variant === 'terracotta';
  return buildCanvasTexture(256, 256, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (isTerracotta) {
      bg.addColorStop(0, '#e3633e');
      bg.addColorStop(0.65, '#bd4226');
      bg.addColorStop(1, '#7d2416');
    } else {
      bg.addColorStop(0, '#1fa68c');
      bg.addColorStop(0.65, '#137563');
      bg.addColorStop(1, '#0d4a40');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Hand-woven jungle textile texture
    ctx.strokeStyle = 'rgba(255,244,210,0.12)';
    ctx.lineWidth = 1.2;
    for (let y = 0; y < h; y += 7) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x < w; x += 7) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    // Burnished Sun-Gold & Jade geometric border stripes
    ctx.fillStyle = pal.clothGold || '#f0b84b';
    ctx.fillRect(10, 0, 12, h);
    ctx.fillRect(w - 22, 0, 12, h);
    ctx.fillStyle = isTerracotta ? '#2ee6a6' : '#f5d27a';
    ctx.fillRect(26, 0, 6, h);
    ctx.fillRect(w - 32, 0, 6, h);

    // Radiating Golden Sun-Spiral Emblem in center
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.48;
    const accent = pal.clothGold || '#f0b84b';
    const core = isTerracotta ? '#fff2c4' : '#2ee6a6';

    // 8 radiating solar triangles
    ctx.fillStyle = accent;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68);
      ctx.lineTo(cx + Math.cos(a + 0.18) * 50, cy + Math.sin(a + 0.18) * 50);
      ctx.lineTo(cx + Math.cos(a - 0.18) * 50, cy + Math.sin(a - 0.18) * 50);
      ctx.closePath();
      ctx.fill();
    }

    // Concentric golden spiral
    ctx.strokeStyle = accent;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 1.65);
    ctx.stroke();

    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, Math.PI * 0.35, Math.PI * 1.95);
    ctx.stroke();

    // Glowing jade/gold center sun-jewel
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();

    // Woven diamond hem band at bottom
    ctx.fillStyle = accent;
    ctx.fillRect(10, h - 28, w - 20, 12);
    ctx.restore();
  }, { repeat: false, srgb: true });
}

function createCrumbleSlabTexture(pal) {
  const rng = makeRng(6113);
  const map = buildCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = pal.stoneDark || '#69533e';
    ctx.fillRect(0, 0, w, h);

    // Weathered cracked ancient stone blocks
    ctx.fillStyle = pal.stoneBase || '#ccb58b';
    ctx.fillRect(6, 6, w - 12, h - 12);

    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,245,215,0.12)' : 'rgba(24,18,14,0.16)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }

    // Criss-crossing ancient cracks laced with glowing golden dust seams!
    const drawCrack = (x0, y0, x1, y1, width, glow) => {
      const mx = (x0 + x1) * 0.5 + (rng() - 0.5) * 44;
      const my = (y0 + y1) * 0.5 + (rng() - 0.5) * 44;
      ctx.strokeStyle = glow ? 'rgba(255, 210, 88, 0.92)' : '#2b1f16';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(mx, my, x1, y1);
      ctx.stroke();
    };

    const fissures = [
      [18, 0, 126, 134],
      [242, 22, 126, 134],
      [126, 134, 48, 256],
      [126, 134, 218, 256],
      [0, 118, 126, 134],
      [256, 152, 126, 134]
    ];
    for (let i = 0; i < fissures.length; i++) {
      const f = fissures[i];
      drawCrack(f[0], f[1], f[2], f[3], 9, false);
      drawCrack(f[0], f[1], f[2], f[3], 3.8, true);
    }

    // Subtle golden warning border around slab perimeter
    ctx.strokeStyle = 'rgba(240, 184, 75, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  }, { repeat: false, srgb: true });

  return map;
}

function createWaterfallTexture(pal) {
  const rng = makeRng(3311);
  return buildCanvasTexture(256, 512, (ctx, w, h) => {
    const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
    baseGrad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    baseGrad.addColorStop(0.12, pal.water);
    baseGrad.addColorStop(0.5, pal.waterTop);
    baseGrad.addColorStop(0.88, pal.water);
    baseGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Vertical foaming water ribbons (tile cleanly vertically!)
    for (let i = 0; i < 85; i++) {
      const sx = 18 + rng() * (w - 36);
      const sw = 3 + rng() * 14;
      const sh = 65 + rng() * 180;
      const sy = rng() * h;
      const g = ctx.createLinearGradient(0, sy, 0, sy + sh);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.58)');
      g.addColorStop(0.7, 'rgba(220,255,252,0.34)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx, sy, sw, sh);
      if (sy + sh > h) {
        ctx.fillRect(sx, sy - h, sw, sh);
      }
    }
  }, { repeat: true, srgb: true });
}

function createSoftHaloTexture() {
  return buildCanvasTexture(128, 128, (ctx, w, h) => {
    const cx = w * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.24, 'rgba(255,250,230,0.75)');
    g.addColorStop(0.55, 'rgba(255,220,160,0.22)');
    g.addColorStop(1.0, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { repeat: false, srgb: true });
}

function createContactShadowTexture() {
  return buildCanvasTexture(128, 128, (ctx, w, h) => {
    const cx = w * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(8, 14, 10, 0.88)');
    g.addColorStop(0.45, 'rgba(8, 14, 10, 0.52)');
    g.addColorStop(0.78, 'rgba(8, 14, 10, 0.14)');
    g.addColorStop(1.0, 'rgba(8, 14, 10, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { repeat: false, srgb: true });
}

/**
 * Bulletproof Procedural Sky Dome Gradient CanvasTexture (ZERO custom GLSL ShaderMaterials!)
 * Renders crisp biome horizon -> zenith -> nadir gradient + warm atmospheric solar glow band.
 */
function createSkyGradientTexture(pal, isCanopySight = false) {
  return buildCanvasTexture(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (isCanopySight) {
      // Deep moonlit rainforest-emerald & luminous jade Canopy Sight sky
      g.addColorStop(0.00, '#041417');
      g.addColorStop(0.26, '#08292b');
      g.addColorStop(0.48, '#134c47');
      g.addColorStop(0.56, '#1c6356');
      g.addColorStop(1.00, '#061a18');
    } else {
      g.addColorStop(0.00, pal.skyTop);
      g.addColorStop(0.32, pal.skyMid);
      g.addColorStop(0.50, pal.skyHorizon);
      g.addColorStop(0.68, pal.skyBottom);
      g.addColorStop(1.00, pal.skyBottom);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle organic horizon mist / aurora shimmer band
    const haze = ctx.createLinearGradient(0, h * 0.36, 0, h * 0.62);
    if (isCanopySight) {
      haze.addColorStop(0.0, 'rgba(46, 230, 166, 0)');
      haze.addColorStop(0.5, 'rgba(46, 230, 166, 0.24)');
      haze.addColorStop(1.0, 'rgba(46, 230, 166, 0)');
    } else {
      haze.addColorStop(0.0, 'rgba(255, 240, 200, 0)');
      haze.addColorStop(0.5, 'rgba(255, 232, 185, 0.22)');
      haze.addColorStop(1.0, 'rgba(255, 232, 185, 0)');
    }
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.36, w, h * 0.26);
  }, { repeat: false, srgb: true });
}

/**
 * Bulletproof Soft Feathered Volumetric-Look God-Ray CanvasTexture (ZERO custom GLSL ShaderMaterials!)
 */
function createGodRayTexture() {
  return buildCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Soft vertical fade top & bottom + subtle vertical sunbeam shafts
    const shaftCols = 6;
    for (let s = 0; s < shaftCols; s++) {
      const sx = ((s + 0.5) / shaftCols) * w;
      const rw = w * (0.14 + (s % 2) * 0.06);
      const hg = ctx.createLinearGradient(sx - rw, 0, sx + rw, 0);
      hg.addColorStop(0.0, 'rgba(255,255,255,0)');
      hg.addColorStop(0.5, s % 2 === 0 ? 'rgba(255,255,255,0.62)' : 'rgba(255,250,235,0.42)');
      hg.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(sx - rw, 0, rw * 2, h);
    }

    // Apply smooth vertical top & bottom mask via destination-in
    ctx.globalCompositeOperation = 'destination-in';
    const vg = ctx.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0.00, 'rgba(255,255,255,0)');
    vg.addColorStop(0.24, 'rgba(255,255,255,0.92)');
    vg.addColorStop(0.68, 'rgba(255,255,255,0.75)');
    vg.addColorStop(1.00, 'rgba(255,255,255,0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }, { repeat: true, srgb: true });
}

/* --------------------------------------------------------------------------
 * Standard MeshBasicMaterial Sky Dome (100% Mobile GPU Safe — Zero GLSL Shaders!)
 * -------------------------------------------------------------------------- */
function createSkyDome(pal, evPal) {
  const geo = new THREE.SphereGeometry(340, 24, 18);
  const map = createSkyGradientTexture(pal, false);
  const mat = new THREE.MeshBasicMaterial({
    map,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  // Inner Canopy Sight sky overlay sphere (cross-fades smoothly via opacity = ev, zero shaders!)
  const evGeo = new THREE.SphereGeometry(330, 20, 14);
  const evMap = createSkyGradientTexture(evPal || pal, true);
  const evMat = new THREE.MeshBasicMaterial({
    map: evMap,
    transparent: true,
    opacity: 0,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const evMesh = new THREE.Mesh(evGeo, evMat);
  evMesh.frustumCulled = false;
  evMesh.visible = false;
  evMesh.renderOrder = -9;

  return { mesh, geo, mat, map, evMesh, evGeo, evMat, evMap };
}

/* --------------------------------------------------------------------------
 * World3D Class
 * -------------------------------------------------------------------------- */
export class World3D {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isMobile = !!(options && options.isMobile);
    this.time = 0;
    this.currentTheme = 'dawn';
    this.palette = PALETTES.dawn;
    this.evPalette = PALETTES.eagleVision;
    this._sunDir = new THREE.Vector3(0.45, 0.58, -0.68).normalize();
    this._sunPosBase = new THREE.Vector3(42, 48, -68);

    // Solid background color so scene never renders blank/white even before sky dome draws
    scene.background = new THREE.Color(this.palette.skyHorizon);

    // Fog
    this.fog = new THREE.FogExp2(this.palette.fogColor, this.palette.fogDensity);
    scene.fog = this.fog;

    // Shared persistent textures (zero custom GLSL shaders!)
    this._haloTex = createSoftHaloTexture();
    this._godRayTex = createGodRayTexture();
    this._contactShadowTex = createContactShadowTexture();

    // Persistent Standard MeshBasicMaterial Sky Dome + Canopy Sight Cross-Fade Sphere
    this.sky = createSkyDome(this.palette, this.evPalette);
    scene.add(this.sky.mesh);
    scene.add(this.sky.evMesh);

    // Sun / Moon Glowing Disc + Halo anchored to sky dome
    this.sunGroup = new THREE.Group();
    this._sunCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfff8dc,
      transparent: true,
      opacity: 0.96,
      fog: false,
      depthWrite: false
    });
    this._sunCore = new THREE.Mesh(new THREE.CircleGeometry(14, 28), this._sunCoreMat);
    this.sunGroup.add(this._sunCore);

    this._sunHaloMat = new THREE.SpriteMaterial({
      map: this._haloTex,
      color: this.palette.sunHalo,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    this._sunHalo = new THREE.Sprite(this._sunHaloMat);
    this._sunHalo.scale.set(92, 92, 1);
    this.sunGroup.add(this._sunHalo);
    scene.add(this.sunGroup);

    // Lighting Rig: Hemisphere + Sun Directional (desktop 2048px shadows; mobile uses contact shadow disc!)
    this.hemiLight = new THREE.HemisphereLight(
      this.palette.hemiSky,
      this.palette.hemiGround,
      this.palette.hemiIntensity
    );
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(this.palette.sunColor, this.palette.sunIntensity);
    this.sunLight.castShadow = !this.isMobile;
    const shadowMapSize = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.mapSize.width = shadowMapSize;
    this.sunLight.shadow.mapSize.height = shadowMapSize;
    this.sunLight.shadow.camera.near = 6;
    this.sunLight.shadow.camera.far = 140;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00055;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.position.set(42, 48, -68);
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(this.palette.fillColor, this.palette.fillIntensity);
    this.fillLight.position.set(-28, 18, 22);
    scene.add(this.fillLight);

    // 3 pooled dynamic warm brazier PointLights that follow the 3 closest braziers to the player!
    this._brazierLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0xff842c, 0, 14, 1.8);
      pl.castShadow = false;
      scene.add(pl);
      this._brazierLights.push(pl);
    }

    // Crisp Ground-Projected Contact Shadow Disc beneath the baboon (guaranteed 60fps depth on every phone!)
    this._contactShadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    this._contactShadowGeo.rotateX(-Math.PI * 0.5);
    this._contactShadowMat = new THREE.MeshBasicMaterial({
      map: this._contactShadowTex,
      color: 0x0b140e,
      transparent: true,
      opacity: this.isMobile ? 0.58 : 0.34,
      depthWrite: false
    });
    this._contactShadow = new THREE.Mesh(this._contactShadowGeo, this._contactShadowMat);
    this._contactShadow.renderOrder = 2;
    this._contactShadow.visible = false;
    scene.add(this._contactShadow);

    // Canopy Sight Organic Pulsing Twin Jade-Gold Spirit Ring (NO sci-fi Animus wireframe grid!)
    this._evPulseGroup = new THREE.Group();
    this._evPulseRingGeo = new THREE.RingGeometry(0.84, 1.0, 32);
    this._evPulseRingGeo.rotateX(-Math.PI * 0.5);
    this._evPulseRingMat = new THREE.MeshBasicMaterial({
      color: 0x2ee6a6,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this._evPulseRing = new THREE.Mesh(this._evPulseRingGeo, this._evPulseRingMat);
    this._evPulseGroup.add(this._evPulseRing);

    this._evInnerRingGeo = new THREE.RingGeometry(0.90, 1.0, 32);
    this._evInnerRingGeo.rotateX(-Math.PI * 0.5);
    this._evInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf0b84b,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this._evInnerRing = new THREE.Mesh(this._evInnerRingGeo, this._evInnerRingMat);
    this._evPulseGroup.add(this._evInnerRing);

    // 8 softly orbiting luminous jade-gold spirit runes around the player in Canopy Sight
    this._evRuneGeo = new THREE.OctahedronGeometry(0.14, 0);
    this._evRunes = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(this._evRuneGeo, i % 2 === 0 ? this._evPulseRingMat : this._evInnerRingMat);
      this._evPulseGroup.add(m);
      this._evRunes.push(m);
    }
    this._evPulseGroup.visible = false;
    scene.add(this._evPulseGroup);

    // Per-level container & tracked disposable resources
    this.levelGroup = null;
    this._levelDisposables = { geometries: [], materials: [], textures: [] };

    // Animated entity lists populated in buildLevel()
    this._animatedBanners = [];
    this._animatedVines = [];
    this._animatedBraziers = [];
    this._animatedWaterfalls = [];
    this._animatedRelics = [];
    this._animatedCheckpoints = [];
    this._vaultEntries = [];
    this._crumbleEntries = [];
    this._shrineEntries = [];
    this._godRayMats = [];
    this._eagle = null;
    this._viewpointVisual = null;
    this._materials = {};
    this._levelRef = null;
  }

  /* ------------------------------------------------------------------------
   * Resource Tracking & Clean Disposal
   * ------------------------------------------------------------------------ */
  _trackGeo(g) {
    this._levelDisposables.geometries.push(g);
    return g;
  }

  _trackMat(m) {
    this._levelDisposables.materials.push(m);
    return m;
  }

  _trackTex(t) {
    this._levelDisposables.textures.push(t);
    return t;
  }

  _makeMat(opts) {
    if (this.isMobile) {
      const lambertOpts = {};
      if (opts.color !== undefined) lambertOpts.color = opts.color;
      if (opts.map !== undefined) lambertOpts.map = opts.map;
      if (opts.emissive !== undefined) lambertOpts.emissive = opts.emissive;
      if (opts.emissiveIntensity !== undefined) lambertOpts.emissiveIntensity = opts.emissiveIntensity;
      if (opts.side !== undefined) lambertOpts.side = opts.side;
      if (opts.transparent !== undefined) lambertOpts.transparent = opts.transparent;
      if (opts.opacity !== undefined) lambertOpts.opacity = opts.opacity;
      if (opts.depthWrite !== undefined) lambertOpts.depthWrite = opts.depthWrite;
      return this._trackMat(new THREE.MeshLambertMaterial(lambertOpts));
    }
    return this._trackMat(new THREE.MeshStandardMaterial(opts));
  }

  _clearLevel() {
    if (this.levelGroup) {
      this.scene.remove(this.levelGroup);
      this.levelGroup = null;
    }
    const d = this._levelDisposables;
    for (let i = 0; i < d.geometries.length; i++) d.geometries[i].dispose();
    for (let i = 0; i < d.materials.length; i++) d.materials[i].dispose();
    for (let i = 0; i < d.textures.length; i++) d.textures[i].dispose();
    d.geometries.length = 0;
    d.materials.length = 0;
    d.textures.length = 0;

    this._animatedBanners.length = 0;
    this._animatedVines.length = 0;
    this._animatedBraziers.length = 0;
    this._animatedWaterfalls.length = 0;
    this._animatedRelics.length = 0;
    this._animatedCheckpoints.length = 0;
    this._vaultEntries.length = 0;
    this._crumbleEntries.length = 0;
    this._shrineEntries.length = 0;
    this._godRayMats.length = 0;
    this._eagle = null;
    this._viewpointVisual = null;
    this._materials = {};
    this._levelRef = null;
  }

  /* ------------------------------------------------------------------------
   * Zero-Allocation Dynamic State Reset (Reuses Existing Level GPU Buffers)
   * ------------------------------------------------------------------------ */
  resetDynamicState(level) {
    if (!level) return;
    this._levelRef = level;
    const pal = this.palette;

    if (this.scene.background && this.scene.background.isColor) {
      this.scene.background.set(pal.skyHorizon);
    } else {
      this.scene.background = new THREE.Color(pal.skyHorizon);
    }
    if (this.sky && this.sky.evMesh) {
      this.sky.evMesh.visible = false;
      this.sky.evMat.opacity = 0;
    }

    if (Array.isArray(level.vaults)) {
      const n = Math.min(this._vaultEntries.length, level.vaults.length);
      for (let i = 0; i < n; i++) {
        const ve = this._vaultEntries[i];
        ve.vault = level.vaults[i];
        ve.intensity = 0;
        ve.auraGroup.visible = false;
        ve.auraLineMat.opacity = 0;
        ve.auraShellMat.opacity = 0;
      }
    }

    if (Array.isArray(level.crumblePlatforms)) {
      const n = Math.min(this._crumbleEntries.length, level.crumblePlatforms.length);
      for (let i = 0; i < n; i++) {
        const ce = this._crumbleEntries[i];
        ce.platform = level.crumblePlatforms[i];
        ce.prevState = 'intact';
        ce.respawnFlash = 0;
        ce.slabGroup.visible = true;
        ce.slabGroup.position.set(0, 0, 0);
        ce.slabGroup.rotation.set(0, 0, 0);
        ce.slabGroup.scale.set(1, 1, 1);
        ce.slabMat.transparent = false;
        ce.slabMat.opacity = 1;
        ce.slabMat.emissive.setHex(0x000000);
        ce.slabMat.emissiveIntensity = 0;
        ce.wireMat.opacity = 0;
        ce.wireMesh.visible = false;
        for (let r = 0; r < ce.rubble.length; r++) {
          const rb = ce.rubble[r];
          rb.active = false;
          rb.mesh.visible = false;
        }
      }
    }

    if (Array.isArray(level.shrines)) {
      const n = Math.min(this._shrineEntries.length, level.shrines.length);
      for (let i = 0; i < n; i++) {
        const se = this._shrineEntries[i];
        se.shrine = level.shrines[i];
        const unlocked = !!se.shrine.unlocked;
        se.unlockedVisual = unlocked ? 1 : 0;
        se.crystalMat.color.set(unlocked ? '#4be8a0' : '#ffda5e');
        se.crystalMat.emissive.set(unlocked ? '#2ee6a6' : '#f0b84b');
        se.crystalMat.emissiveIntensity = unlocked ? 0.65 : 1.55;
        se.ringMat.color.set(unlocked ? '#4be8a0' : '#2ee6a6');
        se.ringMat.opacity = unlocked ? 0.42 : 0.82;
        se.beamMat.opacity = unlocked ? 0.08 : 0.24;
      }
    }

    if (Array.isArray(level.relics)) {
      const n = Math.min(this._animatedRelics.length, level.relics.length);
      for (let i = 0; i < n; i++) {
        const r = this._animatedRelics[i];
        r.relic = level.relics[i];
        r.group.visible = !r.relic.collected;
      }
    }

    if (Array.isArray(level.checkpoints)) {
      const n = Math.min(this._animatedCheckpoints.length, level.checkpoints.length);
      for (let i = 0; i < n; i++) {
        const c = this._animatedCheckpoints[i];
        c.checkpoint = level.checkpoints[i];
        c.activated = !!c.checkpoint.reached;
        c.crystalMat.color.set(pal.animusGold);
        c.crystalMat.emissive.set(pal.animusGold);
        c.crystalMat.emissiveIntensity = 0.35;
        c.ringMat.opacity = 0.25;
      }
    }

    if (this._viewpointVisual && level.viewpoint) {
      this._viewpointVisual.vp = level.viewpoint;
      this._viewpointVisual.beaconBeamMat.color.set(pal.animusGold);
    }

    if (this._evPulseGroup) {
      this._evPulseGroup.visible = false;
    }
    if (this._contactShadow) {
      this._contactShadow.visible = false;
    }
  }

  /* ------------------------------------------------------------------------
   * Build Full 3D Jungle Sanctuary Level
   * ------------------------------------------------------------------------ */
  buildLevel(level) {
    this._clearLevel();
    if (!level) return;
    this._levelRef = level;

    const themeKey = (level.theme && PALETTES[level.theme]) ? level.theme : 'dawn';
    this.currentTheme = themeKey;
    const pal = PALETTES[themeKey];
    this.palette = pal;

    // Update sky gradient texture, background, fog & sun rig to level palette (ZERO GLSL shaders!)
    if (this.scene.background && this.scene.background.isColor) {
      this.scene.background.set(pal.skyHorizon);
    } else {
      this.scene.background = new THREE.Color(pal.skyHorizon);
    }
    this._sunPosBase.set(pal.sunPos[0], pal.sunPos[1], pal.sunPos[2]);
    this._sunDir.copy(this._sunPosBase).normalize();

    const newSkyMap = createSkyGradientTexture(pal, false);
    if (this.sky.map) this.sky.map.dispose();
    this.sky.map = newSkyMap;
    this.sky.mat.map = newSkyMap;
    this.sky.mat.needsUpdate = true;
    this.sky.evMesh.visible = false;
    this.sky.evMat.opacity = 0;

    this.fog.color.set(pal.fogColor);
    this.fog.density = pal.fogDensity;

    this.hemiLight.color.set(pal.hemiSky);
    this.hemiLight.groundColor.set(pal.hemiGround);
    this.hemiLight.intensity = pal.hemiIntensity;
    this.sunLight.color.set(pal.sunColor);
    this.sunLight.intensity = pal.sunIntensity;
    this.fillLight.color.set(pal.fillColor);
    this.fillLight.intensity = pal.fillIntensity;
    this._sunHaloMat.color.set(pal.sunHalo);

    this.levelGroup = new THREE.Group();
    this.levelGroup.name = `Level3D_${level.id || themeKey}`;
    this.scene.add(this.levelGroup);

    // Build procedural offline textures for this theme
    const stoneTex = createStoneTextures(pal);
    const mossTex = createMossCapTextures(pal);
    const woodTex = createWoodTextures(pal);
    const bannerCrimsonTex = createBannerTexture(pal, 'crimson');
    const bannerWhiteTex = createBannerTexture(pal, 'white');
    const crumbleTex = createCrumbleSlabTexture(pal);
    const waterTex = createWaterfallTexture(pal);
    this._trackTex(stoneTex.map);
    this._trackTex(stoneTex.bump);
    this._trackTex(mossTex.map);
    this._trackTex(mossTex.bump);
    this._trackTex(woodTex.map);
    this._trackTex(woodTex.bump);
    this._trackTex(bannerCrimsonTex);
    this._trackTex(bannerWhiteTex);
    this._trackTex(crumbleTex);
    this._trackTex(waterTex);

    // Shared semantic materials (Desktop: PBR MeshStandardMaterial + bumpMap; Mobile: Pixel-proof MeshLambertMaterial!)
    const mats = {
      stone: this._makeMat({
        map: stoneTex.map,
        bumpMap: stoneTex.bump,
        bumpScale: 0.14,
        roughness: 0.86,
        metalness: 0.04,
        color: 0xffffff
      }),
      stoneDark: this._makeMat({
        color: pal.stoneDark,
        roughness: 0.92,
        metalness: 0.05
      }),
      stoneTrim: this._makeMat({
        color: pal.stoneTrim,
        roughness: 0.62,
        metalness: 0.25
      }),
      moss: this._makeMat({
        map: mossTex.map,
        bumpMap: mossTex.bump,
        bumpScale: 0.16,
        roughness: 0.92,
        metalness: 0.02,
        color: 0xffffff
      }),
      wood: this._makeMat({
        map: woodTex.map,
        bumpMap: woodTex.bump,
        bumpScale: 0.10,
        roughness: 0.82,
        metalness: 0.05,
        color: 0xffffff
      }),
      ledgeGlow: this._makeMat({
        color: pal.ledgeHighlight,
        roughness: 0.65,
        metalness: 0.08,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      beamWood: this._makeMat({
        map: woodTex.map,
        bumpMap: woodTex.bump,
        bumpScale: 0.10,
        roughness: 0.78,
        metalness: 0.06,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      wallStone: this._makeMat({
        map: stoneTex.map,
        bumpMap: stoneTex.bump,
        bumpScale: 0.16,
        roughness: 0.84,
        metalness: 0.06,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      vaultStone: this._makeMat({
        map: stoneTex.map,
        bumpMap: stoneTex.bump,
        bumpScale: 0.12,
        roughness: 0.74,
        metalness: 0.10,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      vaultWood: this._makeMat({
        map: woodTex.map,
        bumpMap: woodTex.bump,
        bumpScale: 0.10,
        roughness: 0.76,
        metalness: 0.08,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      vaultCloth: this._makeMat({
        map: bannerWhiteTex,
        roughness: 0.72,
        metalness: 0.05,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      }),
      bannerCrimson: this._makeMat({
        map: bannerCrimsonTex,
        roughness: 0.75,
        metalness: 0.08,
        side: THREE.DoubleSide
      }),
      bannerWhite: this._makeMat({
        map: bannerWhiteTex,
        roughness: 0.75,
        metalness: 0.06,
        side: THREE.DoubleSide
      }),
      hazardBase: this._makeMat({
        color: pal.hazardPrimary,
        roughness: 0.55,
        metalness: 0.42,
        emissive: new THREE.Color(pal.hazardPrimary),
        emissiveIntensity: 0.15
      }),
      hazardTip: this._makeMat({
        color: pal.hazardTip,
        roughness: 0.35,
        metalness: 0.52,
        emissive: new THREE.Color(pal.hazardTip),
        emissiveIntensity: 0.32
      }),
      relicGold: this._makeMat({
        color: pal.relicGlow,
        roughness: 0.22,
        metalness: 0.85,
        emissive: new THREE.Color(pal.relicGlow),
        emissiveIntensity: 0.65
      }),
      relicJade: this._makeMat({
        color: 0x2ee6a6,
        roughness: 0.20,
        metalness: 0.25,
        emissive: new THREE.Color(0x1fc48c),
        emissiveIntensity: 0.95
      }),
      relicReticle: this._trackMat(new THREE.MeshBasicMaterial({
        color: pal.animusCyan || '#2ee6a6',
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })),
      bark: this._makeMat({
        color: pal.barkColor,
        roughness: 0.94,
        metalness: 0.02
      }),
      canopyTop: this._makeMat({
        color: pal.canopyTop,
        roughness: 0.85,
        metalness: 0.02
      }),
      canopyMid: this._makeMat({
        color: pal.canopyMid,
        roughness: 0.88,
        metalness: 0.02
      }),
      canopyDark: this._makeMat({
        color: pal.canopyDark,
        roughness: 0.92,
        metalness: 0.02
      }),
      distantMountain: this._makeMat({
        color: pal.distantMountain,
        roughness: 0.96,
        metalness: 0.0
      }),
      midRuin: this._makeMat({
        color: pal.midRuin,
        roughness: 0.92,
        metalness: 0.03
      }),
      rustIron: this._makeMat({
        color: 0x8c3426,
        roughness: 0.72,
        metalness: 0.55
      }),
      vine: this._makeMat({
        color: pal.mossDark,
        roughness: 0.88,
        side: THREE.DoubleSide
      }),
      water: this._trackMat(new THREE.MeshBasicMaterial({
        map: waterTex,
        transparent: true,
        opacity: 0.82,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })),
      waterGlow: this._trackMat(new THREE.MeshBasicMaterial({
        map: waterTex,
        color: pal.waterFoam,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })),
      // Lush Emerald Moss & Sunset-Hibiscus Flower Canopy Bed materials!
      hayStraw: this._makeMat({
        color: 0x2f854c,
        map: mossTex.map,
        roughness: 0.90,
        metalness: 0.02,
        emissive: new THREE.Color(0x0b2b16),
        emissiveIntensity: 0.18
      }),
      crimsonPetal: this._makeMat({
        color: 0xff5a42,
        roughness: 0.65,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(0x6b1808),
        emissiveIntensity: 0.35
      }),
      goldPetal: this._makeMat({
        color: 0xf7c548,
        roughness: 0.62,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(0x523406),
        emissiveIntensity: 0.30
      }),
      crumbleTex
    };
    this._materials = mats;
    this._waterTex = waterTex;

    const courseLen = level.length || 220;
    const rng = makeRng((level.index + 1) * 9001 + 17);

    // 1. Distant 3D Overgrown River-City Jungle Vista (Onyar Pastel Houses, Rust-Iron Lattice Bridge, Cathedral Steps & Spire!)
    this._buildDistantVista(courseLen, pal, mats, rng, level.index || 0);

    // 2. Organic 3D Rainforest Canopy (Ceiba/Banyan trees + Hanging swaying lianas)
    this._buildRainforestCanopy(courseLen, level, mats, rng);

    // 3. Soft Feathered Angled 3D God-Ray Light Cones (ZERO GLSL shaders!)
    this._buildGodRays(courseLen, pal, rng);

    // 4. Interactive 3D Temple Architecture
    const solids = level.solids || [];
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.kind === 'lintel' || s.kind === 'arch_lintel' || s.isLintel || s.arch || s.isArch) {
        this._buildLintel(s, pal, mats);
      } else {
        this._buildSolid(s, mats);
      }
    }

    const crumblePlatforms = level.crumblePlatforms || [];
    for (let i = 0; i < crumblePlatforms.length; i++) {
      this._buildCrumblePlatform(crumblePlatforms[i], pal, mats);
    }

    const lintels = level.lintels || [];
    for (let i = 0; i < lintels.length; i++) {
      this._buildLintel(lintels[i], pal, mats);
    }

    const shrines = level.shrines || [];
    for (let i = 0; i < shrines.length; i++) {
      this._buildShrine(shrines[i], pal, mats);
    }

    const vaults = level.vaults || [];
    for (let i = 0; i < vaults.length; i++) this._buildVault(vaults[i], pal, mats);

    const beams = level.beams || [];
    for (let i = 0; i < beams.length; i++) this._buildBeam(beams[i], mats);

    const walls = level.walls || [];
    for (let i = 0; i < walls.length; i++) this._buildWall(walls[i], mats);

    const hazards = level.hazards || [];
    for (let i = 0; i < hazards.length; i++) this._buildHazard(hazards[i], mats);

    const braziers = level.braziers || [];
    for (let i = 0; i < braziers.length; i++) this._buildBrazier(braziers[i], pal, mats);

    const waterfalls = level.waterfalls || [];
    for (let i = 0; i < waterfalls.length; i++) this._buildWaterfall(waterfalls[i], pal, mats);

    const relics = level.relics || [];
    for (let i = 0; i < relics.length; i++) this._buildRelic(relics[i], pal, mats);

    const checkpoints = level.checkpoints || [];
    for (let i = 0; i < checkpoints.length; i++) this._buildCheckpoint(checkpoints[i], pal, mats);

    // Subtle mossy Stone Lioness Column (nod to La Lleona) tucked by Chapter I gate!
    if ((level.index || 0) === 0 && solids.length > 0) {
      const gateSolid = solids[0];
      this._buildGironaLionessColumn(
        gateSolid.x - Math.min(3.5, gateSolid.w * 0.44),
        gateSolid.y,
        Math.min(-3.2, gateSolid.z + gateSolid.d * 0.36),
        mats
      );
    }

    if (level.viewpoint) {
      this._buildViewpoint(level.viewpoint, pal, mats);
    }

    // 5. Soaring 3D Golden Sun-Hawk circling high above the Sky Perch!
    this._buildSoaringEagle(level.viewpoint || { x: 0, y: 12, z: -courseLen + 20 });

    // Mobile GPU safety: strip all castShadow / receiveShadow flags so zero shadow FBOs are ever touched
    if (this.isMobile && this.levelGroup) {
      this.levelGroup.traverse((obj) => {
        if (obj && obj.isMesh) {
          obj.castShadow = false;
          obj.receiveShadow = false;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 1. Distant 3D Overgrown River-City Jungle Vista
   *    (Subtle Post-Apocalyptic Girona: Overgrown Onyar Pastel Riverfront Houses,
   *     Crimson-Rust Iron Lattice Bridge, Stepped Cathedral Stairway & Bell-Spire!)
   * ------------------------------------------------------------------------ */
  _buildDistantVista(courseLen, pal, mats, rng, levelIndex = 0) {
    const vista = new THREE.Group();
    vista.name = 'DistantVista';
    this.levelGroup.add(vista);

    // Deep jungle chasm mist floor catching fog
    const floorGeo = this._trackGeo(new THREE.PlaneGeometry(520, courseLen + 360));
    floorGeo.rotateX(-Math.PI * 0.5);
    const floorMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.canopyDark
    }));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, -24, -courseLen * 0.5 - 30);
    vista.add(floor);

    // Distant Stepped Stone Citadel & Subtle Girona Baroque Cathedral Stairway + Bell-Tower Spire!
    const buildSteppedCitadel = (px, py, pz, baseSize, tiers, rotY, mat, withBellSpire = false) => {
      const g = new THREE.Group();
      g.position.set(px, py, pz);
      g.rotation.y = rotY;
      let curY = 0;
      for (let t = 0; t < tiers; t++) {
        const frac = 1 - t / (tiers + 0.6);
        const w = baseSize * frac;
        const h = baseSize * 0.145;
        const box = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(w, h, w)), mat);
        box.position.y = curY + h * 0.5;
        g.add(box);
        curY += h;
      }
      // Crowning weathered stone sanctuary facade
      const topW = baseSize * 0.28;
      const topH = baseSize * 0.22;
      const sanct = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(topW, topH, topW * 0.85)), mat);
      sanct.position.y = curY + topH * 0.5;
      g.add(sanct);

      // Subtle Baroque grand ninety-step limestone stairway ascending the facade!
      const stairLen = Math.hypot(curY, baseSize * 0.44);
      const stair = new THREE.Mesh(
        this._trackGeo(new THREE.BoxGeometry(baseSize * 0.24, 1.5, stairLen)),
        mats.stoneTrim
      );
      stair.position.set(0, curY * 0.48, baseSize * 0.26);
      stair.rotation.x = Math.atan2(curY, baseSize * 0.44);
      g.add(stair);

      // Subtle tall octagonal Romanesque bell-tower spire silhouette rising into the jungle mist!
      if (withBellSpire) {
        const towerH = baseSize * 0.52;
        const towerShaft = new THREE.Mesh(
          this._trackGeo(new THREE.CylinderGeometry(baseSize * 0.068, baseSize * 0.088, towerH, 8)),
          mat
        );
        towerShaft.position.set(topW * 0.62, curY + towerH * 0.45, -topW * 0.15);
        g.add(towerShaft);

        const belfry = new THREE.Mesh(
          this._trackGeo(new THREE.CylinderGeometry(baseSize * 0.082, baseSize * 0.072, baseSize * 0.10, 8)),
          mats.stoneTrim
        );
        belfry.position.set(topW * 0.62, curY + towerH * 0.92, -topW * 0.15);
        g.add(belfry);

        const spire = new THREE.Mesh(
          this._trackGeo(new THREE.ConeGeometry(baseSize * 0.078, baseSize * 0.34, 8)),
          mat
        );
        spire.position.set(topW * 0.62, curY + towerH + baseSize * 0.18, -topW * 0.15);
        g.add(spire);
      }

      vista.add(g);
    };

    // Heroic far-horizon reclaimed Cathedral & Bell-Spire Citadel behind the Sky Perch!
    buildSteppedCitadel(-24, -22, -courseLen - 78, 56, 6, 0.22, mats.midRuin, true);
    buildSteppedCitadel(44, -22, -courseLen - 102, 48, 5, -0.3, mats.distantMountain, true);
    // Flanking ancient stone canyon ruins
    buildSteppedCitadel(-66, -22, -48, 42, 5, 0.65, mats.midRuin, false);
    buildSteppedCitadel(-74, -22, -142, 46, 5, 0.45, mats.midRuin, false);
    buildSteppedCitadel(72, -22, -88, 44, 5, -0.58, mats.midRuin, false);
    buildSteppedCitadel(68, -22, -172, 38, 4, -0.4, mats.midRuin, false);

    // Subtle Overgrown Onyar Riverfront Pastel Houses (Cases de l'Onyar swallowed by jungle vines!)
    // Placed deep along canyon walls (x <= -24 and x >= +29) so +X Side Camera stays 100% CLEAR!
    const onyarColors = [0xd4a259, 0xc46b48, 0xdbb663, 0xc47a66, 0xb88b5a];
    const onyarMats = onyarColors.map((hex) => this._makeMat({
      color: hex,
      roughness: 0.92,
      metalness: 0.02
    }));
    const windowMat = mats.stoneDark;
    const houseGeo = this._trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const roofGeo = this._trackGeo(new THREE.ConeGeometry(0.76, 0.35, 4));
    const winGeo = this._trackGeo(new THREE.BoxGeometry(0.18, 0.26, 0.06));
    const vineStripGeo = this._trackGeo(new THREE.PlaneGeometry(0.9, 1.0));

    const addOnyarCluster = (startX, startZ, sideSign, count) => {
      const cluster = new THREE.Group();
      for (let i = 0; i < count; i++) {
        const hw = 4.2 + rng() * 2.6;
        const hh = 12.0 + rng() * 9.5;
        const hd = 5.4 + rng() * 2.8;
        const hz = startZ - i * (hd * 0.92);
        const hx = startX + sideSign * (rng() * 2.2);
        const hy = -12.0 + hh * 0.5;
        const mat = onyarMats[(i + levelIndex) % onyarMats.length];

        const body = new THREE.Mesh(houseGeo, mat);
        body.position.set(hx, hy, hz);
        body.scale.set(hw, hh, hd);
        cluster.add(body);

        // Terracotta hipped roof cap overgrown with emerald canopy moss
        const roof = new THREE.Mesh(roofGeo, i % 2 === 0 ? mats.moss : mats.rustIron);
        roof.position.set(hx, hy + hh * 0.5 + 1.2, hz);
        roof.rotation.y = Math.PI * 0.25;
        roof.scale.set(hw * 1.06, 7.2, hd * 1.06);
        cluster.add(roof);

        // Tall slender dark riverfront shutters facing the gorge
        const faceX = hx - sideSign * (hw * 0.5 + 0.06);
        for (let row = 0; row < 3; row++) {
          const wy = hy + hh * (0.28 - row * 0.22);
          for (const oz of [-hd * 0.22, hd * 0.22]) {
            const win = new THREE.Mesh(winGeo, windowMat);
            win.position.set(faceX, wy, hz + oz);
            win.rotation.y = Math.PI * 0.5;
            win.scale.set(4.5, 5.2, 1.0);
            cluster.add(win);
          }
        }

        // Trailing vines & moss curtains reclaiming the pastel facades
        const vLen = 5.0 + rng() * 6.5;
        const vMesh = new THREE.Mesh(vineStripGeo, mats.vine);
        vMesh.position.set(faceX - sideSign * 0.08, hy + hh * 0.35 - vLen * 0.35, hz + (rng() - 0.5) * hd * 0.5);
        vMesh.rotation.y = sideSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        vMesh.scale.set(1.4, vLen, 1);
        cluster.add(vMesh);
      }
      vista.add(cluster);
    };

    // Subtle riverside clusters tucked into the misty canyon walls
    addOnyarCluster(-28, -28, -1, 5);
    addOnyarCluster(-31, -112, -1, 6);
    addOnyarCluster(33, -72, 1, 5);
    addOnyarCluster(35, -162, 1, 4);

    // Ancient Ruined Stone Aqueduct Arches spanning canyon vistas
    const buildAqueductSpan = (ax, ay, az, rotY, arches) => {
      const g = new THREE.Group();
      g.position.set(ax, ay, az);
      g.rotation.y = rotY;
      const span = 11.5;
      const pierGeo = this._trackGeo(new THREE.BoxGeometry(2.8, 30, 3.2));
      const lintelGeo = this._trackGeo(new THREE.BoxGeometry(span * arches + 4, 3.2, 3.8));
      const archGeo = this._trackGeo(new THREE.TorusGeometry(span * 0.38, 1.15, 6, 12, Math.PI));

      for (let i = 0; i <= arches; i++) {
        const px = (i - arches * 0.5) * span;
        const pier = new THREE.Mesh(pierGeo, mats.midRuin);
        pier.position.set(px, 15, 0);
        g.add(pier);
        if (i < arches) {
          const arch = new THREE.Mesh(archGeo, mats.midRuin);
          arch.position.set(px + span * 0.5, 25.2, 0);
          g.add(arch);
        }
      }
      const deck = new THREE.Mesh(lintelGeo, mats.midRuin);
      deck.position.set(0, 30.2, 0);
      g.add(deck);
      vista.add(g);
    };

    // Weathered Crimson-Rust Eiffel Iron Lattice Bridge Accent (Subtle nod to Pont de les Peixateries Velles!)
    const buildEiffelIronBridge = (bx, by, bz, rotY, bays = 6, bayW = 5.4, h = 4.4) => {
      const g = new THREE.Group();
      g.position.set(bx, by, bz);
      g.rotation.y = rotY;

      const totalLen = bays * bayW;
      const beamGeo = this._trackGeo(new THREE.BoxGeometry(totalLen + 1.0, 0.42, 0.36));
      const postGeo = this._trackGeo(new THREE.BoxGeometry(0.32, h, 0.32));
      const diagLen = Math.hypot(bayW, h);
      const diagGeo = this._trackGeo(new THREE.BoxGeometry(diagLen, 0.22, 0.24));
      const diagAng = Math.atan2(h, bayW);
      const bridgeDepth = 3.8;

      for (const sideZ of [-bridgeDepth * 0.5, bridgeDepth * 0.5]) {
        const topChord = new THREE.Mesh(beamGeo, mats.rustIron);
        topChord.position.set(0, h, sideZ);
        g.add(topChord);

        const botChord = new THREE.Mesh(beamGeo, mats.rustIron);
        botChord.position.set(0, 0, sideZ);
        g.add(botChord);

        for (let i = 0; i <= bays; i++) {
          const px = (i - bays * 0.5) * bayW;
          const post = new THREE.Mesh(postGeo, mats.rustIron);
          post.position.set(px, h * 0.5, sideZ);
          g.add(post);

          if (i < bays) {
            const cx = px + bayW * 0.5;
            const d1 = new THREE.Mesh(diagGeo, mats.rustIron);
            d1.position.set(cx, h * 0.5, sideZ);
            d1.rotation.z = diagAng;
            g.add(d1);

            const d2 = new THREE.Mesh(diagGeo, mats.rustIron);
            d2.position.set(cx, h * 0.5, sideZ);
            d2.rotation.z = -diagAng;
            g.add(d2);
          }
        }
      }

      // Moss-draped weathered iron deck + hanging jungle lianas
      const deckMesh = new THREE.Mesh(
        this._trackGeo(new THREE.BoxGeometry(totalLen, 0.34, bridgeDepth)),
        mats.stoneDark
      );
      deckMesh.position.y = -0.15;
      g.add(deckMesh);

      const vineGeo = this._trackGeo(new THREE.CylinderGeometry(0.05, 0.03, 1, 5));
      vineGeo.translate(0, -0.5, 0);
      for (let i = 0; i < bays; i++) {
        const vx = (i - bays * 0.5 + 0.5) * bayW;
        const vLen = 3.8 + rng() * 5.2;
        const vine = new THREE.Mesh(vineGeo, mats.vine);
        vine.position.set(vx, 0.0, bridgeDepth * 0.52);
        vine.scale.set(1, vLen, 1);
        g.add(vine);
        this._animatedVines.push({
          mesh: vine,
          phase: rng() * Math.PI * 2,
          speed: 1.0 + rng() * 0.6,
          amp: 0.05
        });
      }

      vista.add(g);
    };

    buildAqueductSpan(-38, -22, -62, 1.32, 4);
    buildAqueductSpan(-42, -20, -158, 1.48, 3);
    buildAqueductSpan(46, -22, -124, -1.36, 4);

    // Iconic crimson-rust Eiffel iron lattice viaduct spanning the mist — hero vista in Chapter II (Onyar Gorge)!
    if (levelIndex === 1) {
      buildEiffelIronBridge(-18, 2.5, -88, 0.42, 7, 5.2, 4.6);
      buildEiffelIronBridge(24, 5.0, -168, -0.55, 6, 5.2, 4.4);
    } else {
      buildEiffelIronBridge(-28, 3.0, -118, 0.52, 6, 5.0, 4.2);
    }

    // Misty layered 3D Jungle Mountain Ridges framing the full horizon (batched InstancedMesh)
    const mtnGeo = this._trackGeo(new THREE.ConeGeometry(1, 1, 7));
    const mtnInst = new THREE.InstancedMesh(mtnGeo, mats.distantMountain, 34);
    const dummyM = new THREE.Object3D();
    for (let i = 0; i < 34; i++) {
      const ang = (i / 34) * Math.PI * 2;
      const dist = 165 + rng() * 65;
      const mx = Math.cos(ang) * dist;
      const mz = -courseLen * 0.5 + Math.sin(ang) * (dist + courseLen * 0.36);
      const rad = 34 + rng() * 44;
      const h = 42 + rng() * 58;
      dummyM.position.set(mx, -22 + h * 0.45, mz);
      dummyM.rotation.set(0, rng() * Math.PI, 0);
      dummyM.scale.set(rad, h, rad * (0.75 + rng() * 0.45));
      dummyM.updateMatrix();
      mtnInst.setMatrixAt(i, dummyM.matrix);
    }
    mtnInst.instanceMatrix.needsUpdate = true;
    vista.add(mtnInst);
  }

  /* ------------------------------------------------------------------------
   * 2. Organic 3D Rainforest Canopy: Ceiba / Banyan Trees & Hanging Vines
   *    (InstancedMesh-batched for 60fps; keeps +X Side-Camera corridor CLEAR!)
   * ------------------------------------------------------------------------ */
  _buildRainforestCanopy(courseLen, level, mats, rng) {
    const forest = new THREE.Group();
    forest.name = 'RainforestCanopy';
    this.levelGroup.add(forest);

    const trunkGeo = this._trackGeo(new THREE.CylinderGeometry(0.55, 1.05, 1, 8));
    const rootGeo = this._trackGeo(new THREE.BoxGeometry(0.42, 4.2, 2.2));
    const boughGeo = this._trackGeo(new THREE.CylinderGeometry(0.24, 0.46, 1, 6));
    const foliageGeo = this._trackGeo(new THREE.DodecahedronGeometry(1, 1));
    const vineGeo = this._trackGeo(new THREE.CylinderGeometry(0.035, 0.025, 1, 5));
    vineGeo.translate(0, -0.5, 0);

    // Collect world-space transforms for each instanced bucket
    const trunkMats = [];
    const rootMats = [];
    const boughMats = [];
    const topMats = [];
    const midMats = [];
    const darkMats = [];

    const tmp = new THREE.Object3D();
    const pushM = (arr) => {
      tmp.updateMatrix();
      arr.push(tmp.matrix.clone());
    };

    const addCeibaTree = (tx, ty, tz, scale, sideSign) => {
      const trunkH = (16 + rng() * 10) * scale;
      const leanX = -sideSign * (0.06 + rng() * 0.08);
      const leanZ = (rng() - 0.5) * 0.08;

      // Main gnarled trunk
      tmp.position.set(tx, ty + trunkH * 0.5, tz);
      tmp.rotation.set(leanZ, rng() * 6.28, leanX, 'XYZ');
      tmp.scale.set(scale * 1.15, trunkH, scale * 1.15);
      pushM(trunkMats);

      // 4 flared jungle buttress roots
      for (let r = 0; r < 4; r++) {
        const ra = (r / 4) * Math.PI * 2 + rng() * 0.4;
        tmp.position.set(tx + Math.cos(ra) * 0.9 * scale, ty + 1.6 * scale, tz + Math.sin(ra) * 0.9 * scale);
        tmp.rotation.set(0.34, -ra + Math.PI * 0.5, 0, 'YXZ');
        tmp.scale.setScalar(scale);
        pushM(rootMats);
      }

      const topX = tx - Math.sin(leanX) * trunkH;
      const topY = ty + trunkH * 0.92;
      const topZ = tz + Math.sin(leanZ) * trunkH;

      // 3 spreading canopy boughs + multi-lobe sunlit-top / cool-underside foliage clusters
      const boughCount = 3;
      for (let b = 0; b < boughCount; b++) {
        const ba = (b / boughCount) * Math.PI * 2 + (sideSign > 0 ? Math.PI : 0) + (rng() - 0.5) * 0.6;
        const bLen = (5.5 + rng() * 4.2) * scale;
        const dx = Math.cos(ba) * bLen * 0.48;
        const dz = Math.sin(ba) * bLen * 0.48;

        tmp.position.set(topX + dx, topY + bLen * 0.16, topZ + dz);
        tmp.rotation.set(1.05, -ba + Math.PI * 0.5, 0, 'YXZ');
        tmp.scale.set(scale, bLen, scale);
        pushM(boughMats);

        const cx = topX + Math.cos(ba) * bLen * 0.85;
        const cy = topY + bLen * 0.38;
        const cz = topZ + Math.sin(ba) * bLen * 0.85;
        const rad = (3.4 + rng() * 2.2) * scale;

        // Cool emerald underside lobe
        tmp.position.set(cx, cy - rad * 0.25, cz);
        tmp.rotation.set(0, rng() * 6.28, 0, 'XYZ');
        tmp.scale.set(rad * 1.15, rad * 0.58, rad * 1.1);
        pushM(darkMats);

        // Mid foliage crown
        tmp.position.set(cx + (rng() - 0.5) * 1.2, cy + rad * 0.12, cz + (rng() - 0.5) * 1.2);
        tmp.rotation.set(0, rng() * 6.28, 0, 'XYZ');
        tmp.scale.set(rad * 1.08, rad * 0.65, rad * 1.05);
        pushM(midMats);

        // Warm sunlit upper crown lobe
        tmp.position.set(cx + 0.5, cy + rad * 0.52, cz - 0.4);
        tmp.rotation.set(0, rng() * 6.28, 0, 'XYZ');
        tmp.scale.set(rad * 0.84, rad * 0.52, rad * 0.84);
        pushM(topMats);

        // Gently swaying hanging 3D jungle liana / vine from canopy bough
        if (rng() < 0.45) {
          const vLen = 5.5 + rng() * 7.5;
          const vine = new THREE.Mesh(vineGeo, mats.vine);
          vine.position.set(cx + (rng() - 0.5) * 2.0, cy - rad * 0.3, cz + (rng() - 0.5) * 2.0);
          vine.scale.set(1, vLen, 1);
          forest.add(vine);
          this._animatedVines.push({
            mesh: vine,
            phase: rng() * Math.PI * 2,
            speed: 0.9 + rng() * 0.7,
            amp: 0.045 + rng() * 0.055
          });
        }
      }

      // Central crowning dome
      const crownRad = (4.0 + rng() * 1.8) * scale;
      tmp.position.set(topX, topY + crownRad * 0.55, topZ);
      tmp.rotation.set(0, rng() * 6.28, 0, 'XYZ');
      tmp.scale.set(crownRad * 1.2, crownRad * 0.68, crownRad * 1.2);
      pushM(topMats);
    };

    // Left canyon wall (-X): dense, dramatic cathedral Ceiba jungle framing both Chase & Side views!
    for (let z = 14; z >= -courseLen - 34; z -= 14.5) {
      const tx = -12.5 - rng() * 13.0;
      const ty = -10.5 - rng() * 4.5;
      const tz = z + (rng() - 0.5) * 5.0;
      addCeibaTree(tx, ty, tz, 0.92 + rng() * 0.52, -1);

      if (rng() < 0.72) {
        addCeibaTree(-26 - rng() * 16, -13 - rng() * 4, tz - 5, 1.15 + rng() * 0.55, -1);
      }
    }

    // Right canyon wall (+X): placed at x >= 21 so Side-Profile camera at x = +13.5 stays 100% CLEAR!
    for (let z = 10; z >= -courseLen - 34; z -= 17.5) {
      const tx = 21.5 + rng() * 12.0;
      const ty = -9.5 - rng() * 4.5;
      const tz = z + (rng() - 0.5) * 6.0;
      addCeibaTree(tx, ty, tz, 1.05 + rng() * 0.52, 1);
    }

    // Low lush fern/shrub clusters below canyon rims
    for (let z = 6; z >= -courseLen - 10; z -= 11) {
      const side = rng() < 0.6 ? -1 : 1;
      const bx = side < 0 ? (-7.8 - rng() * 5.5) : (8.4 + rng() * 5.0);
      const r = 1.8 + rng() * 2.2;
      tmp.position.set(bx, -5.2 - rng() * 3.5, z + (rng() - 0.5) * 4);
      tmp.rotation.set(0, rng() * 6.28, 0, 'XYZ');
      tmp.scale.set(r * 1.2, r * 0.65, r * 1.15);
      pushM(rng() < 0.5 ? midMats : topMats);
    }

    const commitInst = (geo, mat, matrices) => {
      if (matrices.length === 0) return;
      const im = new THREE.InstancedMesh(geo, mat, matrices.length);
      for (let i = 0; i < matrices.length; i++) im.setMatrixAt(i, matrices[i]);
      im.instanceMatrix.needsUpdate = true;
      forest.add(im);
    };

    commitInst(trunkGeo, mats.bark, trunkMats);
    commitInst(rootGeo, mats.bark, rootMats);
    commitInst(boughGeo, mats.bark, boughMats);
    commitInst(foliageGeo, mats.canopyDark, darkMats);
    commitInst(foliageGeo, mats.canopyMid, midMats);
    commitInst(foliageGeo, mats.canopyTop, topMats);
  }

  /* ------------------------------------------------------------------------
   * 3. Soft Feathered Angled 3D God-Ray Light Cones (ZERO GLSL Shaders!)
   * ------------------------------------------------------------------------ */
  _buildGodRays(courseLen, pal, rng) {
    const raysGroup = new THREE.Group();
    raysGroup.name = 'GodRays';
    this.levelGroup.add(raysGroup);

    const rayGeo = this._trackGeo(new THREE.CylinderGeometry(1.6, 5.2, 42, 12, 1, true));
    const count = this.isMobile ? 9 : 14;
    const tiltZ = -0.34;
    const tiltX = pal.sunPos[0] >= 0 ? -0.32 : 0.32;

    for (let i = 0; i < count; i++) {
      const baseOpacity = 0.11 + rng() * 0.08;
      const mat = this._trackMat(new THREE.MeshBasicMaterial({
        map: this._godRayTex,
        color: new THREE.Color(pal.rayColor),
        transparent: true,
        opacity: baseOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      }));
      this._godRayMats.push({ mat, baseOpacity, phase: rng() * Math.PI * 2 });

      const mesh = new THREE.Mesh(rayGeo, mat);
      const z = -6 - (i / count) * (courseLen + 10) + (rng() - 0.5) * 6;
      const x = (rng() - 0.5) * 14;
      mesh.position.set(x, 12 + rng() * 6, z);
      mesh.rotation.set(tiltZ, rng() * 0.5, tiltX);
      mesh.scale.set(0.85 + rng() * 0.55, 1.0, 0.85 + rng() * 0.55);
      mesh.renderOrder = 6;
      raysGroup.add(mesh);
    }
  }

  /* ------------------------------------------------------------------------
   * 4A. Interactive 3D Solids (Weathered Mayan Temple Masonry + Moss + Banners)
   * ------------------------------------------------------------------------ */
  _buildSolid(s, mats) {
    const group = new THREE.Group();
    // Solid coordinate convention: s.y is TOP surface Y, extends downward to s.y - s.h
    const centerY = s.y - s.h * 0.5;
    group.position.set(s.x, centerY, s.z);
    this.levelGroup.add(group);

    // Main masonry block with per-block world-scaled UVs so bricks stay crisp!
    const geo = this._trackGeo(new THREE.BoxGeometry(s.w, s.h, s.d));
    const uvAttr = geo.attributes.uv;
    const normAttr = geo.attributes.normal;
    const tileScale = 0.22;
    for (let i = 0; i < uvAttr.count; i++) {
      const nx = Math.abs(normAttr.getX(i));
      const ny = Math.abs(normAttr.getY(i));
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);
      if (nx > 0.5) {
        uvAttr.setXY(i, u * s.d * tileScale, v * s.h * tileScale);
      } else if (ny > 0.5) {
        uvAttr.setXY(i, u * s.w * tileScale, v * s.d * tileScale);
      } else {
        uvAttr.setXY(i, u * s.w * tileScale, v * s.h * tileScale);
      }
    }
    uvAttr.needsUpdate = true;

    const mainMesh = new THREE.Mesh(geo, mats.stone);
    mainMesh.castShadow = true;
    mainMesh.receiveShadow = true;
    group.add(mainMesh);

    const topLocalY = s.h * 0.5;

    // Stepped Mayan stone cornice rim right under top cap
    const corniceH = Math.min(0.42, s.h * 0.32);
    const corniceGeo = this._trackGeo(new THREE.BoxGeometry(s.w + 0.34, corniceH, s.d + 0.34));
    const cornice = new THREE.Mesh(corniceGeo, mats.stoneTrim);
    cornice.position.y = topLocalY - corniceH * 0.55;
    cornice.castShadow = true;
    cornice.receiveShadow = true;
    group.add(cornice);

    // Lush overhanging mossy cap stone (leaving a clean runnable center path)
    if (s.moss) {
      const mossCapGeo = this._trackGeo(new THREE.BoxGeometry(s.w + 0.16, 0.14, s.d + 0.16));
      const mossCap = new THREE.Mesh(mossCapGeo, mats.moss);
      mossCap.position.y = topLocalY - 0.04;
      mossCap.receiveShadow = true;
      group.add(mossCap);

      // Subtle worn carved sandstone runner slab down the middle
      const pathGeo = this._trackGeo(new THREE.BoxGeometry(Math.max(1.8, s.w * 0.58), 0.06, s.d - 0.25));
      const pathSlab = new THREE.Mesh(pathGeo, mats.stone);
      pathSlab.position.y = topLocalY + 0.005;
      pathSlab.receiveShadow = true;
      group.add(pathSlab);
    }

    // Iconic Assassin white parkour cloth / chalk climbable edge strips (glow cyan in Eagle Vision!)
    const lipGeo = this._trackGeo(new THREE.BoxGeometry(Math.min(s.w * 0.72, 5.2), 0.11, 0.22));
    const frontLip = new THREE.Mesh(lipGeo, mats.ledgeGlow);
    frontLip.position.set(0, topLocalY - 0.01, s.d * 0.5 + 0.04);
    group.add(frontLip);

    const backLip = new THREE.Mesh(lipGeo, mats.ledgeGlow);
    backLip.position.set(0, topLocalY - 0.01, -s.d * 0.5 - 0.04);
    group.add(backLip);

    // Hanging white Assassin parkour cloth drape over the front climbable lip!
    const drapeGeo = this._trackGeo(new THREE.PlaneGeometry(1.35, Math.min(2.1, s.h * 0.65), 1, 5));
    const drape = new THREE.Mesh(drapeGeo, mats.vaultCloth);
    drape.position.set(0, topLocalY - Math.min(1.05, s.h * 0.32), s.d * 0.5 + 0.20);
    group.add(drape);
    this._registerAnimatedCloth(drape, (s.seed || 1) * 0.17, 0.12);

    // Recessed carved Mayan arched pilasters along vertical side facades (for tall temple blocks)
    if (s.niches && s.h >= 4.0) {
      const baySpacing = 5.2;
      const bays = Math.max(1, Math.min(5, Math.floor((s.d - 1.5) / baySpacing)));
      const pilasterH = Math.min(s.h - 0.8, 10.5);
      const pilGeo = this._trackGeo(new THREE.BoxGeometry(0.36, pilasterH, 0.78));
      const nicheGeo = this._trackGeo(new THREE.BoxGeometry(0.18, Math.min(pilasterH * 0.66, 5.6), 2.1));

      for (let b = 0; b <= bays; b++) {
        const bz = -s.d * 0.5 + 1.1 + (b / Math.max(1, bays)) * (s.d - 2.2);
        // Pilasters on both left & right sides
        for (const side of [-1, 1]) {
          const pil = new THREE.Mesh(pilGeo, mats.stone);
          pil.position.set(side * (s.w * 0.5 + 0.12), topLocalY - pilasterH * 0.5 - 0.45, bz);
          group.add(pil);

          if (b < bays) {
            const nz = bz + (s.d - 2.2) / (bays * 2);
            const niche = new THREE.Mesh(nicheGeo, mats.stoneDark);
            niche.position.set(side * (s.w * 0.5 + 0.04), topLocalY - pilasterH * 0.44 - 0.5, nz);
            group.add(niche);
          }
        }
      }
    }

    // Trailing ivy strips draping down mossy blocks
    if (s.moss && s.h >= 3.0) {
      const ivyRng = makeRng((s.seed || 17) * 31);
      const ivyGeo = this._trackGeo(new THREE.PlaneGeometry(0.55, 1, 1, 4));
      ivyGeo.translate(0, -0.5, 0);
      const ivyCount = Math.min(6, Math.max(2, Math.floor(s.d / 5)));
      for (let iv = 0; iv < ivyCount; iv++) {
        const side = iv % 2 === 0 ? -1 : 1;
        const ivyLen = Math.min(s.h * 0.65, 2.6 + ivyRng() * 4.5);
        const ivy = new THREE.Mesh(ivyGeo, mats.vine);
        ivy.position.set(
          side * (s.w * 0.5 + 0.19),
          topLocalY - 0.12,
          (ivyRng() - 0.5) * (s.d - 2.0)
        );
        ivy.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        ivy.scale.set(0.8 + ivyRng() * 0.6, ivyLen, 1);
        group.add(ivy);
        this._animatedVines.push({
          mesh: ivy,
          phase: ivyRng() * 6.28,
          speed: 1.3 + ivyRng() * 0.6,
          amp: 0.04
        });
      }
    }

    // Iconic fluttering 3D Assassin Cloth Banners flanking the temple causeway!
    if (s.banner) {
      const bannerMat = s.banner === 'crimson' ? mats.bannerCrimson : mats.bannerWhite;
      const poleGeo = this._trackGeo(new THREE.CylinderGeometry(0.075, 0.095, 5.2, 6));
      const crossGeo = this._trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6));
      crossGeo.rotateZ(Math.PI * 0.5);
      const clothGeo = this._trackGeo(new THREE.PlaneGeometry(1.18, 3.3, 4, 9));

      const sideXs = [-s.w * 0.5 + 0.48, s.w * 0.5 - 0.48];
      const poleZ = Math.min(s.d * 0.32, 6.0);
      // Cloth hangs just in front of the pole from the crossbar; the pole is a physical collider it swings into
      const clothOffsetZ = 0.14;
      for (let i = 0; i < sideXs.length; i++) {
        const bx = sideXs[i];
        const pole = new THREE.Mesh(poleGeo, mats.wood);
        pole.position.set(bx, topLocalY + 2.6, poleZ);
        pole.castShadow = true;
        group.add(pole);

        const cross = new THREE.Mesh(crossGeo, mats.stoneTrim);
        cross.position.set(bx, topLocalY + 4.95, poleZ + 0.08);
        group.add(cross);

        const cloth = new THREE.Mesh(clothGeo.clone(), bannerMat);
        this._trackGeo(cloth.geometry);
        cloth.position.set(bx, topLocalY + 3.25, poleZ + clothOffsetZ);
        cloth.castShadow = true;
        group.add(cloth);
        // Pole in cloth-local space: x = 0, z = -clothOffsetZ, radius 0.095 (+0.02 cloth thickness)
        this._registerAnimatedCloth(cloth, (s.seed || 7) + i * 1.9, 0.24, {
          x: 0,
          z: -clothOffsetZ,
          r: 0.115
        });
      }
    }
  }

  _registerAnimatedCloth(mesh, phase, amp = 0.20, pole = null) {
    // Store base positions so we can animate smooth wind waves without drift
    const pos = mesh.geometry.attributes.position;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array);
    const entry = { mesh, base, phase, amp, pole: null, vel: null };
    if (pole) {
      // Spring-driven cloth that physically collides with & bounces off its flag pole
      entry.pole = pole;
      entry.vel = new Float32Array(pos.count);
    }
    this._animatedBanners.push(entry);
  }

  /* ------------------------------------------------------------------------
   * 4B. Sculpted 3D Vaults (Altar, Crate, Rail, Log) + Golden Near-Vault Aura
   * ------------------------------------------------------------------------ */
  _buildVault(v, pal, mats) {
    const group = new THREE.Group();
    // Vaults have base Y = v.y flush on solid, extending upward to v.y + v.h
    group.position.set(v.x, v.y, v.z);
    this.levelGroup.add(group);

    if (v.kind === 'rail') {
      // Sculpted twin carved posts + stout timber vault bar wrapped in AC cloth
      const postGeo = this._trackGeo(new THREE.BoxGeometry(0.32, v.h, 0.34));
      for (const sx of [-v.w * 0.42, v.w * 0.42]) {
        const post = new THREE.Mesh(postGeo, mats.vaultStone);
        post.position.set(sx, v.h * 0.5, 0);
        post.castShadow = true;
        post.receiveShadow = true;
        group.add(post);
      }
      const railGeo = this._trackGeo(new THREE.CylinderGeometry(0.15, 0.15, v.w, 10));
      railGeo.rotateZ(Math.PI * 0.5);
      const rail = new THREE.Mesh(railGeo, mats.vaultWood);
      rail.position.set(0, v.h - 0.15, 0);
      rail.castShadow = true;
      group.add(rail);
    } else if (v.kind === 'log') {
      // Fallen gnarled mossy jungle log resting on stone chocks
      const logGeo = this._trackGeo(new THREE.CylinderGeometry(v.h * 0.46, v.h * 0.50, v.w, 12));
      logGeo.rotateZ(Math.PI * 0.5);
      const log = new THREE.Mesh(logGeo, mats.vaultWood);
      log.position.set(0, v.h * 0.5, 0);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);

      const chockGeo = this._trackGeo(new THREE.BoxGeometry(0.45, 0.36, v.d * 0.9));
      for (const sx of [-v.w * 0.34, v.w * 0.34]) {
        const chock = new THREE.Mesh(chockGeo, mats.vaultStone);
        chock.position.set(sx, 0.18, 0);
        group.add(chock);
      }
    } else if (v.kind === 'crate') {
      // Cross-braced mossy jungle timber crate with gold/bronze corner bands
      const bodyGeo = this._trackGeo(new THREE.BoxGeometry(v.w * 0.88, v.h, v.d * 0.92));
      const body = new THREE.Mesh(bodyGeo, mats.vaultWood);
      body.position.set(0, v.h * 0.5, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const trimGeo = this._trackGeo(new THREE.BoxGeometry(v.w * 0.92, 0.14, v.d * 0.98));
      const topTrim = new THREE.Mesh(trimGeo, mats.stoneTrim);
      topTrim.position.set(0, v.h - 0.08, 0);
      group.add(topTrim);
      const botTrim = new THREE.Mesh(trimGeo, mats.stoneTrim);
      botTrim.position.set(0, 0.08, 0);
      group.add(botTrim);
    } else {
      // Iconic carved Mayan Stone Altar (stepped plinth + overhanging slab + gold frieze)
      const plinthGeo = this._trackGeo(new THREE.BoxGeometry(v.w * 0.92, v.h * 0.72, v.d * 0.86));
      const plinth = new THREE.Mesh(plinthGeo, mats.vaultStone);
      plinth.position.set(0, v.h * 0.36, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      group.add(plinth);

      const slabGeo = this._trackGeo(new THREE.BoxGeometry(v.w, v.h * 0.28, v.d));
      const slab = new THREE.Mesh(slabGeo, mats.vaultStone);
      slab.position.set(0, v.h - v.h * 0.14, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const bandGeo = this._trackGeo(new THREE.BoxGeometry(v.w + 0.06, 0.11, v.d + 0.06));
      const band = new THREE.Mesh(bandGeo, mats.stoneTrim);
      band.position.set(0, v.h - v.h * 0.28, 0);
      group.add(band);
    }

    // Iconic Assassin's Creed White/Crimson runner cloth draped cleanly across the vault center!
    if (v.cloth !== false) {
      const clothW = Math.min(1.15, v.w * 0.42);
      const topCloth = new THREE.Mesh(
        this._trackGeo(new THREE.BoxGeometry(clothW, 0.05, v.d + 0.08)),
        mats.vaultCloth
      );
      topCloth.position.set(0, v.h + 0.015, 0);
      group.add(topCloth);

      // Front & back hanging cloth flaps
      const flapGeo = this._trackGeo(new THREE.PlaneGeometry(clothW, v.h * 0.68, 1, 4));
      for (const side of [-1, 1]) {
        const flap = new THREE.Mesh(flapGeo, mats.vaultCloth);
        flap.position.set(0, v.h - v.h * 0.34, side * (v.d * 0.5 + 0.05));
        group.add(flap);
      }
    }

    // Pulsing Golden 3D Highlight Frame / Aura (illuminates when player.nearVault === v!)
    const auraGroup = new THREE.Group();
    const boxEdges = this._trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(v.w + 0.24, v.h + 0.16, v.d + 0.24)));
    const auraLineMat = this._trackMat(new THREE.LineBasicMaterial({
      color: pal.vaultHighlight,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const auraWire = new THREE.LineSegments(boxEdges, auraLineMat);
    auraWire.position.set(0, v.h * 0.5 + 0.04, 0);
    auraGroup.add(auraWire);

    const auraShellMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.vaultHighlight,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const auraShell = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(v.w + 0.20, v.h + 0.12, v.d + 0.20)),
      auraShellMat
    );
    auraShell.position.set(0, v.h * 0.5 + 0.03, 0);
    auraGroup.add(auraShell);
    auraGroup.visible = false;
    group.add(auraGroup);

    this._vaultEntries.push({
      vault: v,
      auraGroup,
      auraLineMat,
      auraShellMat,
      intensity: 0
    });
  }

  /* ------------------------------------------------------------------------
   * 4C. Aged Timber Parkour Beams & Stone Ledges (Wrapped in White AC Cloth)
   * ------------------------------------------------------------------------ */
  _buildBeam(b, mats) {
    const group = new THREE.Group();
    // Beam convention: b.y is TOP surface Y
    group.position.set(b.x, b.y - b.h * 0.5, b.z);
    this.levelGroup.add(group);

    const isStone = b.kind === 'stone_ledge';
    const geo = this._trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d));
    const mesh = new THREE.Mesh(geo, isStone ? mats.wallStone : mats.beamWood);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Decorative underside stone corbels or timber cross-struts
    const strutGeo = this._trackGeo(new THREE.BoxGeometry(0.32, 0.34, b.d * 0.78));
    for (const sx of [-b.w * 0.36, b.w * 0.36]) {
      const strut = new THREE.Mesh(strutGeo, isStone ? mats.stoneDark : mats.wood);
      strut.position.set(sx, -b.h * 0.72, 0);
      group.add(strut);
    }

    // Iconic Assassin white cloth wrap & glowing rim strip
    const clothBand = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(Math.min(1.4, b.w * 0.38), b.h + 0.06, b.d + 0.08)),
      mats.ledgeGlow
    );
    group.add(clothBand);

    // Subtle fluttering white pennant tab hanging beneath beam
    const tabGeo = this._trackGeo(new THREE.PlaneGeometry(0.62, 1.05, 1, 4));
    const tab = new THREE.Mesh(tabGeo, mats.vaultCloth);
    tab.position.set(0, -b.h * 0.5 - 0.52, b.d * 0.5 + 0.03);
    group.add(tab);
    this._registerAnimatedCloth(tab, (b.x * 3 + b.z) * 0.25, 0.14);
  }

  /* ------------------------------------------------------------------------
   * 4D. Climbable Vertical Temple Monolith Walls (Handhold Ledges + Chalk)
   * ------------------------------------------------------------------------ */
  _buildWall(w, mats) {
    const group = new THREE.Group();
    // Wall convention: w.y is BOTTOM Y, extends upward to w.y + w.h
    group.position.set(w.x, w.y + w.h * 0.5, w.z);
    this.levelGroup.add(group);

    const body = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(w.w, w.h, w.d)), mats.wallStone);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Inner playable face faces +X if side === 'left', or -X if side === 'right'
    const innerDir = w.side === 'right' ? -1 : 1;
    const faceX = innerDir * (w.w * 0.5 + 0.08);

    // Protruding horizontal stone handhold ledges + white AC parkour chalk/cloth marks!
    const ledgeCount = Math.max(3, Math.floor(w.h / 1.55));
    const ledgeGeo = this._trackGeo(new THREE.BoxGeometry(0.24, 0.18, w.d * 0.84));
    const chalkGeo = this._trackGeo(new THREE.BoxGeometry(0.06, 0.12, w.d * 0.62));

    for (let i = 0; i < ledgeCount; i++) {
      const ly = -w.h * 0.5 + 1.1 + (i / ledgeCount) * (w.h - 1.6);
      const ledge = new THREE.Mesh(ledgeGeo, mats.stoneTrim);
      ledge.position.set(faceX, ly, 0);
      group.add(ledge);

      const chalk = new THREE.Mesh(chalkGeo, mats.ledgeGlow);
      chalk.position.set(faceX + innerDir * 0.12, ly + 0.05, 0);
      group.add(chalk);
    }

    // Mossy stone capstone on top of wall monolith
    const cap = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(w.w + 0.24, 0.28, w.d + 0.24)), mats.moss);
    cap.position.y = w.h * 0.5 + 0.12;
    group.add(cap);
  }

  /* ------------------------------------------------------------------------
   * 4E. High-Contrast 3D Jungle Thorn Briars & Crimson-Tipped Bronze Spikes
   * ------------------------------------------------------------------------ */
  _buildHazard(hz, mats) {
    const group = new THREE.Group();
    // Hazard convention: hz.y is BASE Y flush on solid, extending upward to hz.y + hz.h
    group.position.set(hz.x, hz.y, hz.z);
    this.levelGroup.add(group);

    if (hz.kind === 'spikes') {
      // Dark ornate Mayan bronze plate bristling with wicked crimson-tipped spikes
      const base = new THREE.Mesh(
        this._trackGeo(new THREE.BoxGeometry(hz.w, 0.16, hz.d)),
        mats.hazardBase
      );
      base.position.y = 0.08;
      group.add(base);

      const cols = Math.max(4, Math.round(hz.w / 0.65));
      const rows = Math.max(2, Math.round(hz.d / 0.68));
      const shaftGeo = this._trackGeo(new THREE.ConeGeometry(0.11, hz.h * 0.72, 5));
      const tipGeo = this._trackGeo(new THREE.ConeGeometry(0.075, hz.h * 0.45, 5));

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = -hz.w * 0.44 + (c / Math.max(1, cols - 1)) * (hz.w * 0.88);
          const sz = -hz.d * 0.36 + (r / Math.max(1, rows - 1)) * (hz.d * 0.72);
          const shaft = new THREE.Mesh(shaftGeo, mats.hazardBase);
          shaft.position.set(sx, hz.h * 0.36 + 0.08, sz);
          shaft.castShadow = true;
          group.add(shaft);

          const tip = new THREE.Mesh(tipGeo, mats.hazardTip);
          tip.position.set(sx, hz.h * 0.74, sz);
          group.add(tip);
        }
      }
    } else {
      // Gnarled 3D Jungle Thorn Briars with crimson-tipped razor thorns!
      const rng = makeRng(Math.abs(Math.round(hz.x * 13 + hz.z * 29)) + 7);
      const stemGeo = this._trackGeo(new THREE.TorusGeometry(hz.h * 0.58, 0.09, 6, 12, Math.PI));
      const barbGeo = this._trackGeo(new THREE.ConeGeometry(0.075, 0.36, 5));

      const archCount = Math.max(5, Math.round(hz.w * 1.6));
      for (let i = 0; i < archCount; i++) {
        const ax = -hz.w * 0.44 + (i / Math.max(1, archCount - 1)) * (hz.w * 0.88);
        const az = (rng() - 0.5) * hz.d * 0.68;
        const arch = new THREE.Mesh(stemGeo, mats.hazardBase);
        arch.position.set(ax, 0.05, az);
        arch.rotation.y = (rng() - 0.5) * 1.4;
        arch.scale.set(0.85 + rng() * 0.4, 0.9 + rng() * 0.35, 1);
        group.add(arch);

        // Wicked crimson-tipped thorns cresting each briar arch
        for (let t = 0; t < 3; t++) {
          const barb = new THREE.Mesh(barbGeo, mats.hazardTip);
          barb.position.set(ax + (t - 1) * 0.24, hz.h * (0.58 + rng() * 0.32), az + (rng() - 0.5) * 0.35);
          barb.rotation.set((rng() - 0.5) * 0.8, 0, (rng() - 0.5) * 0.8);
          group.add(barb);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 4F. Ornate Carved 3D Stone Fire Braziers + Flickering Multi-Tongue Flame
   * ------------------------------------------------------------------------ */
  _buildBrazier(br, pal, mats) {
    const group = new THREE.Group();
    group.position.set(br.x, br.y, br.z);
    this.levelGroup.add(group);

    // Carved Mayan stone pedestal + flared bowl
    const ped = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 0.85, 8)), mats.stone);
    ped.position.y = 0.425;
    ped.castShadow = true;
    group.add(ped);

    const bowl = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.56, 0.30, 0.38, 8)), mats.stoneDark);
    bowl.position.y = 1.02;
    bowl.castShadow = true;
    group.add(bowl);

    const rim = new THREE.Mesh(this._trackGeo(new THREE.TorusGeometry(0.54, 0.06, 6, 12)), mats.stoneTrim);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 1.21;
    group.add(rim);

    // Multi-tongue animated 3D flame meshes
    const fireCoreMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.fireCore,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const fireOuterMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.fireOuter,
      transparent: true,
      opacity: 0.84,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));

    const coreGeo = this._trackGeo(new THREE.ConeGeometry(0.22, 0.78, 6));
    const tongueGeo = this._trackGeo(new THREE.ConeGeometry(0.18, 0.98, 5));

    const coreFlame = new THREE.Mesh(coreGeo, fireCoreMat);
    coreFlame.position.y = 1.52;
    group.add(coreFlame);

    const tongues = [];
    for (let t = 0; t < 3; t++) {
      const ang = (t / 3) * Math.PI * 2;
      const tongue = new THREE.Mesh(tongueGeo, fireOuterMat);
      tongue.position.set(Math.cos(ang) * 0.14, 1.62, Math.sin(ang) * 0.14);
      tongue.rotation.z = Math.cos(ang) * 0.18;
      tongue.rotation.x = Math.sin(ang) * 0.18;
      group.add(tongue);
      tongues.push(tongue);
    }

    // Warm additive fire glow halo
    const haloMat = this._trackMat(new THREE.SpriteMaterial({
      map: this._haloTex,
      color: pal.fireOuter,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = 1.75;
    halo.scale.set(3.2, 3.2, 1);
    group.add(halo);

    // 4 tiny rising ember sparks per brazier
    const embers = [];
    const emberGeo = this._trackGeo(new THREE.OctahedronGeometry(0.045, 0));
    for (let e = 0; e < 4; e++) {
      const em = new THREE.Mesh(emberGeo, fireCoreMat);
      group.add(em);
      embers.push({ mesh: em, phase: e * 1.57 + Math.abs(br.z) * 0.1 });
    }

    this._animatedBraziers.push({
      pos: new THREE.Vector3(br.x, br.y + 1.85, br.z),
      coreFlame,
      tongues,
      halo,
      haloMat,
      embers,
      phase: Math.abs(br.x * 3.1 + br.z * 0.7)
    });
  }

  /* ------------------------------------------------------------------------
   * 4G. Cascading 3D Animated Waterfalls + Mayan Stone Aqueduct Sluice + Mist
   * ------------------------------------------------------------------------ */
  _buildWaterfall(wf, pal, mats) {
    const group = new THREE.Group();
    group.position.set(wf.x, wf.y, wf.z);
    // Orient waterfall inward toward the temple canyon
    if (wf.side === 'left') group.rotation.y = Math.PI * 0.5;
    else if (wf.side === 'right') group.rotation.y = -Math.PI * 0.5;
    this.levelGroup.add(group);

    // Carved mossy Mayan aqueduct sluice framing the top spillway
    const sluiceBed = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(wf.w + 2.4, 2.0, 5.5)),
      mats.stone
    );
    sluiceBed.position.set(0, -0.7, -2.5);
    group.add(sluiceBed);

    const wallGeo = this._trackGeo(new THREE.BoxGeometry(1.4, 3.4, 5.8));
    for (const sx of [-(wf.w * 0.5 + 0.8), wf.w * 0.5 + 0.8]) {
      const sideWall = new THREE.Mesh(wallGeo, mats.stone);
      sideWall.position.set(sx, 0.7, -2.4);
      group.add(sideWall);

      const cap = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(1.6, 0.45, 6.0)), mats.moss);
      cap.position.set(sx, 2.55, -2.4);
      group.add(cap);
    }

    // Curved cascading 3D water sheet (arcs gracefully forward off the sluice lip!)
    const sheetGeo = this._trackGeo(new THREE.PlaneGeometry(wf.w, wf.h, 4, 16));
    const pos = sheetGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i); // +h/2 (top) to -h/2 (bottom)
      const t = (wf.h * 0.5 - y) / wf.h; // 0 at top -> 1 at bottom
      const curveZ = Math.sqrt(Math.max(0, t)) * 2.4;
      pos.setZ(i, curveZ);
    }
    sheetGeo.computeVertexNormals();

    const sheet = new THREE.Mesh(sheetGeo, mats.water);
    sheet.position.set(0, -wf.h * 0.5 + 0.2, 0.25);
    sheet.renderOrder = 4;
    group.add(sheet);

    const glowSheet = new THREE.Mesh(sheetGeo, mats.waterGlow);
    glowSheet.position.set(0, -wf.h * 0.5 + 0.2, 0.42);
    glowSheet.renderOrder = 5;
    group.add(glowSheet);

    // Billowing foamy 3D mist clouds at the waterfall base!
    const mistSprites = [];
    const mistMat = this._trackMat(new THREE.SpriteMaterial({
      map: this._haloTex,
      color: pal.waterFoam,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    for (let m = 0; m < 6; m++) {
      const sp = new THREE.Sprite(mistMat);
      const mx = (m / 5 - 0.5) * wf.w * 1.15;
      const my = -wf.h + 2.2 + (m % 2) * 1.6;
      const mz = 2.6 + (m % 3) * 0.6;
      sp.position.set(mx, my, mz);
      const baseScale = 5.4 + (m % 3) * 1.8;
      sp.scale.set(baseScale, baseScale * 0.72, 1);
      group.add(sp);
      mistSprites.push({ sprite: sp, baseY: my, baseScale, phase: m * 1.15 });
    }

    this._animatedWaterfalls.push({ mistSprites, mistMat });
  }

  /* ------------------------------------------------------------------------
   * 4G-2. 3D Crumbling Ancient Stone Slabs (`level.crumblePlatforms`)
   *       Weathered cracked golden-veined limestone that trembles, sheds 3D rubble,
   *       drops cleanly when fallen, and shimmers back with jade-gold spirit wireframe!
   * ------------------------------------------------------------------------ */
  _buildCrumblePlatform(p, pal, mats) {
    const group = new THREE.Group();
    // Coordinate convention: p.y is TOP surface Y, extends downward to p.y - p.h
    const centerY = p.y - p.h * 0.5;
    group.position.set(p.x, centerY, p.z);
    this.levelGroup.add(group);

    const slabGroup = new THREE.Group();
    group.add(slabGroup);

    // Per-slab material cloned from cracked golden-veined texture so each slab glows/dissolves independently
    const slabMat = this._makeMat({
      map: mats.crumbleTex,
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.08,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0
    });

    const slabMesh = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(p.w, p.h, p.d)),
      slabMat
    );
    slabMesh.castShadow = true;
    slabMesh.receiveShadow = true;
    slabGroup.add(slabMesh);

    // Glowing golden dust-seam edge trim (instantly readable as a crumbling slab from Chase & Side cameras!)
    const rimGeo = this._trackGeo(new THREE.BoxGeometry(p.w + 0.14, 0.12, p.d + 0.14));
    const rimMesh = new THREE.Mesh(rimGeo, mats.stoneTrim);
    rimMesh.position.y = p.h * 0.5 - 0.08;
    slabGroup.add(rimMesh);

    // Beveled stone underside corbels
    const corbelGeo = this._trackGeo(new THREE.BoxGeometry(p.w * 0.78, p.h * 0.45, p.d * 0.78));
    const corbel = new THREE.Mesh(corbelGeo, mats.stoneDark);
    corbel.position.y = -p.h * 0.58;
    slabGroup.add(corbel);

    // Luminous Jade-Gold Spirit Outline Wireframe (shows faint ghost when fallen, flashes bright on respawn!)
    const wireGeo = this._trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(p.w + 0.08, p.h + 0.08, p.d + 0.08)));
    const wireMat = this._trackMat(new THREE.LineBasicMaterial({
      color: pal.animusCyan || '#2ee6a6',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    wireMesh.visible = false;
    group.add(wireMesh);

    // 8 pooled falling 3D rubble stone shards per slab (shed during shaking & scatter on fall!)
    const rubbleRng = makeRng((p.seed || 1101) * 17 + 3);
    const rubbleGeo = this._trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
    const rubble = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(rubbleGeo, i % 3 === 0 ? mats.stoneTrim : mats.stoneDark);
      m.visible = false;
      group.add(m);
      rubble.push({
        mesh: m,
        active: false,
        x: (rubbleRng() - 0.5) * p.w * 0.85,
        y: -p.h * 0.45,
        z: (rubbleRng() - 0.5) * p.d * 0.85,
        vx: (rubbleRng() - 0.5) * 1.6,
        vy: -1.5 - rubbleRng() * 2.5,
        vz: (rubbleRng() - 0.5) * 1.6,
        age: rubbleRng() * 0.55,
        maxAge: 0.65 + rubbleRng() * 0.45,
        scale: 0.65 + rubbleRng() * 0.75,
        seedX: (rubbleRng() - 0.5) * p.w * 0.85,
        seedZ: (rubbleRng() - 0.5) * p.d * 0.85
      });
    }

    this._crumbleEntries.push({
      platform: p,
      group,
      slabGroup,
      slabMat,
      wireMesh,
      wireMat,
      rubble,
      prevState: p.state || 'intact',
      respawnFlash: 0,
      baseH: p.h
    });
  }

  /* ------------------------------------------------------------------------
   * 4G-3. 3D Low Archway Lintels (`level.lintels` — Thief Vault & Low-Flip Passages!)
   *       Crisp carved stone arch beams with hanging ivy & terracotta/jade marker banners
   *       unmistakably readable from BOTH 3D Chase and 3D Side cameras!
   * ------------------------------------------------------------------------ */
  _buildLintel(l, pal, mats) {
    const group = new THREE.Group();
    const bottomY = l.bottomY != null ? l.bottomY : (l.y - l.h);
    const centerY = bottomY + l.h * 0.5;
    const clearance = l.clearance != null ? l.clearance : 2.55;
    group.position.set(l.x, centerY, l.z);
    this.levelGroup.add(group);

    // Primary heavy carved overhead Mayan-Girona archway lintel stone beam
    const beamMesh = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(l.w + 0.5, l.h, l.d)),
      mats.stone
    );
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    group.add(beamMesh);

    // Stepped golden sun-trim cornice along top & bottom lip of the arch beam (readable from Chase & Side!)
    const topCornice = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(l.w + 0.85, 0.24, l.d + 0.36)),
      mats.stoneTrim
    );
    topCornice.position.y = l.h * 0.5 - 0.04;
    group.add(topCornice);

    // Lush mossy crown cap along top of the archway
    const mossCap = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(l.w + 0.72, 0.16, l.d + 0.26)),
      mats.moss
    );
    mossCap.position.y = l.h * 0.5 + 0.12;
    group.add(mossCap);

    // High-contrast warning brow lip underneath the front (+Z) and right (+X) edges so clearance reads crystal-clear!
    const frontWarning = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(l.w + 0.3, 0.18, 0.24)),
      mats.bannerCrimson
    );
    frontWarning.position.set(0, -l.h * 0.5 + 0.08, l.d * 0.5 + 0.08);
    group.add(frontWarning);

    const sideWarning = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.24, 0.18, l.d + 0.22)),
      mats.bannerCrimson
    );
    sideWarning.position.set(l.w * 0.5 + 0.26, -l.h * 0.5 + 0.08, 0);
    group.add(sideWarning);

    // Left (-X) full carved stone arch pillar extending cleanly down to the platform floor
    const pillarH = clearance + l.h * 0.6;
    const leftPillar = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.95, pillarH, l.d * 0.92)),
      mats.stone
    );
    leftPillar.position.set(-(l.w * 0.5 + 0.42), -l.h * 0.5 - clearance * 0.5 + l.h * 0.2, 0);
    leftPillar.castShadow = true;
    leftPillar.receiveShadow = true;
    group.add(leftPillar);

    // Right (+X) sleek cutaway stone corbel bracket (frames the arch cleanly while keeping +X Side Camera 100% UNOBSTRUCTED!)
    const rightCorbel = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.75, 0.95, l.d * 0.85)),
      mats.stoneTrim
    );
    rightCorbel.position.set(l.w * 0.5 + 0.35, -l.h * 0.5 - 0.28, 0);
    group.add(rightCorbel);

    // Fluttering Terracotta-Gold & Turquoise-Jade Sun-Spiral Marker Banners flanking the front lintel brow!
    const bannerGeo = this._trackGeo(new THREE.PlaneGeometry(0.86, 1.35, 1, 5));
    const bannerXs = [-l.w * 0.36, l.w * 0.36];
    for (let i = 0; i < bannerXs.length; i++) {
      const cloth = new THREE.Mesh(bannerGeo, i === 0 ? mats.bannerCrimson : mats.bannerWhite);
      cloth.position.set(bannerXs[i], -l.h * 0.12, l.d * 0.5 + 0.14);
      group.add(cloth);
      this._registerAnimatedCloth(cloth, (l.seed || 301) * 0.31 + i * 2.1, 0.16);
    }

    // Hanging swaying jungle ivy strands draping gently from the lintel lip
    const ivyRng = makeRng((l.seed || 301) * 19 + 7);
    const ivyGeo = this._trackGeo(new THREE.PlaneGeometry(0.42, 1.0, 1, 3));
    ivyGeo.translate(0, -0.5, 0);
    const ivyCount = 5;
    for (let i = 0; i < ivyCount; i++) {
      const frac = (i + 0.5) / ivyCount - 0.5;
      const ivyLen = 0.52 + ivyRng() * 0.55;
      const ivy = new THREE.Mesh(ivyGeo, mats.vine);
      ivy.position.set(frac * (l.w * 0.85), -l.h * 0.5 + 0.05, l.d * 0.5 + 0.06);
      ivy.scale.set(0.8 + ivyRng() * 0.5, ivyLen, 1);
      group.add(ivy);
      this._animatedVines.push({
        mesh: ivy,
        phase: ivyRng() * Math.PI * 2,
        speed: 1.5 + ivyRng() * 0.7,
        amp: 0.06
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 4G-4. 3D Solar Mastery Unlock Shrines (`level.shrines`)
   *       Sculpted Mayan-Girona carved stone stele + glowing Solar Ground Rune Ring
   *       + levitating rotating 3D golden-jade Sun-Diamond Crystal!
   * ------------------------------------------------------------------------ */
  _buildShrine(sh, pal, mats) {
    const group = new THREE.Group();
    group.position.set(sh.x, sh.y, sh.z);
    this.levelGroup.add(group);

    // Place the sculpted stone stele cleanly on the -X jungle flank if shrine is centered on causeway
    // (100% readable from BOTH Chase and +X Side cameras without blocking the running baboon!)
    const steleOffsetX = Math.abs(sh.x) < 1.3 ? -2.35 : 0;
    const steleGroup = new THREE.Group();
    steleGroup.position.set(steleOffsetX, 0, 0);
    group.add(steleGroup);

    // Stepped carved stone plinth
    const base1 = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(1.38, 0.34, 1.38)), mats.stone);
    base1.position.y = 0.17;
    base1.castShadow = true;
    base1.receiveShadow = true;
    steleGroup.add(base1);

    const base2 = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(1.04, 0.28, 1.04)), mats.stoneTrim);
    base2.position.y = 0.48;
    steleGroup.add(base2);

    // Carved tapered sun-stone obelisk stele with golden side fins
    const steleShaft = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(0.68, 2.35, 0.42)), mats.stone);
    steleShaft.position.y = 1.78;
    steleShaft.castShadow = true;
    steleGroup.add(steleShaft);

    const finGeo = this._trackGeo(new THREE.BoxGeometry(0.14, 1.85, 0.18));
    for (const sx of [-0.42, 0.42]) {
      const fin = new THREE.Mesh(finGeo, mats.stoneTrim);
      fin.position.set(sx, 1.72, 0);
      steleGroup.add(fin);
    }

    // Carved Solar Disc relief on the front of the stele
    const relief = new THREE.Mesh(this._trackGeo(new THREE.TorusGeometry(0.22, 0.045, 6, 14)), mats.relicGold);
    relief.position.set(0, 1.85, 0.23);
    steleGroup.add(relief);

    // Levitating Rotating 3D Golden-Jade Sun-Diamond Crystal floating above the stele!
    const unlocked = !!sh.unlocked;
    const crystalMat = this._makeMat({
      color: unlocked ? 0x4be8a0 : 0xffda5e,
      roughness: 0.18,
      metalness: 0.72,
      emissive: new THREE.Color(unlocked ? 0x2ee6a6 : 0xf0b84b),
      emissiveIntensity: unlocked ? 0.65 : 1.55
    });
    const crystalGeo = this._trackGeo(new THREE.OctahedronGeometry(0.46, 0));
    crystalGeo.scale(0.82, 1.48, 0.82);
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 3.72;
    steleGroup.add(crystal);

    // Counter-rotating golden solar cage ring framing the diamond crystal
    const cageMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: unlocked ? 0x4be8a0 : 0x2ee6a6,
      transparent: true,
      opacity: unlocked ? 0.48 : 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const cage = new THREE.Mesh(this._trackGeo(new THREE.RingGeometry(0.64, 0.72, 6)), cageMat);
    cage.position.y = 3.72;
    steleGroup.add(cage);

    // Additive radiant halo sprite behind crystal
    const haloMat = this._trackMat(new THREE.SpriteMaterial({
      map: this._haloTex,
      color: unlocked ? 0x4be8a0 : 0xffda5e,
      transparent: true,
      opacity: unlocked ? 0.40 : 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = 3.72;
    halo.scale.set(2.8, 2.8, 1);
    steleGroup.add(halo);

    // Subtle vertical light beam rising from the shrine
    const beamMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: unlocked ? 0x4be8a0 : 0xffda5e,
      transparent: true,
      opacity: unlocked ? 0.08 : 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const beam = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.18, 0.65, 9.5, 8, 1, true)), beamMat);
    beam.position.y = 4.9;
    steleGroup.add(beam);

    // Glowing Solar Ground Rune Threshold Ring centered right on the runner path `(0, 0.06, 0)`!
    const ringMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: unlocked ? 0x4be8a0 : 0x2ee6a6,
      transparent: true,
      opacity: unlocked ? 0.42 : 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const groundRing = new THREE.Mesh(this._trackGeo(new THREE.RingGeometry(1.18, 1.38, 16)), ringMat);
    groundRing.rotation.x = -Math.PI * 0.5;
    groundRing.position.set(0, 0.06, 0);
    group.add(groundRing);

    this._shrineEntries.push({
      shrine: sh,
      crystal,
      crystalMat,
      cage,
      cageMat,
      halo,
      haloMat,
      beam,
      beamMat,
      groundRing,
      ringMat,
      unlockedVisual: unlocked ? 1 : 0,
      phase: Math.abs(sh.z * 0.19 + sh.x)
    });
  }

  /* ------------------------------------------------------------------------
   * 4G-5. Subtle Mossy Stone Lioness Column (Poetic Nod to Girona's La Lleona!)
   * ------------------------------------------------------------------------ */
  _buildGironaLionessColumn(x, y, z, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = 0.42;
    this.levelGroup.add(g);

    // Weathered stepped stone plinth & slender Romanesque column
    const plinth = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(0.88, 0.42, 0.88)), mats.stone);
    plinth.position.y = 0.21;
    g.add(plinth);

    const col = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.20, 0.24, 2.35, 10)), mats.stone);
    col.position.y = 1.56;
    g.add(col);

    const cap = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(0.62, 0.24, 0.62)), mats.moss);
    cap.position.y = 2.82;
    g.add(cap);

    // Small stylized weathered stone lioness gripping the column flank!
    const lion = new THREE.Group();
    lion.position.set(0.22, 1.72, 0.04);
    lion.rotation.z = -0.22;

    const torso = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 8)), mats.stoneTrim);
    lion.add(torso);

    const head = new THREE.Mesh(this._trackGeo(new THREE.SphereGeometry(0.125, 8, 7)), mats.stoneTrim);
    head.position.set(0.05, 0.30, 0);
    lion.add(head);

    const rump = new THREE.Mesh(this._trackGeo(new THREE.SphereGeometry(0.12, 8, 7)), mats.stone);
    rump.position.set(-0.02, -0.24, 0);
    lion.add(rump);

    g.add(lion);
  }

  /* ------------------------------------------------------------------------
   * 4H. Levitating 3D Golden Sun-Jade Talismans + Rotating Solar Ring
   * ------------------------------------------------------------------------ */
  _buildRelic(rel, pal, mats) {
    const group = new THREE.Group();
    group.position.set(rel.x, rel.y, rel.z);
    this.levelGroup.add(group);

    const inner = new THREE.Group();
    group.add(inner);

    // Sculpted 3D Burnished-Gold Sun-Disc Medallion with Luminous Jade Core (zero AC feather/A-crest!)
    const ring = new THREE.Mesh(this._trackGeo(new THREE.TorusGeometry(0.32, 0.065, 7, 16)), mats.relicGold);
    inner.add(ring);

    // 4 sculpted golden sun-rays crowning the medallion
    const rayGeo = this._trackGeo(new THREE.ConeGeometry(0.075, 0.22, 4));
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, mats.relicGold);
      ray.position.set(Math.cos(ang) * 0.44, Math.sin(ang) * 0.44, 0);
      ray.rotation.z = ang - Math.PI * 0.5;
      inner.add(ray);
    }

    // Luminous faceted turquoise-jade diamond heart
    const jadeCore = new THREE.Mesh(this._trackGeo(new THREE.OctahedronGeometry(0.21, 0)), mats.relicJade);
    jadeCore.scale.set(0.85, 1.15, 0.55);
    inner.add(jadeCore);

    // Subtle rotating geometric jade halo framing the talisman
    const reticle = new THREE.Mesh(
      this._trackGeo(new THREE.RingGeometry(0.50, 0.56, 6)),
      mats.relicReticle
    );
    group.add(reticle);

    const glowMat = this._trackMat(new THREE.SpriteMaterial({
      map: this._haloTex,
      color: pal.relicGlow,
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(2.0, 2.0, 1);
    group.add(glow);

    this._animatedRelics.push({
      relic: rel,
      group,
      inner,
      reticle,
      glow,
      baseY: rel.y,
      phase: Math.abs(rel.z * 0.21 + rel.x)
    });
  }

  /* ------------------------------------------------------------------------
   * 4I. Ancient 3D Sun-Stone Waypoint Obelisks (Checkpoints)
   * ------------------------------------------------------------------------ */
  _buildCheckpoint(cp, pal, mats) {
    const group = new THREE.Group();
    group.position.set(cp.x, cp.y, cp.z);
    this.levelGroup.add(group);

    // Offset slightly to side of causeway so it frames the path without obstructing the runner
    const offsetX = 2.8;
    const obGroup = new THREE.Group();
    obGroup.position.set(offsetX, 0, 0);
    group.add(obGroup);

    const base = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(1.15, 0.45, 1.15)), mats.stone);
    base.position.y = 0.225;
    obGroup.add(base);

    const shaft = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.26, 0.44, 3.1, 4)), mats.stone);
    shaft.rotation.y = Math.PI * 0.25;
    shaft.position.y = 2.0;
    shaft.castShadow = true;
    obGroup.add(shaft);

    const crystalMat = this._makeMat({
      color: pal.animusGold,
      roughness: 0.2,
      metalness: 0.75,
      emissive: new THREE.Color(pal.animusGold),
      emissiveIntensity: 0.35
    });
    const crystal = new THREE.Mesh(this._trackGeo(new THREE.OctahedronGeometry(0.32, 0)), crystalMat);
    crystal.position.y = 4.15;
    obGroup.add(crystal);

    const ringMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.animusCyan || '#2ee6a6',
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const ring = new THREE.Mesh(this._trackGeo(new THREE.RingGeometry(0.62, 0.74, 8)), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.14;
    obGroup.add(ring);

    this._animatedCheckpoints.push({
      checkpoint: cp,
      crystal,
      crystalMat,
      ring,
      ringMat,
      activated: false
    });
  }

  /* ------------------------------------------------------------------------
   * 4J. Iconic Sky Perch Beam + Golden Summit Beacon + Lush Emerald Moss & Sunset-Hibiscus Canopy Bed!
   * ------------------------------------------------------------------------ */
  _buildViewpoint(vp, pal, mats) {
    const vpGroup = new THREE.Group();
    vpGroup.name = 'SkyPerchAndCanopyBed';
    this.levelGroup.add(vpGroup);

    // 1. Jutting 3D Wooden Sky Perch Beam extending from vp.z -> vp.perchZ
    const beamLen = Math.max(2.6, Math.abs(vp.z - vp.perchZ) + 1.2);
    const beamCenterZ = (vp.z + vp.perchZ) * 0.5 + 0.3;

    const perch = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.62, 0.32, beamLen)),
      mats.beamWood
    );
    perch.position.set(vp.x, vp.y - 0.14, beamCenterZ);
    perch.castShadow = true;
    perch.receiveShadow = true;
    vpGroup.add(perch);

    // Angled underside timber support strut braced against the tower wall
    const brace = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.34, 0.30, beamLen * 0.85)),
      mats.wood
    );
    brace.position.set(vp.x, vp.y - 1.15, beamCenterZ + 0.55);
    brace.rotation.x = 0.58;
    vpGroup.add(brace);

    // Woven jade-gold cloth wrap & fluttering Sun-Spiral pennant on the Sky Perch!
    const wrap = new THREE.Mesh(
      this._trackGeo(new THREE.BoxGeometry(0.68, 0.36, 1.1)),
      mats.ledgeGlow
    );
    wrap.position.set(vp.x, vp.y - 0.13, vp.perchZ + 0.72);
    vpGroup.add(wrap);

    const pennantGeo = this._trackGeo(new THREE.PlaneGeometry(0.68, 1.85, 1, 5));
    const pennant = new THREE.Mesh(pennantGeo, mats.bannerWhite);
    pennant.position.set(vp.x, vp.y - 1.08, vp.perchZ + 0.25);
    vpGroup.add(pennant);
    this._registerAnimatedCloth(pennant, 3.14, 0.26);

    // Shimmering Solar-Jade Summit Beacon above the perch tip!
    const beaconBeamMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.animusGold,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const beaconBeam = new THREE.Mesh(
      this._trackGeo(new THREE.CylinderGeometry(0.16, 0.75, 16, 8, 1, true)),
      beaconBeamMat
    );
    beaconBeam.position.set(vp.x, vp.y + 8.0, vp.perchZ);
    vpGroup.add(beaconBeam);

    const beaconRingMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: pal.relicGlow,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }));
    const beaconRing = new THREE.Mesh(
      this._trackGeo(new THREE.RingGeometry(0.75, 0.92, 8)),
      beaconRingMat
    );
    beaconRing.rotation.x = -Math.PI * 0.5;
    beaconRing.position.set(vp.x, vp.y + 0.12, vp.perchZ);
    vpGroup.add(beaconRing);

    // 2. Lush 3D EMERALD MOSS & SUNSET-HIBISCUS FLOWER CANOPY BED directly below!
    const hayGroup = new THREE.Group();
    hayGroup.position.set(vp.hayX, vp.hayY, vp.hayZ);
    vpGroup.add(hayGroup);

    const hw = vp.hayW || 5.2;
    const hd = vp.hayD || 5.6;

    // Carved mossy stone & woven timber garden planter perimeter
    const wallH = 0.68;
    const wallSideGeo = this._trackGeo(new THREE.BoxGeometry(0.32, wallH, hd));
    const wallEndGeo = this._trackGeo(new THREE.BoxGeometry(hw, wallH, 0.32));
    for (const sx of [-hw * 0.5, hw * 0.5]) {
      const m = new THREE.Mesh(wallSideGeo, mats.stone);
      m.position.set(sx, wallH * 0.5, 0);
      m.castShadow = true;
      hayGroup.add(m);
    }
    for (const sz of [-hd * 0.5, hd * 0.5]) {
      const m = new THREE.Mesh(wallEndGeo, mats.stone);
      m.position.set(0, wallH * 0.5, sz);
      m.castShadow = true;
      hayGroup.add(m);
    }

    // Deep velvety Emerald Moss cushion mound
    const moundGeo = this._trackGeo(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52));
    const mound = new THREE.Mesh(moundGeo, mats.hayStraw);
    mound.scale.set(hw * 0.52, 1.15, hd * 0.52);
    mound.position.y = 0.12;
    mound.receiveShadow = true;
    hayGroup.add(mound);

    // Scattered vibrant Sunset-Hibiscus blossoms & sunlit golden jungle petals across the moss canopy bed!
    const petalRng = makeRng(8842);
    const petalGeo = this._trackGeo(new THREE.PlaneGeometry(0.36, 0.30));
    for (let p = 0; p < 52; p++) {
      const a = petalRng() * Math.PI * 2;
      const rad = Math.sqrt(petalRng()) * 0.43;
      const px = Math.cos(a) * hw * rad;
      const pz = Math.sin(a) * hd * rad;
      const normDist = Math.min(1, Math.hypot(px / (hw * 0.52), pz / (hd * 0.52)));
      const py = 0.18 + Math.cos(normDist * Math.PI * 0.48) * 1.14;
      const pMat = p % 4 === 0 ? mats.goldPetal : (p % 5 === 0 ? mats.moss : mats.crimsonPetal);
      const petal = new THREE.Mesh(petalGeo, pMat);
      petal.position.set(px, py, pz);
      petal.rotation.set(-Math.PI * 0.42 + (petalRng() - 0.5) * 0.4, petalRng() * 6.28, (petalRng() - 0.5) * 0.4);
      hayGroup.add(petal);
    }

    // Carved corner bamboo/gold totems marking the Canopy Plunge flower bed
    const postGeo = this._trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 1.55, 5));
    const finialGeo = this._trackGeo(new THREE.OctahedronGeometry(0.14, 0));
    for (const sx of [-hw * 0.5, hw * 0.5]) {
      for (const sz of [-hd * 0.5, hd * 0.5]) {
        const post = new THREE.Mesh(postGeo, mats.wood);
        post.position.set(sx, 0.78, sz);
        hayGroup.add(post);
        const fin = new THREE.Mesh(finialGeo, mats.relicGold);
        fin.position.set(sx, 1.62, sz);
        hayGroup.add(fin);
      }
    }

    this._viewpointVisual = {
      vp,
      beaconBeam,
      beaconBeamMat,
      beaconRing,
      beaconRingMat
    };
  }

  /* ------------------------------------------------------------------------
   * 5. Animated Soaring 3D Golden Sun-Hawk Circling Above the Sky Perch!
   * ------------------------------------------------------------------------ */
  _buildSoaringEagle(vp) {
    const eagleGroup = new THREE.Group();
    eagleGroup.name = 'SoaringGoldenHawk';
    this.levelGroup.add(eagleGroup);

    const bodyMat = this._makeMat({
      color: 0x6b4222,
      roughness: 0.72,
      metalness: 0.12
    });
    const goldMat = this._makeMat({
      color: 0xf0b84b,
      roughness: 0.45,
      metalness: 0.35,
      emissive: new THREE.Color(0x52360c),
      emissiveIntensity: 0.25
    });
    const whiteMat = this._makeMat({
      color: 0xf7f0df,
      roughness: 0.65
    });

    // Streamlined eagle body + white-gold head + fanned tail
    const body = new THREE.Mesh(this._trackGeo(new THREE.ConeGeometry(0.24, 1.25, 7)), bodyMat);
    body.rotation.x = Math.PI * 0.5;
    eagleGroup.add(body);

    const head = new THREE.Mesh(this._trackGeo(new THREE.SphereGeometry(0.18, 7, 6)), whiteMat);
    head.position.set(0, 0.05, -0.62);
    eagleGroup.add(head);

    const beak = new THREE.Mesh(this._trackGeo(new THREE.ConeGeometry(0.06, 0.24, 5)), goldMat);
    beak.rotation.x = -Math.PI * 0.5;
    beak.position.set(0, 0.02, -0.82);
    eagleGroup.add(beak);

    const tail = new THREE.Mesh(this._trackGeo(new THREE.PlaneGeometry(0.62, 0.65)), whiteMat);
    tail.rotation.x = -Math.PI * 0.48;
    tail.position.set(0, 0.02, 0.78);
    eagleGroup.add(tail);

    // Swept majestic eagle wings with primary tips
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.28);
    wingShape.quadraticCurveTo(0.85, 0.42, 1.95, 0.14);
    wingShape.quadraticCurveTo(1.55, -0.34, 0.62, -0.32);
    wingShape.lineTo(0, -0.22);
    wingShape.closePath();

    const wingGeoR = this._trackGeo(new THREE.ShapeGeometry(wingShape, 5));
    wingGeoR.rotateX(-Math.PI * 0.5);
    const wingGeoL = this._trackGeo(wingGeoR.clone());
    wingGeoL.scale(-1, 1, 1);

    const wingL = new THREE.Group();
    wingL.position.set(-0.12, 0.06, -0.05);
    wingL.add(new THREE.Mesh(wingGeoL, bodyMat));
    eagleGroup.add(wingL);

    const wingR = new THREE.Group();
    wingR.position.set(0.12, 0.06, -0.05);
    wingR.add(new THREE.Mesh(wingGeoR, bodyMat));
    eagleGroup.add(wingR);

    eagleGroup.scale.setScalar(1.35);

    this._eagle = {
      group: eagleGroup,
      wingL,
      wingR,
      centerX: safeNum(vp.x, 0),
      centerY: safeNum(vp.y, 11) + 12.5,
      centerZ: safeNum(vp.perchZ != null ? vp.perchZ : vp.z, -195),
      radius: 17.0
    };
  }

  /* ------------------------------------------------------------------------
   * Per-Frame Update: Animations, Dynamic Shadow Tracking & Real-Time Eagle Vision
   * ------------------------------------------------------------------------ */
  update(dt, time, player, camera, eagleVision = 0) {
    const safeDt = Math.min(0.05, Math.max(0, safeNum(dt, 1 / 60)));
    const t = Number.isFinite(time) ? time : (this.time + safeDt);
    this.time = t;
    const ev = Math.max(0, Math.min(1, safeNum(eagleVision, 0)));

    const px = player ? safeNum(player.x, 0) : 0;
    const py = player ? safeNum(player.y, 0) : 0;
    const pz = player ? safeNum(player.z, 0) : 0;

    // 1. Keep Dual MeshBasicMaterial Sky Domes & Sun Disc centered smoothly around camera
    if (camera && camera.position) {
      this.sky.mesh.position.copy(camera.position);
      this.sky.evMesh.position.copy(camera.position);
      this.sunGroup.position.copy(camera.position).addScaledVector(this._sunDir, 285);
      this.sunGroup.lookAt(camera.position);
    }

    // 2. Smoothly follow player with Sun Shadow Camera on Desktop (Mobile uses contact shadow disc!)
    const targetX = Math.round(px * 2) * 0.5;
    const targetY = Math.round(py * 2) * 0.5;
    const targetZ = Math.round((pz - 8) * 2) * 0.5;
    this.sunLight.target.position.set(targetX, targetY, targetZ);
    this.sunLight.position.set(
      targetX + this._sunDir.x * 58,
      targetY + this._sunDir.y * 58,
      targetZ + this._sunDir.z * 58
    );
    this.sunLight.target.updateMatrixWorld();

    // Update ground-projected contact shadow disc beneath the baboon!
    if (player && this._contactShadow) {
      this._updateContactShadow(px, py, pz);
    }

    // 3. Real-Time 3D Canopy Sight Sky / Fog / Lighting / Semantic Emissives Interpolation!
    const pal = this.palette;
    const evp = this.evPalette;

    const lerpColor = (target, hexA, hexB) => {
      _cA.set(hexA);
      _cB.set(hexB);
      target.copy(_cA).lerp(_cB, ev);
    };

    // Smooth cross-fade Canopy Sight emerald-jade sky overlay (ZERO custom GLSL shaders!)
    if (ev > 0.01) {
      this.sky.evMesh.visible = true;
      this.sky.evMat.opacity = ev;
    } else {
      this.sky.evMesh.visible = false;
      this.sky.evMat.opacity = 0;
    }

    if (this.scene.background && this.scene.background.isColor) {
      lerpColor(this.scene.background, pal.skyHorizon, evp.skyHorizon);
    }

    lerpColor(this.fog.color, pal.fogColor, evp.fogColor);
    this.fog.density = pal.fogDensity + (evp.fogDensity - pal.fogDensity) * ev;

    lerpColor(this.hemiLight.color, pal.hemiSky, evp.hemiSky);
    lerpColor(this.hemiLight.groundColor, pal.hemiGround, evp.hemiGround);
    this.hemiLight.intensity = pal.hemiIntensity + (evp.hemiIntensity - pal.hemiIntensity) * ev;

    lerpColor(this.sunLight.color, pal.sunColor, evp.sunColor);
    this.sunLight.intensity = pal.sunIntensity + (evp.sunIntensity - pal.sunIntensity) * ev;

    lerpColor(this.fillLight.color, pal.fillColor, evp.fillColor);
    this.fillLight.intensity = pal.fillIntensity + (evp.fillIntensity - pal.fillIntensity) * ev;

    lerpColor(this._sunHaloMat.color, pal.sunHalo, evp.sunHalo);
    lerpColor(this._sunCoreMat.color, '#fff8dc', '#9cf5d2');

    // God-ray shimmer & color tint (standard MeshBasicMaterial!)
    _cA.set(pal.rayColor);
    _cB.set(evp.rayColor);
    _cOut.copy(_cA).lerp(_cB, ev);
    for (let i = 0; i < this._godRayMats.length; i++) {
      const gr = this._godRayMats[i];
      gr.mat.color.copy(_cOut);
      gr.mat.opacity = gr.baseOpacity * (0.82 + 0.18 * Math.sin(t * 0.85 + gr.phase));
    }

    // Semantic Material Emissives in Canopy Sight (Deep Rainforest-Emerald & Moonlit-Jade Instinct!):
    const mats = this._materials;
    if (mats.stone) {
      // Cool normal stone & foliage into deep moonlit rainforest emerald-teal during Canopy Sight
      _cA.set('#ffffff').lerp(_cB.set('#26544c'), ev);
      mats.stone.color.copy(_cA);
      mats.moss.color.copy(_cA);
      mats.wood.color.copy(_cA);

      lerpColor(mats.canopyTop.color, pal.canopyTop, evp.canopyTop);
      lerpColor(mats.canopyMid.color, pal.canopyMid, evp.canopyMid);
      lerpColor(mats.canopyDark.color, pal.canopyDark, evp.canopyDark);
      lerpColor(mats.distantMountain.color, pal.distantMountain, evp.distantMountain);
      lerpColor(mats.midRuin.color, pal.midRuin, evp.midRuin);

      // Vaults -> BLAZE SOLAR GOLD (#ffd54f)
      const pulse = 0.85 + 0.15 * Math.sin(t * 5.2);
      mats.vaultStone.emissive.set('#ffd54f');
      mats.vaultStone.emissiveIntensity = ev * 0.95 * pulse;
      mats.vaultWood.emissive.set('#ffd54f');
      mats.vaultWood.emissiveIntensity = ev * 0.95 * pulse;
      mats.vaultCloth.emissive.set('#ffd54f');
      mats.vaultCloth.emissiveIntensity = ev * 1.1 * pulse;

      // Ledges, Beams, Climbable Walls -> ELECTRIC JADE (#2ee6a6)
      mats.ledgeGlow.emissive.set('#2ee6a6');
      mats.ledgeGlow.emissiveIntensity = 0.08 + ev * 1.15;
      mats.beamWood.emissive.set('#2ee6a6');
      mats.beamWood.emissiveIntensity = ev * 0.72;
      mats.wallStone.emissive.set('#2ee6a6');
      mats.wallStone.emissiveIntensity = ev * 0.42;

      // Hazards -> PULSE VOLCANIC CORAL (#ff4d4d)
      const hazPulse = 0.78 + 0.35 * Math.sin(t * 7.5);
      mats.hazardBase.emissive.set('#ff4d4d');
      mats.hazardBase.emissiveIntensity = 0.15 + ev * 0.85 * hazPulse;
      mats.hazardTip.emissive.set('#ff6b52');
      mats.hazardTip.emissiveIntensity = 0.32 + ev * 1.25 * hazPulse;

      // Sun Talismans & Moss Canopy Bed -> WARM SUN-GOLD (#fff3b0)
      mats.relicGold.emissive.set(ev > 0.25 ? '#fff3b0' : pal.relicGlow);
      mats.relicGold.emissiveIntensity = 0.65 + ev * 1.15;
      mats.hayStraw.emissive.set(ev > 0.2 ? '#fff3b0' : '#0b2b16');
      mats.hayStraw.emissiveIntensity = 0.18 + ev * 0.78;
    }

    // Organic Pulsing Twin Jade-Gold Spirit Ring around player during Canopy Sight (NO sci-fi wireframe!)
    if (ev > 0.03) {
      this._evPulseGroup.visible = true;
      this._evPulseGroup.position.set(px, py + 0.14, pz);
      const cycle = (t * 0.52) % 1.0;
      const ringScale = 1.0 + cycle * 22.0;
      this._evPulseRing.scale.setScalar(ringScale);
      this._evPulseRingMat.opacity = (1 - cycle) * 0.55 * ev;

      const innerCycle = (t * 0.52 + 0.48) % 1.0;
      this._evInnerRing.scale.setScalar(1.0 + innerCycle * 16.0);
      this._evInnerRingMat.opacity = (1 - innerCycle) * 0.42 * ev;

      for (let i = 0; i < this._evRunes.length; i++) {
        const ang = t * 1.15 + (i / this._evRunes.length) * Math.PI * 2;
        const rad = 2.4 + Math.sin(t * 2.4 + i) * 0.35;
        this._evRunes[i].position.set(
          Math.cos(ang) * rad,
          0.35 + Math.sin(t * 3.0 + i * 0.9) * 0.28,
          Math.sin(ang) * rad
        );
        this._evRunes[i].rotation.y = ang * 2.0;
      }
    } else {
      this._evPulseGroup.visible = false;
    }

    // 4. Scroll Animated Waterfall UV Offsets & Billow Mist
    if (this._waterTex) {
      this._waterTex.offset.y = (this._waterTex.offset.y + safeDt * 1.45) % 1;
    }
    for (let i = 0; i < this._animatedWaterfalls.length; i++) {
      const wf = this._animatedWaterfalls[i];
      for (let m = 0; m < wf.mistSprites.length; m++) {
        const ms = wf.mistSprites[m];
        const wave = Math.sin(t * 2.1 + ms.phase);
        ms.sprite.position.y = ms.baseY + wave * 0.65;
        const sc = ms.baseScale * (0.92 + 0.14 * Math.cos(t * 1.7 + ms.phase));
        ms.sprite.scale.set(sc, sc * 0.72, 1);
      }
    }

    // 5. Gently Sway Hanging Jungle Vines & Flutter Sun-Spiral Jungle Banners
    for (let i = 0; i < this._animatedVines.length; i++) {
      const v = this._animatedVines[i];
      v.mesh.rotation.z = Math.sin(t * v.speed + v.phase) * v.amp;
      v.mesh.rotation.x = Math.cos(t * v.speed * 0.75 + v.phase) * v.amp * 0.65;
    }

    const clothDt = Math.min(safeDt, 1 / 30);
    for (let i = 0; i < this._animatedBanners.length; i++) {
      const b = this._animatedBanners[i];
      const posAttr = b.mesh.geometry.attributes.position;
      const arr = posAttr.array;
      const base = b.base;
      const count = posAttr.count;
      const topY = base[1];
      const botY = base[(count - 1) * 3 + 1];
      const spanY = Math.max(0.1, topY - botY);

      if (b.pole) {
        // Gusty wind drives each vertex toward a wave target through a damped spring;
        // the pole is a solid cylinder: cloth that swings into it stops at its surface and rebounds.
        const pole = b.pole;
        const vel = b.vel;
        const gust = 0.75 + 0.45 * Math.sin(t * 0.63 + b.phase * 1.3) + 0.2 * Math.sin(t * 1.9 + b.phase);
        const STIFF = 46;
        const DAMP = 3.2;
        const RESTITUTION = 0.55;
        const SOFT_BAND = 0.32; // neighbouring cloth bends around the pole instead of slicing through it
        for (let k = 0; k < count; k++) {
          const bx = base[k * 3 + 0];
          const by = base[k * 3 + 1];
          const bz = base[k * 3 + 2];
          const hang = Math.max(0, Math.min(1, (topY - by) / spanY));
          if (hang <= 0.001) {
            arr[k * 3 + 2] = bz;
            vel[k] = 0;
            continue;
          }
          const target = bz + Math.sin(t * 3.8 + b.phase - hang * 4.4 + bx * 1.6) * b.amp * gust * hang;
          let z = arr[k * 3 + 2];
          let v = vel[k];
          v += (STIFF * (target - z) - DAMP * v) * clothDt;
          z += v * clothDt;

          // Pole collision (cloth-local XZ). Surface Z in front of the pole for this vertex column.
          const dx = Math.abs(bx - pole.x);
          let frontZ;
          if (dx < pole.r) {
            frontZ = pole.z + Math.sqrt(pole.r * pole.r - dx * dx);
          } else if (dx < pole.r + SOFT_BAND) {
            frontZ = pole.z - (dx - pole.r) * 0.9;
          } else {
            frontZ = -Infinity;
          }
          if (z < frontZ) {
            z = frontZ;
            if (v < 0) v = -v * RESTITUTION;
          }
          arr[k * 3 + 2] = z;
          vel[k] = v;
        }
        posAttr.needsUpdate = true;
        continue;
      }

      for (let k = 0; k < count; k++) {
        const bx = base[k * 3 + 0];
        const by = base[k * 3 + 1];
        const bz = base[k * 3 + 2];
        const hang = Math.max(0, Math.min(1, (topY - by) / spanY));
        const wave = Math.sin(t * 3.8 + b.phase - hang * 4.4 + bx * 1.6) * b.amp * hang;
        arr[k * 3 + 2] = bz + wave;
      }
      posAttr.needsUpdate = true;
    }

    // 6. Flickering Braziers + Dynamic Closest PointLights
    let nearest = [];
    for (let i = 0; i < this._animatedBraziers.length; i++) {
      const br = this._animatedBraziers[i];
      const flick = 0.86 + 0.20 * Math.sin(t * 14.3 + br.phase) + 0.10 * Math.cos(t * 23.1 + br.phase * 1.7);
      br.coreFlame.scale.set(0.92 + 0.12 * Math.sin(t * 17 + br.phase), flick, 0.92 + 0.12 * Math.cos(t * 15 + br.phase));
      for (let k = 0; k < br.tongues.length; k++) {
        const tg = br.tongues[k];
        const f2 = 0.8 + 0.28 * Math.sin(t * (12 + k * 3.1) + br.phase + k * 2.0);
        tg.scale.set(0.9, f2, 0.9);
      }
      br.halo.scale.setScalar(2.9 + flick * 0.65);

      for (let e = 0; e < br.embers.length; e++) {
        const em = br.embers[e];
        const cyc = (t * 0.85 + em.phase) % 1.0;
        em.mesh.position.set(
          Math.sin(cyc * 7.5 + em.phase) * 0.26,
          1.35 + cyc * 1.9,
          Math.cos(cyc * 6.3 + em.phase) * 0.26
        );
        em.mesh.scale.setScalar(Math.max(0.05, 1.0 - cyc));
      }

      const dx = br.pos.x - px;
      const dy = br.pos.y - py;
      const dz = br.pos.z - pz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < 625) {
        nearest.push({ br, dSq, flick });
      }
    }
    nearest.sort((a, b) => a.dSq - b.dSq);
    const brazierBoost = this.currentTheme === 'sanctum' ? 2.8 : 1.65;
    for (let i = 0; i < this._brazierLights.length; i++) {
      const pl = this._brazierLights[i];
      if (i < nearest.length) {
        const item = nearest[i];
        pl.position.copy(item.br.pos);
        pl.intensity = brazierBoost * item.flick * (1 - ev * 0.55);
        pl.color.set(ev > 0.5 ? '#2ee6a6' : '#ff862e');
      } else {
        pl.intensity = 0;
      }
    }

    // 7. Vault Near-Highlight Pulsing Golden Aura (`player.nearVault === vault` or proximity!)
    const activeNearVault = player ? (player.nearVault || null) : null;
    for (let i = 0; i < this._vaultEntries.length; i++) {
      const ve = this._vaultEntries[i];
      const v = ve.vault;
      let isNear = activeNearVault === v;
      if (!isNear && player && !activeNearVault) {
        const dx = Math.abs(v.x - px);
        const dy = Math.abs(v.y - py);
        const dz = pz - v.z;
        if (dx < v.w * 0.5 + 1.0 && dy < 1.8 && dz > -1.0 && dz < 3.4) {
          isNear = true;
        }
      }
      const target = isNear ? 1.0 : (ev > 0.15 ? ev * 0.72 : 0.0);
      ve.intensity += (target - ve.intensity) * Math.min(1, safeDt * 12);
      if (ve.intensity > 0.02) {
        const pulse = 0.72 + 0.28 * Math.sin(t * 7.2);
        ve.auraGroup.visible = true;
        ve.auraLineMat.opacity = Math.min(1, ve.intensity * pulse * 0.95);
        ve.auraShellMat.opacity = ve.intensity * pulse * 0.18;
      } else {
        ve.auraGroup.visible = false;
      }
    }

    // 8. Levitating, Rotating Golden Sun-Jade Talismans (Auto-hide collected!)
    for (let i = 0; i < this._animatedRelics.length; i++) {
      const r = this._animatedRelics[i];
      if (r.relic.collected) {
        r.group.visible = false;
        continue;
      }
      r.group.visible = true;
      r.group.position.y = r.baseY + Math.sin(t * 2.8 + r.phase) * 0.24;
      r.inner.rotation.y = t * 1.9 + r.phase;
      r.reticle.rotation.z = -t * 1.3 + r.phase;
      r.reticle.rotation.y = Math.sin(t * 1.1 + r.phase) * 0.55;
      const gScale = (1.85 + 0.35 * Math.sin(t * 4.2 + r.phase)) * (1 + ev * 0.45);
      r.glow.scale.set(gScale, gScale, 1);
    }

    // 9. Sun-Stone Waypoint Obelisk Checkpoints (Ignite radiant jade-gold on activation!)
    for (let i = 0; i < this._animatedCheckpoints.length; i++) {
      const c = this._animatedCheckpoints[i];
      const reached = !!c.checkpoint.reached;
      c.crystal.rotation.y = t * (reached ? 3.2 : 1.0);
      c.crystal.position.y = 4.15 + Math.sin(t * (reached ? 4.0 : 2.0)) * 0.18;
      if (reached) {
        c.crystalMat.color.set('#2ee6a6');
        c.crystalMat.emissive.set('#2ee6a6');
        c.crystalMat.emissiveIntensity = 1.25 + 0.35 * Math.sin(t * 5.0);
        c.ringMat.opacity = 0.72 + 0.2 * Math.sin(t * 4.2);
        c.ring.rotation.z = t * 1.4;
      } else {
        c.crystalMat.emissiveIntensity = 0.32 + ev * 0.75;
        c.ringMat.opacity = 0.2 + ev * 0.45;
      }
    }

    // 10. Sky Perch Shimmering Solar-Jade Summit Beacon
    if (this._viewpointVisual) {
      const vv = this._viewpointVisual;
      const synced = !!vv.vp.synced;
      const pulse = 0.75 + 0.25 * Math.sin(t * 3.4);
      vv.beaconRing.rotation.z = t * (synced ? 1.8 : 0.85);
      vv.beaconRing.scale.setScalar((synced ? 1.35 : 1.0) + 0.14 * Math.sin(t * 4.0));
      vv.beaconRingMat.opacity = (synced ? 0.92 : 0.65) * pulse;
      vv.beaconBeamMat.opacity = (synced ? 0.42 : 0.22) * pulse + ev * 0.22;
      vv.beaconBeamMat.color.set(synced ? '#2ee6a6' : this.palette.animusGold);
    }

    // 11. Animated Soaring 3D Golden Sun-Hawk Circling High Above the Sky Perch!
    if (this._eagle) {
      const eg = this._eagle;
      const orbitSpeed = 0.34;
      const ang = t * orbitSpeed;
      const ex = eg.centerX + Math.cos(ang) * eg.radius;
      const ez = eg.centerZ + Math.sin(ang) * eg.radius;
      const ey = eg.centerY + Math.sin(t * 0.85) * 1.8;

      const vx = -Math.sin(ang) * eg.radius * orbitSpeed;
      const vz = Math.cos(ang) * eg.radius * orbitSpeed;
      eg.group.position.set(ex, ey, ez);
      eg.group.rotation.set(Math.cos(t * 0.85) * 0.08, Math.atan2(-vx, -vz), 0.36, 'YXZ');

      const beatCycle = t % 5.5;
      let wingAngle = 0.12 + Math.sin(t * 1.6) * 0.06;
      if (beatCycle < 1.6) {
        wingAngle = Math.sin(beatCycle * Math.PI * 3.0) * 0.62;
      }
      eg.wingL.rotation.z = -wingAngle;
      eg.wingR.rotation.z = wingAngle;
    }

    // 12. 3D Crumbling Ancient Stone Slabs (Tremble + Rubble Shed + Drop + Jade-Gold Spirit Respawn!)
    for (let i = 0; i < this._crumbleEntries.length; i++) {
      const ce = this._crumbleEntries[i];
      const cp = ce.platform;
      const st = cp.state || 'intact';

      // Trigger bright jade-gold wireframe shimmer when transitioning out of 'fallen'
      if (ce.prevState === 'fallen' && st !== 'fallen') {
        ce.respawnFlash = 1.0;
      }
      if (ce.respawnFlash > 0) {
        ce.respawnFlash = Math.max(0, ce.respawnFlash - safeDt * 2.1);
      }

      if (st === 'shaking') {
        const sp = safeNum(cp.shakePhase, t * 38);
        const jx = Math.sin(sp * 1.7 + i) * 0.11;
        const jy = Math.cos(sp * 2.3) * 0.045;
        const jz = Math.cos(sp * 1.9 + i * 2) * 0.11;
        ce.slabGroup.visible = true;
        ce.slabGroup.position.set(jx, jy, jz);
        ce.slabGroup.rotation.set(Math.sin(sp) * 0.035, 0, Math.cos(sp * 1.3) * 0.035);
        ce.slabGroup.scale.set(1, 1, 1);
        ce.slabMat.transparent = false;
        ce.slabMat.opacity = 1;
        ce.slabMat.emissive.set('#f0b84b');
        ce.slabMat.emissiveIntensity = 0.55 + 0.35 * Math.sin(t * 28);
        ce.wireMesh.visible = true;
        ce.wireMat.color.set('#ffd54f');
        ce.wireMat.opacity = 0.55 + 0.25 * Math.sin(t * 24);

        // Continuously shed tumbling 3D stone rubble chunks underneath the shaking slab!
        for (let r = 0; r < ce.rubble.length; r++) {
          const rb = ce.rubble[r];
          if (!rb.active) {
            rb.active = true;
            rb.age = (r / ce.rubble.length) * rb.maxAge * 0.5;
            rb.x = rb.seedX;
            rb.y = -ce.baseH * 0.45;
            rb.z = rb.seedZ;
            rb.vy = -1.6 - (r % 3) * 0.8;
          }
          rb.age += safeDt;
          if (rb.age >= rb.maxAge) {
            rb.age = 0;
            rb.x = rb.seedX;
            rb.y = -ce.baseH * 0.45;
            rb.z = rb.seedZ;
            rb.vy = -1.8 - (r % 3) * 0.7;
          }
          rb.vy -= 14.0 * safeDt;
          rb.x += rb.vx * safeDt;
          rb.y += rb.vy * safeDt;
          rb.z += rb.vz * safeDt;
          rb.mesh.visible = true;
          rb.mesh.position.set(rb.x, rb.y, rb.z);
          rb.mesh.rotation.set(t * 6 + r, t * 5 + r * 2, t * 4);
          rb.mesh.scale.setScalar(rb.scale * Math.max(0.2, 1 - rb.age / rb.maxAge));
        }
      } else if (st === 'fallen') {
        const drop = safeNum(cp.dropOffset, 8);
        const stillDropping = drop < 5.5;
        ce.slabGroup.visible = stillDropping;
        if (stillDropping) {
          ce.slabGroup.position.set(0, -drop, 0);
          ce.slabGroup.rotation.set(drop * 0.14, 0, drop * 0.08);
          ce.slabMat.transparent = true;
          ce.slabMat.opacity = Math.max(0, 1 - drop / 5.5);
        }
        // Subtle pulsing jade spirit wireframe outline where the slab will rematerialize
        ce.wireMesh.visible = true;
        ce.wireMat.color.set('#2ee6a6');
        ce.wireMat.opacity = 0.24 + 0.14 * Math.sin(t * 5.2 + i);

        // Let remaining falling rubble finish tumbling away
        for (let r = 0; r < ce.rubble.length; r++) {
          const rb = ce.rubble[r];
          if (rb.active) {
            rb.age += safeDt;
            if (rb.age >= rb.maxAge * 1.4) {
              rb.active = false;
              rb.mesh.visible = false;
            } else {
              rb.vy -= 16.0 * safeDt;
              rb.x += rb.vx * safeDt;
              rb.y += rb.vy * safeDt;
              rb.z += rb.vz * safeDt;
              rb.mesh.visible = true;
              rb.mesh.position.set(rb.x, rb.y, rb.z);
              rb.mesh.rotation.set(t * 8 + r, t * 6 + r, 0);
            }
          }
        }
      } else {
        // Intact (with smooth jade-gold respawn wireframe shimmer if just rematerialized!)
        const rAlpha = cp.respawnAlpha != null ? Math.max(0.25, Math.min(1, cp.respawnAlpha)) : 1;
        const flash = Math.max(ce.respawnFlash, 1 - rAlpha);
        ce.slabGroup.visible = true;
        ce.slabGroup.position.set(0, 0, 0);
        ce.slabGroup.rotation.set(0, 0, 0);
        ce.slabGroup.scale.setScalar(0.92 + 0.08 * rAlpha);
        ce.slabMat.transparent = flash > 0.05;
        ce.slabMat.opacity = rAlpha;

        if (flash > 0.03) {
          ce.slabMat.emissive.set('#2ee6a6');
          ce.slabMat.emissiveIntensity = flash * 1.35;
          ce.wireMesh.visible = true;
          ce.wireMat.color.set('#2ee6a6');
          ce.wireMat.opacity = flash * 0.92;
        } else {
          ce.slabMat.emissive.set(ev > 0.15 ? '#ffd54f' : '#2a1c04');
          ce.slabMat.emissiveIntensity = 0.10 + ev * 0.65;
          ce.wireMesh.visible = ev > 0.15;
          ce.wireMat.color.set('#ffd54f');
          ce.wireMat.opacity = ev * 0.45;
        }

        for (let r = 0; r < ce.rubble.length; r++) {
          ce.rubble[r].active = false;
          ce.rubble[r].mesh.visible = false;
        }
      }

      ce.prevState = st;
    }

    // 13. 3D Solar Mastery Unlock Shrines (Blaze golden-jade while locked -> calm emerald-gold when unlocked!)
    for (let i = 0; i < this._shrineEntries.length; i++) {
      const se = this._shrineEntries[i];
      const unlocked = !!se.shrine.unlocked;
      const targetU = unlocked ? 1 : 0;
      se.unlockedVisual += (targetU - se.unlockedVisual) * Math.min(1, safeDt * 4.5);
      const u = se.unlockedVisual;

      const spinSpd = 2.6 - u * 1.65;
      const bobAmp = 0.24 - u * 0.10;
      const cy = 3.72 + Math.sin(t * (2.8 - u * 1.2) + se.phase) * bobAmp;
      se.crystal.position.y = cy;
      se.crystal.rotation.y = t * spinSpd + se.phase;
      se.cage.position.y = cy;
      se.cage.rotation.z = -t * (spinSpd * 0.85) + se.phase;
      se.cage.rotation.y = Math.sin(t * 1.2 + se.phase) * 0.65;
      se.halo.position.y = cy;

      const pulse = 0.82 + 0.18 * Math.sin(t * (5.2 - u * 2.4) + se.phase);
      _cA.set('#ffda5e').lerp(_cB.set('#4be8a0'), u);
      se.crystalMat.color.copy(_cA);
      _cA.set('#f0b84b').lerp(_cB.set('#2ee6a6'), u);
      se.crystalMat.emissive.copy(_cA);
      se.crystalMat.emissiveIntensity = (1.55 - u * 0.85) * pulse + ev * 0.55;

      se.cageMat.color.set(u > 0.5 ? '#4be8a0' : '#2ee6a6');
      se.cageMat.opacity = (0.86 - u * 0.36) * pulse;
      se.haloMat.color.set(u > 0.5 ? '#4be8a0' : '#ffda5e');
      se.haloMat.opacity = (0.80 - u * 0.42) * pulse;
      const hScale = (2.8 - u * 0.75) * (0.94 + 0.12 * pulse);
      se.halo.scale.set(hScale, hScale, 1);

      se.beamMat.color.set(u > 0.5 ? '#4be8a0' : '#ffda5e');
      se.beamMat.opacity = (0.24 - u * 0.16) * pulse + ev * 0.12;

      se.groundRing.rotation.z = t * (1.2 - u * 0.7);
      se.ringMat.color.set(u > 0.5 ? '#4be8a0' : '#2ee6a6');
      se.ringMat.opacity = (0.82 - u * 0.42) * pulse;
    }
  }

  /**
   * Projects a crisp, soft-edged ground contact shadow disc directly below the baboon onto the
   * highest solid, beam, vault, intact/shaking crumbling slab, or moss canopy bed beneath them!
   */
  _updateContactShadow(px, py, pz) {
    const lvl = this._levelRef;
    if (!lvl) {
      this._contactShadow.visible = false;
      return;
    }

    let bestY = -9999;
    const checkBox = (bx, topY, bz, bw, bd) => {
      if (topY > py + 0.35 || topY <= bestY) return;
      if (Math.abs(px - bx) <= bw * 0.5 + 0.35 && Math.abs(pz - bz) <= bd * 0.5 + 0.35) {
        bestY = topY;
      }
    };

    const solids = lvl.solids || [];
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      checkBox(s.x, s.y, s.z, s.w, s.d);
    }
    const beams = lvl.beams || [];
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      checkBox(b.x, b.y, b.z, b.w, b.d);
    }
    const vaults = lvl.vaults || [];
    for (let i = 0; i < vaults.length; i++) {
      const v = vaults[i];
      checkBox(v.x, v.y + v.h, v.z, v.w, v.d);
    }
    const crumbles = lvl.crumblePlatforms || [];
    for (let i = 0; i < crumbles.length; i++) {
      const c = crumbles[i];
      if (c.state !== 'fallen') checkBox(c.x, c.y, c.z, c.w, c.d);
    }
    if (lvl.viewpoint) {
      const vp = lvl.viewpoint;
      checkBox(vp.hayX, vp.hayY + 0.8, vp.hayZ, vp.hayW || 5.2, vp.hayD || 5.6);
    }

    const heightAbove = py - bestY;
    if (bestY > -500 && heightAbove >= -0.35 && heightAbove < 14) {
      const h = Math.max(0, heightAbove);
      const fade = Math.max(0, 1 - h / 11);
      const scale = 0.92 + h * 0.12;
      this._contactShadow.visible = true;
      this._contactShadow.position.set(px, bestY + 0.04, pz);
      this._contactShadow.scale.set(scale, 1, scale);
      this._contactShadowMat.opacity = (this.isMobile ? 0.60 : 0.34) * fade * fade;
    } else {
      this._contactShadow.visible = false;
    }
  }

  dispose() {
    this._clearLevel();
    this.sky.geo.dispose();
    this.sky.mat.dispose();
    if (this.sky.map) this.sky.map.dispose();
    this.scene.remove(this.sky.mesh);
    this.sky.evGeo.dispose();
    this.sky.evMat.dispose();
    if (this.sky.evMap) this.sky.evMap.dispose();
    this.scene.remove(this.sky.evMesh);
    this._sunCore.geometry.dispose();
    this._sunCoreMat.dispose();
    this._sunHaloMat.dispose();
    this._haloTex.dispose();
    this._godRayTex.dispose();
    this._contactShadowTex.dispose();
    this._contactShadowGeo.dispose();
    this._contactShadowMat.dispose();
    this.scene.remove(this._contactShadow);
    this.scene.remove(this.sunGroup);
    this._evPulseRingGeo.dispose();
    this._evPulseRingMat.dispose();
    this._evInnerRingGeo.dispose();
    this._evInnerRingMat.dispose();
    this._evRuneGeo.dispose();
    this.scene.remove(this._evPulseGroup);
    this.scene.remove(this.hemiLight);
    this.scene.remove(this.sunLight);
    this.scene.remove(this.sunLight.target);
    this.scene.remove(this.fillLight);
    for (let i = 0; i < this._brazierLights.length; i++) {
      this.scene.remove(this._brazierLights[i]);
    }
  }
}
