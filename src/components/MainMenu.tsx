import { useEffect, useState } from 'react';
import type { ControlBindings } from '../engine/input';
import {
  RADIO_STATIONS,
  type RadioSnapshot,
  type RadioStationId,
} from '../engine/radio';
import {
  CAR_BRAND_ORDER,
  CAR_META_BY_ID,
  CARS,
  DEFAULT_CAR_SETUP,
  getTunedCarMetrics,
  TRACKS,
  type CarId,
  type CarSetup,
  type CarTuning,
  type GameConfig,
  type GearboxMode,
  type SessionMode,
  type TimeOfDay,
  type TrackId,
} from '../types/racing';
import { ControlsConfigurator } from './ControlsConfigurator';
import { GaragePanel } from './GaragePanel';
import { QuattroLogo } from './QuattroLogo';

type MenuTab = 'session' | 'garage' | 'setup' | 'controls';

interface MainMenuProps {
  config: GameConfig;
  tuningByCar: Record<CarId, CarTuning>;
  bindings: ControlBindings;
  radioState: RadioSnapshot;
  onChangeConfig: (next: GameConfig) => void;
  onSelectCar: (carId: CarId) => void;
  onChangeTuning: (patch: Partial<CarTuning>) => void;
  onResetTuning: () => void;
  onChangeBindings: (next: ControlBindings) => void;
  onSelectRadioStation: (id: RadioStationId) => void;
  onNextRadioTrack: () => void;
  onToggleRadioMute: () => void;
  onChangeRadioVolume: (vol: number) => void;
  onStart: () => void;
}

export function MainMenu({
  config,
  tuningByCar,
  bindings,
  radioState,
  onChangeConfig,
  onSelectCar,
  onChangeTuning,
  onResetTuning,
  onChangeBindings,
  onSelectRadioStation,
  onNextRadioTrack,
  onToggleRadioMute,
  onChangeRadioVolume,
  onStart,
}: MainMenuProps) {
  const [activeTab, setActiveTab] = useState<MenuTab>('session');
  const [selectedBrand, setSelectedBrand] = useState<string>(
    () => CAR_META_BY_ID[config.carId].brand
  );

  useEffect(() => {
    setSelectedBrand(CAR_META_BY_ID[config.carId].brand);
  }, [config.carId]);

  const brandModels = (Object.keys(CAR_META_BY_ID) as CarId[]).filter(
    (cid) => CAR_META_BY_ID[cid].brand === selectedBrand
  );

  const currentTrack = TRACKS[config.trackId];
  const currentCar = CARS[config.carId];
  const currentMetrics = getTunedCarMetrics(currentCar, config.tuning);

  const updateSetup = (patch: Partial<CarSetup>) => {
    onChangeConfig({
      ...config,
      setup: { ...config.setup, ...patch },
    });
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between gap-3 px-3 py-3 sm:px-6 sm:py-5 md:px-12 md:py-8 bg-gradient-to-r from-[#090b10]/95 via-[#0b0e14]/78 to-transparent overflow-y-auto">
      {/* 3-Zone Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 md:gap-8 pb-3 md:pb-4 border-b border-white/12">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <QuattroLogo size={38} />
          <span className="font-display text-xl sm:text-2xl md:text-3xl font-bold italic tracking-wider text-white whitespace-nowrap">
            XracinG<span className="text-[#e11d48]">+</span>
          </span>
        </div>

        {/* Zone 2: Clean text nav tabs */}
        <nav className="order-3 md:order-2 w-full md:w-auto flex items-center gap-5 md:gap-8 text-xs sm:text-sm font-medium overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('session')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'session'
                ? 'border-[#e11d48] text-white'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            Sesja i Tor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('garage')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'garage'
                ? 'border-[#e11d48] text-white'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            Garaż
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'setup'
                ? 'border-[#e11d48] text-white'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            Setup Auta
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('controls')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'controls'
                ? 'border-[#e11d48] text-white'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            Sterowanie
          </button>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="order-2 md:order-3 shrink-0">
          <button
            type="button"
            onClick={onStart}
            className="px-4 py-2 sm:px-6 sm:py-2.5 rounded-md bg-[#e11d48] hover:bg-[#be123c] text-white font-display font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shadow-lg shadow-[#e11d48]/30"
          >
            Wyjedź na tor
          </button>
        </div>
      </header>

      {/* Main Content Panel (Left-anchored so 3D car showcase stays visible on right) */}
      <main
        className={`my-auto w-full ${
          activeTab === 'controls'
            ? 'max-w-[660px]'
            : activeTab === 'garage'
              ? 'max-w-[610px]'
              : 'max-w-[560px]'
        }`}
      >
        {activeTab === 'session' && (
          <section className="bg-[#0e1219]/92 border border-white/12 rounded-lg p-5 md:p-6 shadow-2xl space-y-4 max-h-[74vh] overflow-y-auto">
            {/* Selected Car + Garaż Button */}
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-gray-400">
                  Wybrany samochód · {currentCar.drivetrainLabel}
                </div>
                <h1 className="font-display text-2xl font-bold text-white tracking-tight truncate">
                  {currentCar.name}
                </h1>
                <p className="text-xs text-[#f5c400] mt-0.5 truncate">
                  {currentCar.subtitle}
                  {config.tuning.engineStage > 1 ? ` · Stage ${config.tuning.engineStage}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('garage')}
                className="px-4 py-2 rounded-md bg-white/10 hover:bg-[#e11d48] border border-white/18 hover:border-[#e11d48] text-white font-display font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Garaż ({Object.keys(CARS).length})
              </button>
            </div>

            {/* 2-Step Brand -> Model Car Selector */}
            <div className="space-y-2 bg-white/[0.025] border border-white/10 rounded-md p-2.5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-gray-400 px-0.5">
                <span>1. Marka samochodu</span>
                <span className="text-gray-300 font-semibold">{selectedBrand}</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CAR_BRAND_ORDER.map((brand) => {
                  const count = (Object.keys(CAR_META_BY_ID) as CarId[]).filter(
                    (cid) => CAR_META_BY_ID[cid].brand === brand
                  ).length;
                  const active = selectedBrand === brand;
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => {
                        setSelectedBrand(brand);
                        if (CAR_META_BY_ID[config.carId].brand !== brand) {
                          const firstCar = (Object.keys(CAR_META_BY_ID) as CarId[]).find(
                            (cid) => CAR_META_BY_ID[cid].brand === brand
                          );
                          if (firstCar) onSelectCar(firstCar);
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#e11d48] border-[#e11d48] text-white font-semibold'
                          : 'bg-white/[0.04] border-white/10 text-gray-300 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      {brand}
                      {count > 1 ? ` (${count})` : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-gray-400 px-0.5 pt-1 border-t border-white/8">
                <span>2. Model · {selectedBrand}</span>
                <span className="text-gray-500">
                  {brandModels.length} {brandModels.length === 1 ? 'model' : 'modele'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {brandModels.map((cid) => {
                  const car = CARS[cid];
                  const meta = CAR_META_BY_ID[cid];
                  const m = getTunedCarMetrics(car, tuningByCar[cid]);
                  const active = config.carId === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onSelectCar(cid)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#e11d48]/22 border-[#e11d48] text-white'
                          : 'bg-white/[0.03] border-white/10 text-gray-200 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">{meta.model}</span>
                      <span className="text-[11px] font-telemetry text-[#f5c400] whitespace-nowrap shrink-0">
                        {m.powerHp} KM · {car.drivetrain.toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technical Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
                <div className="text-[11px] text-gray-400">Silnik</div>
                <div className="text-xs font-semibold text-white font-telemetry truncate">
                  {currentMetrics.effectiveEngineLabel}
                </div>
              </div>
              <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
                <div className="text-[11px] text-gray-400">Moc</div>
                <div className="text-xs font-semibold text-white font-telemetry tabular-nums">
                  {currentMetrics.powerHp} KM
                </div>
              </div>
              <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
                <div className="text-[11px] text-gray-400">Doładowanie</div>
                <div className="text-xs font-semibold text-[#f5c400] font-telemetry tabular-nums">
                  {currentMetrics.naturallyAspirated || currentMetrics.maxBoostLimit <= 0
                    ? 'Wolnossący'
                    : `${config.setup.maxBoost.toFixed(1)} BAR`}
                </div>
              </div>
              <div className="bg-white/[0.04] border border-white/8 rounded-md px-3 py-2">
                <div className="text-[11px] text-gray-400">Masa</div>
                <div className="text-xs font-semibold text-white font-telemetry tabular-nums">
                  {currentMetrics.massKg} kg
                </div>
              </div>
            </div>

            {/* Track Selection */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>Wybór mapy / toru</span>
                <span className="font-telemetry text-gray-300">
                  {currentTrack.lengthLabel}
                </span>
              </div>
              {config.trackId === 'fh4' && (
                <div className="px-3 py-2 rounded-md bg-white/[0.03] border border-fuchsia-500/30 text-[11px] text-gray-300">
                  12 Biomów: Moskwa · Tokio · Góry · Miasto w Górach · Lublin · Los Angeles · Wielkie Jezioro · Edynburg · Londyn · Sandy Shores · Dzbenin · Arequipa · Wulkan · Kanion · 12 Festiwali [F] · Drogi Asfaltowe, Rajdowe i Przełajowe · 10 Ukrytych Easter Eggów
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  ['fh4', 'baja', 'f1', 'forest', 'shuto', 'rally', 'ebisu', 'xring', 'alpine'] as TrackId[]
                ).map((tid) => {
                  const t = TRACKS[tid];
                  const active = config.trackId === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          trackId: tid,
                          sessionMode:
                            tid === 'fh4'
                              ? 'freeroam'
                              : config.sessionMode === 'freeroam'
                                ? 'solo'
                                : config.sessionMode,
                        })
                      }
                      className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/10 border-[#e11d48] text-white'
                          : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{t.name}</div>
                      <div className="text-[10px] text-gray-400 truncate mt-0.5">
                        {t.surfaceLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session Options */}
            <div className="space-y-3 pt-2 border-t border-white/10 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-300">Pora dnia</span>
                <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
                  {(
                    [
                      ['day', 'Dzień'],
                      ['sunset', 'Zachód'],
                      ['night', 'Noc'],
                    ] as [TimeOfDay, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          timeOfDay: val,
                          headlightsOn: val === 'night' || val === 'sunset',
                        })
                      }
                      className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                        config.timeOfDay === val
                          ? 'bg-[#e11d48] text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-300">Tryb jazdy</span>
                <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
                  {(
                    [
                      ['freeroam', 'Jazda dowolna'],
                      ['solo', 'Time Attack'],
                      ['ai', 'Wyścig z AI'],
                    ] as [SessionMode, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          sessionMode: val,
                          trackId: val === 'freeroam' ? 'fh4' : config.trackId,
                        })
                      }
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        config.sessionMode === val
                          ? 'bg-[#e11d48] text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-300">Skrzynia biegów</span>
                <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
                  {(
                    [
                      ['auto', 'Automatyczna'],
                      ['manual', 'Manualna (Q/E)'],
                    ] as [GearboxMode, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, gearboxMode: val })}
                      className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                        config.gearboxMode === val
                          ? 'bg-[#e11d48] text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-300">
                  {(currentMetrics.effectiveEngineType === 'jet'
                    ? 'Dźwięk Turbiny Jet 2000+ km/h'
                    : currentMetrics.effectiveEngineType === 'tdi'
                      ? 'Dźwięk 1.9 TDI Turbo'
                      : currentMetrics.effectiveEngineType === 'sr20'
                        ? 'Dźwięk 2.0 SR20DET'
                        : currentMetrics.effectiveEngineType === 'ej20'
                          ? 'Dźwięk 2.0 Boxer EJ20'
                          : currentMetrics.effectiveEngineType === 'twin2'
                            ? 'Dźwięk 0.7 Twin R2'
                            : currentMetrics.effectiveEngineType === 'alfa4'
                              ? 'Dźwięk 1.6 Twin-Cam'
                              : currentMetrics.effectiveEngineType === 'v8tt'
                                ? 'Dźwięk V8 Twin-Turbo'
                                : currentMetrics.effectiveEngineType === 'v6f1'
                                  ? 'Dźwięk 1.6 V6 Hybrid F1'
                                  : currentMetrics.effectiveEngineType === 'v8sc'
                                    ? 'Dźwięk V8 Muscle / SC'
                                    : currentMetrics.effectiveEngineType === '2jz'
                                      ? 'Dźwięk 3.0 2JZ-GTE Turbo'
                                      : currentMetrics.effectiveEngineType === 's14'
                                        ? 'Dźwięk 2.5 S14 DTM'
                                        : currentMetrics.effectiveEngineType === 'rb26'
                                          ? 'Dźwięk 2.6 RB26DETT R6'
                                          : currentMetrics.effectiveEngineType === 'boxer6'
                                            ? 'Dźwięk 3.0 Boxer-6 Dakar'
                                            : currentMetrics.effectiveEngineType === 'v12'
                                              ? 'Dźwięk 6.5 V12 / W16'
                                              : currentMetrics.effectiveEngineType === 'rotary'
                                                ? 'Dźwięk 1.3 Wankel Rotary'
                                                : currentMetrics.effectiveEngineType === 'v10'
                                                  ? 'Dźwięk 5.2L V10 Race'
                                                  : 'Dźwięk 5-cyl. Turbo') +
                    (config.tuning.forcedInduction === 'supercharger' ? ' (Kompresor)' : '')}
                </span>
                <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
                  <button
                    type="button"
                    onClick={() => onChangeConfig({ ...config, soundEnabled: true })}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      config.soundEnabled
                        ? 'bg-[#e11d48] text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Włączony
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeConfig({ ...config, soundEnabled: false })}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      !config.soundEnabled
                        ? 'bg-[#e11d48] text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Wyciszony
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-300">Tryb na telefonie (Dotyk)</span>
                <div className="flex items-center gap-1 p-1 bg-[#161b24] border border-white/10 rounded-md">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeBindings({ ...bindings, mobileControls: false })
                    }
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
                    onClick={() =>
                      onChangeBindings({ ...bindings, mobileControls: true })
                    }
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
            </div>
          </section>
        )}

        {activeTab === 'garage' && (
          <GaragePanel
            carId={config.carId}
            tuningByCar={tuningByCar}
            maxBoost={config.setup.maxBoost}
            onSelectCar={onSelectCar}
            onChangeTuning={onChangeTuning}
            onResetTuning={onResetTuning}
            onDone={() => setActiveTab('session')}
          />
        )}

        {activeTab === 'setup' && (
          <section className="bg-[#0e1219]/92 border border-white/12 rounded-lg p-6 md:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Setup Mechaniczny
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Parametry pracy silnika, zawieszenia i dyferencjału
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeConfig({ ...config, setup: { ...DEFAULT_CAR_SETUP } })
                }
                className="px-3 py-1.5 text-xs font-medium rounded border border-white/15 bg-white/5 hover:bg-white/10 text-gray-200 transition-colors cursor-pointer"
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

        {activeTab === 'controls' && (
          <ControlsConfigurator
            bindings={bindings}
            onChangeBindings={onChangeBindings}
          />
        )}
      </main>

      {/* Persistent Horizon Radio Bar (stays tuned across Menu & Driving) */}
      <div className="w-full max-w-[660px] mb-2 bg-[#0e1219]/94 border border-white/12 rounded-lg px-4 py-2.5 shadow-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-1.5 h-8 rounded-full shrink-0"
              style={{ backgroundColor: radioState.accentColor }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">
                  Radio · {radioState.stationName}
                </span>
                {radioState.stationId !== 'off' && (
                  <span className="text-[10px] text-gray-500 font-telemetry whitespace-nowrap">
                    {radioState.trackIndex + 1}/{radioState.trackCount}
                    {radioState.buffering ? ' · Ładowanie...' : ''}
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold text-white truncate">
                {radioState.stationId === 'off'
                  ? 'Muzyka wyłączona — wybierz stację'
                  : `${radioState.trackArtist} — ${radioState.trackTitle}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {radioState.stationId !== 'off' && (
              <button
                type="button"
                onClick={onNextRadioTrack}
                className="px-2.5 py-1 rounded bg-white/8 hover:bg-white/16 border border-white/15 text-[11px] font-medium text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                Następny utwór
              </button>
            )}
            <button
              type="button"
              onClick={onToggleRadioMute}
              className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                radioState.muted || radioState.stationId === 'off'
                  ? 'bg-white/5 border-white/15 text-gray-400'
                  : !radioState.unlocked
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-[#e11d48]/20 border-[#e11d48]/60 text-white'
              }`}
            >
              {radioState.muted
                ? 'Wyciszone'
                : !radioState.unlocked && radioState.stationId !== 'off'
                  ? 'Włącz dźwięk'
                  : 'Muzyka ON'}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={radioState.volume}
              onChange={(e) => onChangeRadioVolume(parseFloat(e.target.value))}
              aria-label="Głośność radia"
              className="w-16 xr-slider cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {RADIO_STATIONS.map((st) => {
            const active = radioState.stationId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectRadioStation(st.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white/14 text-white border-white/40 font-semibold'
                    : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:bg-white/[0.08]'
                }`}
                style={active ? { borderColor: st.accentColor } : undefined}
              >
                {st.shortName}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onSelectRadioStation('off')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              radioState.stationId === 'off'
                ? 'bg-[#e11d48]/25 border-[#e11d48] text-white font-semibold'
                : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            Wyłącz radio
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between pt-3 border-t border-white/12 text-xs text-gray-400">
        <div>
          <span className="text-gray-200 font-medium">{currentTrack.name}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{currentTrack.subtitle}</span>
        </div>
        <div className="hidden sm:block text-gray-400">
          Kierownica: A / D · Ręczny: Spacja · Stacja: N · Utwór: K · Mapa: M · Festiwal: F
        </div>
      </footer>
    </div>
  );
}
