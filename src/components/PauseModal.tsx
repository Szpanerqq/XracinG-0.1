import type { RadioSnapshot } from '../engine/radio';

interface PauseModalProps {
  radioState: RadioSnapshot;
  mobileControls: boolean;
  onToggleMobileControls: (enabled: boolean) => void;
  onNextRadioStation: () => void;
  onNextRadioTrack: () => void;
  onToggleRadioMute: () => void;
  onChangeRadioVolume: (vol: number) => void;
  onResume: () => void;
  onReset: () => void;
  onExitToMenu: () => void;
}

export function PauseModal({
  radioState,
  mobileControls,
  onToggleMobileControls,
  onNextRadioStation,
  onNextRadioTrack,
  onToggleRadioMute,
  onChangeRadioVolume,
  onResume,
  onReset,
  onExitToMenu,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Menu pauzy"
    >
      <div className="w-88 max-w-full bg-[#0e1218] border border-white/15 rounded-lg p-6 sm:p-7 flex flex-col gap-3 shadow-2xl">
        <h2 className="font-display text-2xl font-bold tracking-wider text-center text-white mb-1">
          Pauza
        </h2>

        {/* Mobile Touch Mode Toggle */}
        <div className="flex items-center justify-between gap-2 rounded-md bg-white/[0.04] border border-white/10 px-3 py-2.5">
          <span className="text-xs font-medium text-gray-200">
            Tryb na telefonie
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-[#161b24] border border-white/10 rounded">
            <button
              type="button"
              onClick={() => onToggleMobileControls(false)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                !mobileControls
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Wył.
            </button>
            <button
              type="button"
              onClick={() => onToggleMobileControls(true)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                mobileControls
                  ? 'bg-[#e11d48] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Wł.
            </button>
          </div>
        </div>

        {/* Quick Radio Controls inside Pause */}
        <div className="rounded-md bg-white/[0.04] border border-white/10 p-3 space-y-2 mb-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300 truncate">
              {radioState.stationName}
            </span>
            <button
              type="button"
              onClick={onToggleRadioMute}
              className="text-[11px] text-gray-400 hover:text-white cursor-pointer shrink-0"
            >
              {radioState.muted ? 'Wyciszone' : 'Dźwięk ON'}
            </button>
          </div>
          <div className="text-xs font-medium text-white truncate">
            {radioState.stationId === 'off'
              ? 'Radio wyłączone'
              : `${radioState.trackArtist} — ${radioState.trackTitle}`}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNextRadioStation}
              className="flex-1 py-1.5 px-2 rounded bg-white/8 hover:bg-white/15 border border-white/12 text-[11px] text-white cursor-pointer whitespace-nowrap"
            >
              Stacja [N]
            </button>
            <button
              type="button"
              onClick={onNextRadioTrack}
              className="flex-1 py-1.5 px-2 rounded bg-white/8 hover:bg-white/15 border border-white/12 text-[11px] text-white cursor-pointer whitespace-nowrap"
            >
              Utwór [K]
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={radioState.volume}
            onChange={(e) => onChangeRadioVolume(parseFloat(e.target.value))}
            aria-label="Głośność radia"
            className="w-full xr-slider cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={onResume}
          className="w-full py-3 px-4 rounded-md bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          Wznów jazdę
        </button>
        <button
          type="button"
          onClick={onReset}
          className="w-full py-3 px-4 rounded-md bg-white/8 hover:bg-white/15 border border-white/12 text-white font-medium text-sm transition-colors cursor-pointer"
        >
          Resetuj pozycję (R)
        </button>
        <button
          type="button"
          onClick={onExitToMenu}
          className="w-full py-3 px-4 rounded-md bg-white/8 hover:bg-white/15 border border-white/12 text-gray-200 font-medium text-sm transition-colors cursor-pointer"
        >
          Wróć do menu
        </button>
      </div>
    </div>
  );
}
