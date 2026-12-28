import { FlaskConical } from 'lucide-react';

/** Marks an example project (Admin > Projects > "Sample project"), so visitors know it is not a real client. */
export default function SampleBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-ink-950/80 px-2 py-1 text-[10px] font-semibold tracking-wide text-amber-300 uppercase backdrop-blur-sm ${className}`}
      title="An example of the kind of project we deliver, not a named client"
    >
      <FlaskConical className="h-3 w-3" /> Sample project
    </span>
  );
}
