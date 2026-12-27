// Animus 3D HUD, Title Screen, Codex/Pause & Sequence Synchronized Overlays
// for "Creed of the Canopy 3D: Babuino" — ES Module, zero external URLs, zero emojis.

import { CFG, MOVE_ORDER, MOVES } from './config.js';
import { LEVELS } from './levels.js';
import { BaboonSprites } from './sprites.js';

const DEFAULT_ORDER = [
  'backflip',
  'frontflip',
  'sideflip',
  'kong',
  'reverse',
  'gainer',
  'cork',
  'thief'
];

const FALLBACK_MOVES = {
  backflip: { id: 'backflip', name: 'Backflip', creedTitle: 'Shadow Recoil', key: '1', altKey: 'Q', category: 'flip', description: 'High vertical backward somersault to scale ledges.' },
  frontflip: { id: 'frontflip', name: 'Front Flip', creedTitle: 'Forward Vault', key: '2', altKey: 'Z', category: 'flip', description: 'Speed-preserving forward somersault over low thorns.' },
  sideflip: { id: 'sideflip', name: 'Side Flip', creedTitle: 'Canopy Barrel', key: '3', altKey: 'X', category: 'flip', description: 'Compact sideways tuck to slip past tight hazards.' },
  kong: { id: 'kong', name: 'Kong', creedTitle: 'Primate Surge', key: '4', altKey: 'K', category: 'vault', description: 'Explosive hands-first dive vault across wide chasms.' },
  reverse: { id: 'reverse', name: 'Reverse', creedTitle: 'Crimson Turn', key: '5', altKey: 'R', category: 'vault', description: '360 backward-spin vault with high upward lift.' },
  gainer: { id: 'gainer', name: 'Gainer', creedTitle: 'Moon Arc', key: '6', altKey: 'G', category: 'trick', description: 'Forward-traveling backflip across grand temple gaps.' },
  cork: { id: 'cork', name: 'Cork', creedTitle: 'Eagle Helix', key: '7', altKey: 'C', category: 'trick', description: 'Twisting off-axis aerial with peak hangtime & sync.' },
  thief: { id: 'thief', name: 'Thief', creedTitle: 'Phantom Glide', key: '8', altKey: 'T', category: 'vault', description: 'Legs-first speed vault preserving maximum ground flow.' }
};

const SHORT_NAMES = {
  backflip: 'Backflip',
  frontflip: 'Front Flip',
  sideflip: 'Side Flip',
  kong: 'Kong',
  reverse: 'Reverse',
  gainer: 'Gainer',
  cork: 'Cork',
  thief: 'Thief'
};

const VAULT_MOVE_IDS = { kong: true, reverse: true, thief: true };

const FALLBACK_LEVELS = [
  { index: 0, name: 'Sequence I: Dawn of the Canopy', subtitle: 'Sunlit Mayan treetops & ancient stonework', theme: 'dawn' },
  { index: 1, name: 'Sequence II: Emerald Aqueduct', subtitle: 'Cascading waterfalls & soaring stone arches', theme: 'aqueduct' },
  { index: 2, name: 'Sequence III: Crimson Eagle Sanctum', subtitle: 'Torchlit twilight citadel & grand Eagle Spire', theme: 'sanctum' }
];

const ROMANS = ['I', 'II', 'III', 'IV', 'V'];

const THEME_LABELS = {
  dawn: 'Dawn Canopy',
  aqueduct: 'Emerald Aqueduct',
  sanctum: 'Crimson Sanctum'
};

// Crisp inline SVG icons (zero emojis)
function fallbackCrestSvg() {
  return (
    '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
    '<path d="M32 4 L52 54 L41 54 L32 30 L23 54 L12 54 Z" stroke="currentColor" stroke-width="2.6" fill="rgba(230,184,92,0.16)"/>' +
    '<path d="M22 44 L32 36 L42 44 L32 58 Z" fill="#c92a2a" stroke="currentColor" stroke-width="1.6"/>' +
    '<circle cx="32" cy="20" r="3" fill="currentColor"/>' +
    '</svg>'
  );
}

function fallbackFeatherSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M19 4 C13 4 8 8.5 6.5 15 L4 20 L6.5 18.5 C12.5 18 18.5 13 19 4 Z" stroke="currentColor" stroke-width="1.8" fill="rgba(230,184,92,0.28)"/>' +
    '<path d="M5 19 L16 8" stroke="currentColor" stroke-width="1.4"/>' +
    '</svg>'
  );
}

function fallbackEagleSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M2 10 L9 12 L12 6 L15 12 L22 10 L16 15 L12 19 L8 15 Z" stroke="currentColor" stroke-width="1.7" fill="rgba(75,227,255,0.18)"/>' +
    '</svg>'
  );
}

function fallbackMoveSvg() {
  return (
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
    '<polygon points="16,4 28,16 16,28 4,16" stroke="currentColor" stroke-width="1.8" fill="rgba(244,239,230,0.1)"/>' +
    '<circle cx="16" cy="16" r="3" fill="currentColor"/>' +
    '</svg>'
  );
}

function fallbackCameraSvg(mode) {
  if (mode === 'side') {
    // Crisp side-profile diorama camera frame + horizontal track rail
    return (
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="3" y="6" width="12.5" height="9.5" rx="1.5" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M15.5 9.2 L21 6.8 V14.8 L15.5 12.4 Z" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4 19 H20 M17.5 16.8 L20 19 L17.5 21.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/>' +
      '</svg>'
    );
  }
  // Crisp 3D third-person chase camera perspective frustum
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M5 7.5 L12 4 L19 7.5 L12 11 Z" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.14"/>' +
    '<path d="M5 7.5 V15.5 L12 19.5 L19 15.5 V7.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M12 11 V19.5" stroke="currentColor" stroke-width="1.5"/>' +
    '<circle cx="12" cy="7.5" r="1.4" fill="currentColor"/>' +
    '</svg>'
  );
}

function soundOnSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.18"/>' +
    '<path d="M16.5 8.5 C18.2 10.2 18.2 13.8 16.5 15.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
    '<path d="M19 6 C21.8 9.2 21.8 14.8 19 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
    '</svg>'
  );
}

function soundOffSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.14"/>' +
    '<path d="M16.5 9 L21.5 15 M21.5 9 L16.5 15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
    '</svg>'
  );
}

function pauseCodexSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="6" y="5" width="4" height="14" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.22"/>' +
    '<rect x="14" y="5" width="4" height="14" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.22"/>' +
    '</svg>'
  );
}

function rotateLandscapeSvg() {
  return (
    '<svg viewBox="0 0 88 64" fill="none" aria-hidden="true">' +
    // Portrait ghost outline
    '<rect x="10" y="10" width="22" height="40" rx="3.5" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.6" stroke-dasharray="3 2.5"/>' +
    // Curved clockwise rotation arrow
    '<path d="M36 14 C48 11 58 17 61 27" stroke="#4be3ff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M55.5 24.5 L61.5 28.5 L64.5 22" stroke="#4be3ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    // Target landscape handheld frame
    '<rect x="34" y="29" width="44" height="25" rx="3.5" stroke="currentColor" stroke-width="2" fill="rgba(230,184,92,0.14)"/>' +
    '<circle cx="42" cy="43.5" r="4.2" stroke="#4be3ff" stroke-width="1.4" fill="rgba(75,227,255,0.2)"/>' +
    '<circle cx="69" cy="40.5" r="2" fill="currentColor"/>' +
    '<circle cx="64" cy="45.5" r="2" fill="#e6b85c"/>' +
    '<polygon points="56,35 59,38 56,41 53,38" fill="#c92a2a"/>' +
    '</svg>'
  );
}

function getMoveOrder() {
  return Array.isArray(MOVE_ORDER) && MOVE_ORDER.length ? MOVE_ORDER : DEFAULT_ORDER;
}

function getMoveDef(id) {
  if (MOVES && MOVES[id]) return MOVES[id];
  return FALLBACK_MOVES[id] || { id, name: id, key: '', altKey: '', category: 'trick', description: '' };
}

function getLevels() {
  return Array.isArray(LEVELS) && LEVELS.length ? LEVELS : FALLBACK_LEVELS;
}

function spriteSvg(fnName, arg, fallbackFn) {
  try {
    if (BaboonSprites && typeof BaboonSprites[fnName] === 'function') {
      const svg = arg !== undefined ? BaboonSprites[fnName](arg) : BaboonSprites[fnName]();
      if (typeof svg === 'string' && svg.indexOf('<svg') !== -1) {
        return svg;
      }
    }
  } catch (_e) {}
  return fallbackFn(arg);
}

function cameraSvg(mode) {
  try {
    if (BaboonSprites) {
      const fn = BaboonSprites.getCameraSvg || BaboonSprites.getCameraIconSvg;
      if (typeof fn === 'function') {
        const svg = fn(mode);
        if (typeof svg === 'string' && svg.indexOf('<svg') !== -1) {
          return svg;
        }
      }
    }
  } catch (_e) {}
  return fallbackCameraSvg(mode);
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatScore(n) {
  const val = Math.max(0, Math.round(Number(n) || 0));
  return val.toLocaleString('en-US');
}

function hasMastered(masteredSource, moveId) {
  if (!masteredSource) return false;
  if (typeof masteredSource.has === 'function') return masteredSource.has(moveId);
  if (Array.isArray(masteredSource)) return masteredSource.indexOf(moveId) !== -1;
  return !!masteredSource[moveId];
}

function countMastered(masteredSource, order) {
  let count = 0;
  for (let i = 0; i < order.length; i++) {
    if (hasMastered(masteredSource, order[i])) count++;
  }
  return count;
}

function computeGrade(stats, masteredCount) {
  if (stats && typeof stats.grade === 'string' && stats.grade) return stats.grade;
  const relicsTotal = (stats && stats.relicsTotal) || 0;
  const relicsCollected = (stats && stats.relicsCollected) || 0;
  const ratio = relicsTotal > 0 ? relicsCollected / relicsTotal : 1;
  const score = (stats && stats.score) || 0;
  const maxCombo = (stats && stats.maxCombo) || 0;
  const pts = masteredCount * 12 + ratio * 24 + Math.min(25, score / 250) + Math.min(15, maxCombo * 2);
  if (masteredCount >= 6 || pts >= 92) return 'S';
  if (masteredCount >= 4 || pts >= 62) return 'A';
  return 'B';
}

function normalizeAccent(accent) {
  if (!accent) return 'gold';
  const s = String(accent).toLowerCase();
  if (s === 'cyan' || s === 'crimson' || s === 'gold' || s === 'ivory') return s;
  if (s.indexOf('4be3') !== -1 || s.indexOf('38f6') !== -1 || s.indexOf('00e') !== -1 || s.indexOf('cyan') !== -1) return 'cyan';
  if (s.indexOf('c92a') !== -1 || s.indexOf('ef4') !== -1 || s.indexOf('ff33') !== -1 || s.indexOf('red') !== -1) return 'crimson';
  return 'gold';
}

function shortLevelCardTitle(lvl, idx) {
  const roman = ROMANS[idx] || String(idx + 1);
  const themeLabel = THEME_LABELS[lvl.theme] || '';
  if (themeLabel) return roman + ' · ' + themeLabel;
  const raw = String(lvl.name || ('Sequence ' + roman));
  return raw.replace(/^Sequence\s+[IVX]+:\s*/i, roman + ' · ');
}

export class HUD {
  constructor(rootEl, callbacks) {
    this._root = rootEl || (typeof document !== 'undefined' ? document.getElementById('hud-root') : null);
    this._cb = callbacks || {};
    this._screen = 'title';
    this._selectedLevel = 0;
    this._calloutHideTimer = null;
    this._calloutFadeTimer = null;
    this._lastState = null;

    // Independent multi-touch 360° virtual joystick state
    this._joyPointerId = null;
    this._joyCenter = { x: 0, y: 0, radius: 38 };
    this._joyVec = { x: 0, y: 0 };
    this._joyFallbackDirs = { left: false, right: false, forward: false, back: false };
    this._rotateDismissed = false;

    // Diff cache so update(state) never thrashes the DOM at 60fps
    this._prev = {
      health: -1,
      maxHealth: -1,
      levelIndex: -1,
      seqTitle: '',
      relicsText: '',
      masteryCount: -1,
      score: -1,
      combo: -1,
      multText: '',
      comboPct: -1,
      eagleVision: null,
      cameraMode: '',
      muted: null,
      activeMove: '',
      nearVault: false,
      nearViewpoint: false,
      promptKey: '',
      masteredMask: -1
    };

    this._el = {};
    this._medallions = {};

    if (this._root && typeof document !== 'undefined') {
      this._buildDOM();
      this.showScreen('title', { levelIndex: 0 });
    }
  }

  _buildDOM() {
    const order = getMoveOrder();
    const levels = getLevels();
    const titleCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const pauseCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const completeCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const featherSvg = spriteSvg('getFeatherSvg', undefined, fallbackFeatherSvg);
    const eagleSvg = spriteSvg('getEagleSvg', undefined, fallbackEagleSvg);
    const camChaseSvg = cameraSvg('chase');

    // Build 8-move ribbon medallions, showcase strip, codex, and victory mastery grid
    let ribbonHtml = '';
    let showcaseHtml = '';
    let codexHtml = '';
    let victoryMasteryHtml = '';

    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const def = getMoveDef(id);
      const shortName = SHORT_NAMES[id] || def.name || id;
      const keyText = escapeHtml(def.key || String(i + 1));
      const altText = def.altKey ? ' / ' + escapeHtml(def.altKey) : '';
      const moveIcon = spriteSvg('getMoveIconSvg', id, fallbackMoveSvg);

      ribbonHtml +=
        '<button type="button" class="ac-medallion" data-move-id="' + escapeHtml(id) + '" aria-label="' + escapeHtml(shortName) + ' (Key ' + keyText + ')">' +
          '<span class="ac-medallion-inner">' +
            '<span class="ac-medallion-key">' + keyText + '</span>' +
            '<span class="ac-medallion-pip" aria-hidden="true"></span>' +
            '<span class="ac-medallion-icon">' + moveIcon + '</span>' +
            '<span class="ac-medallion-name">' + escapeHtml(shortName) + '</span>' +
          '</span>' +
        '</button>';

      showcaseHtml +=
        '<div class="ac-showcase-item">' +
          '<span class="ac-showcase-icon">' + moveIcon + '</span>' +
          '<span class="ac-showcase-name">' + escapeHtml(shortName) + '</span>' +
          '<span class="ac-showcase-key">' + keyText + altText + '</span>' +
        '</div>';

      codexHtml +=
        '<div class="ac-codex-item" data-codex-move="' + escapeHtml(id) + '">' +
          '<span class="ac-codex-icon">' + moveIcon + '</span>' +
          '<div class="ac-codex-info">' +
            '<div class="ac-codex-row">' +
              '<span class="ac-codex-name">' + escapeHtml(shortName) + '</span>' +
              '<span class="ac-codex-keys">[' + keyText + altText + ']</span>' +
            '</div>' +
            '<div class="ac-codex-desc">' + escapeHtml(def.description || def.creedTitle || '') + '</div>' +
          '</div>' +
        '</div>';

      victoryMasteryHtml +=
        '<div class="ac-mastery-tile" data-victory-move="' + escapeHtml(id) + '">' +
          '<span class="ac-mastery-tile-icon">' + moveIcon + '</span>' +
          '<div class="ac-mastery-tile-meta">' +
            '<span class="ac-mastery-tile-name">' + escapeHtml(shortName) + '</span>' +
            '<span class="ac-mastery-tile-state">Unperformed</span>' +
          '</div>' +
        '</div>';
    }

    // Build 3 sequence selector cards + pause mini-switcher
    let seqCardsHtml = '';
    let seqSwitchHtml = '';
    for (let s = 0; s < levels.length; s++) {
      const lv = levels[s];
      const roman = ROMANS[s] || String(s + 1);
      const cardTitle = shortLevelCardTitle(lv, s);
      const themeTag = THEME_LABELS[lv.theme] || 'Sequence';
      const selectedCls = s === this._selectedLevel ? ' is-selected' : '';

      seqCardsHtml +=
        '<button type="button" class="ac-seq-card' + selectedCls + '" data-seq-idx="' + s + '" aria-pressed="' + (s === this._selectedLevel ? 'true' : 'false') + '">' +
          '<span class="ac-seq-card-inner">' +
            '<span class="ac-seq-head">' +
              '<span class="ac-seq-roman">SEQUENCE ' + escapeHtml(roman) + '</span>' +
              '<span class="ac-seq-tag">' + escapeHtml(themeTag) + '</span>' +
            '</span>' +
            '<span class="ac-seq-name">' + escapeHtml(cardTitle) + '</span>' +
            '<span class="ac-seq-desc">' + escapeHtml(lv.subtitle || '') + '</span>' +
          '</span>' +
        '</button>';

      seqSwitchHtml +=
        '<button type="button" class="ac-mini-seq-btn" data-switch-seq="' + s + '">' +
          escapeHtml(cardTitle) +
        '</button>';
    }

    // 5 Rhombic Sync Diamonds
    let syncPipsHtml = '';
    for (let d = 0; d < 5; d++) {
      syncPipsHtml += '<span class="ac-sync-pip is-filled" data-pip-idx="' + d + '" aria-hidden="true"></span>';
    }

    this._root.innerHTML =
      // ==================== IN-GAME HUD LAYER ====================
      '<div class="ac-hud-layer is-dimmed" data-layer="hud">' +
        '<header class="ac-hud-top">' +
          // Top-Left: Sync Diamonds + Sequence + Feathers + 8/8 Mastery
          '<div class="ac-bevel ac-status-panel">' +
            '<div class="ac-bevel-body ac-status-inner">' +
              '<div class="ac-status-top-row">' +
                '<div class="ac-sync-wrap">' +
                  '<span class="ac-sync-label">SYNC</span>' +
                  '<div class="ac-sync-diamonds" data-ref="syncDiamonds" role="img" aria-label="Animus Sync 5 of 5">' +
                    syncPipsHtml +
                  '</div>' +
                '</div>' +
                '<span class="ac-seq-label" data-ref="seqLabel">SEQ I · DAWN CANOPY</span>' +
              '</div>' +
              '<div class="ac-status-bottom-row">' +
                '<span class="ac-metric-chip" title="Golden Eagle Feathers">' +
                  '<span class="ac-chip-icon">' + featherSvg + '</span>' +
                  '<span data-ref="relicsCount">0 / 0</span>' +
                '</span>' +
                '<span class="ac-metric-chip ac-mastery-chip" data-ref="masteryChip">' +
                  '<span class="ac-mastery-diamond" aria-hidden="true"></span>' +
                  '<span data-ref="masteryCount">0/8 MOVES</span>' +
                '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          // Top-Right: Flow Score + Combo + 4 Compact Action Buttons (TAB Cam, E Eagle Vision, M Mute, P Codex)
          '<div class="ac-right-cluster">' +
            '<div class="ac-bevel ac-score-panel">' +
              '<div class="ac-bevel-body ac-score-inner">' +
                '<div class="ac-score-block">' +
                  '<span class="ac-score-kicker">FLOW SCORE</span>' +
                  '<span class="ac-score-val" data-ref="scoreVal">0</span>' +
                '</div>' +
                '<div class="ac-combo-badge" data-ref="comboBadge">' +
                  '<span class="ac-combo-mult" data-ref="comboMult">×1.0</span>' +
                  '<span class="ac-combo-sub">SYNC</span>' +
                '</div>' +
                '<div class="ac-combo-bar" aria-hidden="true"><div class="ac-combo-bar-fill" data-ref="comboBar"></div></div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-tool-buttons">' +
              '<button type="button" class="ac-tool-btn ac-cam-btn" data-action="camera" data-cam-mode="chase" title="Camera Mode: 3D Chase (TAB)" aria-label="Toggle 3D Chase / Side Camera (TAB)" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner">' +
                  '<span class="ac-tool-mode" data-ref="camModeTag">3D</span>' +
                  '<span class="ac-tool-icon" data-ref="camIcon">' + camChaseSvg + '</span>' +
                  '<span class="ac-tool-key ac-tool-key-wide">TAB</span>' +
                '</span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="eagle" title="Eagle Vision (E)" aria-label="Toggle Eagle Vision (E)" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon">' + eagleSvg + '</span><span class="ac-tool-key">E</span></span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="mute" title="Toggle Audio Mute (M)" aria-label="Toggle Audio Mute (M)" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon" data-ref="muteIcon">' + soundOnSvg() + '</span><span class="ac-tool-key">M</span></span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="pause" title="Animus Codex &amp; Pause (P)" aria-label="Open Animus Codex and Pause (P)">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon">' + pauseCodexSvg() + '</span><span class="ac-tool-key">P</span></span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</header>' +

        // Center-Top Ephemeral Callout Banner
        '<div class="ac-callout-slot" aria-live="polite" aria-atomic="true">' +
          '<div class="ac-callout" data-ref="callout" data-accent="gold">' +
            '<span class="ac-callout-title" data-ref="calloutTitle"></span>' +
            '<span class="ac-callout-sub" data-ref="calloutSub"></span>' +
          '</div>' +
        '</div>' +

        // Contextual Diegetic Prompt Pill (Viewpoint Sync or Vault Ready)
        '<div class="ac-prompt-wrap" data-ref="promptWrap" data-mode="vault">' +
          '<button type="button" class="ac-prompt-pill" data-action="prompt">' +
            '<span class="ac-prompt-pill-inner">' +
              '<span class="ac-prompt-diamond" aria-hidden="true"></span>' +
              '<span data-ref="promptText">Vault Ready: [4] Kong · [8] Thief · [5] Reverse</span>' +
              '<span class="ac-prompt-diamond" aria-hidden="true"></span>' +
            '</span>' +
          '</button>' +
        '</div>' +

        // Landscape-First Multi-Touch Controls: Bottom-Left 360° Virtual Joystick + Bottom-Right Action Cluster
        '<div class="ac-touch-controls" aria-label="3D Multi-Touch Controls">' +
          '<div class="ac-joystick-zone" data-ref="joystickZone">' +
            '<div class="ac-joystick-pad" data-ref="joystickPad" role="application" aria-label="Virtual 360 Analog Joystick">' +
              '<div class="ac-joystick-ring" aria-hidden="true">' +
                '<span class="ac-joy-tick ac-joy-n"></span>' +
                '<span class="ac-joy-tick ac-joy-e"></span>' +
                '<span class="ac-joy-tick ac-joy-s"></span>' +
                '<span class="ac-joy-tick ac-joy-w"></span>' +
                '<span class="ac-joy-crosshair"></span>' +
              '</div>' +
              '<div class="ac-joystick-knob" data-ref="joystickKnob" aria-hidden="true">' +
                '<span class="ac-joystick-knob-core"></span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="ac-touch-group ac-touch-actions" role="group" aria-label="Right-Thumb Actions">' +
            '<button type="button" class="ac-touch-btn ac-touch-sync" data-touch="sync" data-ref="touchSyncBtn" aria-label="Synchronize Viewpoint">SYNC</button>' +
            '<button type="button" class="ac-touch-btn ac-touch-vlt" data-touch="vault" data-ref="touchVaultBtn" aria-label="Smart Vault">VAULT</button>' +
            '<button type="button" class="ac-touch-btn ac-touch-jmp" data-touch="jump" data-ref="touchJumpBtn" aria-label="Jump and Mantle">JUMP</button>' +
          '</div>' +
        '</div>' +

        // Bottom 8-Move Parkour Ribbon (Single row centered on desktop, compact 4x2 bottom-right pad on mobile landscape)
        '<nav class="ac-dock-container" aria-label="Parkour Moves">' +
          '<div class="ac-move-ribbon" data-ref="moveRibbon">' +
            ribbonHtml +
          '</div>' +
        '</nav>' +
      '</div>' +

      // ==================== TITLE SCREEN OVERLAY ====================
      '<section class="ac-overlay ac-title-overlay" data-screen="title" aria-label="Title Screen">' +
        '<div class="ac-bevel ac-title-card">' +
          '<div class="ac-bevel-body ac-title-body">' +
            '<div class="ac-title-hero">' +
              '<div class="ac-crest-emblem">' + titleCrestSvg + '</div>' +
              '<h1 class="ac-main-title">CREED OF THE CANOPY 3D</h1>' +
              '<div class="ac-subtitle-rule">' +
                '<span class="ac-subtitle-line" aria-hidden="true"></span>' +
                '<span class="ac-subtitle-text">BABUINO · 3D ANIMUS SEQUENCE</span>' +
                '<span class="ac-subtitle-line is-right" aria-hidden="true"></span>' +
              '</div>' +
            '</div>' +

            '<div class="ac-seq-grid" role="group" aria-label="Select Sequence">' +
              seqCardsHtml +
            '</div>' +

            '<div class="ac-showcase-wrap">' +
              '<div class="ac-showcase-kicker">8-MOVE ASSASSIN PARKOUR REPERTOIRE</div>' +
              '<div class="ac-showcase-strip">' +
                showcaseHtml +
              '</div>' +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="start">' +
                '<span class="ac-btn-primary-inner">ENTER THE 3D ANIMUS</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary ac-install-btn ac-hidden" data-action="install" data-ref="installBtn">' +
                '<span class="ac-btn-secondary-inner">INSTALL APP</span>' +
              '</button>' +
            '</div>' +

            '<div class="ac-portrait-tip" aria-live="polite">' +
              '<span class="ac-portrait-tip-diamond" aria-hidden="true"></span>' +
              '<span>Tip: Rotate to landscape for panoramic handheld view</span>' +
            '</div>' +

            '<div class="ac-controls-hint">' +
              '<span><kbd class="ac-kbd">WASD</kbd>Move 3D</span>' +
              '<span><kbd class="ac-kbd">SPACE</kbd>Jump/Mantle</span>' +
              '<span><kbd class="ac-kbd">1–8</kbd>8 Parkour Moves</span>' +
              '<span><kbd class="ac-kbd">SHIFT</kbd>Smart Vault</span>' +
              '<span><kbd class="ac-kbd">TAB</kbd>3D Chase/Side Cam</span>' +
              '<span><kbd class="ac-kbd">E</kbd>Eagle Vision</span>' +
              '<span><kbd class="ac-kbd">F</kbd>Synchronize</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      // ==================== PAUSE / CODEX MODAL ====================
      '<div class="ac-overlay ac-modal-overlay ac-hidden" data-screen="pause" role="dialog" aria-modal="true" aria-labelledby="ac-codex-heading">' +
        '<div class="ac-bevel ac-modal-card">' +
          '<div class="ac-bevel-body ac-modal-body">' +
            '<div class="ac-modal-header">' +
              '<div class="ac-modal-title-group">' +
                '<span class="ac-modal-crest">' + pauseCrestSvg + '</span>' +
                '<div>' +
                  '<h2 class="ac-modal-title" id="ac-codex-heading">ANIMUS 3D CODEX</h2>' +
                  '<div class="ac-modal-sub" data-ref="pauseSeqSub">MEMORY PAUSED · SEQUENCE I</div>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-codex-grid" data-ref="codexGrid">' +
              codexHtml +
            '</div>' +

            '<div class="ac-controls-hint">' +
              '<span><kbd class="ac-kbd">WASD</kbd>Move 3D</span>' +
              '<span><kbd class="ac-kbd">SPACE</kbd>Jump/Mantle</span>' +
              '<span><kbd class="ac-kbd">SHIFT / V</kbd>Smart Vault</span>' +
              '<span><kbd class="ac-kbd">TAB</kbd>3D Chase/Side Cam</span>' +
              '<span><kbd class="ac-kbd">E</kbd>Eagle Vision</span>' +
              '<span><kbd class="ac-kbd">F</kbd>Synchronize</span>' +
              '<span><kbd class="ac-kbd">M</kbd>Mute</span>' +
              '<span><kbd class="ac-kbd">BACKSPACE</kbd>Restart</span>' +
            '</div>' +

            '<div class="ac-seq-switch-bar">' +
              '<span class="ac-seq-switch-label">Switch Sequence:</span>' +
              seqSwitchHtml +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="resume">' +
                '<span class="ac-btn-primary-inner">RESUME MEMORY</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="restart">' +
                '<span class="ac-btn-secondary-inner">RESTART SEQUENCE</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="title">' +
                '<span class="ac-btn-secondary-inner">TITLE SCREEN</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // ==================== SEQUENCE SYNCHRONIZED (VICTORY) ====================
      '<div class="ac-overlay ac-modal-overlay ac-hidden" data-screen="complete" role="dialog" aria-modal="true" aria-labelledby="ac-complete-heading">' +
        '<div class="ac-bevel ac-modal-card">' +
          '<div class="ac-bevel-body ac-modal-body">' +
            '<div class="ac-victory-top">' +
              '<div class="ac-modal-title-group">' +
                '<span class="ac-modal-crest">' + completeCrestSvg + '</span>' +
                '<div>' +
                  '<h2 class="ac-modal-title" id="ac-complete-heading">SEQUENCE SYNCHRONIZED</h2>' +
                  '<div class="ac-modal-sub" data-ref="completeSeqName">SEQUENCE I · DAWN OF THE CANOPY</div>' +
                '</div>' +
              '</div>' +
              '<div class="ac-grade-wrap">' +
                '<div class="ac-score-block">' +
                  '<span class="ac-score-kicker">SYNC GRADE</span>' +
                '</div>' +
                '<div class="ac-grade-diamond" aria-label="Sync Grade">' +
                  '<span class="ac-grade-letter" data-ref="completeGrade">S</span>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-victory-stats">' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label">FLOW SCORE</span>' +
                '<span class="ac-stat-value is-gold" data-ref="completeScore">0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label">MAX COMBO</span>' +
                '<span class="ac-stat-value is-cyan" data-ref="completeMaxCombo">×1.0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label">FEATHERS</span>' +
                '<span class="ac-stat-value" data-ref="completeFeathers">0 / 0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label">PARKOUR MASTERY</span>' +
                '<span class="ac-stat-value is-gold" data-ref="completeMastery">0 / 8</span>' +
              '</div>' +
            '</div>' +

            '<div class="ac-showcase-wrap">' +
              '<div class="ac-showcase-kicker">8-MOVE PARKOUR MASTERY GRID</div>' +
              '<div class="ac-mastery-grid" data-ref="victoryMasteryGrid">' +
                victoryMasteryHtml +
              '</div>' +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="next-seq">' +
                '<span class="ac-btn-primary-inner">NEXT SEQUENCE</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="restart">' +
                '<span class="ac-btn-secondary-inner">REPLAY SEQUENCE</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="title">' +
                '<span class="ac-btn-secondary-inner">TITLE SCREEN</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // ==================== MOBILE PORTRAIT ROTATE OVERLAY ====================
      '<div class="ac-rotate-overlay" data-ref="rotateOverlay" data-active-play="false" role="dialog" aria-label="Rotate Device to Landscape">' +
        '<div class="ac-bevel ac-rotate-card">' +
          '<div class="ac-bevel-body ac-rotate-body">' +
            '<div class="ac-rotate-icon" aria-hidden="true">' + rotateLandscapeSvg() + '</div>' +
            '<h2 class="ac-rotate-title">ROTATE TO LANDSCAPE</h2>' +
            '<p class="ac-rotate-sub">Panoramic handheld view gives full 3D visibility with dual-thumb parkour controls.</p>' +
            '<button type="button" class="ac-btn-secondary ac-rotate-dismiss" data-action="dismiss-rotate">' +
              '<span class="ac-btn-secondary-inner">Play in Portrait Anyway</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Cache element references once for zero-query 60fps updates
    const q = (sel) => this._root.querySelector(sel);
    this._el.hudLayer = q('[data-layer="hud"]');
    this._el.titleScreen = q('[data-screen="title"]');
    this._el.pauseScreen = q('[data-screen="pause"]');
    this._el.completeScreen = q('[data-screen="complete"]');
    this._el.rotateOverlay = q('[data-ref="rotateOverlay"]');
    this._el.installBtn = q('[data-ref="installBtn"]');

    this._el.syncDiamonds = q('[data-ref="syncDiamonds"]');
    this._el.syncPips = Array.from(this._el.syncDiamonds.querySelectorAll('.ac-sync-pip'));
    this._el.seqLabel = q('[data-ref="seqLabel"]');
    this._el.relicsCount = q('[data-ref="relicsCount"]');
    this._el.masteryChip = q('[data-ref="masteryChip"]');
    this._el.masteryCount = q('[data-ref="masteryCount"]');

    this._el.scoreVal = q('[data-ref="scoreVal"]');
    this._el.comboBadge = q('[data-ref="comboBadge"]');
    this._el.comboMult = q('[data-ref="comboMult"]');
    this._el.comboBar = q('[data-ref="comboBar"]');

    this._el.cameraBtn = q('[data-action="camera"]');
    this._el.camIcon = q('[data-ref="camIcon"]');
    this._el.camModeTag = q('[data-ref="camModeTag"]');
    this._el.eagleBtn = q('[data-action="eagle"]');
    this._el.muteBtn = q('[data-action="mute"]');
    this._el.muteIcon = q('[data-ref="muteIcon"]');
    this._el.pauseBtn = q('[data-action="pause"]');

    this._el.callout = q('[data-ref="callout"]');
    this._el.calloutTitle = q('[data-ref="calloutTitle"]');
    this._el.calloutSub = q('[data-ref="calloutSub"]');

    this._el.promptWrap = q('[data-ref="promptWrap"]');
    this._el.promptText = q('[data-ref="promptText"]');

    this._el.joystickZone = q('[data-ref="joystickZone"]');
    this._el.joystickPad = q('[data-ref="joystickPad"]');
    this._el.joystickKnob = q('[data-ref="joystickKnob"]');
    this._el.touchSyncBtn = q('[data-ref="touchSyncBtn"]');
    this._el.touchVaultBtn = q('[data-ref="touchVaultBtn"]');
    this._el.touchJumpBtn = q('[data-ref="touchJumpBtn"]');

    this._el.pauseSeqSub = q('[data-ref="pauseSeqSub"]');
    this._el.completeSeqName = q('[data-ref="completeSeqName"]');
    this._el.completeGrade = q('[data-ref="completeGrade"]');
    this._el.completeScore = q('[data-ref="completeScore"]');
    this._el.completeMaxCombo = q('[data-ref="completeMaxCombo"]');
    this._el.completeFeathers = q('[data-ref="completeFeathers"]');
    this._el.completeMastery = q('[data-ref="completeMastery"]');
    this._el.nextSeqBtn = q('[data-action="next-seq"]');

    this._el.seqCards = Array.from(this._root.querySelectorAll('[data-seq-idx]'));
    this._el.switchSeqBtns = Array.from(this._root.querySelectorAll('[data-switch-seq]'));
    this._el.codexItems = {};
    this._el.victoryTiles = {};

    const medNodes = this._root.querySelectorAll('[data-move-id]');
    for (let m = 0; m < medNodes.length; m++) {
      this._medallions[medNodes[m].getAttribute('data-move-id')] = medNodes[m];
    }
    const codexNodes = this._root.querySelectorAll('[data-codex-move]');
    for (let c = 0; c < codexNodes.length; c++) {
      this._el.codexItems[codexNodes[c].getAttribute('data-codex-move')] = codexNodes[c];
    }
    const vicNodes = this._root.querySelectorAll('[data-victory-move]');
    for (let v = 0; v < vicNodes.length; v++) {
      this._el.victoryTiles[vicNodes[v].getAttribute('data-victory-move')] = vicNodes[v];
    }

    this._bindEvents();
  }

  _tryLockLandscape() {
    try {
      if (typeof window === 'undefined' || typeof screen === 'undefined') return;
      const isTouch =
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) ||
        ('ontouchstart' in window) ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
      if (isTouch && screen.orientation && typeof screen.orientation.lock === 'function') {
        const res = screen.orientation.lock('landscape');
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_e) {}
  }

  _emitJoystick(nx, ny) {
    this._joyVec.x = nx;
    this._joyVec.y = ny;

    if (typeof this._cb.onJoystick === 'function') {
      this._cb.onJoystick(nx, ny);
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.BC3D &&
      window.BC3D.engine &&
      typeof window.BC3D.engine.setJoystick === 'function'
    ) {
      window.BC3D.engine.setJoystick(nx, ny);
      return;
    }

    if (typeof this._cb.onTouchInput === 'function') {
      const dirs = {
        left: nx < -0.28,
        right: nx > 0.28,
        forward: ny < -0.28,
        back: ny > 0.28
      };
      for (const d in dirs) {
        if (Object.prototype.hasOwnProperty.call(dirs, d) && dirs[d] !== this._joyFallbackDirs[d]) {
          this._joyFallbackDirs[d] = dirs[d];
          this._cb.onTouchInput(d, dirs[d]);
        }
      }
    }
  }

  _updateJoystickFromPoint(clientX, clientY) {
    const dx = clientX - this._joyCenter.x;
    const dy = clientY - this._joyCenter.y;
    const maxR = this._joyCenter.radius || 38;
    const dist = Math.hypot(dx, dy);
    const clampedDist = dist > maxR ? maxR : dist;
    const scale = dist > 0.0001 ? clampedDist / dist : 0;
    const kx = dx * scale;
    const ky = dy * scale;

    let nx = kx / maxR;
    let ny = ky / maxR;
    if (Math.hypot(nx, ny) < 0.08) {
      nx = 0;
      ny = 0;
    }

    if (this._el.joystickKnob) {
      this._el.joystickKnob.style.transform =
        'translate3d(' + kx.toFixed(1) + 'px, ' + ky.toFixed(1) + 'px, 0)';
    }
    this._emitJoystick(nx, ny);
  }

  _resetJoystick() {
    const hadActive = this._joyPointerId !== null || this._joyVec.x !== 0 || this._joyVec.y !== 0;
    this._joyPointerId = null;
    if (this._el.joystickPad) {
      this._el.joystickPad.classList.remove('is-active');
    }
    if (this._el.joystickKnob) {
      this._el.joystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
    }
    if (hadActive) {
      this._emitJoystick(0, 0);
    }
  }

  _bindEvents() {
    this._root.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn) return;

      // Avoid keeping keyboard focus trapped on HUD buttons during gameplay
      if (btn.closest('[data-layer="hud"]')) {
        btn.blur();
      }

      // Move medallion click (skip if already fired immediately on pointerdown)
      const moveId = btn.getAttribute('data-move-id');
      if (moveId) {
        if (btn._lastPtrDown && Date.now() - btn._lastPtrDown < 450) {
          return;
        }
        if (typeof this._cb.onMove === 'function') this._cb.onMove(moveId);
        return;
      }

      // Sequence selector on title screen
      const seqIdxStr = btn.getAttribute('data-seq-idx');
      if (seqIdxStr !== null) {
        const idx = parseInt(seqIdxStr, 10) || 0;
        this._setSelectedLevel(idx);
        if (typeof this._cb.onSelectLevel === 'function') this._cb.onSelectLevel(idx);
        return;
      }

      // Sequence switcher in pause modal
      const switchIdxStr = btn.getAttribute('data-switch-seq');
      if (switchIdxStr !== null) {
        const sIdx = parseInt(switchIdxStr, 10) || 0;
        this._setSelectedLevel(sIdx);
        if (typeof this._cb.onSelectLevel === 'function') this._cb.onSelectLevel(sIdx);
        return;
      }

      const action = btn.getAttribute('data-action');
      switch (action) {
        case 'dismiss-rotate':
          this._rotateDismissed = true;
          if (this._el.rotateOverlay) this._el.rotateOverlay.classList.add('is-dismissed');
          this._root.setAttribute('data-rotate-dismissed', 'true');
          break;
        case 'start':
          this._tryLockLandscape();
          if (typeof this._cb.onStart === 'function') this._cb.onStart(this._selectedLevel);
          break;
        case 'install':
          if (typeof this._cb.onInstallApp === 'function') this._cb.onInstallApp();
          break;
        case 'resume':
          if (typeof this._cb.onResume === 'function') this._cb.onResume();
          break;
        case 'restart':
          if (typeof this._cb.onRestart === 'function') this._cb.onRestart();
          break;
        case 'next-seq': {
          const levels = getLevels();
          const nextIdx = (this._selectedLevel + 1) % levels.length;
          this._setSelectedLevel(nextIdx);
          if (typeof this._cb.onStart === 'function') {
            this._cb.onStart(nextIdx);
          } else if (typeof this._cb.onSelectLevel === 'function') {
            this._cb.onSelectLevel(nextIdx);
          }
          break;
        }
        case 'title':
          if (typeof this._cb.onTitle === 'function') {
            this._cb.onTitle();
          } else if (typeof window !== 'undefined' && window.BC3D && typeof window.BC3D.setScreen === 'function') {
            window.BC3D.setScreen('title');
          } else {
            this.showScreen('title', this._lastState);
          }
          break;
        case 'camera':
          if (typeof this._cb.onToggleCamera === 'function') this._cb.onToggleCamera();
          break;
        case 'eagle':
          if (typeof this._cb.onToggleEagleVision === 'function') this._cb.onToggleEagleVision();
          break;
        case 'mute':
          if (typeof this._cb.onToggleMute === 'function') this._cb.onToggleMute();
          break;
        case 'pause':
          if (typeof this._cb.onTogglePause === 'function') {
            this._cb.onTogglePause();
          } else if (typeof this._cb.onPause === 'function') {
            this._cb.onPause();
          } else if (typeof window !== 'undefined' && window.BC3D && typeof window.BC3D.setScreen === 'function') {
            window.BC3D.setScreen('pause');
          } else {
            this.showScreen('pause', this._lastState);
          }
          break;
        case 'prompt':
          if (this._el.promptWrap && this._el.promptWrap.getAttribute('data-mode') === 'viewpoint') {
            if (typeof this._cb.onSynchronize === 'function') this._cb.onSynchronize();
          } else if (typeof this._cb.onMove === 'function') {
            this._cb.onMove('kong');
          }
          break;
        default:
          break;
      }
    });

    // Immediate zero-latency multi-touch pointerdown for all 8 Parkour Move Medallions
    // (holding the left 360° joystick never blocks or delays right-thumb parkour moves!)
    const medNodes = this._root.querySelectorAll('[data-move-id]');
    for (let m = 0; m < medNodes.length; m++) {
      const med = medNodes[m];
      const moveId = med.getAttribute('data-move-id');
      med.addEventListener('pointerdown', (ev) => {
        if (ev.button && ev.button !== 0) return;
        ev.preventDefault();
        med._lastPtrDown = Date.now();
        med.classList.add('is-pressed');
        if (typeof this._cb.onMove === 'function') {
          this._cb.onMove(moveId);
        }
      });
      const clearMedPress = () => med.classList.remove('is-pressed');
      med.addEventListener('pointerup', clearMedPress);
      med.addEventListener('pointercancel', clearMedPress);
      med.addEventListener('pointerleave', clearMedPress);
    }

    // Independent Bottom-Left Virtual 360° Analog Joystick (pointerId-isolated!)
    const pad = this._el.joystickPad;
    if (pad) {
      pad.addEventListener('pointerdown', (ev) => {
        if (ev.button && ev.button !== 0) return;
        if (this._joyPointerId !== null) return;
        ev.preventDefault();
        this._joyPointerId = ev.pointerId;
        if (pad.setPointerCapture) {
          try { pad.setPointerCapture(ev.pointerId); } catch (_e) {}
        }
        const rect = pad.getBoundingClientRect();
        this._joyCenter = {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          radius: Math.max(24, rect.width * 0.36)
        };
        pad.classList.add('is-active');
        this._updateJoystickFromPoint(ev.clientX, ev.clientY);
      });

      const onJoyMove = (ev) => {
        if (this._joyPointerId === null || ev.pointerId !== this._joyPointerId) return;
        ev.preventDefault();
        this._updateJoystickFromPoint(ev.clientX, ev.clientY);
      };

      const onJoyEnd = (ev) => {
        if (this._joyPointerId === null) return;
        if (ev && ev.pointerId !== undefined && ev.pointerId !== this._joyPointerId) return;
        this._resetJoystick();
      };

      if (typeof window !== 'undefined') {
        window.addEventListener('pointermove', onJoyMove, { passive: false });
        window.addEventListener('pointerup', onJoyEnd);
        window.addEventListener('pointercancel', onJoyEnd);
        window.addEventListener('blur', () => this._resetJoystick());
      }
      pad.addEventListener('lostpointercapture', onJoyEnd);
    }

    // Independent Right-Thumb Action Buttons (JUMP, VAULT, SYNC) — per-button pointerId isolation
    const touchBtns = this._root.querySelectorAll('[data-touch]');
    for (let t = 0; t < touchBtns.length; t++) {
      const tb = touchBtns[t];
      const act = tb.getAttribute('data-touch');
      const activePointers = new Set();

      const setPressed = (pressed) => {
        tb.classList.toggle('is-pressed', pressed);
        if (typeof this._cb.onTouchInput === 'function') {
          this._cb.onTouchInput(act, pressed);
        } else if (pressed && act === 'sync' && typeof this._cb.onSynchronize === 'function') {
          this._cb.onSynchronize();
        }
      };

      tb.addEventListener('pointerdown', (ev) => {
        if (ev.button && ev.button !== 0) return;
        ev.preventDefault();
        const wasEmpty = activePointers.size === 0;
        activePointers.add(ev.pointerId);
        if (tb.setPointerCapture) {
          try { tb.setPointerCapture(ev.pointerId); } catch (_e) {}
        }
        if (wasEmpty) setPressed(true);
      });

      const releaseBtn = (ev) => {
        if (ev && ev.pointerId !== undefined) {
          if (!activePointers.has(ev.pointerId)) return;
          activePointers.delete(ev.pointerId);
        } else {
          activePointers.clear();
        }
        if (activePointers.size === 0) setPressed(false);
      };

      tb.addEventListener('pointerup', releaseBtn);
      tb.addEventListener('pointercancel', releaseBtn);
      tb.addEventListener('lostpointercapture', releaseBtn);
    }
  }

  _setSelectedLevel(idx) {
    this._selectedLevel = idx;
    if (!this._el.seqCards) return;
    for (let i = 0; i < this._el.seqCards.length; i++) {
      const isSel = i === idx;
      this._el.seqCards[i].classList.toggle('is-selected', isSel);
      this._el.seqCards[i].setAttribute('aria-pressed', isSel ? 'true' : 'false');
    }
    if (this._el.switchSeqBtns) {
      for (let j = 0; j < this._el.switchSeqBtns.length; j++) {
        this._el.switchSeqBtns[j].classList.toggle('is-current', j === idx);
      }
    }
  }

  _syncCodexAndVictory(data) {
    const st = data || this._lastState || {};
    const stats = st.stats || {};
    const level = st.level || null;
    const levels = getLevels();
    const lvlIdx = typeof st.levelIndex === 'number'
      ? st.levelIndex
      : (level && typeof level.index === 'number' ? level.index : this._selectedLevel);
    this._setSelectedLevel(lvlIdx);

    const activeLevel = level || levels[lvlIdx] || levels[0];
    const seqName = (activeLevel && activeLevel.name) || ('Sequence ' + (ROMANS[lvlIdx] || (lvlIdx + 1)));

    if (this._el.pauseSeqSub) {
      this._el.pauseSeqSub.textContent = 'MEMORY PAUSED · ' + seqName.toUpperCase();
    }

    const order = getMoveOrder();
    const masteredSrc = stats.movesMastered || stats.masteredMoves || null;
    const masteredCount = typeof stats.movesMasteredCount === 'number'
      ? stats.movesMasteredCount
      : countMastered(masteredSrc, order);

    // Update Codex & Victory mastered markers
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const done = hasMastered(masteredSrc, id);
      const cNode = this._el.codexItems[id];
      if (cNode) cNode.classList.toggle('is-mastered', done);
      const vNode = this._el.victoryTiles[id];
      if (vNode) {
        vNode.classList.toggle('is-mastered', done);
        const stateEl = vNode.querySelector('.ac-mastery-tile-state');
        if (stateEl) stateEl.textContent = done ? 'MASTERED' : 'UNPERFORMED';
      }
    }

    // Populate Victory screen stats
    if (this._el.completeSeqName) {
      this._el.completeSeqName.textContent = seqName.toUpperCase();
    }
    if (this._el.completeGrade) {
      this._el.completeGrade.textContent = computeGrade(stats, masteredCount);
    }
    if (this._el.completeScore) {
      this._el.completeScore.textContent = formatScore(stats.score || 0);
    }
    if (this._el.completeMaxCombo) {
      const maxCombo = stats.maxCombo || 0;
      const maxMult = Math.max(1, 1 + Math.min(4, maxCombo * 0.5));
      this._el.completeMaxCombo.textContent = '×' + maxMult.toFixed(1);
    }
    if (this._el.completeFeathers) {
      const relCol = stats.relicsCollected != null ? stats.relicsCollected : 0;
      const relTot = stats.relicsTotal != null ? stats.relicsTotal : (activeLevel && activeLevel.relics ? activeLevel.relics.length : 0);
      this._el.completeFeathers.textContent = relCol + ' / ' + relTot;
    }
    if (this._el.completeMastery) {
      this._el.completeMastery.textContent = masteredCount + ' / ' + order.length;
    }
    if (this._el.nextSeqBtn) {
      const hasNext = lvlIdx + 1 < levels.length;
      this._el.nextSeqBtn.classList.toggle('ac-hidden', !hasNext);
    }
  }

  setInstallAvailable(available) {
    if (this._el.installBtn) {
      this._el.installBtn.classList.toggle('ac-hidden', !available);
    }
  }

  showScreen(name, data) {
    this._screen = name || 'title';
    if (data) this._lastState = data;
    if (!this._root) return;

    const isTitle = this._screen === 'title';
    const isPlaying = this._screen === 'playing';
    const isPause = this._screen === 'pause';
    const isComplete = this._screen === 'complete';

    this._root.setAttribute('data-screen-mode', this._screen);

    if (this._el.titleScreen) {
      this._el.titleScreen.classList.toggle('ac-hidden', !isTitle);
      this._el.titleScreen.inert = !isTitle;
    }
    if (this._el.pauseScreen) {
      this._el.pauseScreen.classList.toggle('ac-hidden', !isPause);
      this._el.pauseScreen.inert = !isPause;
    }
    if (this._el.completeScreen) {
      this._el.completeScreen.classList.toggle('ac-hidden', !isComplete);
      this._el.completeScreen.inert = !isComplete;
    }
    if (this._el.hudLayer) {
      this._el.hudLayer.classList.toggle('is-dimmed', isTitle);
      this._el.hudLayer.inert = !isPlaying;
    }
    if (this._el.rotateOverlay) {
      this._el.rotateOverlay.setAttribute('data-active-play', isPlaying ? 'true' : 'false');
    }
    if (!isPlaying) {
      this._resetJoystick();
    }

    if (data && typeof data.selectedLevel === 'number') {
      this._setSelectedLevel(data.selectedLevel);
    } else if (data && typeof data.levelIndex === 'number') {
      this._setSelectedLevel(data.levelIndex);
    }

    if (isPause || isComplete) {
      this._syncCodexAndVictory(data || this._lastState);
    }
    if (data) {
      this.update(data);
    }
  }

  showCallout(title, subtitle, accent) {
    if (!this._el.callout) return;
    if (this._calloutFadeTimer) {
      clearTimeout(this._calloutFadeTimer);
      this._calloutFadeTimer = null;
    }
    if (this._calloutHideTimer) {
      clearTimeout(this._calloutHideTimer);
      this._calloutHideTimer = null;
    }

    const box = this._el.callout;
    box.setAttribute('data-accent', normalizeAccent(accent));
    this._el.calloutTitle.textContent = title ? String(title) : '';
    this._el.calloutSub.textContent = subtitle ? String(subtitle) : '';
    this._el.calloutSub.classList.toggle('ac-hidden', !subtitle);

    box.classList.remove('is-visible', 'is-fading');
    // Force lightweight animation restart on the isolated callout node only on discrete events
    void box.offsetWidth;
    box.classList.add('is-visible');

    this._calloutFadeTimer = setTimeout(() => {
      if (this._el.callout) {
        this._el.callout.classList.add('is-fading');
      }
    }, 1750);

    this._calloutHideTimer = setTimeout(() => {
      if (this._el.callout) {
        this._el.callout.classList.remove('is-visible', 'is-fading');
      }
    }, 2150);
  }

  update(state) {
    if (!state || !this._root) return;
    this._lastState = state;

    const p = state.player || {};
    const stats = state.stats || {};
    const level = state.level || null;
    const prev = this._prev;

    // 1. Animus Sync Diamonds (health / sync)
    const maxHealth = typeof p.maxHealth === 'number' ? p.maxHealth : (typeof p.maxSync === 'number' ? p.maxSync : 5);
    const health = typeof p.health === 'number' ? p.health : (typeof p.sync === 'number' ? p.sync : maxHealth);
    if (health !== prev.health || maxHealth !== prev.maxHealth) {
      prev.health = health;
      prev.maxHealth = maxHealth;
      const pips = this._el.syncPips;
      for (let i = 0; i < pips.length; i++) {
        pips[i].classList.toggle('is-filled', i < health);
      }
      this._el.syncDiamonds.classList.toggle('is-low', health <= 2);
      this._el.syncDiamonds.setAttribute('aria-label', 'Animus Sync ' + health + ' of ' + maxHealth);
    }

    // 2. Sequence Title Label
    const lvlIdx = typeof state.levelIndex === 'number' ? state.levelIndex : (level && typeof level.index === 'number' ? level.index : 0);
    const seqTitle = level && level.name
      ? level.name.replace(/^Sequence\s+/i, 'SEQ ')
      : ('SEQ ' + (ROMANS[lvlIdx] || (lvlIdx + 1)));
    if (seqTitle !== prev.seqTitle) {
      prev.seqTitle = seqTitle;
      this._el.seqLabel.textContent = seqTitle;
    }

    // 3. Relics / Golden Feathers Counter
    const relCol = stats.relicsCollected != null ? stats.relicsCollected : 0;
    const relTot = stats.relicsTotal != null ? stats.relicsTotal : (level && level.relics ? level.relics.length : 0);
    const relicsText = relCol + ' / ' + relTot;
    if (relicsText !== prev.relicsText) {
      prev.relicsText = relicsText;
      this._el.relicsCount.textContent = relicsText;
    }

    // 4. Score & Combo Multiplier + Combo Decay Bar
    const score = Math.round(stats.score || 0);
    if (score !== prev.score) {
      prev.score = score;
      this._el.scoreVal.textContent = formatScore(score);
    }

    const combo = stats.combo || 0;
    const mult = typeof stats.multiplier === 'number' ? stats.multiplier : (1 + Math.min(4, combo * 0.5));
    const multText = '×' + mult.toFixed(1);
    if (multText !== prev.multText || combo !== prev.combo) {
      const grew = combo > prev.combo && combo > 0;
      prev.multText = multText;
      prev.combo = combo;
      this._el.comboMult.textContent = multText;
      this._el.comboBadge.classList.toggle('is-hot', combo > 0);
      this._el.comboBadge.classList.toggle('is-max', mult >= 3.0);
      if (grew) {
        this._el.comboBadge.classList.remove('is-pop');
        void this._el.comboBadge.offsetWidth;
        this._el.comboBadge.classList.add('is-pop');
      }
    }

    const comboWindow = (CFG && CFG.COMBO_WINDOW) || 3.6;
    const comboRatio = typeof stats.comboRatio === 'number'
      ? stats.comboRatio
      : (stats.comboTimer ? stats.comboTimer / comboWindow : 0);
    const pctQuant = Math.round(Math.max(0, Math.min(1, comboRatio)) * 50) / 50;
    if (pctQuant !== prev.comboPct) {
      prev.comboPct = pctQuant;
      this._el.comboBar.style.setProperty('--combo-pct', String(pctQuant));
    }

    // 5. Camera Mode, Eagle Vision & Mute Icon Button States
    const camMode = state.cameraMode === 'side' ? 'side' : 'chase';
    if (camMode !== prev.cameraMode) {
      prev.cameraMode = camMode;
      const isSide = camMode === 'side';
      this._el.cameraBtn.setAttribute('data-cam-mode', camMode);
      this._el.cameraBtn.classList.toggle('is-side', isSide);
      this._el.cameraBtn.setAttribute('aria-pressed', isSide ? 'true' : 'false');
      this._el.cameraBtn.setAttribute('title', isSide ? 'Camera Mode: Side Profile (TAB)' : 'Camera Mode: 3D Chase (TAB)');
      this._el.cameraBtn.setAttribute('aria-label', isSide ? 'Camera Mode: Side Profile (TAB)' : 'Camera Mode: 3D Chase (TAB)');
      this._el.camIcon.innerHTML = cameraSvg(camMode);
      if (this._el.camModeTag) {
        this._el.camModeTag.textContent = isSide ? 'SID' : '3D';
      }
    }

    const evActive = !!(
      state.eagleVisionActive ||
      p.eagleVisionActive ||
      (typeof p.eagleVision === 'number' && p.eagleVision > 0.25) ||
      (typeof state.eagleVision === 'number' && state.eagleVision > 0.25)
    );
    if (evActive !== prev.eagleVision) {
      prev.eagleVision = evActive;
      this._root.setAttribute('data-eagle-vision', evActive ? 'true' : 'false');
      this._el.eagleBtn.classList.toggle('is-active', evActive);
      this._el.eagleBtn.setAttribute('aria-pressed', evActive ? 'true' : 'false');
    }

    const isMuted = !!state.muted;
    if (isMuted !== prev.muted) {
      prev.muted = isMuted;
      this._el.muteBtn.classList.toggle('is-muted', isMuted);
      this._el.muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
      this._el.muteIcon.innerHTML = isMuted ? soundOffSvg() : soundOnSvg();
    }

    // 6. 8-Move Mastery Bitmask & Active / Vault-Ready Medallion Highlights
    const order = getMoveOrder();
    const masteredSrc = stats.movesMastered || stats.masteredMoves || null;
    let mask = 0;
    let masteredCount = 0;
    for (let k = 0; k < order.length; k++) {
      if (hasMastered(masteredSrc, order[k])) {
        mask |= (1 << k);
        masteredCount++;
      }
    }

    if (mask !== prev.masteredMask) {
      prev.masteredMask = mask;
      for (let j = 0; j < order.length; j++) {
        const med = this._medallions[order[j]];
        if (med) med.classList.toggle('is-mastered', !!(mask & (1 << j)));
      }
    }

    if (masteredCount !== prev.masteryCount) {
      prev.masteryCount = masteredCount;
      this._el.masteryCount.textContent = masteredCount + '/' + order.length + ' MOVES';
      this._el.masteryChip.classList.toggle('is-complete', masteredCount >= order.length);
    }

    const activeMove = (p.activeMove && this._medallions[p.activeMove])
      ? p.activeMove
      : (p.state && this._medallions[p.state] ? p.state : '');
    if (activeMove !== prev.activeMove) {
      if (prev.activeMove && this._medallions[prev.activeMove]) {
        this._medallions[prev.activeMove].classList.remove('is-active');
      }
      prev.activeMove = activeMove;
      if (activeMove && this._medallions[activeMove]) {
        this._medallions[activeMove].classList.add('is-active');
      }
    }

    const nearVaultObj = state.nearVault !== undefined ? state.nearVault : p.nearVault;
    const hasNearVault = !!nearVaultObj;
    if (hasNearVault !== prev.nearVault) {
      prev.nearVault = hasNearVault;
      for (const vid in VAULT_MOVE_IDS) {
        if (Object.prototype.hasOwnProperty.call(VAULT_MOVE_IDS, vid) && this._medallions[vid]) {
          this._medallions[vid].classList.toggle('is-vault-ready', hasNearVault);
        }
      }
      if (this._el.touchVaultBtn) {
        this._el.touchVaultBtn.classList.toggle('is-vault-ready', hasNearVault);
      }
    }

    // 7. Contextual Diegetic Prompt Pill (Viewpoint Sync or Vault Ready; hidden during Leap/Hay/Sync)
    const hidePrompt = p.state === 'leap_of_faith' || p.state === 'hay_land' || p.state === 'synchronize';
    const rawNearViewpoint = state.nearViewpoint !== undefined ? state.nearViewpoint : p.nearViewpoint;
    const nearViewpoint = !hidePrompt && !!rawNearViewpoint;
    if (nearViewpoint !== prev.nearViewpoint) {
      prev.nearViewpoint = nearViewpoint;
      if (this._el.touchSyncBtn) {
        this._el.touchSyncBtn.classList.toggle('is-sync-ready', nearViewpoint);
      }
    }
    const vpSynced = !!(p.viewpointSynced || (level && level.viewpoint && level.viewpoint.synced));
    let promptKey = '';
    let promptMode = 'vault';
    let promptText = '';

    if (nearViewpoint) {
      promptMode = 'viewpoint';
      if (vpSynced) {
        promptKey = 'vp-leap';
        promptText = 'Synchronized · Dive Forward for Leap of Faith';
      } else {
        promptKey = 'vp-sync';
        promptText = 'Press [F] to Synchronize · Leap of Faith';
      }
    } else if (!hidePrompt && hasNearVault) {
      const prefRaw = nearVaultObj && nearVaultObj.preferred
        ? (Array.isArray(nearVaultObj.preferred) ? nearVaultObj.preferred.join(',') : String(nearVaultObj.preferred))
        : '';
      promptMode = 'vault';
      promptKey = 'vault-' + prefRaw.toLowerCase();
      promptText = 'Vault Ready: [4] Kong · [8] Thief · [5] Reverse';
    }

    if (promptKey !== prev.promptKey) {
      prev.promptKey = promptKey;
      if (promptKey) {
        this._el.promptWrap.setAttribute('data-mode', promptMode);
        this._el.promptText.textContent = promptText;
        this._el.promptWrap.classList.add('is-visible');
      } else {
        this._el.promptWrap.classList.remove('is-visible');
      }
    }
  }
}

export default HUD;
