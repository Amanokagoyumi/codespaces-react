import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@bruceblay/materia-ui';
import useMediaQuery from '@mui/material/useMediaQuery';

/** 設定などを出す引き出し。PCでは右から、スマホでは下から開く。 */
export default function SideDrawer({ open, title, onClose, children }) {
  const narrow = useMediaQuery('(max-width: 640px)');
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()} side={narrow ? 'bottom' : 'right'}>
      <DrawerContent>
        <div className="drawer-head">
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerClose>閉じる</DrawerClose>
        </div>
        {children}
      </DrawerContent>
    </Drawer>
  );
}
