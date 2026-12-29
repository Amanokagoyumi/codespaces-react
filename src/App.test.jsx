import { beforeEach, expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => localStorage.clear());

test('見本の差分を最初から表示する', () => {
  render(<App />);
  const table = within(screen.getByRole('region', { name: '差分の表' }));
  expect(table.getAllByRole('rowheader')).toHaveLength(9); // 一致の行は、はじめは隠す
  expect(table.getByText('520').tagName).toBe('INS');
});

test('見た目を選ぶと切り替わり、開き直しても残る', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.click(screen.getByRole('button', { name: '着せ替え' }));
  await user.click(screen.getByRole('radio', { name: '翡翠' }));
  expect(document.documentElement.dataset).toMatchObject({ skin: 'quest', tone: 'jade' });
  unmount();
  document.documentElement.dataset.skin = '';
  render(<App />);
  expect(document.documentElement.dataset.skin).toBe('quest');
});

test('部品を外してやめると、元の配置に戻る', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: '配置を変える' }));
  await user.click(screen.getByRole('button', { name: '比べ方を外す' }));
  expect(screen.queryByRole('heading', { name: '比べ方' })).toBeNull();
  await user.click(screen.getByRole('button', { name: '変更をやめて戻す' }));
  expect(screen.getByRole('heading', { name: '比べ方' })).toBeInTheDocument();
});
