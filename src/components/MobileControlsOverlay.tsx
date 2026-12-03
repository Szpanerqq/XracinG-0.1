import { useEffect, useRef, useState } from 'react';
import type { KeyAction } from '../engine/input';
import type { GearboxMode } from '../types/racing';

export interface TouchInputPatch {
  throttle?: number;
  brake?: number;
  steer?: number;
  handbrake?: number;
  steerActive?: boolean;
}

interface MobileControlsOverlayProps {
  gearboxMode: GearboxMode;
  headlightsOn: boolean;
  steerSensitivity: number;
  onTouchInput: (patch: TouchInputPatch) => void;
  onResetTouch: () => void;
  onAction: (action: KeyAction) => void;
}

export function MobileControlsOverlay({
  gearboxMode,
  headlightsOn,
  steerSensitivity,
  onTouchInput,
  onResetTouch,
  onAction,
}: MobileControlsOverlayProps) {
  const [steerVal, setSteerVal] = useState(0);
  const [wheelActive, setWheelActive] = useState(false);
  const [throttleActive, setThrottleActive] = useState(false);
  const [brakeActive, setBrakeActive] = useState(false);
  const [handbrakeActive, setHandbrakeActive] = useState(false);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const wheelPointerRef = useRef<number | null>(null);
  const brakePointerRef = useRef<number | null>(null);
  const throttlePointerRef = useRef<number | null>(null);
  const handbrakePointerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      onResetTouch();
    };
  }, [onResetTouch]);

  const computeWheelSteer = (clientX: number) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const dx = clientX - cx;
    const maxTravel = Math.max(36, rect.width * 0.42);
    if (Math.abs(dx) < 6) return 0;
    const adjusted = dx > 0 ? dx - 6 : dx + 6;
    const span = maxTravel - 6;
    return Math.max(-1, Math.min(1, -adjusted / span));
  };

  const handleWheelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    wheelPointerRef.current = e.pointerId;
    const nextSteer = computeWheelSteer(e.clientX);
    setWheelActive(true);
    setSteerVal(nextSteer);
    onTouchInput({ steer: nextSteer, steerActive: true });
  };

  const handleWheelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wheelPointerRef.current !== e.pointerId) return;
    e.preventDefault();
    const nextSteer = computeWheelSteer(e.clientX);
    setSteerVal(nextSteer);
    onTouchInput({ steer: nextSteer, steerActive: true });
  };

  const handleWheelUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wheelPointerRef.current !== e.pointerId) return;
    e.preventDefault();
    wheelPointerRef.current = null;
    setWheelActive(false);
    setSteerVal(0);
    onTouchInput({ steer: 0, steerActive: false });
  };

  const handleThrottleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    throttlePointerRef.current = e.pointerId;
    setThrottleActive(true);
    onTouchInput({ throttle: 1 });
  };

  const handleThrottleUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (throttlePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    throttlePointerRef.current = null;
    setThrottleActive(false);
    onTouchInput({ throttle: 0 });
  };

  const handleBrakeDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    brakePointerRef.current = e.pointerId;
    setBrakeActive(true);
    onTouchInput({ brake: 1 });
  };

  const handleBrakeUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (brakePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    brakePointerRef.current = null;
    setBrakeActive(false);
    onTouchInput({ brake: 0 });
  };

  const handleHandbrakeDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    handbrakePointerRef.current = e.pointerId;
    setHandbrakeActive(true);
    onTouchInput({ handbrake: 1 });
  };

  const handleHandbrakeUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (handbrakePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    handbrakePointerRef.current = null;
    setHandbrakeActive(false);
    onTouchInput({ handbrake: 0 });
  };

  const visualSteer = Math.max(-1, Math.min(1, steerVal * steerSensitivity));
  const steerDeg = Math.round(-visualSteer * 115);
  const steerPct = Math.round(visualSteer * 100);

  return (
    <div
      className="fixed inset-0 z-15 pointer-events-none select-none touch-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top-Right Touch Quick Controls (especially helpful on compact phone screens) */}
      <div className="absolute top-3 right-3 sm:hidden flex flex-wrap justify-end gap-1.5 max-w-[190px] pointer-events-auto">
        <button
          type="button"
          onClick={() => onAction('mapToggle')}
          className="px-2.5 py-1.5 rounded bg-[#0c0f15]/90 border border-white/18 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap"
        >
          Mapa
        </button>
        <button
          type="button"
          onClick={() => onAction('camera')}
          className="px-2.5 py-1.5 rounded bg-[#0c0f15]/90 border border-white/15 text-[11px] text-gray-200 cursor-pointer whitespace-nowrap"
        >
          Kamera
        </button>
        <button
          type="button"
          onClick={() => onAction('headlights')}
          className={`px-2.5 py-1.5 rounded border text-[11px] cursor-pointer whitespace-nowrap ${
            headlightsOn
              ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
              : 'bg-[#0c0f15]/90 border-white/15 text-gray-300'
          }`}
        >
          Światła
        </button>
        <button
          type="button"
          onClick={() => onAction('radioNext')}
          className="px-2.5 py-1.5 rounded bg-[#0c0f15]/90 border border-white/15 text-[11px] text-gray-200 cursor-pointer whitespace-nowrap"
        >
          Radio
        </button>
        <button
          type="button"
          onClick={() => onAction('reset')}
          className="px-2.5 py-1.5 rounded bg-[#0c0f15]/90 border border-white/15 text-[11px] text-gray-200 cursor-pointer whitespace-nowrap"
        >
          Reset
        </button>
      </div>

      {/* Bottom-Left: Touch Steering Wheel */}
      <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-6 flex flex-col items-center gap-1.5 pointer-events-auto touch-none select-none">
        <div
          ref={wheelRef}
          onPointerDown={handleWheelDown}
          onPointerMove={handleWheelMove}
          onPointerUp={handleWheelUp}
          onPointerCancel={handleWheelUp}
          aria-label="Ekranowa kierownica"
          className={`relative w-[156px] h-[156px] sm:w-[178px] sm:h-[178px] rounded-full flex items-center justify-center touch-none cursor-grab active:cursor-grabbing border transition-colors ${
            wheelActive
              ? 'bg-[#0e131d]/75 border-[#f5c400]/70 shadow-[0_0_24px_rgba(245,196,0,0.2)]'
              : 'bg-[#0c0f15]/58 border-white/18 shadow-xl'
          }`}
        >
          {/* Left/Right directional cues on housing */}
          <span
            className={`absolute left-2.5 text-[11px] font-bold pointer-events-none ${
              steerPct > 10 ? 'text-[#f5c400]' : 'text-white/30'
            }`}
          >
            ◀
          </span>
          <span
            className={`absolute right-2.5 text-[11px] font-bold pointer-events-none ${
              steerPct < -10 ? 'text-[#f5c400]' : 'text-white/30'
            }`}
          >
            ▶
          </span>

          {/* Rotating Racing Steering Wheel SVG */}
          <svg
            viewBox="0 0 160 160"
            className={`w-[132px] h-[132px] sm:w-[152px] sm:h-[152px] pointer-events-none ${
              wheelActive ? '' : 'transition-transform duration-100'
            }`}
            style={{ transform: `rotate(${steerDeg}deg)` }}
          >
            {/* Outer rim shadow & grip */}
            <circle
              cx="80"
              cy="80"
              r="64"
              fill="none"
              stroke="#141821"
              strokeWidth="18"
            />
            <circle
              cx="80"
              cy="80"
              r="64"
              fill="none"
              stroke="#2a3140"
              strokeWidth="14"
            />
            <circle
              cx="80"
              cy="80"
              r="64"
              fill="none"
              stroke="#090b10"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.55"
            />
            {/* Top 12 o'clock red center alignment stripe */}
            <path
              d="M 74 10 L 86 10 L 85 22 L 75 22 Z"
              fill="#e11d48"
            />
            {/* Spokes */}
            <path
              d="M 22 72 L 58 76 L 58 88 L 22 86 Z"
              fill="#323a4a"
              stroke="#11151e"
              strokeWidth="1.5"
            />
            <path
              d="M 138 72 L 102 76 L 102 88 L 138 86 Z"
              fill="#323a4a"
              stroke="#11151e"
              strokeWidth="1.5"
            />
            <path
              d="M 71 96 L 89 96 L 87 136 L 73 136 Z"
              fill="#323a4a"
              stroke="#11151e"
              strokeWidth="1.5"
            />
            {/* Hub */}
            <circle
              cx="80"
              cy="80"
              r="23"
              fill="#141923"
              stroke="#4b5568"
              strokeWidth="2.5"
            />
            <circle
              cx="80"
              cy="80"
              r="14"
              fill="#0b0e14"
              stroke="#f5c400"
              strokeWidth="1.6"
            />
            <text
              x="80"
              y="84"
              textAnchor="middle"
              fill="#f5c400"
              fontSize="11"
              fontWeight="800"
              letterSpacing="0.5"
            >
              X+
            </text>
          </svg>
        </div>

        {/* Steer Angle Indicator */}
        <div className="w-[144px] sm:w-[162px] px-2.5 py-1 rounded bg-[#0c0f15]/82 border border-white/12 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-white/10 rounded relative overflow-hidden">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/35" />
            <div
              className="absolute top-0 bottom-0 bg-[#f5c400]"
              style={{
                left: steerPct >= 0 ? `${50 - steerPct * 0.5}%` : '50%',
                width: `${Math.abs(steerPct) * 0.5}%`,
              }}
            />
          </div>
          <span className="text-[10px] font-telemetry text-gray-300 w-9 text-right tabular-nums">
            {steerPct > 0 ? `L ${steerPct}%` : steerPct < 0 ? `P ${Math.abs(steerPct)}%` : '0%'}
          </span>
        </div>
      </div>

      {/* Bottom-Right: Brake/Reverse, Handbrake & Throttle Pedals */}
      <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6 flex flex-col items-end gap-2 pointer-events-auto touch-none select-none">
        {/* Optional Manual Gear Paddles + Handbrake Row */}
        <div className="flex items-center gap-2">
          {gearboxMode === 'manual' && (
            <>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('shiftDown');
                }}
                className="h-11 px-3.5 rounded-lg bg-[#0c0f15]/86 active:bg-white/20 border border-white/20 text-xs font-display font-bold text-white cursor-pointer"
              >
                - BIEG
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('shiftUp');
                }}
                className="h-11 px-3.5 rounded-lg bg-[#0c0f15]/86 active:bg-white/20 border border-white/20 text-xs font-display font-bold text-[#f5c400] cursor-pointer"
              >
                + BIEG
              </button>
            </>
          )}

          <button
            type="button"
            onPointerDown={handleHandbrakeDown}
            onPointerUp={handleHandbrakeUp}
            onPointerCancel={handleHandbrakeUp}
            aria-label="Hamulec ręczny"
            className={`h-11 px-3.5 rounded-lg border font-display font-bold text-[11px] tracking-wider uppercase touch-none transition-transform ${
              handbrakeActive
                ? 'bg-amber-500/85 border-amber-300 text-[#111317] scale-95 shadow-[0_0_16px_rgba(245,158,11,0.5)]'
                : 'bg-[#0c0f15]/82 border-amber-500/45 text-amber-300'
            }`}
          >
            Ręczny
          </button>
        </div>

        {/* Brake & Throttle Pedals */}
        <div className="flex items-end gap-3 sm:gap-4">
          {/* Brake / Reverse Pedal */}
          <button
            type="button"
            onPointerDown={handleBrakeDown}
            onPointerUp={handleBrakeUp}
            onPointerCancel={handleBrakeUp}
            aria-label="Pedał hamulca i wstecznego"
            className={`relative w-[76px] h-[112px] sm:w-[88px] sm:h-[126px] rounded-xl border-2 flex flex-col items-center justify-between p-2.5 touch-none transition-transform ${
              brakeActive
                ? 'bg-rose-950/90 border-rose-400 scale-95 translate-y-1 shadow-[0_0_22px_rgba(244,63,94,0.45)]'
                : 'bg-[#10151e]/82 border-white/22 shadow-xl'
            }`}
          >
            <div
              className={`w-full h-1.5 rounded-full ${
                brakeActive ? 'bg-rose-400' : 'bg-rose-500/45'
              }`}
            />
            {/* Metal Pedal Grip Ribs */}
            <div className="w-full space-y-1.5 px-1.5 opacity-65 pointer-events-none">
              <div className="h-1.5 rounded bg-white/30" />
              <div className="h-1.5 rounded bg-white/30" />
              <div className="h-1.5 rounded bg-white/30" />
            </div>
            <div className="text-center pointer-events-none">
              <div className="font-display text-xs font-bold tracking-wider text-white uppercase">
                Hamulec
              </div>
              <div className="text-[9px] text-rose-300/90 font-semibold uppercase">
                Wstecz
              </div>
            </div>
          </button>

          {/* Gas / Throttle Pedal */}
          <button
            type="button"
            onPointerDown={handleThrottleDown}
            onPointerUp={handleThrottleUp}
            onPointerCancel={handleThrottleUp}
            aria-label="Pedał gazu"
            className={`relative w-[74px] h-[146px] sm:w-[86px] sm:h-[164px] rounded-xl border-2 flex flex-col items-center justify-between p-2.5 touch-none transition-transform ${
              throttleActive
                ? 'bg-emerald-950/90 border-emerald-400 scale-95 translate-y-1 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                : 'bg-[#10151e]/82 border-white/22 shadow-xl'
            }`}
          >
            <div
              className={`w-full h-1.5 rounded-full ${
                throttleActive ? 'bg-emerald-400' : 'bg-emerald-500/45'
              }`}
            />
            {/* Organ Pedal Grip Slots */}
            <div className="w-full space-y-2 px-2 opacity-65 pointer-events-none">
              <div className="h-1.5 rounded bg-white/30" />
              <div className="h-1.5 rounded bg-white/30" />
              <div className="h-1.5 rounded bg-white/30" />
              <div className="h-1.5 rounded bg-white/30" />
            </div>
            <div className="text-center pointer-events-none">
              <div className="font-display text-sm font-bold tracking-wider text-emerald-300 uppercase">
                Gaz
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
