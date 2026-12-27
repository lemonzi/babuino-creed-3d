/* ============================================================================
 * Creed of the Canopy 3D: Babuino — Handcrafted 3D Jungle Temple Levels
 * Right-handed Three.js meters: +Y UP, -Z FORWARD, +X RIGHT
 *   - solids:      y = TOP surface Y, extends downward to y - h; (x, z) center
 *   - vaults:      y = BASE Y flush on solid.y, extends upward to y + h
 *   - beams:       y = TOP surface Y (one-way pass-through parkour perches)
 *   - walls:       y = BOTTOM Y, extends upward to y + h (climbable monoliths)
 *   - hazards:     y = BASE Y flush on solid.y, extends upward to y + h
 *   - braziers:    y = BASE Y flush on solid.y
 *   - checkpoints: y = BASE Y flush on solid.y
 *   - waterfalls:  y = TOP sluice Y, cascading down h meters
 * ============================================================================ */

import { CFG, MOVES, PALETTES } from './config.js';

/* --------------------------------------------------------------------------
 * Internal Geometry Builders
 * -------------------------------------------------------------------------- */
function makeSolid({ x, y, z, w, h, d, kind = 'stone', moss = true, banner = null, niches = true, seed }) {
  return {
    x,
    y,
    z,
    w,
    h,
    d,
    kind,
    moss,
    banner,
    niches,
    seed: seed ?? (Math.abs(Math.round(x * 31 + z * 17 + y * 13)) & 1023)
  };
}

function makeVaultOn(solid, { offsetX = 0, z, w = 3.2, h = 1.15, d = 1.2, kind = 'altar', preferred = ['kong'], cloth = true, seed }) {
  return {
    x: solid.x + offsetX,
    y: solid.y,
    z,
    w,
    h,
    d,
    kind,
    preferred: Array.isArray(preferred) ? preferred : [preferred],
    cloth,
    seed: seed ?? (Math.abs(Math.round((solid.x + offsetX) * 19 + z * 23)) & 1023)
  };
}

function makeBeam({ x, y, z, w = 3.6, h = 0.42, d = 2.2, kind = 'timber' }) {
  return { x, y, z, w, h, d, kind };
}

function makeWall({ x, y, z, w = 1.1, h = 9.0, d = 6.0, side = 'left' }) {
  return { x, y, z, w, h, d, side };
}

function makeHazardOn(solid, { offsetX = 0, z, w = 4.6, h = 0.85, d = 2.0, kind = 'thorns' }) {
  return {
    x: solid.x + offsetX,
    y: solid.y,
    z,
    w,
    h,
    d,
    kind
  };
}

function makeRelic(id, x, y, z, kind = 'feather') {
  return { id, x, y, z, collected: false, kind };
}

function makeBrazierOn(solid, offsetX, z) {
  return { x: solid.x + offsetX, y: solid.y, z };
}

function makeCheckpointOn(solid, offsetX, z) {
  return { x: solid.x + offsetX, y: solid.y, z, reached: false };
}

function makeWaterfall({ x, y, z, w = 6.5, h = 30, side = 'left' }) {
  return { x, y, z, w, h, side };
}

function makeCue(x, y, z, moveId, text) {
  return { x, y, z, moveId, text };
}

/* --------------------------------------------------------------------------
 * Level 0: Sequence I — Dawn of the Canopy (Golden-Amber Sunlit Sanctuary)
 * Showcases ALL 8 parkour moves with wide causeways, waterfalls & Eagle Perch
 * -------------------------------------------------------------------------- */
function buildDawnOfTheCanopy() {
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -8.0, w: 9.2, h: 12.0, d: 22.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 101 });
  const s1 = makeSolid({ x: 0.5, y: -0.5, z: -41.0, w: 8.6, h: 12.0, d: 26.0, kind: 'stone', moss: true, banner: 'white', niches: true, seed: 202 });
  const s2 = makeSolid({ x: -1.0, y: 0.0, z: -72.0, w: 8.4, h: 12.0, d: 24.0, kind: 'ruin', moss: true, banner: null, niches: true, seed: 303 });
  const s3 = makeSolid({ x: -1.0, y: 0.0, z: -102.0, w: 8.8, h: 12.0, d: 24.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 404 });
  const s4 = makeSolid({ x: 1.0, y: 3.0, z: -129.0, w: 8.2, h: 15.0, d: 24.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 505 });
  const s5 = makeSolid({ x: 0.0, y: 2.5, z: -160.5, w: 8.6, h: 15.0, d: 20.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 606 });
  const s6 = makeSolid({ x: 0.0, y: 4.0, z: -181.5, w: 8.4, h: 16.0, d: 8.0, kind: 'temple', moss: true, banner: null, niches: true, seed: 707 });
  const s7 = makeSolid({ x: 0.0, y: 11.5, z: -189.5, w: 7.4, h: 24.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 808 });
  const s8 = makeSolid({ x: 0.0, y: 0.0, z: -209.0, w: 12.0, h: 12.0, d: 18.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 909 });

  const solids = [s0, s1, s2, s3, s4, s5, s6, s7, s8];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -16.8, w: 3.4, h: 1.15, d: 1.25, kind: 'altar', preferred: ['kong'], cloth: true, seed: 11 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -36.5, w: 3.4, h: 1.1, d: 1.1, kind: 'rail', preferred: ['thief'], cloth: true, seed: 12 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -46.5, w: 3.0, h: 1.15, d: 1.2, kind: 'crate', preferred: ['thief', 'kong'], cloth: true, seed: 13 }),
    makeVaultOn(s2, { offsetX: 0.0, z: -81.5, w: 3.2, h: 1.15, d: 1.2, kind: 'altar', preferred: ['frontflip', 'kong'], cloth: true, seed: 14 }),
    makeVaultOn(s3, { offsetX: 0.0, z: -111.5, w: 3.4, h: 1.2, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 15 }),
    makeVaultOn(s5, { offsetX: 0.0, z: -167.8, w: 3.4, h: 1.18, d: 1.25, kind: 'altar', preferred: ['cork', 'kong'], cloth: true, seed: 16 })
  ];

  const beams = [
    // Mid-gorge safety timber perch across Gap 0->1
    makeBeam({ x: 0.25, y: -0.35, z: -23.5, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Backflip elevated stone balcony above S3
    makeBeam({ x: -1.0, y: 2.8, z: -97.5, w: 6.2, h: 0.48, d: 5.5, kind: 'stone_ledge' }),
    // Alternate step beam up to S4 for players who miss Reverse Vault
    makeBeam({ x: 0.0, y: 1.6, z: -115.2, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Mid-gorge recovery timber beam across Gap 4->5 (Gainer gorge)
    makeBeam({ x: 0.5, y: 2.65, z: -145.8, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Alternate step beam across Gap 5->6 (Cork Watchtower gap)
    makeBeam({ x: 0.0, y: 3.3, z: -174.0, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Watchtower Spire Ascent timber beams (2.0m comfortable steps up to s7 y=11.5)
    makeBeam({ x: 0.0, y: 6.0, z: -181.2, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 8.0, z: -183.4, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 10.0, z: -185.0, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.6, y: 4.0, z: -184.0, w: 1.1, h: 8.8, d: 7.0, side: 'left' }),
    makeWall({ x: 4.6, y: 4.0, z: -184.0, w: 1.1, h: 8.8, d: 7.0, side: 'right' })
  ];

  const hazards = [
    makeHazardOn(s2, { offsetX: 0.0, z: -71.5, w: 4.8, h: 0.85, d: 2.2, kind: 'thorns' }),
    makeHazardOn(s4, { offsetX: 0.0, z: -126.5, w: 4.4, h: 0.8, d: 2.0, kind: 'spikes' }),
    makeHazardOn(s4, { offsetX: 0.0, z: -134.5, w: 4.4, h: 0.8, d: 2.0, kind: 'spikes' })
  ];

  const relics = [
    makeRelic('d_01', 0.0, 1.35, -8.5, 'feather'),
    makeRelic('d_02', 0.25, 2.35, -23.5, 'feather'),
    makeRelic('d_03', 0.5, 1.15, -41.5, 'feather'),
    makeRelic('d_04', -1.0, 2.25, -71.5, 'feather'),
    makeRelic('d_05', -1.0, 4.15, -97.5, 'crest'),
    makeRelic('d_06', 1.0, 5.15, -130.5, 'feather'),
    makeRelic('d_07', 0.5, 5.45, -145.8, 'crest'),
    makeRelic('d_08', 0.0, 5.8, -173.8, 'feather'),
    makeRelic('d_09', 0.0, 13.0, -189.5, 'crest'),
    makeRelic('d_10', 0.0, 6.4, -203.0, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.7, -4.5),
    makeBrazierOn(s0, 3.7, -4.5),
    makeBrazierOn(s0, -3.7, -14.0),
    makeBrazierOn(s0, 3.7, -14.0),
    makeBrazierOn(s1, -3.4, -31.0),
    makeBrazierOn(s1, 3.4, -51.0),
    makeBrazierOn(s2, -3.3, -63.0),
    makeBrazierOn(s3, 3.5, -93.0),
    makeBrazierOn(s4, -3.2, -120.0),
    makeBrazierOn(s4, 3.2, -138.5),
    makeBrazierOn(s5, -3.4, -153.5),
    makeBrazierOn(s5, 3.4, -165.0),
    makeBrazierOn(s7, -2.8, -189.5),
    makeBrazierOn(s7, 2.8, -189.5),
    makeBrazierOn(s8, -4.8, -214.0),
    makeBrazierOn(s8, 4.8, -214.0)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.5, y: 15.0, z: -23.5, w: 6.5, h: 29.0, side: 'left' }),
    makeWaterfall({ x: 12.5, y: 17.0, z: -145.8, w: 7.5, h: 31.0, side: 'right' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -12.5, 'kong', 'KONG VAULT — Dive over altar across the sunlit gorge'),
    makeCue(0.5, 1.4, -32.2, 'thief', 'THIEF VAULT — Skim legs-first at full sprint'),
    makeCue(-1.0, 1.9, -66.5, 'frontflip', 'FRONT FLIP — Somersault cleanly past jungle thorns'),
    makeCue(-1.0, 1.9, -93.8, 'backflip', 'BACKFLIP — Coiled vertical leap onto high balcony'),
    makeCue(-1.0, 1.9, -106.5, 'reverse', 'REVERSE VAULT — 360° high pop onto upper bridge'),
    makeCue(1.0, 4.9, -122.5, 'sideflip', 'SIDE FLIP — Barrel-tuck over twin bronze spikes'),
    makeCue(1.0, 4.9, -138.2, 'gainer', 'GAINER — Moon-kick forward across the waterfall chasm'),
    makeCue(0.0, 4.4, -162.8, 'cork', 'CORK — Twisting Animus helix onto the Watchtower')
  ];

  const checkpoints = [
    makeCheckpointOn(s2, 0.0, -62.5),
    makeCheckpointOn(s4, 0.0, -119.5)
  ];

  return {
    id: 'dawn_canopy',
    index: 0,
    name: 'Sequence I: Dawn of the Canopy',
    shortName: 'Dawn Canopy',
    subtitle: 'Sunlit Mayan Sanctuary — Master the Eight Creed Moves',
    theme: 'dawn',
    length: 218,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    viewpoint: {
      x: 0.0,
      y: s7.y,
      z: -193.5,
      perchZ: -196.2,
      hayX: 0.0,
      hayY: s8.y,
      hayZ: -207.5,
      hayW: 5.2,
      hayD: 5.6,
      synced: false
    }
  };
}

/* --------------------------------------------------------------------------
 * Level 1: Sequence II — Emerald Aqueduct (Multi-Tier Arches & Waterfalls)
 * Towering mossy viaducts, upper/lower 3D routes, cascading twin waterfalls
 * -------------------------------------------------------------------------- */
function buildEmeraldAqueduct() {
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -8.0, w: 8.8, h: 14.0, d: 22.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 111 });
  const s1L = makeSolid({ x: -1.5, y: -0.5, z: -40.5, w: 7.8, h: 14.0, d: 24.0, kind: 'arch_deck', moss: true, banner: null, niches: true, seed: 122 });
  const s1U = makeSolid({ x: -1.5, y: 2.8, z: -45.5, w: 6.4, h: 1.4, d: 14.0, kind: 'arch_deck', moss: true, banner: 'crimson', niches: false, seed: 125 });
  const s2L = makeSolid({ x: 1.5, y: -0.5, z: -72.5, w: 8.0, h: 14.0, d: 24.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 133 });
  const s2U = makeSolid({ x: 1.5, y: 3.1, z: -72.5, w: 6.4, h: 1.4, d: 20.0, kind: 'arch_deck', moss: true, banner: 'crimson', niches: false, seed: 136 });
  const s3 = makeSolid({ x: 0.0, y: 0.0, z: -102.0, w: 8.6, h: 14.0, d: 22.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 144 });
  const s4 = makeSolid({ x: -1.0, y: -0.5, z: -135.0, w: 8.6, h: 14.0, d: 24.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 155 });
  const s5 = makeSolid({ x: 1.0, y: 1.0, z: -163.5, w: 8.4, h: 16.0, d: 20.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 166 });
  const s6 = makeSolid({ x: 0.0, y: 2.0, z: -187.5, w: 8.4, h: 18.0, d: 9.0, kind: 'temple', moss: true, banner: null, niches: true, seed: 177 });
  const s7 = makeSolid({ x: 0.0, y: 12.5, z: -196.0, w: 7.4, h: 28.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 188 });
  const s8 = makeSolid({ x: 0.0, y: 0.0, z: -216.0, w: 12.4, h: 14.0, d: 18.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 199 });

  const solids = [s0, s1L, s1U, s2L, s2U, s3, s4, s5, s6, s7, s8];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -16.8, w: 3.4, h: 1.15, d: 1.2, kind: 'altar', preferred: ['kong'], cloth: true, seed: 21 }),
    makeVaultOn(s1L, { offsetX: 0.0, z: -36.0, w: 3.2, h: 1.2, d: 1.2, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 22 }),
    makeVaultOn(s2U, { offsetX: 0.0, z: -71.5, w: 3.0, h: 1.1, d: 1.1, kind: 'rail', preferred: ['thief'], cloth: true, seed: 23 }),
    makeVaultOn(s2L, { offsetX: 0.0, z: -71.5, w: 3.2, h: 1.12, d: 1.15, kind: 'log', preferred: ['thief', 'kong'], cloth: true, seed: 24 }),
    makeVaultOn(s3, { offsetX: 0.0, z: -110.5, w: 3.4, h: 1.15, d: 1.2, kind: 'altar', preferred: ['gainer', 'kong'], cloth: true, seed: 25 }),
    makeVaultOn(s5, { offsetX: 0.0, z: -170.8, w: 3.4, h: 1.2, d: 1.25, kind: 'altar', preferred: ['cork', 'kong'], cloth: true, seed: 26 })
  ];

  const beams = [
    // Mid-sluice safety beam (Gap 0 -> 1L)
    makeBeam({ x: -0.75, y: -0.35, z: -23.8, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Alternate step up from S1L to S1U
    makeBeam({ x: -1.5, y: 1.2, z: -37.2, w: 3.4, h: 0.42, d: 2.2, kind: 'timber' }),
    // Viaduct gap connector between S1 and S2
    makeBeam({ x: 0.0, y: -0.3, z: -56.5, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // High aqueduct arch bridge connector S1U -> S2U
    makeBeam({ x: 0.0, y: 2.95, z: -57.5, w: 3.4, h: 0.45, d: 2.6, kind: 'stone_ledge' }),
    // Mid-chasm safety beam across Twin Waterfall Gorge (Gap 3 -> 4)
    makeBeam({ x: -0.5, y: -0.2, z: -118.0, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Cistern Backflip stone balcony above S4
    makeBeam({ x: -1.0, y: 2.3, z: -133.5, w: 5.8, h: 0.48, d: 5.5, kind: 'stone_ledge' }),
    // Step beam from S4 to S5
    makeBeam({ x: 0.0, y: 0.5, z: -150.2, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Mid-chasm recovery beam across Cork Cascade (Gap 5 -> 6)
    makeBeam({ x: 0.5, y: 1.6, z: -178.2, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // 4-step Spire Ascent beams from S6 (y=2.0) to S7 (y=12.5)
    makeBeam({ x: 0.0, y: 4.2, z: -185.2, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 6.4, z: -187.4, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 8.6, z: -189.6, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 10.8, z: -191.5, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.6, y: 2.0, z: -189.5, w: 1.1, h: 11.2, d: 8.0, side: 'left' }),
    makeWall({ x: 4.6, y: 2.0, z: -189.5, w: 1.1, h: 11.2, d: 8.0, side: 'right' })
  ];

  const hazards = [
    makeHazardOn(s1L, { offsetX: 0.0, z: -46.0, w: 4.4, h: 0.82, d: 2.0, kind: 'thorns' }),
    makeHazardOn(s3, { offsetX: 0.0, z: -99.5, w: 4.6, h: 0.82, d: 2.0, kind: 'spikes' }),
    makeHazardOn(s4, { offsetX: 0.0, z: -141.5, w: 4.6, h: 0.85, d: 2.2, kind: 'thorns' })
  ];

  const relics = [
    makeRelic('a_01', 0.0, 1.35, -9.0, 'feather'),
    makeRelic('a_02', -0.75, 2.4, -23.8, 'feather'),
    makeRelic('a_03', -1.5, 4.15, -45.5, 'crest'),
    makeRelic('a_04', 0.0, 4.6, -57.5, 'feather'),
    makeRelic('a_05', 1.5, 4.45, -76.0, 'crest'),
    makeRelic('a_06', 0.0, 2.2, -99.5, 'feather'),
    makeRelic('a_07', -0.5, 2.9, -118.0, 'crest'),
    makeRelic('a_08', -1.0, 3.7, -133.5, 'crest'),
    makeRelic('a_09', 0.5, 4.9, -178.2, 'feather'),
    makeRelic('a_10', 0.0, 14.0, -196.0, 'crest'),
    makeRelic('a_11', 0.0, 6.8, -210.0, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.5, -5.0),
    makeBrazierOn(s0, 3.5, -5.0),
    makeBrazierOn(s1L, -3.0, -31.5),
    makeBrazierOn(s2U, 2.4, -65.0),
    makeBrazierOn(s3, -3.4, -93.5),
    makeBrazierOn(s3, 3.4, -108.0),
    makeBrazierOn(s4, -3.4, -126.0),
    makeBrazierOn(s5, 3.3, -156.5),
    makeBrazierOn(s7, -2.8, -196.0),
    makeBrazierOn(s7, 2.8, -196.0),
    makeBrazierOn(s8, -5.0, -221.0),
    makeBrazierOn(s8, 5.0, -221.0)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.0, y: 16.0, z: -23.8, w: 6.5, h: 31.0, side: 'left' }),
    makeWaterfall({ x: 11.0, y: 16.0, z: -23.8, w: 6.5, h: 31.0, side: 'right' }),
    makeWaterfall({ x: -11.5, y: 18.0, z: -118.0, w: 7.5, h: 33.0, side: 'left' }),
    makeWaterfall({ x: 11.5, y: 18.0, z: -118.0, w: 7.5, h: 33.0, side: 'right' }),
    makeWaterfall({ x: -11.0, y: 20.0, z: -206.0, w: 7.0, h: 35.0, side: 'left' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -12.5, 'kong', 'KONG VAULT — Launch across the emerald sluice'),
    makeCue(-1.5, 1.4, -32.0, 'reverse', 'REVERSE VAULT — Spin high onto the upper aqueduct tier'),
    makeCue(1.5, 4.7, -66.5, 'thief', 'THIEF VAULT — Glide across the mossy viaduct rails'),
    makeCue(0.0, 1.9, -95.0, 'sideflip', 'SIDE FLIP — Barrel-tuck cleanly past temple spikes'),
    makeCue(0.0, 1.9, -106.0, 'gainer', 'GAINER — Soar across the twin waterfall gorge'),
    makeCue(-1.0, 1.4, -129.5, 'backflip', 'BACKFLIP — Coiled leap onto the cistern balcony'),
    makeCue(-1.0, 1.4, -137.0, 'frontflip', 'FRONT FLIP — Flip cleanly over emerald thorns'),
    makeCue(1.0, 2.9, -166.0, 'cork', 'CORK — Animus helix twist across the upper cascade')
  ];

  const checkpoints = [
    makeCheckpointOn(s2L, 0.0, -63.0),
    makeCheckpointOn(s4, 0.0, -125.5)
  ];

  return {
    id: 'emerald_aqueduct',
    index: 1,
    name: 'Sequence II: Emerald Aqueduct',
    shortName: 'Emerald Aqueduct',
    subtitle: 'Jade Mist Viaducts — Dual-Tier Arches & Twin Waterfalls',
    theme: 'aqueduct',
    length: 225,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    viewpoint: {
      x: 0.0,
      y: s7.y,
      z: -200.0,
      perchZ: -202.8,
      hayX: 0.0,
      hayY: s8.y,
      hayZ: -214.8,
      hayW: 5.4,
      hayD: 5.8,
      synced: false
    }
  };
}

/* --------------------------------------------------------------------------
 * Level 2: Sequence III — Crimson Eagle Sanctum (Torchlit Twilight Citadel)
 * Blazing braziers, Thief speed colonnades, thorn gauntlets & Grand Spire
 * -------------------------------------------------------------------------- */
function buildCrimsonSanctum() {
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -9.0, w: 9.2, h: 14.0, d: 24.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 211 });
  const s1 = makeSolid({ x: -1.2, y: 0.5, z: -43.5, w: 8.0, h: 15.0, d: 26.0, kind: 'ruin', moss: true, banner: 'white', niches: true, seed: 222 });
  const s2 = makeSolid({ x: 1.2, y: 1.5, z: -76.0, w: 8.4, h: 16.0, d: 26.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 233 });
  const s3 = makeSolid({ x: 0.0, y: 4.7, z: -103.0, w: 8.6, h: 19.0, d: 20.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 244 });
  const s4 = makeSolid({ x: -1.5, y: 3.5, z: -135.5, w: 7.8, h: 18.0, d: 24.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 255 });
  const s5 = makeSolid({ x: 0.0, y: 3.5, z: -167.0, w: 8.6, h: 18.0, d: 20.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 266 });
  const s6 = makeSolid({ x: 0.0, y: 4.5, z: -191.5, w: 8.6, h: 20.0, d: 10.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 277 });
  const s7 = makeSolid({ x: 0.0, y: 15.0, z: -200.5, w: 7.6, h: 30.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 288 });
  const s8 = makeSolid({ x: 0.0, y: 2.0, z: -221.5, w: 12.6, h: 16.0, d: 18.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 299 });

  const solids = [s0, s1, s2, s3, s4, s5, s6, s7, s8];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -10.5, w: 3.4, h: 1.1, d: 1.1, kind: 'rail', preferred: ['thief'], cloth: true, seed: 31 }),
    makeVaultOn(s0, { offsetX: 0.0, z: -18.8, w: 3.4, h: 1.18, d: 1.25, kind: 'altar', preferred: ['kong'], cloth: true, seed: 32 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -37.5, w: 3.2, h: 1.1, d: 1.1, kind: 'rail', preferred: ['thief'], cloth: true, seed: 33 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -46.5, w: 3.2, h: 1.15, d: 1.2, kind: 'crate', preferred: ['thief', 'kong'], cloth: true, seed: 34 }),
    makeVaultOn(s2, { offsetX: 0.0, z: -86.5, w: 3.4, h: 1.22, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 35 }),
    makeVaultOn(s4, { offsetX: 0.0, z: -144.8, w: 3.4, h: 1.18, d: 1.25, kind: 'altar', preferred: ['kong', 'cork'], cloth: true, seed: 36 }),
    makeVaultOn(s5, { offsetX: 0.0, z: -174.2, w: 3.4, h: 1.2, d: 1.25, kind: 'altar', preferred: ['cork'], cloth: true, seed: 37 })
  ];

  const beams = [
    // Mid-abyss safety perch (Gap 0 -> 1)
    makeBeam({ x: -0.6, y: 0.3, z: -25.8, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Step connector (Gap 1 -> 2)
    makeBeam({ x: 0.0, y: 1.1, z: -59.8, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Alternate step up to High Sanctum Balustrade (Gap 2 -> 3)
    makeBeam({ x: 0.6, y: 3.2, z: -91.0, w: 3.8, h: 0.42, d: 2.4, kind: 'timber' }),
    // Hidden Backflip Crest balcony above S3
    makeBeam({ x: 0.0, y: 7.5, z: -101.0, w: 5.8, h: 0.48, d: 5.2, kind: 'stone_ledge' }),
    // Mid-chasm safety beam across Twilight Gorge (Gap 3 -> 4)
    makeBeam({ x: -0.75, y: 4.0, z: -118.2, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Mid-gap safety beam (Gap 4 -> 5)
    makeBeam({ x: -0.75, y: 3.6, z: -152.2, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // Mid-gap recovery beam (Gap 5 -> 6)
    makeBeam({ x: 0.0, y: 4.1, z: -181.8, w: 3.6, h: 0.42, d: 2.4, kind: 'timber' }),
    // 4-step Grand Spire Ascent from S6 (y=4.5) to S7 (y=15.0)
    makeBeam({ x: 0.0, y: 6.7, z: -189.2, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 8.9, z: -191.5, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 11.1, z: -193.8, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 13.3, z: -196.0, w: 4.6, h: 0.42, d: 2.4, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.7, y: 4.5, z: -193.8, w: 1.1, h: 11.5, d: 8.5, side: 'left' }),
    makeWall({ x: 4.7, y: 4.5, z: -193.8, w: 1.1, h: 11.5, d: 8.5, side: 'right' })
  ];

  const hazards = [
    makeHazardOn(s1, { offsetX: 0.0, z: -52.2, w: 4.4, h: 0.82, d: 2.0, kind: 'spikes' }),
    makeHazardOn(s2, { offsetX: 0.0, z: -72.0, w: 4.8, h: 0.88, d: 2.2, kind: 'thorns' }),
    makeHazardOn(s2, { offsetX: 0.0, z: -80.2, w: 4.6, h: 0.85, d: 2.0, kind: 'spikes' }),
    makeHazardOn(s4, { offsetX: 0.0, z: -134.5, w: 4.6, h: 0.85, d: 2.0, kind: 'spikes' })
  ];

  const relics = [
    makeRelic('s_01', 0.0, 1.3, -10.5, 'feather'),
    makeRelic('s_02', -0.6, 2.8, -25.8, 'feather'),
    makeRelic('s_03', -1.2, 2.1, -42.0, 'feather'),
    makeRelic('s_04', 1.2, 3.8, -72.0, 'feather'),
    makeRelic('s_05', 1.2, 3.8, -80.2, 'feather'),
    makeRelic('s_06', 0.0, 8.9, -101.0, 'crest'),
    makeRelic('s_07', -0.75, 6.9, -118.2, 'crest'),
    makeRelic('s_08', -1.5, 5.8, -134.5, 'feather'),
    makeRelic('s_09', -0.75, 6.2, -152.2, 'feather'),
    makeRelic('s_10', 0.0, 7.6, -181.8, 'crest'),
    makeRelic('s_11', 0.0, 16.5, -200.5, 'crest'),
    makeRelic('s_12', 0.0, 9.2, -214.5, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.7, -4.0),
    makeBrazierOn(s0, 3.7, -4.0),
    makeBrazierOn(s0, -3.7, -10.5),
    makeBrazierOn(s0, 3.7, -10.5),
    makeBrazierOn(s0, -3.7, -17.0),
    makeBrazierOn(s0, 3.7, -17.0),
    makeBrazierOn(s1, -3.1, -33.5),
    makeBrazierOn(s1, 3.1, -49.5),
    makeBrazierOn(s2, -3.3, -66.0),
    makeBrazierOn(s2, 3.3, -84.0),
    makeBrazierOn(s3, -3.4, -95.5),
    makeBrazierOn(s3, 3.4, -95.5),
    makeBrazierOn(s3, -3.4, -110.0),
    makeBrazierOn(s3, 3.4, -110.0),
    makeBrazierOn(s4, -3.0, -126.5),
    makeBrazierOn(s4, 3.0, -142.5),
    makeBrazierOn(s5, -3.4, -160.0),
    makeBrazierOn(s5, 3.4, -172.0),
    makeBrazierOn(s6, -3.4, -188.5),
    makeBrazierOn(s6, 3.4, -188.5),
    makeBrazierOn(s7, -2.9, -200.5),
    makeBrazierOn(s7, 2.9, -200.5),
    makeBrazierOn(s8, -5.0, -226.5),
    makeBrazierOn(s8, 5.0, -226.5)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.5, y: 18.0, z: -118.2, w: 7.0, h: 33.0, side: 'left' }),
    makeWaterfall({ x: 11.5, y: 19.0, z: -210.0, w: 7.0, h: 34.0, side: 'right' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -6.2, 'thief', 'THIEF VAULT — Blitz the torchlit sanctum rail'),
    makeCue(0.0, 1.9, -14.8, 'kong', 'KONG VAULT — Catapult over the crimson abyss'),
    makeCue(1.2, 3.4, -68.0, 'frontflip', 'FRONT FLIP — Vault cleanly over the thorn gauntlet'),
    makeCue(1.2, 3.4, -76.2, 'sideflip', 'SIDE FLIP — Tight barrel-roll past bronze spikes'),
    makeCue(1.2, 3.4, -83.5, 'reverse', 'REVERSE VAULT — 360° boost up to the Sanctum balcony'),
    makeCue(0.0, 6.6, -97.0, 'backflip', 'BACKFLIP — Ascend to the hidden Sanctum crest ledge'),
    makeCue(0.0, 6.6, -109.5, 'gainer', 'GAINER — Moon-kick across the twilight chasm'),
    makeCue(0.0, 5.4, -169.2, 'cork', 'CORK — Master Animus helix leap to the Eagle Spire')
  ];

  const checkpoints = [
    makeCheckpointOn(s2, 0.0, -65.5),
    makeCheckpointOn(s4, 0.0, -126.0)
  ];

  return {
    id: 'crimson_sanctum',
    index: 2,
    name: 'Sequence III: Crimson Eagle Sanctum',
    shortName: 'Crimson Sanctum',
    subtitle: 'Torchlit Twilight Citadel — Final Spire & Leap of Faith',
    theme: 'sanctum',
    length: 230,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    viewpoint: {
      x: 0.0,
      y: s7.y,
      z: -204.5,
      perchZ: -207.4,
      hayX: 0.0,
      hayY: s8.y,
      hayZ: -219.8,
      hayW: 5.4,
      hayD: 5.8,
      synced: false
    }
  };
}

export const LEVELS = Object.freeze([
  buildDawnOfTheCanopy(),
  buildEmeraldAqueduct(),
  buildCrimsonSanctum()
]);

export function cloneLevel(idx) {
  const safeIdx = Number.isInteger(idx) && idx >= 0 && idx < LEVELS.length ? idx : 0;
  return structuredClone(LEVELS[safeIdx]);
}

/* --------------------------------------------------------------------------
 * Mathematical 3D Reachability & Flush-Placement Validator
 * -------------------------------------------------------------------------- */
function pointInBoxXZ(px, pz, box, margin = 0) {
  return (
    px >= box.x - box.w / 2 + margin &&
    px <= box.x + box.w / 2 - margin &&
    pz >= box.z - box.d / 2 + margin &&
    pz <= box.z + box.d / 2 - margin
  );
}

function findSupportingSolid(solids, x, y, z, halfW = 0, halfD = 0) {
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    if (Math.abs(s.y - y) > 1e-3) continue;
    if (
      x - halfW >= s.x - s.w / 2 - 1e-3 &&
      x + halfW <= s.x + s.w / 2 + 1e-3 &&
      z - halfD >= s.z - s.d / 2 - 1e-3 &&
      z + halfD <= s.z + s.d / 2 + 1e-3
    ) {
      return { solid: s, index: i };
    }
  }
  return null;
}

function ballisticReach(speed, vy, dy, gravity = CFG.GRAVITY) {
  const disc = vy * vy - 2 * gravity * dy;
  if (disc < 0) return -1;
  const t = (vy + Math.sqrt(disc)) / gravity;
  return speed * t;
}

function surfaceGap(a, b) {
  const dx = Math.max(0, Math.abs(b.x - a.x) - (a.w + b.w) / 2);
  const dz = Math.max(0, Math.abs(b.z - a.z) - (a.d + b.d) / 2);
  return { dx, dz, horiz: Math.hypot(dx, dz), dy: b.y - a.y };
}

export function validateLevels() {
  const errors = [];
  const warnings = [];
  const stats = [];

  const g = CFG.GRAVITY;
  // Standard Jump reach (with slight mantle allowance of 0.45m on dy and 0.6m player footprint/coyote)
  const stdMaxHeight = (CFG.JUMP_VEL * CFG.JUMP_VEL) / (2 * g);
  const parkourMaxHeight = (MOVES.reverse.vaultBonusVy * MOVES.reverse.vaultBonusVy) / (2 * g);

  for (let li = 0; li < LEVELS.length; li++) {
    const lvl = LEVELS[li];
    const tag = `L${li}(${lvl.id})`;

    if (!PALETTES[lvl.theme]) {
      errors.push(`${tag}: unknown theme "${lvl.theme}"`);
    }

    // 1. Spawn resting cleanly on first solid
    const spawnSupport = findSupportingSolid(lvl.solids, lvl.spawn.x, lvl.spawn.y, lvl.spawn.z, CFG.PLAYER_RADIUS, CFG.PLAYER_RADIUS);
    if (!spawnSupport) {
      errors.push(`${tag}: spawn (${lvl.spawn.x}, ${lvl.spawn.y}, ${lvl.spawn.z}) does not rest flush on any solid`);
    }

    // 2. Vaults flush on solids & valid move IDs
    for (let vi = 0; vi < lvl.vaults.length; vi++) {
      const v = lvl.vaults[vi];
      if (!findSupportingSolid(lvl.solids, v.x, v.y, v.z, v.w / 2, v.d / 2)) {
        errors.push(`${tag}: vault[${vi}] at (${v.x}, ${v.y}, ${v.z}) is not flush inside a solid`);
      }
      if (v.h < 1.0 || v.h > 1.4) {
        errors.push(`${tag}: vault[${vi}] height ${v.h}m outside [1.0, 1.4]m`);
      }
      for (const mId of v.preferred) {
        if (!MOVES[mId]) errors.push(`${tag}: vault[${vi}] unknown preferred move "${mId}"`);
      }
    }

    // 3. Hazards flush on solids
    for (let hi = 0; hi < lvl.hazards.length; hi++) {
      const hz = lvl.hazards[hi];
      if (!findSupportingSolid(lvl.solids, hz.x, hz.y, hz.z, hz.w / 2, hz.d / 2)) {
        errors.push(`${tag}: hazard[${hi}] at (${hz.x}, ${hz.y}, ${hz.z}) is not flush inside a solid`);
      }
      if (hz.h < 0.65 || hz.h > 1.0) {
        errors.push(`${tag}: hazard[${hi}] height ${hz.h}m outside [0.65, 1.0]m`);
      }
    }

    // 4. Braziers flush on solids
    for (let bi = 0; bi < lvl.braziers.length; bi++) {
      const br = lvl.braziers[bi];
      if (!findSupportingSolid(lvl.solids, br.x, br.y, br.z, 0.25, 0.25)) {
        errors.push(`${tag}: brazier[${bi}] at (${br.x}, ${br.y}, ${br.z}) is not flush inside a solid`);
      }
    }

    // 5. Checkpoints flush on solids
    for (let ci = 0; ci < lvl.checkpoints.length; ci++) {
      const cp = lvl.checkpoints[ci];
      if (!findSupportingSolid(lvl.solids, cp.x, cp.y, cp.z, 0.5, 0.5)) {
        errors.push(`${tag}: checkpoint[${ci}] at (${cp.x}, ${cp.y}, ${cp.z}) is not flush inside a solid`);
      }
    }

    // 6. Cues reference valid moves & have no duplicate [key] brackets
    for (let qi = 0; qi < lvl.cues.length; qi++) {
      const cue = lvl.cues[qi];
      if (!MOVES[cue.moveId]) {
        errors.push(`${tag}: cue[${qi}] references invalid moveId "${cue.moveId}"`);
      }
      if (/\[[1-8qzxkrgct]\]/i.test(cue.text)) {
        errors.push(`${tag}: cue[${qi}] contains duplicate [key] bracket in text: "${cue.text}"`);
      }
    }

    // 7. Viewpoint perch & Hay Bed placement
    const vp = lvl.viewpoint;
    const spireSupport = findSupportingSolid(lvl.solids, vp.x, vp.y, vp.z + 0.5, 0.2, 0.2);
    if (!spireSupport) {
      errors.push(`${tag}: viewpoint perch at (${vp.x}, ${vp.y}, ${vp.z}) does not attach to a solid`);
    }
    if (!(vp.perchZ < vp.z)) {
      errors.push(`${tag}: viewpoint perchZ (${vp.perchZ}) must extend forward (-Z) past z (${vp.z})`);
    }
    const haySupport = findSupportingSolid(lvl.solids, vp.hayX, vp.hayY, vp.hayZ, vp.hayW / 2, vp.hayD / 2);
    if (!haySupport) {
      errors.push(`${tag}: viewpoint Hay Bed (${vp.hayX}, ${vp.hayY}, ${vp.hayZ}) does not rest cleanly inside a wide solid`);
    }
    const leapDistZ = vp.perchZ - vp.hayZ;
    const leapDropY = vp.y - vp.hayY;
    if (leapDistZ < 9.0 || leapDistZ > 15.0) {
      errors.push(`${tag}: viewpoint Leap of Faith forward Z distance ${leapDistZ.toFixed(2)}m outside [9, 15]m`);
    }
    if (leapDropY < 9.0 || leapDropY > 14.0) {
      errors.push(`${tag}: viewpoint Leap of Faith vertical drop ${leapDropY.toFixed(2)}m outside [9, 14]m`);
    }

    // 8. Full 3D BFS Reachability from spawn solid to viewpoint spire solid
    // Build combined walkable surface list (solids + one-way beams)
    const surfaces = [
      ...lvl.solids.map((s, i) => ({ ...s, surfType: 'solid', idx: i })),
      ...lvl.beams.map((b, i) => ({ ...b, surfType: 'beam', idx: i }))
    ];

    const startNode = spawnSupport ? spawnSupport.index : -1;
    const spireNode = spireSupport ? spireSupport.index : -1;

    function canTraverse(a, b, allowParkour) {
      const gap = surfaceGap(a, b);
      // Effective dy reduced slightly by automatic ledge mantle (0.45m)
      const effDy = gap.dy - 0.45;
      // Standard Run Jump
      const stdReach = ballisticReach(CFG.RUN_SPEED, CFG.JUMP_VEL, effDy, g);
      if (stdReach >= 0 && gap.horiz <= stdReach + 0.65) {
        return true;
      }
      if (!allowParkour) return false;
      // Parkour Move reach envelopes (Kong vault, Gainer, Cork, Reverse, Backflip)
      const candidates = [
        { speed: MOVES.kong.vaultBonusSpeed, vy: MOVES.kong.vaultBonusVy },
        { speed: MOVES.gainer.speed, vy: MOVES.gainer.vy },
        { speed: MOVES.cork.speed, vy: MOVES.cork.vy },
        { speed: MOVES.reverse.vaultBonusSpeed, vy: MOVES.reverse.vaultBonusVy },
        { speed: MOVES.backflip.speed, vy: MOVES.backflip.vy }
      ];
      for (const c of candidates) {
        const reach = ballisticReach(c.speed, c.vy, effDy, g);
        if (reach >= 0 && gap.horiz <= reach + 0.65) {
          return true;
        }
      }
      return false;
    }

    function bfsReachable(allowParkour) {
      if (startNode < 0 || spireNode < 0) return false;
      const visited = new Set([startNode]);
      const queue = [startNode];
      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur === spireNode) return true;
        const a = surfaces[cur];
        for (let next = 0; next < surfaces.length; next++) {
          if (visited.has(next)) continue;
          const b = surfaces[next];
          // Don't require leaping back from the hay landing solid
          if (haySupport && next === haySupport.index) continue;
          if (canTraverse(a, b, allowParkour)) {
            visited.add(next);
            queue.push(next);
          }
        }
      }
      return false;
    }

    const reachableStd = bfsReachable(false);
    const reachableParkour = bfsReachable(true);
    if (!reachableParkour) {
      errors.push(`${tag}: viewpoint spire solid[${spireNode}] is NOT reachable from spawn even with parkour moves`);
    } else if (!reachableStd) {
      warnings.push(`${tag}: viewpoint spire requires parkour moves (not purely standard jumps)`);
    }

    // 9. Verify Leap of Faith ballistic arc from perch reaches Hay Bed
    const leapReach = ballisticReach(CFG.RUN_SPEED, 4.5, -leapDropY, g);
    if (leapReach < leapDistZ - vp.hayD / 2) {
      errors.push(`${tag}: Leap of Faith dive reach (${leapReach.toFixed(2)}m) too short for Hay Bed (${leapDistZ.toFixed(2)}m)`);
    }

    stats.push({
      id: lvl.id,
      theme: lvl.theme,
      solids: lvl.solids.length,
      vaults: lvl.vaults.length,
      beams: lvl.beams.length,
      hazards: lvl.hazards.length,
      relics: lvl.relics.length,
      braziers: lvl.braziers.length,
      waterfalls: lvl.waterfalls.length,
      cues: lvl.cues.length,
      reachableStd,
      reachableParkour,
      leapDistZ: Number(leapDistZ.toFixed(2)),
      leapDropY: Number(leapDropY.toFixed(2)),
      stdMaxHeight: Number(stdMaxHeight.toFixed(2)),
      parkourMaxHeight: Number(parkourMaxHeight.toFixed(2))
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats
  };
}
