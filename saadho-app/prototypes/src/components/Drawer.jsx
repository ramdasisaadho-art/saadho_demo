import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useScrollLock } from '../lib/hooks.js';
import './drawer.css';

/**
 * Side sheet on wide screens, bottom sheet on phones.
 * Stays mounted while closed so it can slide out softly.
 */
export function Drawer({ open, onClose, title, children, labelledBy = 'drawer-title' }) {
  const panel = useRef(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => panel.current?.focus(), 50);
    return () => {
      document.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open, onClose]);

  return createPortal(
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="drawer__scrim" onClick={onClose} />
      <div
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        ref={panel}
      >
        <div className="drawer__grip" aria-hidden="true" />
        <button className="drawer__close" onClick={onClose} aria-label="Close">
          <X />
        </button>
        {title && (
          <h2 className="drawer__title" id={labelledBy}>
            {title}
          </h2>
        )}
        <div className="drawer__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
