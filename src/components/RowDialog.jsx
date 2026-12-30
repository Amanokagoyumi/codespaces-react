import { Dialog, DialogClose, DialogContent, DialogTitle } from '@bruceblay/materia-ui';

/** 1行ぶんの全項目を縦に並べて見せる。items は { name, content } の配列。 */
export default function RowDialog({ open, title, items, onClose }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="row-dialog">
        <DialogTitle>{title}</DialogTitle>
        <dl className="row-items">
          {items.map(({ name, content }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{content}</dd>
            </div>
          ))}
        </dl>
        <div className="row end"><DialogClose>閉じる</DialogClose></div>
      </DialogContent>
    </Dialog>
  );
}
