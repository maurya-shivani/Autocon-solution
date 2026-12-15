import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, LockKeyhole } from 'lucide-react';
import Logo from '../../components/Logo';
import { Alert } from '../../components/Status';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../lib/api';

export default function AdminLogin() {
  const { login, isAuthed } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const dest = location.state?.from?.pathname || '/admin/dashboard';
  if (isAuthed) return <Navigate to={dest} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate(dest, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="pointer-events-none absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-brand-500/15 blur-[100px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full bg-led-500/10 blur-[100px]" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center"><Logo size="lg" /></div>
        <form onSubmit={onSubmit} className="card space-y-5 p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-500/30 text-brand-400">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold">Admin Login</h1>
              <p className="text-xs text-slate-500">Manage inquiries, projects and services</p>
            </div>
          </div>

          {error && <Alert>{error}</Alert>}

          <label className="block">
            <span className="label">Email</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
          <button type="submit" className="btn-brand w-full" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
