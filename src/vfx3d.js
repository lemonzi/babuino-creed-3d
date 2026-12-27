/* ============================================================================
 * Creed of the Canopy 3D: Babuino — 3D Visual Effects & Motion Trails
 * True 3D triangle-strip ribbons (incl. Twin Cyan+Gold Cork DNA Double-Helix),
 * Animus shockwave rings & hexagonal Sync horizon waves, flapping 3D Assassin
 * doves, iridescent turquoise morpho butterflies, sunlit pollen motes, dust,
 * leaves, and crimson Leap-of-Faith petals.
 * ============================================================================ */

import * as THREE from 'three';
import { MOVES } from './config.js';

const _tmpV0 = new THREE.Vector3();
const _tmpV1 = new THREE.Vector3();
const _tmpV2 = new THREE.Vector3();
const _tmpV3 = new THREE.Vector3();
const _tmpV4 = new THREE.Vector3();
const _tmpC0 = new THREE.Color();
const _tmpC1 = new THREE.Color();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _altAxis = new THREE.Vector3(1, 0, 0);
const _dummyObj = new THREE.Object3D();

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function safeVec(p, out = _tmpV0) {
  if (!p) return out.set(0, 0, 0);
  return out.set(safeNum(p.x, 0), safeNum(p.y, 0), safeNum(p.z, 0));
}

/* --------------------------------------------------------------------------
 * Procedural Soft Glow / Ribbon Canvas Textures (100% offline, headless-safe)
 * -------------------------------------------------------------------------- */
function createCanvasTexture(w, h, drawFn) {
  if (typeof document === 'undefined') {
    const data = new Uint8Array(w * h * 4);
    data.fill(255);
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeRibbonTexture() {
  return createCanvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.5, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.82, 'rgba(255,255,255,0.45)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeSoftGlowTexture() {
  return createCanvasTexture(64, 64, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,250,235,0.85)');
    g.addColorStop(0.62, 'rgba(255,230,175,0.28)');
    g.addColorStop(1.0, 'rgba(255,210,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeDustTexture() {
  return createCanvasTexture(64, 64, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, cx);
    g.addColorStop(0.0, 'rgba(245,232,204,0.82)');
    g.addColorStop(0.45, 'rgba(222,198,162,0.46)');
    g.addColorStop(0.78, 'rgba(195,170,136,0.14)');
    g.addColorStop(1.0, 'rgba(180,155,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/* --------------------------------------------------------------------------
 * Dynamic 3D Triangle-Strip Ribbon Track (zero per-frame allocations)
 * -------------------------------------------------------------------------- */
class RibbonTrack {
  constructor(parent, maxPoints, ribbonTex) {
    this.maxPoints = maxPoints;
    this.points = [];
    for (let i = 0; i < maxPoints; i++) {
      this.points.push({
        x: 0, y: 0, z: 0,
        sx: 0, sy: 1, sz: 0,
        width: 0.16,
        r: 1, g: 1, b: 1,
        age: 99,
        maxAge: 0.4,
        breakAfter: false
      });
    }
    this.count = 0;
    this.lastEmitTime = -999;

    const vertCount = maxPoints * 2;
    const positions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = new Uint16Array((maxPoints - 1) * 6);

    for (let i = 0; i < maxPoints; i++) {
      const u = i / Math.max(1, maxPoints - 1);
      uvs[i * 4 + 0] = u;
      uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = u;
      uvs[i * 4 + 3] = 1;
    }
    for (let i = 0; i < maxPoints - 1; i++) {
      const v = i * 2;
      const idx = i * 6;
      indices[idx + 0] = v;
      indices[idx + 1] = v + 1;
      indices[idx + 2] = v + 2;
      indices[idx + 3] = v + 1;
      indices[idx + 4] = v + 3;
      indices[idx + 5] = v + 2;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    this.geometry.setDrawRange(0, 0);

    this.material = new THREE.MeshBasicMaterial({
      map: ribbonTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 12;
    parent.add(this.mesh);
  }

  clear() {
    this.count = 0;
    this.lastEmitTime = -999;
    this.geometry.setDrawRange(0, 0);
  }

  markBreak() {
    if (this.count > 0) {
      this.points[this.count - 1].breakAfter = true;
    }
  }

  addPoint(x, y, z, width, color, maxAge, sideHint = null, nowTime = 0) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;

    if (this.count > 0) {
      const prev = this.points[this.count - 1];
      const dx = x - prev.x;
      const dy = y - prev.y;
      const dz = z - prev.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      // If a huge discontinuity happened (teleport/respawn or long pause), break strip cleanly
      if (distSq > 12.25 || (nowTime - this.lastEmitTime > 0.16 && this.lastEmitTime > -100)) {
        prev.breakAfter = true;
      } else if (distSq < 0.0025) {
        // Too close to previous point; refresh tip slightly instead of stacking degenerate verts
        prev.age = 0;
        return;
      }
    }

    this.lastEmitTime = nowTime;

    // Shift left if full
    if (this.count >= this.maxPoints) {
      const recycled = this.points.shift();
      this.points.push(recycled);
      this.count = this.maxPoints - 1;
    }

    const pt = this.points[this.count];
    pt.x = x;
    pt.y = y;
    pt.z = z;
    pt.width = width;
    pt.r = color.r;
    pt.g = color.g;
    pt.b = color.b;
    pt.age = 0;
    pt.maxAge = Math.max(0.08, maxAge);
    pt.breakAfter = false;

    if (sideHint && sideHint.lengthSq() > 0.0001) {
      pt.sx = sideHint.x;
      pt.sy = sideHint.y;
      pt.sz = sideHint.z;
    } else if (this.count > 0 && !this.points[this.count - 1].breakAfter) {
      const prev = this.points[this.count - 1];
      _tmpV1.set(x - prev.x, y - prev.y, z - prev.z);
      const len = _tmpV1.length();
      if (len > 0.0001) {
        _tmpV1.multiplyScalar(1 / len);
        _tmpV2.crossVectors(_tmpV1, _upAxis);
        if (_tmpV2.lengthSq() < 0.04) {
          _tmpV2.crossVectors(_tmpV1, _altAxis);
        }
        _tmpV2.normalize();
        pt.sx = _tmpV2.x;
        pt.sy = _tmpV2.y;
        pt.sz = _tmpV2.z;
      } else {
        pt.sx = 0; pt.sy = 1; pt.sz = 0;
      }
    } else {
      pt.sx = 0; pt.sy = 1; pt.sz = 0;
    }

    this.count++;
  }

  update(dt) {
    if (this.count === 0) {
      this.geometry.setDrawRange(0, 0);
      return;
    }

    // Age points and prune dead head points
    let writeIdx = 0;
    for (let i = 0; i < this.count; i++) {
      const p = this.points[i];
      p.age += dt;
      if (p.age < p.maxAge) {
        if (writeIdx !== i) {
          const tmp = this.points[writeIdx];
          this.points[writeIdx] = p;
          this.points[i] = tmp;
        }
        writeIdx++;
      } else if (writeIdx > 0) {
        // Preserve break if a middle point died
        this.points[writeIdx - 1].breakAfter = true;
      }
    }
    this.count = writeIdx;

    if (this.count < 2) {
      this.geometry.setDrawRange(0, 0);
      return;
    }

    const posAttr = this.geometry.attributes.position;
    const colAttr = this.geometry.attributes.color;
    const posArr = posAttr.array;
    const colArr = colAttr.array;

    for (let i = 0; i < this.count; i++) {
      const p = this.points[i];
      const life = Math.max(0, 1 - p.age / p.maxAge);
      // Taper cleanly at tail AND near tip, plus zero-out at strip breaks
      const endTaper = (i === 0 || i === this.count - 1) ? 0.12 : 1.0;
      const isBroken = p.breakAfter || (i > 0 && this.points[i - 1].breakAfter);
      const alpha = isBroken ? 0.0 : (life * life * 0.95);
      const halfW = isBroken ? 0.0 : (p.width * 0.5 * (0.25 + 0.75 * life) * endTaper);

      const ox = p.sx * halfW;
      const oy = p.sy * halfW;
      const oz = p.sz * halfW;

      const v0 = i * 6;
      posArr[v0 + 0] = p.x - ox;
      posArr[v0 + 1] = p.y - oy;
      posArr[v0 + 2] = p.z - oz;
      posArr[v0 + 3] = p.x + ox;
      posArr[v0 + 4] = p.y + oy;
      posArr[v0 + 5] = p.z + oz;

      const cr = p.r * alpha;
      const cg = p.g * alpha;
      const cb = p.b * alpha;
      colArr[v0 + 0] = cr;
      colArr[v0 + 1] = cg;
      colArr[v0 + 2] = cb;
      colArr[v0 + 3] = cr;
      colArr[v0 + 4] = cg;
      colArr[v0 + 5] = cb;
    }

    // Collapse any segment crossing a breakAfter so no invisible bridge stretches
    const idxAttr = this.geometry.index;
    const idxArr = idxAttr.array;
    let drawTris = 0;
    for (let i = 0; i < this.count - 1; i++) {
      if (this.points[i].breakAfter) continue;
      const v = i * 2;
      idxArr[drawTris + 0] = v;
      idxArr[drawTris + 1] = v + 1;
      idxArr[drawTris + 2] = v + 2;
      idxArr[drawTris + 3] = v + 1;
      idxArr[drawTris + 4] = v + 3;
      idxArr[drawTris + 5] = v + 2;
      drawTris += 6;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    idxAttr.needsUpdate = true;
    this.geometry.setDrawRange(0, drawTris);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/* --------------------------------------------------------------------------
 * Cork DNA Double-Helix Cross-Rung Glowing Quad System
 * -------------------------------------------------------------------------- */
class HelixRungPool {
  constructor(parent, maxRungs, ribbonTex) {
    this.maxRungs = maxRungs;
    this.rungs = [];
    for (let i = 0; i < maxRungs; i++) {
      this.rungs.push({
        ax: 0, ay: 0, az: 0,
        bx: 0, by: 0, bz: 0,
        nx: 0, ny: 1, nz: 0,
        age: 99, maxAge: 0.52,
        r: 1, g: 0.85, b: 0.35
      });
    }
    this.cursor = 0;

    const vertCount = maxRungs * 4;
    const positions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = new Uint16Array(maxRungs * 6);

    for (let i = 0; i < maxRungs; i++) {
      const u = i * 8;
      uvs[u + 0] = 0; uvs[u + 1] = 0;
      uvs[u + 2] = 0; uvs[u + 3] = 1;
      uvs[u + 4] = 1; uvs[u + 5] = 0;
      uvs[u + 6] = 1; uvs[u + 7] = 1;

      const v = i * 4;
      const idx = i * 6;
      indices[idx + 0] = v;
      indices[idx + 1] = v + 1;
      indices[idx + 2] = v + 2;
      indices[idx + 3] = v + 1;
      indices[idx + 4] = v + 3;
      indices[idx + 5] = v + 2;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    this.geometry.setDrawRange(0, 0);

    this.material = new THREE.MeshBasicMaterial({
      map: ribbonTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 13;
    parent.add(this.mesh);
  }

  clear() {
    for (let i = 0; i < this.maxRungs; i++) this.rungs[i].age = 99;
    this.geometry.setDrawRange(0, 0);
  }

  spawn(a, b, fwd, colorA, colorB, maxAge = 0.56) {
    const r = this.rungs[this.cursor];
    this.cursor = (this.cursor + 1) % this.maxRungs;
    r.ax = a.x; r.ay = a.y; r.az = a.z;
    r.bx = b.x; r.by = b.y; r.bz = b.z;
    r.nx = fwd.x; r.ny = fwd.y; r.nz = fwd.z;
    r.age = 0;
    r.maxAge = maxAge;
    r.r = (colorA.r + colorB.r) * 0.55;
    r.g = (colorA.g + colorB.g) * 0.55;
    r.b = (colorA.b + colorB.b) * 0.55;
  }

  update(dt) {
    const posArr = this.geometry.attributes.position.array;
    const colArr = this.geometry.attributes.color.array;
    let activeCount = 0;

    for (let i = 0; i < this.maxRungs; i++) {
      const r = this.rungs[i];
      if (r.age >= r.maxAge) continue;
      r.age += dt;
      if (r.age >= r.maxAge) continue;

      const life = 1 - r.age / r.maxAge;
      const halfW = 0.045 * (0.4 + 0.6 * life);
      const ox = r.nx * halfW;
      const oy = r.ny * halfW;
      const oz = r.nz * halfW;

      const base = activeCount * 12;
      posArr[base + 0] = r.ax - ox; posArr[base + 1] = r.ay - oy; posArr[base + 2] = r.az - oz;
      posArr[base + 3] = r.ax + ox; posArr[base + 4] = r.ay + oy; posArr[base + 5] = r.az + oz;
      posArr[base + 6] = r.bx - ox; posArr[base + 7] = r.by - oy; posArr[base + 8] = r.bz - oz;
      posArr[base + 9] = r.bx + ox; posArr[base + 10] = r.by + oy; posArr[base + 11] = r.bz + oz;

      const glow = life * life * 1.15;
      // Gradient across rung: cyan-gold blend
      const rA = 0.35 * glow, gA = 0.96 * glow, bA = 1.0 * glow;
      const rB = 1.0 * glow, gB = 0.86 * glow, bB = 0.38 * glow;

      colArr[base + 0] = rA; colArr[base + 1] = gA; colArr[base + 2] = bA;
      colArr[base + 3] = rA; colArr[base + 4] = gA; colArr[base + 5] = bA;
      colArr[base + 6] = rB; colArr[base + 7] = gB; colArr[base + 8] = bB;
      colArr[base + 9] = rB; colArr[base + 10] = gB; colArr[base + 11] = bB;

      activeCount++;
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.geometry.setDrawRange(0, activeCount * 6);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/* --------------------------------------------------------------------------
 * VFX3D Main Class
 * -------------------------------------------------------------------------- */
export class VFX3D {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'VFX3D';
    scene.add(this.root);

    this.time = 0;
    this._lastMoveId = null;
    this._corkRungAccum = 0;
    this._fallWindAccum = 0;
    this._lastFallWindEmitTime = -999;
    this._desyncBurstFired = false;
    this._lastDesyncEmitTime = -999;

    // Procedural offline textures
    this._ribbonTex = makeRibbonTexture();
    this._glowTex = makeSoftGlowTexture();
    this._dustTex = makeDustTexture();

    // 1. Multi-track 3D Motion Ribbons (4 tracks: primary, secondary, tertiary, core)
    this._ribbons = [
      new RibbonTrack(this.root, 56, this._ribbonTex),
      new RibbonTrack(this.root, 56, this._ribbonTex),
      new RibbonTrack(this.root, 44, this._ribbonTex),
      new RibbonTrack(this.root, 44, this._ribbonTex)
    ];
    this._helixRungs = new HelixRungPool(this.root, 48, this._ribbonTex);

    // 2. Pooled 3D Expanding Shockwave & Hexagonal Animus Rings
    this._ringGeoCircle = new THREE.RingGeometry(0.76, 1.0, 32);
    this._ringGeoHex = new THREE.RingGeometry(0.84, 1.0, 6);
    this._pillarGeo = new THREE.CylinderGeometry(0.45, 1.1, 22, 12, 1, true);
    this._rings = [];
    this._initRings(32);

    // 3. Instanced Animus Geometric Diamond Sparks (ultra-fast single draw call!)
    this._sparkMax = 260;
    this._sparkData = [];
    this._initSparks();

    // 4. Instanced 3D Leaves & Crimson Petals (tumbling curved quads)
    this._leafMax = 220;
    this._leafData = [];
    this._initLeaves();

    // 5. Soft Sunlit Dust Puffs (Points with custom soft dust texture)
    this._dustMax = 160;
    this._dustData = [];
    this._initDust();

    // 6. Animated Flapping 3D White Assassin Doves
    this._dovePool = [];
    this._initDoves(22);

    // 7. Ambient Golden Sun-Motes / Jungle Pollen wrapping around player
    this._moteCount = 150;
    this._moteBase = [];
    this._initAmbientMotes();

    // 8. Ambient Iridescent Turquoise Morpho Butterflies wrapping around player
    this._butterflies = [];
    this._initButterflies(18);

    // 9. GPU-Pooled 3D Rushing Vertical Freefall Wind-Streaks
    this._windMax = 76;
    this._windData = [];
    this._initWindStreaks();

    // 10. GPU-Pooled 3D Animus Cyan-Crimson Triangular Desync Fracture Shards
    this._shardMax = 96;
    this._shardData = [];
    this._initDesyncShards();
  }

  /* ------------------------------------------------------------------------
   * Initialization Helpers
   * ------------------------------------------------------------------------ */
  _initRings(count) {
    for (let i = 0; i < count; i++) {
      const isHex = i % 2 === 0;
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(isHex ? this._ringGeoHex : this._ringGeoCircle, mat);
      mesh.visible = false;
      mesh.renderOrder = 11;
      this.root.add(mesh);
      this._rings.push({
        mesh,
        mat,
        isHex,
        active: false,
        age: 0,
        maxAge: 0.5,
        startScale: 0.4,
        endScale: 3.2,
        spinSpeed: 1.5,
        riseSpeed: 0,
        baseOpacity: 0.9
      });
    }

    // Dedicated vertical light pillar for Sync Wave
    this._syncPillarMat = new THREE.MeshBasicMaterial({
      color: 0xffe48a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this._syncPillar = new THREE.Mesh(this._pillarGeo, this._syncPillarMat);
    this._syncPillar.visible = false;
    this._syncPillar.renderOrder = 10;
    this.root.add(this._syncPillar);
    this._syncPillarAge = 99;
    this._syncPillarMax = 1.4;
  }

  _initSparks() {
    this._sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
    // Elongate into an iconic Assassin/Animus diamond shard
    this._sparkGeo.scale(0.65, 1.85, 0.65);
    this._sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this._sparkMesh = new THREE.InstancedMesh(this._sparkGeo, this._sparkMat, this._sparkMax);
    this._sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._sparkMesh.frustumCulled = false;
    this._sparkMesh.renderOrder = 14;
    this._sparkMesh.count = 0;

    // Initialize instanceColor attribute
    for (let i = 0; i < this._sparkMax; i++) {
      this._sparkMesh.setColorAt(i, _tmpC0.setHex(0xffffff));
      this._sparkData.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        scale: 1,
        gravity: 6,
        drag: 2.2,
        age: 0,
        maxAge: 0.6,
        r: 1, g: 1, b: 1
      });
    }
    if (this._sparkMesh.instanceColor) {
      this._sparkMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    this.root.add(this._sparkMesh);
    this._sparkCursor = 0;
  }

  _initLeaves() {
    // Sculpted diamond-curved 3D leaf/petal geometry
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      0.0,   0.0,  -0.16,
     -0.085, 0.025, 0.0,
      0.085, 0.025, 0.0,
      0.0,  -0.015, 0.16
    ]);
    const indices = new Uint16Array([0, 1, 2, 1, 3, 2]);
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    this._leafGeo = geo;

    this._leafMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide
    });
    this._leafMesh = new THREE.InstancedMesh(this._leafGeo, this._leafMat, this._leafMax);
    this._leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._leafMesh.frustumCulled = false;
    this._leafMesh.count = 0;

    for (let i = 0; i < this._leafMax; i++) {
      this._leafMesh.setColorAt(i, _tmpC0.setHex(0x4ba853));
      this._leafData.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        flutterPhase: Math.random() * Math.PI * 2,
        scale: 1,
        age: 0,
        maxAge: 2.0,
        r: 0.3, g: 0.7, b: 0.3
      });
    }
    if (this._leafMesh.instanceColor) {
      this._leafMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    this.root.add(this._leafMesh);
    this._leafCursor = 0;
  }

  _initDust() {
    const positions = new Float32Array(this._dustMax * 3);
    const colors = new Float32Array(this._dustMax * 3);
    this._dustGeo = new THREE.BufferGeometry();
    this._dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this._dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this._dustGeo.setDrawRange(0, 0);

    this._dustMat = new THREE.PointsMaterial({
      size: 0.72,
      map: this._dustTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      sizeAttenuation: true
    });
    this._dustPoints = new THREE.Points(this._dustGeo, this._dustMat);
    this._dustPoints.frustumCulled = false;
    this._dustPoints.renderOrder = 8;
    this.root.add(this._dustPoints);

    for (let i = 0; i < this._dustMax; i++) {
      this._dustData.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        age: 0,
        maxAge: 0.7,
        r: 0.88, g: 0.80, b: 0.65
      });
    }
    this._dustCursor = 0;
  }

  _initDoves(count) {
    // Vibrant Scarlet-and-Gold Tropical Macaws / Jungle Parrots bursting skyward on Summit Call!
    this._doveBodyGeo = new THREE.ConeGeometry(0.115, 0.44, 6);
    this._doveBodyGeo.rotateX(Math.PI * 0.5);
    this._doveTailGeo = new THREE.PlaneGeometry(0.18, 0.56);
    this._doveTailGeo.rotateX(-Math.PI * 0.46);

    // Swept sculpted 3D macaw wing geometry (anchored along inner edge x=0)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.12);
    wingShape.quadraticCurveTo(0.28, 0.20, 0.60, 0.05);
    wingShape.quadraticCurveTo(0.44, -0.15, 0.16, -0.14);
    wingShape.lineTo(0, -0.10);
    wingShape.closePath();
    this._doveWingGeoR = new THREE.ShapeGeometry(wingShape, 4);
    this._doveWingGeoR.rotateX(-Math.PI * 0.5);

    this._doveWingGeoL = this._doveWingGeoR.clone();
    this._doveWingGeoL.scale(-1, 1, 1);

    // Vibrant scarlet macaw body plumage (MeshLambertMaterial for 100% Pixel/mobile GPU compatibility!)
    this._doveMat = new THREE.MeshLambertMaterial({
      color: 0xe83328,
      emissive: 0x5c110a,
      emissiveIntensity: 0.42,
      side: THREE.DoubleSide
    });
    // Sun-gold primary wing & tail flash
    this._macawGoldMat = new THREE.MeshLambertMaterial({
      color: 0xf7c53b,
      emissive: 0x6e4a08,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide
    });
    // Turquoise-jade secondary feather accents
    this._macawJadeMat = new THREE.MeshLambertMaterial({
      color: 0x1fc4a8,
      emissive: 0x09473d,
      emissiveIntensity: 0.42,
      side: THREE.DoubleSide
    });
    this._doveBeakMat = new THREE.MeshBasicMaterial({ color: 0x261d17 });
    this._doveBeakGeo = new THREE.ConeGeometry(0.036, 0.11, 5);
    this._doveBeakGeo.rotateX(-Math.PI * 0.58);

    for (let i = 0; i < count; i++) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(this._doveBodyGeo, this._doveMat);
      group.add(body);

      const beak = new THREE.Mesh(this._doveBeakGeo, this._doveBeakMat);
      beak.position.set(0, 0.0, -0.24);
      group.add(beak);

      // Long streaming scarlet-and-gold macaw tail plume
      const tail = new THREE.Mesh(this._doveTailGeo, i % 2 === 0 ? this._macawGoldMat : this._doveMat);
      tail.position.set(0, 0.01, 0.38);
      group.add(tail);

      const wingMat = i % 3 === 0 ? this._macawJadeMat : this._macawGoldMat;

      const wingL = new THREE.Group();
      wingL.position.set(-0.04, 0.02, -0.02);
      wingL.add(new THREE.Mesh(this._doveWingGeoL, wingMat));
      group.add(wingL);

      const wingR = new THREE.Group();
      wingR.position.set(0.04, 0.02, -0.02);
      wingR.add(new THREE.Mesh(this._doveWingGeoR, wingMat));
      group.add(wingR);

      group.visible = false;
      this.root.add(group);
      this._dovePool.push({
        group,
        wingL,
        wingR,
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        turnRate: 0,
        flapFreq: 16,
        flapPhase: 0,
        age: 0,
        maxAge: 5.0
      });
    }
    this._doveCursor = 0;
  }

  _initAmbientMotes() {
    const positions = new Float32Array(this._moteCount * 3);
    const colors = new Float32Array(this._moteCount * 3);
    for (let i = 0; i < this._moteCount; i++) {
      const bx = (Math.random() - 0.5) * 38;
      const by = (Math.random() - 0.2) * 16;
      const bz = (Math.random() - 0.5) * 38;
      this._moteBase.push({
        ox: bx, oy: by, oz: bz,
        speed: 0.35 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        amp: 0.4 + Math.random() * 0.9,
        warmth: Math.random()
      });
      positions[i * 3 + 0] = bx;
      positions[i * 3 + 1] = by;
      positions[i * 3 + 2] = bz;
      colors[i * 3 + 0] = 1.0;
      colors[i * 3 + 1] = 0.88;
      colors[i * 3 + 2] = 0.48;
    }

    this._moteGeo = new THREE.BufferGeometry();
    this._moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this._moteGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this._moteMat = new THREE.PointsMaterial({
      size: 0.34,
      map: this._glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    this._motePoints = new THREE.Points(this._moteGeo, this._moteMat);
    this._motePoints.frustumCulled = false;
    this._motePoints.renderOrder = 9;
    this.root.add(this._motePoints);
  }

  _initButterflies(count) {
    // Iridescent turquoise morpho butterfly wing with dark outer rim
    const wingTex = createCanvasTexture(64, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Forewing + hindwing silhouette
      ctx.fillStyle = '#0e1824';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.34, w * 0.44, h * 0.30, -0.25, 0, Math.PI * 2);
      ctx.ellipse(w * 0.44, h * 0.68, w * 0.34, h * 0.25, 0.3, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(w * 0.25, h * 0.45, 2, w * 0.48, h * 0.48, w * 0.42);
      g.addColorStop(0.0, '#72ffff');
      g.addColorStop(0.48, '#17c7e8');
      g.addColorStop(0.78, '#0c68c9');
      g.addColorStop(1.0, '#0d1828');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w * 0.46, h * 0.36, w * 0.35, h * 0.23, -0.22, 0, Math.PI * 2);
      ctx.ellipse(w * 0.40, h * 0.66, w * 0.26, h * 0.19, 0.26, 0, Math.PI * 2);
      ctx.fill();
    });
    this._bfWingTex = wingTex;

    this._bfWingGeoR = new THREE.PlaneGeometry(0.24, 0.26);
    this._bfWingGeoR.translate(0.12, 0, 0);
    this._bfWingGeoL = new THREE.PlaneGeometry(0.24, 0.26);
    this._bfWingGeoL.scale(-1, 1, 1);
    this._bfWingGeoL.translate(-0.12, 0, 0);

    this._bfMat = new THREE.MeshBasicMaterial({
      map: wingTex,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide
    });

    for (let i = 0; i < count; i++) {
      const group = new THREE.Group();
      const wingL = new THREE.Mesh(this._bfWingGeoL, this._bfMat);
      const wingR = new THREE.Mesh(this._bfWingGeoR, this._bfMat);
      wingL.rotation.x = -Math.PI * 0.45;
      wingR.rotation.x = -Math.PI * 0.45;
      group.add(wingL);
      group.add(wingR);
      const sc = 0.78 + Math.random() * 0.55;
      group.scale.setScalar(sc);
      this.root.add(group);

      this._butterflies.push({
        group,
        wingL,
        wingR,
        ox: (Math.random() - 0.5) * 28,
        oy: 1.2 + Math.random() * 6.5,
        oz: (Math.random() - 0.5) * 28,
        radiusX: 1.4 + Math.random() * 2.2,
        radiusZ: 1.4 + Math.random() * 2.6,
        freq: 0.45 + Math.random() * 0.55,
        flapFreq: 12 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _initWindStreaks() {
    // Slender tapered 3D vertical wind-streak blade readable from Chase & Side cameras
    this._windGeo = new THREE.CylinderGeometry(0.010, 0.028, 1.0, 5);
    this._windMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this._windMesh = new THREE.InstancedMesh(this._windGeo, this._windMat, this._windMax);
    this._windMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._windMesh.frustumCulled = false;
    this._windMesh.renderOrder = 13;
    this._windMesh.count = 0;

    for (let i = 0; i < this._windMax; i++) {
      this._windMesh.setColorAt(i, _tmpC0.setHex(0xeef8ff));
      this._windData.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 18, vz: 0,
        len: 1.1,
        thick: 1.0,
        age: 0,
        maxAge: 0.24,
        r: 0.92, g: 0.97, b: 1.0
      });
    }
    if (this._windMesh.instanceColor) {
      this._windMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    this.root.add(this._windMesh);
    this._windCursor = 0;
  }

  _initDesyncShards() {
    // Sharp iconic Assassin's Creed Animus triangular fracture shard
    this._shardGeo = new THREE.CircleGeometry(0.19, 3);
    this._shardMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this._shardMesh = new THREE.InstancedMesh(this._shardGeo, this._shardMat, this._shardMax);
    this._shardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._shardMesh.frustumCulled = false;
    this._shardMesh.renderOrder = 15;
    this._shardMesh.count = 0;

    for (let i = 0; i < this._shardMax; i++) {
      this._shardMesh.setColorAt(i, _tmpC0.setHex(0x38f6ff));
      this._shardData.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        scale: 1,
        age: 0,
        maxAge: 0.65,
        r: 0.22, g: 0.96, b: 1.0
      });
    }
    if (this._shardMesh.instanceColor) {
      this._shardMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    this.root.add(this._shardMesh);
    this._shardCursor = 0;
  }

  /* ------------------------------------------------------------------------
   * Public API
   * ------------------------------------------------------------------------ */
  reset() {
    for (let i = 0; i < this._ribbons.length; i++) this._ribbons[i].clear();
    this._helixRungs.clear();
    this._lastMoveId = null;
    this._corkRungAccum = 0;
    this._fallWindAccum = 0;
    this._lastFallWindEmitTime = -999;
    this._desyncBurstFired = false;
    this._lastDesyncEmitTime = -999;

    for (let i = 0; i < this._rings.length; i++) {
      this._rings[i].active = false;
      this._rings[i].mesh.visible = false;
    }
    this._syncPillar.visible = false;
    this._syncPillarAge = 99;

    for (let i = 0; i < this._sparkMax; i++) this._sparkData[i].active = false;
    this._sparkMesh.count = 0;

    for (let i = 0; i < this._leafMax; i++) this._leafData[i].active = false;
    this._leafMesh.count = 0;

    for (let i = 0; i < this._dustMax; i++) this._dustData[i].active = false;
    this._dustGeo.setDrawRange(0, 0);

    for (let i = 0; i < this._dovePool.length; i++) {
      this._dovePool[i].active = false;
      this._dovePool[i].group.visible = false;
    }

    for (let i = 0; i < this._windMax; i++) this._windData[i].active = false;
    this._windMesh.count = 0;

    for (let i = 0; i < this._shardMax; i++) this._shardData[i].active = false;
    this._shardMesh.count = 0;
  }

  /**
   * Emit signature 3D motion-trail ribbons attached to the Baboon Assassin's
   * live world-space anchor points (`chest`, `handL`, `handR`, `footL`, `footR`, `sashTip`).
   */
  emitTrail(anchors, player, moveId) {
    if (!player) return;

    if (!moveId) {
      if (this._lastMoveId !== null) {
        for (let i = 0; i < this._ribbons.length; i++) this._ribbons[i].markBreak();
        this._lastMoveId = null;
      }
      return;
    }

    if (this._lastMoveId !== moveId) {
      for (let i = 0; i < this._ribbons.length; i++) this._ribbons[i].markBreak();
      this._lastMoveId = moveId;
      this._corkRungAccum = 0;
    }

    const mv = (MOVES && MOVES[moveId]) || null;
    const c1 = _tmpC0.set(mv && mv.trailColor ? mv.trailColor : '#fff6df');
    const c2 = _tmpC1.set(mv && mv.trailColor2 ? mv.trailColor2 : '#ffd566');

    const px = safeNum(player.x, 0);
    const py = safeNum(player.y, 0);
    const pz = safeNum(player.z, 0);

    const chest = anchors && anchors.chest ? safeVec(anchors.chest, _tmpV0) : _tmpV0.set(px, py + 1.05, pz);
    const handL = anchors && anchors.handL ? anchors.handL : { x: px - 0.35, y: py + 1.15, z: pz };
    const handR = anchors && anchors.handR ? anchors.handR : { x: px + 0.35, y: py + 1.15, z: pz };
    const footL = anchors && anchors.footL ? anchors.footL : { x: px - 0.22, y: py + 0.2, z: pz };
    const footR = anchors && anchors.footR ? anchors.footR : { x: px + 0.22, y: py + 0.2, z: pz };
    const sashTip = anchors && anchors.sashTip ? anchors.sashTip : { x: px, y: py + 0.85, z: pz + 0.5 };

    const t = this.time;
    const vx = safeNum(player.vx, 0);
    const vy = safeNum(player.vy, 0);
    const vz = safeNum(player.vz, 0);
    const yaw = safeNum(player.yaw, 0);
    const prog = safeNum(player.moveProgress, 0);

    // Build orthonormal flight basis (fwd, right, up)
    const fwd = _tmpV1.set(vx, vy, vz);
    if (fwd.lengthSq() < 0.25) {
      fwd.set(-Math.sin(yaw), 0.1, -Math.cos(yaw));
    }
    fwd.normalize();
    const right = _tmpV2.crossVectors(fwd, _upAxis);
    if (right.lengthSq() < 0.04) right.crossVectors(fwd, _altAxis);
    right.normalize();
    const up = _tmpV3.crossVectors(right, fwd).normalize();

    if (moveId === 'cork') {
      // CORK: MONUMENTAL 3D TWIN CYAN + GOLD DNA DOUBLE-HELIX + CROSS-RUNGS!
      const theta = prog * Math.PI * 5.8 + t * 8.5;
      const radius = 0.84 + Math.sin(prog * Math.PI) * 0.16;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const ax = chest.x + (right.x * cosT + up.x * sinT) * radius;
      const ay = chest.y + (right.y * cosT + up.y * sinT) * radius;
      const az = chest.z + (right.z * cosT + up.z * sinT) * radius;

      const bx = chest.x - (right.x * cosT + up.x * sinT) * radius;
      const by = chest.y - (right.y * cosT + up.y * sinT) * radius;
      const bz = chest.z - (right.z * cosT + up.z * sinT) * radius;

      const radSide = _tmpV4.set(
        right.x * cosT + up.x * sinT,
        right.y * cosT + up.y * sinT,
        right.z * cosT + up.z * sinT
      ).normalize();

      const jadeCol = _tmpC0.set('#2ee6a6');
      const goldCol = _tmpC1.set('#ffd86b');

      this._ribbons[0].addPoint(ax, ay, az, 0.34, jadeCol, 0.70, radSide, t);
      this._ribbons[1].addPoint(bx, by, bz, 0.34, goldCol, 0.70, radSide, t);
      this._ribbons[2].addPoint(chest.x, chest.y, chest.z, 0.16, _tmpC0.set('#d4ffef'), 0.48, up, t);

      // Glowing solar-jade double-helix cross-rungs along the entire corkscrew flight!
      this._corkRungAccum++;
      this._helixRungs.spawn(
        { x: ax, y: ay, z: az },
        { x: bx, y: by, z: bz },
        fwd,
        jadeCol.set('#2ee6a6'),
        goldCol.set('#ffd86b'),
        0.64
      );

      if (Math.random() < 0.65) {
        const useA = Math.random() < 0.5;
        this._spawnSpark(
          useA ? ax : bx, useA ? ay : by, useA ? az : bz,
          (Math.random() - 0.5) * 2.4, (Math.random() - 0.3) * 2.2, (Math.random() - 0.5) * 2.4,
          useA ? 0x2ee6a6 : 0xffd86b,
          0.52, 0.9 + Math.random() * 0.55, 1.4
        );
      }
      return;
    }

    if (moveId === 'sideflip') {
      // SIDE FLIP vs FRONT FLIP: UNMISTAKABLE TWIN LATERAL BARREL-SWIRL RIBBONS (wide cyan-ice lateral vortex)
      const spin = prog * Math.PI * 4.2 + t * 7.0;
      const latR = 0.62;
      const ox = right.x * Math.cos(spin) * latR + up.x * Math.sin(spin) * 0.28;
      const oy = right.y * Math.cos(spin) * latR + up.y * Math.sin(spin) * 0.28;
      const oz = right.z * Math.cos(spin) * latR + up.z * Math.sin(spin) * 0.28;
      const ice = _tmpC0.set('#e6fbff');
      const cyan = _tmpC1.set('#38d9f8');
      this._ribbons[0].addPoint(chest.x + ox, chest.y + oy, chest.z + oz, 0.24, ice, 0.48, up, t);
      this._ribbons[1].addPoint(chest.x - ox, chest.y - oy, chest.z - oz, 0.24, cyan, 0.48, up, t);
      return;
    }

    if (moveId === 'frontflip') {
      // FRONT FLIP vs SIDE FLIP: TIGHT FORWARD CANNONBALL WHEEL ARC (single crimson-ivory pitch ribbon)
      const ivory = _tmpC0.set('#fbf3e4');
      const crimson = _tmpC1.set('#e03438');
      this._ribbons[0].addPoint(chest.x, chest.y, chest.z, 0.26, crimson, 0.42, right, t);
      this._ribbons[1].addPoint(safeNum(footL.x), safeNum(footL.y), safeNum(footL.z), 0.16, ivory, 0.36, right, t);
      return;
    }

    if (moveId === 'kong') {
      // KONG vs THIEF: EXPLOSIVE HEAD-FIRST EMERALD-GOLD TWO-HAND CATAPULT SURGE!
      const emerald = _tmpC0.set('#3cf29b');
      const gold = _tmpC1.set('#ffd25a');
      this._ribbons[0].addPoint(safeNum(handL.x), safeNum(handL.y), safeNum(handL.z), 0.30, emerald, 0.50, up, t);
      this._ribbons[1].addPoint(safeNum(handR.x), safeNum(handR.y), safeNum(handR.z), 0.30, emerald, 0.50, up, t);
      this._ribbons[2].addPoint(chest.x, chest.y + 0.1, chest.z, 0.26, gold, 0.42, right, t);
      if (Math.random() < 0.45) {
        this._spawnSpark(
          chest.x + (Math.random() - 0.5) * 0.6,
          chest.y,
          chest.z + (Math.random() - 0.5) * 0.6,
          -fwd.x * 2.5 + (Math.random() - 0.5) * 2.2,
          1.5 + Math.random() * 2.4,
          -fwd.z * 2.5 + (Math.random() - 0.5) * 2.2,
          Math.random() < 0.6 ? 0x3cf29b : 0xffd25a,
          0.38, 0.9, 5.0
        );
      }
      return;
    }

    if (moveId === 'thief') {
      // THIEF vs KONG: ULTRA-LOW FLAT RAZOR-WHITE FEET-FIRST GROUND-SKIMMING SPEED STREAKS!
      const white = _tmpC0.set('#ffffff');
      const silver = _tmpC1.set('#f0e4cc');
      const skimY = Math.min(safeNum(footL.y, py + 0.15), safeNum(footR.y, py + 0.15));
      this._ribbons[0].addPoint(safeNum(footL.x), skimY, safeNum(footL.z), 0.13, white, 0.34, right, t);
      this._ribbons[1].addPoint(safeNum(footR.x), skimY, safeNum(footR.z), 0.13, white, 0.34, right, t);
      this._ribbons[2].addPoint(px, py + 0.16, pz, 0.22, silver, 0.28, right, t);
      return;
    }

    if (moveId === 'reverse') {
      // REVERSE vs GAINER: STEEP UPWARD 360° VERTICAL-AXIS PIROUETTE S-CURVE FLAIR RIBBON!
      const pirouetteAng = prog * Math.PI * 3.6 + t * 9.0;
      const flairR = 0.72;
      const sx = px + Math.cos(pirouetteAng) * flairR;
      const sz = pz + Math.sin(pirouetteAng) * flairR;
      const sy = py + 0.55 + prog * 0.65;
      const crimson = _tmpC0.set('#f53838');
      const amber = _tmpC1.set('#ffbb42');
      this._ribbons[0].addPoint(sx, sy, sz, 0.28, crimson, 0.54, _upAxis, t);
      this._ribbons[1].addPoint(
        px - Math.cos(pirouetteAng) * (flairR * 0.65),
        sy + 0.35,
        pz - Math.sin(pirouetteAng) * (flairR * 0.65),
        0.22, amber, 0.48, _upAxis, t
      );
      return;
    }

    if (moveId === 'gainer') {
      // GAINER vs REVERSE: WIDE FORWARD-SOARING MOON-KICK CRESCENT ARC + BLAZING EMBER WAKE!
      const crimson = _tmpC0.set('#ff3b45');
      const gold = _tmpC1.set('#ffd95e');
      this._ribbons[0].addPoint(safeNum(footR.x), safeNum(footR.y), safeNum(footR.z), 0.40, crimson, 0.60, right, t);
      this._ribbons[1].addPoint(safeNum(footL.x), safeNum(footL.y), safeNum(footL.z), 0.26, gold, 0.54, right, t);
      this._ribbons[2].addPoint(safeNum(sashTip.x), safeNum(sashTip.y), safeNum(sashTip.z), 0.28, gold, 0.50, right, t);
      if (Math.random() < 0.5) {
        this._spawnSpark(
          safeNum(footR.x), safeNum(footR.y), safeNum(footR.z),
          (Math.random() - 0.5) * 2.6, 1.2 + Math.random() * 2.8, (Math.random() - 0.5) * 2.6,
          Math.random() < 0.5 ? 0xff4545 : 0xffd95e,
          0.46, 0.95, 3.8
        );
      }
      return;
    }

    if (moveId === 'leap_of_faith') {
      // Iconic white-gold wind streams off spread arms during Leap of Faith dive!
      const windA = _tmpC0.set('#fff9ea');
      const windB = _tmpC1.set('#ffd675');
      this._ribbons[0].addPoint(safeNum(handL.x), safeNum(handL.y), safeNum(handL.z), 0.16, windA, 0.55, null, t);
      this._ribbons[1].addPoint(safeNum(handR.x), safeNum(handR.y), safeNum(handR.z), 0.16, windA, 0.55, null, t);
      this._ribbons[2].addPoint(safeNum(sashTip.x), safeNum(sashTip.y), safeNum(sashTip.z), 0.22, windB, 0.48, null, t);
      return;
    }

    // Fallback acrobat ribbon
    this._ribbons[0].addPoint(safeNum(handL.x), safeNum(handL.y), safeNum(handL.z), 0.22, c1, 0.46, null, t);
    this._ribbons[1].addPoint(safeNum(handR.x), safeNum(handR.y), safeNum(handR.z), 0.22, c2, 0.46, null, t);
  }

  /**
   * 3D expanding shockwave ring + geometric Animus diamond sparks (+ extra golden burst on `perfect`!)
   */
  emitMoveBurst(pos, moveId, perfect = false) {
    const p = safeVec(pos, _tmpV0);
    const mv = (MOVES && MOVES[moveId]) || null;
    const hex1 = mv && mv.trailColor ? mv.trailColor : '#fff2d2';
    const hex2 = mv && mv.trailColor2 ? mv.trailColor2 : '#ffd55e';

    // Move-specific unmistakable shockwave ring geometry!
    if (moveId === 'cork') {
      // Twin counter-tilted cyan + gold Animus DNA gyroscope rings
      this._spawnRing(p.x, p.y + 0.95, p.z, '#3ef0ff', 0.35, 4.2, 0.58, true, Math.PI * 0.24, 0.45, 5.0, 0.98);
      this._spawnRing(p.x, p.y + 0.95, p.z, '#ffd86b', 0.35, 3.8, 0.58, true, -Math.PI * 0.24, -0.45, -5.0, 0.98);
    } else if (moveId === 'sideflip') {
      // Twin opposing lateral sideways vortex wind rings!
      this._spawnRing(p.x - 0.35, p.y + 0.85, p.z, '#4ad8f5', 0.28, 2.7, 0.44, false, 0, Math.PI * 0.5, 4.2, 0.92);
      this._spawnRing(p.x + 0.35, p.y + 0.85, p.z, '#e6fbff', 0.28, 2.7, 0.44, false, 0, Math.PI * 0.5, -4.2, 0.92);
    } else if (moveId === 'kong') {
      // Explosive emerald-gold catapult hexagonal launch ring
      this._spawnRing(p.x, p.y + 0.75, p.z, '#3cf29b', 0.42, perfect ? 4.4 : 3.2, 0.48, true, -Math.PI * 0.46, 0, 2.8, 0.96);
    } else if (moveId === 'thief') {
      // Razor-low flat ground-skimming white speed slice ring
      this._spawnRing(p.x, p.y + 0.22, p.z, '#ffffff', 0.35, perfect ? 3.6 : 2.5, 0.34, false, -Math.PI * 0.5, 0, 1.6, 0.92);
    } else if (moveId === 'reverse') {
      // Vertical-axis spinning crimson-amber cyclone pirouette ring
      this._spawnRing(p.x, p.y + 0.55, p.z, '#f53838', 0.32, 3.3, 0.52, true, -Math.PI * 0.5, 0, 6.5, 0.96);
      this._spawnRing(p.x, p.y + 1.25, p.z, '#ffbb42', 0.25, 2.6, 0.48, false, -Math.PI * 0.5, 0, -5.5, 0.88);
    } else if (moveId === 'gainer') {
      // Sweeping solar moon-kick crimson-gold crescent burst
      this._spawnRing(p.x, p.y + 1.0, p.z, '#ffd95e', 0.4, 3.8, 0.52, false, -Math.PI * 0.25, 0, 3.0, 0.95);
    } else {
      // Crisp forward somersault shockwave ring (frontflip)
      this._spawnRing(p.x, p.y + 0.65, p.z, hex1, 0.35, perfect ? 3.8 : 2.6, 0.42, false, -Math.PI * 0.42, 0, 2.4, 0.92);
    }

    // Geometric Animus diamond sparks
    const sparkCount = perfect ? 24 : 14;
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.3;
      const spd = (perfect ? 5.2 : 3.6) + Math.random() * 4.2;
      const vy = (moveId === 'thief' ? 0.6 : 1.6) + Math.random() * (moveId === 'thief' ? 1.8 : 4.8);
      this._spawnSpark(
        p.x + (Math.random() - 0.5) * 0.35,
        p.y + (moveId === 'thief' ? 0.25 : 0.5) + Math.random() * 0.6,
        p.z + (Math.random() - 0.5) * 0.35,
        Math.cos(ang) * spd,
        vy,
        Math.sin(ang) * spd,
        i % 2 === 0 ? hex1 : hex2,
        0.42 + Math.random() * 0.28,
        0.85 + Math.random() * 0.65,
        7.5
      );
    }

    // Extra molten-gold Perfect Vault Animus celebration burst!
    if (perfect) {
      this._spawnRing(p.x, p.y + 0.85, p.z, '#ffda57', 0.45, 4.8, 0.56, true, -Math.PI * 0.5, 0, 3.2, 1.0);
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 4.5 + Math.random() * 6.5;
        this._spawnSpark(
          p.x, p.y + 0.9, p.z,
          Math.cos(ang) * spd,
          3.2 + Math.random() * 5.2,
          Math.sin(ang) * spd,
          0xffdf6b,
          0.55 + Math.random() * 0.35,
          1.15 + Math.random() * 0.7,
          5.5
        );
      }
    }
  }

  /**
   * Soft sunlit limestone dust puffs on footsteps, landings, wall-slides, rolls.
   */
  emitDust(pos, count = 8) {
    const p = safeVec(pos, _tmpV0);
    const n = Math.max(1, Math.min(36, Math.round(count)));
    for (let i = 0; i < n; i++) {
      const d = this._dustData[this._dustCursor];
      this._dustCursor = (this._dustCursor + 1) % this._dustMax;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.7 + Math.random() * 2.4;
      d.active = true;
      d.x = p.x + (Math.random() - 0.5) * 0.45;
      d.y = p.y + 0.08 + Math.random() * 0.18;
      d.z = p.z + (Math.random() - 0.5) * 0.45;
      d.vx = Math.cos(ang) * spd;
      d.vy = 0.6 + Math.random() * 1.5;
      d.vz = Math.sin(ang) * spd;
      d.age = 0;
      d.maxAge = 0.45 + Math.random() * 0.42;
      const warm = 0.82 + Math.random() * 0.16;
      d.r = warm;
      d.g = warm * 0.91;
      d.b = warm * 0.75;
    }
  }

  /**
   * Tumbling 3D canopy leaves — plus lush crimson petals & golden leaves on
   * Leap of Faith hay-bed landings (triggered via `opts` crimson flag OR large hay burst `count >= 20`)!
   */
  emitLeaves(pos, count = 12, opts = null) {
    const p = safeVec(pos, _tmpV0);
    const n = Math.max(1, Math.min(64, Math.round(count)));
    const isCrimsonHay = opts === true || (opts && opts.crimson) || n >= 20;

    for (let i = 0; i < n; i++) {
      const l = this._leafData[this._leafCursor];
      this._leafCursor = (this._leafCursor + 1) % this._leafMax;

      const ang = Math.random() * Math.PI * 2;
      const spd = (isCrimsonHay ? 2.6 : 1.4) + Math.random() * (isCrimsonHay ? 5.2 : 3.2);
      l.active = true;
      l.x = p.x + (Math.random() - 0.5) * (isCrimsonHay ? 1.4 : 0.7);
      l.y = p.y + 0.25 + Math.random() * 0.7;
      l.z = p.z + (Math.random() - 0.5) * (isCrimsonHay ? 1.4 : 0.7);
      l.vx = Math.cos(ang) * spd;
      l.vy = (isCrimsonHay ? 3.8 : 2.2) + Math.random() * (isCrimsonHay ? 5.0 : 3.0);
      l.vz = Math.sin(ang) * spd;
      l.rx = Math.random() * Math.PI * 2;
      l.ry = Math.random() * Math.PI * 2;
      l.rz = Math.random() * Math.PI * 2;
      l.vrx = (Math.random() - 0.5) * 9;
      l.vry = (Math.random() - 0.5) * 9;
      l.vrz = (Math.random() - 0.5) * 9;
      l.flutterPhase = Math.random() * Math.PI * 2;
      l.scale = (isCrimsonHay ? 1.15 : 0.85) + Math.random() * 0.75;
      l.age = 0;
      l.maxAge = 1.6 + Math.random() * 1.4;

      if (isCrimsonHay) {
        const roll = Math.random();
        if (roll < 0.42) {
          // Sunset-hibiscus blossoms (vibrant coral-red & tangerine)
          l.r = 0.96 + Math.random() * 0.04;
          l.g = 0.28 + Math.random() * 0.22;
          l.b = 0.18 + Math.random() * 0.12;
        } else if (roll < 0.76) {
          // Lush emerald moss & jade canopy fronds
          l.r = 0.16 + Math.random() * 0.12;
          l.g = 0.78 + Math.random() * 0.18;
          l.b = 0.46 + Math.random() * 0.18;
        } else {
          // Sunlit golden petals
          l.r = 0.98;
          l.g = 0.80 + Math.random() * 0.15;
          l.b = 0.24 + Math.random() * 0.12;
        }
      } else {
        const roll = Math.random();
        if (roll < 0.72) {
          // Rich emerald & lime jungle foliage
          l.r = 0.20 + Math.random() * 0.22;
          l.g = 0.58 + Math.random() * 0.28;
          l.b = 0.20 + Math.random() * 0.14;
        } else {
          // Sun-gold canopy leaf
          l.r = 0.92;
          l.g = 0.76;
          l.b = 0.24;
        }
      }
    }
  }

  /**
   * Dramatic flock of animated flapping 3D scarlet-and-gold tropical macaws scattering skyward!
   */
  emitDoves(pos, count = 9) {
    const p = safeVec(pos, _tmpV0);
    const n = Math.max(1, Math.min(this._dovePool.length, Math.round(count)));

    for (let i = 0; i < n; i++) {
      const d = this._dovePool[this._doveCursor];
      this._doveCursor = (this._doveCursor + 1) % this._dovePool.length;

      const ang = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const horizSpd = 5.2 + Math.random() * 4.2;
      d.active = true;
      d.x = p.x + Math.cos(ang) * (0.4 + Math.random() * 0.8);
      d.y = p.y + 0.6 + Math.random() * 0.9;
      d.z = p.z + Math.sin(ang) * (0.4 + Math.random() * 0.8);
      d.vx = Math.cos(ang) * horizSpd;
      d.vy = 4.6 + Math.random() * 3.6;
      d.vz = Math.sin(ang) * horizSpd - 1.5;
      d.turnRate = (Math.random() < 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.75);
      d.flapFreq = 14.5 + Math.random() * 4.5;
      d.flapPhase = Math.random() * Math.PI * 2;
      d.age = 0;
      d.maxAge = 4.6 + Math.random() * 1.4;
      d.group.position.set(d.x, d.y, d.z);
      d.group.scale.setScalar(1);
      d.group.visible = true;
    }

    // Drifting scarlet, sun-gold & turquoise macaw plumes left in the flock's wake!
    for (let i = 0; i < Math.min(18, n * 2); i++) {
      const l = this._leafData[this._leafCursor];
      this._leafCursor = (this._leafCursor + 1) % this._leafMax;
      l.active = true;
      l.x = p.x + (Math.random() - 0.5) * 1.8;
      l.y = p.y + 0.8 + Math.random() * 1.2;
      l.z = p.z + (Math.random() - 0.5) * 1.8;
      l.vx = (Math.random() - 0.5) * 2.2;
      l.vy = 1.4 + Math.random() * 2.0;
      l.vz = (Math.random() - 0.5) * 2.2;
      l.rx = Math.random() * Math.PI;
      l.ry = Math.random() * Math.PI;
      l.rz = Math.random() * Math.PI;
      l.vrx = (Math.random() - 0.5) * 4;
      l.vry = (Math.random() - 0.5) * 4;
      l.vrz = (Math.random() - 0.5) * 4;
      l.flutterPhase = Math.random() * Math.PI * 2;
      l.scale = 0.90 + Math.random() * 0.45;
      l.age = 0;
      l.maxAge = 2.4 + Math.random() * 1.2;
      const colRoll = i % 3;
      if (colRoll === 0) {
        l.r = 0.95; l.g = 0.22; l.b = 0.16; // Scarlet macaw feather
      } else if (colRoll === 1) {
        l.r = 0.98; l.g = 0.78; l.b = 0.22; // Sun-gold wing feather
      } else {
        l.r = 0.18; l.g = 0.86; l.b = 0.68; // Jade-turquoise feather
      }
    }
  }

  /**
   * Monumental expanding 3D Solar-Gold & Luminous-Jade horizon pulse on Sky Perch Summit Call!
   */
  emitSyncWave(pos) {
    const p = safeVec(pos, _tmpV0);
    // Triple staggered solar-jade horizon waves
    this._spawnRing(p.x, p.y + 0.4, p.z, '#ffdc64', 1.2, 46.0, 2.1, true, -Math.PI * 0.5, 0, 0.35, 0.95);
    this._spawnRing(p.x, p.y + 0.8, p.z, '#2ee6a6', 0.8, 38.0, 1.85, true, -Math.PI * 0.5, Math.PI / 6, -0.5, 0.88);
    this._spawnRing(p.x, p.y + 1.4, p.z, '#fff7d6', 0.6, 26.0, 1.35, false, -Math.PI * 0.5, 0, 0.9, 0.82);

    // Radiant golden sky-pillar
    this._syncPillar.position.set(p.x, p.y + 10.5, p.z);
    this._syncPillar.scale.set(1, 1, 1);
    this._syncPillar.visible = true;
    this._syncPillarAge = 0;
    this._syncPillarMax = 1.65;

    // 32 ascending sun-gold & luminous jade spirit sparks
    for (let i = 0; i < 32; i++) {
      const ang = (i / 32) * Math.PI * 2;
      const spd = 4.5 + Math.random() * 8.5;
      this._spawnSpark(
        p.x + Math.cos(ang) * 0.8,
        p.y + 0.6 + Math.random() * 1.6,
        p.z + Math.sin(ang) * 0.8,
        Math.cos(ang) * spd,
        2.5 + Math.random() * 6.5,
        Math.sin(ang) * spd,
        i % 3 === 0 ? 0x2ee6a6 : 0xffdf6b,
        0.95 + Math.random() * 0.65,
        1.15 + Math.random() * 0.75,
        2.0
      );
    }
  }

  /**
   * Radiant golden-jade burst on Sun Talisman pickup!
   */
  emitRelicPickup(pos) {
    const p = safeVec(pos, _tmpV0);
    this._spawnRing(p.x, p.y, p.z, '#ffe066', 0.25, 3.6, 0.55, true, -Math.PI * 0.5, 0, 3.4, 0.95);
    this._spawnRing(p.x, p.y, p.z, '#2ee6a6', 0.2, 2.8, 0.45, false, 0.35, 0, -4.0, 0.82);

    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const spd = 2.4 + Math.random() * 4.4;
      this._spawnSpark(
        p.x, p.y, p.z,
        Math.cos(ang) * spd,
        1.8 + Math.random() * 4.4,
        Math.sin(ang) * spd,
        i % 3 === 0 ? 0x2ee6a6 : (i % 4 === 0 ? 0xfff8d9 : 0xffd54f),
        0.55 + Math.random() * 0.4,
        0.95 + Math.random() * 0.65,
        4.2
      );
    }

    // 8 golden drifting sun-petal slivers
    for (let i = 0; i < 8; i++) {
      const l = this._leafData[this._leafCursor];
      this._leafCursor = (this._leafCursor + 1) % this._leafMax;
      const ang = (i / 8) * Math.PI * 2;
      l.active = true;
      l.x = p.x; l.y = p.y; l.z = p.z;
      l.vx = Math.cos(ang) * 2.4;
      l.vy = 2.6 + Math.random() * 2.2;
      l.vz = Math.sin(ang) * 2.4;
      l.rx = Math.random() * 6; l.ry = Math.random() * 6; l.rz = Math.random() * 6;
      l.vrx = (Math.random() - 0.5) * 7;
      l.vry = (Math.random() - 0.5) * 7;
      l.vrz = (Math.random() - 0.5) * 7;
      l.flutterPhase = Math.random() * 6.28;
      l.scale = 1.15;
      l.age = 0;
      l.maxAge = 1.5 + Math.random() * 0.6;
      l.r = 1.0; l.g = 0.88; l.b = 0.36;
    }
  }

  /**
   * Radiant expanding solar-gold & luminous-jade spirit ring burst when awakening a Solar Shrine!
   */
  emitUnlockWave(pos) {
    const p = safeVec(pos, _tmpV0);
    // Expanding solar-gold & luminous-jade shockwaves + rising emerald halo
    this._spawnRing(p.x, p.y + 0.35, p.z, '#ffda5e', 0.45, 11.5, 0.95, true, -Math.PI * 0.5, 0, 1.4, 0.96, 0.25);
    this._spawnRing(p.x, p.y + 0.85, p.z, '#2ee6a6', 0.35, 9.2, 0.85, false, -Math.PI * 0.5, 0.4, -2.2, 0.92, 0.6);
    this._spawnRing(p.x, p.y + 1.4, p.z, '#ff9c47', 0.4, 5.8, 0.78, true, -Math.PI * 0.5, 0, 2.8, 0.85, 2.4);

    // 28 ascending solar-gold, luminous-jade & sunset-amber spirit sparks
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 2.8 + Math.random() * 5.8;
      const col = i % 3 === 0 ? 0x2ee6a6 : (i % 3 === 1 ? 0xffdb5c : 0xff8b42);
      this._spawnSpark(
        p.x + Math.cos(ang) * 0.45,
        p.y + 0.6 + Math.random() * 1.4,
        p.z + Math.sin(ang) * 0.45,
        Math.cos(ang) * spd,
        2.8 + Math.random() * 5.6,
        Math.sin(ang) * spd,
        col,
        0.72 + Math.random() * 0.48,
        1.0 + Math.random() * 0.65,
        2.6
      );
    }
  }

  /**
   * Glowing jade-and-terracotta 3D sun-spirit shard burst on slip/rewind!
   */
  emitDesyncShards(pos) {
    const p = safeVec(pos, _tmpV0);
    this._lastDesyncEmitTime = this.time;

    // Counter-spinning sunset-coral + luminous-jade spirit rewind rings around torso
    this._spawnRing(p.x, p.y + 0.95, p.z, '#ff5247', 0.35, 3.8, 0.55, true, -Math.PI * 0.5, 0, 5.4, 0.96, 0.4);
    this._spawnRing(p.x, p.y + 1.05, p.z, '#2ee6a6', 0.28, 3.2, 0.48, true, Math.PI * 0.22, 0.5, -6.2, 0.92, 0.2);

    // 34 triangular jade/sunset-coral/sun-gold spirit shards scattering outward
    for (let i = 0; i < 34; i++) {
      const sh = this._shardData[this._shardCursor];
      this._shardCursor = (this._shardCursor + 1) % this._shardMax;

      const ang = (i / 34) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 2.2 + Math.random() * 5.6;
      sh.active = true;
      sh.x = p.x + (Math.random() - 0.5) * 0.55;
      sh.y = p.y + 0.25 + Math.random() * 1.35;
      sh.z = p.z + (Math.random() - 0.5) * 0.55;
      sh.vx = Math.cos(ang) * spd;
      sh.vy = 0.8 + (Math.random() - 0.35) * 4.4;
      sh.vz = Math.sin(ang) * spd;
      sh.rx = Math.random() * Math.PI * 2;
      sh.ry = Math.random() * Math.PI * 2;
      sh.rz = Math.random() * Math.PI * 2;
      sh.vrx = (Math.random() - 0.5) * 16;
      sh.vry = (Math.random() - 0.5) * 16;
      sh.vrz = (Math.random() - 0.5) * 16;
      sh.scale = 0.72 + Math.random() * 0.95;
      sh.age = 0;
      sh.maxAge = 0.45 + Math.random() * 0.35;

      const roll = i % 5;
      if (roll === 0 || roll === 1) {
        // Luminous Jade Spirit
        sh.r = 0.18; sh.g = 0.92; sh.b = 0.66;
      } else if (roll === 2 || roll === 3) {
        // Sunset Terracotta-Coral
        sh.r = 0.96; sh.g = 0.34; sh.b = 0.24;
      } else {
        // Sun-Gold Flash
        sh.r = 1.0; sh.g = 0.85; sh.b = 0.42;
      }
    }

    // Companion sun-jade sparks
    for (let i = 0; i < 16; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3.0 + Math.random() * 5.0;
      this._spawnSpark(
        p.x + (Math.random() - 0.5) * 0.4,
        p.y + 0.5 + Math.random() * 0.9,
        p.z + (Math.random() - 0.5) * 0.4,
        Math.cos(ang) * spd,
        1.2 + Math.random() * 3.5,
        Math.sin(ang) * spd,
        i % 2 === 0 ? 0x2ee6a6 : 0xff6247,
        0.48 + Math.random() * 0.26,
        0.85 + Math.random() * 0.55,
        2.5
      );
    }
  }

  /**
   * GPU-pooled 3D rushing vertical wind-streak particles during high-speed freefall plunge!
   */
  emitFallWind(pos, severity = 0.7) {
    const p = safeVec(pos, _tmpV0);
    const sev = Math.max(0, Math.min(1, safeNum(severity, 0.7)));
    if (sev < 0.08) return;
    this._lastFallWindEmitTime = this.time;

    const count = Math.max(1, Math.min(6, Math.round(1 + sev * 4)));
    for (let i = 0; i < count; i++) {
      const w = this._windData[this._windCursor];
      this._windCursor = (this._windCursor + 1) % this._windMax;

      const ang = Math.random() * Math.PI * 2;
      const rad = 0.48 + Math.random() * (1.25 + sev * 0.55);
      w.active = true;
      w.x = p.x + Math.cos(ang) * rad;
      w.y = p.y - 0.65 - Math.random() * 1.65;
      w.z = p.z + Math.sin(ang) * rad;
      w.vx = Math.cos(ang) * (0.4 + Math.random() * 0.8);
      w.vy = 14.0 + sev * 18.0 + Math.random() * 7.0;
      w.vz = Math.sin(ang) * (0.4 + Math.random() * 0.8);
      w.len = 0.85 + sev * 1.45 + Math.random() * 0.65;
      w.thick = 0.75 + sev * 0.55;
      w.age = 0;
      w.maxAge = 0.18 + Math.random() * 0.14;

      if (Math.random() < 0.35) {
        // Pale jungle-jade slipstream mist
        w.r = 0.56; w.g = 0.96; w.b = 0.82;
      } else {
        // Crisp sunlit ivory wind streak
        w.r = 1.0; w.g = 0.96; w.b = 0.88;
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Internal Pool Spawners
   * ------------------------------------------------------------------------ */
  _spawnRing(x, y, z, colorHex, startScale, endScale, maxAge, preferHex, rotX, rotY, spinSpeed, baseOpacity = 0.9, riseSpeed = 0) {
    let chosen = null;
    for (let i = 0; i < this._rings.length; i++) {
      const r = this._rings[i];
      if (!r.active && r.isHex === preferHex) {
        chosen = r;
        break;
      }
    }
    if (!chosen) {
      for (let i = 0; i < this._rings.length; i++) {
        if (!this._rings[i].active) {
          chosen = this._rings[i];
          break;
        }
      }
    }
    if (!chosen) chosen = this._rings[0];

    chosen.active = true;
    chosen.age = 0;
    chosen.maxAge = maxAge;
    chosen.startScale = startScale;
    chosen.endScale = endScale;
    chosen.spinSpeed = spinSpeed;
    chosen.riseSpeed = safeNum(riseSpeed, 0);
    chosen.baseOpacity = baseOpacity;
    chosen.mat.color.set(colorHex);
    chosen.mat.opacity = baseOpacity;
    chosen.mesh.position.set(x, y, z);
    chosen.mesh.rotation.set(rotX, rotY, Math.random() * Math.PI);
    chosen.mesh.scale.setScalar(startScale);
    chosen.mesh.visible = true;
  }

  _spawnSpark(x, y, z, vx, vy, vz, colorHex, maxAge, scale, gravity) {
    const s = this._sparkData[this._sparkCursor];
    this._sparkCursor = (this._sparkCursor + 1) % this._sparkMax;
    _tmpC0.set(colorHex);
    s.active = true;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.rx = Math.random() * 6.28;
    s.ry = Math.random() * 6.28;
    s.rz = Math.random() * 6.28;
    s.vrx = (Math.random() - 0.5) * 12;
    s.vry = (Math.random() - 0.5) * 12;
    s.vrz = (Math.random() - 0.5) * 12;
    s.scale = scale;
    s.gravity = gravity;
    s.drag = 2.0;
    s.age = 0;
    s.maxAge = maxAge;
    s.r = _tmpC0.r;
    s.g = _tmpC0.g;
    s.b = _tmpC0.b;
  }

  /* ------------------------------------------------------------------------
   * Per-Frame Update (60fps, zero allocation)
   * ------------------------------------------------------------------------ */
  update(dt, time, player, eagleVision = 0) {
    const safeDt = Math.min(0.05, Math.max(0, safeNum(dt, 1 / 60)));
    this.time = Number.isFinite(time) ? time : (this.time + safeDt);
    const ev = Math.max(0, Math.min(1, safeNum(eagleVision, 0)));

    const px = player ? safeNum(player.x, 0) : 0;
    const py = player ? safeNum(player.y, 0) : 0;
    const pz = player ? safeNum(player.z, 0) : 0;

    // Auto-reactive freefall rushing wind-streaks & Animus desync shatter
    if (player) {
      const pvy = safeNum(player.vy, 0);
      const derivedSev = Math.max(0, Math.min(1, (-pvy - 3) / 14));
      const fSev = Number.isFinite(player.fallSeverity)
        ? Math.max(0, Math.min(1, player.fallSeverity))
        : derivedSev;
      if ((player.state === 'fall' || player.state === 'leap_of_faith') && (fSev > 0.42 || pvy < -10.5)) {
        this._fallWindAccum += safeDt;
        const interval = 0.055 - fSev * 0.025;
        if (this._fallWindAccum >= interval && (this.time - this._lastFallWindEmitTime) > interval * 0.75) {
          this._fallWindAccum = 0;
          this.emitFallWind({ x: px, y: py, z: pz }, fSev);
        }
      } else {
        this._fallWindAccum = 0;
      }

      const dTimer = safeNum(player.desyncTimer, 0);
      if (dTimer > 0) {
        if (!this._desyncBurstFired && (this.time - this._lastDesyncEmitTime) > 0.25) {
          this._desyncBurstFired = true;
          this.emitDesyncShards({ x: px, y: py, z: pz });
        }
      } else {
        this._desyncBurstFired = false;
      }
    }

    // 1. Update 3D motion ribbons & Cork helix cross-rungs
    for (let i = 0; i < this._ribbons.length; i++) {
      this._ribbons[i].update(safeDt);
    }
    this._helixRungs.update(safeDt);

    // 2. Update expanding shockwave & Sync rings
    for (let i = 0; i < this._rings.length; i++) {
      const r = this._rings[i];
      if (!r.active) continue;
      r.age += safeDt;
      if (r.age >= r.maxAge) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const u = r.age / r.maxAge;
      const easeOut = 1 - Math.pow(1 - u, 3);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.mesh.scale.setScalar(sc);
      if (r.riseSpeed !== 0) {
        r.mesh.position.y += r.riseSpeed * safeDt;
      }
      r.mesh.rotation.z += r.spinSpeed * safeDt;
      r.mat.opacity = r.baseOpacity * (1 - u) * (1 - u);
    }

    if (this._syncPillar.visible) {
      this._syncPillarAge += safeDt;
      if (this._syncPillarAge >= this._syncPillarMax) {
        this._syncPillar.visible = false;
      } else {
        const u = this._syncPillarAge / this._syncPillarMax;
        const sc = 0.9 + u * 2.2;
        this._syncPillar.scale.set(sc, 1 + u * 0.4, sc);
        this._syncPillar.rotation.y += safeDt * 1.6;
        this._syncPillarMat.opacity = 0.46 * (1 - u) * (1 - u);
      }
    }

    // 3. Update Instanced Animus Diamond Sparks
    let sparkCount = 0;
    for (let i = 0; i < this._sparkMax; i++) {
      const s = this._sparkData[i];
      if (!s.active) continue;
      s.age += safeDt;
      if (s.age >= s.maxAge) {
        s.active = false;
        continue;
      }
      const damp = Math.exp(-s.drag * safeDt);
      s.vx *= damp;
      s.vz *= damp;
      s.vy -= s.gravity * safeDt;
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      s.z += s.vz * safeDt;
      s.rx += s.vrx * safeDt;
      s.ry += s.vry * safeDt;
      s.rz += s.vrz * safeDt;

      const life = 1 - s.age / s.maxAge;
      _dummyObj.position.set(s.x, s.y, s.z);
      _dummyObj.rotation.set(s.rx, s.ry, s.rz);
      _dummyObj.scale.setScalar(s.scale * (0.25 + 0.75 * life));
      _dummyObj.updateMatrix();
      this._sparkMesh.setMatrixAt(sparkCount, _dummyObj.matrix);
      _tmpC0.setRGB(s.r * life, s.g * life, s.b * life);
      this._sparkMesh.setColorAt(sparkCount, _tmpC0);
      sparkCount++;
    }
    this._sparkMesh.count = sparkCount;
    if (sparkCount > 0) {
      this._sparkMesh.instanceMatrix.needsUpdate = true;
      if (this._sparkMesh.instanceColor) this._sparkMesh.instanceColor.needsUpdate = true;
    }

    // 4. Update Instanced Tumbling 3D Leaves & Crimson Petals
    let leafCount = 0;
    for (let i = 0; i < this._leafMax; i++) {
      const l = this._leafData[i];
      if (!l.active) continue;
      l.age += safeDt;
      if (l.age >= l.maxAge) {
        l.active = false;
        continue;
      }
      const flutter = Math.sin(this.time * 5.2 + l.flutterPhase);
      l.vx = l.vx * Math.exp(-1.5 * safeDt) + flutter * 1.4 * safeDt;
      l.vz = l.vz * Math.exp(-1.5 * safeDt) + Math.cos(this.time * 4.1 + l.flutterPhase) * 1.1 * safeDt;
      l.vy = Math.max(-2.1, l.vy - 5.2 * safeDt);
      l.x += l.vx * safeDt;
      l.y += l.vy * safeDt;
      l.z += l.vz * safeDt;
      l.rx += l.vrx * safeDt;
      l.ry += l.vry * safeDt;
      l.rz += l.vrz * safeDt;

      const life = 1 - l.age / l.maxAge;
      const sc = l.scale * Math.min(1, life * 3.0);
      _dummyObj.position.set(l.x, l.y, l.z);
      _dummyObj.rotation.set(l.rx, l.ry, l.rz);
      _dummyObj.scale.setScalar(sc);
      _dummyObj.updateMatrix();
      this._leafMesh.setMatrixAt(leafCount, _dummyObj.matrix);
      _tmpC0.setRGB(l.r, l.g, l.b);
      this._leafMesh.setColorAt(leafCount, _tmpC0);
      leafCount++;
    }
    this._leafMesh.count = leafCount;
    if (leafCount > 0) {
      this._leafMesh.instanceMatrix.needsUpdate = true;
      if (this._leafMesh.instanceColor) this._leafMesh.instanceColor.needsUpdate = true;
    }

    // 5. Update Dust Puffs
    const dPos = this._dustGeo.attributes.position.array;
    const dCol = this._dustGeo.attributes.color.array;
    let dustCount = 0;
    for (let i = 0; i < this._dustMax; i++) {
      const d = this._dustData[i];
      if (!d.active) continue;
      d.age += safeDt;
      if (d.age >= d.maxAge) {
        d.active = false;
        continue;
      }
      const damp = Math.exp(-2.8 * safeDt);
      d.vx *= damp;
      d.vz *= damp;
      d.vy *= Math.exp(-1.4 * safeDt);
      d.x += d.vx * safeDt;
      d.y += d.vy * safeDt;
      d.z += d.vz * safeDt;

      const life = 1 - d.age / d.maxAge;
      dPos[dustCount * 3 + 0] = d.x;
      dPos[dustCount * 3 + 1] = d.y;
      dPos[dustCount * 3 + 2] = d.z;
      dCol[dustCount * 3 + 0] = d.r * life;
      dCol[dustCount * 3 + 1] = d.g * life;
      dCol[dustCount * 3 + 2] = d.b * life;
      dustCount++;
    }
    this._dustGeo.setDrawRange(0, dustCount);
    if (dustCount > 0) {
      this._dustGeo.attributes.position.needsUpdate = true;
      this._dustGeo.attributes.color.needsUpdate = true;
    }

    // 6. Update Flapping 3D White Assassin Doves
    for (let i = 0; i < this._dovePool.length; i++) {
      const d = this._dovePool[i];
      if (!d.active) continue;
      d.age += safeDt;
      if (d.age >= d.maxAge) {
        d.active = false;
        d.group.visible = false;
        continue;
      }
      // Graceful spiral climb
      const c = Math.cos(d.turnRate * safeDt);
      const s = Math.sin(d.turnRate * safeDt);
      const nvx = d.vx * c - d.vz * s;
      const nvz = d.vx * s + d.vz * c;
      d.vx = nvx;
      d.vz = nvz;
      d.vy = Math.min(7.5, d.vy + 0.65 * safeDt);

      d.x += d.vx * safeDt;
      d.y += d.vy * safeDt;
      d.z += d.vz * safeDt;

      d.group.position.set(d.x, d.y, d.z);
      // Orient dove along its velocity vector (-Z forward)
      const yaw = Math.atan2(-d.vx, -d.vz);
      const horiz = Math.hypot(d.vx, d.vz) + 0.001;
      const pitch = Math.atan2(d.vy, horiz) * 0.65;
      const bank = -d.turnRate * 0.42;
      d.group.rotation.set(pitch, yaw, bank, 'YXZ');

      // Vigorous wing flapping with brief glides
      const flap = Math.sin(this.time * d.flapFreq + d.flapPhase);
      const wingAngle = flap * 0.92 + 0.12;
      d.wingL.rotation.z = -wingAngle;
      d.wingR.rotation.z = wingAngle;

      // Smooth fade-scale at end of flight
      const lifeLeft = d.maxAge - d.age;
      if (lifeLeft < 0.8) {
        d.group.scale.setScalar(Math.max(0.01, lifeLeft / 0.8));
      }
    }

    // 7. Update Ambient Golden Sun-Motes (wrapping seamlessly around player)
    const mPos = this._moteGeo.attributes.position.array;
    const mCol = this._moteGeo.attributes.color.array;
    const spanXZ = 38;
    const spanY = 16;
    const halfXZ = spanXZ * 0.5;
    const halfY = spanY * 0.5;

    for (let i = 0; i < this._moteCount; i++) {
      const m = this._moteBase[i];
      const wx = m.ox + Math.sin(this.time * m.speed + m.phase) * m.amp;
      const wy = m.oy + Math.cos(this.time * m.speed * 0.7 + m.phase) * m.amp * 0.65 + this.time * 0.18;
      const wz = m.oz + Math.cos(this.time * m.speed * 0.85 + m.phase) * m.amp;

      // Wrap cleanly into volume centered around player
      const rx = px + ((((wx - px + halfXZ) % spanXZ) + spanXZ) % spanXZ) - halfXZ;
      const ry = (py + 3.0) + ((((wy - (py + 3.0) + halfY) % spanY) + spanY) % spanY) - halfY;
      const rz = pz + ((((wz - pz + halfXZ) % spanXZ) + spanXZ) % spanXZ) - halfXZ;

      mPos[i * 3 + 0] = rx;
      mPos[i * 3 + 1] = ry;
      mPos[i * 3 + 2] = rz;

      const twinkle = 0.58 + 0.42 * Math.sin(this.time * 2.6 + m.phase * 2.0);
      // Warm golden jungle pollen -> luminous emerald-jade firefly spirits in Canopy Sight
      const rDay = 1.0;
      const gDay = 0.84 + m.warmth * 0.14;
      const bDay = 0.40 + m.warmth * 0.18;
      const rEv = 0.18;
      const gEv = 0.92;
      const bEv = 0.66;

      mCol[i * 3 + 0] = (rDay + (rEv - rDay) * ev) * twinkle;
      mCol[i * 3 + 1] = (gDay + (gEv - gDay) * ev) * twinkle;
      mCol[i * 3 + 2] = (bDay + (bEv - bDay) * ev) * twinkle;
    }
    this._moteGeo.attributes.position.needsUpdate = true;
    this._moteGeo.attributes.color.needsUpdate = true;

    // 8. Update Iridescent 3D Turquoise Morpho Butterflies wrapping around player
    const bfSpan = 30;
    const bfHalf = bfSpan * 0.5;
    for (let i = 0; i < this._butterflies.length; i++) {
      const b = this._butterflies[i];
      const ang = this.time * b.freq + b.phase;
      // Graceful figure-8 flight path
      const fx = b.ox + Math.sin(ang) * b.radiusX;
      const fz = b.oz + Math.sin(ang * 2) * b.radiusZ * 0.55;
      const fy = b.oy + Math.sin(ang * 1.7 + 0.6) * 0.85;

      const vx = Math.cos(ang) * b.radiusX * b.freq;
      const vz = Math.cos(ang * 2) * b.radiusZ * 1.1 * b.freq;

      const rx = px + ((((fx - px + bfHalf) % bfSpan) + bfSpan) % bfSpan) - bfHalf;
      const rz = pz + ((((fz - pz + bfHalf) % bfSpan) + bfSpan) % bfSpan) - bfHalf;
      const ry = py + 0.6 + ((((fy - py) % 9) + 9) % 9);

      b.group.position.set(rx, ry, rz);
      b.group.rotation.y = Math.atan2(-vx, -vz);

      const flap = Math.sin(this.time * b.flapFreq + b.phase);
      b.wingL.rotation.z = -flap * 0.95;
      b.wingR.rotation.z = flap * 0.95;
    }

    // 9. Update GPU-Pooled 3D Rushing Vertical Freefall Wind-Streaks
    let windCount = 0;
    for (let i = 0; i < this._windMax; i++) {
      const w = this._windData[i];
      if (!w.active) continue;
      w.age += safeDt;
      if (w.age >= w.maxAge) {
        w.active = false;
        continue;
      }
      w.x += w.vx * safeDt;
      w.y += w.vy * safeDt;
      w.z += w.vz * safeDt;

      const u = w.age / w.maxAge;
      const fade = Math.sin(Math.min(1, u) * Math.PI);
      const life = 1 - u;
      _dummyObj.position.set(w.x, w.y, w.z);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(
        w.thick * (0.45 + 0.55 * fade),
        w.len * (0.68 + 0.52 * life),
        w.thick * (0.45 + 0.55 * fade)
      );
      _dummyObj.updateMatrix();
      this._windMesh.setMatrixAt(windCount, _dummyObj.matrix);
      _tmpC0.setRGB(w.r * fade, w.g * fade, w.b * fade);
      this._windMesh.setColorAt(windCount, _tmpC0);
      windCount++;
    }
    this._windMesh.count = windCount;
    if (windCount > 0) {
      this._windMesh.instanceMatrix.needsUpdate = true;
      if (this._windMesh.instanceColor) this._windMesh.instanceColor.needsUpdate = true;
    }

    // 10. Update GPU-Pooled 3D Animus Desync Triangular Fracture Shards
    let shardCount = 0;
    for (let i = 0; i < this._shardMax; i++) {
      const sh = this._shardData[i];
      if (!sh.active) continue;
      sh.age += safeDt;
      if (sh.age >= sh.maxAge) {
        sh.active = false;
        continue;
      }
      const damp = Math.exp(-2.4 * safeDt);
      sh.vx *= damp;
      sh.vz *= damp;
      sh.vy = sh.vy * damp + 1.2 * safeDt;
      sh.x += sh.vx * safeDt;
      sh.y += sh.vy * safeDt;
      sh.z += sh.vz * safeDt;
      sh.rx += sh.vrx * safeDt;
      sh.ry += sh.vry * safeDt;
      sh.rz += sh.vrz * safeDt;

      const life = 1 - sh.age / sh.maxAge;
      _dummyObj.position.set(sh.x, sh.y, sh.z);
      _dummyObj.rotation.set(sh.rx, sh.ry, sh.rz);
      _dummyObj.scale.setScalar(sh.scale * (0.18 + 0.82 * life));
      _dummyObj.updateMatrix();
      this._shardMesh.setMatrixAt(shardCount, _dummyObj.matrix);
      _tmpC0.setRGB(sh.r * life, sh.g * life, sh.b * life);
      this._shardMesh.setColorAt(shardCount, _tmpC0);
      shardCount++;
    }
    this._shardMesh.count = shardCount;
    if (shardCount > 0) {
      this._shardMesh.instanceMatrix.needsUpdate = true;
      if (this._shardMesh.instanceColor) this._shardMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    for (let i = 0; i < this._ribbons.length; i++) this._ribbons[i].dispose();
    this._helixRungs.dispose();
    this._ringGeoCircle.dispose();
    this._ringGeoHex.dispose();
    this._pillarGeo.dispose();
    this._syncPillarMat.dispose();
    for (let i = 0; i < this._rings.length; i++) this._rings[i].mat.dispose();
    this._sparkGeo.dispose();
    this._sparkMat.dispose();
    this._leafGeo.dispose();
    this._leafMat.dispose();
    this._dustGeo.dispose();
    this._dustMat.dispose();
    this._doveBodyGeo.dispose();
    this._doveTailGeo.dispose();
    this._doveWingGeoR.dispose();
    this._doveWingGeoL.dispose();
    this._doveBeakGeo.dispose();
    this._doveMat.dispose();
    if (this._macawGoldMat) this._macawGoldMat.dispose();
    if (this._macawJadeMat) this._macawJadeMat.dispose();
    this._doveBeakMat.dispose();
    this._moteGeo.dispose();
    this._moteMat.dispose();
    this._bfWingGeoL.dispose();
    this._bfWingGeoR.dispose();
    this._bfMat.dispose();
    this._bfWingTex.dispose();
    this._windGeo.dispose();
    this._windMat.dispose();
    this._shardGeo.dispose();
    this._shardMat.dispose();
    this._ribbonTex.dispose();
    this._glowTex.dispose();
    this._dustTex.dispose();
    this.scene.remove(this.root);
  }
}
