import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

/*
 * One-click multi-select: preset options as toggle chips, plus "+ Add custom" for one-off items.
 * `value` is the array of selected strings; custom items (not in `options`) appear as removable chips.
 * Optional: `formatOption` turns a stored value into its chip text (e.g. a service id into its title);
 * `allowCustom={false}` hides the "+ Add custom" box (fixed lists); `hint` shows a note under the chips.
 */
export default function ChipChecklist({
  label,
  options,
  value = [],
  onChange,
  customPlaceholder = 'Add custom tag',
  formatOption = (o) => o,
  allowCustom = true,
  hint,
}) {
  const [draft, setDraft] = useState('');
  const selected = new Set(value);
  const custom = value.filter((v) => !options.includes(v));

  const toggle = (item) => onChange(selected.has(item) ? value.filter((v) => v !== item) : [...value, item]);

  function addCustom() {
    const item = draft.trim();
    if (!item) return;
    const existing = [...options, ...value].find((v) => v.toLowerCase() === item.toLowerCase());
    if (existing) {
      if (!selected.has(existing)) onChange([...value, existing]);
    } else {
      onChange([...value, item]);
    }
    setDraft('');
  }

  return (
    <fieldset>
      <legend className="label flex w-full items-center justify-between">
        <span>{label}</span>
        <span className="normal-case tracking-normal text-slate-500">{value.length} selected</span>
      </legend>

      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = selected.has(opt);
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(opt)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                on
                  ? 'border-brand-400/60 bg-brand-500/15 text-brand-200'
                  : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-200'
              }`}
            >
              {on ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3 opacity-60" />}
              {formatOption(opt)}
            </button>
          );
        })}

        {custom.map((item) => (
          <span
            key={item}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-led-400/40 bg-led-400/10 py-1.5 pr-1.5 pl-3 text-xs text-led-300"
          >
            <span className="truncate">{formatOption(item)}</span>
            <button
              type="button"
              onClick={() => toggle(item)}
              className="rounded-full p-0.5 hover:bg-white/10"
              aria-label={`Remove ${formatOption(item)}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>

      {hint && <p className="mt-2 text-xs text-slate-500">{hint}</p>}

      {allowCustom && (
        <div className="mt-3 flex gap-2">
          <input
            className="input py-2"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault(); // don't submit the whole form
                addCustom();
              }
            }}
            placeholder={customPlaceholder}
          />
          <button type="button" onClick={addCustom} className="btn-ghost btn-sm shrink-0" disabled={!draft.trim()}>
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      )}
    </fieldset>
  );
}
