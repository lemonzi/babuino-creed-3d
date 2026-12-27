/**
 * Creed of the Canopy 3D: Babuino — Custom Zero-Emoji Inline SVG Sprite Suite
 *
 * Exports:
 *   - BaboonSprites: Crisp custom inline SVG generators (zero emojis) for:
 *       * All 8 parkour moves (backflip, frontflip, sideflip, kong, reverse, gainer, cork, thief)
 *       * Assassin × Baboon Eagle Crest (Title Screen & HUD)
 *       * Golden Animus Eagle Feather (Relics HUD)
 *       * Soaring Eagle Icon (Eagle Vision & Viewpoints)
 *       * 3D Animus Camera Icon (Chase / Side Camera Toggle)
 */

let _svgUid = 0;

const MOVE_SVGS = {
  // 1. Backflip: Coiled backward tucked somersault + sweeping counterclockwise arc
  backflip:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M23.5 9.5A9.5 9.5 0 0 0 8 9.2" stroke="#f6d687" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M7.2 5.4L6.8 10.6L11.8 9.8" stroke="#f6d687" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M18.8 12.2L22.5 14.3L19.4 16.3C18.2 14.8 17.5 13.5 18.8 12.2Z" fill="#f8f2e4"/>' +
    '<path d="M13.5 15.2C15.8 13.2 18.5 14.4 18.6 17.3C18.7 20.2 15.5 22.8 12.5 21.8C10.5 21.1 10.2 18.4 12.1 17.2L14.8 18.8L13.5 15.2Z" fill="#f8f2e4"/>' +
    '<path d="M12.2 21.5C9.4 22.5 7.4 20.6 8.2 17.8" stroke="#d42537" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M18.6 20.5C21.2 21.6 23.2 23.6 24.4 26.2" stroke="#e6dcc5" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>' +
    '</svg>',

  // 2. Frontflip: Tight forward tucked somersault + crisp clockwise forward arrow
  frontflip:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M8.5 10.2A9.5 9.5 0 0 1 24.2 10.8" stroke="#7de8ff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M24.8 6.8L25.2 12.0L20.2 11.2" stroke="#7de8ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M19.8 18.8L23.2 20.6L19.2 22.0Z" fill="#f8f2e4"/>' +
    '<path d="M11.6 16.5C13.6 13.6 17.8 13.6 19.6 16.4C21.0 18.6 19.4 22.4 16.2 22.6C13.2 22.8 11.8 20.4 13.5 18.5L16.2 19.2L11.6 16.5Z" fill="#f8f2e4"/>' +
    '<path d="M11.8 16.6C9.2 15.2 7.6 17.4 8.5 20.6" stroke="#d42537" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M9.5 25.5H23.5" stroke="#f6d687" stroke-width="1.4" stroke-linecap="round" opacity="0.52"/>' +
    '</svg>',

  // 3. Sideflip: 3D lateral barrel-tuck with twin radial spin arrows
  sideflip:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M6.8 19.5A10 10 0 0 1 11.5 7.4" stroke="#8ff0e4" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M8.2 6.2L12.6 6.8L10.6 10.8" stroke="#8ff0e4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M25.2 12.5A10 10 0 0 1 20.5 24.6" stroke="#f6d687" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M23.8 25.8L19.4 25.2L21.4 21.2" stroke="#f6d687" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M16 9.5L19.2 13.5L16 15.4L12.8 13.5Z" fill="#f8f2e4"/>' +
    '<path d="M11.4 16.2C11.4 14.4 20.6 14.4 20.6 16.2C21.4 19.8 19.2 22.6 16 22.6C12.8 22.6 10.6 19.8 11.4 16.2Z" fill="#f8f2e4"/>' +
    '<path d="M13 18.8H19" stroke="#d42537" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M16 14.2V21.5" stroke="#5b0c17" stroke-width="1.1" opacity="0.6"/>' +
    '</svg>',

  // 4. Kong Vault: Horizontal stretched dive + both hands planted on altar + explosive forward arrow
  kong:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="10.5" y="19.5" width="10.5" height="8" rx="1.5" fill="#7a6852" stroke="#e0ad44" stroke-width="1.2"/>' +
    '<path d="M6.2 13.4C9.5 11.8 14.2 11.6 19.6 12.8L23.5 11.2L21.6 14.8C17.5 14.8 12.2 15.4 6.8 16.4Z" fill="#f8f2e4"/>' +
    '<path d="M17.2 13.8L16.8 19.6M14.6 14.2L14.2 19.6" stroke="#f8f2e4" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M6.4 14.4C4.2 13.2 3.8 10.6 5.6 9.4" stroke="#d42537" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M22.5 8.2H27.8M25.4 5.6L28.2 8.2L25.4 10.8" stroke="#75f0a8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 5. Reverse Vault: Planted hand on block, legs sweeping overhead + 360 backward-spin arc
  reverse:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="11" y="21.5" width="10" height="6.5" rx="1.4" fill="#7a6852" stroke="#e0ad44" stroke-width="1.2"/>' +
    '<path d="M16.2 21.4L15.4 15.2L19.2 11.4L14.4 7.6" stroke="#f8f2e4" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M15.4 15.2L10.6 10.2" stroke="#f8f2e4" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M17.5 15.6L21.4 14.6L19.0 17.8Z" fill="#f8f2e4"/>' +
    '<path d="M8.5 17.5C6.5 12.2 10.5 6.8 17.2 6.2C22.4 5.8 25.8 9.2 25.2 14.2" stroke="#e6395a" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M22.6 12.4L25.2 15.2L27.6 12.0" stroke="#f6d687" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 6. Gainer: Dramatic moon-kick skyward + laid-out crescent back-arc advancing forward
  gainer:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M23.2 23.2A10.5 10.5 0 0 1 9.5 8.5" stroke="#f6a84c" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M6.4 9.6L9.6 7.4L11.2 11.0" stroke="#f6a84c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M17.5 7.4H26.5M23.8 5.0L26.8 7.4L23.8 9.8" stroke="#f6d687" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M13.5 17.8C15.5 15.6 18.6 14.8 21.8 11.2" stroke="#f8f2e4" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M13.5 17.8C11.2 19.6 9.4 22.6 10.4 25.2" stroke="#f8f2e4" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M13.5 17.8L17.4 20.6L21.5 18.6" stroke="#d42537" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M12.2 14.8L9.5 12.6L13.4 13.0Z" fill="#f8f2e4"/>' +
    '</svg>',

  // 7. Cork: Off-axis twisting body wrapped in shimmering Cyan + Gold DNA Double-Helix Arrow
  cork:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M19.8 7.6L23.4 9.6L19.4 11.4Z" fill="#f8f2e4"/>' +
    '<path d="M19.2 10.6L12.6 23.4" stroke="#f8f2e4" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M9.0 24.5C7.2 19.2 22.8 18.4 21.6 12.8C20.8 9.4 14.4 8.2 11.4 6.8" stroke="#38f6ff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M22.4 24.6C24.2 19.2 9.4 17.8 11.2 12.4C12.2 9.2 18.8 7.8 22.5 5.8" stroke="#fce295" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M19.6 4.8L23.4 5.4L21.8 9.0" stroke="#fce295" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 8. Thief Vault: Sleek legs-first hurdle ahead of hips, trailing hand pushing behind, speed arrow
  thief:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="9.5" y="21.5" width="12.5" height="6" rx="1.4" fill="#7a6852" stroke="#e0ad44" stroke-width="1.2"/>' +
    '<path d="M11.6 10.4L15.0 11.2L12.6 13.0Z" fill="#f8f2e4"/>' +
    '<path d="M12.4 12.8L14.2 17.6L25.4 16.0" stroke="#f8f2e4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M14.2 17.6L21.8 18.8" stroke="#e6dcc5" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M12.6 14.2L10.6 21.4" stroke="#f8f2e4" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M13.2 17.4C9.5 18.2 6.8 17.2 4.6 15.2" stroke="#d42537" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M18.2 9.2H27.2M24.6 6.8L27.5 9.2L24.6 11.6" stroke="#f8f2e4" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>'
};

function getMoveIconSvg(moveId) {
  if (moveId && MOVE_SVGS[moveId]) {
    return MOVE_SVGS[moveId];
  }
  return MOVE_SVGS.kong;
}

/**
 * Intricate Assassin's Creed × Baboon Eagle Crest SVG (Title Screen & HUD).
 */
function getCrestSvg() {
  const uid = ++_svgUid;
  const gGold = `bc3dGold_${uid}`;
  const gCrim = `bc3dCrim_${uid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gGold}" x1="18" y1="8" x2="102" y2="112" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff2c2"/>' +
    '<stop offset="45%" stop-color="#e3ad42"/>' +
    '<stop offset="100%" stop-color="#7c4e12"/>' +
    '</linearGradient>' +
    `<linearGradient id="${gCrim}" x1="60" y1="22" x2="60" y2="96" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#dc283a"/>' +
    '<stop offset="100%" stop-color="#5d0b18"/>' +
    '</linearGradient>' +
    '</defs>' +
    // Subtle Mayan-jungle radial canopy laurel ring
    `<path d="M22 86C10 66 13 38 30 22M98 86C110 66 107 38 90 22" stroke="url(#${gGold})" stroke-width="2" stroke-linecap="round" opacity="0.58"/>` +
    `<path d="M16 58L22 52M17 44L25 40M104 58L98 52M103 44L95 40" stroke="url(#${gGold})" stroke-width="1.8" stroke-linecap="round" opacity="0.62"/>` +
    // Crimson inner Assassin diamond shield
    `<path d="M60 22L88 84L60 98L32 84Z" fill="url(#${gCrim})" opacity="0.90"/>` +
    // Iconic Assassin A-Frame Eagle Crest outer blades
    `<path d="M60 8L99 93L84 99L60 44L36 99L21 93Z" fill="url(#${gGold})"/>` +
    // Inner bevel highlight
    '<path d="M60 15L92 89L86 92L60 34L34 92L28 89Z" fill="#fff4cd" opacity="0.30"/>' +
    // Crossed curved eagle-wing crescent base
    `<path d="M27 83C42 74 78 74 93 83L87 91C73 83 47 83 33 91Z" fill="url(#${gGold})"/>` +
    // Stylized Hooded Baboon Assassin Emblem nestled inside the crest
    '<path d="M60 46L70 59L66 66L60 62L54 66L50 59Z" fill="#f8f2e4"/>' +
    // Baboon elongated muzzle & luminous cyan eyes inside hood
    '<path d="M55 60H65L63 72L60 75L57 72Z" fill="#dca63e"/>' +
    '<path d="M56 61L59 62.5L56.5 63.5Z M64 61L61 62.5L63.5 63.5Z" fill="#38f6ff"/>' +
    // Curved Baboon Tail flourish curling beneath the crest apex
    `<path d="M60 98C60 107 71 109 73 103C74.5 98.5 69 96 66 99" stroke="url(#${gGold})" stroke-width="2.6" stroke-linecap="round"/>` +
    // Crown Animus diamond
    '<path d="M60 2L63.5 6.5L60 11L56.5 6.5Z" fill="#38f6ff"/>' +
    '</svg>'
  );
}

/**
 * Golden Animus Eagle Feather SVG (Relics / Collectibles HUD).
 */
function getFeatherSvg() {
  const gId = `bc3dFeath_${++_svgUid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gId}" x1="5" y1="27" x2="27" y2="4" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#b4791b"/>' +
    '<stop offset="52%" stop-color="#f7d57c"/>' +
    '<stop offset="100%" stop-color="#fff8dc"/>' +
    '</linearGradient>' +
    '</defs>' +
    `<path d="M26.5 4.5C19.5 5.2 13.4 9.5 10.2 16.2L13.0 16.5L9.0 19.2C8.3 21.0 7.9 22.8 7.8 24.6C12.2 24.0 16.4 22.2 19.6 19.2L17.2 17.8L21.4 16.8C24.4 13.4 26.2 9.2 26.5 4.5Z" fill="url(#${gId})"/>` +
    '<path d="M5.2 27.6C10.5 21.2 17.2 14.5 24.4 7.4" stroke="#855110" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M25.8 5.2L27.5 3.6" stroke="#38f6ff" stroke-width="1.4" stroke-linecap="round"/>' +
    '</svg>'
  );
}

/**
 * Soaring Eagle Icon SVG (Eagle Vision & Viewpoints).
 */
function getEagleSvg() {
  const gId = `bc3dEagle_${++_svgUid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gId}" x1="20" y1="4" x2="20" y2="28" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff3c4"/>' +
    '<stop offset="55%" stop-color="#e3ad42"/>' +
    '<stop offset="100%" stop-color="#8b5a14"/>' +
    '</linearGradient>' +
    '</defs>' +
    `<path d="M20 13.5C16.2 10.0 9.8 6.4 2.6 5.2L6.8 10.2L3.5 11.4L8.6 14.6L6.0 16.2C10.8 17.2 15.2 17.6 18.2 18.6L20 13.5Z" fill="url(#${gId})"/>` +
    `<path d="M20 13.5C23.8 10.0 30.2 6.4 37.4 5.2L33.2 10.2L36.5 11.4L31.4 14.6L34.0 16.2C29.2 17.2 24.8 17.6 21.8 18.6L20 13.5Z" fill="url(#${gId})"/>` +
    '<path d="M20 9.0C21.6 9.0 22.8 10.6 22.0 12.6L21.8 19.2L25.4 26.8L20 24.6L14.6 26.8L18.2 19.2L18.0 12.6C17.2 10.6 18.4 9.0 20 9.0Z" fill="#f8f2e4"/>' +
    '<circle cx="20" cy="11.2" r="1.05" fill="#38f6ff"/>' +
    '</svg>'
  );
}

/**
 * Sleek 3D Animus Camera Icon SVG (Chase / Side Camera Toggle).
 * Optionally adapts framing accent for 'side' vs 'chase'.
 */
function getCameraSvg(mode) {
  const gId = `bc3dCam_${++_svgUid}`;
  const isSide = mode === 'side';
  const accent = isSide ? '#38f6ff' : '#f6d687';
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gId}" x1="4" y1="7" x2="28" y2="25" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff4d0"/>' +
    '<stop offset="55%" stop-color="#e2ae44"/>' +
    '<stop offset="100%" stop-color="#8b5c17"/>' +
    '</linearGradient>' +
    '</defs>' +
    // Animus corner viewfinder brackets
    `<path d="M4.2 10.2V6.8C4.2 5.9 4.9 5.2 5.8 5.2H9.2M27.8 10.2V6.8C27.8 5.9 27.1 5.2 26.2 5.2H22.8M4.2 21.8V25.2C4.2 26.1 4.9 26.8 5.8 26.8H9.2M27.8 21.8V25.2C27.8 26.1 27.1 26.8 26.2 26.8H22.8" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>` +
    // Camera cinema body + angled frustum lens
    `<rect x="6.5" y="10.2" width="14.2" height="11.6" rx="2.3" fill="#f8f2e4" fill-opacity="0.14" stroke="url(#${gId})" stroke-width="1.8"/>` +
    `<path d="M21.2 13.6L26.5 10.8V21.2L21.2 18.4V13.6Z" fill="url(#${gId})"/>` +
    // Glowing Animus lens core (diamond reticle in chase, lateral arrow bars in side)
    (isSide
      ? '<path d="M9.6 16H17.6M15.2 13.6L17.8 16L15.2 18.4" stroke="#38f6ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="13.6" cy="16" r="3.2" stroke="#38f6ff" stroke-width="1.6"/><circle cx="13.6" cy="16" r="1.15" fill="#fff4d0"/>') +
    '</svg>'
  );
}

export const BaboonSprites = {
  getMoveIconSvg,
  getCrestSvg,
  getFeatherSvg,
  getEagleSvg,
  getCameraSvg,
  getCameraIconSvg: getCameraSvg
};

export default BaboonSprites;
