import { useState } from 'react';
import { Blinds, DoorOpen, Film, Lightbulb, Moon, Plane, ShieldCheck, Snowflake } from 'lucide-react';

/*
 * Each scene sets lighting level (0–1), LED cove colour, AC state, curtain
 * position (0 = open, 1 = closed), the TV/projector and the security state.
 */
const SCENES = {
  welcome: {
    label: 'Welcome',
    icon: DoorOpen,
    blurb: 'Lights rise to a warm 85%, curtains part, AC settles at 24°C and the alarm disarms as you walk in.',
    light: 0.85,
    cove: '#e2bd6e',
    ac: 24,
    curtains: 0,
    screen: false,
    security: 'Disarmed',
  },
  movie: {
    label: 'Movie',
    icon: Film,
    blurb: 'Downlights fade to 10%, cyan cove lighting glows, curtains close and the screen powers up with the AV system.',
    light: 0.1,
    cove: '#3ee3f5',
    ac: 23,
    curtains: 1,
    screen: true,
    security: 'Disarmed',
  },
  night: {
    label: 'Night',
    icon: Moon,
    blurb: 'Everything off except dim amber path lights, curtains closed, AC eased to 26°C and the perimeter armed.',
    light: 0.02,
    cove: null,
    ac: 26,
    curtains: 1,
    screen: false,
    security: 'Perimeter armed',
  },
  away: {
    label: 'Away',
    icon: Plane,
    blurb: 'All lights and AC switch off, curtains close and the full security system arms. Alerts go to your phone.',
    light: 0,
    cove: null,
    ac: null,
    curtains: 1,
    screen: false,
    security: 'Fully armed',
  },
};

function Downlight({ x, level }) {
  return (
    <div className="absolute top-0" style={{ left: `${x}%` }}>
      <div className="relative -translate-x-1/2">
        <div
          className="mx-auto h-1.5 w-6 rounded-b-full transition-colors duration-1000"
          style={{ background: level > 0.02 ? '#fff4d6' : '#2a3242' }}
        />
        {/* light cone */}
        <div
          className="pointer-events-none absolute top-1 left-1/2 h-48 w-40 -translate-x-1/2 transition-opacity duration-1000 sm:h-64 sm:w-56"
          style={{
            opacity: level,
            background: 'radial-gradient(ellipse 50% 100% at 50% 0%, rgba(255,226,160,0.45), transparent 70%)',
          }}
        />
      </div>
    </div>
  );
}

export default function SceneSimulator() {
  const [key, setKey] = useState('welcome');
  const s = SCENES[key];
  const acOn = s.ac !== null;
  // How dark the room's surfaces get. Light sources are drawn above this shade
  // layer so they still glow when the room is dim.
  const shade = 0.8 * (1 - s.light);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      {/* Room */}
      <div className="card relative overflow-hidden p-0">
        <div
          className="relative aspect-[16/10] w-full overflow-hidden"
          role="img"
          aria-label={`Living room in ${s.label} scene: lights ${Math.round(s.light * 100)}%, AC ${
            acOn ? `${s.ac}°C` : 'off'
          }, curtains ${s.curtains ? 'closed' : 'open'}`}
        >
          {/* walls & floor */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2b2a2e] via-[#25252a] to-[#1d1c20]" />
          <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-b from-[#3a2f26] to-[#241c16]" />
          <div className="absolute inset-x-0 bottom-[28%] h-px bg-white/10" />

          {/* ceiling */}
          <div className="absolute inset-x-0 top-0 h-[7%] bg-[#1b1b1f]" />

          {/* window + curtains */}
          <div className="absolute top-[16%] left-[6%] h-[52%] w-[30%] overflow-hidden rounded-sm border-4 border-[#15151a] bg-gradient-to-b from-[#ffb56b] via-[#e2724f] to-[#3a2d5a]">
            <div className="absolute bottom-0 h-1/3 w-full bg-gradient-to-t from-[#141728] to-transparent" />
            <div className="absolute bottom-0 left-[10%] h-[30%] w-[14%] bg-[#141728]" />
            <div className="absolute bottom-0 left-[30%] h-[45%] w-[10%] bg-[#151a2c]" />
            <div className="absolute bottom-0 left-[62%] h-[38%] w-[16%] bg-[#141728]" />
            <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#15151a]" />
            {['left', 'right'].map((side) => (
              <div
                key={side}
                className="absolute inset-y-0 transition-all duration-[1600ms] ease-in-out"
                style={{
                  [side]: 0,
                  width: `${6 + s.curtains * 44}%`,
                  background:
                    'repeating-linear-gradient(90deg, #6b5a47 0 8px, #594a3a 8px 14px, #77654f 14px 18px)',
                  boxShadow: 'inset 0 0 18px rgba(0,0,0,0.45)',
                }}
              />
            ))}
          </div>

          {/* AC unit body (its display is drawn above the shade layer) */}
          <div className="absolute top-[13%] right-[6%] h-8 w-[24%] rounded-md bg-gradient-to-b from-[#e9eaee] to-[#c7c9cf] shadow-lg sm:h-11" />

          {/* sofa */}
          <div className="absolute bottom-[14%] left-[38%] w-[40%]">
            <div className="h-6 rounded-t-xl bg-[#4a4f5c] sm:h-10" />
            <div className="h-5 rounded-b-md bg-[#3c404b] sm:h-8" />
          </div>
          {/* rug */}
          <div className="absolute bottom-[6%] left-[34%] h-[8%] w-[48%] rounded-[50%] bg-[#5a4636]/60" />

          {/* ── shade layer: darkens walls and furniture, not the light sources ── */}
          <div
            className="absolute inset-0 bg-[#030406] transition-opacity duration-1000"
            style={{ opacity: shade }}
          />

          {/* LED cove */}
          <div
            className="absolute inset-x-0 top-[7%] h-1 transition-all duration-1000"
            style={{
              background: s.cove || 'transparent',
              boxShadow: s.cove ? `0 0 28px 6px ${s.cove}88, 0 0 90px 18px ${s.cove}40` : 'none',
              opacity: s.cove ? 1 : 0,
            }}
          />

          {/* downlights */}
          <div className="absolute inset-x-0 top-[7%]">
            {[22, 50, 78].map((x) => (
              <Downlight key={x} x={x} level={s.light} />
            ))}
          </div>

          {/* AC display + airflow */}
          <div className="absolute top-[13%] right-[6%] w-[24%]">
            <div className="relative h-8 sm:h-11">
              <div className="absolute right-2 bottom-1.5 flex items-center gap-1 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[9px] sm:text-[11px]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${acOn ? 'bg-led-400 animate-pulse-led' : 'bg-slate-600'}`}
                />
                <span className={acOn ? 'text-led-300' : 'text-slate-500'}>{acOn ? `${s.ac}°` : 'OFF'}</span>
              </div>
            </div>
            {acOn && (
              <div className="flex justify-around px-2">
                {[0, 0.4, 0.8, 1.2].map((d) => (
                  <span
                    key={d}
                    className="animate-airflow block h-4 w-px bg-led-300/60"
                    style={{ animationDelay: `${d}s` }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* TV glow (behind the set) */}
          <div
            className="pointer-events-none absolute top-[28%] right-[2%] h-[38%] w-[42%] rounded-full bg-led-500/30 blur-3xl transition-opacity duration-1000"
            style={{ opacity: s.screen ? 1 : 0 }}
          />
          {/* TV / screen */}
          <div className="absolute top-[34%] right-[8%] h-[26%] w-[30%] overflow-hidden rounded-sm border-2 border-[#1a1a1f] bg-[#09090b] shadow-xl">
            <div
              className="absolute inset-0 transition-opacity duration-1000"
              style={{
                opacity: s.screen ? 1 : 0,
                background: 'linear-gradient(135deg, #0e4a6b 0%, #1a2a6c 35%, #b21f6a 70%, #fdbb2d 100%)',
              }}
            >
              <div className="animate-flicker absolute inset-0 bg-black/20" />
            </div>
          </div>

          {/* path lights for night */}
          {[18, 42, 66, 90].map((x) => (
            <span
              key={x}
              className="absolute bottom-[3%] h-1 w-5 rounded-full transition-all duration-1000"
              style={{
                left: `${x}%`,
                background: key === 'night' ? '#e0a050' : 'transparent',
                boxShadow: key === 'night' ? '0 0 14px 4px rgba(224,160,80,0.55)' : 'none',
              }}
            />
          ))}
        </div>

        {/* status badges */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex sm:top-4 sm:bottom-auto sm:left-4 items-center gap-2 rounded-full border border-white/10 bg-ink-950/80 px-3 py-1.5 text-xs backdrop-blur">
          <ShieldCheck className={`h-3.5 w-3.5 ${s.security === 'Disarmed' ? 'text-slate-400' : 'text-rose-400'}`} />
          <span className="text-slate-200">{s.security}</span>
          {s.security !== 'Disarmed' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />}
        </div>
        <div className="pointer-events-none absolute right-3 bottom-3 rounded-full sm:top-4 sm:right-4 sm:bottom-auto border border-white/10 bg-ink-950/80 px-3 py-1.5 text-xs tracking-wider text-brand-300 backdrop-blur">
          Scene · {s.label}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-5">
        <div className="card p-2">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose a scene">
            {Object.entries(SCENES).map(([k, sc]) => {
              const Icon = sc.icon;
              const active = k === key;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setKey(k)}
                  className={`flex flex-col items-center gap-2 rounded-xl px-3 py-4 text-sm font-medium transition duration-300 ${
                    active
                      ? 'bg-gradient-to-b from-brand-400/20 to-brand-600/5 text-brand-200 shadow-[inset_0_0_0_1px_rgba(31,176,236,0.45)]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="min-h-[4.5rem] text-sm leading-relaxed text-slate-400">{s.blurb}</p>

        <dl className="card divide-y divide-white/5">
          <Readout icon={Lightbulb} label="Lighting" value={s.light ? `${Math.round(s.light * 100)}%` : 'Off'}>
            <Bar value={s.light} color="from-brand-500 to-brand-300" />
          </Readout>
          <Readout icon={Snowflake} label="Climate" value={acOn ? `${s.ac}°C · Cooling` : 'Off'}>
            <Bar value={acOn ? (30 - s.ac) / 10 : 0} color="from-led-600 to-led-300" />
          </Readout>
          <Readout icon={Blinds} label="Curtains" value={s.curtains ? 'Closed' : 'Open'}>
            <Bar value={s.curtains} color="from-slate-500 to-slate-300" />
          </Readout>
        </dl>
      </div>
    </div>
  );
}

function Readout({ icon: Icon, label, value, children }) {
  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between text-sm">
        <dt className="flex items-center gap-2 text-slate-400">
          <Icon className="h-4 w-4 text-brand-400" strokeWidth={1.6} /> {label}
        </dt>
        <dd className="font-medium text-slate-100">{value}</dd>
      </div>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function Bar({ value, color }) {
  return (
    <div className="h-1 overflow-hidden rounded-full bg-white/5">
      <div
        className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-1000`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}
