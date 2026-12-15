export default function PageHeader({ eyebrow, title, children }) {
  return (
    <section className="relative overflow-hidden border-b border-white/5 pt-36 pb-16 sm:pt-44 sm:pb-20">
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-led-500/10 blur-3xl" />
      <div className="container-x relative animate-fade-up">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="heading mt-4 max-w-3xl sm:text-6xl">{title}</h1>
        {children && <div className="lead mt-5 max-w-2xl">{children}</div>}
      </div>
    </section>
  );
}
