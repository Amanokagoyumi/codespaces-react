// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { cleanCss, cleanJs, marksOf, toWav } from './materia';

const read = (name) => readFileSync(new URL(`../node_modules/@bruceblay/materia-ui/dist/${name}`, import.meta.url), 'utf8');

test('materia-ui の画像・書体・音を、すべて取り除く', () => {
  const css = read('mako.css');
  const js = read('index.js');
  expect([marksOf(css).length, marksOf(js).length]).toEqual([9, 9]);
  const cleaned = [cleanCss(css), cleanJs(js)];
  expect(cleaned[0]).not.toMatch(/data:|@font-face|\.woff/);
  expect(cleaned[1]).not.toMatch(/data:(image|font)/);
  for (const mark of [...marksOf(css), ...marksOf(js)]) expect(cleaned.join()).not.toContain(mark);
  for (const name of js.match(/var SOUND_MP3_BASE64 = \{[\s\S]*?\n\};/)[0].matchAll(/^ {2}(\w+):/gm)) {
    expect(cleaned[1]).toContain(`"${name[1]}":"UklGR`); // 自作の WAV
  }
});

test('付属の音は、残すように頼んだときだけ残る', () => {
  const js = read('index.js');
  const kept = cleanJs(js, true);
  for (const mark of marksOf(js)) expect(kept).toContain(mark);
  expect(kept).toContain('"cursor":"UklGR');
});

test('音の長さは、音符の終わりまで', () => {
  const wav = Buffer.from(toWav([[440, 0, 0.1], [880, 0.1, 0.1]]), 'base64');
  expect(wav.length).toBe(44 + 2205);
  expect(wav.readUInt32LE(40)).toBe(2205);
});
