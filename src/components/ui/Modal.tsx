import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/useDialog';

interface ModalProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  onClose: () => void;
  closeDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
}

const sizeClass: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export default function Modal({
  title,
  description,
  icon,
  onClose,
  closeDisabled = false,
  size = 'md',
  children,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useDialog(onClose, closeDisabled);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink-950/60 animate-fadeIn sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Tutup dialog"
        tabIndex={-1}
        onClick={onClose}
        disabled={closeDisabled}
        className="absolute inset-0 cursor-default"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`modal-panel ${sizeClass[size]} focus-visible:outline-none`}
      >
        <div className="modal-header">
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-bold leading-snug text-ink-900">
                {title}
              </h2>
              {description && <p className="mt-1 text-sm leading-relaxed text-ink-600">{description}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Tutup dialog"
            className="btn-icon -mr-1 -mt-1"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}