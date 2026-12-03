import { useEffect, useRef, useState } from 'react';
import {
  applyDefaultGamepadLayout,
  cloneDefaultBindings,
  formatKeyCode,
  getConnectedGamepads,
  sampleDriverInput,
  type AxisAction,
  type AxisBinding,
  type ConnectedGamepadInfo,
  type ControlBindings,
  type DriverInput,
  type GamepadButtonAction,
  type KeyAction,
} from '../engine/input';

interface ControlsConfiguratorProps {
  bindings: ControlBindings;
  onChangeBindings: (next: ControlBindings) => void;
}

type CaptureTarget =
  | { kind: 'axis'; action: AxisAction }
  | { kind: 'button'; action: GamepadButtonAction }
  | { kind: 'key'; action: KeyAction }
  | null;

const AXIS_LABELS: { action: AxisAction; label: string; hint: string }[] = [
  { action: 'steer', label: 'Kierownica (Oś skrętu)', hint: 'Obróć kierownicę w lewo/prawo' },
  { action: 'throttle', label: 'Pedał Gazu', hint: 'Wciśnij pedał gazu do końca' },
  { action: 'brake', label: 'Pedał Hamulca', hint: 'Wciśnij pedał hamulca do końca' },
  { action: 'handbrake', label: 'Hamulec ręczny (Oś)', hint: 'Pociągnij dźwignię ręcznego' },
];

const BUTTON_LABELS: { action: GamepadButtonAction; label: string }[] = [
  { action: 'shiftUp', label: 'Bieg w górę (Łopatka +)' },
  { action: 'shiftDown', label: 'Bieg w dół (Łopatka -)' },
  { action: 'handbrake', label: 'Hamulec ręczny (Przycisk)' },
  { action: 'camera', label: 'Zmiana kamery' },
  { action: 'headlights', label: 'Reflektory rajdowe' },
  { action: 'reset', label: 'Reset auta na tor' },
  { action: 'pause', label: 'Pauza' },
];

const KEY_LABELS: { action: KeyAction; label: string }[] = [
  { action: 'throttle', label: 'Gaz' },
  { action: 'brake', label: 'Hamulec / Wsteczny' },
  { action: 'steerLeft', label: 'Skręt w lewo' },
  { action: 'steerRight', label: 'Skręt w prawo' },
  { action: 'handbrake', label: 'Hamulec ręczny' },
  { action: 'shiftUp', label: 'Bieg w górę' },
  { action: 'shiftDown', label: 'Bieg w dół' },
  { action: 'camera', label: 'Zmiana kamery' },
  { action: 'gearboxToggle', label: 'Przełącz Auto / Manual' },
  { action: 'headlights', label: 'Reflektory' },
  { action: 'reset', label: 'Reset auta' },
  { action: 'hudToggle', label: 'Ukryj / Pokaż HUD' },
  { action: 'mapToggle', label: 'Mapa świata (M)' },
  { action: 'festival', label: 'Garaż Festiwalu (F)' },
  { action: 'radioNext', label: 'Następna stacja radiowa (N)' },
  { action: 'radioTrack', label: 'Następny utwór w radiu (K)' },
];

function formatAxisBinding(binding: AxisBinding | null): string {
  if (!binding) return 'Nie przypisano';
  return `Pad #${binding.gamepadIndex + 1} · Oś ${binding.axisIndex}${binding.inverted ? ' (Odwr.)' : ''}`;
}

export function ControlsConfigurator({
  bindings,
  onChangeBindings,
}: ControlsConfiguratorProps) {
  const [subTab, setSubTab] = useState<'wheel' | 'keyboard'>('wheel');
  const [gamepads, setGamepads] = useState<ConnectedGamepadInfo[]>(() =>
    getConnectedGamepads()
  );
  const [capture, setCapture] = useState<CaptureTarget>(null);
  const [liveInput, setLiveInput] = useState<DriverInput>({
    throttle: 0,
    brake: 0,
    steer: 0,
    handbrake: 0,
    isAnalogSteer: false,
  });

  const pressedKeysRef = useRef<Record<string, boolean>>({});
  const axisBaselineRef = useRef<Record<number, number[]>>({});
  const bindingsRef = useRef(bindings);
  bindingsRef.current = bindings;

  // Poll gamepads, live input meter, and active axis/button capture
  useEffect(() => {
    const refreshPads = () => {
      setGamepads(getConnectedGamepads());
    };
    const onKeyDown = (e: KeyboardEvent) => {
      pressedKeysRef.current[e.code] = true;
      if (capture?.kind === 'key') {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'Escape') {
          setCapture(null);
          return;
        }
        const cur = bindingsRef.current;
        const next: ControlBindings = {
          ...cur,
          keys: {
            ...cur.keys,
            [capture.action]: [e.code],
          },
        };
        onChangeBindings(next);
        setCapture(null);
      } else if (capture && e.code === 'Escape') {
        e.preventDefault();
        setCapture(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current[e.code] = false;
    };

    window.addEventListener('gamepadconnected', refreshPads);
    window.addEventListener('gamepaddisconnected', refreshPads);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    const poll = () => {
      const pads =
        typeof navigator !== 'undefined' && navigator.getGamepads
          ? Array.from(navigator.getGamepads())
          : [];

      // Periodically keep gamepad list fresh
      const connectedCount = pads.filter((p) => p && p.connected).length;
      setGamepads((prev) =>
        prev.length === connectedCount ? prev : getConnectedGamepads()
      );

      // Update live preview bars
      setLiveInput(sampleDriverInput(bindingsRef.current, pressedKeysRef.current));

      // Active capture logic for steering wheel axes & buttons
      if (capture?.kind === 'axis') {
        for (let pIdx = 0; pIdx < pads.length; pIdx++) {
          const pad = pads[pIdx];
          if (!pad || !pad.connected) continue;
          const base = axisBaselineRef.current[pIdx];
          if (!base) {
            axisBaselineRef.current[pIdx] = Array.from(pad.axes);
            continue;
          }
          for (let aIdx = 0; aIdx < pad.axes.length; aIdx++) {
            const curVal = pad.axes[aIdx];
            const restVal = base[aIdx] ?? 0;
            const delta = curVal - restVal;
            if (Math.abs(delta) > 0.35) {
              const cur = bindingsRef.current;
              const isSteer = capture.action === 'steer';
              const newBinding: AxisBinding = isSteer
                ? {
                    gamepadIndex: pad.index,
                    axisIndex: aIdx,
                    restValue: Math.abs(restVal) < 0.2 ? 0 : restVal,
                    activeValue: delta > 0 ? 1 : -1,
                    inverted: false,
                  }
                : {
                    gamepadIndex: pad.index,
                    axisIndex: aIdx,
                    restValue: restVal,
                    activeValue: curVal,
                  };
              onChangeBindings({
                ...cur,
                axes: {
                  ...cur.axes,
                  [capture.action]: newBinding,
                },
              });
              setCapture(null);
              break;
            }
          }
        }
      } else if (capture?.kind === 'button') {
        for (let pIdx = 0; pIdx < pads.length; pIdx++) {
          const pad = pads[pIdx];
          if (!pad || !pad.connected) continue;
          for (let bIdx = 0; bIdx < pad.buttons.length; bIdx++) {
            const btn = pad.buttons[bIdx];
            if (btn && (btn.pressed || btn.value > 0.65)) {
              const cur = bindingsRef.current;
              onChangeBindings({
                ...cur,
                buttons: {
                  ...cur.buttons,
                  [capture.action]: {
                    gamepadIndex: pad.index,
                    buttonIndex: bIdx,
                  },
                },
              });
              setCapture(null);
              break;
            }
          }
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', refreshPads);
      window.removeEventListener('gamepaddisconnected', refreshPads);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [capture, onChangeBindings]);

  const startAxisCapture = (action: AxisAction) => {
    const pads =
      typeof navigator !== 'undefined' && navigator.getGamepads
        ? Array.from(navigator.getGamepads())
        : [];
    const baselines: Record<number, number[]> = {};
    pads.forEach((p, idx) => {
      if (p && p.connected) baselines[idx] = Array.from(p.axes);
    });
    axisBaselineRef.current = baselines;
    setCapture({ kind: 'axis', action });
  };

  const steerPct = Math.round(liveInput.steer * 100);

  return (
    <section className="bg-[#0e1219]/92 border border-white/12 rounded-lg p-5 md:p-6 shadow-2xl space-y-4 max-h-[68vh] overflow-y-auto">
      {/* Header + Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold text-white">
            Konfiguracja Sterowania
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Obsługa kierownic (Logitech, Thrustmaster, Fanatec), padów i klawiatury
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
            <button
              type="button"
              onClick={() => setSubTab('wheel')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                subTab === 'wheel'
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Kierownica i Pedały
            </button>
            <button
              type="button"
              onClick={() => setSubTab('keyboard')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                subTab === 'keyboard'
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Klawiatura
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCapture(null);
              onChangeBindings(cloneDefaultBindings());
            }}
            className="px-2.5 py-1.5 text-xs rounded border border-white/15 bg-white/5 hover:bg-white/10 text-gray-300 cursor-pointer"
          >
            Resetuj
          </button>
        </div>
      </div>

      {/* Mobile Touch Controls Mode Toggle */}
      <div className="px-3.5 py-3 rounded-md bg-white/[0.04] border border-white/12 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">
              Tryb grania na telefonie (Sterowanie dotykowe)
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">
              Wyświetla ekranową kierownicę po lewej oraz pedały gazu, hamulca i ręczny po prawej
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md shrink-0">
            <button
              type="button"
              onClick={() => onChangeBindings({ ...bindings, mobileControls: false })}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                !bindings.mobileControls
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Wyłączony
            </button>
            <button
              type="button"
              onClick={() => onChangeBindings({ ...bindings, mobileControls: true })}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                bindings.mobileControls
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Włączony
            </button>
          </div>
        </div>

        {bindings.mobileControls && (
          <label className="block space-y-1 pt-2 border-t border-white/10">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-300">Czułość kierownicy dotykowej</span>
              <span className="font-telemetry text-[#f5c400]">
                {bindings.mobileSteerSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.5}
              step={0.1}
              value={bindings.mobileSteerSensitivity}
              onChange={(e) =>
                onChangeBindings({
                  ...bindings,
                  mobileSteerSensitivity: parseFloat(e.target.value),
                })
              }
              className="w-full xr-slider"
            />
          </label>
        )}
      </div>

      {/* Connected Hardware Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-white/[0.04] border border-white/10 text-xs">
        <div className="min-w-0 flex-1">
          {gamepads.length > 0 ? (
            <div className="text-emerald-400 font-medium truncate">
              Wykryto urządzenie: {gamepads[0].id} ({gamepads[0].axesCount} osi ·{' '}
              {gamepads[0].buttonsCount} przycisków)
            </div>
          ) : (
            <div className="text-gray-300">
              Brak aktywnej kierownicy — obróć kierownicę lub naciśnij dowolny przycisk na urządzeniu, aby przeglądarka je wykryła.
            </div>
          )}
        </div>
        {gamepads.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onChangeBindings(applyDefaultGamepadLayout(bindings, gamepads[0]))
            }
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-medium shrink-0 cursor-pointer"
          >
            Auto-przypisz oś skrętu
          </button>
        )}
      </div>

      {/* Live Telemetry Test Bars */}
      <div className="grid grid-cols-4 gap-2.5 px-3 py-2.5 rounded-md bg-[#090c11] border border-white/10 text-[11px]">
        <div>
          <div className="flex justify-between text-gray-400 mb-1">
            <span>Skręt</span>
            <span className="font-telemetry text-white">{steerPct}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded relative overflow-hidden">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30" />
            <div
              className="absolute top-0 bottom-0 bg-[#f5c400]"
              style={{
                left: steerPct >= 0 ? `${50 - steerPct * 0.5}%` : '50%',
                width: `${Math.abs(steerPct) * 0.5}%`,
              }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-gray-400 mb-1">
            <span>Gaz</span>
            <span className="font-telemetry text-emerald-400">
              {Math.round(liveInput.throttle * 100)}%
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${liveInput.throttle * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-gray-400 mb-1">
            <span>Hamulec</span>
            <span className="font-telemetry text-rose-400">
              {Math.round(liveInput.brake * 100)}%
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded overflow-hidden">
            <div
              className="h-full bg-red-500"
              style={{ width: `${liveInput.brake * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-gray-400 mb-1">
            <span>Ręczny</span>
            <span className="font-telemetry text-amber-400">
              {Math.round(liveInput.handbrake * 100)}%
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded overflow-hidden">
            <div
              className="h-full bg-amber-500"
              style={{ width: `${liveInput.handbrake * 100}%` }}
            />
          </div>
        </div>
      </div>

      {subTab === 'wheel' ? (
        <div className="space-y-4">
          {/* Axis Bindings */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-gray-300">
              Osie analogowe (Kierownica i Pedały)
            </div>
            {AXIS_LABELS.map(({ action, label, hint }) => {
              const binding = bindings.axes[action];
              const isCapturing =
                capture?.kind === 'axis' && capture.action === action;
              return (
                <div
                  key={action}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-white/[0.03] border border-white/8 text-xs"
                >
                  <div className="min-w-0">
                    <div className="text-white font-medium">{label}</div>
                    <div className="text-[11px] text-gray-400 font-telemetry">
                      {isCapturing ? hint : formatAxisBinding(binding)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {action === 'steer' && binding && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeBindings({
                            ...bindings,
                            axes: {
                              ...bindings.axes,
                              steer: { ...binding, inverted: !binding.inverted },
                            },
                          })
                        }
                        className="px-2 py-1 rounded border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] text-gray-200 cursor-pointer"
                      >
                        Odwróć
                      </button>
                    )}
                    {binding && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeBindings({
                            ...bindings,
                            axes: { ...bindings.axes, [action]: null },
                          })
                        }
                        className="px-2 py-1 rounded border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] text-gray-400 hover:text-white cursor-pointer"
                      >
                        Wyczyść
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        isCapturing ? setCapture(null) : startAxisCapture(action)
                      }
                      className={`px-3 py-1 rounded font-medium text-[11px] transition-colors cursor-pointer ${
                        isCapturing
                          ? 'bg-[#f5c400] text-[#111317]'
                          : 'bg-[#e11d48] hover:bg-[#be123c] text-white'
                      }`}
                    >
                      {isCapturing ? 'Czekam na ruch...' : 'Przypisz oś'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Wheel Curve Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
            <label className="block space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-300">Martwa strefa</span>
                <span className="font-telemetry text-white">
                  {Math.round(bindings.wheelDeadzone * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.15}
                step={0.01}
                value={bindings.wheelDeadzone}
                onChange={(e) =>
                  onChangeBindings({
                    ...bindings,
                    wheelDeadzone: parseFloat(e.target.value),
                  })
                }
                className="w-full xr-slider"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-300">Gamma skrętu</span>
                <span className="font-telemetry text-white">
                  {bindings.wheelGamma.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={2.0}
                step={0.1}
                value={bindings.wheelGamma}
                onChange={(e) =>
                  onChangeBindings({
                    ...bindings,
                    wheelGamma: parseFloat(e.target.value),
                  })
                }
                className="w-full xr-slider"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-300">Czułość osi</span>
                <span className="font-telemetry text-white">
                  {bindings.wheelSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.5}
                step={0.1}
                value={bindings.wheelSensitivity}
                onChange={(e) =>
                  onChangeBindings({
                    ...bindings,
                    wheelSensitivity: parseFloat(e.target.value),
                  })
                }
                className="w-full xr-slider"
              />
            </label>
          </div>

          {/* Gamepad / Wheel Button Bindings */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-xs font-semibold text-gray-300">
              Łopatki i przyciski na kierownicy
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BUTTON_LABELS.map(({ action, label }) => {
                const binding = bindings.buttons[action];
                const isCapturing =
                  capture?.kind === 'button' && capture.action === action;
                return (
                  <div
                    key={action}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-white/[0.03] border border-white/8 text-xs"
                  >
                    <span className="text-gray-200 truncate">{label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        isCapturing
                          ? setCapture(null)
                          : setCapture({ kind: 'button', action })
                      }
                      className={`px-2.5 py-1 rounded font-telemetry text-[11px] shrink-0 cursor-pointer ${
                        isCapturing
                          ? 'bg-[#f5c400] text-[#111317] font-semibold'
                          : 'bg-[#1b202b] border border-white/20 text-white hover:border-white/40'
                      }`}
                    >
                      {isCapturing
                        ? 'Naciśnij...'
                        : binding
                          ? `Prz. #${binding.buttonIndex}`
                          : 'Przypisz'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Keyboard Rebinding Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {KEY_LABELS.map(({ action, label }) => {
            const codes = bindings.keys[action];
            const isCapturing =
              capture?.kind === 'key' && capture.action === action;
            return (
              <div
                key={action}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-white/[0.03] border border-white/8 text-xs"
              >
                <span className="text-gray-200 truncate">{label}</span>
                <button
                  type="button"
                  onClick={() =>
                    isCapturing
                      ? setCapture(null)
                      : setCapture({ kind: 'key', action })
                  }
                  className={`px-2.5 py-1 rounded font-telemetry text-[11px] shrink-0 cursor-pointer ${
                    isCapturing
                      ? 'bg-[#f5c400] text-[#111317] font-semibold'
                      : 'bg-[#1b202b] border border-white/20 text-white hover:border-white/40'
                  }`}
                >
                  {isCapturing
                    ? 'Naciśnij klawisz...'
                    : codes.map(formatKeyCode).join(' / ')}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
