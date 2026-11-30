import React from 'react';
import { useApp } from '../../context/AppContext';

export default function ConfirmModal({ title, text, okLabel, onOk }) {
  const { closeModal } = useApp();

  return (
    <>
      <h3 style={{ marginBottom: '8px' }}>
        <i className="fa-solid fa-triangle-exclamation" style={{ color: 'var(--accent)' }}></i>{' '}
        {title}
      </h3>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '18px' }}>{text}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
        <button type="button" className="btn btn-secondary" onClick={closeModal}>
          Keep it
        </button>
        <button
          type="button"
          className="btn btn-danger"
          id="confirm-ok"
          onClick={() => {
            closeModal();
            if (onOk) onOk();
          }}
        >
          {okLabel}
        </button>
      </div>
    </>
  );
}
