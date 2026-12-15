import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react';

/*
 * App-wide feedback:
 *   const toast = useToast();     toast.success('Saved to Live Website!')  /  toast.error('…')
 *   const confirm = useConfirm(); if (await confirm({ title, message, confirmLabel })) { … }
 */
const UiFeedbackContext = createContext(null);

export function UiFeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null); // { title, message, confirmLabel, danger, resolve }
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (type, message) => {
      const id = ++nextId.current;
      setToasts((t) => [...t.slice(-3), { id, type, message }]);
      setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3500);
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({ success: (m) => push('success', m), error: (m) => push('error', m) }),
    [push]
  );

  const confirm = useCallback(
    (opts) => new Promise((resolve) => setDialog({ confirmLabel: 'Delete', danger: true, ...opts, resolve })),
    []
  );

  const closeDialog = (answer) => {
    dialog?.resolve(answer);
    setDialog(null);
  };

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <UiFeedbackContext.Provider value={value}>
      {children}

      {/* Toasts */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-3" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex animate-fade-up items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
              t.type === 'error'
                ? 'border-rose-500/30 bg-rose-950/80 text-rose-100'
                : 'border-emerald-500/30 bg-emerald-950/80 text-emerald-100'
            }`}
          >
            {t.type === 'error' ? (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span className="flex-1">{t.message}</span>
            <button type="button" onClick={() => dismiss(t.id)} className="text-white/50 hover:text-white" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {dialog && <ConfirmDialog {...dialog} onClose={closeDialog} />}
    </UiFeedbackContext.Provider>
  );
}

function ConfirmDialog({ title, message, confirmLabel, danger, onClose }) {
  const confirmRef = useRef(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={() => onClose(false)}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="card w-full max-w-md animate-fade-up p-6"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex gap-4">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${danger ? 'bg-rose-500/15 text-rose-300' : 'bg-brand-500/15 text-brand-300'}`}>
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 id="confirm-title" className="font-sans text-lg font-semibold">{title}</h2>
            {message && <p className="mt-1.5 text-sm text-slate-400">{message}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn-ghost btn-sm" onClick={() => onClose(false)}>Cancel</button>
          <button
            ref={confirmRef}
            type="button"
            onClick={() => onClose(true)}
            className={danger ? 'btn btn-sm bg-rose-500 text-white hover:bg-rose-400' : 'btn-brand btn-sm'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(UiFeedbackContext);
  if (!ctx) throw new Error('useToast must be used inside <UiFeedbackProvider>');
  return ctx.toast;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  const ctx = useContext(UiFeedbackContext);
  if (!ctx) throw new Error('useConfirm must be used inside <UiFeedbackProvider>');
  return ctx.confirm;
}
