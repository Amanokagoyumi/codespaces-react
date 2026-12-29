import Drawer from '@mui/material/Drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useId } from 'react';

/** 設定などを出す引き出し。PCでは右から、スマホでは下から開く。 */
export default function SideDrawer({ open, title, onClose, children }) {
  const id = useId();
  const narrow = useMediaQuery('(max-width: 640px)');
  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor={narrow ? 'bottom' : 'right'}
      slotProps={{ paper: { className: 'side-drawer', role: 'dialog', 'aria-labelledby': id } }}
    >
      <div className="drawer-head">
        <h2 id={id}>{title}</h2>
        <button type="button" onClick={onClose}>閉じる</button>
      </div>
      {children}
    </Drawer>
  );
}
