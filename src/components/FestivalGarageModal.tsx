import { useState } from 'react';
import {
  CARS,
  DEFAULT_CAR_SETUP,
  getTunedCarMetrics,
  type CarId,
  type CarSetup,
  type CarTuning,
  type GameConfig,
} from '../types/racing';
import { GaragePanel } from './GaragePanel';

interface FestivalGarageModalProps {
  festivalLabel: string;
  festivalBiome: string;
  config: GameConfig;
  tuningByCar: Record<CarId, CarTuning>;
  onSelectCar: (carId: CarId) => void;
  onChangeTuning: (patch: Partial<CarTuning>) => void;
  onResetTuning: () => void;
  onChangeSetup: (setup: CarSetup) => void;
  onClose: () => void;
}

export function FestivalGarageModal({
  festivalLabel,
  festivalBiome,
  config,
  tuningByCar,
  onSelectCar,
  onChangeTuning,
  onResetTuning,
  onChangeSetup,
  onClose,
}: FestivalGarageModalProps) {
  const [tab, setTab] = useState<'garage' | 'setup'>('garage');
  const currentMetrics = getTunedCarMetrics(CARS[config.carId], config.tuning);

  const updateSetup = (patch: Partial<CarSetup>) => {
    onChangeSetup({ ...config.setup, ...patch });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#080a0f]/92 p-4 md:p-6">
      <div className="w-full max-w-3xl space-y-3">
        {/* Festival Outpost Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-xl bg-[#0e1219] border border-fuchsia-500/45 shadow-2xl">
          <div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-fuchsia-300">
              Strefa Festiwalowa · {festivalBiome}
            </div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-white tracking-tight">
              {festivalLabel}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
              <button
                type="button"
                onClick={() => setTab('garage')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'garage'
                    ? 'bg-[#e11d48] text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Auta i Tuning
              </button>
              <button
                type="button"
                onClick={() => setTab('setup')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'setup'
                    ? 'bg-[#e11d48] text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Setup Mechaniczny
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-[#e11d48] hover:bg-[#be123c] text-white font-display font-bold text-xs tracking-wider uppercase cursor-pointer whitespace-nowrap"
            >
              Wróć na trasę [F]
            </button>
          </div>
        </div>

        {tab === 'garage' ? (
          <GaragePanel
            carId={config.carId}
            tuningByCar={tuningByCar}
            maxBoost={config.setup.maxBoost}
            onSelectCar={onSelectCar}
            onChangeTuning={onChangeTuning}
            onResetTuning={onResetTuning}
            onDone={onClose}
          />
        ) : (
          <section className="bg-[#0e1219] border border-white/12 rounded-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Setup Mechaniczny
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Dostrój doładowanie, dyferencjał, zawieszenie i przełożenia bez wychodzenia z trasy
                </p>
              </div>
              <button
                type="button"
                onClick={() => onChangeSetup({ ...DEFAULT_CAR_SETUP })}
                className="px-3 py-1.5 text-xs font-medium rounded border border-white/15 bg-white/5 hover:bg-white/10 text-gray-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                Przywróć domyślne
              </button>
            </div>

            <div className="space-y-4 pt-2 border-t border-white/10">
              {currentMetrics.naturallyAspirated || currentMetrics.maxBoostLimit <= 0 ? (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-md bg-white/[0.04] border border-white/10 text-xs">
                  <span className="text-gray-300">Doładowanie silnika</span>
                  <span className="font-telemetry font-semibold text-[#f5c400]">
                    Silnik wolnossący (NA) — brak turbo
                  </span>
                </div>
              ) : (
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-300">Ciśnienie doładowania Turbo</span>
                    <span className="font-telemetry text-[#f5c400] font-semibold">
                      {config.setup.maxBoost.toFixed(1)} BAR
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={currentMetrics.maxBoostLimit}
                    step={0.1}
                    value={config.setup.maxBoost}
                    onChange={(e) => updateSetup({ maxBoost: parseFloat(e.target.value) })}
                    className="w-full xr-slider"
                  />
                </label>
              )}

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-300">Balans hamulców (Przód)</span>
                  <span className="font-telemetry text-white font-semibold">
                    {config.setup.brakeBias}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={72}
                  step={1}
                  value={config.setup.brakeBias}
                  onChange={(e) => updateSetup({ brakeBias: parseInt(e.target.value, 10) })}
                  className="w-full xr-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-300">Sztywność zawieszenia</span>
                  <span className="font-telemetry text-white font-semibold">
                    {Math.round(config.setup.suspensionStiffness * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={config.setup.suspensionStiffness}
                  onChange={(e) =>
                    updateSetup({ suspensionStiffness: parseFloat(e.target.value) })
                  }
                  className="w-full xr-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-300">Uślizg tylnej osi (Drift Bias)</span>
                  <span className="font-telemetry text-white font-semibold">
                    {config.setup.rearSlipBias.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={config.setup.rearSlipBias}
                  onChange={(e) =>
                    updateSetup({ rearSlipBias: parseFloat(e.target.value) })
                  }
                  className="w-full xr-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-300">Przełożenie główne (Krótkie / Długie)</span>
                  <span className="font-telemetry text-white font-semibold">
                    {config.setup.finalDriveScale.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.88}
                  max={1.12}
                  step={0.02}
                  value={config.setup.finalDriveScale}
                  onChange={(e) =>
                    updateSetup({ finalDriveScale: parseFloat(e.target.value) })
                  }
                  className="w-full xr-slider"
                />
              </label>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
