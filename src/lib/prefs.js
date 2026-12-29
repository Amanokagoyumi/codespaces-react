import { COLS, DEFAULT_LAYOUTS, PANELS, plainLayouts } from './panels';
import { SKINS } from './skins';

const KEY = 'kisekae-csv:v1';

const validItem = (bp) => (item) =>
  item && Object.hasOwn(PANELS, item.i) &&
  ['x', 'y', 'w', 'h'].every((k) => Number.isInteger(item[k]) && item[k] >= 0) &&
  item.w > 0 && item.h > 0 && item.x + item.w <= COLS[bp];

/** 壊れた保存データや、古い版の部品が混ざっていても、画面が開けなくならないようにする。 */
export function sanitizeLayouts(saved) {
  if (!saved || typeof saved !== 'object') return DEFAULT_LAYOUTS;
  const ids = {};
  for (const bp of Object.keys(COLS)) {
    if (!Array.isArray(saved[bp]) || !saved[bp].every(validItem(bp))) return DEFAULT_LAYOUTS;
    ids[bp] = saved[bp].map((item) => item.i).sort().join();
    if (new Set(saved[bp].map((item) => item.i)).size !== saved[bp].length) return DEFAULT_LAYOUTS;
  }
  return ids.lg === ids.md && ids.lg === ids.sm ? plainLayouts(saved) : DEFAULT_LAYOUTS;
}

export function sanitizeLook(saved) {
  const skin = SKINS.find((s) => s.id === saved?.skin) ?? SKINS[0];
  const tone = skin.tones.find((t) => t.id === saved?.tone) ?? skin.tones[0];
  return { skin: skin.id, tone: tone.id };
}

export function loadPrefs() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch {
    // 保存が使えない、または壊れているときは初期設定で開く
  }
  return { look: sanitizeLook(saved?.look), layouts: sanitizeLayouts(saved?.layouts) };
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // 保存できなくても、その場の操作は続けられる
  }
}
