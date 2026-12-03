export type KeyAction =
  | 'throttle'
  | 'brake'
  | 'steerLeft'
  | 'steerRight'
  | 'handbrake'
  | 'shiftUp'
  | 'shiftDown'
  | 'camera'
  | 'gearboxToggle'
  | 'headlights'
  | 'reset'
  | 'hudToggle'
  | 'mapToggle'
  | 'festival'
  | 'radioNext'
  | 'radioTrack'
  | 'pause';

export type GamepadButtonAction =
  | 'handbrake'
  | 'shiftUp'
  | 'shiftDown'
  | 'camera'
  | 'gearboxToggle'
  | 'headlights'
  | 'reset'
  | 'hudToggle'
  | 'mapToggle'
  | 'festival'
  | 'radioNext'
  | 'radioTrack'
  | 'pause';

export type AxisAction = 'steer' | 'throttle' | 'brake' | 'handbrake';

export interface AxisBinding {
  gamepadIndex: number;
  axisIndex: number;
  restValue: number;
  activeValue: number;
  inverted?: boolean;
}

export interface ButtonBinding {
  gamepadIndex: number;
  buttonIndex: number;
}

export interface ControlBindings {
  keys: Record<KeyAction, string[]>;
  axes: {
    steer: AxisBinding | null;
    throttle: AxisBinding | null;
    brake: AxisBinding | null;
    handbrake: AxisBinding | null;
  };
  buttons: Partial<Record<GamepadButtonAction, ButtonBinding>>;
  wheelDeadzone: number; // 0.00 - 0.15
  wheelGamma: number; // 0.6 - 2.0
  wheelSensitivity: number; // 0.6 - 1.5
  mobileControls: boolean;
  mobileSteerSensitivity: number; // 0.7 - 1.5
}

export interface DriverInput {
  throttle: number;
  brake: number;
  steer: number; // +1 left, -1 right
  handbrake: number;
  isAnalogSteer: boolean;
}

export interface ConnectedGamepadInfo {
  index: number;
  id: string;
  axesCount: number;
  buttonsCount: number;
}

const STORAGE_KEY = 'xracing_controls_v1';

export function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const hasTouch = (navigator.maxTouchPoints ?? 0) > 0;
  return (coarse || hasTouch) && Math.min(window.innerWidth, window.innerHeight) <= 950;
}

export function cloneDefaultBindings(): ControlBindings {
  return {
    keys: {
      throttle: ['KeyW', 'ArrowUp'],
      brake: ['KeyS', 'ArrowDown'],
      steerLeft: ['KeyA', 'ArrowLeft'],
      steerRight: ['KeyD', 'ArrowRight'],
      handbrake: ['Space'],
      shiftUp: ['KeyE'],
      shiftDown: ['KeyQ'],
      camera: ['KeyC'],
      gearboxToggle: ['KeyG'],
      headlights: ['KeyL'],
      reset: ['KeyR'],
      hudToggle: ['KeyH'],
      mapToggle: ['KeyM'],
      festival: ['KeyF'],
      radioNext: ['KeyN'],
      radioTrack: ['KeyK'],
      pause: ['Escape'],
    },
    axes: {
      steer: null,
      throttle: null,
      brake: null,
      handbrake: null,
    },
    buttons: {},
    wheelDeadzone: 0.02,
    wheelGamma: 1.0,
    wheelSensitivity: 1.0,
    mobileControls: detectTouchDevice(),
    mobileSteerSensitivity: 1.0,
  };
}

export function loadControlBindings(): ControlBindings {
  const defaults = cloneDefaultBindings();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ControlBindings>;
    return {
      keys: { ...defaults.keys, ...(parsed.keys ?? {}) },
      axes: { ...defaults.axes, ...(parsed.axes ?? {}) },
      buttons: { ...defaults.buttons, ...(parsed.buttons ?? {}) },
      wheelDeadzone:
        typeof parsed.wheelDeadzone === 'number'
          ? parsed.wheelDeadzone
          : defaults.wheelDeadzone,
      wheelGamma:
        typeof parsed.wheelGamma === 'number'
          ? parsed.wheelGamma
          : defaults.wheelGamma,
      wheelSensitivity:
        typeof parsed.wheelSensitivity === 'number'
          ? parsed.wheelSensitivity
          : defaults.wheelSensitivity,
      mobileControls:
        typeof parsed.mobileControls === 'boolean'
          ? parsed.mobileControls
          : defaults.mobileControls,
      mobileSteerSensitivity:
        typeof parsed.mobileSteerSensitivity === 'number'
          ? parsed.mobileSteerSensitivity
          : defaults.mobileSteerSensitivity,
    };
  } catch {
    return defaults;
  }
}

export function saveControlBindings(bindings: ControlBindings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatKeyCode(code: string): string {
  if (!code) return '---';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Space: 'SPACJA',
    Escape: 'ESC',
    ShiftLeft: 'L-SHIFT',
    ShiftRight: 'R-SHIFT',
    ControlLeft: 'L-CTRL',
    ControlRight: 'R-CTRL',
    Enter: 'ENTER',
  };
  return map[code] ?? code;
}

export function getConnectedGamepads(): ConnectedGamepadInfo[] {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return [];
  const pads = navigator.getGamepads();
  const list: ConnectedGamepadInfo[] = [];
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    if (p && p.connected) {
      list.push({
        index: p.index,
        id: p.id,
        axesCount: p.axes.length,
        buttonsCount: p.buttons.length,
      });
    }
  }
  return list;
}

export function applyDefaultGamepadLayout(
  bindings: ControlBindings,
  pad: ConnectedGamepadInfo
): ControlBindings {
  // Standard wheel / controller heuristic:
  // Axis 0 is almost universally steering wheel X-axis.
  // For standard gamepads (buttons >= 12), buttons 7/6 are RT/LT, or on wheels axes 1/2/3/5 vary,
  // so we pre-assign Axis 0 for steering and common paddle buttons while keeping pedal binding 1-click.
  const next: ControlBindings = {
    ...bindings,
    axes: {
      ...bindings.axes,
      steer: {
        gamepadIndex: pad.index,
        axisIndex: 0,
        restValue: 0,
        activeValue: 1,
        inverted: false,
      },
    },
    buttons: {
      ...bindings.buttons,
      shiftDown: bindings.buttons.shiftDown ?? { gamepadIndex: pad.index, buttonIndex: 4 },
      shiftUp: bindings.buttons.shiftUp ?? { gamepadIndex: pad.index, buttonIndex: 5 },
      handbrake: bindings.buttons.handbrake ?? { gamepadIndex: pad.index, buttonIndex: 1 },
      camera: bindings.buttons.camera ?? { gamepadIndex: pad.index, buttonIndex: 3 },
    },
  };
  return next;
}

export function readSteeringAxis(
  binding: AxisBinding | null,
  pads: (Gamepad | null)[],
  deadzone: number,
  gamma: number,
  sensitivity: number
): number | null {
  if (!binding) return null;
  const pad = pads[binding.gamepadIndex];
  if (!pad || !pad.connected) return null;
  const raw = pad.axes[binding.axisIndex];
  if (typeof raw !== 'number') return null;

  let val = raw - binding.restValue;
  if (binding.inverted) val = -val;
  const abs = Math.abs(val);
  if (abs <= deadzone) return 0;

  const norm = Math.min(1, (abs - deadzone) / Math.max(0.05, 1 - deadzone));
  const curved = Math.pow(norm, gamma) * sensitivity;
  // In Three.js car heading: +steer turns LEFT, -steer turns RIGHT.
  // Standard wheel / stick left is negative (-1), right is positive (+1), so negate raw value.
  return Math.max(-1, Math.min(1, -Math.sign(val) * curved));
}

export function readPedalAxis(
  binding: AxisBinding | null,
  pads: (Gamepad | null)[]
): number {
  if (!binding) return 0;
  const pad = pads[binding.gamepadIndex];
  if (!pad || !pad.connected) return 0;
  const raw = pad.axes[binding.axisIndex];
  if (typeof raw !== 'number') return 0;

  const span = binding.activeValue - binding.restValue;
  if (Math.abs(span) < 0.05) return 0;
  const progress = (raw - binding.restValue) / span;
  // Small 2% pedal deadzone to avoid brake drag
  if (progress < 0.02) return 0;
  return Math.min(1, progress);
}

export function isButtonPressed(
  binding: ButtonBinding | undefined,
  pads: (Gamepad | null)[]
): boolean {
  if (!binding) return false;
  const pad = pads[binding.gamepadIndex];
  if (!pad || !pad.connected) return false;
  const btn = pad.buttons[binding.buttonIndex];
  return Boolean(btn && (btn.pressed || btn.value > 0.5));
}

export function sampleDriverInput(
  bindings: ControlBindings,
  pressedKeys: Record<string, boolean>
): DriverInput {
  const isKeyAction = (action: KeyAction) =>
    bindings.keys[action].some((code) => Boolean(pressedKeys[code]));

  const pads =
    typeof navigator !== 'undefined' && navigator.getGamepads
      ? Array.from(navigator.getGamepads())
      : [];

  const keyThrottle = isKeyAction('throttle') ? 1 : 0;
  const keyBrake = isKeyAction('brake') ? 1 : 0;
  const keyHandbrake = isKeyAction('handbrake') ? 1 : 0;
  const keySteer =
    (isKeyAction('steerLeft') ? 1 : 0) - (isKeyAction('steerRight') ? 1 : 0);

  const axisThrottle = readPedalAxis(bindings.axes.throttle, pads);
  const axisBrake = readPedalAxis(bindings.axes.brake, pads);
  const axisHandbrake = readPedalAxis(bindings.axes.handbrake, pads);
  const btnHandbrake = isButtonPressed(bindings.buttons.handbrake, pads) ? 1 : 0;

  const axisSteer = readSteeringAxis(
    bindings.axes.steer,
    pads,
    bindings.wheelDeadzone,
    bindings.wheelGamma,
    bindings.wheelSensitivity
  );

  // Also check standard gamepad triggers (buttons 7/6) if pedals aren't explicitly mapped as axes
  let triggerThrottle = 0;
  let triggerBrake = 0;
  if (!bindings.axes.throttle && !bindings.axes.brake && pads.length > 0) {
    const firstPad = pads.find((p) => p && p.connected);
    if (firstPad && firstPad.mapping === 'standard') {
      triggerThrottle = firstPad.buttons[7]?.value ?? 0;
      triggerBrake = firstPad.buttons[6]?.value ?? 0;
    }
  }

  const useAnalogSteer = axisSteer !== null && keySteer === 0;
  const steer = useAnalogSteer ? axisSteer! : keySteer;

  return {
    throttle: Math.max(keyThrottle, axisThrottle, triggerThrottle),
    brake: Math.max(keyBrake, axisBrake, triggerBrake),
    steer,
    handbrake: Math.max(keyHandbrake, axisHandbrake, btnHandbrake),
    isAnalogSteer: useAnalogSteer,
  };
}
