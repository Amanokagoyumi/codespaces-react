/**
 * materia-ui の部品だけを使い、同梱の素材を成果物に入れないための Vite プラグイン。
 *   画像 … 外す。代わりの図形は styles/materia.css で渡す
 *   書体 … 外す（Reactor7 は非営利限定）。書体は lib/fonts.js で選ぶ
 *   音   … 下の音符から作った音に差し替える。手元の開発サーバーでだけ、付属の音も選べるように残す
 * 素材が残っていたら、ビルドを失敗させる。
 */
const PACKAGE = '@bruceblay/materia-ui/dist/';
const RATE = 11025;

// [周波数, 始まり（秒）, 長さ（秒）]
const NOTES = {
  cursor: [[880, 0, 0.04]],
  confirm: [[660, 0, 0.05], [990, 0.05, 0.07]],
  cancel: [[520, 0, 0.05], [390, 0.05, 0.07]],
  modalOpen: [[440, 0, 0.05], [660, 0.05, 0.05], [880, 0.1, 0.06]],
  toggleOn: [[587, 0, 0.05], [880, 0.05, 0.07]],
  toggleOff: [[587, 0, 0.05], [440, 0.05, 0.07]],
  toast: [[784, 0, 0.06], [1047, 0.07, 0.1]],
  error: [[220, 0, 0.09], [165, 0.1, 0.16]],
  save: [[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.16]],
};

/** 音符を 8bit モノラルの WAV にする。だんだん小さくなる矩形波。 */
export function toWav(notes) {
  const length = Math.ceil(Math.max(...notes.map(([, start, time]) => start + time)) * RATE);
  const wav = Buffer.alloc(44 + length, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + length, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(length, 40);
  for (const [frequency, start, time] of notes) {
    const from = Math.round(start * RATE);
    const count = Math.min(length - from, Math.round(time * RATE));
    for (let i = 0; i < count; i += 1) {
      const up = ((i * frequency) / RATE) % 1 < 0.5 ? 1 : -1;
      wav[44 + from + i] = 128 + Math.round(up * 36 * (1 - i / count));
    }
  }
  return wav.toString('base64');
}

const SOUNDS = /var SOUND_MP3_BASE64 = \{[\s\S]*?\n\};/;
const IMAGE = /url\("(data:image\/[^"]+)"\)/g;
const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

export function cleanCss(css) {
  return css.replace(FONT_FACE, '').replace(IMAGE, 'none');
}

// 音のデータを種類ごとに持ち、selectSounds で切り替える。読み込んだ音も種類ごとに覚えるので、切り替えの途中でも混ざらない
const SWITCHER = `
var soundSets = Object.fromEntries(Object.entries(SOUND_SETS).map(([id, data]) => [id, { data, buffers: new Map(), pending: new Map() }]));
var currentSounds = soundSets.own;
var SOUND_MP3_BASE64 = currentSounds.data; // 名前の一覧にだけ使う
var soundSetIds = Object.keys(SOUND_SETS);
function selectSounds(id) {
  currentSounds = soundSets[id] ?? soundSets.own;
  bufferCache = currentSounds.buffers;
}
export { selectSounds, soundSetIds };`;
const LOADER = /function loadBuffer\(ctx, name\) \{/;
const CACHES = /var bufferCache = [^;]*;\s*var pendingDecodes = [^;]*;/;

/** keepSounds が真なら、付属の音も「materia」として選べるように残す。 */
export function cleanJs(js, keepSounds = false) {
  if (![SOUNDS, LOADER, CACHES].every((part) => part.test(js))) {
    throw new Error('materia-ui の音のしくみが変わっています。tools/materia.js を見直してください。');
  }
  const sounds = Object.fromEntries(Object.entries(NOTES).map(([name, notes]) => [name, toWav(notes)]));
  const original = js.match(SOUNDS)[0].replace(/^var SOUND_MP3_BASE64 = |;$/g, '');
  return js
    .replace(SOUNDS, () => `var SOUND_SETS = { own: ${JSON.stringify(sounds)}${keepSounds ? `, materia: ${original}` : ''} };${SWITCHER}`)
    .replace(CACHES, 'var bufferCache = soundSets.own.buffers;')
    .replace(LOADER, '$&\n  const { data: SOUND_MP3_BASE64, buffers: bufferCache, pending: pendingDecodes } = currentSounds;');
}

/** 同梱の素材を見分けるための断片。 */
export const marksOf = (code) => [
  ...[...code.matchAll(IMAGE)].map((m) => m[1]),
  ...[...(code.match(SOUNDS)?.[0] ?? '').matchAll(/"([\w+/=]{200,})"/g)].map((m) => m[1]),
].map((data) => data.slice(-120, -20));

export default function materia() {
  const marks = new Set();
  let serving = false;
  return {
    name: 'materia-without-assets',
    enforce: 'pre',
    // 先にまとめられると transform を通らないので、開発サーバーでもそのまま読む
    config: () => ({ optimizeDeps: { exclude: ['@bruceblay/materia-ui'] } }),
    // 付属の音を残すのは、手元の開発サーバーとテストだけ。ビルドには入れない
    configResolved({ command }) {
      serving = command === 'serve';
    },
    transform(code, id) {
      if (!id.includes(PACKAGE)) return null;
      marksOf(code).forEach((mark) => marks.add(mark));
      if (/\.css($|\?)/.test(id)) return { code: cleanCss(code), map: null };
      return /index\.js($|\?)/.test(id) ? { code: cleanJs(code, serving), map: null } : null;
    },
    generateBundle(_, bundle) {
      for (const [name, file] of Object.entries(bundle)) {
        const text = String(file.code ?? file.source);
        if (/reactor7|silkscreen|press-start/i.test(name) || [...marks].some((mark) => text.includes(mark))) {
          this.error(`materia-ui の同梱素材が成果物に入っています: ${name}`);
        }
      }
    },
  };
}
