interface PauseModalProps {
  onResume: () => void;
  onReset: () => void;
  onExitToMenu: () => void;
}

export function PauseModal({
  onResume,
  onReset,
  onExitToMenu,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Menu pauzy"
    >
      <div className="w-80 bg-[#0e1218] border border-white/15 rounded-lg p-7 flex flex-col gap-3 shadow-2xl">
        <h2 className="font-display text-2xl font-bold tracking-wider text-center text-white mb-2">
          Pauza
        </h2>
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
