import { CAMERA_MODES, type SessionMode, type TelemetryData, type MinimapTrackData } from '../types/racing';
import { CarDamagePanel } from './CarDamagePanel';
import { MinimapCanvas } from './MinimapCanvas';

interface DrivingHUDProps {
  telemetry: TelemetryData;
  minimapData: MinimapTrackData | null;
  sessionMode: SessionMode;
  hudHidden: boolean;
  onToggleHud: () => void;
  onCycleCamera: () => void;
  onPause: () => void;
  onReset: () => void;
  onExitToMenu: () => void;
}

function formatTime(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '--:--.---';
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const millis = Math.floor(ms % 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

function formatDelta(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '--.---';
  const sign = ms >= 0 ? '+' : '-';
  const abs = Math.abs(ms) / 1000;
  return `${sign}${abs.toFixed(3)}`;
}

export function DrivingHUD({
  telemetry,
  minimapData,
  sessionMode,
  hudHidden,
  onToggleHud,
  onCycleCamera,
  onPause,
  onReset,
  onExitToMenu,
}: DrivingHUDProps) {
  if (hudHidden) {
    return (
      <div className="fixed top-4 left-4 z-10 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleHud}
          className="px-3 py-1.5 rounded bg-[#0c0f15]/85 border border-white/15 text-xs text-gray-200 hover:text-white cursor-pointer"
        >
          Pokaż HUD (H)
        </button>
      </div>
    );
  }

  const rpmPct = Math.min(100, Math.max(0, (telemetry.rpm / telemetry.maxRpm) * 100));
  const gx = Math.max(-1, Math.min(1, telemetry.gLat / 1.8)) * 26;
  const gy = Math.max(-1, Math.min(1, telemetry.gLong / 1.8)) * 26;
  const redline = telemetry.rpm >= telemetry.maxRpm - 550;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Center Timing Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-5 px-5 py-2.5 rounded-lg bg-[#0c0f15]/90 border border-white/12 shadow-lg">
        {sessionMode === 'ai' && (
          <div className="text-center min-w-[54px] pr-3 border-r border-white/10">
            <div className="text-[10px] text-gray-400">Poz.</div>
            <div className="font-telemetry text-base font-bold text-[#f5c400]">
              {telemetry.positionInRace}/2
            </div>
          </div>
        )}
        {telemetry.isFreeRoam ? (
          <>
            <div className="text-center min-w-[120px]">
              <div className="text-[10px] text-gray-400">Tryb</div>
              <div className="font-telemetry text-base font-bold text-fuchsia-300">
                Horizon · Jazda dowolna
              </div>
            </div>
            <div className="text-center min-w-[88px]">
              <div className="text-[10px] text-gray-400">Dystans</div>
              <div className="font-telemetry text-base font-bold text-[#f5c400]">
                {telemetry.distanceKm.toFixed(2)} km
              </div>
            </div>
            <div className="text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Czas jazdy</div>
              <div className="font-telemetry text-base font-bold text-white">
                {formatTime(telemetry.currentLapMs)}
              </div>
            </div>
          </>
        ) : telemetry.isPointToPoint ? (
          <>
            <div className="text-center min-w-[74px]">
              <div className="text-[10px] text-gray-400">Postęp OES</div>
              <div className="font-telemetry text-base font-bold text-[#f5c400]">
                {telemetry.stageProgressPct}%
              </div>
            </div>
            <div className="text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Czas odcinka</div>
              <div className="font-telemetry text-base font-bold text-white">
                {formatTime(telemetry.currentLapMs)}
              </div>
            </div>
            <div className="text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Rekord OES</div>
              <div className="font-telemetry text-base font-bold text-[#c084fc]">
                {formatTime(telemetry.bestLapMs)}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-center min-w-[64px]">
              <div className="text-[10px] text-gray-400">Okrążenie</div>
              <div className="font-telemetry text-base font-bold text-white">
                {telemetry.lap}
              </div>
            </div>
            <div className="text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Aktualny czas</div>
              <div className="font-telemetry text-base font-bold text-white">
                {formatTime(telemetry.currentLapMs)}
              </div>
            </div>
            <div className="hidden sm:block text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Ostatnie</div>
              <div className="font-telemetry text-base font-bold text-gray-200">
                {formatTime(telemetry.lastLapMs)}
              </div>
            </div>
            <div className="text-center min-w-[96px]">
              <div className="text-[10px] text-gray-400">Najlepsze</div>
              <div className="font-telemetry text-base font-bold text-[#c084fc]">
                {formatTime(telemetry.bestLapMs)}
              </div>
            </div>
            {telemetry.deltaMs !== null && (
              <div className="hidden md:block text-center min-w-[74px] pl-3 border-l border-white/10">
                <div className="text-[10px] text-gray-400">Delta</div>
                <div
                  className={`font-telemetry text-base font-bold ${
                    telemetry.deltaMs <= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatDelta(telemetry.deltaMs)}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Top-Left Compact Telemetry Metadata & Actions */}
      <div className="absolute top-4 left-4 flex flex-col gap-1.5 text-xs pointer-events-auto">
        <div className="px-3 py-2 rounded-md bg-[#0c0f15]/88 border border-white/12 text-gray-300 space-y-1">
          <div>
            Kamera [C]:{' '}
            <button
              type="button"
              onClick={onCycleCamera}
              className="text-white font-semibold hover:underline cursor-pointer"
            >
              {CAMERA_MODES[telemetry.cameraMode] ?? CAMERA_MODES[0]}
            </button>
          </div>
          <div>
            Skrzynia [G]:{' '}
            <span className="text-white font-semibold">
              {telemetry.gearboxMode === 'auto' ? 'Automatyczna' : 'Manualna'}
            </span>
          </div>
          <div>
            Światła [L]:{' '}
            <span className="text-white font-semibold">
              {telemetry.headlightsOn ? 'Włączone' : 'Wyłączone'}
            </span>
          </div>
          <div>
            Nawierzchnia:{' '}
            <span
              className={`font-semibold ${
                telemetry.airborne
                  ? 'text-sky-400'
                  : telemetry.surface === 'Horizon Festival'
                    ? 'text-fuchsia-300'
                    : telemetry.surface === 'Asfalt' ||
                        telemetry.surface === 'Autostrada' ||
                        telemetry.surface === 'Asfalt (Horizon)'
                      ? 'text-white'
                      : telemetry.surface === 'Tarki'
                        ? 'text-[#f5c400]'
                        : 'text-amber-400'
              }`}
            >
              {telemetry.surface}
            </span>
          </div>
          <div>
            Kąt driftu:{' '}
            <span
              className={`font-telemetry font-semibold ${
                telemetry.driftAngleDeg >= 12 ? 'text-[#f5c400]' : 'text-white'
              }`}
            >
              {telemetry.driftAngleDeg}°
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>
              Zabrudzenie:{' '}
              <span
                className={`font-telemetry font-semibold ${
                  telemetry.dirtLevel >= 0.5 ? 'text-amber-400' : 'text-white'
                }`}
              >
                {Math.round(telemetry.dirtLevel * 100)}%
              </span>
            </span>
            {telemetry.airborne && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold text-sky-300 tracking-wider">
                LOT!
              </span>
            )}
          </div>
          <div className="pt-1 border-t border-white/10 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <span>Kondycja auta:</span>
              <span
                className={`font-telemetry font-bold ${
                  telemetry.wrecked
                    ? 'text-rose-400'
                    : telemetry.health >= 65
                      ? 'text-emerald-400'
                      : telemetry.health >= 30
                        ? 'text-amber-400'
                        : 'text-rose-400'
                }`}
              >
                {telemetry.wrecked ? 'ZNISZCZONE' : `${telemetry.health}%`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full transition-[width] duration-150 ${
                  telemetry.health >= 65
                    ? 'bg-emerald-500'
                    : telemetry.health >= 30
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, telemetry.health))}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleHud}
            className="px-2.5 py-1 rounded bg-[#0c0f15]/88 border border-white/12 text-[11px] text-gray-300 hover:text-white cursor-pointer"
          >
            Ukryj HUD (H)
          </button>
          <button
            type="button"
            onClick={onPause}
            className="px-2.5 py-1 rounded bg-[#0c0f15]/88 border border-white/12 text-[11px] text-gray-300 hover:text-white cursor-pointer"
          >
            Pauza (ESC)
          </button>
        </div>
      </div>

      {/* Top-Right Minimap + Car Damage Diagnostic Diagram */}
      <div className="absolute top-4 right-4 hidden sm:flex flex-col items-end gap-2">
        <MinimapCanvas
          trackData={minimapData}
          playerPos={telemetry.playerPos}
          playerHeading={telemetry.playerHeading}
          aiPos={telemetry.aiPos}
        />
        <CarDamagePanel
          damage={telemetry.damage}
          wrecked={telemetry.wrecked}
          compact
        />
      </div>

      {/* Bottom-Left Pedal Telemetry & G-Meter */}
      <div className="absolute bottom-5 left-5 flex items-end gap-3.5 px-4 py-3.5 rounded-lg bg-[#0c0f15]/90 border border-white/12 shadow-lg">
        <div className="flex gap-1.5 h-[70px] items-end">
          <div
            className="w-3 h-full bg-white/10 rounded-sm relative overflow-hidden"
            title="Ręczny"
          >
            <div
              className="absolute bottom-0 left-0 right-0 bg-amber-500"
              style={{ height: `${telemetry.handbrake * 100}%` }}
            />
          </div>
          <div
            className="w-3 h-full bg-white/10 rounded-sm relative overflow-hidden"
            title="Hamulec"
          >
            <div
              className="absolute bottom-0 left-0 right-0 bg-red-500"
              style={{ height: `${telemetry.brake * 100}%` }}
            />
          </div>
          <div
            className="w-3 h-full bg-white/10 rounded-sm relative overflow-hidden"
            title="Gaz"
          >
            <div
              className="absolute bottom-0 left-0 right-0 bg-emerald-500"
              style={{ height: `${telemetry.throttle * 100}%` }}
            />
          </div>
        </div>

        {/* Circular G-Force Meter */}
        <div
          className="w-[70px] h-[70px] rounded-full border border-white/20 relative bg-white/[0.03]"
          aria-label="Wskaźnik przeciążeń G"
        >
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
          <div
            className="w-2.5 h-2.5 rounded-full bg-[#f5c400] absolute top-1/2 left-1/2 shadow-[0_0_8px_#f5c400]"
            style={{
              transform: `translate(calc(-50% + ${gx}px), calc(-50% + ${gy}px))`,
            }}
          />
        </div>
      </div>

      {/* Bottom-Right Digital Gauge Cluster */}
      <div className="absolute bottom-5 right-5 w-[310px] px-5 py-4 rounded-xl bg-[#0c0f15]/92 border border-white/12 shadow-xl">
        <div className="flex items-baseline justify-between mb-2.5">
          <div
            className={`w-14 h-14 rounded-lg border-2 flex items-center justify-center font-display text-3xl font-bold ${
              redline
                ? 'bg-[#e11d48]/20 border-[#e11d48] text-white'
                : 'bg-white/[0.06] border-[#e11d48] text-[#f5c400]'
            }`}
          >
            {telemetry.gear === 0 ? 'R' : telemetry.gear}
          </div>
          <div className="text-right">
            <div className="font-telemetry text-5xl font-bold leading-none text-white">
              {telemetry.speedKmh}
            </div>
            <div className="text-[11px] tracking-widest text-gray-400 mt-1">
              KM/H
            </div>
          </div>
        </div>

        {/* RPM Bar */}
        <div className="h-2.5 bg-white/10 rounded-full overflow-hidden mb-2">
          <div
            className="h-full transition-[width] duration-75"
            style={{
              width: `${rpmPct}%`,
              background:
                'linear-gradient(90deg, #22c55e 0%, #eab308 68%, #ef4444 90%)',
            }}
          />
        </div>

        <div className="flex justify-between text-xs font-telemetry text-gray-300">
          <span>{telemetry.rpm} RPM</span>
          {telemetry.maxBoost <= 0 ? (
            <span className="text-gray-400">NA · WOLNOSSĄCY</span>
          ) : (
            <span className={telemetry.turboBar > 1.4 ? 'text-[#f5c400]' : ''}>
              BOOST: {telemetry.turboBar.toFixed(1)} BAR
            </span>
          )}
        </div>
      </div>

      {/* Total Wreck Overlay */}
      {telemetry.wrecked && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/55 pointer-events-auto">
          <div className="w-full max-w-md mx-4 rounded-xl bg-[#0e1219]/96 border border-rose-500/50 p-6 shadow-2xl text-center space-y-4">
            <div className="inline-block px-3 py-1 rounded bg-rose-500/20 border border-rose-500/40 text-xs font-bold tracking-widest text-rose-300 uppercase">
              Awaria krytyczna
            </div>
            <h2 className="font-display text-2xl font-bold text-white tracking-wide">
              AUTO CAŁKOWICIE ZNISZCZONE
            </h2>
            <p className="text-sm text-gray-300">
              Uderzenie było zbyt silne — silnik zgasł, zawieszenie pękło, a auto nie może dalej jechać.
            </p>
            <div className="text-left">
              <CarDamagePanel damage={telemetry.damage} wrecked={telemetry.wrecked} />
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 py-2.5 px-4 rounded-md bg-[#e11d48] hover:bg-[#be123c] text-white font-display font-bold text-sm tracking-wider uppercase cursor-pointer"
              >
                Napraw i zresetuj (R)
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="flex-1 py-2.5 px-4 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-gray-200 font-medium text-sm cursor-pointer"
              >
                Wróć do menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Finish Overlay (Point-to-Point) */}
      {telemetry.stageFinished && !telemetry.wrecked && (
        <div className="fixed inset-x-0 top-24 z-20 flex justify-center pointer-events-auto px-4">
          <div className="w-full max-w-md rounded-xl bg-[#0e1219]/95 border border-emerald-500/50 p-5 shadow-2xl text-center space-y-3">
            <div className="inline-block px-3 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold tracking-widest text-emerald-300 uppercase">
              Meta OES
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              UKOŃCZONO ODCINEK LEŚNY!
            </h2>
            <div className="flex items-center justify-center gap-6 py-1 font-telemetry">
              <div>
                <div className="text-[11px] text-gray-400">Czas przejazdu</div>
                <div className="text-xl font-bold text-white">
                  {formatTime(telemetry.lastLapMs ?? telemetry.currentLapMs)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-gray-400">Rekord OES</div>
                <div className="text-xl font-bold text-[#c084fc]">
                  {formatTime(telemetry.bestLapMs)}
                </div>
              </div>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 py-2 px-4 rounded-md bg-[#e11d48] hover:bg-[#be123c] text-white font-display font-bold text-xs tracking-wider uppercase cursor-pointer"
              >
                Jedź ponownie (R)
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="flex-1 py-2 px-4 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-gray-200 font-medium text-xs cursor-pointer"
              >
                Wróć do menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
