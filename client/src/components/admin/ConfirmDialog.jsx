import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Удалить', busy, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-sm leading-relaxed text-text-muted">{message}</p>
      <div className="mt-8 flex justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={busy}>
          Отмена
        </Button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex h-10 items-center rounded-full border border-red-400/60 px-5 text-[13px] text-red-300 hover:bg-red-500/10 disabled:opacity-50"
        >
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
