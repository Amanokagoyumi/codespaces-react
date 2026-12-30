import { act, useState } from 'react';
import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-router/dom';
import { createRouter } from './routes';

const App = () => {
  const [router] = useState(createRouter);
  return <RouterProvider router={router} />;
};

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

test('書体を選ぶと切り替わり、開き直しても残る', async () => {
  const user = userEvent.setup();
  const fontOf = () => document.documentElement.style.getPropertyValue('--font');
  const { unmount } = render(<App />);
  expect(fontOf()).toContain('DotGothic16');
  await click(user, /^着せ替え/);
  await click(user, '等幅', 'radio');
  expect(fontOf()).toContain('M PLUS 1 Code');
  await click(user, '白', 'radio'); // 自分で選んだ書体は、見た目を変えても残る
  expect(fontOf()).toContain('M PLUS 1 Code');
  unmount();
  render(<App />);
  expect(fontOf()).toContain('M PLUS 1 Code');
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

const closed = () => waitFor(() => expect(document.querySelector('[role$=dialog]')).toBeNull());

test('ユーザー情報を保存すると、画面の上に出て、開き直しても残る', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await click(user, 'ゲスト', 'link');
  expect(window.location.hash).toBe('#/user');
  expect(screen.getByRole('button', { name: '保存' })).toBeDisabled();
  await user.type(screen.getByRole('textbox', { name: /^表示名/ }), ' 見本ユーザー ');
  await click(user, 'アイコンなし', 'radio');
  expect(screen.getByRole('link', { name: 'ゲスト' })).toBeInTheDocument(); // 保存するまでは反映しない
  await click(user, '保存');
  expect(screen.getByRole('link', { name: '見本ユーザー' }).querySelector('img')).toBeNull();
  await click(user, 'CSVを見る', 'tab'); // 保存済みなので確認は出ない
  expect(screen.getByRole('region', { name: '差分' })).toBeInTheDocument();
  unmount();
  render(<App />);
  expect(screen.getByRole('link', { name: '見本ユーザー' })).toBeInTheDocument();
});

test('画像ではないファイルを取り込むと、理由を出して元のアイコンのままにする', async () => {
  const user = userEvent.setup();
  vi.spyOn(HTMLImageElement.prototype, 'decode').mockRejectedValue(new Error());
  render(<App />);
  await click(user, 'ユーザー情報', 'tab');
  await user.upload(screen.getByLabelText('アイコンの画像ファイル'), new File(['x'], 'a.png', { type: 'image/png' }));
  expect(await screen.findByText(/^画像を読み込めませんでした/)).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'アイコン 1' })).toBeChecked();
  expect(screen.getByRole('button', { name: '保存' })).toBeDisabled();
});

test('ユーザー情報が未保存なら、ブラウザの「戻る」でも確認し、破棄すると移動する', async () => {
  const user = userEvent.setup();
  render(<App />);
  await click(user, 'ユーザー情報', 'tab');
  await user.type(screen.getByRole('textbox', { name: /^表示名/ }), '途中');
  act(() => window.history.back());
  await user.click(await screen.findByRole('button', { name: '編集に戻る' }));
  await closed();
  expect(screen.getByRole('textbox', { name: /^表示名/ })).toHaveValue('途中');
  act(() => window.history.back());
  await user.click(await screen.findByRole('button', { name: '破棄して移動' }));
  await closed();
  expect(await screen.findByRole('region', { name: '差分' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'ゲスト' })).toBeInTheDocument();
});

test('画面のアドレスを直接開ける。前の形のアドレスも使え、ない画面なら最初の画面を出す', async () => {
  for (const [hash, tab] of [['#/layout', 'レイアウト変更'], ['#layout', 'レイアウト変更'], ['#/user', 'ユーザー情報'], ['#/none', 'CSVを見る']]) {
    window.location.hash = hash;
    const { unmount } = render(<App />);
    expect(await screen.findByRole('tab', { name: tab, selected: true })).toBeInTheDocument();
    unmount();
  }
});
