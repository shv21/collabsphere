import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

// Shared confirmation dialog so destructive actions stay visually consistent.
export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={description}
      maxWidth="max-w-md"
    >
      <div className="flex items-start gap-3 rounded-xl border border-line bg-ink-900/60 p-3.5 mb-5">
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
            variant === 'danger'
              ? 'bg-rose-500/10 border-rose-400/25 text-rose-300'
              : 'bg-amber-500/10 border-amber-400/25 text-amber-300'
          }`}
          aria-hidden="true"
        >
          <AlertTriangle className="w-4 h-4" />
        </span>
        <p className="text-[13px] text-slate-400 leading-relaxed pt-1">
          This action changes project access or removes data and may not be reversible.
        </p>
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-line/80">
        <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variant} size="sm" onClick={onConfirm} isLoading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
