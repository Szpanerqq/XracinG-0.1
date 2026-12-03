import { useEffect, useMemo, useRef, useState } from 'react';
import { TRACKS, type MinimapTrackData } from '../types/racing';
import { getHorizonTerrainRaster } from '../utils/horizonMapCanvas';

interface WorldMapModalProps {
  trackData: MinimapTrackData | null;
  playerPos: { x: number; z: number };
  playerHeading: number;
  aiPos: { x: number; z: number } | null;
  onFastTravel: (x: number, z: number) => void;
  onClose: () => void;
}

interface MapDestination {
  id: string;
  label: string;
  category: string;
  badge: string;
  color: string;
  x: number;
  z: number;
}

export function WorldMapModal({
  trackData,
  playerPos,
  playerHeading,
  aiPos,
  onFastTravel,
  onClose,
}: WorldMapModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showRamps, setShowRamps] = useState(true);
  const [showParking, setShowParking] = useState(true);
  const [hoverWorld, setHoverWorld] = useState<{ x: number; z: number } | null>(null);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const destinations = useMemo<MapDestination[]>(() => {
    if (!trackData) return [];
    const list: MapDestination[] = [];
    if (trackData.festivals) {
      for (const f of trackData.festivals) {
        list.push({
          id: f.id,
          label: f.label,
          category: `Festiwal · ${f.biome}`,
          badge: f.short,
          color: '#db2777',
          x: f.x,
          z: f.z,
        });
      }
    }
    if (trackData.volcanoPos) {
      list.push({
        id: 'poi_volcano',
        label: 'Wulkan · Kaldera',
        category: 'Szczyt wulkaniczny',
        badge: 'W',
        color: '#dc2626',
        x: trackData.volcanoPos.x,
        z: trackData.volcanoPos.z,
      });
    }
    if (trackData.mountainCityPos) {
      list.push({
        id: 'poi_mountain_city',
        label: 'Miasto w Górach',
        category: 'Alpejskie Miasteczko · +92 m',
        badge: 'MG',
        color: '#0ea5e9',
        x: trackData.mountainCityPos.x,
        z: trackData.mountainCityPos.z,
      });
    }
    if (trackData.mountainsPos) {
      list.push({
        id: 'poi_mountains',
        label: 'Góry Horizon · Szczyty',
        category: 'Alpejskie Pasmo · Kolej Linowa',
        badge: 'G',
        color: '#475569',
        x: trackData.mountainsPos.x,
        z: trackData.mountainsPos.z,
      });
    }
    if (trackData.canyonPos) {
      list.push({
        id: 'poi_canyon',
        label: 'Kanion Czerwonych Skał',
        category: 'Przełom pustynny',
        badge: 'K',
        color: '#c2410c',
        x: trackData.canyonPos.x,
        z: trackData.canyonPos.z,
      });
    }
    if (trackData.arequipaPos) {
      list.push({
        id: 'poi_arequipa',
        label: 'Arequipa',
        category: 'Białe Miasto · Andy',
        badge: 'A',
        color: '#e11d48',
        x: trackData.arequipaPos.x,
        z: trackData.arequipaPos.z,
      });
    }
    if (trackData.londonPos) {
      list.push({
        id: 'poi_london',
        label: 'Londyn',
        category: 'Metropolia · Tamiza',
        badge: 'L',
        color: '#6366f1',
        x: trackData.londonPos.x,
        z: trackData.londonPos.z,
      });
    }
    if (trackData.moscowPos) {
      list.push({
        id: 'poi_moscow',
        label: 'Moskwa',
        category: 'Plac Czerwony · Kreml · Moskwa-City',
        badge: 'M',
        color: '#dc2626',
        x: trackData.moscowPos.x,
        z: trackData.moscowPos.z,
      });
    }
    if (trackData.tokyoPos) {
      list.push({
        id: 'poi_tokyo',
        label: 'Tokio',
        category: 'Shibuya · Tokyo Tower · Shuto',
        badge: 'TK',
        color: '#ec4899',
        x: trackData.tokyoPos.x,
        z: trackData.tokyoPos.z,
      });
    }
    if (trackData.gdanskPos) {
      list.push({
        id: 'poi_gdansk',
        label: 'Gdańsk · Bałtyk',
        category: 'Stare Miasto · Plaża · Molo · Stocznia',
        badge: 'GD',
        color: '#0ea5e9',
        x: trackData.gdanskPos.x,
        z: trackData.gdanskPos.z,
      });
    }
    if (trackData.lublinPos) {
      list.push({
        id: 'poi_lublin',
        label: 'Lublin',
        category: 'Stare Miasto · Zamek · Brama',
        badge: 'LU',
        color: '#e11d48',
        x: trackData.lublinPos.x,
        z: trackData.lublinPos.z,
      });
    }
    if (trackData.losAngelesPos) {
      list.push({
        id: 'poi_los_angeles',
        label: 'Los Angeles',
        category: 'Downtown · Zatoka · Molo',
        badge: 'LA',
        color: '#f97316',
        x: trackData.losAngelesPos.x,
        z: trackData.losAngelesPos.z,
      });
    }
    if (trackData.lakePos) {
      list.push({
        id: 'poi_lake',
        label: 'Wielkie Jezioro Horizon',
        category: 'Wyspa i most · Akwen',
        badge: 'J',
        color: '#0284c7',
        x: trackData.lakePos.x,
        z: trackData.lakePos.z,
      });
    }
    if (trackData.edinburghPos) {
      list.push({
        id: 'poi_edinburgh',
        label: 'Edynburg',
        category: 'Stare Miasto · Zamek',
        badge: 'E',
        color: '#d97706',
        x: trackData.edinburghPos.x,
        z: trackData.edinburghPos.z,
      });
    }
    if (trackData.sandyShoresPos) {
      list.push({
        id: 'poi_sandy',
        label: 'Sandy Shores',
        category: 'Miasteczko pustynne',
        badge: 'S',
        color: '#f59e0b',
        x: trackData.sandyShoresPos.x,
        z: trackData.sandyShoresPos.z,
      });
    }
    if (trackData.dzbeninPos) {
      list.push({
        id: 'poi_dzbenin',
        label: 'Dzbenin',
        category: 'Osada w dżungli',
        badge: 'D',
        color: '#10b981',
        x: trackData.dzbeninPos.x,
        z: trackData.dzbeninPos.z,
      });
    }
    if (trackData.dragZonePos) {
      list.push({
        id: 'poi_drag',
        label: 'Strefa Drag · Start (3.1 km)',
        category: 'Pas 2000+ km/h · V-Max',
        badge: 'DR',
        color: '#f59e0b',
        x: trackData.dragZonePos.x,
        z: trackData.dragZonePos.startZ,
      });
    }
    if (trackData.testZonePos) {
      list.push({
        id: 'poi_test',
        label: 'Strefa Testów & Skoki',
        category: 'Proving Ground',
        badge: 'T',
        color: '#06b6d4',
        x: trackData.testZonePos.x,
        z: trackData.testZonePos.z,
      });
    }
    return list;
  }, [trackData]);

  const raster = useMemo(
    () => (trackData ? getHorizonTerrainRaster(trackData) : null),
    [trackData]
  );

  // Convert canvas CSS pixel coords -> world (x, z)
  const canvasPxToWorld = (clientX: number, clientY: number): { x: number; z: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas || !raster) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const size = 840;
    const cx = ((clientX - rect.left) / rect.width) * size;
    const cy = ((clientY - rect.top) / rect.height) * size;

    const baseScale = size / raster.span;
    const effScale = baseScale * zoom;
    const centerWorldX = raster.minX + raster.span * 0.5;
    const centerWorldZ = raster.minZ + raster.span * 0.5;
    const wx = centerWorldX + (cx - (size * 0.5 + pan.x)) / effScale;
    const wz = centerWorldZ + (cy - (size * 0.5 + pan.y)) / effScale;
    return { x: wx, z: wz };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !trackData || !raster) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 840;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#090c12';
    ctx.fillRect(0, 0, size, size);

    const baseScale = size / raster.span;
    const effScale = baseScale * zoom;
    const centerWorldX = raster.minX + raster.span * 0.5;
    const centerWorldZ = raster.minZ + raster.span * 0.5;

    const toX = (wx: number) => size * 0.5 + pan.x + (wx - centerWorldX) * effScale;
    const toY = (wz: number) => size * 0.5 + pan.y + (wz - centerWorldZ) * effScale;

    // 1. True terrain color backdrop
    const imgX = toX(raster.minX);
    const imgY = toY(raster.minZ);
    const imgW = raster.span * effScale;
    ctx.drawImage(raster.canvas, imgX, imgY, imgW, imgW);

    // Subtle elevation grid lines (every 1000 m)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    const step = 1000;
    const startGridX = Math.ceil(raster.minX / step) * step;
    const startGridZ = Math.ceil(raster.minZ / step) * step;
    ctx.beginPath();
    for (let gx = startGridX; gx <= raster.maxX; gx += step) {
      const x = toX(gx);
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
    }
    for (let gz = startGridZ; gz <= raster.maxZ; gz += step) {
      const y = toY(gz);
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
    }
    ctx.stroke();

    // 2. Roads & Streets
    if (trackData.secondaryPoints && trackData.secondaryPoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#d99b52';
      ctx.lineWidth = Math.max(2, 2.2 * Math.sqrt(zoom));
      ctx.setLineDash([7, 5]);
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

    if (trackData.extraPaths && trackData.extraPaths.length > 0) {
      trackData.extraPaths.forEach((extra) => {
        if (extra.points.length < 2) return;
        ctx.save();
        if (extra.kind === 'gravel') {
          ctx.strokeStyle = '#d99b52';
          ctx.lineWidth = Math.max(1.8, 2.0 * Math.sqrt(zoom));
          ctx.setLineDash([5, 4]);
        } else if (extra.kind === 'crosscountry') {
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = Math.max(1.8, 2.0 * Math.sqrt(zoom));
          ctx.setLineDash([6, 4]);
        } else {
          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = Math.max(2.4, 2.8 * Math.sqrt(zoom));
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

    // Main track / highway ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(3.5, 4.2 * Math.sqrt(zoom));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    trackData.points.forEach((pt, i) => {
      const x = toX(pt.x);
      const y = toY(pt.z);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (!trackData.isPointToPoint) {
      ctx.closePath();
    }
    ctx.stroke();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.5, 1.8 * Math.sqrt(zoom));
    ctx.stroke();

    if (!trackData.isFreeRoam) {
      ctx.strokeStyle = trackData.isPointToPoint ? '#22c55e' : '#f5c400';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(toX(trackData.startLine.x1), toY(trackData.startLine.z1));
      ctx.lineTo(toX(trackData.startLine.x2), toY(trackData.startLine.z2));
      ctx.stroke();
      if (trackData.finishLine) {
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(toX(trackData.finishLine.x1), toY(trackData.finishLine.z1));
        ctx.lineTo(toX(trackData.finishLine.x2), toY(trackData.finishLine.z2));
        ctx.stroke();
      }
    }

    // 2b. Dedicated Strefa Drag 3.1 km Strip
    if (trackData.dragZonePos) {
      const dx = toX(trackData.dragZonePos.x);
      const yStart = toY(trackData.dragZonePos.startZ);
      const yFinish = toY(trackData.dragZonePos.finishZ);
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = Math.max(4, 5.2 * Math.sqrt(zoom));
      ctx.beginPath();
      ctx.moveTo(dx, yStart + 6);
      ctx.lineTo(dx, yFinish - 10);
      ctx.stroke();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = Math.max(2, 2.6 * Math.sqrt(zoom));
      ctx.stroke();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dx - 8, yStart);
      ctx.lineTo(dx + 8, yStart);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(dx - 8, yFinish);
      ctx.lineTo(dx + 8, yFinish);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Stunt Ramps
    if (showRamps && trackData.ramps) {
      trackData.ramps.forEach((rmp) => {
        const rx = toX(rmp.x);
        const ry = toY(rmp.z);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#f472b6';
        ctx.strokeStyle = '#090c12';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();
      });
    }

    // 4. Parking Zones
    if (showParking && trackData.parkingZones) {
      trackData.parkingZones.forEach((pz) => {
        const px = toX(pz.x);
        const py = toY(pz.z);
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', px, py + 0.5);
      });
    }

    // 5. Biome Cities & Landmarks + Horizon Festivals
    const drawMarkerWithLabel = (
      wx: number,
      wz: number,
      bg: string,
      badge: string,
      label: string,
      radius = 10
    ) => {
      const mx = toX(wx);
      const my = toY(wz);

      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(mx, my, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, mx, my + 0.5);

      ctx.font = '700 11px sans-serif';
      const textW = ctx.measureText(label).width + 12;
      const boxY = my + radius + 5;
      ctx.fillStyle = 'rgba(9, 12, 18, 0.88)';
      ctx.beginPath();
      ctx.roundRect(mx - textW * 0.5, boxY, textW, 18, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, mx, boxY + 9.5);
    };

    if (trackData.edinburghPos) {
      drawMarkerWithLabel(trackData.edinburghPos.x, trackData.edinburghPos.z, '#d97706', 'E', 'Edynburg');
    }
    if (trackData.londonPos) {
      drawMarkerWithLabel(trackData.londonPos.x, trackData.londonPos.z, '#6366f1', 'L', 'Londyn');
    }
    if (trackData.lublinPos) {
      drawMarkerWithLabel(trackData.lublinPos.x, trackData.lublinPos.z, '#e11d48', 'LU', 'Lublin');
    }
    if (trackData.losAngelesPos) {
      drawMarkerWithLabel(trackData.losAngelesPos.x, trackData.losAngelesPos.z, '#f97316', 'LA', 'Los Angeles');
    }
    if (trackData.lakePos) {
      drawMarkerWithLabel(trackData.lakePos.x, trackData.lakePos.z, '#0284c7', 'J', 'Wielkie Jezioro');
    }
    if (trackData.sandyShoresPos) {
      drawMarkerWithLabel(trackData.sandyShoresPos.x, trackData.sandyShoresPos.z, '#f59e0b', 'S', 'Sandy Shores');
    }
    if (trackData.dzbeninPos) {
      drawMarkerWithLabel(trackData.dzbeninPos.x, trackData.dzbeninPos.z, '#10b981', 'D', 'Dzbenin');
    }
    if (trackData.arequipaPos) {
      drawMarkerWithLabel(trackData.arequipaPos.x, trackData.arequipaPos.z, '#e11d48', 'A', 'Arequipa');
    }
    if (trackData.volcanoPos) {
      drawMarkerWithLabel(trackData.volcanoPos.x, trackData.volcanoPos.z, '#dc2626', 'W', 'Wulkan');
    }
    if (trackData.mountainsPos) {
      drawMarkerWithLabel(trackData.mountainsPos.x, trackData.mountainsPos.z, '#475569', 'G', 'Góry Horizon');
    }
    if (trackData.mountainCityPos) {
      drawMarkerWithLabel(trackData.mountainCityPos.x, trackData.mountainCityPos.z, '#0ea5e9', 'MG', 'Miasto w Górach');
    }
    if (trackData.canyonPos) {
      drawMarkerWithLabel(trackData.canyonPos.x, trackData.canyonPos.z, '#c2410c', 'K', 'Kanion');
    }
    if (trackData.moscowPos) {
      drawMarkerWithLabel(trackData.moscowPos.x, trackData.moscowPos.z, '#dc2626', 'M', 'Moskwa');
    }
    if (trackData.tokyoPos) {
      drawMarkerWithLabel(trackData.tokyoPos.x, trackData.tokyoPos.z, '#ec4899', 'TK', 'Tokio');
    }
    if (trackData.gdanskPos) {
      drawMarkerWithLabel(trackData.gdanskPos.x, trackData.gdanskPos.z, '#0ea5e9', 'GD', 'Gdańsk · Bałtyk');
    }
    if (trackData.dragZonePos) {
      drawMarkerWithLabel(
        trackData.dragZonePos.x,
        trackData.dragZonePos.startZ,
        '#f59e0b',
        'DR',
        'Strefa Drag'
      );
    }
    if (trackData.testZonePos) {
      drawMarkerWithLabel(trackData.testZonePos.x, trackData.testZonePos.z, '#06b6d4', 'T', 'Strefa Testów');
    }

    if (trackData.festivals) {
      trackData.festivals.forEach((f) => {
        drawMarkerWithLabel(f.x, f.z, '#db2777', f.short, `Festiwal ${f.biome}`, 11);
      });
    }

    // 6. AI Rival
    if (aiPos) {
      const ax = toX(aiPos.x);
      const ay = toY(aiPos.z);
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath();
      ctx.arc(ax, ay, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 7. Player Marker
    const px = toX(playerPos.x);
    const py = toY(playerPos.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerHeading);
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(8, 8);
    ctx.lineTo(0, 4.5);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [trackData, raster, playerPos, playerHeading, aiPos, zoom, pan, showRamps, showParking]);

  if (!trackData) return null;
  const trackName = TRACKS[trackData.trackId]?.name ?? 'Mapa Świata';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#080a0f]/95 p-4 md:p-6">
      <div className="w-full max-w-6xl h-full max-h-[88vh] bg-[#0e1219] border border-white/15 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/12 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-xl md:text-2xl font-bold text-white tracking-tight truncate">
              Mapa Świata · {trackName}
            </h2>
            <p className="text-xs text-gray-400 truncate mt-0.5">
              Prawdziwe kolory terenu · Kliknij dowolne miejsce na mapie lub festiwal, aby wykonać szybką podróż
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="px-3 py-1.5 rounded bg-white/8 hover:bg-white/15 border border-white/12 text-xs text-gray-200 cursor-pointer whitespace-nowrap"
            >
              Reset widoku ({zoom.toFixed(1)}x)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[#e11d48] hover:bg-[#be123c] text-white font-display font-bold text-xs tracking-wider uppercase cursor-pointer whitespace-nowrap"
            >
              Zamknij [M]
            </button>
          </div>
        </header>

        {/* Body: Map Canvas + Directory */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_300px]">
          {/* Interactive Map Canvas */}
          <div className="relative bg-[#07090e] flex items-center justify-center overflow-hidden p-3">
            <canvas
              ref={canvasRef}
              width={840}
              height={840}
              onWheel={(e) => {
                e.preventDefault();
                const factor = e.deltaY < 0 ? 1.18 : 0.85;
                setZoom((prev) => Math.max(1, Math.min(5.5, Number((prev * factor).toFixed(2)))));
              }}
              onPointerDown={(e) => {
                dragRef.current = {
                  active: true,
                  moved: false,
                  startX: e.clientX,
                  startY: e.clientY,
                  origPanX: pan.x,
                  origPanY: pan.y,
                };
              }}
              onPointerMove={(e) => {
                const world = canvasPxToWorld(e.clientX, e.clientY);
                setHoverWorld(world);
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.startX;
                const dy = e.clientY - dragRef.current.startY;
                if (Math.hypot(dx, dy) > 5) {
                  dragRef.current.moved = true;
                }
                if (dragRef.current.moved) {
                  setPan({
                    x: Math.max(-680, Math.min(680, dragRef.current.origPanX + dx)),
                    y: Math.max(-680, Math.min(680, dragRef.current.origPanY + dy)),
                  });
                }
              }}
              onPointerUp={(e) => {
                const wasMoved = dragRef.current.moved;
                dragRef.current.active = false;
                if (!wasMoved) {
                  const pt = canvasPxToWorld(e.clientX, e.clientY);
                  if (pt) {
                    onFastTravel(pt.x, pt.z);
                  }
                }
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
                setHoverWorld(null);
              }}
              className="max-h-full max-w-full aspect-square rounded-lg border border-white/12 cursor-crosshair select-none"
            />

            {/* Coordinate Readout */}
            <div className="absolute bottom-5 left-5 px-3 py-1.5 rounded bg-[#0c0f15]/92 border border-white/12 text-[11px] font-telemetry tabular-nums text-gray-300 pointer-events-none">
              Gracz: ({Math.round(playerPos.x)}, {Math.round(playerPos.z)})
              {hoverWorld && (
                <>
                  {' '}· Kursor: ({Math.round(hoverWorld.x)}, {Math.round(hoverWorld.z)})
                </>
              )}
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-5 right-5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                className="w-8 h-8 rounded bg-[#0c0f15]/92 border border-white/15 text-white font-bold text-sm hover:bg-white/15 cursor-pointer"
                aria-label="Oddal mapę"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(5.5, Number((z + 0.5).toFixed(2))))}
                className="w-8 h-8 rounded bg-[#0c0f15]/92 border border-white/15 text-white font-bold text-sm hover:bg-white/15 cursor-pointer"
                aria-label="Przybliż mapę"
              >
                +
              </button>
            </div>
          </div>

          {/* Right Legend & Fast-Travel Directory */}
          <aside className="border-t lg:border-t-0 lg:border-l border-white/12 bg-[#0b0e14] p-4 flex flex-col gap-3 overflow-y-auto">
            {trackData.isFreeRoam && (
              <div className="space-y-2 pb-3 border-b border-white/10">
                <div className="text-xs font-semibold text-gray-300">Warstwy mapy</div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowRamps((v) => !v)}
                    className={`px-2.5 py-1 rounded border cursor-pointer whitespace-nowrap ${
                      showRamps
                        ? 'bg-pink-500/20 border-pink-400/50 text-pink-200'
                        : 'bg-white/5 border-white/12 text-gray-400'
                    }`}
                  >
                    Skoki Stunt ({trackData.ramps?.length ?? 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowParking((v) => !v)}
                    className={`px-2.5 py-1 rounded border cursor-pointer whitespace-nowrap ${
                      showParking
                        ? 'bg-blue-500/20 border-blue-400/50 text-blue-200'
                        : 'bg-white/5 border-white/12 text-gray-400'
                    }`}
                  >
                    Parkingi P ({trackData.parkingZones?.length ?? 0})
                  </button>
                </div>
              </div>
            )}

            <div className="text-xs font-semibold text-gray-300">
              {destinations.length > 0 ? 'Szybka podróż · Lokacje i Festiwale' : 'Podgląd trasy'}
            </div>

            {destinations.length > 0 ? (
              <div className="space-y-1.5">
                {destinations.map((dest) => {
                  const distKm = (
                    Math.hypot(dest.x - playerPos.x, dest.z - playerPos.z) / 1000
                  ).toFixed(2);
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => onFastTravel(dest.x, dest.z)}
                      className="w-full text-left px-3 py-2 rounded-md bg-white/[0.04] hover:bg-white/10 border border-white/10 hover:border-[#e11d48]/70 transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 border border-white/40"
                        style={{ backgroundColor: dest.color }}
                      >
                        {dest.badge}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white truncate">
                          {dest.label}
                        </div>
                        <div className="text-[10px] text-gray-400 truncate">
                          {dest.category}
                        </div>
                      </div>
                      <span className="text-[10px] font-telemetry tabular-nums text-[#f5c400] shrink-0">
                        {distKm} km
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-400 leading-relaxed">
                Kliknij dowolny fragment trasy na mapie, aby przenieść samochód w wybrane miejsce.
              </p>
            )}

            <div className="mt-auto pt-3 border-t border-white/10 text-[11px] text-gray-400 space-y-1">
              <div>Drogi: Białe = Asfalt · Pomarańczowe = Rajd · Zielone = Przełaj</div>
              <div>Kółko myszy: Zoom · Przeciąganie: Przesuwanie</div>
              <div>Klik na mapie: Natychmiastowa teleportacja</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
