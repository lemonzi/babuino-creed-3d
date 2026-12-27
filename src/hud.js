// Animus 3D HUD, Title Screen, Memory Briefing, Progressive Tutorial,
// Codex/Pause & Sequence Synchronized Epilogue Overlays
// for "Creed of the Canopy 3D: Babuino" v2.0 — ES Module, zero external URLs, zero emojis.

import { CFG, MOVE_ORDER, MOVES } from './config.js';
import { LEVELS } from './levels.js';
import { BaboonSprites } from './sprites.js';
import { I18N, t, getLang, setLang, onLangChange, getMoveText, getLevelText, getLoreWhisper } from './i18n.js';

const DEFAULT_ORDER = [
  'frontflip',
  'sideflip',
  'kong',
  'reverse',
  'gainer',
  'cork',
  'thief'
];

const FALLBACK_MOVES = {
  frontflip: { id: 'frontflip', name: 'Front Flip', creedTitle: 'Crimson Roll', key: '1', altKey: 'Z', category: 'flip', description: 'Speed-preserving forward somersault over briars and beneath low archways.' },
  sideflip: { id: 'sideflip', name: 'Side Flip', creedTitle: 'Canopy Barrel', key: '2', altKey: 'X', category: 'flip', description: 'Compact sideways tuck to weave past temple spikes and pillar slaloms.' },
  kong: { id: 'kong', name: 'Kong', creedTitle: 'Primate Surge', key: '3', altKey: 'K', category: 'vault', description: 'Explosive hands-first dive vault across wide chasms.' },
  reverse: { id: 'reverse', name: 'Reverse', creedTitle: 'Whirlwind Feint', key: '4', altKey: 'R', category: 'vault', description: '360 backward-spin vault delivering high upward lift onto temple balconies.' },
  gainer: { id: 'gainer', name: 'Gainer', creedTitle: 'Moon-Kick Arc', key: '5', altKey: 'G', category: 'trick', description: 'Forward-soaring moon-kick aerial across wide waterfall gorges.' },
  cork: { id: 'cork', name: 'Cork', creedTitle: 'Solar Helix', key: '6', altKey: 'C', category: 'trick', description: 'Twisting off-axis aerial with peak hangtime and combo flow.' },
  thief: { id: 'thief', name: 'Thief', creedTitle: 'Phantom Stride', key: '7', altKey: 'T', category: 'vault', description: 'Razor-low legs-first speed hurdle that skims under stone lintels.' }
};

const SHORT_NAMES = {
  frontflip: 'Front Flip',
  sideflip: 'Side Flip',
  kong: 'Kong',
  reverse: 'Reverse',
  gainer: 'Gainer',
  cork: 'Cork',
  thief: 'Thief'
};

const VAULT_MOVE_IDS = { kong: true, reverse: true, thief: true };

const GAMEPAD_MOVE_KEYS = {
  frontflip: 'X',
  sideflip: 'LB',
  kong: 'RB',
  reverse: 'LB+RB',
  gainer: 'Y',
  cork: 'LT',
  thief: 'RT'
};

const FALLBACK_LEVELS = [
  { index: 0, name: 'Chapter I: Sunlit Canopy Steps', subtitle: 'Moss-swallowed limestone stairs — Awaken the Seven Solar Shrines', theme: 'dawn' },
  { index: 1, name: 'Chapter II: Jade Cascade Viaducts', subtitle: 'Hanging ochre facades & red-iron trusses — Crumbling spans & twin waterfalls', theme: 'aqueduct' },
  { index: 2, name: 'Chapter III: Amber Crown Spire', subtitle: 'Torchlit battlements & root-woven arches — Rekindle the Crown Beacon', theme: 'sanctum' }
];

const ROMANS = ['I', 'II', 'III', 'IV', 'V'];

const THEME_LABELS = {
  dawn: 'Sunlit Steps',
  aqueduct: 'Jade Cascades',
  sanctum: 'Amber Spire'
};

// Crisp inline SVG icons (zero emojis — original Golden Sun-Spiral & Jade Talisman emblems)
function fallbackCrestSvg() {
  return (
    '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
    '<circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.2" fill="rgba(240,184,75,0.12)"/>' +
    '<path d="M32 6 L36 14 L28 14 Z M32 58 L36 50 L28 50 Z M6 32 L14 28 L14 36 Z M58 32 L50 28 L50 36 Z" fill="currentColor"/>' +
    '<path d="M32 18 C40 18 45 24 45 32 C45 39 39 44 32 44 C26 44 22 40 22 34 C22 29 26 26 31 26 C35 26 37 29 37 32 C37 35 35 37 32 37" stroke="#2ee6a6" stroke-width="2.6" stroke-linecap="round"/>' +
    '<circle cx="32" cy="32" r="3" fill="#e85d3f"/>' +
    '</svg>'
  );
}

function fallbackFeatherSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.8" fill="rgba(240,184,75,0.22)"/>' +
    '<circle cx="12" cy="12" r="3.2" fill="#2ee6a6" stroke="currentColor" stroke-width="1.2"/>' +
    '<path d="M12 2 V4.5 M12 19.5 V22 M2 12 H4.5 M19.5 12 H22" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>'
  );
}

function fallbackEagleSvg() {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M2.5 12 C5.5 6.8 18.5 6.8 21.5 12 C18.5 17.2 5.5 17.2 2.5 12 Z" stroke="currentColor" stroke-width="1.7" fill="rgba(46,230,166,0.16)"/>' +
    '<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.5" fill="#f0b84b"/>' +
    '</svg>'
  );
}

function fallbackMoveSvg() {
  return (
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
    '<polygon points="16,4 28,16 16,28 4,16" stroke="currentColor" stroke-width="1.8" fill="rgba(247,241,227,0.1)"/>' +
    '<circle cx="16" cy="16" r="3" fill="currentColor"/>' +
    '</svg>'
  );
}

function lockDiamondSvg() {
  return (
    '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<polygon points="10,1.5 18.5,10 10,18.5 1.5,10" stroke="currentColor" stroke-width="1.3" fill="rgba(10,18,16,0.88)"/>' +
    '<path d="M7.5 9.2 V7.6 C7.5 6.2 8.6 5.2 10 5.2 C11.4 5.2 12.5 6.2 12.5 7.6 V9.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
    '<rect x="6.5" y="9.2" width="7" height="5.2" rx="1" stroke="currentColor" stroke-width="1.3" fill="rgba(46,230,166,0.18)"/>' +
    '</svg>'
  );
}

function codexTileSvg() {
  return (
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
    '<circle cx="16" cy="16" r="10.5" stroke="currentColor" stroke-width="1.6" fill="rgba(240,184,75,0.12)"/>' +
    '<path d="M16 9.5 C20 9.5 22.5 12.2 22.5 16 C22.5 19.4 19.6 22 16 22 C13 22 11 19.8 11 17 C11 14.5 13 13 15.4 13 C17.4 13 18.5 14.4 18.5 16" stroke="#2ee6a6" stroke-width="1.9" stroke-linecap="round"/>' +
    '<circle cx="16" cy="16" r="1.8" fill="#e85d3f"/>' +
    '</svg>'
  );
}

function fallbackCameraSvg(mode) {
  if (mode === 'side') {
    return (
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="3" y="6" width="12.5" height="9.5" rx="1.5" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M15.5 9.2 L21 6.8 V14.8 L15.5 12.4 Z" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4 19 H20 M17.5 16.8 L20 19 L17.5 21.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/>' +
      '</svg>'
    );
  }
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
    '<rect x="10" y="10" width="22" height="40" rx="3.5" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.6" stroke-dasharray="3 2.5"/>' +
    '<path d="M36 14 C48 11 58 17 61 27" stroke="#4be3ff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M55.5 24.5 L61.5 28.5 L64.5 22" stroke="#4be3ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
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
  const lang = getLang();
  const locale = lang === 'ca' ? 'ca-ES' : (lang === 'es' ? 'es-ES' : 'en-US');
  try {
    return val.toLocaleString(locale);
  } catch (_e) {
    return val.toLocaleString('en-US');
  }
}

function renderLangSwitcherHtml(variant) {
  const active = getLang();
  const langs = I18N.SUPPORTED;
  let btns = '';
  for (let i = 0; i < langs.length; i++) {
    const code = langs[i];
    const meta = I18N.LANG_META[code];
    const isAct = code === active;
    btns +=
      '<button type="button" class="ac-lang-btn' + (isAct ? ' is-active' : '') +
      '" data-lang="' + code + '" aria-pressed="' + (isAct ? 'true' : 'false') +
      '" title="' + escapeHtml(meta.label) + '" aria-label="' + escapeHtml(meta.label) + '">' +
      escapeHtml(meta.short) +
      '</button>';
  }
  return (
    '<div class="ac-lang-switcher ac-lang-' + escapeHtml(variant) +
    '" role="group" data-i18n-aria="lang.selectorAria" aria-label="' + escapeHtml(t('lang.selectorAria')) + '">' +
      '<div class="ac-lang-switcher-inner">' +
        btns +
      '</div>' +
    '</div>'
  );
}

function hasMastered(masteredSource, moveId) {
  if (!masteredSource) return false;
  if (typeof masteredSource.has === 'function') return masteredSource.has(moveId);
  if (Array.isArray(masteredSource)) return masteredSource.indexOf(moveId) !== -1;
  return !!masteredSource[moveId];
}

function isMoveUnlocked(unlockedSource, moveId) {
  if (!unlockedSource) return true;
  if (typeof unlockedSource.has === 'function') return unlockedSource.has(moveId);
  if (Array.isArray(unlockedSource)) return unlockedSource.indexOf(moveId) !== -1;
  if (Object.prototype.hasOwnProperty.call(unlockedSource, moveId)) {
    return !!unlockedSource[moveId];
  }
  return true;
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
  const pts = masteredCount * 14 + ratio * 24 + Math.min(25, score / 250) + Math.min(15, maxCombo * 2);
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
  const lvText = getLevelText(idx);
  if (lvText && lvText.cardTitle) return lvText.cardTitle;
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
    this._tutorialFadeTimer = null;
    this._tutorialHideTimer = null;
    this._loreFadeTimer = null;
    this._loreHideTimer = null;
    this._unlockPulseTimers = Object.create(null);
    this._activeTutorialMoveId = null;
    this._activeLoreInfo = null;
    this._cinemaLevelIdx = -1;
    this._lastState = null;
    this._inputMode = 'desktop';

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
      masteredMask: -1,
      unlockedMask: -1,
      unlockAll: null,
      isSalute: false
    };

    this._el = {};
    this._medallions = {};

    if (this._root && typeof document !== 'undefined') {
      this._buildDOM();
      this._unsubLang = onLangChange(() => this._applyTranslations());
      this.showScreen('title', { levelIndex: 0 });
    }
  }

  _buildDOM() {
    const order = getMoveOrder();
    const levels = getLevels();
    const titleCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const briefCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const pauseCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const completeCrestSvg = spriteSvg('getCrestSvg', undefined, fallbackCrestSvg);
    const featherSvg = spriteSvg('getFeatherSvg', undefined, fallbackFeatherSvg);
    const eagleSvg = spriteSvg('getEagleSvg', undefined, fallbackEagleSvg);
    const camChaseSvg = cameraSvg('chase');
    const lockSvg = lockDiamondSvg();

    // Build 7-move ribbon medallions, showcase strip, codex, and victory mastery grid
    let ribbonHtml = '';
    let showcaseHtml = '';
    let codexHtml = '';
    let victoryMasteryHtml = '';

    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const def = getMoveDef(id);
      const mvText = getMoveText(id);
      const shortName = mvText.shortName || SHORT_NAMES[id] || def.name || id;
      const moveDesc = mvText.description || def.description || def.creedTitle || '';
      const keyRaw = def.key || String(i + 1);
      const keyText = escapeHtml(keyRaw);
      const altText = def.altKey ? ' / ' + escapeHtml(def.altKey) : '';
      const moveIcon = spriteSvg('getMoveIconSvg', id, fallbackMoveSvg);

      ribbonHtml +=
        '<button type="button" class="ac-medallion" data-move-id="' + escapeHtml(id) + '" aria-label="' + escapeHtml(t('hud.moveAria', { name: shortName, key: keyRaw })) + '">' +
          '<span class="ac-medallion-inner">' +
            '<span class="ac-medallion-key">' + keyText + '</span>' +
            '<span class="ac-medallion-pip" aria-hidden="true"></span>' +
            '<span class="ac-medallion-icon">' + moveIcon + '</span>' +
            '<span class="ac-medallion-name">' + escapeHtml(shortName) + '</span>' +
            '<span class="ac-medallion-lock" aria-hidden="true">' + lockSvg + '</span>' +
          '</span>' +
        '</button>';

      showcaseHtml +=
        '<div class="ac-showcase-item" data-showcase-move="' + escapeHtml(id) + '">' +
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
              '<span class="ac-codex-right">' +
                '<span class="ac-codex-lock-tag" data-i18n="pause.codexLocked">' + escapeHtml(t('pause.codexLocked')) + '</span>' +
                '<span class="ac-codex-keys">[' + keyText + altText + ']</span>' +
              '</span>' +
            '</div>' +
            '<div class="ac-codex-desc">' + escapeHtml(moveDesc) + '</div>' +
          '</div>' +
        '</div>';

      victoryMasteryHtml +=
        '<div class="ac-mastery-tile" data-victory-move="' + escapeHtml(id) + '">' +
          '<span class="ac-mastery-tile-icon">' + moveIcon + '</span>' +
          '<div class="ac-mastery-tile-meta">' +
            '<span class="ac-mastery-tile-name">' + escapeHtml(shortName) + '</span>' +
            '<span class="ac-mastery-tile-state">' + escapeHtml(t('complete.unperformed')) + '</span>' +
          '</div>' +
        '</div>';
    }

    // 8th balanced tile for 4x2 mobile grid (hidden on desktop so desktop stays pure 7-move centered ribbon)
    ribbonHtml +=
      '<button type="button" class="ac-medallion ac-medallion-codex" data-action="pause" data-i18n-aria="hud.codexTileAria" aria-label="' + escapeHtml(t('hud.codexTileAria')) + '">' +
        '<span class="ac-medallion-inner">' +
          '<span class="ac-medallion-key">P</span>' +
          '<span class="ac-medallion-icon">' + codexTileSvg() + '</span>' +
          '<span class="ac-medallion-name" data-i18n="hud.codexTile">' + escapeHtml(t('hud.codexTile')) + '</span>' +
        '</span>' +
      '</button>';

    // Build 3 sequence selector cards + pause mini-switcher
    let seqCardsHtml = '';
    let seqSwitchHtml = '';
    for (let s = 0; s < levels.length; s++) {
      const lv = levels[s];
      const lvText = getLevelText(s);
      const cardTitle = lvText.cardTitle || shortLevelCardTitle(lv, s);
      const themeTag = lvText.themeLabel || THEME_LABELS[lv.theme] || 'Sequence';
      const seqBadge = lvText.seqBadge || ('SEQUENCE ' + (ROMANS[s] || String(s + 1)));
      const seqSub = lvText.subtitle || lv.subtitle || '';
      const selectedCls = s === this._selectedLevel ? ' is-selected' : '';

      seqCardsHtml +=
        '<button type="button" class="ac-seq-card' + selectedCls + '" data-seq-idx="' + s + '" aria-pressed="' + (s === this._selectedLevel ? 'true' : 'false') + '">' +
          '<span class="ac-seq-card-inner">' +
            '<span class="ac-seq-head">' +
              '<span class="ac-seq-roman">' + escapeHtml(seqBadge) + '</span>' +
              '<span class="ac-seq-tag">' + escapeHtml(themeTag) + '</span>' +
            '</span>' +
            '<span class="ac-seq-name">' + escapeHtml(cardTitle) + '</span>' +
            '<span class="ac-seq-desc">' + escapeHtml(seqSub) + '</span>' +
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

    const initLevelText = getLevelText(0);

    this._root.innerHTML =
      // ==================== IN-GAME HUD LAYER ====================
      '<div class="ac-hud-layer is-dimmed" data-layer="hud">' +
        '<header class="ac-hud-top">' +
          // Top-Left: Sync Diamonds + Sequence + Feathers + 7/7 Mastery
          '<div class="ac-bevel ac-status-panel">' +
            '<div class="ac-bevel-body ac-status-inner">' +
              '<div class="ac-status-top-row">' +
                '<div class="ac-sync-wrap">' +
                  '<span class="ac-sync-label" data-i18n="hud.sync">' + escapeHtml(t('hud.sync')) + '</span>' +
                  '<div class="ac-sync-diamonds" data-ref="syncDiamonds" role="img" aria-label="' + escapeHtml(t('hud.syncAria', { health: 5, maxHealth: 5 })) + '">' +
                    syncPipsHtml +
                  '</div>' +
                '</div>' +
                '<span class="ac-seq-label" data-ref="seqLabel">' + escapeHtml(initLevelText.hudLabel) + '</span>' +
              '</div>' +
              '<div class="ac-status-bottom-row">' +
                '<span class="ac-metric-chip" data-i18n-title="hud.feathersTitle" title="' + escapeHtml(t('hud.feathersTitle')) + '">' +
                  '<span class="ac-chip-icon">' + featherSvg + '</span>' +
                  '<span data-ref="relicsCount">0 / 0</span>' +
                '</span>' +
                '<span class="ac-metric-chip ac-mastery-chip" data-ref="masteryChip">' +
                  '<span class="ac-mastery-diamond" aria-hidden="true"></span>' +
                  '<span data-ref="masteryCount">' + escapeHtml(t('hud.movesCount', { done: 0, total: order.length })) + '</span>' +
                '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          // Top-Right: Flow Score + Combo + 4 Compact Action Buttons (TAB Cam, E Eagle Vision, M Mute, P Codex)
          '<div class="ac-right-cluster">' +
            '<div class="ac-bevel ac-score-panel">' +
              '<div class="ac-bevel-body ac-score-inner">' +
                '<div class="ac-score-block">' +
                  '<span class="ac-score-kicker" data-i18n="hud.flowScore">' + escapeHtml(t('hud.flowScore')) + '</span>' +
                  '<span class="ac-score-val" data-ref="scoreVal">0</span>' +
                '</div>' +
                '<div class="ac-combo-badge" data-ref="comboBadge">' +
                  '<span class="ac-combo-mult" data-ref="comboMult">×1.0</span>' +
                  '<span class="ac-combo-sub" data-i18n="hud.flow">' + escapeHtml(t('hud.flow')) + '</span>' +
                '</div>' +
                '<div class="ac-combo-bar" aria-hidden="true"><div class="ac-combo-bar-fill" data-ref="comboBar"></div></div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-tool-buttons">' +
              '<button type="button" class="ac-tool-btn ac-cam-btn" data-action="camera" data-cam-mode="chase" title="' + escapeHtml(t('hud.camChaseTitle')) + '" aria-label="' + escapeHtml(t('hud.camChaseTitle')) + '" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner">' +
                  '<span class="ac-tool-mode" data-ref="camModeTag">' + escapeHtml(t('hud.camTagChase')) + '</span>' +
                  '<span class="ac-tool-icon" data-ref="camIcon">' + camChaseSvg + '</span>' +
                  '<span class="ac-tool-key ac-tool-key-wide" data-ref="camKey">TAB</span>' +
                '</span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="eagle" data-i18n-title="hud.eagleBtnTitle" data-i18n-aria="hud.eagleBtnTitle" title="' + escapeHtml(t('hud.eagleBtnTitle')) + '" aria-label="' + escapeHtml(t('hud.eagleBtnTitle')) + '" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon">' + eagleSvg + '</span><span class="ac-tool-key" data-ref="eagleKey">E</span></span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="mute" data-i18n-title="hud.muteBtnTitle" data-i18n-aria="hud.muteBtnTitle" title="' + escapeHtml(t('hud.muteBtnTitle')) + '" aria-label="' + escapeHtml(t('hud.muteBtnTitle')) + '" aria-pressed="false">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon" data-ref="muteIcon">' + soundOnSvg() + '</span><span class="ac-tool-key">M</span></span>' +
              '</button>' +
              '<button type="button" class="ac-tool-btn" data-action="pause" data-i18n-title="hud.pauseBtnTitle" data-i18n-aria="hud.pauseBtnTitle" title="' + escapeHtml(t('hud.pauseBtnTitle')) + '" aria-label="' + escapeHtml(t('hud.pauseBtnTitle')) + '">' +
                '<span class="ac-tool-btn-inner"><span class="ac-tool-icon">' + pauseCodexSvg() + '</span><span class="ac-tool-key" data-ref="pauseKey">P</span></span>' +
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

        // Non-Blocking Animus Tutorial Banner (fires on Mastery Shrine move unlock)
        '<div class="ac-tutorial-slot" role="region" aria-live="polite" aria-atomic="true" data-i18n-aria="tutorial.aria" aria-label="' + escapeHtml(t('tutorial.aria')) + '">' +
          '<div class="ac-bevel ac-tutorial-banner" data-ref="tutorialBanner">' +
            '<div class="ac-bevel-body ac-tutorial-inner">' +
              '<div class="ac-tutorial-icon" data-ref="tutorialIcon"></div>' +
              '<div class="ac-tutorial-copy">' +
                '<div class="ac-tutorial-top">' +
                  '<span class="ac-tutorial-kicker" data-i18n="tutorial.kicker">' + escapeHtml(t('tutorial.kicker')) + '</span>' +
                  '<span class="ac-tutorial-key" data-ref="tutorialKey"></span>' +
                '</div>' +
                '<div class="ac-tutorial-heading">' +
                  '<span class="ac-tutorial-name" data-ref="tutorialName"></span>' +
                  '<span class="ac-tutorial-creed" data-ref="tutorialCreed"></span>' +
                '</div>' +
                '<div class="ac-tutorial-tip" data-ref="tutorialTip"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // Atmospheric 1-Line In-Run Lore Whisper Toast (Relics / Checkpoints / Shrines)
        '<div class="ac-lore-slot" aria-live="polite" aria-atomic="true">' +
          '<div class="ac-lore-toast" data-ref="loreToast">' +
            '<span class="ac-lore-kicker" data-i18n="lore.kicker">' + escapeHtml(t('lore.kicker')) + '</span>' +
            '<span class="ac-lore-text" data-ref="loreText"></span>' +
          '</div>' +
        '</div>' +

        // Contextual Diegetic Prompt Pill (Viewpoint Sync or Vault Ready)
        '<div class="ac-prompt-wrap" data-ref="promptWrap" data-mode="vault">' +
          '<button type="button" class="ac-prompt-pill" data-action="prompt">' +
            '<span class="ac-prompt-pill-inner">' +
              '<span class="ac-prompt-diamond" aria-hidden="true"></span>' +
              '<span data-ref="promptText">' + escapeHtml(t('prompt.vaultReady')) + '</span>' +
              '<span class="ac-prompt-diamond" aria-hidden="true"></span>' +
            '</span>' +
          '</button>' +
        '</div>' +

        // Landscape-First Multi-Touch Controls: Bottom-Left 360° Virtual Joystick + Bottom-Right Action Cluster
        '<div class="ac-touch-controls" data-i18n-aria="touch.controlsAria" aria-label="' + escapeHtml(t('touch.controlsAria')) + '">' +
          '<div class="ac-joystick-zone" data-ref="joystickZone">' +
            '<div class="ac-joystick-pad" data-ref="joystickPad" role="application" data-i18n-aria="touch.joystickAria" aria-label="' + escapeHtml(t('touch.joystickAria')) + '">' +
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
          '<div class="ac-touch-group ac-touch-actions" role="group" data-i18n-aria="touch.actionsAria" aria-label="' + escapeHtml(t('touch.actionsAria')) + '">' +
            '<button type="button" class="ac-touch-btn ac-touch-sync" data-touch="sync" data-ref="touchSyncBtn" data-i18n="touch.sync" data-i18n-aria="touch.syncAria" aria-label="' + escapeHtml(t('touch.syncAria')) + '">' + escapeHtml(t('touch.sync')) + '</button>' +
            '<button type="button" class="ac-touch-btn ac-touch-vlt" data-touch="vault" data-ref="touchVaultBtn" data-i18n="touch.vault" data-i18n-aria="touch.vaultAria" aria-label="' + escapeHtml(t('touch.vaultAria')) + '">' + escapeHtml(t('touch.vault')) + '</button>' +
            '<button type="button" class="ac-touch-btn ac-touch-jmp" data-touch="jump" data-ref="touchJumpBtn" data-i18n="touch.jump" data-i18n-aria="touch.jumpAria" aria-label="' + escapeHtml(t('touch.jumpAria')) + '">' + escapeHtml(t('touch.jump')) + '</button>' +
          '</div>' +
        '</div>' +

        // Bottom 7-Move Parkour Ribbon (Single centered 7-slot row on desktop, balanced 4x2 grid with Codex tile on mobile)
        '<nav class="ac-dock-container" data-i18n-aria="hud.parkourMovesAria" aria-label="' + escapeHtml(t('hud.parkourMovesAria')) + '">' +
          '<div class="ac-move-ribbon" data-ref="moveRibbon">' +
            ribbonHtml +
          '</div>' +
        '</nav>' +

        // Cinematic Post-Hay-Landing Letterbox & Epilogue Quote (2.2s victory_salute hero-orbit beat)
        '<div class="ac-cinema-overlay" data-ref="cinemaOverlay" aria-live="polite">' +
          '<div class="ac-cinema-bar is-top" aria-hidden="true"></div>' +
          '<div class="ac-cinema-bar is-bottom">' +
            '<div class="ac-cinema-act" data-ref="cinemaAct"></div>' +
            '<p class="ac-cinema-quote" data-ref="cinemaQuote"></p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // ==================== TITLE SCREEN OVERLAY ====================
      '<section class="ac-overlay ac-title-overlay" data-screen="title" data-i18n-aria="title.screenAria" aria-label="' + escapeHtml(t('title.screenAria')) + '">' +
        '<div class="ac-bevel ac-title-card">' +
          '<div class="ac-bevel-body ac-title-body">' +
            renderLangSwitcherHtml('title') +

            '<div class="ac-title-hero">' +
              '<div class="ac-crest-emblem">' + titleCrestSvg + '</div>' +
              '<h1 class="ac-main-title" data-i18n="title.main">' + escapeHtml(t('title.main')) + '</h1>' +
              '<div class="ac-subtitle-rule">' +
                '<span class="ac-subtitle-line" aria-hidden="true"></span>' +
                '<span class="ac-subtitle-text" data-i18n="title.subtitle">' + escapeHtml(t('title.subtitle')) + '</span>' +
                '<span class="ac-subtitle-line is-right" aria-hidden="true"></span>' +
              '</div>' +
            '</div>' +

            '<div class="ac-seq-grid" role="group" data-i18n-aria="title.selectSequenceAria" aria-label="' + escapeHtml(t('title.selectSequenceAria')) + '">' +
              seqCardsHtml +
            '</div>' +

            '<div class="ac-showcase-wrap">' +
              '<div class="ac-showcase-kicker" data-i18n="title.repertoireKicker">' + escapeHtml(t('title.repertoireKicker')) + '</div>' +
              '<div class="ac-showcase-strip">' +
                showcaseHtml +
              '</div>' +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="start">' +
                '<span class="ac-btn-primary-inner" data-i18n="title.enterAnimus">' + escapeHtml(t('title.enterAnimus')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary ac-install-btn ac-hidden" data-action="install" data-ref="installBtn">' +
                '<span class="ac-btn-secondary-inner" data-i18n="title.installApp">' + escapeHtml(t('title.installApp')) + '</span>' +
              '</button>' +
            '</div>' +

            '<div class="ac-portrait-tip" aria-live="polite">' +
              '<span class="ac-portrait-tip-diamond" aria-hidden="true"></span>' +
              '<span data-i18n="title.portraitTip">' + escapeHtml(t('title.portraitTip')) + '</span>' +
            '</div>' +

            '<div class="ac-controls-hint">' +
              '<span><kbd class="ac-kbd">WASD</kbd><span data-i18n="controls.move3d">' + escapeHtml(t('controls.move3d')) + '</span></span>' +
              '<span><kbd class="ac-kbd">SPACE</kbd><span data-i18n="controls.jumpMantle">' + escapeHtml(t('controls.jumpMantle')) + '</span></span>' +
              '<span><kbd class="ac-kbd">1–7</kbd><span data-i18n="controls.sevenMoves">' + escapeHtml(t('controls.sevenMoves')) + '</span></span>' +
              '<span><kbd class="ac-kbd">SHIFT / Q</kbd><span data-i18n="controls.smartVault">' + escapeHtml(t('controls.smartVault')) + '</span></span>' +
              '<span><kbd class="ac-kbd">DRAG / WHEEL</kbd><span data-i18n="controls.orbitZoom">' + escapeHtml(t('controls.orbitZoom')) + '</span></span>' +
              '<span><kbd class="ac-kbd">TAB</kbd><span data-i18n="controls.cameraToggle">' + escapeHtml(t('controls.cameraToggle')) + '</span></span>' +
              '<span><kbd class="ac-kbd">E</kbd><span data-i18n="controls.eagleVision">' + escapeHtml(t('controls.eagleVision')) + '</span></span>' +
              '<span><kbd class="ac-kbd">F</kbd><span data-i18n="controls.synchronize">' + escapeHtml(t('controls.synchronize')) + '</span></span>' +
              '<span class="ac-controls-gp-pill"><kbd class="ac-kbd ac-kbd-gp">XBOX / PS / DECK</kbd><span data-i18n="controls.titleGamepadHint">' + escapeHtml(t('controls.titleGamepadHint')) + '</span></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      // ==================== ANIMUS MEMORY BRIEFING OVERLAY ====================
      '<section class="ac-overlay ac-brief-overlay ac-hidden" data-screen="briefing" role="dialog" aria-modal="true" data-i18n-aria="brief.screenAria" aria-label="' + escapeHtml(t('brief.screenAria')) + '">' +
        '<div class="ac-bevel ac-brief-card">' +
          '<div class="ac-bevel-body ac-brief-body">' +
            '<div class="ac-brief-head">' +
              '<span class="ac-brief-crest">' + briefCrestSvg + '</span>' +
              '<div class="ac-brief-meta">' +
                '<div class="ac-brief-kicker" data-i18n="brief.kicker">' + escapeHtml(t('brief.kicker')) + '</div>' +
                '<div class="ac-brief-act" data-ref="briefAct">' + escapeHtml(initLevelText.actBadge) + '</div>' +
                '<h2 class="ac-brief-title" data-ref="briefTitle">' + escapeHtml(initLevelText.name) + '</h2>' +
                '<div class="ac-brief-era" data-ref="briefEra">' + escapeHtml(initLevelText.eraLocation) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-brief-lines" data-ref="briefLines"></div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="begin-memory">' +
                '<span class="ac-btn-primary-inner" data-i18n="brief.beginMemory">' + escapeHtml(t('brief.beginMemory')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="title">' +
                '<span class="ac-btn-secondary-inner" data-i18n="brief.backTitle">' + escapeHtml(t('brief.backTitle')) + '</span>' +
              '</button>' +
            '</div>' +

            '<div class="ac-brief-skip-hint" data-i18n="brief.skipHint">' + escapeHtml(t('brief.skipHint')) + '</div>' +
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
                  '<h2 class="ac-modal-title" id="ac-codex-heading" data-i18n="pause.heading">' + escapeHtml(t('pause.heading')) + '</h2>' +
                  '<div class="ac-modal-sub" data-ref="pauseSeqSub">' + escapeHtml(t('pause.memoryPaused', { seq: initLevelText.name.toUpperCase() })) + '</div>' +
                '</div>' +
              '</div>' +
              renderLangSwitcherHtml('modal') +
            '</div>' +

            '<div class="ac-freerun-bar">' +
              '<div class="ac-freerun-copy">' +
                '<span class="ac-freerun-label" data-i18n="pause.unlockAll">' + escapeHtml(t('pause.unlockAll')) + '</span>' +
                '<span class="ac-freerun-hint" data-i18n="pause.unlockAllHint">' + escapeHtml(t('pause.unlockAllHint')) + '</span>' +
              '</div>' +
              '<button type="button" class="ac-toggle-btn" role="switch" aria-checked="false" data-action="toggle-unlock-all" data-ref="unlockAllBtn">' +
                '<span class="ac-toggle-track" aria-hidden="true"><span class="ac-toggle-knob"></span></span>' +
                '<span class="ac-toggle-state" data-ref="unlockAllLabel">' + escapeHtml(t('pause.unlockAllOff')) + '</span>' +
              '</button>' +
            '</div>' +

            '<div class="ac-codex-grid" data-ref="codexGrid">' +
              codexHtml +
            '</div>' +

            '<div class="ac-controls-sections">' +
              '<div class="ac-controls-section">' +
                '<div class="ac-controls-section-title" data-i18n="controls.desktopHeading">' + escapeHtml(t('controls.desktopHeading')) + '</div>' +
                '<div class="ac-controls-hint ac-controls-hint-modal">' +
                  '<span><kbd class="ac-kbd">WASD</kbd><span data-i18n="controls.move3d">' + escapeHtml(t('controls.move3d')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">SPACE</kbd><span data-i18n="controls.jumpMantle">' + escapeHtml(t('controls.jumpMantle')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">1–7</kbd><span data-i18n="controls.sevenMoves">' + escapeHtml(t('controls.sevenMoves')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">SHIFT / Q / V</kbd><span data-i18n="controls.smartVault">' + escapeHtml(t('controls.smartVault')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">DRAG / WHEEL</kbd><span data-i18n="controls.orbitZoom">' + escapeHtml(t('controls.orbitZoom')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">TAB</kbd><span data-i18n="controls.cameraToggle">' + escapeHtml(t('controls.cameraToggle')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">E</kbd><span data-i18n="controls.eagleVision">' + escapeHtml(t('controls.eagleVision')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">F</kbd><span data-i18n="controls.synchronize">' + escapeHtml(t('controls.synchronize')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">M</kbd><span data-i18n="controls.mute">' + escapeHtml(t('controls.mute')) + '</span></span>' +
                  '<span><kbd class="ac-kbd">BACKSPACE</kbd><span data-i18n="controls.restart">' + escapeHtml(t('controls.restart')) + '</span></span>' +
                '</div>' +
              '</div>' +
              '<div class="ac-controls-section">' +
                '<div class="ac-controls-section-title ac-controls-section-gp" data-i18n="controls.gamepadHeading">' + escapeHtml(t('controls.gamepadHeading')) + '</div>' +
                '<div class="ac-controls-hint ac-controls-hint-modal">' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">L-STICK / D-PAD</kbd><span data-i18n="controls.gpMove">' + escapeHtml(t('controls.gpMove')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">R-STICK</kbd><span data-i18n="controls.gpOrbit">' + escapeHtml(t('controls.gpOrbit')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">A</kbd><span data-i18n="controls.jumpMantle">' + escapeHtml(t('controls.jumpMantle')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">B</kbd><span data-i18n="controls.smartVault">' + escapeHtml(t('controls.smartVault')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">X / LB / RB / LB+RB / Y / LT / RT</kbd><span data-i18n="controls.gpMoves">' + escapeHtml(t('controls.gpMoves')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">Y</kbd><span data-i18n="controls.synchronize">' + escapeHtml(t('controls.synchronize')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">L3 / BACK</kbd><span data-i18n="controls.eagleVision">' + escapeHtml(t('controls.eagleVision')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">R3</kbd><span data-i18n="controls.cameraToggle">' + escapeHtml(t('controls.cameraToggle')) + '</span></span>' +
                  '<span><kbd class="ac-kbd ac-kbd-gp">START</kbd><span data-i18n="controls.gpPause">' + escapeHtml(t('controls.gpPause')) + '</span></span>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-seq-switch-bar">' +
              '<span class="ac-seq-switch-label" data-i18n="pause.switchSequence">' + escapeHtml(t('pause.switchSequence')) + '</span>' +
              seqSwitchHtml +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="resume">' +
                '<span class="ac-btn-primary-inner" data-i18n="pause.resume">' + escapeHtml(t('pause.resume')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="restart">' +
                '<span class="ac-btn-secondary-inner" data-i18n="pause.restart">' + escapeHtml(t('pause.restart')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="title">' +
                '<span class="ac-btn-secondary-inner" data-i18n="pause.titleScreen">' + escapeHtml(t('pause.titleScreen')) + '</span>' +
              '</button>' +
            '</div>' +
            '<div class="ac-renderer-footer" data-ref="rendererFooter" style="margin-top:4px;font-size:10px;line-height:1.3;letter-spacing:0.04em;color:rgba(244,239,230,0.52);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // ==================== SEQUENCE SYNCHRONIZED / EPILOGUE ====================
      '<div class="ac-overlay ac-modal-overlay ac-hidden" data-screen="complete" role="dialog" aria-modal="true" aria-labelledby="ac-complete-heading">' +
        '<div class="ac-bevel ac-modal-card ac-complete-card" data-ref="completeCard">' +
          '<div class="ac-bevel-body ac-modal-body">' +
            '<div class="ac-victory-top">' +
              '<div class="ac-modal-title-group">' +
                '<span class="ac-modal-crest">' + completeCrestSvg + '</span>' +
                '<div>' +
                  '<h2 class="ac-modal-title" id="ac-complete-heading" data-ref="completeHeading">' + escapeHtml(t('complete.heading')) + '</h2>' +
                  '<div class="ac-modal-sub" data-ref="completeSeqName">' + escapeHtml(initLevelText.name.toUpperCase()) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="ac-grade-wrap">' +
                '<div class="ac-score-block">' +
                  '<span class="ac-score-kicker" data-i18n="complete.syncGrade">' + escapeHtml(t('complete.syncGrade')) + '</span>' +
                '</div>' +
                '<div class="ac-grade-diamond" data-i18n-aria="complete.syncGrade" aria-label="' + escapeHtml(t('complete.syncGrade')) + '">' +
                  '<span class="ac-grade-letter" data-ref="completeGrade">S</span>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="ac-epilogue-box">' +
              '<div class="ac-epilogue-meta">' +
                '<span class="ac-epilogue-kicker" data-i18n="complete.epilogueKicker">' + escapeHtml(t('complete.epilogueKicker')) + '</span>' +
                '<span class="ac-epilogue-act" data-ref="completeEpilogueAct">' + escapeHtml(initLevelText.actBadge) + '</span>' +
              '</div>' +
              '<div class="ac-epilogue-title" data-ref="completeEpilogueTitle">' + escapeHtml(initLevelText.epilogueTitle) + '</div>' +
              '<p class="ac-epilogue-body" data-ref="completeEpilogueBody">' + escapeHtml(initLevelText.epilogueBody) + '</p>' +
            '</div>' +

            '<div class="ac-victory-stats">' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label" data-i18n="hud.flowScore">' + escapeHtml(t('hud.flowScore')) + '</span>' +
                '<span class="ac-stat-value is-gold" data-ref="completeScore">0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label" data-i18n="complete.maxCombo">' + escapeHtml(t('complete.maxCombo')) + '</span>' +
                '<span class="ac-stat-value is-cyan" data-ref="completeMaxCombo">×1.0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label" data-i18n="complete.feathers">' + escapeHtml(t('complete.feathers')) + '</span>' +
                '<span class="ac-stat-value" data-ref="completeFeathers">0 / 0</span>' +
              '</div>' +
              '<div class="ac-stat-box">' +
                '<span class="ac-stat-label" data-i18n="complete.parkourMastery">' + escapeHtml(t('complete.parkourMastery')) + '</span>' +
                '<span class="ac-stat-value is-gold" data-ref="completeMastery">0 / ' + order.length + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="ac-showcase-wrap">' +
              '<div class="ac-showcase-kicker" data-i18n="complete.masteryGridKicker">' + escapeHtml(t('complete.masteryGridKicker')) + '</div>' +
              '<div class="ac-mastery-grid" data-ref="victoryMasteryGrid">' +
                victoryMasteryHtml +
              '</div>' +
            '</div>' +

            '<div class="ac-cta-row">' +
              '<button type="button" class="ac-btn-primary" data-action="next-seq">' +
                '<span class="ac-btn-primary-inner" data-i18n="complete.nextSequence">' + escapeHtml(t('complete.nextSequence')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="restart">' +
                '<span class="ac-btn-secondary-inner" data-i18n="complete.replaySequence">' + escapeHtml(t('complete.replaySequence')) + '</span>' +
              '</button>' +
              '<button type="button" class="ac-btn-secondary" data-action="title">' +
                '<span class="ac-btn-secondary-inner" data-i18n="pause.titleScreen">' + escapeHtml(t('pause.titleScreen')) + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // ==================== MOBILE PORTRAIT ROTATE OVERLAY ====================
      '<div class="ac-rotate-overlay" data-ref="rotateOverlay" data-active-play="false" role="dialog" data-i18n-aria="rotate.aria" aria-label="' + escapeHtml(t('rotate.aria')) + '">' +
        '<div class="ac-bevel ac-rotate-card">' +
          '<div class="ac-bevel-body ac-rotate-body">' +
            '<div class="ac-rotate-icon" aria-hidden="true">' + rotateLandscapeSvg() + '</div>' +
            '<h2 class="ac-rotate-title" data-i18n="rotate.title">' + escapeHtml(t('rotate.title')) + '</h2>' +
            '<p class="ac-rotate-sub" data-i18n="rotate.subtitle">' + escapeHtml(t('rotate.subtitle')) + '</p>' +
            '<button type="button" class="ac-btn-secondary ac-rotate-dismiss" data-action="dismiss-rotate">' +
              '<span class="ac-btn-secondary-inner" data-i18n="rotate.dismiss">' + escapeHtml(t('rotate.dismiss')) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Cache element references once for zero-query 60fps updates
    const q = (sel) => this._root.querySelector(sel);
    this._el.hudLayer = q('[data-layer="hud"]');
    this._el.titleScreen = q('[data-screen="title"]');
    this._el.briefScreen = q('[data-screen="briefing"]');
    this._el.pauseScreen = q('[data-screen="pause"]');
    this._el.completeScreen = q('[data-screen="complete"]');
    this._el.rotateOverlay = q('[data-ref="rotateOverlay"]');
    this._el.installBtn = q('[data-ref="installBtn"]');
    this._el.rendererFooter = q('[data-ref="rendererFooter"]');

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
    this._el.camKey = q('[data-ref="camKey"]');
    this._el.eagleBtn = q('[data-action="eagle"]');
    this._el.eagleKey = q('[data-ref="eagleKey"]');
    this._el.muteBtn = q('[data-action="mute"]');
    this._el.muteIcon = q('[data-ref="muteIcon"]');
    this._el.pauseBtn = q('[data-action="pause"]');
    this._el.pauseKey = q('[data-ref="pauseKey"]');

    this._el.callout = q('[data-ref="callout"]');
    this._el.calloutTitle = q('[data-ref="calloutTitle"]');
    this._el.calloutSub = q('[data-ref="calloutSub"]');

    this._el.tutorialBanner = q('[data-ref="tutorialBanner"]');
    this._el.tutorialIcon = q('[data-ref="tutorialIcon"]');
    this._el.tutorialKey = q('[data-ref="tutorialKey"]');
    this._el.tutorialName = q('[data-ref="tutorialName"]');
    this._el.tutorialCreed = q('[data-ref="tutorialCreed"]');
    this._el.tutorialTip = q('[data-ref="tutorialTip"]');

    this._el.loreToast = q('[data-ref="loreToast"]');
    this._el.loreText = q('[data-ref="loreText"]');

    this._el.cinemaOverlay = q('[data-ref="cinemaOverlay"]');
    this._el.cinemaAct = q('[data-ref="cinemaAct"]');
    this._el.cinemaQuote = q('[data-ref="cinemaQuote"]');

    this._el.promptWrap = q('[data-ref="promptWrap"]');
    this._el.promptText = q('[data-ref="promptText"]');

    this._el.joystickZone = q('[data-ref="joystickZone"]');
    this._el.joystickPad = q('[data-ref="joystickPad"]');
    this._el.joystickKnob = q('[data-ref="joystickKnob"]');
    this._el.touchSyncBtn = q('[data-ref="touchSyncBtn"]');
    this._el.touchVaultBtn = q('[data-ref="touchVaultBtn"]');
    this._el.touchJumpBtn = q('[data-ref="touchJumpBtn"]');

    this._el.briefAct = q('[data-ref="briefAct"]');
    this._el.briefTitle = q('[data-ref="briefTitle"]');
    this._el.briefEra = q('[data-ref="briefEra"]');
    this._el.briefLines = q('[data-ref="briefLines"]');

    this._el.pauseSeqSub = q('[data-ref="pauseSeqSub"]');
    this._el.unlockAllBtn = q('[data-ref="unlockAllBtn"]');
    this._el.unlockAllLabel = q('[data-ref="unlockAllLabel"]');

    this._el.completeCard = q('[data-ref="completeCard"]');
    this._el.completeHeading = q('[data-ref="completeHeading"]');
    this._el.completeSeqName = q('[data-ref="completeSeqName"]');
    this._el.completeEpilogueAct = q('[data-ref="completeEpilogueAct"]');
    this._el.completeEpilogueTitle = q('[data-ref="completeEpilogueTitle"]');
    this._el.completeEpilogueBody = q('[data-ref="completeEpilogueBody"]');
    this._el.completeGrade = q('[data-ref="completeGrade"]');
    this._el.completeScore = q('[data-ref="completeScore"]');
    this._el.completeMaxCombo = q('[data-ref="completeMaxCombo"]');
    this._el.completeFeathers = q('[data-ref="completeFeathers"]');
    this._el.completeMastery = q('[data-ref="completeMastery"]');
    this._el.nextSeqBtn = q('[data-action="next-seq"]');

    this._el.seqCards = Array.from(this._root.querySelectorAll('[data-seq-idx]'));
    this._el.switchSeqBtns = Array.from(this._root.querySelectorAll('[data-switch-seq]'));
    this._el.langBtns = Array.from(this._root.querySelectorAll('[data-lang]'));
    this._el.showcaseItems = {};
    this._el.codexItems = {};
    this._el.victoryTiles = {};

    const medNodes = this._root.querySelectorAll('[data-move-id]');
    for (let m = 0; m < medNodes.length; m++) {
      this._medallions[medNodes[m].getAttribute('data-move-id')] = medNodes[m];
    }
    const showcaseNodes = this._root.querySelectorAll('[data-showcase-move]');
    for (let sh = 0; sh < showcaseNodes.length; sh++) {
      this._el.showcaseItems[showcaseNodes[sh].getAttribute('data-showcase-move')] = showcaseNodes[sh];
    }
    const codexNodes = this._root.querySelectorAll('[data-codex-move]');
    for (let c = 0; c < codexNodes.length; c++) {
      this._el.codexItems[codexNodes[c].getAttribute('data-codex-move')] = codexNodes[c];
    }
    const vicNodes = this._root.querySelectorAll('[data-victory-move]');
    for (let v = 0; v < vicNodes.length; v++) {
      this._el.victoryTiles[vicNodes[v].getAttribute('data-victory-move')] = vicNodes[v];
    }

    this._syncBriefing(0);
    this._bindEvents();
  }

  _syncBriefing(levelIndex) {
    const idx = Math.max(0, Number(levelIndex) | 0);
    const lvText = getLevelText(idx);
    if (this._el.briefAct) this._el.briefAct.textContent = lvText.actBadge || lvText.seqBadge;
    if (this._el.briefTitle) this._el.briefTitle.textContent = lvText.name;
    if (this._el.briefEra) this._el.briefEra.textContent = lvText.eraLocation || lvText.subtitle;
    if (this._el.briefLines) {
      const lines = Array.isArray(lvText.briefLines) ? lvText.briefLines : [];
      let html = '';
      for (let i = 0; i < lines.length; i++) {
        html += '<p class="ac-brief-line">' + escapeHtml(lines[i]) + '</p>';
      }
      this._el.briefLines.innerHTML = html;
    }
  }

  _applyTranslations() {
    if (!this._root) return;
    const activeLang = getLang();

    // 1. Sync all EN | CA | ES buttons across Title & Pause/Codex
    if (this._el.langBtns) {
      for (let i = 0; i < this._el.langBtns.length; i++) {
        const btn = this._el.langBtns[i];
        const isAct = btn.getAttribute('data-lang') === activeLang;
        btn.classList.toggle('is-active', isAct);
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      }
    }

    // 2. Refresh all static data-i18n text, aria-label, and title attributes
    const textNodes = this._root.querySelectorAll('[data-i18n]');
    for (let i = 0; i < textNodes.length; i++) {
      const key = textNodes[i].getAttribute('data-i18n');
      if (key) textNodes[i].textContent = t(key);
    }

    const ariaNodes = this._root.querySelectorAll('[data-i18n-aria]');
    for (let i = 0; i < ariaNodes.length; i++) {
      const key = ariaNodes[i].getAttribute('data-i18n-aria');
      if (key) ariaNodes[i].setAttribute('aria-label', t(key));
    }

    const titleNodes = this._root.querySelectorAll('[data-i18n-title]');
    for (let i = 0; i < titleNodes.length; i++) {
      const key = titleNodes[i].getAttribute('data-i18n-title');
      if (key) titleNodes[i].setAttribute('title', t(key));
    }

    // 3. Refresh all 7 move ribbons, showcase, codex descriptions & victory tiles
    const order = getMoveOrder();
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const def = getMoveDef(id);
      const mvText = getMoveText(id);
      const shortName = mvText.shortName || SHORT_NAMES[id] || def.name || id;
      const moveDesc = mvText.description || def.description || def.creedTitle || '';
      const keyRaw = this._inputMode === 'gamepad'
        ? (GAMEPAD_MOVE_KEYS[id] || def.key || String(i + 1))
        : (def.key || String(i + 1));

      const med = this._medallions[id];
      if (med) {
        const isLocked = med.classList.contains('is-locked');
        med.setAttribute(
          'aria-label',
          isLocked
            ? t('hud.moveLockedAria', { name: shortName })
            : t('hud.moveAria', { name: shortName, key: keyRaw })
        );
        if (isLocked) {
          med.setAttribute('title', t('hud.moveLockedTitle'));
        } else {
          med.removeAttribute('title');
        }
        const nameEl = med.querySelector('.ac-medallion-name');
        if (nameEl) nameEl.textContent = shortName;
      }

      const sh = this._el.showcaseItems && this._el.showcaseItems[id];
      if (sh) {
        const shName = sh.querySelector('.ac-showcase-name');
        if (shName) shName.textContent = shortName;
      }

      const codex = this._el.codexItems && this._el.codexItems[id];
      if (codex) {
        const cName = codex.querySelector('.ac-codex-name');
        const cDesc = codex.querySelector('.ac-codex-desc');
        if (cName) cName.textContent = shortName;
        if (cDesc) cDesc.textContent = moveDesc;
      }

      const vic = this._el.victoryTiles && this._el.victoryTiles[id];
      if (vic) {
        const vName = vic.querySelector('.ac-mastery-tile-name');
        if (vName) vName.textContent = shortName;
      }
    }

    // 4. Refresh all 3 Sequence selector cards & pause mini sequence switcher
    const levels = getLevels();
    for (let s = 0; s < levels.length; s++) {
      const lvText = getLevelText(s);
      const card = this._el.seqCards && this._el.seqCards[s];
      if (card) {
        const romanEl = card.querySelector('.ac-seq-roman');
        const tagEl = card.querySelector('.ac-seq-tag');
        const nameEl = card.querySelector('.ac-seq-name');
        const descEl = card.querySelector('.ac-seq-desc');
        if (romanEl) romanEl.textContent = lvText.seqBadge;
        if (tagEl) tagEl.textContent = lvText.themeLabel;
        if (nameEl) nameEl.textContent = lvText.cardTitle;
        if (descEl) descEl.textContent = lvText.subtitle;
      }
      const swBtn = this._el.switchSeqBtns && this._el.switchSeqBtns[s];
      if (swBtn) {
        swBtn.textContent = lvText.cardTitle;
      }
    }

    // 5. Refresh Briefing, Tutorial Banner, Lore Whisper, Cinema Quote & Unlock-All state
    this._syncBriefing(this._selectedLevel);

    if (this._activeTutorialMoveId && this._el.tutorialBanner && this._el.tutorialBanner.classList.contains('is-visible')) {
      this._populateTutorialBanner(this._activeTutorialMoveId);
    }

    if (this._activeLoreInfo && this._el.loreToast && this._el.loreToast.classList.contains('is-visible')) {
      const whisper = getLoreWhisper(this._activeLoreInfo.levelIndex, this._activeLoreInfo.indexOrKey);
      if (whisper && this._el.loreText) this._el.loreText.textContent = whisper;
    }

    if (this._cinemaLevelIdx >= 0 && this._el.cinemaOverlay && this._el.cinemaOverlay.classList.contains('is-visible')) {
      const lvText = getLevelText(this._cinemaLevelIdx);
      if (this._el.cinemaAct) this._el.cinemaAct.textContent = lvText.actBadge || lvText.seqBadge;
      if (this._el.cinemaQuote) this._el.cinemaQuote.textContent = lvText.epilogueQuote || '';
    }

    // 6. Reset diff-cache so dynamic HUD labels & prompts immediately refresh
    this._prev.health = -1;
    this._prev.maxHealth = -1;
    this._prev.seqTitle = '';
    this._prev.masteryCount = -1;
    this._prev.score = -1;
    this._prev.cameraMode = '';
    this._prev.promptKey = '';
    this._prev.unlockAll = null;

    // 7. Re-sync Codex/Victory and live HUD state without changing active screen or selection
    this._syncCodexAndVictory(this._lastState);
    if (this._lastState) {
      this.update(this._lastState);
    } else {
      const initLv = getLevelText(this._selectedLevel);
      if (this._el.seqLabel) this._el.seqLabel.textContent = initLv.hudLabel;
      if (this._el.masteryCount) {
        this._el.masteryCount.textContent = t('hud.movesCount', { done: 0, total: order.length });
      }
      if (this._el.promptText) this._el.promptText.textContent = t('prompt.vaultReady');
    }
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

      // Language selector button (EN | CA | ES) on Title Screen & Pause/Codex Modal
      const langCode = btn.getAttribute('data-lang');
      if (langCode) {
        setLang(langCode);
        return;
      }

      // Move medallion click (skip if already fired immediately on pointerdown)
      const moveId = btn.getAttribute('data-move-id');
      if (moveId) {
        if (btn._lastPtrDown && Date.now() - btn._lastPtrDown < 450) {
          return;
        }
        if (btn.classList.contains('is-locked')) {
          this.showCallout(t('callout.moveLockedTitle'), t('callout.moveLockedSub'), 'cyan');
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
          if (typeof this._cb.onOpenBriefing === 'function') {
            this._cb.onOpenBriefing(this._selectedLevel);
          } else if (typeof this._cb.onStart === 'function') {
            this._cb.onStart(this._selectedLevel);
          }
          break;
        case 'begin-memory':
          this._tryLockLandscape();
          if (typeof this._cb.onBeginMemory === 'function') {
            this._cb.onBeginMemory(this._selectedLevel);
          } else if (typeof this._cb.onStart === 'function') {
            this._cb.onStart(this._selectedLevel);
          }
          break;
        case 'install':
          if (typeof this._cb.onInstallApp === 'function') this._cb.onInstallApp();
          break;
        case 'toggle-unlock-all':
          if (typeof this._cb.onToggleUnlockAll === 'function') this._cb.onToggleUnlockAll();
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
          if (typeof this._cb.onOpenBriefing === 'function') {
            this._cb.onOpenBriefing(nextIdx);
          } else if (typeof this._cb.onStart === 'function') {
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
          } else if (typeof this._cb.onTouchInput === 'function') {
            this._cb.onTouchInput('vault', true);
            setTimeout(() => {
              if (typeof this._cb.onTouchInput === 'function') this._cb.onTouchInput('vault', false);
            }, 90);
          } else if (typeof this._cb.onMove === 'function') {
            this._cb.onMove('kong');
          }
          break;
        default:
          break;
      }
    });

    // Immediate zero-latency multi-touch pointerdown for all 7 Parkour Move Medallions
    const medNodes = this._root.querySelectorAll('[data-move-id]');
    for (let m = 0; m < medNodes.length; m++) {
      const med = medNodes[m];
      const moveId = med.getAttribute('data-move-id');
      med.addEventListener('pointerdown', (ev) => {
        if (ev.button && ev.button !== 0) return;
        ev.preventDefault();
        med._lastPtrDown = Date.now();
        if (med.classList.contains('is-locked')) {
          this.showCallout(t('callout.moveLockedTitle'), t('callout.moveLockedSub'), 'cyan');
          return;
        }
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
    for (let i = 0; i < touchBtns.length; i++) {
      const tb = touchBtns[i];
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
    this._syncBriefing(idx);
  }

  _syncUnlockAllToggle(isOn) {
    const active = !!isOn;
    if (this._el.unlockAllBtn) {
      this._el.unlockAllBtn.classList.toggle('is-on', active);
      this._el.unlockAllBtn.setAttribute('aria-checked', active ? 'true' : 'false');
    }
    if (this._el.unlockAllLabel) {
      this._el.unlockAllLabel.textContent = active ? t('pause.unlockAllOn') : t('pause.unlockAllOff');
    }
  }

  _syncCodexAndVictory(data) {
    const st = data || this._lastState || {};
    const p = st.player || {};
    const stats = st.stats || {};
    const level = st.level || null;
    const levels = getLevels();
    const lvlIdx = typeof st.levelIndex === 'number'
      ? st.levelIndex
      : (level && typeof level.index === 'number' ? level.index : this._selectedLevel);
    this._setSelectedLevel(lvlIdx);

    const activeLevel = level || levels[lvlIdx] || levels[0];
    const lvText = getLevelText(lvlIdx);
    const seqName = (lvText && lvText.name) || (activeLevel && activeLevel.name) || ('Sequence ' + (ROMANS[lvlIdx] || (lvlIdx + 1)));

    if (this._el.pauseSeqSub) {
      this._el.pauseSeqSub.textContent = t('pause.memoryPaused', { seq: seqName.toUpperCase() });
    }

    const unlockAllOn = !!(st.unlockAll || st.unlockAllMoves || p.unlockAll);
    this._syncUnlockAllToggle(unlockAllOn);

    const order = getMoveOrder();
    const masteredSrc = stats.movesMastered || stats.masteredMoves || null;
    const unlockedSrc = p.unlockedMoves || st.unlockedMoves || null;
    const masteredCount = typeof stats.movesMasteredCount === 'number'
      ? stats.movesMasteredCount
      : countMastered(masteredSrc, order);

    // Update Codex & Victory mastered + locked markers
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const done = hasMastered(masteredSrc, id);
      const unlocked = unlockAllOn || lvlIdx > 0 || isMoveUnlocked(unlockedSrc, id);
      const cNode = this._el.codexItems[id];
      if (cNode) {
        cNode.classList.toggle('is-mastered', done);
        cNode.classList.toggle('is-locked', !unlocked);
      }
      const vNode = this._el.victoryTiles[id];
      if (vNode) {
        vNode.classList.toggle('is-mastered', done);
        const stateEl = vNode.querySelector('.ac-mastery-tile-state');
        if (stateEl) stateEl.textContent = done ? t('complete.mastered') : t('complete.unperformed');
      }
    }

    // Populate Victory / Grand Finale Epilogue Screen
    const isFinale = lvlIdx >= levels.length - 1;
    if (this._el.completeCard) {
      this._el.completeCard.classList.toggle('is-finale', isFinale);
    }
    if (this._el.completeHeading) {
      this._el.completeHeading.textContent = isFinale ? t('complete.finaleHeading') : t('complete.heading');
    }
    if (this._el.completeSeqName) {
      this._el.completeSeqName.textContent = seqName.toUpperCase();
    }
    if (this._el.completeEpilogueAct) {
      this._el.completeEpilogueAct.textContent = lvText.actBadge || lvText.seqBadge;
    }
    if (this._el.completeEpilogueTitle) {
      this._el.completeEpilogueTitle.textContent = lvText.epilogueTitle || '';
    }
    if (this._el.completeEpilogueBody) {
      this._el.completeEpilogueBody.textContent = lvText.epilogueBody || '';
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

  _syncInputModeLabels() {
    if (!this._root) return;
    const isGamepad = this._inputMode === 'gamepad';
    const order = getMoveOrder();
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const med = this._medallions && this._medallions[id];
      if (!med) continue;
      const def = getMoveDef(id);
      const mvText = getMoveText(id);
      const shortName = mvText.shortName || SHORT_NAMES[id] || def.name || id;
      const keyLabel = isGamepad
        ? (GAMEPAD_MOVE_KEYS[id] || def.key || String(i + 1))
        : (def.key || String(i + 1));
      const keyEl = med.querySelector('.ac-medallion-key');
      if (keyEl) {
        keyEl.textContent = keyLabel;
      }
      if (!med.classList.contains('is-locked')) {
        med.setAttribute('aria-label', t('hud.moveAria', { name: shortName, key: keyLabel }));
      }
    }

    if (this._el.camKey) {
      this._el.camKey.textContent = isGamepad ? 'R3' : 'TAB';
    }
    if (this._el.eagleKey) {
      this._el.eagleKey.textContent = isGamepad ? 'L3' : 'E';
    }
    if (this._el.pauseKey) {
      this._el.pauseKey.textContent = isGamepad ? 'START' : 'P';
      this._el.pauseKey.classList.toggle('ac-tool-key-wide', isGamepad);
    }

    if (this._activeTutorialMoveId && this._el.tutorialBanner && this._el.tutorialBanner.classList.contains('is-visible')) {
      this._populateTutorialBanner(this._activeTutorialMoveId);
    }
  }

  setInputMode(mode) {
    const next = mode === 'gamepad' || mode === 'touch' ? mode : 'desktop';
    const changed = next !== this._inputMode;
    this._inputMode = next;
    if (this._root) {
      this._root.setAttribute('data-input-mode', next);
    }
    if (next !== 'touch') {
      this._resetJoystick();
    }
    if (changed) {
      this._syncInputModeLabels();
      this._prev.promptKey = '';
      if (this._lastState) {
        this.update(this._lastState);
      }
    }
    return this._inputMode;
  }

  setRendererInfo(mode, info) {
    if (!this._el || !this._el.rendererFooter) return;
    const label = mode === 'canvas3d' ? '3D Canvas-2D' : (mode === 'webgl1' ? 'WebGL1' : 'WebGL2');
    const text = info ? `Engine: ${label} · ${info}` : `Engine: ${label}`;
    this._el.rendererFooter.textContent = text;
    this._el.rendererFooter.title = text;
  }

  showScreen(name, data) {
    this._screen = name || 'title';
    if (data) this._lastState = data;
    if (!this._root) return;

    const isTitle = this._screen === 'title';
    const isBriefing = this._screen === 'briefing';
    const isPlaying = this._screen === 'playing';
    const isPause = this._screen === 'pause';
    const isComplete = this._screen === 'complete';

    this._root.setAttribute('data-screen-mode', this._screen);

    if (this._el.titleScreen) {
      this._el.titleScreen.classList.toggle('ac-hidden', !isTitle);
      this._el.titleScreen.inert = !isTitle;
    }
    if (this._el.briefScreen) {
      this._el.briefScreen.classList.toggle('ac-hidden', !isBriefing);
      this._el.briefScreen.inert = !isBriefing;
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
      this._el.hudLayer.classList.toggle('is-dimmed', isTitle || isBriefing);
      this._el.hudLayer.inert = !isPlaying;
    }
    if (this._el.rotateOverlay) {
      this._el.rotateOverlay.setAttribute('data-active-play', isPlaying ? 'true' : 'false');
    }
    if (!isPlaying) {
      this._resetJoystick();
      this.hideTutorialBanner();
      this.hideLoreWhisper();
      if (!isComplete) {
        this.hideCinematicQuote();
      }
    }
    if (isComplete) {
      this.hideCinematicQuote();
    }

    if (data && typeof data.selectedLevel === 'number') {
      this._setSelectedLevel(data.selectedLevel);
    } else if (data && typeof data.levelIndex === 'number') {
      this._setSelectedLevel(data.levelIndex);
    }

    if (isBriefing) {
      this._syncBriefing(this._selectedLevel);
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
    // Never overlap an active Tutorial Banner — let Tutorial Banner hold center-top priority
    if (this._el.tutorialBanner && this._el.tutorialBanner.classList.contains('is-visible')) {
      return;
    }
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

  _populateTutorialBanner(moveId) {
    const def = getMoveDef(moveId);
    const mvText = getMoveText(moveId);
    const shortName = mvText.shortName || SHORT_NAMES[moveId] || def.name || moveId;
    const creedTitle = mvText.creedTitle || def.creedTitle || '';
    const tip = mvText.tutorialTip || mvText.description || def.description || '';
    const keyLabel = this._inputMode === 'gamepad'
      ? ('[' + (GAMEPAD_MOVE_KEYS[moveId] || def.key || '') + ']')
      : ('[' + (def.key || '') + (def.altKey ? ' / ' + def.altKey : '') + ']');

    if (this._el.tutorialIcon) {
      this._el.tutorialIcon.innerHTML = spriteSvg('getMoveIconSvg', moveId, fallbackMoveSvg);
    }
    if (this._el.tutorialKey) this._el.tutorialKey.textContent = keyLabel;
    if (this._el.tutorialName) this._el.tutorialName.textContent = shortName.toUpperCase();
    if (this._el.tutorialCreed) {
      this._el.tutorialCreed.textContent = creedTitle ? '· ' + creedTitle : '';
    }
    if (this._el.tutorialTip) this._el.tutorialTip.textContent = tip;
  }

  showTutorialBanner(moveId) {
    if (!this._el.tutorialBanner || !moveId) return;
    // Clear any competing callout so center-top never overlaps
    if (this._el.callout) {
      this._el.callout.classList.remove('is-visible', 'is-fading');
    }
    if (this._tutorialFadeTimer) {
      clearTimeout(this._tutorialFadeTimer);
      this._tutorialFadeTimer = null;
    }
    if (this._tutorialHideTimer) {
      clearTimeout(this._tutorialHideTimer);
      this._tutorialHideTimer = null;
    }

    this._activeTutorialMoveId = moveId;
    this._populateTutorialBanner(moveId);

    const banner = this._el.tutorialBanner;
    banner.classList.remove('is-visible', 'is-fading');
    void banner.offsetWidth;
    banner.classList.add('is-visible');

    this._tutorialFadeTimer = setTimeout(() => {
      if (this._el.tutorialBanner) this._el.tutorialBanner.classList.add('is-fading');
    }, 5200);

    this._tutorialHideTimer = setTimeout(() => {
      if (this._el.tutorialBanner) {
        this._el.tutorialBanner.classList.remove('is-visible', 'is-fading');
      }
      this._activeTutorialMoveId = null;
    }, 5700);
  }

  hideTutorialBanner() {
    if (this._tutorialFadeTimer) {
      clearTimeout(this._tutorialFadeTimer);
      this._tutorialFadeTimer = null;
    }
    if (this._tutorialHideTimer) {
      clearTimeout(this._tutorialHideTimer);
      this._tutorialHideTimer = null;
    }
    this._activeTutorialMoveId = null;
    if (this._el.tutorialBanner) {
      this._el.tutorialBanner.classList.remove('is-visible', 'is-fading');
    }
  }

  pulseUnlockedMove(moveId) {
    const med = this._medallions && this._medallions[moveId];
    if (!med) return;
    med.classList.remove('is-locked');
    med.removeAttribute('aria-disabled');
    med.classList.remove('is-just-unlocked');
    void med.offsetWidth;
    med.classList.add('is-just-unlocked');

    if (this._unlockPulseTimers[moveId]) {
      clearTimeout(this._unlockPulseTimers[moveId]);
    }
    this._unlockPulseTimers[moveId] = setTimeout(() => {
      if (this._medallions[moveId]) {
        this._medallions[moveId].classList.remove('is-just-unlocked');
      }
      delete this._unlockPulseTimers[moveId];
    }, 2600);
  }

  showLoreWhisper(textOrKey, levelIndex) {
    if (!this._el.loreToast || !this._el.loreText) return;
    if (this._screen !== 'playing') return;

    const lvlIdx = typeof levelIndex === 'number' ? levelIndex : this._selectedLevel;
    let displayText = '';
    if (typeof textOrKey === 'number') {
      displayText = getLoreWhisper(lvlIdx, textOrKey);
      this._activeLoreInfo = { levelIndex: lvlIdx, indexOrKey: textOrKey };
    } else if (typeof textOrKey === 'string' && textOrKey.trim()) {
      // If it looks like a key (e.g. "seq1_lore_2" or no spaces), resolve through i18n
      if (!/\s/.test(textOrKey.trim())) {
        displayText = getLoreWhisper(lvlIdx, textOrKey.trim());
        this._activeLoreInfo = { levelIndex: lvlIdx, indexOrKey: textOrKey.trim() };
      } else {
        displayText = textOrKey.trim();
        this._activeLoreInfo = null;
      }
    } else {
      displayText = getLoreWhisper(lvlIdx, 0);
      this._activeLoreInfo = { levelIndex: lvlIdx, indexOrKey: 0 };
    }

    if (!displayText) return;

    if (this._loreFadeTimer) {
      clearTimeout(this._loreFadeTimer);
      this._loreFadeTimer = null;
    }
    if (this._loreHideTimer) {
      clearTimeout(this._loreHideTimer);
      this._loreHideTimer = null;
    }

    this._el.loreText.textContent = displayText;
    const toast = this._el.loreToast;
    toast.classList.remove('is-visible', 'is-fading');
    void toast.offsetWidth;
    toast.classList.add('is-visible');

    this._loreFadeTimer = setTimeout(() => {
      if (this._el.loreToast) this._el.loreToast.classList.add('is-fading');
    }, 4300);

    this._loreHideTimer = setTimeout(() => {
      if (this._el.loreToast) {
        this._el.loreToast.classList.remove('is-visible', 'is-fading');
      }
      this._activeLoreInfo = null;
    }, 4800);
  }

  hideLoreWhisper() {
    if (this._loreFadeTimer) {
      clearTimeout(this._loreFadeTimer);
      this._loreFadeTimer = null;
    }
    if (this._loreHideTimer) {
      clearTimeout(this._loreHideTimer);
      this._loreHideTimer = null;
    }
    this._activeLoreInfo = null;
    if (this._el.loreToast) {
      this._el.loreToast.classList.remove('is-visible', 'is-fading');
    }
  }

  showCinematicQuote(levelIndex) {
    if (!this._el.cinemaOverlay) return;
    const idx = typeof levelIndex === 'number' ? levelIndex : this._selectedLevel;
    this._cinemaLevelIdx = idx;
    const lvText = getLevelText(idx);
    if (this._el.cinemaAct) {
      this._el.cinemaAct.textContent = lvText.actBadge || lvText.seqBadge;
    }
    if (this._el.cinemaQuote) {
      this._el.cinemaQuote.textContent = lvText.epilogueQuote || '';
    }
    this.hideTutorialBanner();
    this.hideLoreWhisper();
    if (this._el.callout) {
      this._el.callout.classList.remove('is-visible', 'is-fading');
    }
    this._el.cinemaOverlay.classList.add('is-visible');
    if (this._el.hudLayer) {
      this._el.hudLayer.classList.add('is-cinema');
    }
  }

  hideCinematicQuote() {
    this._cinemaLevelIdx = -1;
    if (this._el.cinemaOverlay) {
      this._el.cinemaOverlay.classList.remove('is-visible');
    }
    if (this._el.hudLayer) {
      this._el.hudLayer.classList.remove('is-cinema');
    }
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
      this._el.syncDiamonds.setAttribute('aria-label', t('hud.syncAria', { health, maxHealth }));
    }

    // 2. Sequence Title Label
    const lvlIdx = typeof state.levelIndex === 'number' ? state.levelIndex : (level && typeof level.index === 'number' ? level.index : 0);
    const lvText = getLevelText(lvlIdx);
    const seqTitle = (lvText && lvText.hudLabel) || (level && level.name
      ? level.name.replace(/^Sequence\s+/i, 'SEQ ')
      : ('SEQ ' + (ROMANS[lvlIdx] || (lvlIdx + 1))));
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

    // 5. Camera Mode, Eagle Vision, Mute & Free-Run Unlock-All States
    const camMode = state.cameraMode === 'side' ? 'side' : 'chase';
    if (camMode !== prev.cameraMode) {
      prev.cameraMode = camMode;
      const isSide = camMode === 'side';
      const camTitle = isSide ? t('hud.camSideTitle') : t('hud.camChaseTitle');
      this._el.cameraBtn.setAttribute('data-cam-mode', camMode);
      this._el.cameraBtn.classList.toggle('is-side', isSide);
      this._el.cameraBtn.setAttribute('aria-pressed', isSide ? 'true' : 'false');
      this._el.cameraBtn.setAttribute('title', camTitle);
      this._el.cameraBtn.setAttribute('aria-label', camTitle);
      this._el.camIcon.innerHTML = cameraSvg(camMode);
      if (this._el.camModeTag) {
        this._el.camModeTag.textContent = isSide ? t('hud.camTagSide') : t('hud.camTagChase');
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

    const unlockAllOn = !!(state.unlockAll || state.unlockAllMoves || p.unlockAll);
    if (unlockAllOn !== prev.unlockAll) {
      prev.unlockAll = unlockAllOn;
      this._syncUnlockAllToggle(unlockAllOn);
    }

    // 6. 7-Move Mastery & Progressive Unlock Bitmasks + Active / Vault-Ready Highlights
    const order = getMoveOrder();
    const masteredSrc = stats.movesMastered || stats.masteredMoves || null;
    const unlockedSrc = p.unlockedMoves || state.unlockedMoves || null;
    let mask = 0;
    let unlockedMask = 0;
    let masteredCount = 0;
    for (let k = 0; k < order.length; k++) {
      const id = order[k];
      if (hasMastered(masteredSrc, id)) {
        mask |= (1 << k);
        masteredCount++;
      }
      if (unlockAllOn || lvlIdx > 0 || isMoveUnlocked(unlockedSrc, id)) {
        unlockedMask |= (1 << k);
      }
    }

    if (mask !== prev.masteredMask) {
      prev.masteredMask = mask;
      for (let j = 0; j < order.length; j++) {
        const med = this._medallions[order[j]];
        if (med) med.classList.toggle('is-mastered', !!(mask & (1 << j)));
      }
    }

    if (unlockedMask !== prev.unlockedMask) {
      prev.unlockedMask = unlockedMask;
      for (let j = 0; j < order.length; j++) {
        const id = order[j];
        const unlocked = !!(unlockedMask & (1 << j));
        const med = this._medallions[id];
        if (med) {
          med.classList.toggle('is-locked', !unlocked);
          const def = getMoveDef(id);
          const mvText = getMoveText(id);
          const shortName = mvText.shortName || SHORT_NAMES[id] || def.name || id;
          if (!unlocked) {
            med.setAttribute('aria-disabled', 'true');
            med.setAttribute('aria-label', t('hud.moveLockedAria', { name: shortName }));
            med.setAttribute('title', t('hud.moveLockedTitle'));
            med.classList.remove('is-vault-ready');
          } else {
            const keyLabel = this._inputMode === 'gamepad'
              ? (GAMEPAD_MOVE_KEYS[id] || def.key || String(j + 1))
              : (def.key || String(j + 1));
            med.removeAttribute('aria-disabled');
            med.setAttribute('aria-label', t('hud.moveAria', { name: shortName, key: keyLabel }));
            med.removeAttribute('title');
          }
        }
        const cNode = this._el.codexItems && this._el.codexItems[id];
        if (cNode) cNode.classList.toggle('is-locked', !unlocked);
      }
    }

    if (masteredCount !== prev.masteryCount) {
      prev.masteryCount = masteredCount;
      this._el.masteryCount.textContent = t('hud.movesCount', { done: masteredCount, total: order.length });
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
          const isUnlocked = !this._medallions[vid].classList.contains('is-locked');
          this._medallions[vid].classList.toggle('is-vault-ready', hasNearVault && isUnlocked);
        }
      }
      if (this._el.touchVaultBtn) {
        this._el.touchVaultBtn.classList.toggle('is-vault-ready', hasNearVault);
      }
    }

    // 7. Cinematic Post-Hay-Landing Letterbox during 2.2s victory_salute hero-orbit
    const isSalute = this._screen === 'playing' && p.state === 'victory_salute';
    if (isSalute !== prev.isSalute) {
      prev.isSalute = isSalute;
      if (isSalute) {
        this.showCinematicQuote(lvlIdx);
      } else {
        this.hideCinematicQuote();
      }
    }

    // 8. Contextual Diegetic Prompt Pill (Viewpoint Sync or Vault Ready; hidden during Cinematics/Leap/Hay/Desync)
    const hidePrompt =
      p.state === 'leap_of_faith' ||
      p.state === 'hay_land' ||
      p.state === 'victory_salute' ||
      p.state === 'desync' ||
      p.state === 'synchronize';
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

    const isGamepad = this._inputMode === 'gamepad';
    if (nearViewpoint) {
      promptMode = 'viewpoint';
      if (vpSynced) {
        promptKey = 'vp-leap';
        promptText = t('prompt.vpLeap');
      } else {
        promptKey = isGamepad ? 'vp-sync-gp' : 'vp-sync';
        promptText = isGamepad ? t('prompt.vpSyncGamepad') : t('prompt.vpSync');
      }
    } else if (!hidePrompt && hasNearVault) {
      const prefRaw = nearVaultObj && nearVaultObj.preferred
        ? (Array.isArray(nearVaultObj.preferred) ? nearVaultObj.preferred.join(',') : String(nearVaultObj.preferred))
        : '';
      promptMode = 'vault';
      promptKey = (isGamepad ? 'vault-gp-' : 'vault-') + prefRaw.toLowerCase();
      promptText = isGamepad ? t('prompt.vaultReadyGamepad') : t('prompt.vaultReady');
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
