/* ============================================================================
 * Canopy Runner: Babuino 3D — Handcrafted 3D Jungle Temple Chapters
 * Sun-Stone Chronicles — True 3D Parkour-Gated Architecture
 * Right-handed Three.js meters: +Y UP, -Z FORWARD, +X RIGHT
 *   - solids:           y = TOP surface Y, extends downward to y - h; (x, z) center
 *   - crumblePlatforms: y = TOP surface Y, extends downward to y - h; trembles 0.6s -> drops 2.6s -> respawns
 *   - lintels:          y = TOP Y of overhead stone arch beam; bottomY = y - h = floorY + clearance
 *   - vaults:           y = BASE Y flush on solid.y, extends upward to y + h
 *   - beams:            y = TOP surface Y (one-way pass-through parkour perches)
 *   - walls:            y = BOTTOM Y, extends upward to y + h (climbable monoliths)
 *   - hazards:          y = BASE Y flush on solid.y, extends upward to y + h
 *   - shrines:          y = BASE Y flush on solid.y (Solar Mastery Shrines unlocking 7 disciplines)
 *   - braziers:         y = BASE Y flush on solid.y
 *   - checkpoints:      y = BASE Y flush on solid.y
 *   - waterfalls:       y = TOP sluice Y, cascading down h meters
 * ============================================================================ */

import { CFG, MOVES, MOVE_ORDER, PALETTES } from './config.js';

const SEQ1_SHRINE_ORDER = Object.freeze([
  'kong',
  'thief',
  'frontflip',
  'sideflip',
  'reverse',
  'gainer',
  'cork'
]);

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

function makeCrumblePlatform({ x, y, z, w = 4.4, h = 0.9, d = 4.0, seed }) {
  return {
    x,
    y,
    z,
    w,
    h,
    d,
    seed: seed ?? (Math.abs(Math.round(x * 29 + z * 19 + y * 11)) & 1023),
    state: 'intact',
    timer: 0,
    shakePhase: 0,
    dropOffset: 0,
    respawnAlpha: 1
  };
}

function makeLintelOn(solid, { offsetX = 0, z, w, h = 1.2, d = 2.8, clearance = 2.55, preferred = ['thief'], seed }) {
  const floorY = solid.y;
  const bottomY = Number((floorY + clearance).toFixed(3));
  const topY = Number((bottomY + h).toFixed(3));
  return {
    x: solid.x + offsetX,
    y: topY,
    z,
    w: w ?? solid.w,
    h,
    d,
    floorY,
    bottomY,
    clearance,
    preferred: Array.isArray(preferred) ? preferred : [preferred],
    kind: 'arch_lintel',
    seed: seed ?? (Math.abs(Math.round((solid.x + offsetX) * 23 + z * 37)) & 1023)
  };
}

function makeVaultOn(solid, { offsetX = 0, z, w = 3.4, h = 1.15, d = 1.2, kind = 'altar', preferred = ['kong'], cloth = true, seed }) {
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

function makeShrineOn(solid, { id, offsetX = 0, z, moveId, loreKey = null }) {
  return {
    id,
    x: solid.x + offsetX,
    y: solid.y,
    z,
    moveId,
    unlocked: false,
    loreKey
  };
}

function makeBeam({ x, y, z, w = 3.8, h = 0.42, d = 2.4, kind = 'timber' }) {
  return { x, y, z, w, h, d, kind };
}

function makeWall({ x, y, z, w = 1.1, h = 9.0, d = 6.5, side = 'left' }) {
  return { x, y, z, w, h, d, side };
}

function makeHazardOn(solid, { offsetX = 0, z, w = 4.6, h = 0.84, d = 2.1, kind = 'thorns' }) {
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

function makeRelic(id, x, y, z, kind = 'feather', loreKey = null) {
  return { id, x, y, z, collected: false, kind, loreKey };
}

function makeBrazierOn(solid, offsetX, z) {
  return { x: solid.x + offsetX, y: solid.y, z };
}

function makeCheckpointOn(solid, offsetX, z, loreKey = null) {
  return { x: solid.x + offsetX, y: solid.y, z, reached: false, loreKey };
}

function makeWaterfall({ x, y, z, w = 6.8, h = 30, side = 'left' }) {
  return { x, y, z, w, h, side };
}

function makeCue(x, y, z, moveId, text) {
  return { x, y, z, moveId, text };
}

function makeLoreZone({ id, z, radius = 4.0, loreKey }) {
  return { id, z, radius, loreKey, triggered: false };
}

/* --------------------------------------------------------------------------
 * Chapter I: Sunlit Canopy Steps (Golden-Amber Sunlit Jungle Terraces)
 * Progressive 7-Shrine Mastery Path:
 *   kong -> thief -> frontflip -> sideflip -> reverse -> gainer -> cork
 * Parkour-gated wide chasms, low stone archways, crumbling slabs & high balcony
 * -------------------------------------------------------------------------- */
function buildDawnOfTheCanopy() {
  // s0: Z [+2.0, -20.0]
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -9.0, w: 9.2, h: 12.0, d: 22.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 101 });
  // Gap s0 -> s1 = 11.8m (Kong Vault gate; strictly wider than plain Jump!)
  // s1: Z [-31.8, -59.8]
  const s1 = makeSolid({ x: 0.4, y: -0.2, z: -45.8, w: 8.8, h: 12.0, d: 28.0, kind: 'stone', moss: true, banner: 'white', niches: true, seed: 202 });
  // Crumble Slab 0 bridges s1 (-59.8) -> s2 (-71.6)
  // s2: Z [-71.6, -99.6]
  const s2 = makeSolid({ x: -0.8, y: 0.0, z: -85.6, w: 8.8, h: 12.0, d: 28.0, kind: 'ruin', moss: true, banner: null, niches: true, seed: 303 });
  // Crumble Slab 1 bridges s2 (-99.6) -> s3 (-109.6)
  // s3: Z [-109.6, -139.6]
  const s3 = makeSolid({ x: -0.8, y: 0.0, z: -124.6, w: 9.0, h: 12.0, d: 30.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 404 });
  // Gap s3 -> s4 = 2.0m horizontal, +3.75m vertical rise (Reverse Vault high balcony gate!)
  // s4: Z [-141.6, -169.6]
  const s4 = makeSolid({ x: 0.6, y: 3.75, z: -155.6, w: 8.6, h: 16.0, d: 28.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 505 });
  // Gap s4 -> s5 = 12.2m waterfall chasm (Gainer gate; strictly wider than plain Jump!)
  // s5: Z [-181.8, -202.8]
  const s5 = makeSolid({ x: 0.0, y: 3.5, z: -192.3, w: 8.6, h: 16.0, d: 21.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 606 });
  // Gap s5 -> s6 = 11.2m ascending chasm (+1.5m rise -> Cork gate!)
  // s6: Z [-214.0, -223.0]
  const s6 = makeSolid({ x: 0.0, y: 5.0, z: -218.5, w: 8.6, h: 17.0, d: 9.0, kind: 'temple', moss: true, banner: null, niches: true, seed: 707 });
  // s7: Sky Perch Spire Z [-223.0, -231.0]
  const s7 = makeSolid({ x: 0.0, y: 12.5, z: -227.0, w: 7.6, h: 25.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 808 });
  // s8: Canopy Bed Courtyard Z [-237.5, -255.5]
  const s8 = makeSolid({ x: 0.0, y: 1.0, z: -246.5, w: 12.4, h: 13.0, d: 18.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 909 });

  const solids = [s0, s1, s2, s3, s4, s5, s6, s7, s8];

  const crumblePlatforms = [
    makeCrumblePlatform({ x: -0.2, y: -0.1, z: -65.7, w: 4.4, h: 0.9, d: 4.2, seed: 1101 }),
    makeCrumblePlatform({ x: -0.8, y: 0.0, z: -104.6, w: 4.4, h: 0.9, d: 4.0, seed: 1102 })
  ];

  const shrines = [
    makeShrineOn(s0, { id: 'shrine_kong', offsetX: 0.0, z: -10.5, moveId: 'kong' }),
    makeShrineOn(s1, { id: 'shrine_thief', offsetX: 0.0, z: -35.2, moveId: 'thief' }),
    makeShrineOn(s2, { id: 'shrine_frontflip', offsetX: 0.0, z: -77.2, moveId: 'frontflip' }),
    makeShrineOn(s3, { id: 'shrine_sideflip', offsetX: 0.0, z: -112.5, moveId: 'sideflip' }),
    makeShrineOn(s3, { id: 'shrine_reverse', offsetX: 0.0, z: -133.2, moveId: 'reverse' }),
    makeShrineOn(s4, { id: 'shrine_gainer', offsetX: 0.0, z: -162.8, moveId: 'gainer' }),
    makeShrineOn(s5, { id: 'shrine_cork', offsetX: 0.0, z: -188.0, moveId: 'cork' })
  ];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -18.4, w: 3.8, h: 1.15, d: 1.25, kind: 'altar', preferred: ['kong'], cloth: true, seed: 11 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -43.0, w: 7.4, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 12 }),
    makeVaultOn(s1, { offsetX: 0.0, z: -52.8, w: 7.4, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 13 }),
    makeVaultOn(s3, { offsetX: 0.0, z: -137.6, w: 3.8, h: 1.2, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 14 }),
    makeVaultOn(s5, { offsetX: 0.0, z: -200.6, w: 3.8, h: 1.18, d: 1.25, kind: 'altar', preferred: ['cork', 'kong'], cloth: true, seed: 15 })
  ];

  const lintels = [
    // Low stone archway over Thief Rail 1 (clearance 2.55m -> 1.50m above rail; plain Jump bonks!)
    makeLintelOn(s1, { offsetX: 0.0, z: -43.0, h: 1.2, d: 3.0, clearance: 2.55, preferred: ['thief'], seed: 301 }),
    // Low stone archway over Thief Rail 2
    makeLintelOn(s1, { offsetX: 0.0, z: -52.8, h: 1.2, d: 2.8, clearance: 2.55, preferred: ['thief'], seed: 302 }),
    // Low stone archway over Jungle Thorn Briar (1.73m headroom above thorns -> Front Flip!)
    makeLintelOn(s2, { offsetX: 0.0, z: -85.0, h: 1.2, d: 3.0, clearance: 2.55, preferred: ['frontflip'], seed: 303 }),
    // Low stone archway over Side Flip Slalom Spikes
    makeLintelOn(s3, { offsetX: 0.0, z: -127.0, h: 1.15, d: 2.6, clearance: 2.55, preferred: ['sideflip'], seed: 304 })
  ];

  const beams = [
    // Branching high-road Sun Talisman perch on s2
    makeBeam({ x: -0.8, y: 2.2, z: -93.8, w: 4.8, h: 0.45, d: 3.6, kind: 'stone_ledge' }),
    // Optional high-road bonus stone perch on s4
    makeBeam({ x: 0.6, y: 5.95, z: -152.5, w: 4.6, h: 0.45, d: 3.4, kind: 'stone_ledge' }),
    // Watchtower Spire Ascent timber stairs (2.0m rise, clean non-overlapping Z stagger for solid undersides)
    makeBeam({ x: 0.0, y: 7.0, z: -217.8, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 9.0, z: -220.0, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 11.0, z: -222.2, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.6, y: 5.0, z: -221.0, w: 1.1, h: 9.0, d: 7.5, side: 'left' }),
    makeWall({ x: 4.6, y: 5.0, z: -221.0, w: 1.1, h: 9.0, d: 7.5, side: 'right' })
  ];

  const hazards = [
    // Low-archway thorn briar (Front Flip underneath Lintel 2)
    makeHazardOn(s2, { offsetX: 0.0, z: -85.0, w: 7.6, h: 0.82, d: 2.3, kind: 'thorns' }),
    // Pillar / Briar Side Flip Slalom on s3
    makeHazardOn(s3, { offsetX: -1.7, z: -120.0, w: 5.0, h: 0.82, d: 2.1, kind: 'spikes' }),
    makeHazardOn(s3, { offsetX: 1.7, z: -127.0, w: 5.0, h: 0.82, d: 2.1, kind: 'spikes' }),
    // Mid-bridge spikes on elevated balcony s4
    makeHazardOn(s4, { offsetX: 0.0, z: -152.5, w: 4.8, h: 0.82, d: 2.0, kind: 'spikes' })
  ];

  const relics = [
    makeRelic('d_01', 0.0, 1.35, -11.5, 'feather'),
    makeRelic('d_02', 0.2, 2.35, -25.8, 'feather'),
    makeRelic('d_03', 0.4, 1.15, -47.8, 'feather'),
    makeRelic('d_04', -0.2, 1.5, -65.7, 'feather'),
    makeRelic('d_05', -0.8, 3.55, -93.8, 'crest'),
    makeRelic('d_06', -0.8, 1.9, -123.5, 'feather'),
    makeRelic('d_07', 0.6, 7.3, -152.5, 'crest'),
    makeRelic('d_08', 0.3, 6.2, -175.6, 'crest'),
    makeRelic('d_09', 0.0, 7.1, -208.2, 'feather'),
    makeRelic('d_10', 0.0, 14.0, -227.0, 'crest'),
    makeRelic('d_11', 0.0, 7.4, -239.0, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.7, -3.5),
    makeBrazierOn(s0, 3.7, -3.5),
    makeBrazierOn(s0, -3.7, -15.0),
    makeBrazierOn(s0, 3.7, -15.0),
    makeBrazierOn(s1, -3.4, -34.0),
    makeBrazierOn(s1, 3.4, -56.5),
    makeBrazierOn(s2, -3.4, -74.5),
    makeBrazierOn(s3, 3.5, -113.0),
    makeBrazierOn(s3, -3.5, -135.5),
    makeBrazierOn(s4, -3.3, -144.5),
    makeBrazierOn(s4, 3.3, -165.5),
    makeBrazierOn(s5, -3.4, -185.0),
    makeBrazierOn(s5, 3.4, -197.5),
    makeBrazierOn(s7, -2.9, -227.0),
    makeBrazierOn(s7, 2.9, -227.0),
    makeBrazierOn(s8, -4.9, -251.5),
    makeBrazierOn(s8, 4.9, -251.5)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.5, y: 15.0, z: -25.8, w: 6.8, h: 29.0, side: 'left' }),
    makeWaterfall({ x: 12.5, y: 18.0, z: -175.6, w: 7.5, h: 32.0, side: 'right' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -13.5, 'kong', 'KONG VAULT — Catapult off the sun-cloth altar across the gorge'),
    makeCue(0.4, 1.4, -38.8, 'thief', 'THIEF VAULT — Skim razor-low beneath the carved stone archway'),
    makeCue(-0.8, 1.9, -80.8, 'frontflip', 'FRONT FLIP — Tuck cleanly over thorns beneath the low lintel'),
    makeCue(-0.8, 1.9, -116.2, 'sideflip', 'SIDE FLIP — Carve a tight lateral barrel-roll past the spikes'),
    makeCue(-0.8, 1.9, -135.0, 'reverse', 'REVERSE VAULT — 360° vertical surge up to the high balcony'),
    makeCue(0.6, 5.6, -165.2, 'gainer', 'GAINER — Moon-kick forward across the roaring waterfall chasm'),
    makeCue(0.0, 5.4, -195.8, 'cork', 'CORK — Solar helix launch onto the Sky Perch Watchtower')
  ];

  const checkpoints = [
    makeCheckpointOn(s2, 0.0, -73.8),
    makeCheckpointOn(s4, 0.0, -144.8)
  ];

  const loreZones = [
    makeLoreZone({ id: 'ch1_lleona', z: -3.2, radius: 2.2, loreKey: 'seq1_lore_1' }),
    makeLoreZone({ id: 'ch1_el_call', z: -48.0, radius: 4.5, loreKey: 'seq1_lore_2' }),
    makeLoreZone({ id: 'ch1_ninety_steps', z: -148.0, radius: 4.5, loreKey: 'seq1_lore_3' }),
    makeLoreZone({ id: 'ch1_dawn_spire', z: -215.5, radius: 4.5, loreKey: 'seq1_lore_4' })
  ];

  return {
    id: 'dawn_canopy',
    index: 0,
    name: 'Chapter I: Sunlit Canopy Steps',
    shortName: 'Sunlit Steps',
    subtitle: 'Sunlit Jungle Terraces — Awaken the Seven Solar Shrines',
    theme: 'dawn',
    length: 258,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    crumblePlatforms,
    lintels,
    shrines,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    loreZones,
    viewpoint: {
      x: 0.0,
      y: s7.y,
      z: -231.0,
      perchZ: -233.8,
      hayX: 0.0,
      hayY: s8.y,
      hayZ: -245.0,
      hayW: 5.4,
      hayD: 5.8,
      synced: false
    }
  };
}

/* --------------------------------------------------------------------------
 * Chapter II: Jade Cascade Viaducts (Multi-Tier Arches & Crumbling Spans)
 * All 7 moves unlocked! Branching high/low viaducts, 3-slab crumbling span,
 * low archway lintels, twin waterfall Gainer chasm & Cork cascade
 * -------------------------------------------------------------------------- */
function buildEmeraldAqueduct() {
  // s0: Z [+2.0, -19.0]
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -8.5, w: 8.8, h: 14.0, d: 21.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 111 });
  // Gap s0 -> s1L = 11.8m (Kong Sluice Chasm)
  // s1L: Z [-30.8, -56.8]
  const s1L = makeSolid({ x: -1.0, y: -0.3, z: -43.8, w: 8.6, h: 14.0, d: 26.0, kind: 'arch_deck', moss: true, banner: null, niches: true, seed: 122 });
  // s1U: High-road Upper Aqueduct (+3.75m above s1L -> Reverse Vault gate; underside = 2.55m above s1L!)
  const s1U = makeSolid({ x: -1.0, y: 3.45, z: -48.3, w: 7.0, h: 1.2, d: 17.0, kind: 'arch_deck', moss: true, banner: 'crimson', niches: false, seed: 125 });
  // 3-slab Crumbling Aqueduct Span bridges s1L (-56.8) -> s2 (-83.8)
  // s2: Z [-83.8, -111.8]
  const s2 = makeSolid({ x: 1.0, y: 0.2, z: -97.8, w: 8.8, h: 14.0, d: 28.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 144 });
  // Gap s2 -> s3 = 12.5m (Twin Waterfall Gainer Gorge)
  // s3: Z [-124.3, -152.3]
  const s3 = makeSolid({ x: -0.6, y: -0.2, z: -138.3, w: 8.6, h: 14.0, d: 28.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 155 });
  // Gap s3 -> s4 = 2.0m horizontal, +3.75m vertical rise (Reverse Vault Cascade Terrace!)
  // s4: Z [-154.3, -176.3]
  const s4 = makeSolid({ x: 0.6, y: 3.55, z: -165.3, w: 8.4, h: 18.0, d: 22.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 166 });
  // Gap s4 -> s5 = 11.4m ascending (+1.45m rise -> Cork Cascade gate!)
  // s5: Z [-187.7, -196.9]
  const s5 = makeSolid({ x: 0.0, y: 5.0, z: -192.3, w: 8.6, h: 19.0, d: 9.2, kind: 'temple', moss: true, banner: null, niches: true, seed: 177 });
  // s6: Emerald Sky Spire Z [-196.9, -204.9]
  const s6 = makeSolid({ x: 0.0, y: 15.0, z: -200.9, w: 7.6, h: 29.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 188 });
  // s7: Canopy Bed Courtyard Z [-211.8, -229.8]
  const s7 = makeSolid({ x: 0.0, y: 2.5, z: -220.8, w: 12.6, h: 16.0, d: 18.0, kind: 'arch_deck', moss: true, banner: 'white', niches: true, seed: 199 });

  const solids = [s0, s1L, s1U, s2, s3, s4, s5, s6, s7];

  const crumblePlatforms = [
    makeCrumblePlatform({ x: -0.4, y: -0.15, z: -61.8, w: 4.6, h: 0.9, d: 4.2, seed: 2101 }),
    makeCrumblePlatform({ x: 0.5, y: 0.0, z: -69.8, w: 4.6, h: 0.9, d: 4.2, seed: 2102 }),
    makeCrumblePlatform({ x: 1.0, y: 0.15, z: -77.8, w: 4.6, h: 0.9, d: 4.2, seed: 2103 })
  ];

  const shrines = [];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -17.4, w: 3.8, h: 1.15, d: 1.25, kind: 'altar', preferred: ['kong'], cloth: true, seed: 21 }),
    makeVaultOn(s1L, { offsetX: 0.0, z: -36.2, w: 3.6, h: 1.2, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 22 }),
    makeVaultOn(s1U, { offsetX: 0.0, z: -48.5, w: 5.8, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 23 }),
    makeVaultOn(s2, { offsetX: 0.0, z: -109.8, w: 3.8, h: 1.15, d: 1.25, kind: 'altar', preferred: ['gainer', 'kong'], cloth: true, seed: 24 }),
    makeVaultOn(s3, { offsetX: 0.0, z: -150.2, w: 3.8, h: 1.2, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 25 }),
    makeVaultOn(s4, { offsetX: 0.0, z: -163.5, w: 7.0, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 26 }),
    makeVaultOn(s4, { offsetX: 0.0, z: -174.4, w: 3.8, h: 1.2, d: 1.25, kind: 'altar', preferred: ['cork'], cloth: true, seed: 27 })
  ];

  const lintels = [
    // Upper Aqueduct Thief Archway
    makeLintelOn(s1U, { offsetX: 0.0, z: -48.5, h: 1.15, d: 2.8, clearance: 2.55, preferred: ['thief'], seed: 401 }),
    // Side Flip Slalom Archway on s2
    makeLintelOn(s2, { offsetX: 0.0, z: -100.8, h: 1.15, d: 2.6, clearance: 2.55, preferred: ['sideflip'], seed: 402 }),
    // Low Cistern Archway over Briars on s3 (Front Flip)
    makeLintelOn(s3, { offsetX: 0.0, z: -136.5, h: 1.2, d: 3.0, clearance: 2.55, preferred: ['frontflip'], seed: 403 }),
    // Cascade Terrace Thief Rail Archway on s4
    makeLintelOn(s4, { offsetX: 0.0, z: -163.5, h: 1.15, d: 2.8, clearance: 2.55, preferred: ['thief'], seed: 404 })
  ];

  const beams = [
    // High-road bonus Crest stone perch extending from s1U over the crumbling gorge
    makeBeam({ x: -0.2, y: 3.45, z: -63.5, w: 4.0, h: 0.45, d: 3.8, kind: 'stone_ledge' }),
    // 4-step Spire Ascent timber stairs from s5 (y=5.0) to s6 (y=15.0) with clean non-overlapping Z stagger
    makeBeam({ x: 0.0, y: 7.1, z: -189.8, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 9.2, z: -192.0, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 11.3, z: -194.2, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 13.4, z: -196.4, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.6, y: 5.0, z: -194.2, w: 1.1, h: 11.2, d: 8.2, side: 'left' }),
    makeWall({ x: 4.6, y: 5.0, z: -194.2, w: 1.1, h: 11.2, d: 8.2, side: 'right' })
  ];

  const hazards = [
    // Lower aqueduct thorns beneath s1U ceiling (Front Flip / Thief low clearance)
    makeHazardOn(s1L, { offsetX: 0.0, z: -48.5, w: 7.2, h: 0.82, d: 2.2, kind: 'thorns' }),
    // Side Flip Spike Slalom on s2
    makeHazardOn(s2, { offsetX: -1.7, z: -93.2, w: 4.8, h: 0.82, d: 2.1, kind: 'spikes' }),
    makeHazardOn(s2, { offsetX: 1.7, z: -100.8, w: 4.8, h: 0.82, d: 2.1, kind: 'spikes' }),
    // Low-lintel thorns on s3
    makeHazardOn(s3, { offsetX: 0.0, z: -136.5, w: 7.4, h: 0.84, d: 2.3, kind: 'thorns' })
  ];

  const relics = [
    makeRelic('a_01', 0.0, 1.35, -9.5, 'feather'),
    makeRelic('a_02', -0.5, 2.5, -24.8, 'feather'),
    makeRelic('a_03', -1.0, 4.8, -44.5, 'crest'),
    makeRelic('a_04', -0.2, 4.9, -63.5, 'crest'),
    makeRelic('a_05', 0.5, 1.6, -69.8, 'feather'),
    makeRelic('a_06', 1.0, 2.2, -97.0, 'feather'),
    makeRelic('a_07', 0.2, 3.0, -118.0, 'crest'),
    makeRelic('a_08', -0.6, 1.9, -143.5, 'feather'),
    makeRelic('a_09', 0.6, 5.1, -169.0, 'feather'),
    makeRelic('a_10', 0.3, 6.8, -182.0, 'crest'),
    makeRelic('a_11', 0.0, 16.5, -200.9, 'crest'),
    makeRelic('a_12', 0.0, 9.2, -214.0, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.5, -4.5),
    makeBrazierOn(s0, 3.5, -4.5),
    makeBrazierOn(s1L, -3.4, -33.0),
    makeBrazierOn(s1U, 2.7, -42.5),
    makeBrazierOn(s2, -3.4, -87.0),
    makeBrazierOn(s2, 3.4, -106.5),
    makeBrazierOn(s3, -3.4, -128.0),
    makeBrazierOn(s3, 3.4, -147.0),
    makeBrazierOn(s4, -3.3, -158.0),
    makeBrazierOn(s4, 3.3, -171.0),
    makeBrazierOn(s6, -2.9, -200.9),
    makeBrazierOn(s6, 2.9, -200.9),
    makeBrazierOn(s7, -5.0, -226.0),
    makeBrazierOn(s7, 5.0, -226.0)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.0, y: 16.0, z: -24.8, w: 6.8, h: 31.0, side: 'left' }),
    makeWaterfall({ x: 11.0, y: 16.0, z: -24.8, w: 6.8, h: 31.0, side: 'right' }),
    makeWaterfall({ x: -11.5, y: 18.0, z: -118.0, w: 7.5, h: 33.0, side: 'left' }),
    makeWaterfall({ x: 11.5, y: 18.0, z: -118.0, w: 7.5, h: 33.0, side: 'right' }),
    makeWaterfall({ x: -11.0, y: 21.0, z: -210.5, w: 7.0, h: 35.0, side: 'left' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -13.0, 'kong', 'KONG VAULT — Launch across the emerald sluice chasm'),
    makeCue(-1.0, 1.4, -32.8, 'reverse', 'REVERSE VAULT — Spin skyward onto the upper aqueduct tier'),
    makeCue(-1.0, 5.1, -44.2, 'thief', 'THIEF VAULT — Glide razor-low beneath the viaduct arch'),
    makeCue(1.0, 2.1, -89.2, 'sideflip', 'SIDE FLIP — Barrel-tuck through the bronze spike slalom'),
    makeCue(1.0, 2.1, -106.0, 'gainer', 'GAINER — Soar across the twin waterfall gorge'),
    makeCue(-0.6, 1.6, -132.2, 'frontflip', 'FRONT FLIP — Tuck cleanly over briars under the low arch'),
    makeCue(0.6, 5.4, -170.2, 'cork', 'CORK — Solar helix twist up to the Emerald Spire')
  ];

  const checkpoints = [
    makeCheckpointOn(s2, 0.0, -86.2),
    makeCheckpointOn(s3, 0.0, -127.2)
  ];

  const loreZones = [
    makeLoreZone({ id: 'ch2_onyar_houses', z: -10.0, radius: 3.5, loreKey: 'seq2_lore_1' }),
    makeLoreZone({ id: 'ch2_crumbling_mortar', z: -62.0, radius: 4.5, loreKey: 'seq2_lore_2' }),
    makeLoreZone({ id: 'ch2_pont_eiffel', z: -92.0, radius: 4.5, loreKey: 'seq2_lore_3' }),
    makeLoreZone({ id: 'ch2_twin_cascades', z: -162.0, radius: 4.5, loreKey: 'seq2_lore_4' })
  ];

  return {
    id: 'emerald_aqueduct',
    index: 1,
    name: 'Chapter II: Jade Cascade Viaducts',
    shortName: 'Jade Viaducts',
    subtitle: 'Emerald Mist Arches — Crumbling Spans & Twin Waterfalls',
    theme: 'aqueduct',
    length: 234,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    crumblePlatforms,
    lintels,
    shrines,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    loreZones,
    viewpoint: {
      x: 0.0,
      y: s6.y,
      z: -204.9,
      perchZ: -207.7,
      hayX: 0.0,
      hayY: s7.y,
      hayZ: -219.5,
      hayW: 5.4,
      hayD: 5.8,
      synced: false
    }
  };
}

/* --------------------------------------------------------------------------
 * Chapter III: Amber Crown Spire (Torchlit Twilight Sky Citadel)
 * Master Gauntlet combining low obsidian archways, 4 crumbling slabs,
 * wide Kong/Gainer/Cork chasms, high 3.80m Reverse Balustrade & Crown Beacon
 * -------------------------------------------------------------------------- */
function buildCrimsonSanctum() {
  // s0: Z [+2.0, -24.0]
  const s0 = makeSolid({ x: 0.0, y: 0.0, z: -11.0, w: 9.2, h: 14.0, d: 26.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 211 });
  // Gap s0 -> s1 = 12.0m (Kong Abyss)
  // s1: Z [-36.0, -64.0]
  const s1 = makeSolid({ x: -1.0, y: 0.0, z: -50.0, w: 8.6, h: 15.0, d: 28.0, kind: 'ruin', moss: true, banner: 'white', niches: true, seed: 222 });
  // Crumble Slabs 0 & 1 bridge s1 (-64.0) -> s2 (-83.0)
  // s2: Z [-83.0, -103.0]
  const s2 = makeSolid({ x: 1.0, y: 1.5, z: -93.0, w: 8.6, h: 16.0, d: 20.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 233 });
  // Gap s2 -> s3 = 2.0m horizontal, +3.80m vertical rise (High Sanctum Balustrade — Reverse Vault gate!)
  // s3: Z [-105.0, -125.0]
  const s3 = makeSolid({ x: 0.0, y: 5.3, z: -115.0, w: 8.8, h: 20.0, d: 20.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 244 });
  // Gap s3 -> s4 = 13.0m (-0.8m drop -> Twilight Waterfall Gainer Chasm!)
  // s4: Z [-138.0, -160.0]
  const s4 = makeSolid({ x: -1.0, y: 4.5, z: -149.0, w: 8.4, h: 19.0, d: 22.0, kind: 'bridge', moss: true, banner: 'crimson', niches: true, seed: 255 });
  // Crumble Slabs 2 & 3 bridge s4 (-160.0) -> s5 (-179.0)
  // s5: Z [-179.0, -196.0]
  const s5 = makeSolid({ x: 0.0, y: 4.8, z: -187.5, w: 8.6, h: 19.0, d: 17.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 266 });
  // Gap s5 -> s6 = 11.8m ascending (+1.4m rise -> Final Cork Abyss!)
  // s6: Z [-207.8, -217.2]
  const s6 = makeSolid({ x: 0.0, y: 6.2, z: -212.5, w: 8.6, h: 21.0, d: 9.4, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 277 });
  // s7: Amber Crown Spire Z [-217.2, -225.2]
  const s7 = makeSolid({ x: 0.0, y: 16.5, z: -221.2, w: 7.6, h: 31.0, d: 8.0, kind: 'temple', moss: true, banner: 'crimson', niches: true, seed: 288 });
  // s8: Torchlit Canopy Courtyard Z [-232.5, -250.5]
  const s8 = makeSolid({ x: 0.0, y: 3.5, z: -241.5, w: 12.6, h: 18.0, d: 18.0, kind: 'temple', moss: true, banner: 'white', niches: true, seed: 299 });

  const solids = [s0, s1, s2, s3, s4, s5, s6, s7, s8];

  const crumblePlatforms = [
    makeCrumblePlatform({ x: 0.0, y: 0.6, z: -69.5, w: 4.4, h: 0.9, d: 4.0, seed: 3101 }),
    makeCrumblePlatform({ x: 1.0, y: 1.2, z: -77.0, w: 4.4, h: 0.9, d: 4.0, seed: 3102 }),
    makeCrumblePlatform({ x: -0.5, y: 4.5, z: -165.5, w: 4.4, h: 0.9, d: 3.8, seed: 3103 }),
    makeCrumblePlatform({ x: 0.0, y: 4.7, z: -173.0, w: 4.4, h: 0.9, d: 3.8, seed: 3104 })
  ];

  const shrines = [];

  const vaults = [
    makeVaultOn(s0, { offsetX: 0.0, z: -11.0, w: 7.6, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 31 }),
    makeVaultOn(s0, { offsetX: 0.0, z: -22.2, w: 3.8, h: 1.18, d: 1.25, kind: 'altar', preferred: ['kong'], cloth: true, seed: 32 }),
    makeVaultOn(s2, { offsetX: 0.0, z: -93.0, w: 7.2, h: 1.05, d: 1.15, kind: 'rail', preferred: ['thief'], cloth: true, seed: 33 }),
    makeVaultOn(s2, { offsetX: 0.0, z: -101.0, w: 3.8, h: 1.22, d: 1.25, kind: 'altar', preferred: ['reverse'], cloth: true, seed: 34 }),
    makeVaultOn(s5, { offsetX: 0.0, z: -194.2, w: 3.8, h: 1.2, d: 1.25, kind: 'altar', preferred: ['cork'], cloth: true, seed: 35 })
  ];

  const lintels = [
    makeLintelOn(s0, { offsetX: 0.0, z: -11.0, h: 1.2, d: 2.8, clearance: 2.55, preferred: ['thief'], seed: 501 }),
    makeLintelOn(s1, { offsetX: 0.0, z: -44.0, h: 1.2, d: 3.0, clearance: 2.55, preferred: ['frontflip'], seed: 502 }),
    makeLintelOn(s2, { offsetX: 0.0, z: -93.0, h: 1.2, d: 2.8, clearance: 2.55, preferred: ['thief'], seed: 503 }),
    makeLintelOn(s4, { offsetX: 0.0, z: -150.0, h: 1.2, d: 2.8, clearance: 2.55, preferred: ['sideflip', 'frontflip'], seed: 504 })
  ];

  const beams = [
    // Elevated High-Road Sun Crest balcony above s3 (reached via Reverse/Cork!)
    makeBeam({ x: 0.0, y: 8.3, z: -114.0, w: 5.2, h: 0.48, d: 4.4, kind: 'stone_ledge' }),
    // 4-step Grand Spire Ascent timber stairs from s6 (y=6.2) to s7 (y=16.5) with clean non-overlapping Z stagger
    makeBeam({ x: 0.0, y: 8.3, z: -209.8, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 10.4, z: -212.0, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 12.5, z: -214.2, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' }),
    makeBeam({ x: 0.0, y: 14.6, z: -216.4, w: 4.6, h: 0.42, d: 2.0, kind: 'timber' })
  ];

  const walls = [
    makeWall({ x: -4.7, y: 6.2, z: -214.5, w: 1.1, h: 11.5, d: 8.5, side: 'left' }),
    makeWall({ x: 4.7, y: 6.2, z: -214.5, w: 1.1, h: 11.5, d: 8.5, side: 'right' })
  ];

  const hazards = [
    // Obsidian thorn gauntlet under Lintel 1 (Front Flip)
    makeHazardOn(s1, { offsetX: 0.0, z: -44.0, w: 7.4, h: 0.84, d: 2.3, kind: 'thorns' }),
    // Side Flip Spike Slalom on s1
    makeHazardOn(s1, { offsetX: -1.7, z: -53.2, w: 4.8, h: 0.84, d: 2.1, kind: 'spikes' }),
    makeHazardOn(s1, { offsetX: 1.7, z: -60.0, w: 4.8, h: 0.84, d: 2.1, kind: 'spikes' }),
    // Low-lintel obsidian spikes on s4
    makeHazardOn(s4, { offsetX: 0.0, z: -150.0, w: 7.0, h: 0.84, d: 2.2, kind: 'spikes' })
  ];

  const relics = [
    makeRelic('s_01', 0.0, 1.35, -16.5, 'feather'),
    makeRelic('s_02', -0.5, 2.8, -30.0, 'feather'),
    makeRelic('s_03', -1.0, 2.2, -56.6, 'feather'),
    makeRelic('s_04', 0.5, 2.4, -73.2, 'feather'),
    makeRelic('s_05', 1.0, 3.0, -96.8, 'feather'),
    makeRelic('s_06', 0.0, 9.7, -114.0, 'crest'),
    makeRelic('s_07', -0.5, 7.6, -131.5, 'crest'),
    makeRelic('s_08', -1.0, 6.2, -155.5, 'feather'),
    makeRelic('s_09', -0.25, 6.1, -169.2, 'feather'),
    makeRelic('s_10', 0.0, 8.2, -201.8, 'crest'),
    makeRelic('s_11', 0.0, 18.0, -221.2, 'crest'),
    makeRelic('s_12', 0.0, 10.6, -234.5, 'feather')
  ];

  const braziers = [
    makeBrazierOn(s0, -3.7, -4.0),
    makeBrazierOn(s0, 3.7, -4.0),
    makeBrazierOn(s0, -3.7, -18.0),
    makeBrazierOn(s0, 3.7, -18.0),
    makeBrazierOn(s1, -3.4, -39.0),
    makeBrazierOn(s1, 3.4, -62.0),
    makeBrazierOn(s2, -3.4, -86.5),
    makeBrazierOn(s2, 3.4, -99.0),
    makeBrazierOn(s3, -3.4, -108.5),
    makeBrazierOn(s3, 3.4, -108.5),
    makeBrazierOn(s3, -3.4, -122.0),
    makeBrazierOn(s3, 3.4, -122.0),
    makeBrazierOn(s4, -3.3, -141.5),
    makeBrazierOn(s4, 3.3, -157.0),
    makeBrazierOn(s5, -3.4, -182.5),
    makeBrazierOn(s5, 3.4, -192.5),
    makeBrazierOn(s6, -3.4, -211.0),
    makeBrazierOn(s6, 3.4, -211.0),
    makeBrazierOn(s7, -2.9, -221.2),
    makeBrazierOn(s7, 2.9, -221.2),
    makeBrazierOn(s8, -5.0, -246.5),
    makeBrazierOn(s8, 5.0, -246.5)
  ];

  const waterfalls = [
    makeWaterfall({ x: -11.5, y: 19.0, z: -131.5, w: 7.2, h: 34.0, side: 'left' }),
    makeWaterfall({ x: 11.5, y: 20.0, z: -231.0, w: 7.0, h: 35.0, side: 'right' })
  ];

  const cues = [
    makeCue(0.0, 1.9, -6.5, 'thief', 'THIEF VAULT — Blitz beneath the torchlit obsidian archway'),
    makeCue(0.0, 1.9, -18.2, 'kong', 'KONG VAULT — Catapult across the twilight abyss'),
    makeCue(-1.0, 1.9, -39.8, 'frontflip', 'FRONT FLIP — Tuck cleanly over briars under the low arch'),
    makeCue(-1.0, 1.9, -49.5, 'sideflip', 'SIDE FLIP — Weave cleanly through the obsidian spike lane'),
    makeCue(1.0, 3.4, -97.5, 'reverse', 'REVERSE VAULT — 360° boost up to the high crown balustrade'),
    makeCue(0.0, 7.2, -121.0, 'gainer', 'GAINER — Moon-kick across the twilight waterfall chasm'),
    makeCue(0.0, 6.7, -189.8, 'cork', 'CORK — Solar helix launch to the Amber Crown Spire')
  ];

  const checkpoints = [
    makeCheckpointOn(s2, 0.0, -86.0),
    makeCheckpointOn(s4, 0.0, -141.0)
  ];

  const loreZones = [
    makeLoreZone({ id: 'ch3_old_arches', z: -14.0, radius: 3.5, loreKey: 'seq3_lore_1' }),
    makeLoreZone({ id: 'ch3_muralles', z: -112.0, radius: 4.5, loreKey: 'seq3_lore_2' }),
    makeLoreZone({ id: 'ch3_les_mosques', z: -152.0, radius: 4.5, loreKey: 'seq3_lore_3' }),
    makeLoreZone({ id: 'ch3_bell_spire', z: -210.0, radius: 4.5, loreKey: 'seq3_lore_4' })
  ];

  return {
    id: 'crimson_sanctum',
    index: 2,
    name: 'Chapter III: Amber Crown Spire',
    shortName: 'Crown Spire',
    subtitle: 'Torchlit Sky Citadel — Rekindle the Crown Beacon',
    theme: 'sanctum',
    length: 254,
    abyssY: CFG.ABYSS_Y,
    spawn: { x: 0.0, y: s0.y, z: 0.0 },
    solids,
    crumblePlatforms,
    lintels,
    shrines,
    vaults,
    beams,
    walls,
    hazards,
    relics,
    braziers,
    waterfalls,
    cues,
    checkpoints,
    loreZones,
    viewpoint: {
      x: 0.0,
      y: s7.y,
      z: -225.2,
      perchZ: -228.0,
      hayX: 0.0,
      hayY: s8.y,
      hayZ: -240.0,
      hayW: 5.6,
      hayD: 6.0,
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
 * Mathematical 3D Reachability, Low-Lintel & Flush-Placement Validator
 * -------------------------------------------------------------------------- */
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
  const mantleAllowance = CFG.LEDGE_GRAB_RANGE;
  const stdMaxHeight = (CFG.JUMP_VEL * CFG.JUMP_VEL) / (2 * g);
  const parkourMaxHeight = (MOVES.reverse.vaultBonusVy * MOVES.reverse.vaultBonusVy) / (2 * g);

  // 0. Global 7-move roster verification (ZERO backflip!)
  if (MOVE_ORDER.includes('backflip') || Object.prototype.hasOwnProperty.call(MOVES, 'backflip')) {
    errors.push('Config still contains removed move "backflip"');
  }
  if (MOVE_ORDER.length !== 7) {
    errors.push(`Expected 7 moves in MOVE_ORDER, found ${MOVE_ORDER.length}`);
  }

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

    // 2. Vaults flush on solids & valid move IDs (zero backflip)
    for (let vi = 0; vi < lvl.vaults.length; vi++) {
      const v = lvl.vaults[vi];
      if (!findSupportingSolid(lvl.solids, v.x, v.y, v.z, v.w / 2, v.d / 2)) {
        errors.push(`${tag}: vault[${vi}] at (${v.x}, ${v.y}, ${v.z}) is not flush inside a solid`);
      }
      if (v.h < 1.0 || v.h > 1.4) {
        errors.push(`${tag}: vault[${vi}] height ${v.h}m outside [1.0, 1.4]m`);
      }
      for (const mId of v.preferred) {
        if (mId === 'backflip' || !MOVES[mId]) {
          errors.push(`${tag}: vault[${vi}] invalid preferred move "${mId}"`);
        }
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

    // 4. Shrines flush on solids + Sequence I progressive 7-shrine check
    const shrines = Array.isArray(lvl.shrines) ? lvl.shrines : [];
    for (let si = 0; si < shrines.length; si++) {
      const sh = shrines[si];
      if (!findSupportingSolid(lvl.solids, sh.x, sh.y, sh.z, 0.5, 0.5)) {
        errors.push(`${tag}: shrine[${si}] (${sh.id}) at (${sh.x}, ${sh.y}, ${sh.z}) is not flush inside a solid`);
      }
      if (sh.moveId === 'backflip' || !MOVES[sh.moveId]) {
        errors.push(`${tag}: shrine[${si}] references invalid moveId "${sh.moveId}"`);
      }
    }
    if (li === 0) {
      const seq1Order = shrines.map((s) => s.moveId);
      if (seq1Order.length !== 7 || seq1Order.some((m, idx) => m !== SEQ1_SHRINE_ORDER[idx])) {
        errors.push(`${tag}: Chapter I shrines must unlock in order [${SEQ1_SHRINE_ORDER.join(' -> ')}], got [${seq1Order.join(' -> ')}]`);
      }
    }

    // 5. Crumbling ancient stone slabs check
    const crumbles = Array.isArray(lvl.crumblePlatforms) ? lvl.crumblePlatforms : [];
    if (crumbles.length < 2) {
      errors.push(`${tag}: expected at least 2 crumblePlatforms, found ${crumbles.length}`);
    }
    for (let ci = 0; ci < crumbles.length; ci++) {
      const cp = crumbles[ci];
      if (cp.w < 2.4 || cp.d < 2.2 || cp.h < 0.5) {
        errors.push(`${tag}: crumblePlatform[${ci}] has invalid dimensions (${cp.w}x${cp.h}x${cp.d})`);
      }
      if (cp.state !== 'intact') {
        errors.push(`${tag}: crumblePlatform[${ci}] initial state must be "intact"`);
      }
    }

    // 6. Low 3D Stone Archway Lintels check (blocks plain Jump, permits Thief/Frontflip/Sideflip!)
    const lintels = Array.isArray(lvl.lintels) ? lvl.lintels : [];
    if (lintels.length < 2) {
      errors.push(`${tag}: expected at least 2 low archway lintels, found ${lintels.length}`);
    }
    const plainJumpPeakHead = stdMaxHeight + CFG.PLAYER_HEIGHT;
    const thiefPeakHead = ((MOVES.thief.vaultBonusVy * MOVES.thief.vaultBonusVy) / (2 * g)) + 0.2 + MOVES.thief.effHeight;
    const frontflipPeakHead = ((MOVES.frontflip.vy * MOVES.frontflip.vy) / (2 * g)) + MOVES.frontflip.effHeight;
    const sideflipPeakHead = ((MOVES.sideflip.vy * MOVES.sideflip.vy) / (2 * g)) + MOVES.sideflip.effHeight;

    for (let lni = 0; lni < lintels.length; lni++) {
      const ln = lintels[lni];
      if (!findSupportingSolid(lvl.solids, ln.x, ln.floorY, ln.z, ln.w * 0.48, ln.d * 0.45)) {
        errors.push(`${tag}: lintel[${lni}] at (${ln.x}, ${ln.floorY}, ${ln.z}) does not anchor cleanly on a solid`);
      }
      const computedBottom = ln.y - ln.h;
      if (Math.abs(computedBottom - ln.bottomY) > 0.02) {
        errors.push(`${tag}: lintel[${lni}] y - h (${computedBottom.toFixed(2)}) !== bottomY (${ln.bottomY.toFixed(2)})`);
      }
      const clearance = ln.bottomY - ln.floorY;
      if (clearance < CFG.PLAYER_HEIGHT + 0.4) {
        errors.push(`${tag}: lintel[${lni}] clearance ${clearance.toFixed(2)}m too low for standing walk`);
      }
      if (clearance >= plainJumpPeakHead - 0.5) {
        errors.push(`${tag}: lintel[${lni}] clearance ${clearance.toFixed(2)}m does NOT block plain Jump (peak head ${plainJumpPeakHead.toFixed(2)}m)`);
      }
      if (thiefPeakHead > clearance || frontflipPeakHead > clearance || sideflipPeakHead > clearance) {
        errors.push(`${tag}: lintel[${lni}] clearance ${clearance.toFixed(2)}m too tight for Thief (${thiefPeakHead.toFixed(2)}m) / FrontFlip (${frontflipPeakHead.toFixed(2)}m) / SideFlip (${sideflipPeakHead.toFixed(2)}m)`);
      }
      for (const mId of ln.preferred || []) {
        if (mId === 'backflip' || !MOVES[mId]) {
          errors.push(`${tag}: lintel[${lni}] invalid preferred move "${mId}"`);
        }
      }
    }

    // 7. Braziers flush on solids
    for (let bi = 0; bi < lvl.braziers.length; bi++) {
      const br = lvl.braziers[bi];
      if (!findSupportingSolid(lvl.solids, br.x, br.y, br.z, 0.25, 0.25)) {
        errors.push(`${tag}: brazier[${bi}] at (${br.x}, ${br.y}, ${br.z}) is not flush inside a solid`);
      }
    }

    // 8. Checkpoints flush on solids
    for (let ci = 0; ci < lvl.checkpoints.length; ci++) {
      const cp = lvl.checkpoints[ci];
      if (!findSupportingSolid(lvl.solids, cp.x, cp.y, cp.z, 0.5, 0.5)) {
        errors.push(`${tag}: checkpoint[${ci}] at (${cp.x}, ${cp.y}, ${cp.z}) is not flush inside a solid`);
      }
    }

    // 8b. Spatial landmark loreZones check
    const loreZones = Array.isArray(lvl.loreZones) ? lvl.loreZones : [];
    if (loreZones.length !== 4) {
      errors.push(`${tag}: expected 4 spatial loreZones, found ${loreZones.length}`);
    }
    for (let lzi = 0; lzi < loreZones.length; lzi++) {
      const lz = loreZones[lzi];
      if (!lz.id || !lz.loreKey || typeof lz.z !== 'number' || !(lz.radius > 0)) {
        errors.push(`${tag}: loreZone[${lzi}] missing id/loreKey/z/radius`);
      }
      if (lz.triggered !== false) {
        errors.push(`${tag}: loreZone[${lzi}] (${lz.id}) must start with triggered === false`);
      }
    }

    // 9. Cues reference valid moves (0 backflip) & have no duplicate [key] brackets
    for (let qi = 0; qi < lvl.cues.length; qi++) {
      const cue = lvl.cues[qi];
      if (cue.moveId === 'backflip' || !MOVES[cue.moveId]) {
        errors.push(`${tag}: cue[${qi}] references invalid moveId "${cue.moveId}"`);
      }
      if (/\[[1-8qzxkrgct]\]/i.test(cue.text)) {
        errors.push(`${tag}: cue[${qi}] contains duplicate [key] bracket in text: "${cue.text}"`);
      }
    }

    // 10. Viewpoint perch & Hay Bed placement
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
      errors.push(`${tag}: viewpoint Canopy Plunge forward Z distance ${leapDistZ.toFixed(2)}m outside [9, 15]m`);
    }
    if (leapDropY < 9.0 || leapDropY > 14.0) {
      errors.push(`${tag}: viewpoint Canopy Plunge vertical drop ${leapDropY.toFixed(2)}m outside [9, 14]m`);
    }

    // 11. Full 3D BFS Reachability across solids + beams + crumblePlatforms
    const surfaces = [
      ...lvl.solids.map((s, i) => ({ ...s, surfType: 'solid', idx: i })),
      ...lvl.beams.map((b, i) => ({ ...b, surfType: 'beam', idx: i })),
      ...crumbles.map((c, i) => ({ ...c, surfType: 'crumble', idx: i }))
    ];

    const startNode = spawnSupport ? spawnSupport.index : -1;
    const spireNode = spireSupport ? spireSupport.index : -1;

    function canTraverse(a, b, allowParkour) {
      const gap = surfaceGap(a, b);
      // Effective dy reduced by 3D auto-ledge mantle (0.85m)
      const effDy = gap.dy - mantleAllowance;
      // Plain Jump (even at full sprint + coyote allowance)
      const stdReach = ballisticReach(CFG.SPRINT_SPEED, CFG.JUMP_VEL, effDy, g);
      if (stdReach >= 0 && gap.horiz <= stdReach + 0.55) {
        return true;
      }
      if (!allowParkour) return false;

      // 7-Move Parkour Reach Envelopes (NO backflip!)
      const candidates = [
        { speed: MOVES.kong.vaultBonusSpeed, vy: MOVES.kong.vaultBonusVy },
        { speed: MOVES.gainer.speed, vy: MOVES.gainer.vy },
        { speed: MOVES.cork.vaultBonusSpeed, vy: MOVES.cork.vaultBonusVy },
        { speed: MOVES.cork.speed, vy: MOVES.cork.vy },
        { speed: MOVES.reverse.vaultBonusSpeed, vy: MOVES.reverse.vaultBonusVy },
        { speed: MOVES.reverse.speed, vy: MOVES.reverse.vy },
        { speed: MOVES.frontflip.speed, vy: MOVES.frontflip.vy },
        { speed: MOVES.sideflip.speed, vy: MOVES.sideflip.vy },
        { speed: MOVES.thief.vaultBonusSpeed, vy: MOVES.thief.vaultBonusVy }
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
    }
    if (reachableStd) {
      errors.push(`${tag}: viewpoint spire is reachable with plain Jump alone — must require parkour moves!`);
    }

    // 12. Verify Canopy Plunge ballistic arc from perch reaches landing bed
    const leapReach = ballisticReach(CFG.RUN_SPEED, 4.5, -leapDropY, g);
    if (leapReach < leapDistZ - vp.hayD / 2) {
      errors.push(`${tag}: Canopy Plunge dive reach (${leapReach.toFixed(2)}m) too short for landing bed (${leapDistZ.toFixed(2)}m)`);
    }

    stats.push({
      id: lvl.id,
      theme: lvl.theme,
      solids: lvl.solids.length,
      crumblePlatforms: crumbles.length,
      lintels: lintels.length,
      shrines: shrines.length,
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
