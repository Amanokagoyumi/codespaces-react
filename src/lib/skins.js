/** 見た目の定義。色と質感は styles/skins.css の data-skin / data-tone が受け持つ。先頭が初期値。font は、書体を選んでいないときに使う書体。 */
export const SKINS = [
  {
    id: 'quest',
    name: 'RPGウィンドウ',
    tones: [
      { id: 'indigo', name: '藍' }, { id: 'jade', name: '翡翠' }, { id: 'crimson', name: '紅' },
      { id: 'violet', name: '菫' }, { id: 'midnight', name: '夜更け' }, { id: 'gold', name: '金' },
    ],
    font: 'dot',
  },
  {
    id: 'book',
    name: '画集',
    tones: [
      { id: 'washi', name: '生成り' }, { id: 'sakura', name: '桜' }, { id: 'wakakusa', name: '若草' },
      { id: 'ai', name: '藍染め' }, { id: 'sumi', name: '墨色' },
    ],
    font: 'mincho',
  },
  {
    id: 'plain',
    name: '標準',
    font: 'system',
    tones: [{ id: 'white', name: '白' }, { id: 'night', name: '夜' }, { id: 'blueprint', name: '青写真' }],
  },
  {
    id: 'retro',
    name: 'レトロPC',
    tones: [{ id: 'teal', name: '青緑' }, { id: 'plum', name: '紫' }, { id: 'sand', name: '砂' }],
    font: 'dot',
  },
];

export const findSkin = (id) => SKINS.find((s) => s.id === id) ?? SKINS[0];
