import { useBlocker } from 'react-router';
import ConfirmDialog from './ConfirmDialog';

/** 未保存の変更があるとき、別の画面へ移る前に確かめる。ブラウザの「戻る」でも確かめる。 */
export default function LeaveGuard({ when, onLeave, children }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname,
  );
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="未保存の変更があります"
      cancel="編集に戻る"
      confirm="破棄して移動"
      onCancel={() => blocker.reset?.()}
      onConfirm={() => {
        onLeave();
        blocker.proceed();
      }}
    >
      {children}
    </ConfirmDialog>
  );
}
