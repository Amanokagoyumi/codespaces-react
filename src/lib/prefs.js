import { CHARACTERS } from '../assets/characters';
import { AUTO_FONT, FONTS } from './fonts';
import { OWN_ICON, cleanIcon } from './icon';
import { COLS, DEFAULT_LAYOUT, PART_TYPES, SIDES, plainLayouts } from './parts';
import { SKINS } from './skins';
import { SOUND_SETS } from './sounds';

const KEY = 'kisekae-csv:v2';

export const NAME_MAX = 20;
export const cleanName = (name) => (typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '');

const validPart = (p) =>
  p && typeof p.id === 'string' && typeof p.label === 'string' && Object.hasOwn(PART_TYPES, p.type) &&
  (!PART_TYPES[p.type].hasSide || Object.hasOwn(SIDES, p.side));

const validItem = (bp) => (item) =>
  item && ['x', 'y', 'w', 'h'].every((k) => Number.isInteger(item[k]) && item[k] >= 0) &&
  item.w > 0 && item.h > 0 && item.x + item.w <= COLS[bp];

/** 壊れた保存データや、古い版の部品が混ざっていても、画面が開けなくならないようにする。 */
export function sanitizeLayout(saved) {
  if (!Array.isArray(saved?.parts) || !saved.parts.every(validPart)) return DEFAULT_LAYOUT;
  const ids = saved.parts.map((p) => p.id).sort();
  if (new Set(ids).size !== ids.length) return DEFAULT_LAYOUT;
  for (const bp of Object.keys(COLS)) {
    const items = saved.layouts?.[bp];
    if (!Array.isArray(items) || !items.every(validItem(bp))) return DEFAULT_LAYOUT;
    if (JSON.stringify(items.map((item) => item.i).sort()) !== JSON.stringify(ids)) return DEFAULT_LAYOUT;
  }
  const layouts = Object.fromEntries(Object.keys(COLS).map((bp) => [bp, saved.layouts[bp]]));
  return { parts: saved.parts, layouts: plainLayouts(layouts) };
}

export function sanitizeLook(saved) {
  const skin = SKINS.find((s) => s.id === saved?.skin) ?? SKINS[0];
  const tone = skin.tones.find((t) => t.id === saved?.tone) ?? skin.tones[0];
  return { skin: skin.id, tone: tone.id };
}

function sanitizeCharacter(saved, ownIcon) {
  if (saved === null || (saved === OWN_ICON && ownIcon)) return saved;
  return (CHARACTERS.find((c) => c.id === saved) ?? CHARACTERS[0]).id;
}

export function loadPrefs() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch {
    // 保存が使えない、または壊れているときは初期設定で開く
  }
  const ownIcon = cleanIcon(saved?.ownIcon);
  return {
    look: sanitizeLook(saved?.look),
    font: FONTS.some((f) => f.id === saved?.font) ? saved.font : AUTO_FONT,
    name: cleanName(saved?.name),
    character: sanitizeCharacter(saved?.character, ownIcon),
    ownIcon,
    layout: sanitizeLayout(saved?.layout),
    sound: saved?.sound === true,
    soundSet: (SOUND_SETS.find((s) => s.id === saved?.soundSet) ?? SOUND_SETS[0]).id,
  };
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false; // 保存できなくても、その場の操作は続けられる
  }
}
