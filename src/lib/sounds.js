import { selectSounds, soundSetIds } from '@bruceblay/materia-ui'; // tools/materia.js が足している

const NAMES = { own: 'オリジナル', materia: 'materia-ui' };

/** 選べる効果音。materia-ui の音は、開発サーバーで動かしているときだけ入る。 */
export const SOUND_SETS = soundSetIds.map((id) => ({ id, name: NAMES[id] }));

export { selectSounds };
