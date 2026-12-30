/** 選べる書体。どれも SIL Open Font License で、選んだときに読み込む。 */
export const FONTS = [
  { id: 'dot', name: 'ドット', family: "'DotGothic16', 'Osaka-Mono', 'MS Gothic', monospace", load: () => import('@fontsource/dotgothic16/index.css') },
  {
    id: 'mincho',
    name: '明朝',
    family: "'Shippori Mincho', 'Hiragino Mincho ProN', 'Yu Mincho', serif",
    load: () => Promise.all([import('@fontsource/shippori-mincho/400.css'), import('@fontsource/shippori-mincho/700.css')]),
  },
  {
    id: 'maru',
    name: '丸ゴシック',
    family: "'Zen Maru Gothic', 'Hiragino Maru Gothic ProN', sans-serif",
    load: () => Promise.all([import('@fontsource/zen-maru-gothic/400.css'), import('@fontsource/zen-maru-gothic/700.css')]),
  },
  {
    id: 'mono',
    name: '等幅',
    family: "'M PLUS 1 Code', 'Osaka-Mono', 'MS Gothic', monospace",
    load: () => Promise.all([import('@fontsource/m-plus-1-code/400.css'), import('@fontsource/m-plus-1-code/700.css')]),
  },
  { id: 'system', name: '端末のゴシック', family: "system-ui, -apple-system, 'Hiragino Sans', 'Yu Gothic UI', 'Noto Sans JP', sans-serif" },
];

/** 「見た目に合わせる」。書体は skins.js の font で決まる。 */
export const AUTO_FONT = 'auto';

export const resolveFont = (id, skin) => FONTS.find((f) => f.id === (id === AUTO_FONT ? skin.font : id));
