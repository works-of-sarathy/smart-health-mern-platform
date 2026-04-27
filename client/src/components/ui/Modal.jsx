import { useEffect, useRef } from 'react';

const overlayStyle = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 1000, padding: '1rem',
  animation: 'fadeIn 0.18s ease',
};

const panelBase = {
  background: 'var(--card)',
  border: '1px solid var(--border-2)',
  borderRadius: 'var(--r-2xl)',
  boxShadow: 'var(--shadow-lg)',
  width: '100%',
  maxHeight: '90dvh',
  overflowY: 'auto',
  animation: 'modalIn 0.22s cubic-bezier(0.16,1,0.3,1)',
};

const SIZE_MAP = {
  sm: '420px',
  md: '560px',
  lg: '720px',
  xl: '900px',
};

/**
 * Modal — Portal-free, accessible dialog overlay.
 *
 * Props:
 *  open       {boolean}   — controls visibility
 *  onClose    {function}  — called on backdrop click / Escape key
 *  title      {string}    — header title text
 *  size       {string}    — 'sm' | 'md' | 'lg' | 'xl' (default 'md')
 *  hideHeader {boolean}   — suppress the header bar
 *  children   {node}      — modal body content
 *  footer     {node}      — optional footer slot
 */
export default function Modal({
  open, onClose,
  title,
  size = 'md',
  hideHeader = false,
  children,
  footer,
}) {
  const panelRef = useRef();

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Focus trap — move focus into modal on open
  useEffect(() => {
    if (open && panelRef.current) {
      const first = panelRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      first?.focus();
    }
  }, [open]);

  if (!open) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose?.();
  };

  return (
    <>
      {/* Inject keyframe animations once */}
      <style>{`
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(12px) scale(0.97); }
                             to   { opacity: 1; transform: translateY(0)   scale(1);    } }
      `}</style>

      <div
        style={overlayStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        onClick={handleOverlayClick}
      >
        <div
          ref={panelRef}
          style={{ ...panelBase, maxWidth: SIZE_MAP[size] || SIZE_MAP.md }}
        >
          {/* Header */}
          {!hideHeader && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '1.1rem 1.4rem',
              borderBottom: '1px solid var(--border)',
              position: 'sticky', top: 0,
              background: 'var(--card)', zIndex: 1,
              borderRadius: 'var(--r-2xl) var(--r-2xl) 0 0',
            }}>
              {title && (
                <h2 id="modal-title" style={{
                  fontSize: 'var(--text-lg)', fontWeight: 700,
                  color: 'var(--text-1)', margin: 0,
                }}>
                  {title}
                </h2>
              )}
              <button
                onClick={onClose}
                aria-label="Close modal"
                style={{
                  marginLeft: 'auto',
                  width: 32, height: 32,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: 'var(--r-lg)',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-3)',
                  fontSize: '1rem', cursor: 'pointer',
                  transition: 'all var(--t-fast)',
                  flexShrink: 0,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--card-2)';
                  e.currentTarget.style.color = 'var(--text-1)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-3)';
                }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Body */}
          <div style={{ padding: '1.4rem' }}>
            {children}
          </div>

          {/* Footer (optional slot) */}
          {footer && (
            <div style={{
              padding: '1rem 1.4rem',
              borderTop: '1px solid var(--border)',
              display: 'flex', justifyContent: 'flex-end', gap: '0.75rem',
              position: 'sticky', bottom: 0,
              background: 'var(--card)',
              borderRadius: '0 0 var(--r-2xl) var(--r-2xl)',
            }}>
              {footer}
            </div>
          )}
        </div>
      </div>
    </>
  );
}