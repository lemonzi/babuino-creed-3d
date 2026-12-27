/**
 * Canopy Runner: Babuino — Sun-Stone Chronicles
 * Custom Zero-Emoji Inline SVG Sprite Suite (100% Original Sun-Jungle Parkour Mythology)
 *
 * Exports:
 *   - BaboonSprites: Crisp custom inline SVG generators (zero emojis) for:
 *       * All 7 parkour moves (frontflip, sideflip, kong, reverse, gainer, cork, thief)
 *       * Golden Sun-Spiral & Baboon Silhouette Crest (Title Screen & HUD)
 *       * Sun-Jade Talisman Icon (Collectibles HUD)
 *       * Soaring Golden Sun-Hawk Icon (Canopy Sight & Sky Perches)
 *       * 3D Jungle Viewfinder Camera Icon (Chase / Side Camera Toggle)
 */

let _svgUid = 0;

const MOVE_SVGS = {
  // 1. Frontflip: Compact tucked forward somersault + luminous jade forward arc arrow
  frontflip:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M8.2 10.4A9.6 9.6 0 0 1 24.4 11.0" stroke="#2ee6a6" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M24.8 7.0L25.2 12.2L20.2 11.4" stroke="#2ee6a6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="19.6" cy="18.2" r="2.6" fill="#f7d98e"/>' +
    '<path d="M11.4 16.8C13.4 13.8 17.6 13.8 19.6 16.6C21.0 18.8 19.2 22.4 16.0 22.6C13.0 22.8 11.6 20.4 13.4 18.5L16.0 19.2L11.4 16.8Z" fill="#f5e6c8"/>' +
    '<path d="M11.6 16.8C8.8 15.2 7.2 17.4 8.2 20.6" stroke="#e85d3f" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M9.5 25.6H23.5" stroke="#f0b84b" stroke-width="1.5" stroke-linecap="round" opacity="0.58"/>' +
    '</svg>',

  // 2. Sideflip: 3D lateral barrel-tuck with twin jade & sun-gold spin arrows
  sideflip:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M6.8 19.5A10 10 0 0 1 11.5 7.4" stroke="#2ee6a6" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M8.2 6.2L12.6 6.8L10.6 10.8" stroke="#2ee6a6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M25.2 12.5A10 10 0 0 1 20.5 24.6" stroke="#f0b84b" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M23.8 25.8L19.4 25.2L21.4 21.2" stroke="#f0b84b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="16" cy="12.6" r="2.7" fill="#f7d98e"/>' +
    '<path d="M11.4 16.4C11.4 14.5 20.6 14.5 20.6 16.4C21.4 19.8 19.2 22.6 16 22.6C12.8 22.6 10.6 19.8 11.4 16.4Z" fill="#f5e6c8"/>' +
    '<path d="M12.6 18.8H19.4" stroke="#e85d3f" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="16" cy="18.8" r="1.15" fill="#2ee6a6"/>' +
    '</svg>',

  // 3. Kong Vault: Horizontal primate dive + both hands planted on sun-stone altar + jade launch arrow
  kong:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="10.2" y="19.5" width="11" height="8" rx="1.6" fill="#6f604b" stroke="#f0b84b" stroke-width="1.3"/>' +
    '<path d="M6.2 13.4C9.5 11.8 14.4 11.6 19.8 12.8L23.4 12.0L21.6 15.0C17.4 14.9 12.2 15.4 6.8 16.4Z" fill="#f5e6c8"/>' +
    '<path d="M17.2 13.8L16.8 19.6M14.5 14.2L14.1 19.6" stroke="#f5e6c8" stroke-width="2.1" stroke-linecap="round"/>' +
    '<path d="M6.4 14.4C4.2 13.0 3.8 10.4 5.6 9.2" stroke="#e85d3f" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M22.5 8.2H27.8M25.4 5.6L28.2 8.2L25.4 10.8" stroke="#2ee6a6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 4. Reverse Vault: Hand-planted 360° upward whirl off stone block + sunset-terracotta spin arc
  reverse:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="10.8" y="21.5" width="10.4" height="6.5" rx="1.5" fill="#6f604b" stroke="#f0b84b" stroke-width="1.3"/>' +
    '<path d="M16.2 21.4L15.4 15.2L19.2 11.4L14.4 7.6" stroke="#f5e6c8" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M15.4 15.2L10.6 10.2" stroke="#f5e6c8" stroke-width="2.1" stroke-linecap="round"/>' +
    '<circle cx="19.0" cy="15.8" r="2.2" fill="#f7d98e"/>' +
    '<path d="M8.5 17.5C6.5 12.2 10.5 6.8 17.2 6.2C22.4 5.8 25.8 9.2 25.2 14.2" stroke="#e85d3f" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M22.6 12.4L25.2 15.2L27.6 12.0" stroke="#f0b84b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 5. Gainer: Dramatic moon-kick skyward + laid-out solar crescent back-arc advancing forward
  gainer:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<path d="M23.2 23.2A10.5 10.5 0 0 1 9.5 8.5" stroke="#f59a3d" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M6.4 9.6L9.6 7.4L11.2 11.0" stroke="#f59a3d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M17.5 7.4H26.5M23.8 5.0L26.8 7.4L23.8 9.8" stroke="#f0b84b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M13.5 17.8C15.5 15.6 18.6 14.8 21.8 11.2" stroke="#f5e6c8" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M13.5 17.8C11.2 19.6 9.4 22.6 10.4 25.2" stroke="#f5e6c8" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M13.5 17.8L17.4 20.6L21.5 18.6" stroke="#e85d3f" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="11.6" cy="13.6" r="2.2" fill="#f7d98e"/>' +
    '</svg>',

  // 6. Cork: Off-axis twisting rocket wrapped in luminous Jade + Sun-Gold Double-Helix Arrow
  cork:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<circle cx="20.4" cy="9.4" r="2.4" fill="#f7d98e"/>' +
    '<path d="M19.2 11.4L12.6 23.4" stroke="#f5e6c8" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M9.0 24.5C7.2 19.2 22.8 18.4 21.6 12.8C20.8 9.4 14.4 8.2 11.4 6.8" stroke="#2ee6a6" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M22.4 24.6C24.2 19.2 9.4 17.8 11.2 12.4C12.2 9.2 18.8 7.8 22.5 5.8" stroke="#f7d57c" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M19.6 4.8L23.4 5.4L21.8 9.0" stroke="#f7d57c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // 7. Thief Vault: Razor-low legs-first speed hurdle + trailing hand + terracotta scarf streak
  thief:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<rect x="9.4" y="21.5" width="12.8" height="6" rx="1.5" fill="#6f604b" stroke="#f0b84b" stroke-width="1.3"/>' +
    '<circle cx="13.2" cy="11.4" r="2.2" fill="#f7d98e"/>' +
    '<path d="M12.4 13.2L14.2 17.6L25.4 16.0" stroke="#f5e6c8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M14.2 17.6L21.8 18.8" stroke="#e2cfa6" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M12.6 14.4L10.6 21.4" stroke="#f5e6c8" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M13.2 17.4C9.5 18.2 6.8 17.2 4.6 15.2" stroke="#e85d3f" stroke-width="2.0" stroke-linecap="round"/>' +
    '<path d="M18.2 9.2H27.2M24.6 6.8L27.5 9.2L24.6 11.6" stroke="#2ee6a6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>'
};

function getMoveIconSvg(moveId) {
  if (moveId && MOVE_SVGS[moveId]) {
    return MOVE_SVGS[moveId];
  }
  return MOVE_SVGS.kong;
}

/**
 * Original Golden Sun-Spiral & Baboon Silhouette Crest SVG (Title Screen & HUD).
 * Features a carved Mayan sun-disc, radiating solar rays, golden spiral, luminous jade core,
 * and a bold stylized Sun-Runner Baboon profile with arched tail flourish.
 */
function getCrestSvg() {
  const uid = ++_svgUid;
  const gGold = `crSunGold_${uid}`;
  const gJade = `crSunJade_${uid}`;
  const gTerra = `crSunTerra_${uid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gGold}" x1="16" y1="10" x2="104" y2="110" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff4c4"/>' +
    '<stop offset="48%" stop-color="#f0b84b"/>' +
    '<stop offset="100%" stop-color="#9e6218"/>' +
    '</linearGradient>' +
    `<linearGradient id="${gJade}" x1="36" y1="26" x2="84" y2="94" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#6cffd0"/>' +
    '<stop offset="55%" stop-color="#2ee6a6"/>' +
    '<stop offset="100%" stop-color="#0d6e57"/>' +
    '</linearGradient>' +
    `<linearGradient id="${gTerra}" x1="60" y1="22" x2="60" y2="98" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#f07248"/>' +
    '<stop offset="100%" stop-color="#8b2a19"/>' +
    '</linearGradient>' +
    '</defs>' +
    // Outer 12-point Mayan Solar Rays
    `<path d="M60 4L65 18H55L60 4ZM60 116L65 102H55L60 116ZM4 60L18 55V65L4 60ZM116 60L102 55V65L116 60Z" fill="url(#${gGold})"/>` +
    `<path d="M20 20L32 27L27 32L20 20ZM100 20L93 32L88 27L100 20ZM20 100L27 88L32 93L20 100ZM100 100L88 93L93 88L100 100Z" fill="url(#${gGold})" opacity="0.88"/>` +
    // Carved Obsidian Jungle-Stone Sun Disc with Burnished Gold Rim
    `<circle cx="60" cy="60" r="41" fill="#182421" stroke="url(#${gGold})" stroke-width="3.4"/>` +
    `<circle cx="60" cy="60" r="34.5" stroke="url(#${gJade})" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.72"/>` +
    // Golden Concentric Mayan Sun-Spiral Arc behind the Baboon Hero
    `<path d="M60 27C78.2 27 93 41.8 93 60C93 76.2 80 89 63.5 89C49.5 89 38.5 78.2 38.5 64.5C38.5 53.5 47.2 44.8 58.2 44.8" stroke="url(#${gGold})" stroke-width="2.8" stroke-linecap="round" opacity="0.58"/>` +
    // Sunset-Terracotta Sun Halo Core
    `<circle cx="60" cy="59" r="24" fill="url(#${gTerra})" opacity="0.28"/>` +
    // Bold Stylized Sun-Runner Baboon Hero Silhouette (Shaggy Mane, Rounded Ears, Projecting Snout, Bandana)
    // Shaggy mane crown & ruff
    `<path d="M35 74C32 61 36 46 47 39C52 35 61 34 68 38C76 42 82 51 82 62C82 70 78 78 72 82L64 78L56 82L46 79L35 74Z" fill="url(#${gGold})"/>` +
    // Rounded baboon ears peeking boldly from mane
    '<circle cx="44" cy="43" r="5.5" fill="#182421" stroke="#f0b84b" stroke-width="2.2"/>' +
    '<circle cx="72" cy="43" r="5.5" fill="#182421" stroke="#f0b84b" stroke-width="2.2"/>' +
    // Woven terracotta brow-band + luminous jade centerpiece gem
    `<path d="M44 48C52 44.5 66 44.5 74 48L72 53C64 50.2 54 50.2 46 53Z" fill="url(#${gTerra})"/>` +
    `<path d="M59 44.5L63 48.5L59 52.5L55 48.5Z" fill="url(#${gJade})"/>` +
    // Distinct projecting Baboon snout & fierce glowing jade-gold eyes
    '<path d="M49 54H69L66 71L59 76L52 71Z" fill="#2a1f18" stroke="#f0b84b" stroke-width="1.6"/>' +
    '<path d="M52 57.5L57 59L52.5 60.8Z M66 57.5L61 59L65.5 60.8Z" fill="#2ee6a6"/>' +
    '<path d="M55 69.5H63" stroke="#f0b84b" stroke-width="1.6" stroke-linecap="round"/>' +
    // Iconic Broken-Arch Baboon Tail Spiral Flourish framing the bottom of the medallion
    `<path d="M43 88C54 96 71 95 79 86C84 80 82 73 76 74C72 74.8 71 79 74 81" stroke="url(#${gJade})" stroke-width="2.8" stroke-linecap="round"/>` +
    '</svg>'
  );
}

/**
 * Glowing Sun-Jade Talisman SVG (Collectibles HUD).
 */
function getFeatherSvg() {
  const gGold = `crTalGold_${++_svgUid}`;
  const gJade = `crTalJade_${_svgUid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gGold}" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff4c4"/>' +
    '<stop offset="52%" stop-color="#f0b84b"/>' +
    '<stop offset="100%" stop-color="#9e6218"/>' +
    '</linearGradient>' +
    `<linearGradient id="${gJade}" x1="10" y1="8" x2="22" y2="24" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#80ffda"/>' +
    '<stop offset="55%" stop-color="#2ee6a6"/>' +
    '<stop offset="100%" stop-color="#0f7a5f"/>' +
    '</linearGradient>' +
    '</defs>' +
    // Outer sun-rays
    `<path d="M16 2.5L18.2 7.2H13.8L16 2.5ZM16 29.5L18.2 24.8H13.8L16 29.5ZM2.5 16L7.2 13.8V18.2L2.5 16ZM29.5 16L24.8 13.8V18.2L29.5 16Z" fill="url(#${gGold})"/>` +
    // Carved golden bezel medallion
    `<circle cx="16" cy="16" r="9.4" fill="#182421" stroke="url(#${gGold})" stroke-width="2.2"/>` +
    // Glowing inner faceted Sun-Jade diamond core
    `<path d="M16 9.0L22.2 16L16 23.0L9.8 16Z" fill="url(#${gJade})"/>` +
    '<path d="M16 12.2L19.0 16L16 19.8L13.0 16Z" fill="#fff7d6" opacity="0.72"/>' +
    '</svg>'
  );
}

/**
 * Soaring Golden Sun-Hawk Icon SVG (Canopy Sight & Sky Perches).
 */
function getEagleSvg() {
  const gId = `crHawk_${++_svgUid}`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gId}" x1="20" y1="4" x2="20" y2="28" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff4c4"/>' +
    '<stop offset="55%" stop-color="#f0b84b"/>' +
    '<stop offset="100%" stop-color="#a85a1c"/>' +
    '</linearGradient>' +
    '</defs>' +
    `<path d="M20 13.5C16.2 10.0 9.8 6.4 2.6 5.2L6.8 10.2L3.5 11.4L8.6 14.6L6.0 16.2C10.8 17.2 15.2 17.6 18.2 18.6L20 13.5Z" fill="url(#${gId})"/>` +
    `<path d="M20 13.5C23.8 10.0 30.2 6.4 37.4 5.2L33.2 10.2L36.5 11.4L31.4 14.6L34.0 16.2C29.2 17.2 24.8 17.6 21.8 18.6L20 13.5Z" fill="url(#${gId})"/>` +
    '<path d="M20 9.0C21.6 9.0 22.8 10.6 22.0 12.6L21.8 19.2L25.4 26.8L20 24.6L14.6 26.8L18.2 19.2L18.0 12.6C17.2 10.6 18.4 9.0 20 9.0Z" fill="#f5e6c8"/>' +
    '<circle cx="20" cy="11.2" r="1.25" fill="#2ee6a6"/>' +
    '</svg>'
  );
}

/**
 * Sleek 3D Jungle Viewfinder Camera Icon SVG (Chase / Side Camera Toggle).
 */
function getCameraSvg(mode) {
  const gId = `crCam_${++_svgUid}`;
  const isSide = mode === 'side';
  const accent = isSide ? '#2ee6a6' : '#f0b84b';
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">' +
    '<defs>' +
    `<linearGradient id="${gId}" x1="4" y1="7" x2="28" y2="25" gradientUnits="userSpaceOnUse">` +
    '<stop offset="0%" stop-color="#fff4d0"/>' +
    '<stop offset="55%" stop-color="#f0b84b"/>' +
    '<stop offset="100%" stop-color="#8b5c17"/>' +
    '</linearGradient>' +
    '</defs>' +
    `<path d="M4.2 10.2V6.8C4.2 5.9 4.9 5.2 5.8 5.2H9.2M27.8 10.2V6.8C27.8 5.9 27.1 5.2 26.2 5.2H22.8M4.2 21.8V25.2C4.2 26.1 4.9 26.8 5.8 26.8H9.2M27.8 21.8V25.2C27.8 26.1 27.1 26.8 26.2 26.8H22.8" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>` +
    `<rect x="6.5" y="10.2" width="14.2" height="11.6" rx="2.3" fill="#f5e6c8" fill-opacity="0.14" stroke="url(#${gId})" stroke-width="1.8"/>` +
    `<path d="M21.2 13.6L26.5 10.8V21.2L21.2 18.4V13.6Z" fill="url(#${gId})"/>` +
    (isSide
      ? '<path d="M9.6 16H17.6M15.2 13.6L17.8 16L15.2 18.4" stroke="#2ee6a6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="13.6" cy="16" r="3.2" stroke="#2ee6a6" stroke-width="1.6"/><circle cx="13.6" cy="16" r="1.2" fill="#fff4d0"/>') +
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
