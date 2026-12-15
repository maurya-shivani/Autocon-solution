import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

export function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-16 text-sm text-slate-400 ${className}`}>
      <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-10 text-center">
      <AlertTriangle className="h-8 w-8 text-brand-400" />
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-ghost btn-sm">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ children }) {
  return <div className="card px-6 py-12 text-center text-sm text-slate-400">{children}</div>;
}

export function Alert({ type = 'error', children }) {
  const styles =
    type === 'success'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
      : 'border-rose-500/30 bg-rose-500/10 text-rose-200';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
