import { beforeEach, expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const heading = (name) => screen.queryByRole('heading', { name });
const click = (user, name, role = 'button') => user.click(screen.getByRole(role, { name }));

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
});

test('見本の集計を最初から表示する', () => {
  render(<App />);
  expect(screen.getByRole('checkbox', { name: '変更 5' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: '一致 5' })).not.toBeChecked();
  expect(screen.getByRole('region', { name: '差分' })).toBeInTheDocument();
});

test('貼り付けた表で比べ直す', async () => {
  const user = userEvent.setup();
  render(<App />);
  for (const [name, text] of [['旧ファイル', 'id,v\n1,a\n2,b'], ['新ファイル', 'id,v\n1,a\n2,c\n3,d']]) {
    const cell = within(screen.getByRole('region', { name }));
    await user.click(cell.getByRole('button', { name: '貼り付け' }));
    await user.click(cell.getByRole('textbox'));
    await user.paste(text);
    await user.click(cell.getByRole('button', { name: '取り込む' }));
  }
  for (const name of ['追加 1', '削除 0', '変更 1', '一致 1']) expect(screen.getByRole('checkbox', { name })).toBeInTheDocument();
});

test('見た目を選ぶと切り替わり、開き直しても残る', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await click(user, /^着せ替え/);
  await click(user, '藍染め', 'radio');
  expect(document.documentElement.dataset).toMatchObject({ skin: 'book', tone: 'ai' });
  unmount();
  document.documentElement.dataset.skin = '';
  render(<App />);
  expect(document.documentElement.dataset.skin).toBe('book');
});

test('部品を削除しても、破棄すれば元に戻る', async () => {
  const user = userEvent.setup();
  render(<App />);
  await click(user, 'レイアウト変更', 'tab');
  expect(screen.getByRole('button', { name: '保存' })).toBeDisabled();
  await click(user, '比べ方を削除');
  await click(user, '削除');
  await waitFor(() => expect(document.querySelector('[role$=dialog]')).toBeNull());
  expect(heading('比べ方')).toBeNull();
  await click(user, '破棄');
  expect(heading('比べ方')).toBeInTheDocument();
});

test('部品を足して設定を変え、保存すると、使う画面に反映されて残る', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await click(user, 'レイアウト変更', 'tab');
  await click(user, 'CSVの表');
  const label = await screen.findByRole('textbox', { name: '見出し' });
  await user.clear(label);
  await user.type(label, '在庫表');
  await click(user, '閉じる');
  await waitFor(() => expect(document.querySelector('[role$=dialog]')).toBeNull());

  await click(user, 'CSVを見る', 'tab'); // 保存していないので確認が出る
  await click(user, '編集に戻る');
  await waitFor(() => expect(document.querySelector('[role$=dialog]')).toBeNull());
  await click(user, '保存');
  await click(user, 'CSVを見る', 'tab');
  expect(heading('在庫表')).toBeInTheDocument();
  unmount();
  render(<App />);
  expect(heading('在庫表')).toBeInTheDocument();
});

test('書体とドット絵を選ぶと切り替わり、開き直しても残る', async () => {
  const user = userEvent.setup();
  const fontOf = () => document.documentElement.style.getPropertyValue('--font');
  const face = () => document.querySelector('.brand img');
  const { unmount } = render(<App />);
  expect(fontOf()).toContain('DotGothic16');
  expect(face()).not.toBeNull();
  await click(user, /^着せ替え/);
  await click(user, '等幅', 'radio');
  await click(user, 'ドット絵なし', 'radio');
  expect(fontOf()).toContain('M PLUS 1 Code');
  await click(user, '白', 'radio'); // 自分で選んだ書体は、見た目を変えても残る
  expect(fontOf()).toContain('M PLUS 1 Code');
  unmount();
  render(<App />);
  expect(fontOf()).toContain('M PLUS 1 Code');
  expect(face()).toBeNull();
});

test('効果音の種類を選ぶと、開き直しても残る', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  expect(screen.getByRole('button', { name: '切' })).toHaveAttribute('aria-pressed', 'true');
  await click(user, 'materia-ui');
  expect(screen.getByRole('button', { name: '切' })).toHaveAttribute('aria-pressed', 'false');
  unmount();
  render(<App />);
  expect(screen.getByRole('button', { name: 'materia-ui' })).toHaveAttribute('aria-pressed', 'true');
  await click(user, '切');
  expect(screen.getByRole('button', { name: 'materia-ui' })).toHaveAttribute('aria-pressed', 'false');
});
