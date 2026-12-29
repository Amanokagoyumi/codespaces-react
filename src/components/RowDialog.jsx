import Dialog from '@mui/material/Dialog';
import { useId } from 'react';

/** 1行ぶんの全項目を縦に並べて見せる。items は { name, content } の配列。 */
export default function RowDialog({ open, title, items, onClose }) {
  const id = useId();
  return (
    <Dialog open={open} onClose={onClose} aria-labelledby={id} slotProps={{ paper: { className: 'dialog row-dialog' } }}>
      <h2 id={id}>{title}</h2>
      <dl className="row-items">
        {items.map(({ name, content }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{content}</dd>
          </div>
        ))}
      </dl>
      <div className="row end"><button type="button" onClick={onClose}>閉じる</button></div>
    </Dialog>
  );
}
