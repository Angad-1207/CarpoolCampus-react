import React from 'react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();

  return (
    <div className="toast-box" id="toast-box" aria-live="polite">
      {toasts.map((t) => {
        const isError = t.type === 'error';
        const isInfo = t.type === 'info';
        const iconClass = isError
          ? 'fa-circle-exclamation'
          : isInfo
          ? 'fa-bell'
          : 'fa-circle-check';
        const iconColor = isError
          ? 'var(--danger)'
          : isInfo
          ? 'var(--primary)'
          : 'var(--success)';

        return (
          <div
            key={t.id}
            className={`toast${isError ? ' toast-error' : isInfo ? ' toast-info' : ''}`}
          >
            <i className={`fa-solid ${iconClass}`} style={{ color: iconColor, marginRight: '8px' }}></i>
            {t.message}
          </div>
        );
      })}
    </div>
  );
}
