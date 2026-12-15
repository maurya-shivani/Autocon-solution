import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-28 text-center">
      <p className="font-display text-8xl font-semibold text-gradient-brand">404</p>
      <h1 className="mt-4 text-3xl font-semibold">This room hasn't been wired yet.</h1>
      <p className="mt-3 text-slate-400">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-brand mt-8">Back to home</Link>
    </section>
  );
}
