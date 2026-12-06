import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useReducedMotion } from '../utils/scroll';
import './CtaMapSection.css';

interface CtaMapSectionProps {
  onOpenAudit: (prefillCity?: string) => void;
}

interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  label: boolean;
}

const CITIES: CityInfo[] = [
  { name: 'Berlin', lat: 52.52, lon: 13.4, label: true },
  { name: 'Hamburg', lat: 53.55, lon: 9.99, label: true },
  { name: 'München', lat: 48.14, lon: 11.58, label: true },
  { name: 'Köln', lat: 50.94, lon: 6.96, label: true },
  { name: 'Frankfurt', lat: 50.11, lon: 8.68, label: true },
  { name: 'Stuttgart', lat: 48.78, lon: 9.18, label: true },
  { name: 'Wien', lat: 48.21, lon: 16.37, label: true },
  { name: 'Zürich', lat: 47.38, lon: 8.54, label: true },
  { name: 'Düsseldorf', lat: 51.23, lon: 6.78, label: false },
  { name: 'Leipzig', lat: 51.34, lon: 12.37, label: false },
  { name: 'Hannover', lat: 52.37, lon: 9.73, label: false },
  { name: 'Nürnberg', lat: 49.45, lon: 11.08, label: false },
  { name: 'Graz', lat: 47.07, lon: 15.44, label: false },
  { name: 'Basel', lat: 47.56, lon: 7.59, label: false },
  { name: 'Salzburg', lat: 47.81, lon: 13.04, label: false },
];

const PROJ_SCALE = 0.26;
const COS_MID = Math.cos((50.5 * Math.PI) / 180);
const LON_MID = 11;
const LAT_MID = 50.4;

function projectLonLat(lon: number, lat: number): [number, number] {
  return [(lon - LON_MID) * COS_MID * PROJ_SCALE, (lat - LAT_MID) * PROJ_SCALE];
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 1831565813) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGridRanks(key: string): number[] {
  const rng = makeRng(hashStr(key));
  const out: number[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const dist = Math.max(Math.abs(r - 2), Math.abs(c - 2));
      if (dist === 0) out.push(1);
      else if (dist === 1) out.push(rng() < 0.48 ? 1 : rng() < 0.8 ? 2 : 3);
      else out.push(2 + Math.floor(rng() * 5));
    }
  }
  return out;
}

interface PinReadout {
  seq: number;
  label: string;
  coords: string;
  avg: string;
  ranks: number[];
  city: string | null;
  x: number;
  y: number;
  born: number;
}

export const CtaMapSection: React.FC<CtaMapSectionProps> = ({ onOpenAudit }) => {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const figureRef = useRef<HTMLElement>(null);

  const [points, setPoints] = useState<Array<[number, number]>>([]);
  const [seq, setSeq] = useState(1);
  const [tilt, setTilt] = useState({ yaw: -0.1, pitch: 0.56 });
  const [dragging, setDragging] = useState(false);

  const defaultCity = CITIES.find((c) => c.name === 'Köln')!;
  const [pin, setPin] = useState<PinReadout>(() => {
    const [px, py] = projectLonLat(defaultCity.lon, defaultCity.lat);
    const ranks = buildGridRanks(defaultCity.name);
    const avg = (ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1);
    return {
      seq: 1,
      label: `Pin 01 · ${defaultCity.name}`,
      coords: `${defaultCity.lat.toFixed(2)}° N · ${defaultCity.lon.toFixed(2)}° E`,
      avg,
      ranks,
      city: defaultCity.name,
      x: px,
      y: py,
      born: performance.now(),
    };
  });

  useEffect(() => {
    let alive = true;
    fetch('/data/dach-points.json')
      .then((r) => r.json())
      .then((d) => {
        if (alive && Array.isArray(d.points)) {
          setPoints(d.points);
        }
      })
      .catch(() => {
        // fallback synthetic grid if json missing
      });
    return () => {
      alive = false;
    };
  }, []);

  const projected = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const [lon, lat] of points) {
      const [x, y] = projectLonLat(lon, lat);
      xs.push(x);
      ys.push(y);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    if (!points.length) {
      minX = -1.3;
      maxX = 1.3;
      minY = -1.2;
      maxY = 1.2;
    }

    return {
      xs,
      ys,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      halfW: Math.max(0.5, (maxX - minX) / 2),
      halfH: Math.max(0.5, (maxY - minY) / 2),
    };
  }, [points]);

  const dropCity = useCallback(
    (city: CityInfo) => {
      const [x, y] = projectLonLat(city.lon, city.lat);
      const nextSeq = seq + 1;
      const ranks = buildGridRanks(city.name);
      const avg = (ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1);
      setSeq(nextSeq);
      setPin({
        seq: nextSeq,
        label: `Pin ${String(nextSeq).padStart(2, '0')} · ${city.name}`,
        coords: `${city.lat.toFixed(2)}° N · ${city.lon.toFixed(2)}° E`,
        avg,
        ranks,
        city: city.name,
        x,
        y,
        born: performance.now(),
      });
    },
    [seq]
  );

  const dropNearestCoord = useCallback(
    (worldX: number, worldY: number) => {
      let bestLon = LON_MID + worldX / (COS_MID * PROJ_SCALE);
      let bestLat = LAT_MID + worldY / PROJ_SCALE;
      let bestDist = Infinity;

      if (points.length) {
        for (let i = 0; i < points.length; i++) {
          const dx = projected.xs[i] - worldX;
          const dy = projected.ys[i] - worldY;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestDist) {
            bestDist = d2;
            bestLon = points[i][0];
            bestLat = points[i][1];
          }
        }
      }

      // Check proximity to known city
      let matchedCity: CityInfo | null = null;
      let cityBest = 0.25;
      for (const c of CITIES) {
        const [cx, cy] = projectLonLat(c.lon, c.lat);
        const d = Math.hypot(cx - worldX, cy - worldY);
        if (d < cityBest) {
          cityBest = d;
          matchedCity = c;
        }
      }

      if (matchedCity) {
        dropCity(matchedCity);
        return;
      }

      const nextSeq = seq + 1;
      const key = `${bestLat.toFixed(2)},${bestLon.toFixed(2)}`;
      const ranks = buildGridRanks(key);
      const avg = (ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1);
      const [px, py] = projectLonLat(bestLon, bestLat);
      setSeq(nextSeq);
      setPin({
        seq: nextSeq,
        label: `Pin ${String(nextSeq).padStart(2, '0')} · Regional cell`,
        coords: `${bestLat.toFixed(2)}° N · ${bestLon.toFixed(2)}° E`,
        avg,
        ranks,
        city: null,
        x: px,
        y: py,
        born: performance.now(),
      });
    },
    [points, projected, seq, dropCity]
  );

  // Interactive 2.5D perspective canvas renderer (DACH dot cloud + ripple + 5x5 grid + Zeroth pin)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;

    const project3D = (wx: number, wy: number, wz: number, w: number, h: number) => {
      const dx = wx - projected.cx;
      const dy = wy - projected.cy;

      // Rotate around Y (yaw) and X (pitch)
      const cy = Math.cos(tilt.yaw);
      const sy = Math.sin(tilt.yaw);
      const cp = Math.cos(tilt.pitch);
      const sp = Math.sin(tilt.pitch);

      const x1 = dx * cy + wz * sy;
      const z1 = -dx * sy + wz * cy;
      const y2 = dy * cp - z1 * sp;
      const z2 = dy * sp + z1 * cp;

      const camDist = 4.6;
      const scale = Math.min(w, h) * 0.42;
      const p = camDist / Math.max(0.8, camDist - z2);

      return {
        sx: w * 0.5 + x1 * scale * p,
        sy: h * 0.54 - y2 * scale * p,
        p,
      };
    };

    const draw = () => {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(100, rect.width);
      const h = Math.max(100, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const now = performance.now();
      const ageSec = (now - pin.born) / 1000;

      // Draw DACH point cloud
      for (let i = 0; i < points.length; i++) {
        const px = projected.xs[i];
        const py = projected.ys[i];
        const dist = Math.hypot(px - pin.x, py - pin.y);

        let rippleBoost = 0;
        if (!reduced && ageSec < 2.2 && dist < 0.55) {
          const waveDist = ageSec * 0.42;
          const ring = Math.exp(-Math.pow((dist - waveDist) / 0.08, 2));
          rippleBoost = ring * Math.max(0, 1 - ageSec / 2.2);
        }

        const breath = reduced ? 0 : Math.sin(now * 0.0012 + px * 4 + py * 3) * 0.005;
        const proj = project3D(px, py, breath + rippleBoost * 0.02, w, h);

        ctx.fillStyle =
          rippleBoost > 0.25
            ? `rgba(255, 229, 0, ${0.4 + rippleBoost * 0.55})`
            : `rgba(242, 242, 239, ${0.26 + Math.min(0.2, proj.p * 0.05)})`;
        const rad = (1.1 + rippleBoost * 1.1) * proj.p;
        ctx.fillRect(proj.sx - rad, proj.sy - rad, rad * 2, rad * 2);
      }

      // Draw ripple ring around pin
      if (!reduced && ageSec < 1.8) {
        const rWorld = ageSec * 0.35;
        ctx.strokeStyle = `rgba(255, 229, 0, ${(1 - ageSec / 1.8) * 0.55})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const a = (k / 40) * Math.PI * 2;
          const pt = project3D(
            pin.x + Math.cos(a) * rWorld,
            pin.y + Math.sin(a) * rWorld,
            0.005,
            w,
            h
          );
          if (k === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      }

      // Draw city "+" markers & labels
      ctx.font = '500 11px "Geist Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      for (const c of CITIES) {
        const [cx, cy] = projectLonLat(c.lon, c.lat);
        const pt = project3D(cx, cy, 0.004, w, h);
        ctx.strokeStyle = 'rgba(242, 242, 239, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(pt.sx - 3.5, pt.sy);
        ctx.lineTo(pt.sx + 3.5, pt.sy);
        ctx.moveTo(pt.sx, pt.sy - 3.5);
        ctx.lineTo(pt.sx, pt.sy + 3.5);
        ctx.stroke();

        if (c.label) {
          ctx.fillStyle = c.name === pin.city ? '#F2F2EF' : 'rgba(138, 138, 145, 0.9)';
          ctx.fillText(c.name.toUpperCase(), pt.sx + 8, pt.sy);
        }
      }

      // Draw 5x5 Map-pack Grid around active pin
      const step = 0.068;
      const cell = 0.044;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const rank = pin.ranks[r * 5 + c];
          const gx = pin.x + (c - 2) * step;
          const gy = pin.y + (2 - r) * step;
          const pt = project3D(gx, gy, 0.008, w, h);
          const size = cell * Math.min(w, h) * 0.42 * pt.p;
          const isTop = rank <= 3;

          ctx.fillStyle = isTop ? '#FFE500' : '#1C1C1F';
          ctx.beginPath();
          ctx.roundRect(pt.sx - size / 2, pt.sy - size / 2, size, size, size * 0.2);
          ctx.fill();

          ctx.fillStyle = isTop ? '#111113' : '#F2F2EF';
          ctx.font = `600 ${Math.max(8, Math.round(size * 0.56))}px "Geist Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(rank), pt.sx, pt.sy + 0.5);
        }
      }
      ctx.textAlign = 'left';

      // Draw 3D Zeroth pin rising above center cell
      const dropBounce = reduced ? 0 : Math.max(0, (0.35 - ageSec) / 0.35);
      const liftZ = 0.02 + dropBounce * dropBounce * 0.45;
      const basePt = project3D(pin.x, pin.y, liftZ, w, h);
      const topPt = project3D(pin.x, pin.y, liftZ + 0.24, w, h);

      // Pin stem
      ctx.strokeStyle = '#E5E5E2';
      ctx.lineWidth = 6 * basePt.p;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(basePt.sx, basePt.sy);
      ctx.lineTo(topPt.sx, topPt.sy + 14 * topPt.p);
      ctx.stroke();

      // Pin head ring + yellow center
      const headR = 11 * topPt.p;
      ctx.fillStyle = '#FFE500';
      ctx.beginPath();
      ctx.arc(topPt.sx, topPt.sy, headR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#F2F2EF';
      ctx.lineWidth = 3.5 * topPt.p;
      ctx.beginPath();
      ctx.arc(topPt.sx, topPt.sy, headR, 0, Math.PI * 2);
      ctx.stroke();

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [points, projected, pin, tilt, reduced]);

  // Pointer drag-to-tilt + click-to-drop-pin
  const dragState = useRef<{ down: boolean; sx: number; sy: number; lx: number; ly: number; moved: boolean }>({
    down: false,
    sx: 0,
    sy: 0,
    lx: 0,
    ly: 0,
    moved: false,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragState.current = {
      down: true,
      sx: e.clientX,
      sy: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragState.current.down) return;
    const dx = e.clientX - dragState.current.lx;
    const dy = e.clientY - dragState.current.ly;
    if (Math.hypot(e.clientX - dragState.current.sx, e.clientY - dragState.current.sy) > 6) {
      dragState.current.moved = true;
      setDragging(true);
    }
    dragState.current.lx = e.clientX;
    dragState.current.ly = e.clientY;
    setTilt((prev) => ({
      yaw: Math.max(-0.42, Math.min(0.42, prev.yaw + dx * 0.004)),
      pitch: Math.max(0.32, Math.min(0.95, prev.pitch + dy * 0.004)),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragState.current.down) return;
    const wasMoved = dragState.current.moved;
    dragState.current.down = false;
    setDragging(false);
    if (!wasMoved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = 0.54 - (e.clientY - rect.top) / Math.max(1, rect.height);
      const scale = Math.min(rect.width, rect.height) * 0.42;
      const worldX = projected.cx + (nx * rect.width) / scale;
      const worldY = projected.cy + (ny * rect.height) / (scale * Math.cos(tilt.pitch));
      dropNearestCoord(worldX, worldY);
    }
  };

  const cycleNextCity = () => {
    const idx = CITIES.findIndex((c) => c.name === pin.city);
    const next = CITIES[(idx + 1) % CITIES.length];
    dropCity(next);
  };

  return (
    <section
      id="cta"
      data-theme="dark"
      className="z-cta"
      aria-labelledby="cta-headline"
    >
      <div className="z-cta__stage">
        <div className="z-cta__grid">
          <div className="z-cta__copy">
            <p className="mono-label z-cta__eyebrow">{SITE_CONFIG.cta.eyebrow}</p>
            <h2 id="cta-headline" className="z-cta__heading">
              <span className="z-cta__kicker">{SITE_CONFIG.cta.kicker}</span>{' '}
              <span className="z-cta__headline">{SITE_CONFIG.cta.headline}</span>
            </h2>
            <p className="z-cta__sub">{SITE_CONFIG.cta.sub}</p>

            <div className="z-cta__actions">
              <button
                type="button"
                className="z-cta__primary"
                onClick={() => onOpenAudit(pin.city ?? undefined)}
              >
                {SITE_CONFIG.cta.primary}
                <svg viewBox="0 0 24 24" className="z-cta__arrow" aria-hidden="true">
                  <path
                    d="M4 12h15M13 6l6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <a
                href={`mailto:${SITE_CONFIG.brand.contactEmail}`}
                className="z-cta__secondary"
              >
                {SITE_CONFIG.cta.secondaryLead}{' '}
                <span className="z-cta__email">{SITE_CONFIG.brand.contactEmail}</span>
              </a>
            </div>

            <p className="z-cta__micro">{SITE_CONFIG.cta.micro}</p>
          </div>

          <figure
            ref={figureRef}
            className={`z-cta__figure ${dragging ? 'is-grabbing' : ''}`}
            aria-describedby="cta-map-desc"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <figcaption className="mono-label z-cta__figLabel">
              {SITE_CONFIG.cta.map.figureLabel}
            </figcaption>
            <p id="cta-map-desc" className="sr-only">
              {SITE_CONFIG.cta.map.srDescription}
            </p>

            <canvas ref={canvasRef} className="z-cta__canvas" aria-hidden="true" />

            {/* Floating Pin Readout Card */}
            <div className="z-cta__readout" role="status" aria-live="polite">
              <p className="mono-label z-cta__readoutPin">{pin.label}</p>
              <p className="mono-label z-cta__readoutCoords">{pin.coords}</p>
              <p className="z-cta__readoutGrid">
                {SITE_CONFIG.cta.map.readout.gridLine.replace('{avg}', pin.avg)}
              </p>
              <button
                type="button"
                className="mono-label z-cta__readoutLink"
                onClick={() => onOpenAudit(pin.city ?? undefined)}
              >
                <span className="z-cta__readoutTag">
                  {SITE_CONFIG.cta.map.readout.illustrative}
                </span>{' '}
                · {SITE_CONFIG.cta.map.readout.audit} →
              </button>
            </div>

            <p className="mono-label z-cta__hint">{SITE_CONFIG.cta.map.hint}</p>

            <div className="z-cta__chips">
              <span className="mono-label z-cta__chipsLabel" aria-hidden="true">
                {SITE_CONFIG.cta.map.chipsLabel}
              </span>
              {SITE_CONFIG.cta.map.chipCities.map((cityName) => {
                const c = CITIES.find((item) => item.name === cityName);
                if (!c) return null;
                return (
                  <button
                    key={cityName}
                    type="button"
                    className={`z-cta__chip ${pin.city === cityName ? 'is-active' : ''}`}
                    onClick={() => dropCity(c)}
                    aria-label={`${SITE_CONFIG.cta.map.figureLabel}: ${cityName}`}
                  >
                    {cityName}
                  </button>
                );
              })}
              <button type="button" className="z-cta__nextCity" onClick={cycleNextCity}>
                {SITE_CONFIG.cta.map.keyboard}
              </button>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
};
