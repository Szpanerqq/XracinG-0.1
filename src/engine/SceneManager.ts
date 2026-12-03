import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type {
  CarId,
  GameConfig,
  MinimapTrackData,
  TelemetryData,
  TimeOfDay,
  TrackId,
} from '../types/racing';
import { CAMERA_MODES, CARS, getTunedCarMetrics, TRACKS } from '../types/racing';
import { SoundEngine } from './audio';
import { createCarModel, type CarModelRig } from './carModel';
import {
  isButtonPressed,
  loadControlBindings,
  sampleDriverInput,
  type ControlBindings,
  type DriverInput,
  type GamepadButtonAction,
  type KeyAction,
} from './input';
import {
  createInitialAIState,
  createInitialCarState,
  resetCarsToStart,
  shiftCarGear,
  stepAIRival,
  stepPlayerPhysics,
  WHEEL_RADIUS,
} from './physics';
import {
  buildTrackScene,
  freeRoamBiomeAt,
  freeRoamHeightAt,
  HORIZON_EASTER_EGGS,
  HORIZON_FESTIVALS,
  type BuiltTrack,
} from './tracks';
import { createHighwayTraffic, type TrafficSystem } from './traffic';

const _forward = new THREE.Vector3();
const _velDir = new THREE.Vector3();
const _chaseDir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredCamLook = new THREE.Vector3();
const _tempPos = new THREE.Vector3();

function createSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    topColor: { value: THREE.Color };
    horizonColor: { value: THREE.Color };
    bottomColor: { value: THREE.Color };
    starStrength: { value: number };
    sunGlow: { value: number };
    sunDir: { value: THREE.Vector3 };
    uTime: { value: number };
    cloudStrength: { value: number };
  };
  dispose: () => void;
} {
  const uniforms = {
    topColor: { value: new THREE.Color(0x2d62a3) },
    horizonColor: { value: new THREE.Color(0x9bc4e2) },
    bottomColor: { value: new THREE.Color(0x1f2937) },
    starStrength: { value: 0.0 },
    sunGlow: { value: 0.25 },
    sunDir: { value: new THREE.Vector3(0.45, 0.35, -0.82).normalize() },
    uTime: { value: 0.0 },
    cloudStrength: { value: 1.0 },
  };
  const geo = new THREE.SphereGeometry(15500, 28, 18);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform float starStrength;
      uniform float sunGlow;
      uniform vec3 sunDir;
      uniform float uTime;
      uniform float cloudStrength;
      varying vec3 vLocalPos;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * vnoise(p);
          p = p * 2.07 + vec2(13.7, 7.3);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vLocalPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(horizonColor, bottomColor, clamp(-h * 4.0, 0.0, 1.0));

        float sunDot = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.65, 0.35) * pow(sunDot, 22.0) * sunGlow;
        col += vec3(1.0, 0.92, 0.78) * smoothstep(0.9985, 0.9997, sunDot) * sunGlow * 2.2;

        if (h > 0.025 && cloudStrength > 0.01) {
          vec2 uv = dir.xz / (h + 0.14) * 1.45 + vec2(uTime * 0.0085, uTime * 0.0032);
          float n = fbm(uv);
          float cloudMask = smoothstep(0.49, 0.78, n) * smoothstep(0.025, 0.18, h) * (1.0 - smoothstep(0.75, 0.98, h));
          vec3 cloudBright = mix(horizonColor, vec3(1.0, 0.98, 0.95), 0.72) + vec3(0.28, 0.16, 0.08) * sunGlow;
          vec3 cloudShadow = mix(topColor * 0.65, horizonColor * 0.85, 0.5);
          vec3 cloudCol = mix(cloudShadow, cloudBright, clamp(0.45 + 0.55 * n + 0.25 * pow(sunDot, 4.0), 0.0, 1.0));
          col = mix(col, cloudCol, cloudMask * 0.68 * cloudStrength);
        }

        if (starStrength > 0.01 && h > 0.06) {
          vec3 grid = floor(dir * 260.0);
          float n = hash31(grid);
          if (n > 0.9965) {
            float twinkle = (n - 0.9965) / 0.0035;
            col += vec3(0.85, 0.9, 1.0) * twinkle * starStrength * smoothstep(0.06, 0.32, h);
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface DustParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  age: number;
  life: number;
  scale: number;
}

export class SceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private composerTarget: THREE.WebGLRenderTarget | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private skyDome: ReturnType<typeof createSkyDome>;
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private envRT: THREE.WebGLRenderTarget;
  private isSoftwareGl: boolean;

  private track: BuiltTrack | null = null;
  private traffic: TrafficSystem | null = null;
  private currentTrackId: TrackId | null = null;
  private currentCarId: CarId;

  private playerModel: CarModelRig;
  private aiModel: CarModelRig;
  private playerState = createInitialCarState(CARS.quattro.idleRpm);
  private aiState = createInitialAIState();
  private audio = new SoundEngine();

  // Dust / sand / tire smoke instanced particles
  private dustMesh: THREE.InstancedMesh;
  private dustParticles: DustParticle[] = [];
  private dustCursor = 0;
  private dustColor = new THREE.Color(0xd1cdc4);
  private dummyObj = new THREE.Object3D();

  private config: GameConfig;
  private bindings: ControlBindings = loadControlBindings();
  private prevPadButtons: Partial<Record<GamepadButtonAction, boolean>> = {};
  private inGame = false;
  private paused = false;
  private cameraMode = 0;
  private keys: Record<string, boolean> = {};
  private touchInput: {
    throttle: number;
    brake: number;
    steer: number;
    handbrake: number;
    steerActive: boolean;
  } = {
    throttle: 0,
    brake: 0,
    steer: 0,
    handbrake: 0,
    steerActive: false,
  };

  private camSmoothPos = new THREE.Vector3(0, 4, 8);
  private camSmoothLook = new THREE.Vector3(0, 1, 0);
  private camHeadYaw = 0;
  private menuOrbitAngle = 0.55;
  private menuOrbitPitch = 0.24;
  private menuOrbitDist = 6.2;
  private menuDragging = false;
  private menuDragLastX = 0;
  private menuDragLastY = 0;
  private menuManualTime = -10000;

  private lastTime = performance.now();
  private lastHudEmit = 0;
  private frameId = 0;
  private disposed = false;
  private discoveredEggs = new Set<string>();
  private lastDiscoveredEggLabel: string | null = null;
  private eggToastUntil = 0;

  private onTelemetry: (data: TelemetryData) => void;
  private onPauseToggle: () => void;
  private onHudToggle?: () => void;
  private onMapToggle?: () => void;
  private onFestivalOpen?: () => void;
  private onRadioNextStation?: () => void;
  private onRadioNextTrack?: () => void;
  private onContextLost: (lost: boolean) => void;
  private onMinimapReady: (data: MinimapTrackData) => void;

  constructor(
    container: HTMLElement,
    initialConfig: GameConfig,
    callbacks: {
      onTelemetry: (data: TelemetryData) => void;
      onPauseToggle: () => void;
      onHudToggle?: () => void;
      onMapToggle?: () => void;
      onFestivalOpen?: () => void;
      onRadioNextStation?: () => void;
      onRadioNextTrack?: () => void;
      onContextLost: (lost: boolean) => void;
      onMinimapReady: (data: MinimapTrackData) => void;
    }
  ) {
    this.container = container;
    this.config = {
      ...initialConfig,
      setup: { ...initialConfig.setup },
      tuning: { ...initialConfig.tuning },
    };
    this.onTelemetry = callbacks.onTelemetry;
    this.onPauseToggle = callbacks.onPauseToggle;
    this.onHudToggle = callbacks.onHudToggle;
    this.onMapToggle = callbacks.onMapToggle;
    this.onFestivalOpen = callbacks.onFestivalOpen;
    this.onRadioNextStation = callbacks.onRadioNextStation;
    this.onRadioNextTrack = callbacks.onRadioNextTrack;
    this.onContextLost = callbacks.onContextLost;
    this.onMinimapReady = callbacks.onMinimapReady;

    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.24;
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 22000);

    // Atmospheric gradient sky dome
    this.skyDome = createSkyDome();
    this.scene.add(this.skyDome.mesh);

    // Warm/cool 3-point outdoor + rim rig
    this.hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x3b4d32, 0.78);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.35);
    this.sunLight.position.set(120, 180, 90);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 480;
    const d = 105;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.sunLight.shadow.radius = 2.4;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    this.rimLight.position.set(-100, 75, -120);
    this.scene.add(this.rimLight);

    // Player & AI car models
    this.currentCarId = this.config.carId;
    this.playerState = createInitialCarState(CARS[this.currentCarId].idleRpm);
    this.playerModel = createCarModel(this.currentCarId, 'player');
    this.playerModel.applyTuning(this.config.tuning);
    this.aiModel = createCarModel(this.pickAiCarId(this.currentCarId), 'ai');
    this.scene.add(this.playerModel.root);
    this.scene.add(this.aiModel.root);

    // Dust/sand/smoke particle pool (130 instances with per-instance sand vs smoke tint)
    const pGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.96,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const P_COUNT = 130;
    this.dustMesh = new THREE.InstancedMesh(pGeo, pMat, P_COUNT);
    this.dustMesh.frustumCulled = false;
    for (let i = 0; i < P_COUNT; i++) {
      this.dustParticles.push({
        active: false,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 0,
        age: 0,
        life: 0.6,
        scale: 1,
      });
      this.dummyObj.position.set(0, -100, 0);
      this.dummyObj.scale.setScalar(0.001);
      this.dummyObj.updateMatrix();
      this.dustMesh.setMatrixAt(i, this.dummyObj.matrix);
      this.dustMesh.setColorAt(i, this.dustColor);
    }
    if (this.dustMesh.instanceColor) {
      this.dustMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.dustMesh);

    if (!this.isSoftwareGl) {
      this.composerTarget = new THREE.WebGLRenderTarget(w, h, {
        samples: 4,
        type: THREE.HalfFloatType,
      });
      this.composer = new EffectComposer(this.renderer, this.composerTarget);
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.composer.setSize(w, h);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.28, 1.24);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    this.loadTrack(this.config.trackId);
    this.applyTimeOfDay(this.config.timeOfDay);
    this.syncCarsVisuals(0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('wheel', this.handleWheel, { passive: true });

    this.lastTime = performance.now();
    this.scheduleNextTick();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLost(true);
  };

  private handleContextRestored = () => {
    this.onContextLost(false);
  };

  private loadTrack(trackId: TrackId): void {
    if (this.currentTrackId === trackId && this.track) return;
    if (this.traffic) {
      this.scene.remove(this.traffic.group);
      this.traffic.dispose();
      this.traffic = null;
    }
    if (this.track) {
      this.scene.remove(this.track.group);
      this.track.dispose();
    }
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.track = buildTrackScene(TRACKS[trackId], maxAniso);
    this.currentTrackId = trackId;
    this.scene.add(this.track.group);
    const env = TRACKS[trackId].environment;
    if (env === 'highway' || env === 'horizon') {
      this.traffic = createHighwayTraffic(
        this.track.samples,
        env === 'horizon' ? 'horizon' : 'highway'
      );
      this.scene.add(this.traffic.group);
    }
    this.onMinimapReady(this.track.minimapData);

    resetCarsToStart(
      this.playerState,
      this.aiState,
      this.track.samples,
      this.config.sessionMode === 'ai',
      CARS[this.config.carId].idleRpm
    );
    this.aiModel.root.visible = this.config.sessionMode === 'ai';
  }

  private pickAiCarId(playerCarId: CarId): CarId {
    const rivals: Record<CarId, CarId> = {
      hyper2000: 'chiron_ss',
      chiron_ss: 'jesko',
      jesko: 'chiron_ss',
      svj: 'senna',
      rx7: 'z350',
      z350: 'rx7',
      nsx: 'supra',
      evo9: 'subaru',
      viper_acr: 'amg_gt',
      amg_gt: 'viper_acr',
      gt500: 'charger_drag',
      c8z: 'gt3rs',
      rs6: 'm3e30',
      g63_4x4: 'raptor',
      niva_rally: 'quattro',
      trackhawk: 'raptor',
      charger_drag: 'gtr_drag',
      gtr_drag: 'charger_drag',
      gt3rs: 'c8z',
      raptor: 'g63_4x4',
      lfa: 'svj',
      r34: 'supra',
      dakar: 'niva_rally',
      monster: 'g63_4x4',
      f40: 'senna',
      supra: 'rx7',
      m3e30: 'rs6',
      subaru: 'evo9',
      quattro: 'evo9',
      silvia: 'z350',
      passat: 'rs6',
      abarth: 'alfa',
      alfa: 'm3e30',
      senna: 'svj',
      f1: 'jesko',
      audi_r8_v10: 'gt3rs',
      mclaren_765lt: 'svj',
      ferrari_812: 'amg_gt',
      pagani_zonda: 'senna',
      porsche_918: 'chiron_ss',
      nissan_s13: 'silvia',
      honda_s2000: 'mazda_miata',
      mazda_miata: 'honda_s2000',
      toyota_ae86: 'nissan_s13',
      bmw_m4_gt: 'c8z',
      mustang_gtd: 'gt3rs',
      charger_hellcat: 'gt500',
      focus_rs_rx: 'evo9',
      defender_dakar: 'g63_4x4',
      urus_performante: 'trackhawk',
    };
    return rivals[playerCarId] ?? 'silvia';
  }

  private loadCarModels(carId: CarId, preservePosition = false): void {
    if (this.currentCarId === carId) return;
    this.scene.remove(this.playerModel.root);
    this.scene.remove(this.aiModel.root);
    this.playerModel.dispose();
    this.aiModel.dispose();

    this.currentCarId = carId;
    this.playerModel = createCarModel(carId, 'player');
    this.playerModel.applyTuning(this.config.tuning);
    this.aiModel = createCarModel(this.pickAiCarId(carId), 'ai');
    this.scene.add(this.playerModel.root);
    this.scene.add(this.aiModel.root);
    this.aiModel.root.visible = this.config.sessionMode === 'ai';

    this.applyTimeOfDay(this.config.timeOfDay);
    if (preservePosition && this.track) {
      const isFreeRoam = Boolean(TRACKS[this.config.trackId].isFreeRoam);
      if (isFreeRoam) {
        this.playerState.pos.y = freeRoamHeightAt(this.playerState.pos.x, this.playerState.pos.z);
      }
      this.playerState.vel.set(0, 0, 0);
      this.playerState.velY = 0;
      this.playerState.airborne = false;
      this.playerState.angularVel = 0;
      this.playerState.gear = 1;
      this.playerState.rpm = CARS[carId].idleRpm;
      const lightsActive =
        this.config.headlightsOn ||
        this.config.timeOfDay === 'night' ||
        this.config.timeOfDay === 'sunset';
      this.playerModel.setHeadlightsEnabled(lightsActive);
      this.syncCarsVisuals(0);
    } else {
      this.resetCar();
    }
  }

  private applyTimeOfDay(tod: TimeOfDay): void {
    const env = TRACKS[this.config.trackId].environment;
    const isHighway = env === 'highway';
    const isRally = env === 'rally';
    const isHorizon = env === 'horizon';
    if (tod === 'day') {
      this.scene.background = new THREE.Color(0x8ab8e2);
      this.scene.fog = new THREE.FogExp2(
        0x9ec5e6,
        isHighway ? 0.0007 : isHorizon ? 0.00021 : 0.00125
      );
      this.skyDome.uniforms.topColor.value.setHex(0x285ea8);
      this.skyDome.uniforms.horizonColor.value.setHex(0x9ec5e6);
      this.skyDome.uniforms.bottomColor.value.setHex(0x263240);
      this.skyDome.uniforms.starStrength.value = 0.0;
      this.skyDome.uniforms.sunGlow.value = 0.35;
      this.skyDome.uniforms.cloudStrength.value = 0.95;
      this.skyDome.uniforms.sunDir.value.set(0.45, 0.55, -0.7).normalize();

      this.hemiLight.color.setHex(0xe2f2ff);
      this.hemiLight.groundColor.setHex(
        isHighway ? 0x1e2530 : isRally ? 0x5c4a34 : isHorizon ? 0x3e4f2f : 0x3b4d32
      );
      this.hemiLight.intensity = 0.76;
      this.sunLight.color.setHex(0xfff5e0);
      this.sunLight.intensity = 1.32;
      this.rimLight.color.setHex(0xbfe0ff);
      this.rimLight.intensity = 0.28;
      this.scene.environmentIntensity = 0.58;
      this.renderer.toneMappingExposure = 0.98;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.14;
        this.bloomPass.threshold = 1.32;
      }
    } else if (tod === 'sunset') {
      this.scene.background = new THREE.Color(0xd97b59);
      this.scene.fog = new THREE.FogExp2(
        0xc46b54,
        isHighway ? 0.0009 : isHorizon ? 0.00034 : 0.0016
      );
      this.skyDome.uniforms.topColor.value.setHex(0x2d244e);
      this.skyDome.uniforms.horizonColor.value.setHex(0xe28354);
      this.skyDome.uniforms.bottomColor.value.setHex(0x1f1924);
      this.skyDome.uniforms.starStrength.value = 0.25;
      this.skyDome.uniforms.sunGlow.value = 0.85;
      this.skyDome.uniforms.cloudStrength.value = 0.85;
      this.skyDome.uniforms.sunDir.value.set(-0.55, 0.14, -0.82).normalize();

      this.hemiLight.color.setHex(0xffb58a);
      this.hemiLight.groundColor.setHex(0x2d2428);
      this.hemiLight.intensity = 0.64;
      this.sunLight.color.setHex(0xff9248);
      this.sunLight.intensity = 1.32;
      this.rimLight.color.setHex(0x818cf8);
      this.rimLight.intensity = 0.26;
      this.scene.environmentIntensity = 0.4;
      this.renderer.toneMappingExposure = 0.99;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.22;
        this.bloomPass.threshold = 1.24;
      }
    } else {
      // Night Stage
      this.scene.background = new THREE.Color(0x070b14);
      this.scene.fog = new THREE.FogExp2(
        0x090e1a,
        isHighway ? 0.0013 : isHorizon ? 0.00054 : 0.003
      );
      this.skyDome.uniforms.topColor.value.setHex(0x040710);
      this.skyDome.uniforms.horizonColor.value.setHex(
        isHighway || isHorizon ? 0x162036 : 0x0d1526
      );
      this.skyDome.uniforms.bottomColor.value.setHex(0x05070c);
      this.skyDome.uniforms.starStrength.value = 0.95;
      this.skyDome.uniforms.sunGlow.value = 0.08;
      this.skyDome.uniforms.cloudStrength.value = 0.25;
      this.skyDome.uniforms.sunDir.value.set(0.3, 0.42, -0.85).normalize();

      this.hemiLight.color.setHex(0x2c426b);
      this.hemiLight.groundColor.setHex(0x0d1016);
      this.hemiLight.intensity = isHighway || isHorizon ? 0.5 : 0.36;
      this.sunLight.color.setHex(0x7c97cc);
      this.sunLight.intensity = 0.38;
      this.rimLight.color.setHex(isHighway || isHorizon ? 0xf59e0b : 0x60a5fa);
      this.rimLight.intensity = isHighway || isHorizon ? 0.22 : 0.16;
      this.scene.environmentIntensity = 0.22;
      this.renderer.toneMappingExposure = 1.02;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.28;
        this.bloomPass.threshold = 1.18;
      }
    }

    const lightsActive =
      this.config.headlightsOn || tod === 'night' || tod === 'sunset';
    this.playerModel.setHeadlightsEnabled(lightsActive);
    this.aiModel.headlightMat.emissiveIntensity = lightsActive ? 2.0 : 0.35;
  }

  public updateConfig(next: GameConfig): void {
    const carChanged = next.carId !== this.config.carId;
    const trackChanged = next.trackId !== this.config.trackId;
    const todChanged = next.timeOfDay !== this.config.timeOfDay;
    const headlightsChanged = next.headlightsOn !== this.config.headlightsOn;
    const sessionChanged = next.sessionMode !== this.config.sessionMode;
    const tuningChanged =
      carChanged || JSON.stringify(next.tuning) !== JSON.stringify(this.config.tuning);

    this.config = {
      ...next,
      setup: { ...next.setup },
      tuning: { ...next.tuning },
    };

    if (carChanged) {
      this.loadCarModels(next.carId, this.inGame && !trackChanged);
    } else if (tuningChanged) {
      this.playerModel.applyTuning(this.config.tuning);
    }
    if (trackChanged) {
      this.loadTrack(next.trackId);
      this.applyTimeOfDay(next.timeOfDay);
    }
    if (todChanged || headlightsChanged) {
      this.applyTimeOfDay(next.timeOfDay);
    }
    if (sessionChanged) {
      this.aiModel.root.visible = next.sessionMode === 'ai';
    }
  }

  public startSession(config: GameConfig): void {
    this.updateConfig(config);
    this.audio.init(this.config.soundEnabled);
    this.resetCar();
    this.inGame = true;
    this.paused = false;

    // Snap chase camera cleanly behind car at start
    if (this.track) {
      _forward.set(-Math.sin(this.playerState.heading), 0, -Math.cos(this.playerState.heading));
      this.camSmoothPos
        .copy(this.playerState.pos)
        .addScaledVector(_forward, -6.4)
        .add(new THREE.Vector3(0, 2.35, 0));
      this.camSmoothLook
        .copy(this.playerState.pos)
        .addScaledVector(_forward, 6.0)
        .add(new THREE.Vector3(0, 0.9, 0));
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.resetTouchInput();
    }
  }

  public exitToMenu(): void {
    this.inGame = false;
    this.paused = false;
    this.eggToastUntil = 0;
    this.resetTouchInput();
    this.resetCar();
  }

  public teleportTo(x: number, z: number, heading?: number): void {
    if (!this.track) return;
    const isFreeRoam = Boolean(TRACKS[this.config.trackId].isFreeRoam);
    const samples = this.track.samples;
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const dx = x - samples[i].pos.x;
      const dz = z - samples[i].pos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }

    const destY = isFreeRoam ? freeRoamHeightAt(x, z) : samples[bestIdx].pos.y;
    const destX = isFreeRoam ? x : samples[bestIdx].pos.x;
    const destZ = isFreeRoam ? z : samples[bestIdx].pos.z;

    this.playerState.pos.set(destX, destY, destZ);
    this.playerState.vel.set(0, 0, 0);
    this.playerState.velY = 0;
    this.playerState.airborne = false;
    this.playerState.landingImpact = 0;
    this.playerState.angularVel = 0;
    this.playerState.slip = 0;
    this.playerState.driftAngleDeg = 0;
    this.playerState.gear = 1;
    this.playerState.rpm = CARS[this.config.carId].idleRpm;
    this.playerState.closestIdx = bestIdx;
    if (heading !== undefined) {
      this.playerState.heading = heading;
    } else if (!isFreeRoam) {
      const s = samples[bestIdx];
      this.playerState.heading = Math.atan2(-s.tangent.x, -s.tangent.z);
    }

    this.syncCarsVisuals(0);
    _forward.set(-Math.sin(this.playerState.heading), 0, -Math.cos(this.playerState.heading));
    this.camSmoothPos
      .copy(this.playerState.pos)
      .addScaledVector(_forward, -6.2)
      .add(new THREE.Vector3(0, 2.35, 0));
    this.camSmoothLook
      .copy(this.playerState.pos)
      .addScaledVector(_forward, 6.2)
      .add(new THREE.Vector3(0, 0.9, 0));
    this.emitTelemetry(performance.now(), true);
  }

  public resetCar(): void {
    if (!this.track) return;
    resetCarsToStart(
      this.playerState,
      this.aiState,
      this.track.samples,
      this.config.sessionMode === 'ai',
      CARS[this.config.carId].idleRpm
    );
    const lightsActive =
      this.config.headlightsOn ||
      this.config.timeOfDay === 'night' ||
      this.config.timeOfDay === 'sunset';
    this.playerModel.setHeadlightsEnabled(lightsActive);
    this.syncCarsVisuals(0);
  }

  public cycleCamera(): number {
    this.cameraMode = (this.cameraMode + 1) % CAMERA_MODES.length;
    if (this.cameraMode === 0 || this.cameraMode === 1) {
      const car = this.playerState;
      _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
      const dist = this.cameraMode === 0 ? 6.05 : 4.35;
      const height = this.cameraMode === 0 ? 2.25 : 1.54;
      this.camSmoothPos.copy(car.pos).addScaledVector(_forward, -dist);
      this.camSmoothPos.y = car.pos.y + height;
      this.camSmoothLook.copy(car.pos).addScaledVector(_forward, 6.4);
      this.camSmoothLook.y = car.pos.y + 0.9;
    }
    return this.cameraMode;
  }

  private spawnDust(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    intensity: number,
    gravity: number,
    life: number,
    colorHex: number
  ): void {
    const idx = this.dustCursor;
    const p = this.dustParticles[idx];
    this.dustCursor = (this.dustCursor + 1) % this.dustParticles.length;
    p.active = true;
    p.x = x + (Math.random() - 0.5) * 0.45;
    p.y = y + 0.14;
    p.z = z + (Math.random() - 0.5) * 0.45;
    p.vx = vx + (Math.random() - 0.5) * 2.2;
    p.vy = vy + Math.random() * 1.4;
    p.vz = vz + (Math.random() - 0.5) * 2.2;
    p.gravity = gravity;
    p.age = 0;
    p.life = life + Math.random() * 0.25;
    p.scale = 0.58 + intensity * 0.65;

    this.dustColor.setHex(colorHex);
    this.dustMesh.setColorAt(idx, this.dustColor);
    if (this.dustMesh.instanceColor) {
      this.dustMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateDustParticles(dt: number): void {
    const car = this.playerState;
    const speed = car.vel.length();
    const isRally = TRACKS[this.config.trackId].environment === 'rally';
    const isBaja = this.config.trackId === 'baja';
    const isHorizon = TRACKS[this.config.trackId].environment === 'horizon';
    const frBiome = isHorizon ? freeRoamBiomeAt(car.pos.x, car.pos.z) : 'highlands';
    const isWet =
      car.surfaceLabel.includes('Jezioro') || car.surfaceLabel.includes('Morze');
    const sandHex = isWet
      ? 0xbae6fd
      : frBiome === 'beach'
        ? 0xf3d78e
        : isBaja || frBiome === 'desert'
          ? 0xe2b973
          : frBiome === 'canyon'
            ? 0xb85b34
            : frBiome === 'volcano'
              ? 0x44403c
              : isRally
                ? 0xcba66e
                : frBiome === 'jungle'
                  ? 0x4d3b27
                  : 0xa38760;

    if (this.inGame && !this.paused && !car.airborne) {
      _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
      _right.set(Math.cos(car.heading), 0, -Math.sin(car.heading));

      // Landing sand burst when touching down from a rally/baja jump
      if (car.landingImpact > 0.22 && (isRally || !car.onAsphalt)) {
        for (const zOff of [-1.3, 1.3]) {
          for (const side of [-0.88, 0.88]) {
            _tempPos
              .copy(car.pos)
              .addScaledVector(_forward, zOff)
              .addScaledVector(_right, side);
            this.spawnDust(
              _tempPos.x,
              car.pos.y,
              _tempPos.z,
              side * 2.2,
              1.6 + car.landingImpact * 2.0,
              0,
              1.55,
              3.4,
              0.55,
              sandHex
            );
          }
        }
      }

      if (speed > 4.5) {
        if (isRally || !car.onAsphalt) {
          // High-speed sand & gravel rooster tails flying behind wheels
          const speedRatio = THREE.MathUtils.clamp(speed / 28, 0.25, 1.6);
          const emitChance = Math.min(0.98, 0.42 + speedRatio * 0.55);
          if (Math.random() < emitChance) {
            const kickBack = Math.min(14, speed * 0.28);
            const sprayVx = -_forward.x * kickBack;
            const sprayVz = -_forward.z * kickBack;
            const sprayVy = 0.9 + speedRatio * 1.45;

            for (const side of [-0.88, 0.88]) {
              _tempPos
                .copy(car.pos)
                .addScaledVector(_forward, -1.35)
                .addScaledVector(_right, side);
              this.spawnDust(
                _tempPos.x,
                car.pos.y,
                _tempPos.z,
                sprayVx,
                sprayVy,
                sprayVz,
                0.75 + speedRatio * 0.72,
                3.8,
                0.42,
                sandHex
              );
            }

            if (speed > 14) {
              const side = Math.random() > 0.5 ? 0.88 : -0.88;
              _tempPos
                .copy(car.pos)
                .addScaledVector(_forward, 1.25)
                .addScaledVector(_right, side);
              this.spawnDust(
                _tempPos.x,
                car.pos.y,
                _tempPos.z,
                sprayVx * 0.65,
                sprayVy * 0.75,
                sprayVz * 0.65,
                0.65 + speedRatio * 0.4,
                4.2,
                0.35,
                sandHex
              );
            }
          }
        } else if (car.onAsphalt && car.slip > 0.35) {
          // Dense twin rear tire smoke when sliding/drifting on tarmac
          const emitChance = Math.min(0.95, 0.45 + car.slip * 0.45);
          if (Math.random() < emitChance) {
            const smokeIntensity = Math.min(1.65, 0.7 + car.slip * 0.65);
            for (const side of [-0.84, 0.84]) {
              _tempPos
                .copy(car.pos)
                .addScaledVector(_forward, -1.28)
                .addScaledVector(_right, side);
              this.spawnDust(
                _tempPos.x,
                car.pos.y,
                _tempPos.z,
                0,
                0.85,
                0,
                smokeIntensity,
                -0.25,
                0.55,
                0xe5e7eb
              );
            }
          }
        }
      }
    }

    let dirty = false;
    for (let i = 0; i < this.dustParticles.length; i++) {
      const p = this.dustParticles[i];
      if (!p.active) continue;
      dirty = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        this.dummyObj.position.set(0, -100, 0);
        this.dummyObj.scale.setScalar(0.001);
        this.dummyObj.updateMatrix();
        this.dustMesh.setMatrixAt(i, this.dummyObj.matrix);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = p.age / p.life;
      const s = p.scale * (1 + t * 2.1) * (1 - t * 0.6);
      this.dummyObj.position.set(p.x, p.y, p.z);
      this.dummyObj.scale.setScalar(Math.max(0.01, s));
      this.dummyObj.updateMatrix();
      this.dustMesh.setMatrixAt(i, this.dummyObj.matrix);
    }
    if (dirty) {
      this.dustMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private syncCarsVisuals(dt: number): void {
    const car = this.playerState;
    this.playerModel.root.position.copy(car.pos);
    this.playerModel.root.rotation.y = car.heading;

    const stiff = this.config.setup.suspensionStiffness;
    const dynPitch = THREE.MathUtils.clamp(-car.gLong * (0.042 / stiff), -0.075, 0.075);
    const targetPitch = car.pitchOffset + dynPitch;
    const targetRoll =
      car.bankRoll +
      THREE.MathUtils.clamp(car.gLat * (0.055 / stiff), -0.09, 0.09) +
      car.rollJitter;
    const damp = dt > 0 ? Math.min(1, dt * 13) : 1;
    const nextPitch =
      this.playerModel.bodyTilt.rotation.x +
      (targetPitch - this.playerModel.bodyTilt.rotation.x) * damp;
    const nextRoll =
      this.playerModel.bodyTilt.rotation.z +
      (targetRoll - this.playerModel.bodyTilt.rotation.z) * damp;

    this.playerModel.updateSuspension(
      car.wheelCompressions,
      nextPitch,
      nextRoll,
      car.bounceJitter
    );
    this.playerModel.applyDirtLevel(car.dirtLevel);
    this.playerModel.updateCabinMotion(car.gLat, car.gLong);

    this.playerModel.steeringWheel.rotation.z = car.steerAngle * 3.2;
    this.playerModel.wheelPivots[0].rotation.y = car.steerAngle;
    this.playerModel.wheelPivots[1].rotation.y = car.steerAngle;

    _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
    const vForward = car.vel.dot(_forward);
    const playerWheelRad = CARS[this.currentCarId].wheelRadius ?? WHEEL_RADIUS;
    const wheelRotDelta = (vForward * dt) / playerWheelRad;
    this.playerModel.wheelSpins.forEach((w) => {
      w.rotation.x -= wheelRotDelta;
    });

    const braking = car.brake > 0.1 || car.handbrake > 0.1;
    this.playerModel.brakeLightMat.color.setHex(braking ? 0xff1e1e : 0x550000);
    this.playerModel.brakeLightMat.emissive.setHex(braking ? 0xff1111 : 0x1a0000);
    this.playerModel.brakeLightMat.emissiveIntensity = braking ? 2.4 : 0.3;

    const isJetThrottle = this.currentCarId === 'hyper2000' && car.throttle > 0.25 && this.inGame;
    if (car.flameTimer > 0 || isJetThrottle) {
      if (car.flameTimer > 0) car.flameTimer -= dt;
      const flameBoost = getTunedCarMetrics(
        CARS[this.currentCarId],
        this.config.tuning
      ).exhaustFlameScale;
      const jetMult = isJetThrottle ? 1.25 + car.throttle * 1.15 : 1.0;
      this.playerModel.exhaustFlames.forEach((f) => {
        f.visible = true;
        f.scale.set(
          flameBoost * (isJetThrottle ? 1.15 : 1),
          (0.75 + Math.random() * 0.85) * flameBoost * jetMult,
          flameBoost * (isJetThrottle ? 1.15 : 1)
        );
      });
    } else {
      this.playerModel.exhaustFlames.forEach((f) => {
        f.visible = false;
      });
    }

    // Keep shadow frustum centered on player car
    this.sunLight.position.set(car.pos.x + 80, car.pos.y + 140, car.pos.z + 60);
    this.sunLight.target.position.copy(car.pos);

    // Sync AI rival car
    if (this.config.sessionMode === 'ai') {
      const ai = this.aiState;
      this.aiModel.root.position.copy(ai.pos);
      this.aiModel.root.rotation.y = ai.heading;
      this.aiModel.bodyTilt.rotation.x = ai.pitch;
      this.aiModel.bodyTilt.rotation.z = ai.roll;
      this.aiModel.wheelPivots[0].rotation.y = ai.steerAngle;
      this.aiModel.wheelPivots[1].rotation.y = ai.steerAngle;
      const aiWheelRad = CARS[this.pickAiCarId(this.currentCarId)].wheelRadius ?? WHEEL_RADIUS;
      const aiRotDelta = (ai.speed * dt) / aiWheelRad;
      this.aiModel.wheelSpins.forEach((w) => {
        w.rotation.x -= aiRotDelta;
      });
    }
  }

  private updateCamera(dt: number, now: number): void {
    const car = this.playerState;

    if (!this.inGame) {
      // Auto-orbit gently when user hasn't dragged recently
      if (!this.menuDragging && now - this.menuManualTime > 3500) {
        this.menuOrbitAngle += dt * 0.24;
      }
      if (Math.abs(this.camera.fov - 46) > 0.1) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 46, 8, dt);
        this.camera.updateProjectionMatrix();
      }
      const horizR = Math.cos(this.menuOrbitPitch) * this.menuOrbitDist;
      const heightY = Math.sin(this.menuOrbitPitch) * this.menuOrbitDist;
      const cx = car.pos.x + Math.sin(this.menuOrbitAngle) * horizR;
      const cz = car.pos.z + Math.cos(this.menuOrbitAngle) * horizR;
      this.camera.position.set(cx, car.pos.y + 0.55 + heightY, cz);

      // Offset camera look slightly left on wide screens so the car frames nicely to the right of the menu card
      const desktopShift = window.innerWidth >= 1024 ? 1.15 : 0;
      const camRightX = Math.cos(this.menuOrbitAngle) * desktopShift;
      const camRightZ = -Math.sin(this.menuOrbitAngle) * desktopShift;
      this.camera.lookAt(car.pos.x - camRightX, car.pos.y + 0.72, car.pos.z - camRightZ);
      this.skyDome.mesh.position.copy(this.camera.position);
      return;
    }

    _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
    _right.set(Math.cos(car.heading), 0, -Math.sin(car.heading));

    const speed = car.vel.length();
    const speedKmh = speed * 3.6;
    const lookBack = Boolean(this.keys['KeyB']);

    // Speed-sensitive FOV widening + Mach supersonic rush above 600 km/h
    let baseFov = 60;
    let fovGain = 15;
    if (this.cameraMode === 1) {
      baseFov = 65;
      fovGain = 16;
    } else if (this.cameraMode === 2 || this.cameraMode === 3) {
      baseFov = 64;
      fovGain = 11;
    } else if (this.cameraMode === 4) {
      baseFov = 68;
      fovGain = 14;
    }
    const supersonicFov = speedKmh > 550 ? Math.min(20, (speedKmh - 550) * 0.015) : 0;
    const targetFov = baseFov + Math.min(fovGain, speedKmh * 0.068) + supersonicFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    // Rally gravel shake + high-speed & supersonic vibration
    const isRallyTrack = TRACKS[this.config.trackId].environment === 'rally';
    const rallyShake =
      !car.airborne && (isRallyTrack || !car.onAsphalt) && speed > 4
        ? (Math.sin(now * 0.052) * 0.024 + Math.cos(now * 0.087) * 0.016) *
            Math.min(1.25, speed / 22) +
          car.landingImpact * 0.085
        : 0;
    const machBuzz =
      speedKmh > 1100
        ? Math.sin(now * 0.14) * Math.min(0.032, (speedKmh - 1100) * 0.000045)
        : 0;
    const roadBuzz =
      rallyShake > 0
        ? rallyShake + machBuzz
        : speedKmh > 150
          ? Math.sin(now * 0.055) * Math.min(0.014, (speedKmh - 150) * 0.00011) + machBuzz
          : 0;

    if (lookBack) {
      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_forward, 5.4)
        .addScaledVector(_right, 0);
      _desiredCamPos.y = car.pos.y + 2.05;
      _desiredCamLook.copy(car.pos).addScaledVector(_forward, -8.0);
      _desiredCamLook.y = car.pos.y + 0.85;
      this.camera.position.copy(_desiredCamPos);
      this.camera.lookAt(_desiredCamLook);
    } else if (this.cameraMode === 0) {
      // 0: Dynamic Drift-Tracking Chase Cam
      const driftBlend = THREE.MathUtils.clamp((speed - 6) / 14, 0, 0.55);
      if (speed > 2) {
        _velDir.copy(car.vel).normalize();
        _chaseDir.copy(_forward).lerp(_velDir, driftBlend).normalize();
      } else {
        _chaseDir.copy(_forward);
      }
      const dist = 6.05 + Math.min(0.95, speedKmh * 0.0038);
      const height = 2.25 - Math.min(0.22, speedKmh * 0.0009);

      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_chaseDir, -dist)
        .addScaledVector(_right, -car.gLat * 0.25 + roadBuzz * 0.4);
      _desiredCamPos.y = car.pos.y + height + roadBuzz * 0.75;

      _desiredCamLook.copy(car.pos).addScaledVector(_chaseDir, 6.4);
      _desiredCamLook.y = car.pos.y + 0.92;

      const posFactor = 1 - Math.exp(-10.5 * dt);
      const lookFactor = 1 - Math.exp(-14.5 * dt);
      this.camSmoothPos.lerp(_desiredCamPos, posFactor);
      this.camSmoothLook.lerp(_desiredCamLook, lookFactor);

      this.camera.position.copy(this.camSmoothPos);
      this.camera.lookAt(this.camSmoothLook);
    } else if (this.cameraMode === 1) {
      // 1: Close Action Chase Cam (low Wangan/Touge perspective)
      const driftBlend = THREE.MathUtils.clamp((speed - 6) / 16, 0, 0.42);
      if (speed > 2) {
        _velDir.copy(car.vel).normalize();
        _chaseDir.copy(_forward).lerp(_velDir, driftBlend).normalize();
      } else {
        _chaseDir.copy(_forward);
      }

      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_chaseDir, -4.35)
        .addScaledVector(_right, -car.gLat * 0.18 + roadBuzz * 0.45);
      _desiredCamPos.y = car.pos.y + 1.54 + roadBuzz * 0.85;

      _desiredCamLook.copy(car.pos).addScaledVector(_chaseDir, 7.5);
      _desiredCamLook.y = car.pos.y + 0.86;

      const posFactor = 1 - Math.exp(-13.5 * dt);
      const lookFactor = 1 - Math.exp(-17.0 * dt);
      this.camSmoothPos.lerp(_desiredCamPos, posFactor);
      this.camSmoothLook.lerp(_desiredCamLook, lookFactor);

      this.camera.position.copy(this.camSmoothPos);
      this.camera.lookAt(this.camSmoothLook);
    } else if (this.cameraMode === 2) {
      // 2: Hood Cam (anchored to car's cowl with pitch suspension feel)
      const [hx, hy, hz] = this.playerModel.camAnchors.hood;
      const pitch = this.playerModel.bodyTilt.rotation.x * 0.65;
      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_right, hx + roadBuzz * 0.45)
        .addScaledVector(_forward, -hz);
      _desiredCamPos.y = car.pos.y + hy + roadBuzz * 1.1;

      _desiredCamLook
        .copy(_desiredCamPos)
        .addScaledVector(_forward, 18);
      _desiredCamLook.y += -0.14 + Math.sin(pitch) * 10;

      this.camera.position.copy(_desiredCamPos);
      this.camera.lookAt(_desiredCamLook);
    } else if (this.cameraMode === 3) {
      // 3: Cockpit Cam (driver's eye + look-to-apex yaw + chassis pitch)
      const [cx, cy, cz] = this.playerModel.camAnchors.cockpit;
      const pitch = this.playerModel.bodyTilt.rotation.x * 0.7;
      const targetYaw = THREE.MathUtils.clamp(car.steerAngle * 0.28 + car.gLat * 0.035, -0.18, 0.18);
      this.camHeadYaw = THREE.MathUtils.damp(this.camHeadYaw, targetYaw, 8, dt);

      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_right, cx + roadBuzz * 0.5)
        .addScaledVector(_forward, -cz);
      _desiredCamPos.y = car.pos.y + cy + roadBuzz * 1.15;

      const lookHeading = car.heading + this.camHeadYaw;
      _chaseDir.set(-Math.sin(lookHeading), 0, -Math.cos(lookHeading));
      _desiredCamLook
        .copy(_desiredCamPos)
        .addScaledVector(_chaseDir, 18);
      _desiredCamLook.y += -0.12 + Math.sin(pitch) * 10;

      this.camera.position.copy(_desiredCamPos);
      this.camera.lookAt(_desiredCamLook);
    } else {
      // 4: Bumper Cam (ultra-low tarmac rush)
      const [bx, by, bz] = this.playerModel.camAnchors.bumper;
      _desiredCamPos
        .copy(car.pos)
        .addScaledVector(_right, bx + roadBuzz * 0.45)
        .addScaledVector(_forward, -bz);
      _desiredCamPos.y = car.pos.y + by + roadBuzz * 1.25;

      _desiredCamLook.copy(_desiredCamPos).addScaledVector(_forward, 22);
      _desiredCamLook.y -= 0.08;
      this.camera.position.copy(_desiredCamPos);
      this.camera.lookAt(_desiredCamLook);
    }

    this.skyDome.mesh.position.copy(this.camera.position);
  }

  private getNearbyFestival(): { id: string; label: string; biome: string } | null {
    if (!TRACKS[this.config.trackId].isFreeRoam) return null;
    const px = this.playerState.pos.x;
    const pz = this.playerState.pos.z;
    for (let i = 0; i < HORIZON_FESTIVALS.length; i++) {
      const f = HORIZON_FESTIVALS[i];
      if (Math.hypot(px - f.x, pz - f.z) <= 28) {
        return { id: f.id, label: f.label, biome: f.biome };
      }
    }
    return null;
  }

  private emitTelemetry(now: number, force = false): void {
    if (!this.inGame || (!force && now - this.lastHudEmit < 32)) return;
    this.lastHudEmit = now;

    const car = this.playerState;
    const totalSamples = this.track?.samples.length ?? 480;
    const playerProgress = car.lap + car.closestIdx / totalSamples;
    const aiProgress = this.aiState.lap + this.aiState.sampleFloatIdx / totalSamples;

    const carSpec = CARS[this.config.carId];
    const tuned = getTunedCarMetrics(carSpec, this.config.tuning);

    this.onTelemetry({
      carId: this.config.carId,
      speedKmh: Math.round(car.vel.length() * 3.6),
      gear: car.gear,
      rpm: Math.round(car.rpm),
      maxRpm: tuned.maxRpm,
      turboBar: car.turbo,
      maxBoost: this.config.setup.maxBoost,
      throttle: car.throttle,
      brake: car.brake,
      handbrake: car.handbrake,
      gLat: car.gLat,
      gLong: car.gLong,
      driftAngleDeg: car.driftAngleDeg,
      surface: car.surfaceLabel,
      dirtLevel: car.dirtLevel,
      airborne: car.airborne,
      isPointToPoint: Boolean(TRACKS[this.config.trackId].isPointToPoint),
      isFreeRoam: Boolean(TRACKS[this.config.trackId].isFreeRoam),
      distanceKm: Number((car.distanceMeters / 1000).toFixed(2)),
      stageProgressPct: Math.round(car.stageProgressPct),
      stageFinished: car.stageFinished,
      lap: car.lap,
      currentLapMs: car.stageFinished
        ? (car.lastLapTime ?? now - car.lapStartTime)
        : now - car.lapStartTime,
      lastLapMs: car.lastLapTime,
      bestLapMs: car.bestLapTime,
      deltaMs: car.deltaMs,
      cameraMode: this.cameraMode,
      gearboxMode: this.config.gearboxMode,
      headlightsOn: this.playerModel.headlights.some((l) => l.intensity > 0),
      playerPos: { x: car.pos.x, z: car.pos.z },
      playerHeading: car.heading,
      aiPos:
        this.config.sessionMode === 'ai'
          ? { x: this.aiState.pos.x, z: this.aiState.pos.z }
          : null,
      positionInRace: playerProgress >= aiProgress ? 1 : 2,
      lastJumpMeters: car.lastJumpMeters,
      bestJumpMeters: car.bestJumpMeters,
      speedTrapKmh: car.speedTrapKmh,
      washFlash: car.washedAt > 0 && now - car.washedAt < 3200,
      nearbyFestival: this.getNearbyFestival(),
      dragStatus: car.dragStatus,
      dragZeroToHundredMs: car.dragZeroToHundredMs,
      dragQuarterMs: car.dragQuarterMs,
      dragHalfMs: car.dragHalfMs,
      dragMileMs: car.dragMileMs,
      dragRunMs: car.dragRunMs,
      dragVmaxKmh: car.dragVmaxKmh,
      discoveredEggsCount: this.discoveredEggs.size,
      totalEggsCount: HORIZON_EASTER_EGGS.length,
      newlyDiscoveredEgg:
        now < this.eggToastUntil ? this.lastDiscoveredEggLabel : null,
    });
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (syncState === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public setBindings(next: ControlBindings): void {
    this.bindings = next;
    if (!next.mobileControls) {
      this.resetTouchInput();
    }
  }

  public setTouchInput(
    patch: Partial<{
      throttle: number;
      brake: number;
      steer: number;
      handbrake: number;
      steerActive: boolean;
    }>
  ): void {
    Object.assign(this.touchInput, patch);
  }

  public resetTouchInput(): void {
    this.touchInput.throttle = 0;
    this.touchInput.brake = 0;
    this.touchInput.steer = 0;
    this.touchInput.handbrake = 0;
    this.touchInput.steerActive = false;
  }

  public triggerAction(action: KeyAction): void {
    this.triggerDiscreteAction(action);
  }

  private triggerDiscreteAction(action: KeyAction): void {
    if (!this.inGame) return;
    if (action === 'pause') {
      this.onPauseToggle();
      return;
    }
    if (action === 'mapToggle') {
      this.onMapToggle?.();
      return;
    }
    if (action === 'festival') {
      this.onFestivalOpen?.();
      return;
    }
    if (action === 'radioNext') {
      this.onRadioNextStation?.();
      return;
    }
    if (action === 'radioTrack') {
      this.onRadioNextTrack?.();
      return;
    }
    if (this.paused) return;

    const audioCallbacks = {
      onBov: () => this.audio.playBOV(true, this.config.soundEnabled),
      onImpact: () => {},
    };

    if (action === 'camera') {
      this.cycleCamera();
    } else if (action === 'reset') {
      this.resetCar();
    } else if (action === 'headlights') {
      this.config.headlightsOn = !this.config.headlightsOn;
      this.playerModel.setHeadlightsEnabled(this.config.headlightsOn);
    } else if (action === 'gearboxToggle') {
      this.config.gearboxMode = this.config.gearboxMode === 'auto' ? 'manual' : 'auto';
    } else if (action === 'hudToggle') {
      this.onHudToggle?.();
    } else if (action === 'shiftUp' && this.config.gearboxMode === 'manual') {
      shiftCarGear(this.playerState, 1, audioCallbacks);
    } else if (action === 'shiftDown' && this.config.gearboxMode === 'manual') {
      shiftCarGear(this.playerState, -1, audioCallbacks);
    }
  }

  private pollGamepadDiscreteActions(): void {
    if (!this.inGame || typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads());
    const buttonActions: GamepadButtonAction[] = [
      'pause',
      'camera',
      'reset',
      'headlights',
      'gearboxToggle',
      'hudToggle',
      'mapToggle',
      'festival',
      'radioNext',
      'radioTrack',
      'shiftUp',
      'shiftDown',
    ];
    for (const action of buttonActions) {
      const pressed = isButtonPressed(this.bindings.buttons[action], pads);
      const prev = Boolean(this.prevPadButtons[action]);
      this.prevPadButtons[action] = pressed;
      if (pressed && !prev) {
        this.triggerDiscreteAction(action);
      }
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.pollGamepadDiscreteActions();

    if (this.inGame && !this.paused && this.track) {
      const carSpec = CARS[this.config.carId];
      const trackDef = TRACKS[this.config.trackId];
      const trackEnv = trackDef.environment;
      const isHighway = trackEnv === 'highway';
      const isRally = trackEnv === 'rally';
      const isPointToPoint = Boolean(trackDef.isPointToPoint);
      const isFreeRoam = Boolean(trackDef.isFreeRoam);
      const rawInput = sampleDriverInput(this.bindings, this.keys);
      const driverInput: DriverInput = this.bindings.mobileControls
        ? {
            throttle: Math.max(rawInput.throttle, this.touchInput.throttle),
            brake: Math.max(rawInput.brake, this.touchInput.brake),
            steer: this.touchInput.steerActive
              ? THREE.MathUtils.clamp(
                  this.touchInput.steer * this.bindings.mobileSteerSensitivity,
                  -1,
                  1
                )
              : rawInput.steer,
            handbrake: Math.max(rawInput.handbrake, this.touchInput.handbrake),
            isAnalogSteer: this.touchInput.steerActive ? true : rawInput.isAnalogSteer,
          }
        : rawInput;
      const curSpeed = this.playerState.vel.length();
      const subSteps = curSpeed > 260 ? 14 : curSpeed > 130 ? 10 : curSpeed > 70 ? 6 : 4;
      const subDt = dt / subSteps;
      const audioCallbacks = {
        onBov: () => this.audio.playBOV(this.inGame && !this.paused, this.config.soundEnabled),
        onImpact: (intensity: number) => {
          this.audio.playImpact(intensity, this.inGame && !this.paused, this.config.soundEnabled);
        },
      };

      for (let i = 0; i < subSteps; i++) {
        stepPlayerPhysics(
          this.playerState,
          driverInput,
          carSpec,
          this.config.gearboxMode,
          this.config.setup,
          this.config.tuning,
          this.track.samples,
          this.track.roadHalfWidth,
          this.track.barrierDist,
          isHighway,
          isRally,
          isPointToPoint,
          isFreeRoam,
          subDt,
          audioCallbacks,
          this.track.colliders
        );
      }

      if (this.traffic) {
        this.traffic.step(this.playerState, this.track.samples, dt, (intensity) =>
          audioCallbacks.onImpact(intensity)
        );
      }

      if (this.config.sessionMode === 'ai') {
        stepAIRival(this.aiState, this.track.samples, isHighway, isPointToPoint, dt);
      }

      if (isFreeRoam) {
        for (let i = 0; i < HORIZON_EASTER_EGGS.length; i++) {
          const egg = HORIZON_EASTER_EGGS[i];
          if (!this.discoveredEggs.has(egg.id)) {
            const dist = Math.hypot(
              this.playerState.pos.x - egg.x,
              this.playerState.pos.z - egg.z
            );
            if (dist <= 20) {
              this.discoveredEggs.add(egg.id);
              this.lastDiscoveredEggLabel = egg.label;
              this.eggToastUntil = now + 4500;
              this.audio.playEasterEggChime(this.config.soundEnabled);
            }
          }
        }
      }

      this.track.update?.(dt);
      this.syncCarsVisuals(dt);
      this.updateDustParticles(dt);
      const tuned = getTunedCarMetrics(carSpec, this.config.tuning);
      this.audio.update(
        true,
        this.config.soundEnabled,
        this.playerState.rpm,
        this.playerState.throttle,
        this.playerState.turbo,
        this.playerState.airborne ? 0 : this.playerState.slip,
        this.playerState.offTrackSpeed,
        tuned.effectiveEngineType,
        this.config.tuning.exhaustType,
        this.config.tuning.forcedInduction
      );
      this.emitTelemetry(now);
    } else {
      this.track?.update?.(dt * 0.65);
      const idleSpec = CARS[this.config.carId];
      const idleTuned = getTunedCarMetrics(idleSpec, this.config.tuning);
      this.audio.update(
        false,
        this.config.soundEnabled,
        idleSpec.idleRpm,
        0,
        0,
        0,
        0,
        idleTuned.effectiveEngineType,
        this.config.tuning.exhaustType,
        this.config.tuning.forcedInduction
      );
    }

    this.skyDome.uniforms.uTime.value = now * 0.001;
    this.updateCamera(dt, now);
    if (this.composer && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.scheduleNextTick();
  }

  private handlePointerDown = (e: PointerEvent) => {
    if (this.inGame) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, input, select, a, section')) return;
    this.menuDragging = true;
    this.menuDragLastX = e.clientX;
    this.menuDragLastY = e.clientY;
    this.menuManualTime = performance.now();
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.menuDragging || this.inGame) return;
    const dx = e.clientX - this.menuDragLastX;
    const dy = e.clientY - this.menuDragLastY;
    this.menuDragLastX = e.clientX;
    this.menuDragLastY = e.clientY;
    this.menuOrbitAngle -= dx * 0.0085;
    this.menuOrbitPitch = THREE.MathUtils.clamp(this.menuOrbitPitch + dy * 0.006, 0.08, 0.72);
    this.menuManualTime = performance.now();
  };

  private handlePointerUp = () => {
    this.menuDragging = false;
  };

  private handleWheel = (e: WheelEvent) => {
    if (this.inGame) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('section')) return;
    this.menuOrbitDist = THREE.MathUtils.clamp(this.menuOrbitDist + e.deltaY * 0.004, 4.2, 9.2);
    this.menuManualTime = performance.now();
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (!this.inGame || e.repeat) return;

    const discreteActions: KeyAction[] = [
      'pause',
      'camera',
      'reset',
      'headlights',
      'gearboxToggle',
      'hudToggle',
      'mapToggle',
      'festival',
      'radioNext',
      'radioTrack',
      'shiftUp',
      'shiftDown',
    ];
    for (const action of discreteActions) {
      if (this.bindings.keys[action].includes(e.code)) {
        this.triggerDiscreteAction(action);
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(w, h);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('wheel', this.handleWheel);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.traffic?.dispose();
    this.track?.dispose();
    this.skyDome.dispose();
    this.playerModel.dispose();
    this.aiModel.dispose();
    this.dustMesh.geometry.dispose();
    (this.dustMesh.material as THREE.Material).dispose();
    this.composer?.dispose();
    this.composerTarget?.dispose();
    this.envRT.dispose();
    this.audio.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
