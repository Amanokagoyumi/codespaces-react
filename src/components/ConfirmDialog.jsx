import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
} from '@bruceblay/materia-ui';

export default function ConfirmDialog({ open, title, children, cancel, confirm, onCancel, onConfirm }) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{children}</AlertDialogDescription>
        <div className="row end">
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction className="primary" onClick={onConfirm}>{confirm}</AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
