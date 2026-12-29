/** 効果音。音声ファイルは使わず、その場で短い音を作る。 */
const NOTES = {
  cursor: [[880, 0, 0.04]],
  confirm: [[660, 0, 0.05], [990, 0.05, 0.07]],
  save: [[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.16]],
  error: [[220, 0, 0.09], [165, 0.1, 0.16]],
};

let enabled = false;
let context = null;
let last = 0;

export const setSoundEnabled = (value) => {
  enabled = value;
};

/** ブラウザは操作の最中に作った音声しか鳴らさないので、最初に鳴らすときに用意する。 */
export function play(name) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  const now = performance.now();
  if (now - last < 60) return; // 矢印キーを押し続けても、音が重なりすぎないようにする
  last = now;
  context ??= new AudioContext();
  context.resume();
  for (const [frequency, start, length] of NOTES[name]) {
    const at = context.currentTime + start;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'square';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.04, at);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length);
  }
}
