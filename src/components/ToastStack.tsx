import React from 'react';
import { X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismiss } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type}`}>
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-dismiss-btn"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
};
