import { useEffect, useState } from 'react';
import { SantaHat } from './ChristmasDecor';

export type HeartMood =
  | 'intact'
  | 'nervous'
  | 'crack1'
  | 'crack2'
  | 'crack3'
  | 'crack4'
  | 'healed'
  | 'munching';

interface HeartCharacterProps {
  mood: HeartMood;
  cracks: number;
  hasKintsugi: boolean;
  isHovered: boolean;
  hitKey: number;
  healKey: number;
  munchKey: number;
  onHoverChange: (hovered: boolean) => void;
  onTap: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

/**
 * 14 x 12 pixel-art heart with a red ribbon & bow matching the user's pattern:
 *  - '.' = empty
 *  - 'G' = forest pine green heart body
 *  - 'R' = bright crimson ribbon & bow
 *  - 'D' = deeper crimson bow crease / knot shading
 */
export const HEART_GRID: string[] = [
  '.GGGG....GGGG.', // 0  top bumps
  '.GGGGG..GGGGG.', // 1  upper lobes
  '.GGRRRGGRRRGG.', // 2  top of bow loops
  'GGRRDRDDRDRRGG', // 3  bow loop folds (strictly symmetric)
  'RRRRRDRRDRRRRR', // 4  ribbon wraps edge-to-edge + knot
  'RRRRRDRRDRRRRR', // 5  lower ribbon wrap + knot
  'GGGGRRRRRRGGGG', // 6  bottom of bow knot
  '.GGRRGGGGRRGG.', // 7  ribbon tails fanning out
  '..GGRGGGGRGG..', // 8  ribbon tail tips
  '...GGGGGGGG...', // 9  lower heart taper
  '....GGGGGG....', // 10 lower taper
  '......GG......', // 11 bottom tip
];

// Fix row 2 to be symmetric 14 chars: .GGRRRGGRRRGG. (1+2+3+2+3+2+1 = 14) -> yes!
export const HEART_COLS = 14;
export const HEART_ROWS = 12;

export function getPixelFill(ch: string, mood: HeartMood, isCrackedTip: boolean): string {
  if (ch === 'R') {
    if (mood === 'crack4') return '#E84848';
    return '#D92626';
  }
  if (ch === 'D') {
    return '#9E1717';
  }
  // Forest pine green ('G') matching the user's cross-stitch pattern
  if (isCrackedTip) return '#164534';
  if (mood === 'healed' || mood === 'munching') return '#206B50';
  return '#1B5A43';
}

export function HeartCharacter({
  mood,
  cracks,
  hasKintsugi,
  isHovered,
  hitKey,
  healKey,
  munchKey,
  onHoverChange,
  onTap,
}: HeartCharacterProps) {
  const [jitterTick, setJitterTick] = useState(0);

  // Subtle playful trembling when hovering or near shattering
  useEffect(() => {
    if (!isHovered && cracks < 3) return;
    const id = window.setInterval(() => setJitterTick((t) => t + 1), 160);
    return () => window.clearInterval(id);
  }, [isHovered, cracks]);

  const outerAnimClass =
    hitKey > 0
      ? 'animate-hit-shake'
      : munchKey > 0
      ? 'animate-munch-bounce'
      : healKey > 0 && mood === 'healed'
      ? 'animate-heal-pulse'
      : '';

  const idleAnimClass =
    mood === 'nervous' || mood === 'crack3' || mood === 'crack4'
      ? 'animate-heartbeat-nervous'
      : 'animate-heartbeat-calm';

  const ariaLabel =
    cracks === 0
      ? 'Tap to shatter my heart'
      : `Tap heart to crack it further (${cracks} of 5 taps)`;

  const cellSize = 20;
  const vbW = HEART_COLS * cellSize;
  const vbH = HEART_ROWS * cellSize;

  return (
    <div className="relative flex items-center justify-center select-none animate-gentle-float">
      {/* Grounded soft shadow beneath the giant 3/4-screen pixel heart */}
      <div
        className="absolute -bottom-5 w-[64%] max-w-[420px] h-8 rounded-full pointer-events-none transition-transform duration-300"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(27, 90, 67, 0.2) 0%, rgba(27, 90, 67, 0) 74%)',
          transform: isHovered ? 'scale(0.94)' : 'scale(1)',
        }}
      />

      <button
        type="button"
        onClick={onTap}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        aria-label={ariaLabel}
        // Fills roughly 3/4 of the viewport cleanly on desktop and mobile!
        className="group relative w-[min(94vw,80vh,760px)] aspect-[14/12] cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D92626]/35 rounded-2xl active:scale-[0.96] transition-transform duration-150"
      >
        <div
          key={`${hitKey}-${munchKey}-${healKey}`}
          className={`w-full h-full relative ${outerAnimClass}`}
        >
          <div className={`w-full h-full relative ${idleAnimClass}`}>
            {/* Cozy Santa hat perched playfully on the top-left bump */}
            <div
              className="pointer-events-none absolute -top-[14%] left-[4%] w-[27%] z-20 -rotate-[18deg] drop-shadow-[0_10px_16px_rgba(122,19,19,0.2)] transition-transform duration-200"
              style={{
                transform:
                  cracks >= 4
                    ? 'rotate(-36deg) translate(-10px, -12px)'
                    : cracks >= 2
                    ? 'rotate(-24deg) translate(-3px, -4px)'
                    : undefined,
              }}
            >
              <SantaHat className="w-full h-auto" />
            </div>

            <svg
              viewBox={`-6 -6 ${vbW + 12} ${vbH + 12}`}
              className="w-full h-full overflow-visible drop-shadow-[0_22px_34px_rgba(27,90,67,0.22)]"
              role="img"
              aria-hidden="true"
            >
              {/* Pixel blocks matching the exact attached chart */}
              {HEART_GRID.map((rowStr, rIdx) =>
                rowStr.split('').map((ch, cIdx) => {
                  if (ch === '.') return null;

                  const x = cIdx * cellSize;
                  const y = rIdx * cellSize;

                  // Split slightly outward as cracks intensify for dramatic tactile feel!
                  const isLeft = cIdx < HEART_COLS / 2;
                  const splitX =
                    cracks >= 4
                      ? isLeft
                        ? -4.5
                        : 4.5
                      : cracks >= 3
                      ? isLeft
                        ? -2.2
                        : 2.2
                      : cracks >= 2 && rIdx < 6
                      ? isLeft
                        ? -1
                        : 1
                      : 0;

                  // Tiny vertical stagger near the center seam when cracking
                  const nearSeam = cIdx === 6 || cIdx === 7;
                  const splitY =
                    cracks >= 4 && nearSeam
                      ? (rIdx % 2 === 0 ? -2.2 : 2.2)
                      : cracks >= 3 && nearSeam
                      ? (rIdx % 2 === 0 ? -1 : 1)
                      : 0;

                  const wobbleRot =
                    cracks >= 4 && nearSeam
                      ? ((jitterTick + rIdx) % 2 === 0 ? -4 : 4)
                      : 0;

                  const isCrackedEdge =
                    (cracks >= 1 && rIdx <= 2 && nearSeam) ||
                    (cracks >= 2 && rIdx <= 5 && nearSeam) ||
                    (cracks >= 3 && rIdx <= 8 && nearSeam) ||
                    (cracks >= 4 && nearSeam);

                  const fill = getPixelFill(ch, mood, isCrackedEdge);

                  return (
                    <g
                      key={`${rIdx}-${cIdx}`}
                      style={{
                        transform: `translate(${splitX}px, ${splitY}px) rotate(${wobbleRot}deg)`,
                        transformOrigin: `${x + cellSize / 2}px ${y + cellSize / 2}px`,
                        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={cellSize}
                        height={cellSize}
                        fill={fill}
                        stroke="#142921"
                        strokeWidth="1.25"
                      />
                      {/* Subtle woven/stitch highlight inside each pixel tile */}
                      <rect
                        x={x + 2}
                        y={y + 2}
                        width={cellSize - 4}
                        height={cellSize - 4}
                        fill="none"
                        stroke={ch === 'R' ? '#FF7575' : ch === 'D' ? '#C43131' : '#3C8C6C'}
                        strokeWidth="0.9"
                        opacity="0.35"
                      />
                    </g>
                  );
                })
              )}

              {/* Crisp dark diagonal bow crease accents mirroring the chart */}
              <g
                fill="none"
                stroke="#4D0A0A"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.58"
                pointerEvents="none"
              >
                {/* Left bow crease */}
                <path d="M 86 68 L 116 90" />
                <path d="M 86 112 L 116 94" />
                {/* Right bow crease */}
                <path d="M 194 68 L 164 90" />
                <path d="M 194 112 L 164 94" />
              </g>

              {/* Golden kintsugi repair seam when glued back together */}
              {hasKintsugi && cracks === 0 && (
                <g
                  fill="none"
                  stroke="#F7C24E"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pointerEvents="none"
                >
                  <path d="M140 20 L132 58 L148 86 L134 128 L148 170 L140 240" />
                  <path d="M132 58 L82 68" strokeWidth="2.8" />
                  <path d="M148 86 L202 96" strokeWidth="2.8" />
                  <path d="M134 128 L94 148" strokeWidth="2.6" />
                  <path d="M140 20 L132 58 L148 86 L134 128 L148 170 L140 240" stroke="#FFF4C8" strokeWidth="1.3" />
                </g>
              )}

              {/* Cute illustrated band-aid sticker on upper-right green bump when healed */}
              {hasKintsugi && cracks === 0 && (
                <g transform="translate(216 32) rotate(24)" pointerEvents="none">
                  <rect
                    x="-22"
                    y="-10"
                    width="44"
                    height="20"
                    rx="7"
                    fill="#FBE6C2"
                    stroke="#9B6A2A"
                    strokeWidth="2.2"
                  />
                  <rect
                    x="-9"
                    y="-8"
                    width="18"
                    height="16"
                    rx="2.5"
                    fill="#F3CD8E"
                    opacity="0.72"
                  />
                  <circle cx="-14" cy="-3" r="1.4" fill="#9B6A2A" opacity="0.55" />
                  <circle cx="-14" cy="3" r="1.4" fill="#9B6A2A" opacity="0.55" />
                  <circle cx="14" cy="-3" r="1.4" fill="#9B6A2A" opacity="0.55" />
                  <circle cx="14" cy="3" r="1.4" fill="#9B6A2A" opacity="0.55" />
                </g>
              )}

              {/* Progressive jagged pixel crack fissure lines across the heart */}
              {cracks >= 1 && (
                <g fill="none" stroke="#FFF7F5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M140 38 L131 60 L147 78" />
                </g>
              )}
              {cracks >= 2 && (
                <g fill="none" stroke="#FFF7F5" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M147 78 L129 112 L149 138" />
                  <path d="M131 60 L96 72" strokeWidth="2.6" />
                </g>
              )}
              {cracks >= 3 && (
                <g fill="none" stroke="#FFF7F5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M149 138 L132 178 L148 214 L140 242" />
                  <path d="M147 78 L188 94" strokeWidth="3" />
                  <path d="M129 112 L88 128" strokeWidth="2.8" />
                </g>
              )}
              {cracks >= 4 && (
                <g fill="none" stroke="#FFF7F5" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M140 34 L128 60 L148 80 L126 116 L150 144 L130 182 L148 216 L140 244" />
                  <path d="M150 144 L192 162" strokeWidth="3.2" />
                  <path d="M126 116 L76 132" strokeWidth="3.2" />
                  <path d="M188 94 L224 84" strokeWidth="2.8" />
                </g>
              )}

              {/* Cute nervous sweat drop on hover */}
              {isHovered && cracks < 3 && mood !== 'healed' && mood !== 'munching' && (
                <path
                  d="M258 18 C258 18 269 34 269 41 C269 47.2 264.1 52 258 52 C251.9 52 247 47.2 247 41 C247 34 258 18 258 18 Z"
                  fill="#9AD9F5"
                  stroke="#366E8C"
                  strokeWidth="2.2"
                />
              )}

              {/* Theatrical falling teardrop at crack 2–4 */}
              {cracks >= 2 && (
                <g className="animate-tear-fall">
                  <path
                    d="M66 132 C66 132 73 144 73 149 C73 153 69.9 156 66 156 C62.1 156 59 153 59 149 C59 144 66 132 66 132 Z"
                    fill="#9AD9F5"
                    stroke="#366E8C"
                    strokeWidth="2"
                  />
                </g>
              )}
              {cracks >= 3 && (
                <g className="animate-tear-fall" style={{ animationDelay: '0.55s' }}>
                  <path
                    d="M214 132 C214 132 221 144 221 149 C221 153 217.9 156 214 156 C210.1 156 207 153 207 149 C207 144 214 132 214 132 Z"
                    fill="#9AD9F5"
                    stroke="#366E8C"
                    strokeWidth="2"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>
      </button>
    </div>
  );
}
