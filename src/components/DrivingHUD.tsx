import { useEffect, useState } from 'react';
import type { RadioSnapshot } from '../engine/radio';
import { CAMERA_MODES, type SessionMode, type TelemetryData, type MinimapTrackData } from '../types/racing';
import { MinimapCanvas } from './MinimapCanvas';

interface DrivingHUDProps {
  telemetry: TelemetryData;
  minimapData: MinimapTrackData | null;
  sessionMode: SessionMode;
  hudHidden: boolean;
  mobileControls: boolean;
  radioState: RadioSnapshot;
  radioToastSeq: number;
  onNextRadioStation: () => void;
  onNextRadioTrack: () => void;
  onToggleRadioMute: () => void;
  onToggleHud: () => void;
  onCycleCamera: () => void;
  onOpenMap: () => void;
  onOpenFestival: () => void;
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
  mobileControls,
  radioState,
  radioToastSeq,
  onNextRadioStation,
  onNextRadioTrack,
  onToggleRadioMute,
  onToggleHud,
  onCycleCamera,
  onOpenMap,
  onOpenFestival,
  onPause,
  onReset,
  onExitToMenu,
}: DrivingHUDProps) {
  const [showRadioToast, setShowRadioToast] = useState(false);

  useEffect(() => {
    if (radioToastSeq <= 0) return;
    setShowRadioToast(true);
    const id = window.setTimeout(() => setShowRadioToast(false), 3200);
    return () => clearTimeout(id);
  }, [radioToastSeq]);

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
      {/* Compact Top Speedometer & Gear Cluster when Mobile Touch Controls replace bottom cluster */}
      {mobileControls && (
        <div className="absolute top-16 sm:top-4 left-1/2 -translate-x-1/2 w-[210px] sm:w-[244px] px-3.5 py-2 rounded-xl bg-[#0c0f15]/90 border border-white/14 shadow-xl">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <div
              className={`w-10 h-10 rounded-md border-2 flex items-center justify-center font-display text-xl font-bold shrink-0 ${
                redline
                  ? 'bg-[#e11d48]/20 border-[#e11d48] text-white'
                  : 'bg-white/[0.06] border-[#e11d48] text-[#f5c400]'
              }`}
            >
              {telemetry.gear === 0 ? 'R' : telemetry.gear}
            </div>
            <div className="text-right min-w-0">
              <div className="font-telemetry text-3xl font-bold leading-none text-white tabular-nums">
                {telemetry.speedKmh}
              </div>
              <div className="text-[10px] tracking-widest text-gray-400">
                KM/H · {telemetry.surface}
              </div>
            </div>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${rpmPct}%`,
                background:
                  'linear-gradient(90deg, #22c55e 0%, #eab308 68%, #ef4444 90%)',
              }}
            />
          </div>
        </div>
      )}

      {/* Top-Center Timing Bar */}
      <div
        className={`absolute top-4 left-1/2 -translate-x-1/2 items-center gap-5 px-5 py-2.5 rounded-lg bg-[#0c0f15]/90 border border-white/12 shadow-lg ${
          mobileControls ? 'hidden' : 'flex'
        }`}
      >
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
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-col gap-1.5 text-xs pointer-events-auto">
        <div
          className={`px-3 py-2 rounded-md bg-[#0c0f15]/88 border border-white/12 text-gray-300 space-y-1 ${
            mobileControls ? 'hidden md:block' : ''
          }`}
        >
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
                  : telemetry.surface === 'Horizon Festival' ||
                      telemetry.surface === 'Festiwal Horizon'
                    ? 'text-fuchsia-300'
                    : telemetry.surface === 'Wielkie Jezioro Horizon' ||
                        telemetry.surface === 'Brzeg Jeziora'
                      ? 'text-sky-300'
                      : telemetry.surface === 'Lublin · Stare Miasto'
                        ? 'text-rose-300'
                        : telemetry.surface === 'Los Angeles · Bulwar'
                          ? 'text-orange-300'
                          : telemetry.surface === 'Londyn · Asfalt'
                            ? 'text-indigo-300'
                            : telemetry.surface === 'Edynburg (Bruk)'
                              ? 'text-amber-300'
                              : telemetry.surface === 'Sandy Shores'
                                ? 'text-orange-300'
                                : telemetry.surface === 'Dzbenin · Wioska'
                                  ? 'text-emerald-300'
                                  : telemetry.surface === 'Arequipa · Białe Miasto'
                                    ? 'text-rose-300'
                                    : telemetry.surface === 'Miasto w Górach · Asfalt'
                                      ? 'text-sky-200'
                                      : telemetry.surface === 'Góry · Alpejskie Szczyty'
                                        ? 'text-slate-200'
                                        : telemetry.surface === 'Wulkan · Kaldera'
                                          ? 'text-red-400'
                                          : telemetry.surface === 'Kanion · Czerwone Skały'
                                            ? 'text-orange-400'
                                            : telemetry.surface === 'Dżungla · Tropiki'
                                              ? 'text-emerald-400'
                                          : telemetry.surface === 'Parking'
                                            ? 'text-blue-300'
                                            : telemetry.surface === 'Strefa Drag · Klej'
                                              ? 'text-amber-300'
                                              : telemetry.surface === 'Strefa Testów'
                                                ? 'text-cyan-300'
                                                : telemetry.surface === 'Rampa Stunt'
                                                  ? 'text-pink-400'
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
          {telemetry.isFreeRoam && telemetry.totalEggsCount > 0 && (
            <div>
              Easter Eggi:{' '}
              <span className="font-telemetry font-semibold text-[#f5c400]">
                {telemetry.discoveredEggsCount}/{telemetry.totalEggsCount}
              </span>
            </div>
          )}
          {(telemetry.bestJumpMeters > 0 || telemetry.speedTrapKmh > 0) && (
            <div className="pt-1 border-t border-white/10 space-y-0.5">
              {telemetry.bestJumpMeters > 0 && (
                <div>
                  Rekord skoku:{' '}
                  <span className="font-telemetry font-semibold text-pink-300">
                    {telemetry.bestJumpMeters} m
                  </span>
                  {telemetry.lastJumpMeters > 0 &&
                    telemetry.lastJumpMeters !== telemetry.bestJumpMeters && (
                      <span className="text-gray-400"> ({telemetry.lastJumpMeters} m)</span>
                    )}
                </div>
              )}
              {telemetry.speedTrapKmh > 0 && (
                <div>
                  Fotoradar V-Max:{' '}
                  <span className="font-telemetry font-semibold text-cyan-300">
                    {telemetry.speedTrapKmh} km/h
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenMap}
            className={`px-2.5 py-1.5 sm:py-1 rounded bg-[#0c0f15]/88 border border-white/15 text-[11px] text-white font-medium hover:bg-white/12 cursor-pointer whitespace-nowrap ${
              mobileControls ? 'hidden sm:inline-block' : ''
            }`}
          >
            Mapa [M]
          </button>
          <button
            type="button"
            onClick={onToggleHud}
            className="px-2.5 py-1.5 sm:py-1 rounded bg-[#0c0f15]/88 border border-white/12 text-[11px] text-gray-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            {mobileControls ? 'HUD' : 'Ukryj HUD (H)'}
          </button>
          <button
            type="button"
            onClick={onPause}
            className="px-2.5 py-1.5 sm:py-1 rounded bg-[#0c0f15]/88 border border-white/12 text-[11px] text-gray-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            {mobileControls ? 'Pauza' : 'Pauza (ESC)'}
          </button>
        </div>
      </div>

      {/* Festival Outpost Entry Prompt */}
      {telemetry.nearbyFestival && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-auto px-4">
          <button
            type="button"
            onClick={onOpenFestival}
            className="px-5 py-2.5 rounded-lg bg-[#0e1219]/95 hover:bg-[#161c28] border border-fuchsia-500/60 shadow-xl flex items-center gap-3 cursor-pointer transition-colors"
          >
            <span className="text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
                {telemetry.nearbyFestival.label}
              </div>
              <div className="text-xs font-semibold text-white">
                Naciśnij [F], aby zmienić auto lub tuningować
              </div>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#e11d48] text-white font-display font-bold text-xs tracking-wider uppercase whitespace-nowrap">
              Festiwal [F]
            </span>
          </button>
        </div>
      )}

      {/* Car Wash Confirmation Toast */}
      {telemetry.washFlash && (
        <div className="fixed top-36 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-md bg-cyan-600/90 border border-cyan-300/60 text-xs font-display font-bold tracking-wider text-white uppercase shadow-lg">
          MYJNIA · Auto wyczyszczone
        </div>
      )}

      {/* Easter Egg Discovery Toast */}
      {telemetry.newlyDiscoveredEgg && (
        <div className="fixed top-36 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-lg bg-[#0e1219]/96 border border-[#f5c400]/70 shadow-xl text-center pointer-events-none">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400]">
            Odkryto Easter Egg ({telemetry.discoveredEggsCount}/{telemetry.totalEggsCount})
          </div>
          <div className="text-sm font-display font-bold text-white mt-0.5">
            {telemetry.newlyDiscoveredEgg}
          </div>
        </div>
      )}

      {/* Live Strefa Drag Timing Panel */}
      {telemetry.dragStatus !== 'idle' && (
        <div
          className={`fixed z-10 rounded-lg bg-[#0c0f15]/92 border border-amber-500/45 px-3.5 py-2.5 shadow-xl space-y-1.5 pointer-events-none ${
            mobileControls
              ? 'top-36 left-3 w-[215px]'
              : 'bottom-32 left-5 w-[265px]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
            <span className="font-display text-xs font-bold tracking-wider uppercase text-amber-300">
              Strefa Drag · Pomiar
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                telemetry.dragStatus === 'staging'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : telemetry.dragStatus === 'running'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
              }`}
            >
              {telemetry.dragStatus === 'staging'
                ? 'GOTOWY'
                : telemetry.dragStatus === 'running'
                  ? 'START!'
                  : 'META'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-telemetry tabular-nums">
            <div className="text-gray-400">Czas biegu:</div>
            <div className="text-right font-semibold text-white">
              {(telemetry.dragRunMs / 1000).toFixed(3)} s
            </div>
            <div className="text-gray-400">0–100 km/h:</div>
            <div className="text-right font-semibold text-cyan-300">
              {telemetry.dragZeroToHundredMs !== null
                ? `${(telemetry.dragZeroToHundredMs / 1000).toFixed(2)} s`
                : '--.-- s'}
            </div>
            <div className="text-gray-400">1/4 mili (402 m):</div>
            <div className="text-right font-semibold text-[#f5c400]">
              {telemetry.dragQuarterMs !== null
                ? `${(telemetry.dragQuarterMs / 1000).toFixed(3)} s`
                : '--.--- s'}
            </div>
            <div className="text-gray-400">1/2 mili (804 m):</div>
            <div className="text-right font-semibold text-gray-200">
              {telemetry.dragHalfMs !== null
                ? `${(telemetry.dragHalfMs / 1000).toFixed(3)} s`
                : '--.--- s'}
            </div>
            <div className="text-gray-400">1 mila (1609 m):</div>
            <div className="text-right font-semibold text-gray-200">
              {telemetry.dragMileMs !== null
                ? `${(telemetry.dragMileMs / 1000).toFixed(3)} s`
                : '--.--- s'}
            </div>
            <div className="text-gray-400">V-Max na pasie:</div>
            <div className="text-right font-bold text-rose-300">
              {telemetry.dragVmaxKmh} km/h
            </div>
          </div>
        </div>
      )}

      {/* Horizon Radio Station Change Toast */}
      {showRadioToast && !telemetry.nearbyFestival && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-lg bg-[#0c0f15]/95 border border-white/18 shadow-xl flex items-center gap-3 pointer-events-none">
          <div
            className="w-1.5 h-7 rounded-full shrink-0"
            style={{ backgroundColor: radioState.accentColor }}
          />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {radioState.stationName}
            </div>
            <div className="text-xs font-semibold text-white">
              {radioState.stationId === 'off'
                ? 'Radio wyłączone'
                : `${radioState.trackArtist} — ${radioState.trackTitle}`}
            </div>
          </div>
        </div>
      )}

      {/* Top-Right Dynamic Minimap + Quick Map & Radio Card */}
      <div className="absolute top-4 right-4 hidden sm:flex flex-col items-end gap-1.5 pointer-events-auto">
        <MinimapCanvas
          trackData={minimapData}
          playerPos={telemetry.playerPos}
          playerHeading={telemetry.playerHeading}
          aiPos={telemetry.aiPos}
          onOpenWorldMap={onOpenMap}
        />
        <button
          type="button"
          onClick={onOpenMap}
          className="px-3 py-1 rounded bg-[#0c0f15]/90 border border-white/15 hover:border-white/35 text-[11px] font-medium text-gray-200 hover:text-white cursor-pointer whitespace-nowrap shadow"
        >
          Mapa świata [M]
        </button>

        {/* Compact In-Game Radio Widget */}
        <div className="w-[244px] rounded-lg bg-[#0c0f15]/92 border border-white/14 px-3 py-2 shadow-lg space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-1.5 h-3.5 rounded-full shrink-0"
                style={{ backgroundColor: radioState.accentColor }}
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300 truncate">
                {radioState.stationShortName}
                {radioState.buffering ? ' · Ładowanie' : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleRadioMute}
              className="text-[10px] text-gray-400 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              {radioState.muted ? 'Wyciszono' : 'Audio ON'}
            </button>
          </div>
          <div className="text-[11px] font-semibold text-white truncate">
            {radioState.stationId === 'off'
              ? 'Radio wyłączone'
              : `${radioState.trackArtist} — ${radioState.trackTitle}`}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onNextRadioStation}
              className="flex-1 py-1 px-2 rounded bg-white/8 hover:bg-white/16 border border-white/12 text-[10px] font-medium text-gray-200 hover:text-white cursor-pointer whitespace-nowrap"
            >
              Stacja [N]
            </button>
            <button
              type="button"
              onClick={onNextRadioTrack}
              className="flex-1 py-1 px-2 rounded bg-white/8 hover:bg-white/16 border border-white/12 text-[10px] font-medium text-gray-200 hover:text-white cursor-pointer whitespace-nowrap"
            >
              Utwór [K]
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-Left Pedal Telemetry & G-Meter (hidden in mobile touch mode) */}
      {!mobileControls && (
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
      )}

      {/* Bottom-Right Digital Gauge Cluster (hidden in mobile touch mode) */}
      {!mobileControls && (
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
            <div className="font-telemetry text-5xl font-bold leading-none text-white tabular-nums">
              {telemetry.speedKmh}
            </div>
            <div className="flex items-center justify-end gap-2 mt-1">
              {telemetry.speedKmh >= 1235 && (
                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold tracking-wider text-sky-300 font-telemetry">
                  MACH {(telemetry.speedKmh / 1235).toFixed(2)}
                </span>
              )}
              <span className="text-[11px] tracking-widest text-gray-400">KM/H</span>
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
      )}

      {/* Stage Finish Overlay (Point-to-Point) */}
      {telemetry.stageFinished && (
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
