import { useCallback, useEffect, useRef, useState } from 'react';
import { DrivingHUD } from './components/DrivingHUD';
import { FestivalGarageModal } from './components/FestivalGarageModal';
import { MainMenu } from './components/MainMenu';
import {
  MobileControlsOverlay,
  type TouchInputPatch,
} from './components/MobileControlsOverlay';
import { PauseModal } from './components/PauseModal';
import { WorldMapModal } from './components/WorldMapModal';
import {
  loadControlBindings,
  saveControlBindings,
  type ControlBindings,
  type KeyAction,
} from './engine/input';
import {
  RadioEngine,
  type RadioSnapshot,
  type RadioStationId,
} from './engine/radio';
import { SceneManager } from './engine/SceneManager';
import {
  CARS,
  DEFAULT_CAR_SETUP,
  DEFAULT_TUNING_BY_CAR,
  getTunedCarMetrics,
  type CarId,
  type CarSetup,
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
  lastJumpMeters: 0,
  bestJumpMeters: 0,
  speedTrapKmh: 0,
  washFlash: false,
  nearbyFestival: null,
  dragStatus: 'idle',
  dragZeroToHundredMs: null,
  dragQuarterMs: null,
  dragHalfMs: null,
  dragMileMs: null,
  dragRunMs: 0,
  dragVmaxKmh: 0,
  discoveredEggsCount: 0,
  totalEggsCount: 10,
  newlyDiscoveredEgg: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SceneManager | null>(null);

  const [config, setConfig] = useState<GameConfig>(INITIAL_CONFIG);
  const [tuningByCar, setTuningByCar] = useState<Record<CarId, CarTuning>>(() =>
    Object.fromEntries(
      Object.entries(DEFAULT_TUNING_BY_CAR).map(([id, t]) => [id, { ...t }])
    ) as Record<CarId, CarTuning>
  );
  const [bindings, setBindings] = useState<ControlBindings>(() =>
    loadControlBindings()
  );
  const [inGame, setInGame] = useState(false);
  const [paused, setPaused] = useState(false);
  const [worldMapOpen, setWorldMapOpen] = useState(false);
  const [festivalOpen, setFestivalOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [minimapData, setMinimapData] = useState<MinimapTrackData | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryData>(INITIAL_TELEMETRY);

  const radioRef = useRef<RadioEngine | null>(null);
  if (!radioRef.current) {
    let savedStation: RadioStationId = 'los_santos';
    let savedVol = 0.38;
    let savedMuted = false;
    try {
      const raw = localStorage.getItem('xracing_radio_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as {
          stationId?: RadioStationId;
          volume?: number;
          muted?: boolean;
        };
        if (parsed.stationId) savedStation = parsed.stationId;
        if (typeof parsed.volume === 'number') savedVol = parsed.volume;
        if (typeof parsed.muted === 'boolean') savedMuted = parsed.muted;
      }
    } catch {
      // Ignore storage error
    }
    radioRef.current = new RadioEngine(savedStation, savedVol, savedMuted);
  }
  const [radioState, setRadioState] = useState<RadioSnapshot>(() =>
    radioRef.current!.getSnapshot()
  );
  const [radioToastSeq, setRadioToastSeq] = useState(0);
  const prevTrackKeyRef = useRef(
    `${radioState.stationId}:${radioState.trackTitle}`
  );

  const inGameRef = useRef(inGame);
  inGameRef.current = inGame;
  const worldMapOpenRef = useRef(worldMapOpen);
  worldMapOpenRef.current = worldMapOpen;
  const festivalOpenRef = useRef(festivalOpen);
  festivalOpenRef.current = festivalOpen;
  const nearbyFestivalRef = useRef(telemetry.nearbyFestival);
  nearbyFestivalRef.current = telemetry.nearbyFestival;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const manager = new SceneManager(container, INITIAL_CONFIG, {
      onTelemetry: (data) => setTelemetry(data),
      onPauseToggle: () => {
        if (!inGameRef.current) return;
        if (worldMapOpenRef.current) {
          setWorldMapOpen(false);
          setPaused(false);
          sceneRef.current?.setPaused(false);
          return;
        }
        if (festivalOpenRef.current) {
          setFestivalOpen(false);
          setPaused(false);
          sceneRef.current?.setPaused(false);
          return;
        }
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
      onMapToggle: () => {
        if (!inGameRef.current) return;
        if (worldMapOpenRef.current) {
          setWorldMapOpen(false);
          setPaused(false);
          sceneRef.current?.setPaused(false);
        } else {
          setFestivalOpen(false);
          setWorldMapOpen(true);
          setPaused(true);
          sceneRef.current?.setPaused(true);
        }
      },
      onFestivalOpen: () => {
        if (!inGameRef.current) return;
        if (festivalOpenRef.current) {
          setFestivalOpen(false);
          setPaused(false);
          sceneRef.current?.setPaused(false);
        } else if (nearbyFestivalRef.current) {
          setWorldMapOpen(false);
          setFestivalOpen(true);
          setPaused(true);
          sceneRef.current?.setPaused(true);
        }
      },
      onRadioNextStation: () => {
        radioRef.current?.nextStation(true);
      },
      onRadioNextTrack: () => {
        radioRef.current?.nextTrack();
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

  useEffect(() => {
    const engine = radioRef.current;
    if (!engine) return;
    const unsub = engine.subscribe((snap) => {
      setRadioState(snap);
      try {
        localStorage.setItem(
          'xracing_radio_v1',
          JSON.stringify({
            stationId: snap.stationId,
            volume: snap.volume,
            muted: snap.muted,
          })
        );
      } catch {
        // Ignore storage error
      }
      const key = `${snap.stationId}:${snap.trackTitle}`;
      if (key !== prevTrackKeyRef.current) {
        prevTrackKeyRef.current = key;
        if (inGameRef.current) {
          setRadioToastSeq((s) => s + 1);
        }
      }
    });

    const unlock = () => {
      engine.unlockAndStart();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      engine.dispose();
      radioRef.current = null;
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
      const baseRef = Math.max(1.8, spec.defaultMaxBoost || 1.9);
      const nextBoost = metrics.naturallyAspirated
        ? 0
        : nextTuning.engineStage === 3
          ? 2.4
          : nextTuning.engineStage === 2
            ? Math.min(metrics.maxBoostLimit, Number((baseRef + 0.2).toFixed(1)))
            : Math.min(metrics.maxBoostLimit, baseRef);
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
      const baseRef = Math.max(1.8, spec.defaultMaxBoost || 1.9);
      let nextBoost = metrics.naturallyAspirated ? 0 : config.setup.maxBoost;
      if (metrics.naturallyAspirated) {
        nextBoost = 0;
      } else if (
        patch.engineStage !== undefined ||
        patch.engineSwap !== undefined ||
        patch.forcedInduction !== undefined
      ) {
        nextBoost =
          updated.engineStage === 3
            ? 2.4
            : updated.engineStage === 2
              ? Math.min(metrics.maxBoostLimit, Number((baseRef + 0.2).toFixed(1)))
              : Math.min(metrics.maxBoostLimit, Math.max(1.8, nextBoost || baseRef));
      } else {
        nextBoost = Math.min(metrics.maxBoostLimit, Math.max(1.5, nextBoost));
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

  const handleChangeSetup = useCallback(
    (setup: CarSetup) => {
      const next: GameConfig = { ...config, setup };
      setConfig(next);
      sceneRef.current?.updateConfig(next);
    },
    [config]
  );

  const handleBindingsChange = useCallback((next: ControlBindings) => {
    setBindings(next);
    saveControlBindings(next);
    sceneRef.current?.setBindings(next);
  }, []);

  const handleStart = useCallback(() => {
    setInGame(true);
    setPaused(false);
    setWorldMapOpen(false);
    setFestivalOpen(false);
    setHudHidden(false);
    sceneRef.current?.startSession(config);
  }, [config]);

  const handleResume = useCallback(() => {
    setPaused(false);
    setWorldMapOpen(false);
    setFestivalOpen(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleReset = useCallback(() => {
    sceneRef.current?.resetCar();
    setPaused(false);
    setWorldMapOpen(false);
    setFestivalOpen(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleExitToMenu = useCallback(() => {
    setPaused(false);
    setWorldMapOpen(false);
    setFestivalOpen(false);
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

  const handleOpenMap = useCallback(() => {
    setFestivalOpen(false);
    setWorldMapOpen(true);
    setPaused(true);
    sceneRef.current?.setPaused(true);
  }, []);

  const handleCloseMap = useCallback(() => {
    setWorldMapOpen(false);
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleFastTravel = useCallback((x: number, z: number) => {
    sceneRef.current?.teleportTo(x, z);
    setWorldMapOpen(false);
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleOpenFestival = useCallback(() => {
    if (!telemetry.nearbyFestival) return;
    setWorldMapOpen(false);
    setFestivalOpen(true);
    setPaused(true);
    sceneRef.current?.setPaused(true);
  }, [telemetry.nearbyFestival]);

  const handleCloseFestival = useCallback(() => {
    setFestivalOpen(false);
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleSelectRadioStation = useCallback((id: RadioStationId) => {
    radioRef.current?.setStation(id, true);
  }, []);

  const handleNextRadioStation = useCallback(() => {
    radioRef.current?.nextStation(true);
  }, []);

  const handleNextRadioTrack = useCallback(() => {
    radioRef.current?.nextTrack();
  }, []);

  const handleToggleRadioMute = useCallback(() => {
    radioRef.current?.toggleMute();
  }, []);

  const handleChangeRadioVolume = useCallback((vol: number) => {
    radioRef.current?.setVolume(vol);
  }, []);

  const handleTouchInput = useCallback((patch: TouchInputPatch) => {
    sceneRef.current?.setTouchInput(patch);
  }, []);

  const handleResetTouch = useCallback(() => {
    sceneRef.current?.resetTouchInput();
  }, []);

  const handleMobileAction = useCallback((action: KeyAction) => {
    sceneRef.current?.triggerAction(action);
  }, []);

  const handleToggleMobileControls = useCallback((enabled: boolean) => {
    setBindings((prev) => {
      const next = { ...prev, mobileControls: enabled };
      saveControlBindings(next);
      sceneRef.current?.setBindings(next);
      return next;
    });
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
          radioState={radioState}
          onChangeConfig={handleConfigChange}
          onSelectCar={handleSelectCar}
          onChangeTuning={handleChangeTuning}
          onResetTuning={handleResetTuning}
          onChangeBindings={handleBindingsChange}
          onSelectRadioStation={handleSelectRadioStation}
          onNextRadioTrack={handleNextRadioTrack}
          onToggleRadioMute={handleToggleRadioMute}
          onChangeRadioVolume={handleChangeRadioVolume}
          onStart={() => {
            radioRef.current?.unlockAndStart();
            handleStart();
          }}
        />
      )}

      {/* In-Game HUD */}
      {inGame && (
        <DrivingHUD
          telemetry={telemetry}
          minimapData={minimapData}
          sessionMode={config.sessionMode}
          hudHidden={hudHidden}
          mobileControls={bindings.mobileControls}
          radioState={radioState}
          radioToastSeq={radioToastSeq}
          onNextRadioStation={handleNextRadioStation}
          onNextRadioTrack={handleNextRadioTrack}
          onToggleRadioMute={handleToggleRadioMute}
          onToggleHud={() => setHudHidden((prev) => !prev)}
          onCycleCamera={handleCycleCamera}
          onOpenMap={handleOpenMap}
          onOpenFestival={handleOpenFestival}
          onPause={handlePauseFromHud}
          onReset={handleReset}
          onExitToMenu={handleExitToMenu}
        />
      )}

      {/* Mobile Touch Steering Wheel & Pedals Overlay */}
      {inGame &&
        bindings.mobileControls &&
        !paused &&
        !worldMapOpen &&
        !festivalOpen &&
        !telemetry.stageFinished && (
          <MobileControlsOverlay
            gearboxMode={telemetry.gearboxMode}
            headlightsOn={telemetry.headlightsOn}
            steerSensitivity={bindings.mobileSteerSensitivity}
            onTouchInput={handleTouchInput}
            onResetTouch={handleResetTouch}
            onAction={handleMobileAction}
          />
        )}

      {/* Interactive Full World Map [M] */}
      {inGame && worldMapOpen && (
        <WorldMapModal
          trackData={minimapData}
          playerPos={telemetry.playerPos}
          playerHeading={telemetry.playerHeading}
          aiPos={telemetry.aiPos}
          onFastTravel={handleFastTravel}
          onClose={handleCloseMap}
        />
      )}

      {/* In-Game Horizon Festival Outpost Garage [F] */}
      {inGame && festivalOpen && (
        <FestivalGarageModal
          festivalLabel={telemetry.nearbyFestival?.label ?? 'Festiwal Horizon'}
          festivalBiome={telemetry.nearbyFestival?.biome ?? 'Horizon'}
          config={config}
          tuningByCar={tuningByCar}
          onSelectCar={handleSelectCar}
          onChangeTuning={handleChangeTuning}
          onResetTuning={handleResetTuning}
          onChangeSetup={handleChangeSetup}
          onClose={handleCloseFestival}
        />
      )}

      {/* Pause Modal */}
      {inGame && paused && !worldMapOpen && !festivalOpen && (
        <PauseModal
          radioState={radioState}
          mobileControls={bindings.mobileControls}
          onToggleMobileControls={handleToggleMobileControls}
          onNextRadioStation={handleNextRadioStation}
          onNextRadioTrack={handleNextRadioTrack}
          onToggleRadioMute={handleToggleRadioMute}
          onChangeRadioVolume={handleChangeRadioVolume}
          onResume={handleResume}
          onReset={handleReset}
          onExitToMenu={handleExitToMenu}
        />
      )}
    </div>
  );
}
