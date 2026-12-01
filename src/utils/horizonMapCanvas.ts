import { freeRoamMapColorAt } from '../engine/tracks';
import type { MinimapTrackData } from '../types/racing';

export interface CachedTerrainRaster {
  canvas: HTMLCanvasElement;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  span: number;
}

let cachedKey = '';
let cachedRaster: CachedTerrainRaster | null = null;

export function getPaddedWorldBounds(trackData: MinimapTrackData): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  span: number;
} {
  const pad = trackData.isFreeRoam ? 750 : 90;
  const rawMinX = trackData.minX - pad;
  const rawMaxX = trackData.maxX + pad;
  const rawMinZ = trackData.minZ - pad;
  const rawMaxZ = trackData.maxZ + pad;
  const cx = (rawMinX + rawMaxX) * 0.5;
  const cz = (rawMinZ + rawMaxZ) * 0.5;
  const span = Math.max(rawMaxX - rawMinX, rawMaxZ - rawMinZ, 1);
  return {
    minX: cx - span * 0.5,
    maxX: cx + span * 0.5,
    minZ: cz - span * 0.5,
    maxZ: cz + span * 0.5,
    span,
  };
}

export function getHorizonTerrainRaster(trackData: MinimapTrackData): CachedTerrainRaster {
  const bounds = getPaddedWorldBounds(trackData);
  const key = `${trackData.trackId}:${Math.round(bounds.minX)}:${Math.round(bounds.span)}`;
  if (cachedRaster && cachedKey === key) {
    return cachedRaster;
  }

  const res = 560;
  const canvas = document.createElement('canvas');
  canvas.width = res;
  canvas.height = res;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(res, res);
  const data = img.data;

  if (trackData.isFreeRoam) {
    for (let py = 0; py < res; py++) {
      const wz = bounds.minZ + (py / (res - 1)) * bounds.span;
      for (let px = 0; px < res; px++) {
        const wx = bounds.minX + (px / (res - 1)) * bounds.span;
        const [r, g, b] = freeRoamMapColorAt(wx, wz, true);
        const idx = (py * res + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  } else {
    // Crisp dark topographic backdrop for closed circuits & rally stages
    const grad = ctx.createRadialGradient(res * 0.5, res * 0.5, res * 0.1, res * 0.5, res * 0.5, res * 0.65);
    grad.addColorStop(0, trackData.trackId === 'baja' ? '#58442a' : trackData.trackId === 'rally' || trackData.trackId === 'forest' ? '#2c3d29' : '#1b222e');
    grad.addColorStop(1, '#10141c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, res, res);
  }

  cachedKey = key;
  cachedRaster = {
    canvas,
    ...bounds,
  };
  return cachedRaster;
}
