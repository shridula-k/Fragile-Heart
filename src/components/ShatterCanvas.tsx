import { useEffect, useMemo, useRef, useState } from 'react';
import { HEART_COLS, HEART_GRID, HEART_ROWS } from './HeartCharacter';

interface PixelBlockDef {
  id: number;
  r: number;
  c: number;
  fill: string;
  stroke: string;
  vx: number;
  vy: number;
  vRot: number;
}

interface PixelBlockState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
}

interface ShatterCanvasProps {
  isRepairing: boolean;
  overlayMode?: boolean;
  onShardPoke: () => void;
  onRepairComplete: () => void;
}

const CELL = 20;
const VB_W = HEART_COLS * CELL;
const VB_H = HEART_ROWS * CELL;

export function ShatterCanvas({
  isRepairing,
  overlayMode = true,
  onRepairComplete,
}: ShatterCanvasProps) {
  const blocks = useMemo<PixelBlockDef[]>(() => {
    const out: PixelBlockDef[] = [];
    let id = 0;
    const cx = (HEART_COLS - 1) / 2;
    const cy = (HEART_ROWS - 1) / 2;

    for (let r = 0; r < HEART_ROWS; r++) {
      for (let c = 0; c < HEART_COLS; c++) {
        const ch = HEART_GRID[r][c];
        if (ch === '.') continue;
        const dx = c - cx;
        const dy = r - cy;
        const seed = Math.sin(r * 19.3 + c * 47.7) * 0.5 + 0.5;
        const fill = ch === 'R' ? '#D92626' : ch === 'D' ? '#9E1717' : '#1B5A43';
        const stroke = ch === 'R' || ch === 'D' ? '#6D1111' : '#103527';

        out.push({
          id: id++,
          r,
          c,
          fill,
          stroke,
          vx: dx * (46 + seed * 34) + (seed - 0.5) * 90,
          vy: dy * (32 + seed * 22) - (130 + seed * 150),
          vRot: (seed - 0.5) * 520,
        });
      }
    }
    return out;
  }, []);

  const physicsRef = useRef<PixelBlockState[]>(
    blocks.map((b) => ({
      id: b.id,
      x: 0,
      y: 0,
      vx: b.vx,
      vy: b.vy,
      rot: 0,
      vRot: b.vRot,
    }))
  );
  const [rendered, setRendered] = useState<PixelBlockState[]>(physicsRef.current);
  const [settledFade, setSettledFade] = useState(false);
  const repairingRef = useRef(isRepairing);
  repairingRef.current = isRepairing;

  useEffect(() => {
    if (!overlayMode || isRepairing) {
      setSettledFade(false);
      return;
    }
    const timer = window.setTimeout(() => setSettledFade(true), 760);
    return () => window.clearTimeout(timer);
  }, [overlayMode, isRepairing]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const gravity = 820;

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      if (repairingRef.current) {
        let allBack = true;
        physicsRef.current = physicsRef.current.map((s) => {
          const lerp = Math.min(1, dt * 9.5);
          const nx = s.x + (0 - s.x) * lerp;
          const ny = s.y + (0 - s.y) * lerp;
          const nrot = s.rot + (0 - s.rot) * lerp;
          if (Math.abs(nx) > 1.8 || Math.abs(ny) > 1.8 || Math.abs(nrot) > 2) {
            allBack = false;
          }
          return { ...s, x: nx, y: ny, rot: nrot, vx: 0, vy: 0, vRot: 0 };
        });
        setRendered([...physicsRef.current]);
        if (allBack) {
          onRepairComplete();
          return;
        }
      } else {
        physicsRef.current = physicsRef.current.map((s) => {
          const vy = s.vy + gravity * dt;
          return {
            ...s,
            x: s.x + s.vx * dt,
            y: s.y + vy * dt,
            vy,
            rot: s.rot + s.vRot * dt,
          };
        });
        setRendered([...physicsRef.current]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onRepairComplete]);

  return (
    <div
      className={`absolute inset-0 z-30 flex items-center justify-center overflow-visible select-none pointer-events-none transition-opacity duration-500 ${
        settledFade && !isRepairing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <svg
        viewBox={`-6 -6 ${VB_W + 12} ${VB_H + 12}`}
        className="w-[min(94vw,80vh,760px)] aspect-[14/12] overflow-visible"
        aria-hidden="true"
      >
        {blocks.map((b, idx) => {
          const st = rendered[idx];
          const x = b.c * CELL;
          const y = b.r * CELL;
          return (
            <g
              key={b.id}
              style={{
                transform: `translate(${st.x}px, ${st.y}px) rotate(${st.rot}deg)`,
                transformOrigin: `${x + CELL / 2}px ${y + CELL / 2}px`,
              }}
            >
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill={b.fill}
                stroke={b.stroke}
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
