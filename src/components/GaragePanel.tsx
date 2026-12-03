import { useEffect, useState } from 'react';
import {
  CAR_BRAND_ORDER,
  CAR_META_BY_ID,
  CARS,
  getTunedCarMetrics,
  PAINT_SWATCHES,
  RIM_SWATCHES,
  type CarCategoryId,
  type CarId,
  type CarTuning,
  type EngineStage,
  type EngineSwap,
  type ExhaustType,
  type ForcedInductionType,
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
type CarCategoryFilter = 'all' | CarCategoryId;

const GARAGE_CARS: { id: CarId; brand: string; category: CarCategoryId }[] = (
  Object.keys(CAR_META_BY_ID) as CarId[]
).map((id) => ({
  id,
  brand: CAR_META_BY_ID[id].brand,
  category: CAR_META_BY_ID[id].category,
}));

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
  const [category, setCategory] = useState<CarCategoryFilter>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');

  useEffect(() => {
    setBrandFilter((prev) =>
      prev !== 'all' && CAR_META_BY_ID[carId].brand !== prev
        ? CAR_META_BY_ID[carId].brand
        : prev
    );
  }, [carId]);

  const currentCar = CARS[carId];
  const tuning = tuningByCar[carId];
  const metrics = getTunedCarMetrics(currentCar, tuning);
  const visibleCars = GARAGE_CARS.filter((entry) => {
    const catOk = category === 'all' || entry.category === category;
    const brandOk = brandFilter === 'all' || entry.brand === brandFilter;
    return catOk && brandOk;
  });

  return (
    <section className="bg-[#0e1219]/94 border border-white/12 rounded-lg p-5 md:p-6 shadow-2xl space-y-4 max-h-[75vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Garaż i Tuning ({GARAGE_CARS.length})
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

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
        {(
          [
            ['all', `Wszystkie (${GARAGE_CARS.length})`],
            ['hyper', 'Hyper / Tor'],
            ['jdm', 'JDM / Drift'],
            ['street', 'Muscle / Sport'],
            ['offroad', 'Rajd / 4x4'],
          ] as [CarCategoryFilter, string][]
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => {
              setCategory(val);
              if (val !== 'all' && brandFilter !== 'all') {
                const hasMatch = GARAGE_CARS.some(
                  (e) => e.category === val && e.brand === brandFilter
                );
                if (!hasMatch) setBrandFilter('all');
              }
            }}
            className={`flex-1 min-w-[82px] py-1.5 px-2 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
              category === val
                ? 'bg-[#e11d48] text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Brand Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setBrandFilter('all')}
          className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            brandFilter === 'all'
              ? 'bg-[#e11d48] border-[#e11d48] text-white font-semibold'
              : 'bg-white/[0.04] border-white/10 text-gray-300 hover:bg-white/[0.08] hover:text-white'
          }`}
        >
          Wszystkie marki
        </button>
        {CAR_BRAND_ORDER.filter((brand) =>
          GARAGE_CARS.some(
            (entry) =>
              entry.brand === brand && (category === 'all' || entry.category === category)
          )
        ).map((brand) => {
          const active = brandFilter === brand;
          const brandMatches = GARAGE_CARS.filter(
            (entry) =>
              entry.brand === brand && (category === 'all' || entry.category === category)
          );
          return (
            <button
              key={brand}
              type="button"
              onClick={() => {
                setBrandFilter(brand);
                if (
                  brandMatches.length > 0 &&
                  !brandMatches.some((entry) => entry.id === carId)
                ) {
                  onSelectCar(brandMatches[0].id);
                }
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#e11d48] border-[#e11d48] text-white font-semibold'
                  : 'bg-white/[0.04] border-white/10 text-gray-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {brand} ({brandMatches.length})
            </button>
          );
        })}
      </div>

      {/* Car Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
        {visibleCars.map(({ id: cid }) => {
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
            {metrics.naturallyAspirated ? 'Wolnossący' : `${maxBoost.toFixed(1)} BAR`}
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-gray-300">Zawieszenie (Stance)</span>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
              {(
                [
                  ['stock', 'Seria'],
                  ['sport', 'Sport -30mm'],
                  ['low', 'Gleba Drift'],
                  ['offroad', 'Terenowe +90mm'],
                ] as [StanceLevel, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeTuning({ stance: val })}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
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
              {metrics.naturallyAspirated
                ? 'Wałki rozrządu, Dolot i Wydech'
                : 'Mapa ECU i Doładowanie'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                metrics.naturallyAspirated
                  ? ([
                      [1, 'Stage 1', 'Fabryczna moc'],
                      [2, 'Stage 2', '+15% mocy · Sport dolot'],
                      [3, 'Stage 3 Race', '+32% mocy · ITB & Wydech'],
                    ] as [EngineStage, string, string][])
                  : ([
                      [1, 'Stage 1', 'Fabryczna moc'],
                      [2, 'Stage 2', '+15% mocy · +0.2 BAR'],
                      [3, 'Stage 3 Big Boost', '+32% mocy · do 2.4 BAR'],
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

          {/* Engine Swap */}
          <div className="space-y-1.5">
            <div className="text-gray-300">Wymiana silnika (Engine Swap)</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['stock', 'Seria', 'Oryginalna jednostka'],
                  ['2jz_swap', '3.0L 2JZ-GTE R6', 'min. 540 KM · 8300 RPM'],
                  ['v8_swap', '6.2L V8 Muscle', 'min. 650 KM · 740 Nm'],
                  ['v10_swap', '5.2L V10 Race', 'min. 720 KM · 9200 RPM'],
                ] as [EngineSwap, string, string][]
              ).map(([swap, title, desc]) => (
                <button
                  key={swap}
                  type="button"
                  onClick={() => onChangeTuning({ engineSwap: swap })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.engineSwap === swap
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

          {/* Exhaust Upgrade */}
          <div className="space-y-1.5">
            <div className="text-gray-300">Układ wydechowy</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['stock', 'Seria', 'Fabryczny tłumik'],
                  ['sport', 'Sportowy Cat-Back', '+4% mocy · Marchewy'],
                  ['titanium', 'Tytan Przelot', '+8% mocy · Głośny & Ognie'],
                ] as [ExhaustType, string, string][]
              ).map(([ex, title, desc]) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => onChangeTuning({ exhaustType: ex })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.exhaustType === ex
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

          {/* Forced Induction / Compressor */}
          <div className="space-y-1.5">
            <div className="text-gray-300">Sprężarka / Doładowanie</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['stock', 'Fabryczne', 'Seryjny układ dolotowy'],
                  ['turbo', 'Single Turbo', '+12% mocy · Duży boost'],
                  ['twinturbo', 'Twin-Turbo', '+16% mocy · Szybki spool'],
                  ['supercharger', 'Kompresor', '+14% mocy · Jęk od dołu'],
                ] as [ForcedInductionType, string, string][]
              ).map(([fi, title, desc]) => (
                <button
                  key={fi}
                  type="button"
                  onClick={() => onChangeTuning({ forcedInduction: fi })}
                  className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                    tuning.forcedInduction === fi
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  ['street', 'Uliczne', 'Balans asfalt / szuter'],
                  ['slick', 'Slick Torowy', 'Maks. grip na asfalcie'],
                  ['semislick', 'Semi-Slick', 'Sportowa przyczepność'],
                  ['rally', 'Rally / Teren', '+32% grip na szutrze'],
                  ['drift', 'Drift Spec', 'Kontrolowany poślizg'],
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
        <span className="text-[11px] text-gray-400 truncate">
          {currentCar.name} · {metrics.effectiveEngineLabel}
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
