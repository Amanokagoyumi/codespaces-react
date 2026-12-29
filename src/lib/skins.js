/** 見た目の定義。色と質感は styles/skins.css の data-skin / data-tone が受け持つ。 */
export const SKINS = [
  {
    id: 'plain',
    name: '標準',
    tones: [{ id: 'white', name: '白' }, { id: 'night', name: '夜' }, { id: 'blueprint', name: '青写真' }],
  },
  {
    id: 'quest',
    name: 'RPGウィンドウ',
    tones: [{ id: 'indigo', name: '藍' }, { id: 'jade', name: '翡翠' }, { id: 'crimson', name: '紅' }],
    loadFont: () => import('@fontsource/dotgothic16/index.css'),
  },
  {
    id: 'book',
    name: '画集',
    tones: [{ id: 'washi', name: '生成り' }, { id: 'sakura', name: '薄桜' }, { id: 'wakakusa', name: '若草' }],
    loadFont: () =>
      Promise.all([import('@fontsource/shippori-mincho/400.css'), import('@fontsource/shippori-mincho/700.css')]),
  },
  {
    id: 'retro',
    name: 'レトロPC',
    tones: [{ id: 'teal', name: '青緑' }, { id: 'plum', name: '紫' }, { id: 'sand', name: '砂' }],
    loadFont: () => import('@fontsource/dotgothic16/index.css'),
  },
];

export const findSkin = (id) => SKINS.find((s) => s.id === id) ?? SKINS[0];
