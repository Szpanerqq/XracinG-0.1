import { useEffect, useRef } from 'react';
import type { MinimapTrackData } from '../types/racing';

interface MinimapCanvasProps {
  trackData: MinimapTrackData | null;
  playerPos: { x: number; z: number };
  playerHeading: number;
  aiPos: { x: number; z: number } | null;
}

export function MinimapCanvas({
  trackData,
  playerPos,
  playerHeading,
  aiPos,
}: MinimapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !trackData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 168;
    const pad = 18;
    const span = Math.max(
      trackData.maxX - trackData.minX,
      trackData.maxZ - trackData.minZ,
      1
    );
    const scale = (size - pad * 2) / span;
    const offsetX =
      pad + (size - pad * 2 - (trackData.maxX - trackData.minX) * scale) * 0.5;
    const offsetY =
      pad + (size - pad * 2 - (trackData.maxZ - trackData.minZ) * scale) * 0.5;

    const toMapX = (wx: number) => offsetX + (wx - trackData.minX) * scale;
    const toMapY = (wz: number) => offsetY + (wz - trackData.minZ) * scale;

    ctx.clearRect(0, 0, size, size);

    // Secondary cross-country gravel road (Free Roam)
    if (trackData.secondaryPoints && trackData.secondaryPoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 160, 91, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      trackData.secondaryPoints.forEach((pt, i) => {
        const mx = toMapX(pt.x);
        const my = toMapY(pt.z);
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Track outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    trackData.points.forEach((pt, i) => {
      const mx = toMapX(pt.x);
      const my = toMapY(pt.z);
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    if (!trackData.isPointToPoint) {
      ctx.closePath();
    }
    ctx.stroke();

    // Horizon Festival Hub badge
    if (trackData.hubPos) {
      const hx = toMapX(trackData.hubPos.x);
      const hy = toMapY(trackData.hubPos.z);
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', hx, hy + 0.5);
    }

    // Start line tick
    if (!trackData.isFreeRoam) {
      ctx.strokeStyle = trackData.isPointToPoint ? '#22c55e' : '#f5c400';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(toMapX(trackData.startLine.x1), toMapY(trackData.startLine.z1));
      ctx.lineTo(toMapX(trackData.startLine.x2), toMapY(trackData.startLine.z2));
      ctx.stroke();
    }

    // Finish line tick (point-to-point stages)
    if (trackData.finishLine) {
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(toMapX(trackData.finishLine.x1), toMapY(trackData.finishLine.z1));
      ctx.lineTo(toMapX(trackData.finishLine.x2), toMapY(trackData.finishLine.z2));
      ctx.stroke();
    }

    // AI Rival dot
    if (aiPos) {
      const ax = toMapX(aiPos.x);
      const ay = toMapY(aiPos.z);
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath();
      ctx.arc(ax, ay, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111317';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Player marker with directional nose
    const px = toMapX(playerPos.x);
    const py = toMapY(playerPos.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerHeading);
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(4.5, 4.5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [trackData, playerPos, playerHeading, aiPos]);

  return (
    <div className="bg-[#0c0f15]/90 border border-white/12 rounded-lg p-1.5 shadow-lg">
      <canvas ref={canvasRef} width={168} height={168} className="block" />
    </div>
  );
}
