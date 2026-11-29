import type { CarDamageReport } from '../types/racing';

interface CarDamagePanelProps {
  damage: CarDamageReport;
  wrecked: boolean;
  compact?: boolean;
}

function zoneFill(pct: number): string {
  if (pct <= 0) return '#7f1d1d';
  if (pct < 30) return '#ef4444';
  if (pct < 60) return '#f97316';
  if (pct < 85) return '#eab308';
  return '#22c55e';
}

function zoneTextClass(pct: number): string {
  if (pct <= 0) return 'text-rose-400';
  if (pct < 30) return 'text-rose-400';
  if (pct < 60) return 'text-orange-400';
  if (pct < 85) return 'text-amber-300';
  return 'text-emerald-400';
}

export function CarDamagePanel({ damage, wrecked, compact = false }: CarDamagePanelProps) {
  const glassCracked = damage.front < 84 || damage.overall < 80;
  const wheelLabels = ['LP', 'PP', 'LT', 'PT'] as const;

  return (
    <div
      className={`rounded-lg bg-[#0c0f15]/92 border ${
        wrecked ? 'border-rose-500/60' : 'border-white/12'
      } shadow-lg ${compact ? 'p-2.5 w-[182px]' : 'p-3.5 w-full'}`}
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-white/10">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-gray-300">
          Uszkodzenia
        </span>
        <span className={`font-telemetry text-xs font-bold tabular-nums ${zoneTextClass(damage.overall)}`}>
          {wrecked ? 'WRACK 0%' : `${damage.overall}%`}
        </span>
      </div>

      {/* Top-down Car Schematic Diagram */}
      <div className="flex items-center justify-center my-1">
        <svg
          viewBox="0 0 120 164"
          className={compact ? 'w-[86px] h-[116px]' : 'w-[104px] h-[140px]'}
          aria-label="Schemat uszkodzeń pojazdu"
        >
          {/* Wheels: FL, FR, RL, RR */}
          <rect
            x="10"
            y="28"
            width="14"
            height="30"
            rx="3"
            fill={zoneFill(damage.wheels[0])}
            fillOpacity={0.85}
            stroke="#0b0d11"
            strokeWidth="1.5"
          />
          <rect
            x="96"
            y="28"
            width="14"
            height="30"
            rx="3"
            fill={zoneFill(damage.wheels[1])}
            fillOpacity={0.85}
            stroke="#0b0d11"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="108"
            width="14"
            height="30"
            rx="3"
            fill={zoneFill(damage.wheels[2])}
            fillOpacity={0.85}
            stroke="#0b0d11"
            strokeWidth="1.5"
          />
          <rect
            x="96"
            y="108"
            width="14"
            height="30"
            rx="3"
            fill={zoneFill(damage.wheels[3])}
            fillOpacity={0.85}
            stroke="#0b0d11"
            strokeWidth="1.5"
          />

          {/* Front Bumper */}
          <path
            d="M32 14 Q60 6 88 14 L92 30 L28 30 Z"
            fill={zoneFill(damage.front)}
            fillOpacity={0.78}
            stroke="#111827"
            strokeWidth="1.5"
          />

          {/* Hood / Engine */}
          <rect
            x="33"
            y="32"
            width="54"
            height="34"
            rx="4"
            fill={zoneFill(damage.engine)}
            fillOpacity={0.82}
            stroke="#111827"
            strokeWidth="1.5"
          />

          {/* Left Side Flank */}
          <rect
            x="24"
            y="32"
            width="9"
            height="100"
            rx="2"
            fill={zoneFill(damage.left)}
            fillOpacity={0.82}
            stroke="#111827"
            strokeWidth="1.3"
          />

          {/* Right Side Flank */}
          <rect
            x="87"
            y="32"
            width="9"
            height="100"
            rx="2"
            fill={zoneFill(damage.right)}
            fillOpacity={0.82}
            stroke="#111827"
            strokeWidth="1.3"
          />

          {/* Windshield & Cabin */}
          <path
            d="M35 68 L85 68 L83 122 L37 122 Z"
            fill="#1e293b"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
          {glassCracked && (
            <path
              d="M42 73 L56 80 L48 87 M76 74 L63 83 L74 89 M56 80 L63 83"
              fill="none"
              stroke="#f8fafc"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          )}

          {/* Rear Bumper / Spoiler */}
          <path
            d="M28 134 L92 134 L88 150 Q60 156 32 150 Z"
            fill={zoneFill(damage.rear)}
            fillOpacity={0.78}
            stroke="#111827"
            strokeWidth="1.5"
          />

          {/* Labels inside zones */}
          <text x="60" y="53" textAnchor="middle" fontSize="8" fontWeight="700" fill="#090b10">
            SILNIK
          </text>
        </svg>
      </div>

      {/* Exact Subsystem Status Breakdown */}
      <div className="space-y-1 text-[10px] pt-1.5 border-t border-white/10">
        <div className="flex justify-between">
          <span className="text-gray-400">Silnik / Napęd</span>
          <span className={`font-telemetry font-bold tabular-nums ${zoneTextClass(damage.engine)}`}>
            {damage.engine}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Przód / Szyba</span>
          <span className={`font-telemetry font-bold tabular-nums ${zoneTextClass(damage.front)}`}>
            {damage.front}%{glassCracked ? ' (Pęk.)' : ''}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Tył / Spojler</span>
          <span className={`font-telemetry font-bold tabular-nums ${zoneTextClass(damage.rear)}`}>
            {damage.rear}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Boki (L / P)</span>
          <span className="font-telemetry font-bold tabular-nums">
            <span className={zoneTextClass(damage.left)}>{damage.left}%</span>
            <span className="text-gray-500 mx-0.5">/</span>
            <span className={zoneTextClass(damage.right)}>{damage.right}%</span>
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1 pt-1">
          {damage.wheels.map((w, idx) => (
            <div
              key={wheelLabels[idx]}
              className="rounded bg-white/[0.04] border border-white/8 py-0.5 text-center"
            >
              <div className="text-[8px] text-gray-400 leading-tight">{wheelLabels[idx]}</div>
              <div className={`font-telemetry text-[9px] font-bold tabular-nums ${zoneTextClass(w)}`}>
                {w}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
