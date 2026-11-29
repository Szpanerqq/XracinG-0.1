import { useState } from 'react';
import {
  CARS,
  getTunedCarMetrics,
  PAINT_SWATCHES,
  RIM_SWATCHES,
  type CarId,
  type CarTuning,
  type EngineStage,
  type SpoilerSize,
  type StanceLevel,
  type TireCompound,
  type UnderglowColor,
  type WeightStage,
} from '../types/racing';

interface GaragePanelProps {
  carId: CarId;
  tuningByCar: Record<CarId, CarTuning>;
  maxBoost: number;
  onSelectCar: (carId: CarId) => void;
  onChangeTuning: (patch: Partial<CarTuning>) => void;
  onResetTuning: () => void;
  onDone: () => void;
}

type GarageSubTab = 'visual' | 'performance';

export function GaragePanel({
  carId,
  tuningByCar,
  maxBoost,
  onSelectCar,
  onChangeTuning,
  onResetTuning,
  onDone,
}: GaragePanelProps) {
  const [subTab, setSubTab] = useState<GarageSubTab>('visual');
  const currentCar = CARS[carId];
  const tuning = tuningByCar[carId];
  const metrics = getTunedCarMetrics(currentCar, tuning);

  return (
    <section className="bg-[#0e1219]/94 border border-white/12 rounded-lg p-5 md:p-6 shadow-2xl space-y-4 max-h-[75vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Garaż i Tuning
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Wybierz samochód i dopasuj części — podgląd 3D aktualizuje się na żywo
          </p>
        </div>
        <button
          type="button"
          onClick={onResetTuning}
          className="px-3 py-1.5 text-xs font-medium rounded border border-white/15 bg-white/5 hover:bg-white/10 text-gray-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Przywróć serię
        </button>
      </div>

      {/* Car Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(['quattro', 'subaru', 'silvia', 'passat', 'abarth', 'alfa', 'senna'] as CarId[]).map((cid) => {
          const c = CARS[cid];
          const m = getTunedCarMetrics(c, tuningByCar[cid]);
          const active = carId === cid;
          return (
            <button
              key={cid}
              type="button"
              onClick={() => onSelectCar(cid)}
              className={`text-left px-3 py-2.5 rounded-md border transition-colors cursor-pointer ${
                active
                  ? 'bg-white/10 border-[#f5c400] text-white'
                  : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06]'
              }`}
            >
              <div className="text-xs font-bold truncate">{c.name}</div>
              <div className="text-[11px] text-gray-400 truncate mt-0.5 font-telemetry tabular-nums">
                {m.powerHp} KM · {m.massKg} kg
              </div>
              <div className="text-[10px] text-gray-400 truncate">
                {c.drivetrainLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Tuned Spec Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
          <div className="text-[11px] text-gray-400">Moc</div>
          <div className="text-xs font-semibold text-[#f5c400] font-telemetry tabular-nums">
            {metrics.powerHp} KM
          </div>
        </div>
        <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
          <div className="text-[11px] text-gray-400">Masa</div>
          <div className="text-xs font-semibold text-white font-telemetry tabular-nums">
            {metrics.massKg} kg
          </div>
        </div>
        <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
          <div className="text-[11px] text-gray-400">Odcinka</div>
          <div className="text-xs font-semibold text-white font-telemetry tabular-nums">
            {metrics.maxRpm} RPM
          </div>
        </div>
        <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
          <div className="text-[11px] text-gray-400">Doładowanie</div>
          <div className="text-xs font-semibold text-white font-telemetry tabular-nums">
            {currentCar.naturallyAspirated ? 'Wolnossący' : `${maxBoost.toFixed(1)} BAR`}
          </div>
        </div>
      </div>

      {/* Tuning Category Switch */}
      <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
        <button
          type="button"
          onClick={() => setSubTab('visual')}
          className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'visual'
              ? 'bg-[#e11d48] text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Wygląd i Aero
        </button>
        <button
          type="button"
          onClick={() => setSubTab('performance')}
          className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'performance'
              ? 'bg-[#e11d48] text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Mechanika i Opony
        </button>
      </div>

      {subTab === 'visual' ? (
        <div className="space-y-3.5 text-xs">
          {/* Paint Color */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-gray-300">
              <span>Lakier nadwozia</span>
              <span className="text-gray-400">
                {PAINT_SWATCHES.find((p) => p.hex === tuning.paintHex)?.label ?? 'Własny'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PAINT_SWATCHES.map((sw) => {
                const selected = tuning.paintHex === sw.hex;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.label}
                    aria-label={`Lakier ${sw.label}`}
                    onClick={() => onChangeTuning({ paintHex: sw.hex })}
                    className={`h-8 px-2.5 rounded border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#f5c400] bg-white/12 text-white'
                        : 'border-white/12 bg-white/[0.03] text-gray-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-white/25 shrink-0"
                      style={{
                        background:
                          sw.hex === 'factory'
                            ? 'linear-gradient(135deg, #e2e8f0 0%, #3b82f6 50%, #eab308 100%)'
                            : sw.hex,
                      }}
                    />
                    <span className="text-[11px] whitespace-nowrap">{sw.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rim Color */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-gray-300">
              <span>Kolor felg</span>
              <span className="text-gray-400">
                {RIM_SWATCHES.find((r) => r.hex === tuning.rimHex)?.label ?? 'Własne'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {RIM_SWATCHES.map((sw) => {
                const selected = tuning.rimHex === sw.hex;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.label}
                    aria-label={`Felgi ${sw.label}`}
                    onClick={() => onChangeTuning({ rimHex: sw.hex })}
                    className={`h-8 px-2.5 rounded border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#f5c400] bg-white/12 text-white'
                        : 'border-white/12 bg-white/[0.03] text-gray-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                      style={{
                        background:
                          sw.hex === 'factory'
                            ? 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)'
                            : sw.hex,
                      }}
                    />
                    <span className="text-[11px] whitespace-nowrap">{sw.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spoiler Size */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">Tylny spojler</span>
            <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
              {(
                [
                  ['stock', 'Brak / Seria'],
                  ['gt', 'Sport GT'],
                  ['huge', 'Ogromny GT'],
                ] as [SpoilerSize, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeTuning({ spoilerSize: val })}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    tuning.spoilerSize === val
                      ? 'bg-[#e11d48] text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Stance / Ride Height */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">Zawieszenie (Stance)</span>
            <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
              {(
                [
                  ['stock', 'Seria'],
                  ['sport', 'Sport -30mm'],
                  ['low', 'Gleba Drift'],
                ] as [StanceLevel, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeTuning({ stance: val })}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    tuning.stance === val
                      ? 'bg-[#e11d48] text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Underglow */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">Podświetlenie podwozia</span>
            <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
              {(
                [
                  ['none', 'Brak'],
                  ['red', 'Czerwone'],
                  ['blue', 'Niebieskie'],
                  ['gold', 'Złote'],
                  ['white', 'Białe'],
                ] as [UnderglowColor, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeTuning({ underglow: val })}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    tuning.underglow === val
                      ? 'bg-[#e11d48] text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 text-xs">
          {/* Engine / Turbo Stage */}
          <div className="space-y-1.5">
            <div className="text-gray-300">
              {currentCar.naturallyAspirated
                ? 'Wałki rozrządu, Dolot i Wydech'
                : 'Mapa ECU i Turbosprężarka'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                currentCar.naturallyAspirated
                  ? ([
                      [1, 'Stage 1', 'Fabryczna moc'],
                      [2, 'Stage 2', '+15% mocy · Sport dolot'],
                      [3, 'Stage 3 Race', '+32% mocy · ITB & Wydech'],
                    ] as [EngineStage, string, string][])
                  : ([
                      [1, 'Stage 1', 'Fabryczna moc'],
                      [2, 'Stage 2', '+15% mocy · +0.2 BAR'],
                      [3, 'Stage 3 Big Turbo', '+32% mocy · do 2.4 BAR'],
                    ] as [EngineStage, string, string][])
              ).map(([stage, title, desc]) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => onChangeTuning({ engineStage: stage })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.engineStage === stage
                      ? 'bg-white/10 border-[#e11d48] text-white'
                      : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="font-semibold">{title}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Weight Reduction */}
          <div className="space-y-1.5">
            <div className="text-gray-300">Redukcja masy (Klatka i karbon)</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  [0, 'Seria', 'Pełne wnętrze'],
                  [1, 'Pakiet Sport', '-80 kg · Karbon'],
                  [2, 'Spec Torowy', '-150 kg · Wybebeszone'],
                ] as [WeightStage, string, string][]
              ).map(([stage, title, desc]) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => onChangeTuning({ weightStage: stage })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.weightStage === stage
                      ? 'bg-white/10 border-[#e11d48] text-white'
                      : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="font-semibold">{title}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Tire Compound */}
          <div className="space-y-1.5">
            <div className="text-gray-300">Opony i mieszanka</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['street', 'Uliczne', 'Balans na drogę'],
                  ['semislick', 'Semi-Slick', 'Maks. przyczepność'],
                  ['drift', 'Drift Spec', 'Łatwy poślizg tyłu'],
                ] as [TireCompound, string, string][]
              ).map(([compound, title, desc]) => (
                <button
                  key={compound}
                  type="button"
                  onClick={() => onChangeTuning({ tireCompound: compound })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.tireCompound === compound
                      ? 'bg-white/10 border-[#e11d48] text-white'
                      : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="font-semibold">{title}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Done / Back to Session */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
        <span className="text-[11px] text-gray-400">
          {currentCar.name} · {currentCar.engineLabel}
        </span>
        <button
          type="button"
          onClick={onDone}
          className="px-4 py-2 rounded-md bg-white/10 hover:bg-white/16 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Gotowe — wróć do sesji
        </button>
      </div>
    </section>
  );
}
