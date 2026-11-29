import { useCallback, useEffect, useRef, useState } from 'react';
import { DrivingHUD } from './components/DrivingHUD';
import { MainMenu } from './components/MainMenu';
import { PauseModal } from './components/PauseModal';
import {
  loadControlBindings,
  saveControlBindings,
  type ControlBindings,
} from './engine/input';
import { SceneManager } from './engine/SceneManager';
import {
  CARS,
  DEFAULT_CAR_SETUP,
  DEFAULT_TUNING_BY_CAR,
  getTunedCarMetrics,
  type CarId,
  type CarTuning,
  type GameConfig,
  type MinimapTrackData,
  type TelemetryData,
} from './types/racing';

const INITIAL_CONFIG: GameConfig = {
  carId: 'subaru',
  trackId: 'forest',
  timeOfDay: 'day',
  gearboxMode: 'auto',
  soundEnabled: true,
  sessionMode: 'solo',
  headlightsOn: true,
  setup: { ...DEFAULT_CAR_SETUP, maxBoost: CARS.subaru.defaultMaxBoost },
  tuning: { ...DEFAULT_TUNING_BY_CAR.subaru },
};

const INITIAL_TELEMETRY: TelemetryData = {
  carId: 'subaru',
  speedKmh: 0,
  gear: 1,
  rpm: CARS.subaru.idleRpm,
  maxRpm: CARS.subaru.maxRpm,
  turboBar: 0,
  maxBoost: CARS.subaru.defaultMaxBoost,
  throttle: 0,
  brake: 0,
  handbrake: 0,
  gLat: 0,
  gLong: 0,
  driftAngleDeg: 0,
  surface: 'Szuter leśny',
  dirtLevel: 0,
  airborne: false,
  health: 100,
  wrecked: false,
  damage: {
    overall: 100,
    front: 100,
    rear: 100,
    left: 100,
    right: 100,
    engine: 100,
    wheels: [100, 100, 100, 100],
  },
  isPointToPoint: true,
  isFreeRoam: false,
  distanceKm: 0,
  stageProgressPct: 0,
  stageFinished: false,
  lap: 1,
  currentLapMs: 0,
  lastLapMs: null,
  bestLapMs: null,
  deltaMs: null,
  cameraMode: 0,
  gearboxMode: 'auto',
  headlightsOn: true,
  playerPos: { x: 0, z: 0 },
  playerHeading: 0,
  aiPos: null,
  positionInRace: 1,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SceneManager | null>(null);

  const [config, setConfig] = useState<GameConfig>(INITIAL_CONFIG);
  const [tuningByCar, setTuningByCar] = useState<Record<CarId, CarTuning>>(() => ({
    quattro: { ...DEFAULT_TUNING_BY_CAR.quattro },
    subaru: { ...DEFAULT_TUNING_BY_CAR.subaru },
    silvia: { ...DEFAULT_TUNING_BY_CAR.silvia },
    passat: { ...DEFAULT_TUNING_BY_CAR.passat },
    abarth: { ...DEFAULT_TUNING_BY_CAR.abarth },
    alfa: { ...DEFAULT_TUNING_BY_CAR.alfa },
    senna: { ...DEFAULT_TUNING_BY_CAR.senna },
  }));
  const [bindings, setBindings] = useState<ControlBindings>(() =>
    loadControlBindings()
  );
  const [inGame, setInGame] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [minimapData, setMinimapData] = useState<MinimapTrackData | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryData>(INITIAL_TELEMETRY);

  const inGameRef = useRef(inGame);
  inGameRef.current = inGame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const manager = new SceneManager(container, INITIAL_CONFIG, {
      onTelemetry: (data) => setTelemetry(data),
      onPauseToggle: () => {
        if (!inGameRef.current) return;
        setPaused((prev) => {
          const next = !prev;
          sceneRef.current?.setPaused(next);
          return next;
        });
      },
      onHudToggle: () => {
        if (!inGameRef.current) return;
        setHudHidden((prev) => !prev);
      },
      onContextLost: (lost) => setContextLost(lost),
      onMinimapReady: (data) => setMinimapData(data),
    });

    manager.setBindings(loadControlBindings());
    sceneRef.current = manager;

    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
  }, []);

  const handleConfigChange = useCallback((next: GameConfig) => {
    setConfig(next);
    sceneRef.current?.updateConfig(next);
  }, []);

  const handleSelectCar = useCallback(
    (carId: CarId) => {
      const nextTuning = tuningByCar[carId];
      const spec = CARS[carId];
      const metrics = getTunedCarMetrics(spec, nextTuning);
      const nextBoost = spec.naturallyAspirated
        ? 0
        : nextTuning.engineStage === 3
          ? 2.4
          : nextTuning.engineStage === 2
            ? Math.min(metrics.maxBoostLimit, Number((spec.defaultMaxBoost + 0.2).toFixed(1)))
            : spec.defaultMaxBoost;
      const next: GameConfig = {
        ...config,
        carId,
        tuning: { ...nextTuning },
        setup: { ...config.setup, maxBoost: nextBoost },
      };
      setConfig(next);
      sceneRef.current?.updateConfig(next);
    },
    [config, tuningByCar]
  );

  const handleChangeTuning = useCallback(
    (patch: Partial<CarTuning>) => {
      const carId = config.carId;
      const updated = { ...tuningByCar[carId], ...patch };
      setTuningByCar((prev) => ({ ...prev, [carId]: updated }));

      const spec = CARS[carId];
      const metrics = getTunedCarMetrics(spec, updated);
      let nextBoost = spec.naturallyAspirated ? 0 : config.setup.maxBoost;
      if (patch.engineStage !== undefined && !spec.naturallyAspirated) {
        nextBoost =
          patch.engineStage === 3
            ? 2.4
            : patch.engineStage === 2
              ? Math.min(metrics.maxBoostLimit, Number((spec.defaultMaxBoost + 0.2).toFixed(1)))
              : spec.defaultMaxBoost;
      } else {
        nextBoost = spec.naturallyAspirated ? 0 : Math.min(metrics.maxBoostLimit, nextBoost);
      }

      const next: GameConfig = {
        ...config,
        tuning: updated,
        setup: { ...config.setup, maxBoost: nextBoost },
      };
      setConfig(next);
      sceneRef.current?.updateConfig(next);
    },
    [config, tuningByCar]
  );

  const handleResetTuning = useCallback(() => {
    const carId = config.carId;
    const def = { ...DEFAULT_TUNING_BY_CAR[carId] };
    setTuningByCar((prev) => ({ ...prev, [carId]: def }));
    const next: GameConfig = {
      ...config,
      tuning: def,
      setup: { ...config.setup, maxBoost: CARS[carId].defaultMaxBoost },
    };
    setConfig(next);
    sceneRef.current?.updateConfig(next);
  }, [config]);

  const handleBindingsChange = useCallback((next: ControlBindings) => {
    setBindings(next);
    saveControlBindings(next);
    sceneRef.current?.setBindings(next);
  }, []);

  const handleStart = useCallback(() => {
    setInGame(true);
    setPaused(false);
    setHudHidden(false);
    sceneRef.current?.startSession(config);
  }, [config]);

  const handleResume = useCallback(() => {
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleReset = useCallback(() => {
    sceneRef.current?.resetCar();
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleExitToMenu = useCallback(() => {
    setPaused(false);
    setInGame(false);
    sceneRef.current?.exitToMenu();
  }, []);

  const handleCycleCamera = useCallback(() => {
    sceneRef.current?.cycleCamera();
  }, []);

  const handlePauseFromHud = useCallback(() => {
    setPaused(true);
    sceneRef.current?.setPaused(true);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0d11]">
      {/* Isolated WebGL Viewport Container */}
      <div ref={mountRef} className="fixed inset-0 z-0" />

      {/* WebGL Context Lost Graceful Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0d11]/95 p-6 text-center">
          <div className="max-w-md bg-[#12161f] border border-white/15 rounded-lg p-6 space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              Kontekst 3D WebGL został zawieszony
            </h2>
            <p className="text-sm text-gray-300">
              Trwa przywracanie renderera grafiki. Odśwież stronę, jeśli obraz nie powróci automatycznie.
            </p>
          </div>
        </div>
      )}

      {/* Main Launcher Menu */}
      {!inGame && (
        <MainMenu
          config={config}
          tuningByCar={tuningByCar}
          bindings={bindings}
          onChangeConfig={handleConfigChange}
          onSelectCar={handleSelectCar}
          onChangeTuning={handleChangeTuning}
          onResetTuning={handleResetTuning}
          onChangeBindings={handleBindingsChange}
          onStart={handleStart}
        />
      )}

      {/* In-Game HUD */}
      {inGame && (
        <DrivingHUD
          telemetry={telemetry}
          minimapData={minimapData}
          sessionMode={config.sessionMode}
          hudHidden={hudHidden}
          onToggleHud={() => setHudHidden((prev) => !prev)}
          onCycleCamera={handleCycleCamera}
          onPause={handlePauseFromHud}
          onReset={handleReset}
          onExitToMenu={handleExitToMenu}
        />
      )}

      {/* Pause Modal */}
      {inGame && paused && (
        <PauseModal
          onResume={handleResume}
          onReset={handleReset}
          onExitToMenu={handleExitToMenu}
        />
      )}
    </div>
  );
}
