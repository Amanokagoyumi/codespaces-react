import { createTheme } from '@mui/material/styles';
import { jaJP } from '@mui/material/locale';

const FALLBACK = { '--panel-solid': '#101a5c', '--page': '#08080c', '--ink': '#ffffff', '--muted': '#c5ccf5', '--accent': '#ffe66b', '--line': '#4553b8' };

/**
 * 今の見た目（CSS変数）に合わせた MUI のテーマを作る。
 * MUI は半透明などの色を計算するので、ここだけは変数名ではなく実際の色を読み取って渡す。
 */
export function readTheme() {
  const style = getComputedStyle(document.documentElement);
  const color = (name) => style.getPropertyValue(name).trim() || FALLBACK[name];
  return createTheme(
    {
      palette: {
        mode: style.colorScheme === 'light' ? 'light' : 'dark',
        primary: { main: color('--accent') },
        background: { default: color('--page'), paper: color('--panel-solid') },
        text: { primary: color('--ink'), secondary: color('--muted') },
        divider: color('--line'),
      },
      typography: { fontFamily: 'var(--font)', fontSize: 14 },
      shape: { borderRadius: 4 },
      components: {
        MuiButtonBase: { defaultProps: { disableRipple: true } },
        // ダイアログや絞り込みなどの重なって出る部品も、ウィンドウと同じ見た目にする
        MuiPaper: {
          styleOverrides: {
            root: {
              background: 'var(--panel)',
              color: 'var(--ink)',
              border: 'var(--panel-border)',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--panel-shadow), 0 8px 24px rgb(0 0 0 / .35)',
            },
          },
        },
      },
    },
    jaJP,
  );
}
