import { useEffect, useRef } from 'react';
import type { MinimapTrackData } from '../types/racing';
import { getHorizonTerrainRaster } from '../utils/horizonMapCanvas';

interface MinimapCanvasProps {
  trackData: MinimapTrackData | null;
  playerPos: { x: number; z: number };
  playerHeading: number;
  aiPos: { x: number; z: number } | null;
  onOpenWorldMap?: () => void;
}

export function MinimapCanvas({
  trackData,
  playerPos,
  playerHeading,
  aiPos,
  onOpenWorldMap,
}: MinimapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !trackData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 184;
    const raster = getHorizonTerrainRaster(trackData);

    ctx.clearRect(0, 0, size, size);

    if (trackData.isFreeRoam) {
      // Dynamic FH4-style moving & rotating local radar (~460 m ahead, ~340 m behind)
      const cx = size * 0.5;
      const cy = size * 0.62;
      const pxPerMeter = 0.175;

      ctx.save();
      // Circular-rounded radar clip
      ctx.beginPath();
      ctx.roundRect(2, 2, size - 4, size - 4, 10);
      ctx.clip();

      ctx.fillStyle = '#141920';
      ctx.fillRect(0, 0, size, size);

      // Transform world space into heading-up player-centered radar space
      ctx.translate(cx, cy);
      ctx.rotate(playerHeading);
      ctx.translate(-playerPos.x * pxPerMeter, -playerPos.z * pxPerMeter);

      // Draw true-color terrain raster aligned to padded world coordinates
      const rx = raster.minX * pxPerMeter;
      const ry = raster.minZ * pxPerMeter;
      const rw = raster.span * pxPerMeter;
      ctx.drawImage(raster.canvas, rx, ry, rw, rw);

      // Subtle atmospheric dim on terrain so roads stay super legible
      ctx.fillStyle = 'rgba(8, 12, 18, 0.14)';
      ctx.fillRect(rx, ry, rw, rw);

      const toX = (wx: number) => wx * pxPerMeter;
      const toY = (wz: number) => wz * pxPerMeter;

      // Secondary gravel road
      if (trackData.secondaryPoints && trackData.secondaryPoints.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#d99b52';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        trackData.secondaryPoints.forEach((pt, i) => {
          const x = toX(pt.x);
          const y = toY(pt.z);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Extra asphalt streets & gravel trails
      if (trackData.extraPaths && trackData.extraPaths.length > 0) {
        trackData.extraPaths.forEach((extra) => {
          if (extra.points.length < 2) return;
          ctx.save();
          if (extra.kind === 'gravel') {
            ctx.strokeStyle = '#d99b52';
            ctx.lineWidth = 2.3;
            ctx.setLineDash([3, 3]);
          } else if (extra.kind === 'crosscountry') {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([4, 2]);
          } else {
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 3.2;
          }
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          extra.points.forEach((pt, i) => {
            const x = toX(pt.x);
            const y = toY(pt.z);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.restore();
        });
      }

      // Main ring highway
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      trackData.points.forEach((pt, i) => {
        const x = toX(pt.x);
        const y = toY(pt.z);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();

      // Inner dark asphalt centerline on main ring for road depth
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Strefa Drag 3.1 km strip
      if (trackData.dragZonePos) {
        const dx = toX(trackData.dragZonePos.x);
        const yS = toY(trackData.dragZonePos.startZ);
        const yF = toY(trackData.dragZonePos.finishZ);
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5.4;
        ctx.beginPath();
        ctx.moveTo(dx, yS + 4);
        ctx.lineTo(dx, yF - 6);
        ctx.stroke();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.restore();
      }

      // Ramps
      if (trackData.ramps) {
        trackData.ramps.forEach((rmp) => {
          ctx.save();
          ctx.translate(toX(rmp.x), toY(rmp.z));
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = '#f472b6';
          ctx.fillRect(-2.6, -2.6, 5.2, 5.2);
          ctx.restore();
        });
      }

      // Parking badges
      if (trackData.parkingZones) {
        trackData.parkingZones.forEach((pz) => {
          const x = toX(pz.x);
          const y = toY(pz.z);
          ctx.fillStyle = '#2563eb';
          ctx.beginPath();
          ctx.arc(x, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      // Helper for upright rotated POI badges
      const drawBadge = (wx: number, wz: number, bg: string, letter: string, r = 6.8) => {
        const bx = toX(wx);
        const by = toY(wz);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-playerHeading);
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, 0, 0.5);
        ctx.restore();
      };

      if (trackData.dragZonePos) {
        drawBadge(trackData.dragZonePos.x, trackData.dragZonePos.startZ, '#f59e0b', 'DR', 7);
      }
      if (trackData.testZonePos) drawBadge(trackData.testZonePos.x, trackData.testZonePos.z, '#06b6d4', 'T');
      if (trackData.edinburghPos) drawBadge(trackData.edinburghPos.x, trackData.edinburghPos.z, '#d97706', 'E');
      if (trackData.londonPos) drawBadge(trackData.londonPos.x, trackData.londonPos.z, '#6366f1', 'L');
      if (trackData.lublinPos) drawBadge(trackData.lublinPos.x, trackData.lublinPos.z, '#e11d48', 'LU');
      if (trackData.losAngelesPos) drawBadge(trackData.losAngelesPos.x, trackData.losAngelesPos.z, '#f97316', 'LA');
      if (trackData.lakePos) drawBadge(trackData.lakePos.x, trackData.lakePos.z, '#0284c7', 'J');
      if (trackData.sandyShoresPos) drawBadge(trackData.sandyShoresPos.x, trackData.sandyShoresPos.z, '#f59e0b', 'S');
      if (trackData.dzbeninPos) drawBadge(trackData.dzbeninPos.x, trackData.dzbeninPos.z, '#10b981', 'D');
      if (trackData.arequipaPos) drawBadge(trackData.arequipaPos.x, trackData.arequipaPos.z, '#e11d48', 'A');
      if (trackData.volcanoPos) drawBadge(trackData.volcanoPos.x, trackData.volcanoPos.z, '#dc2626', 'W');
      if (trackData.canyonPos) drawBadge(trackData.canyonPos.x, trackData.canyonPos.z, '#c2410c', 'K');
      if (trackData.mountainsPos) drawBadge(trackData.mountainsPos.x, trackData.mountainsPos.z, '#475569', 'G');
      if (trackData.mountainCityPos) drawBadge(trackData.mountainCityPos.x, trackData.mountainCityPos.z, '#0ea5e9', 'MG');
      if (trackData.moscowPos) drawBadge(trackData.moscowPos.x, trackData.moscowPos.z, '#dc2626', 'M');
      if (trackData.tokyoPos) drawBadge(trackData.tokyoPos.x, trackData.tokyoPos.z, '#ec4899', 'TK');
      if (trackData.gdanskPos) drawBadge(trackData.gdanskPos.x, trackData.gdanskPos.z, '#0ea5e9', 'GD');

      // All 12 Horizon Festival Outposts
      if (trackData.festivals) {
        trackData.festivals.forEach((f) => {
          drawBadge(f.x, f.z, '#db2777', 'H', 7.2);
        });
      }

      // AI Rival dot
      if (aiPos) {
        const ax = toX(aiPos.x);
        const ay = toY(aiPos.z);
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111317';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.restore();

      // Nearest out-of-view Festival compass pointer on radar edge
      if (trackData.festivals && trackData.festivals.length > 0) {
        let nearestDist = Infinity;
        let nearestFest = trackData.festivals[0];
        for (const f of trackData.festivals) {
          const d = Math.hypot(f.x - playerPos.x, f.z - playerPos.z);
          if (d < nearestDist) {
            nearestDist = d;
            nearestFest = f;
          }
        }
        if (nearestDist > 360) {
          const dx = nearestFest.x - playerPos.x;
          const dz = nearestFest.z - playerPos.z;
          const c = Math.cos(playerHeading);
          const s = Math.sin(playerHeading);
          const rx = dx * c - dz * s;
          const ry = dx * s + dz * c;
          const len = Math.hypot(rx, ry) || 1;
          const edgeR = 76;
          const ex = Math.max(14, Math.min(size - 14, cx + (rx / len) * edgeR));
          const ey = Math.max(14, Math.min(size - 14, cy + (ry / len) * edgeR));
          ctx.fillStyle = '#ec4899';
          ctx.beginPath();
          ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 7px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('H', ex, ey + 0.5);
        }
      }

      // North indicator badge around top rim
      const nx = cx + Math.sin(playerHeading) * 78;
      const ny = cy - Math.cos(playerHeading) * 78;
      if (nx > 10 && nx < size - 10 && ny > 10 && ny < size - 10) {
        ctx.fillStyle = 'rgba(12, 15, 21, 0.85)';
        ctx.beginPath();
        ctx.arc(nx, ny, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5c400';
        ctx.font = '700 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('N', nx, ny + 0.5);
      }

      // Fixed UP-pointing Player Arrow at radar anchor
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(5.8, 6);
      ctx.lineTo(0, 3.2);
      ctx.lineTo(-5.8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Closed circuit / OES full-track tactical minimap
      const pad = 16;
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

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(2, 2, size - 4, size - 4, 10);
      ctx.clip();
      ctx.drawImage(raster.canvas, 0, 0, size, size);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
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

      ctx.strokeStyle = trackData.isPointToPoint ? '#22c55e' : '#f5c400';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(toMapX(trackData.startLine.x1), toMapY(trackData.startLine.z1));
      ctx.lineTo(toMapX(trackData.startLine.x2), toMapY(trackData.startLine.z2));
      ctx.stroke();

      if (trackData.finishLine) {
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(toMapX(trackData.finishLine.x1), toMapY(trackData.finishLine.z1));
        ctx.lineTo(toMapX(trackData.finishLine.x2), toMapY(trackData.finishLine.z2));
        ctx.stroke();
      }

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
      ctx.restore();
    }
  }, [trackData, playerPos, playerHeading, aiPos]);

  return (
    <div
      onClick={onOpenWorldMap}
      role={onOpenWorldMap ? 'button' : undefined}
      tabIndex={onOpenWorldMap ? 0 : undefined}
      onKeyDown={(e) => {
        if (onOpenWorldMap && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpenWorldMap();
        }
      }}
      title={onOpenWorldMap ? 'Otwórz pełną mapę świata [M]' : undefined}
      className={`bg-[#0c0f15]/92 border border-white/15 rounded-xl p-1.5 shadow-lg ${
        onOpenWorldMap ? 'cursor-pointer hover:border-white/35 transition-colors' : ''
      }`}
    >
      <canvas ref={canvasRef} width={184} height={184} className="block rounded-lg" />
    </div>
  );
}
