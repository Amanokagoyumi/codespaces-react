import { expect, test } from 'vitest';
import { CHARACTERS } from '../assets/characters';
import { cleanIcon, fileToIcon, iconSrc } from './icon';
import { loadPrefs, savePrefs } from './prefs';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('PNGのデータURL以外は、保存されていても使わない', () => {
  expect(cleanIcon(PNG)).toBe(PNG);
  for (const bad of [null, 1, 'https://example.com/a.png', 'data:image/svg+xml;base64,PHN2Zz4=', `${PNG}"`, PNG + 'A'.repeat(200_000)]) {
    expect(cleanIcon(bad)).toBeNull();
  }
});

test('取り込んだ画像を選んでいて画像がなければ、最初のドット絵に戻す', () => {
  savePrefs({ character: 'own', ownIcon: PNG });
  expect(loadPrefs()).toMatchObject({ character: 'own', ownIcon: PNG });
  savePrefs({ character: 'own', ownIcon: 'こわれた値' });
  expect(loadPrefs()).toMatchObject({ character: CHARACTERS[0].id, ownIcon: null });
});

test('選んだアイコンの画像を返す', () => {
  expect(iconSrc('own', PNG)).toBe(PNG);
  expect(iconSrc(CHARACTERS[1].id, PNG)).toBe(CHARACTERS[1].image);
  expect(iconSrc(null, PNG)).toBeNull();
});

test('大きすぎるファイルは、読み込む前に断る', async () => {
  await expect(fileToIcon({ size: 21 * 1024 * 1024 })).rejects.toThrow('20MBまで');
});
