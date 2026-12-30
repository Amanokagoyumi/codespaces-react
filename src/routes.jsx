import { Navigate, createHashRouter } from 'react-router';
import App from './App';
import LayoutPage from './pages/LayoutPage';
import UserPage from './pages/UserPage';
import ViewPage from './pages/ViewPage';

/**
 * 画面の一覧。静的なファイルとして置いても、どの画面でも再読み込みできるように、
 * サーバーの設定がいらない「#/layout」の形のアドレスを使う。
 */
export const createRouter = () => createHashRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <ViewPage /> },
      { path: 'layout', element: <LayoutPage /> },
      { path: 'user', element: <UserPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
