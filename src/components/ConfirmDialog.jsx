import Dialog from '@mui/material/Dialog';
import { useId } from 'react';

export default function ConfirmDialog({ open, title, children, cancel, confirm, onCancel, onConfirm }) {
  const id = useId();
  return (
    <Dialog open={open} onClose={onCancel} aria-labelledby={id} slotProps={{ paper: { className: 'dialog' } }}>
      <h2 id={id}>{title}</h2>
      <p>{children}</p>
      <div className="row end">
        <button type="button" onClick={onCancel}>{cancel}</button>
        <button type="button" className="primary" onClick={onConfirm}>{confirm}</button>
      </div>
    </Dialog>
  );
}
