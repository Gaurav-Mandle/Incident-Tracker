export default function ConfirmDialog({
  isOpen,
  title,
  message,
  isConfirming,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal modal--sm">
        <div className="modal__header">
          <h2 id="confirm-dialog-title">{title}</h2>
        </div>
        <p className="confirm-dialog__message">{message}</p>
        <div className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={isConfirming}>
            Cancel
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={isConfirming}>
            {isConfirming ? 'Deleting...' : 'Confirm Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
