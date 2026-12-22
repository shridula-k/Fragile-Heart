import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Coffee,
  Cookie,
  Heart,
  HeartHandshake,
  Music,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HeartCharacter, HeartMood } from './components/HeartCharacter';
import { ShatterCanvas } from './components/ShatterCanvas';
import { ChristmasDecor } from './components/ChristmasDecor';
import {
  DEFAULT_POLAROIDS,
  PolaroidGallery,
  PolaroidItem,
} from './components/PolaroidGallery';
import {
  APOLOGY_LINES,
  CRACK_ROUNDS,
  HEALED_LINES,
  HOVER_WHISPERS,
  INTACT_SUBTITLES,
  SHATTER_RECEIPTS,
  SNACKS,
  SnackOption,
  getDramaRank,
} from './data/humor';
import {
  playApologizeSound,
  playCrackSound,
  playHealSound,
  playPhotoDeleteSound,
  playPolaroidClickSound,
  playShardPokeSound,
  playShatterSound,
  playSnackSound,
} from './utils/sound';

type Phase = 'INTACT' | 'CRACKING' | 'SHATTERED' | 'REPAIRING' | 'HEALED';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  dx: string;
  dy: string;
  rot: string;
  color: string;
  size: number;
  shape: 'shard' | 'dot' | 'heart';
}

interface StoredStats {
  shatters: number;
  apologies: number;
  snacks: number;
}

const STATS_STORAGE_KEY = 'fragile_heart_stats_v1';
const POLAROIDS_STORAGE_KEY = 'fragile_heart_polaroids_v1';
const MAX_CRACKS = 5;

function loadStats(): StoredStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { shatters: 0, apologies: 0, snacks: 0 };
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    return {
      shatters: typeof parsed.shatters === 'number' ? parsed.shatters : 0,
      apologies: typeof parsed.apologies === 'number' ? parsed.apologies : 0,
      snacks: typeof parsed.snacks === 'number' ? parsed.snacks : 0,
    };
  } catch {
    return { shatters: 0, apologies: 0, snacks: 0 };
  }
}

function loadPolaroids(): PolaroidItem[] {
  try {
    const raw = window.localStorage.getItem(POLAROIDS_STORAGE_KEY);
    if (!raw) return DEFAULT_POLAROIDS;
    const parsed = JSON.parse(raw) as Array<Partial<PolaroidItem>>;
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_POLAROIDS;
    return DEFAULT_POLAROIDS.map((def) => {
      const saved = parsed.find((p) => p.id === def.id);
      if (!saved) return def;
      return {
        ...def,
        imageDataUrl: typeof saved.imageDataUrl === 'string' ? saved.imageDataUrl : null,
        caption: typeof saved.caption === 'string' ? saved.caption : def.caption,
      };
    });
  } catch {
    return DEFAULT_POLAROIDS;
  }
}

export function App() {
  const [phase, setPhase] = useState<Phase>('INTACT');
  const [cracks, setCracks] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [receiptIdx, setReceiptIdx] = useState(0);
  const [intactSubtitleIdx, setIntactSubtitleIdx] = useState(0);
  const [hoverWhisperIdx, setHoverWhisperIdx] = useState(0);
  const [healedLineIdx, setHealedLineIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasKintsugi, setHasKintsugi] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showPolaroidsInHealed, setShowPolaroidsInHealed] = useState(false);
  const [polaroidEntranceKey, setPolaroidEntranceKey] = useState(0);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState<string | null>(null);
  const [isMunching, setIsMunching] = useState(false);

  const [hitKey, setHitKey] = useState(0);
  const [healKey, setHealKey] = useState(0);
  const [munchKey, setMunchKey] = useState(0);
  const [screenBumpKey, setScreenBumpKey] = useState(0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  const [stats, setStats] = useState<StoredStats>(() => loadStats());
  const [polaroids, setPolaroids] = useState<PolaroidItem[]>(() => loadPolaroids());

  const stageRef = useRef<HTMLDivElement>(null);
  const particleIdRef = useRef(0);
  const speechTimeoutRef = useRef<number | null>(null);
  const munchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }, [stats]);

  useEffect(() => {
    try {
      const compact = polaroids.map(({ id, imageDataUrl, caption }) => ({
        id,
        imageDataUrl,
        caption,
      }));
      window.localStorage.setItem(POLAROIDS_STORAGE_KEY, JSON.stringify(compact));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full — delete a photo to save new ones.');
    }
  }, [polaroids]);

  const showBubble = useCallback((text: string, durationMs = 2200) => {
    if (speechTimeoutRef.current) {
      window.clearTimeout(speechTimeoutRef.current);
    }
    setSpeechBubble(text);
    speechTimeoutRef.current = window.setTimeout(() => {
      setSpeechBubble(null);
    }, durationMs);
  }, []);

  const spawnBurst = useCallback(
    (clientX: number, clientY: number, count: number, palette: string[], shape: BurstParticle['shape']) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const ox = clientX - rect.left;
      const oy = clientY - rect.top;

      const next: BurstParticle[] = Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const speed = 70 + Math.random() * (count > 12 ? 175 : 95);
        return {
          id: ++particleIdRef.current,
          x: ox,
          y: oy,
          dx: `${Math.cos(angle) * speed}px`,
          dy: `${Math.sin(angle) * speed - 22}px`,
          rot: `${(Math.random() - 0.5) * 340}deg`,
          color: palette[i % palette.length],
          size: shape === 'heart' ? 14 : 7 + Math.random() * 8,
          shape,
        };
      });

      setParticles((prev) => [...prev.slice(-34), ...next]);
      window.setTimeout(() => {
        const ids = new Set(next.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 650);
    },
    []
  );

  const handleHoverChange = useCallback(
    (hovered: boolean) => {
      setIsHovered(hovered);
      if (hovered && phase === 'INTACT') {
        setHoverWhisperIdx((prev) => (prev + 1) % HOVER_WHISPERS.length);
      }
    },
    [phase]
  );

  const handleTapHeart = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (phase === 'SHATTERED' || phase === 'REPAIRING') return;

      setCustomNote(null);
      setSpeechBubble(null);
      setIsMunching(false);
      setShowPolaroidsInHealed(false);

      const nextCracks = phase === 'HEALED' ? 1 : cracks + 1;
      setCracks(nextCracks);
      setHitKey((k) => k + 1);
      setScreenBumpKey((k) => k + 1);

      if (nextCracks >= MAX_CRACKS) {
        playShatterSound(muted);
        spawnBurst(
          e.clientX,
          e.clientY,
          28,
          ['#E13C64', '#F9B8C6', '#F5A623', '#B9264B', '#FFFFFF'],
          'shard'
        );
        setPhase('SHATTERED');
        setPolaroidEntranceKey((k) => k + 1);
        setStats((s) => ({ ...s, shatters: s.shatters + 1 }));
        setReceiptIdx((r) => (r + 1) % SHATTER_RECEIPTS.length);
      } else {
        playCrackSound(nextCracks, muted);
        spawnBurst(
          e.clientX,
          e.clientY,
          11,
          ['#E13C64', '#F9B8C6', '#FFFFFF'],
          'shard'
        );
        setPhase('CRACKING');
      }
    },
    [cracks, muted, phase, spawnBurst]
  );

  const handleApologize = useCallback(() => {
    playApologizeSound(muted);
    const line = APOLOGY_LINES[Math.floor(Math.random() * APOLOGY_LINES.length)];
    setCracks(0);
    setPhase(hasKintsugi ? 'HEALED' : 'INTACT');
    setHealKey((k) => k + 1);
    setCustomNote(line);
    showBubble('Accepted!', 1800);
    setStats((s) => ({ ...s, apologies: s.apologies + 1 }));

    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      spawnBurst(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        12,
        ['#F5A623', '#E13C64', '#2D9E7A'],
        'heart'
      );
    }
  }, [hasKintsugi, muted, showBubble, spawnBurst]);

  const handleStartRepair = useCallback(() => {
    playHealSound(muted);
    setPhase('REPAIRING');
  }, [muted]);

  const handleRepairComplete = useCallback(() => {
    setCracks(0);
    setHasKintsugi(true);
    setPhase('HEALED');
    setHealKey((k) => k + 1);
    setHealedLineIdx((i) => (i + 1) % HEALED_LINES.length);
    setCustomNote(null);
    showBubble('Still cute!', 2100);

    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      spawnBurst(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        14,
        ['#F5A623', '#FCE5B6', '#E13C64'],
        'heart'
      );
    }
  }, [showBubble, spawnBurst]);

  const handleResetToIntact = useCallback(() => {
    setCracks(0);
    setRoundIdx((r) => (r + 1) % CRACK_ROUNDS.length);
    setIntactSubtitleIdx((i) => (i + 1) % INTACT_SUBTITLES.length);
    setCustomNote(null);
    setSpeechBubble(null);
    setShowPolaroidsInHealed(false);
    setPhase('INTACT');
  }, []);

  const handleGiveSnack = useCallback(
    (snack: SnackOption) => {
      playSnackSound(muted);
      setCustomNote(snack.reaction);
      showBubble(snack.bubble, 1900);
      setIsMunching(true);
      setMunchKey((k) => k + 1);
      setStats((s) => ({ ...s, snacks: s.snacks + 1 }));

      if (munchTimeoutRef.current) {
        window.clearTimeout(munchTimeoutRef.current);
      }
      munchTimeoutRef.current = window.setTimeout(() => {
        setIsMunching(false);
      }, 950);

      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        spawnBurst(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          10,
          ['#F5A623', '#E13C64', '#2D9E7A'],
          'heart'
        );
      }
    },
    [muted, showBubble, spawnBurst]
  );

  const handleUploadPhoto = useCallback(
    (id: number, dataUrl: string) => {
      playPolaroidClickSound(muted);
      setPolaroids((prev) =>
        prev.map((p) => (p.id === id ? { ...p, imageDataUrl: dataUrl } : p))
      );
    },
    [muted]
  );

  const handleDeletePhoto = useCallback(
    (id: number) => {
      playPhotoDeleteSound(muted);
      setPolaroids((prev) =>
        prev.map((p) => (p.id === id ? { ...p, imageDataUrl: null } : p))
      );
    },
    [muted]
  );

  const handleUpdateCaption = useCallback((id: number, caption: string) => {
    setPolaroids((prev) =>
      prev.map((p) => (p.id === id ? { ...p, caption } : p))
    );
  }, []);

  const uploadedCount = polaroids.filter((p) => Boolean(p.imageDataUrl)).length;

  const currentRound = CRACK_ROUNDS[roundIdx];
  const currentCrackScript =
    cracks >= 1 && cracks <= 4 ? currentRound[cracks - 1] : null;
  const currentReceipt = SHATTER_RECEIPTS[receiptIdx];

  const heartMood: HeartMood = isMunching
    ? 'munching'
    : phase === 'HEALED'
    ? 'healed'
    : phase === 'CRACKING'
    ? (`crack${Math.min(4, cracks)}` as HeartMood)
    : isHovered
    ? 'nervous'
    : 'intact';

  const integrityPercent = Math.max(0, Math.round(((MAX_CRACKS - cracks) / MAX_CRACKS) * 100));

  const visibleBubble =
    speechBubble ??
    (phase === 'INTACT' && isHovered ? HOVER_WHISPERS[hoverWhisperIdx] : null);

  let headline = 'tap to shatter my heart :(';
  let subcopy = customNote ?? INTACT_SUBTITLES[intactSubtitleIdx];

  if (phase === 'CRACKING' && currentCrackScript) {
    headline = currentCrackScript.headline;
    subcopy = currentCrackScript.quip;
  } else if (phase === 'SHATTERED' || phase === 'REPAIRING') {
    headline = currentReceipt.headline;
    subcopy =
      phase === 'REPAIRING'
        ? 'Applying questionable amounts of golden glue...'
        : 'All these memories spilled out — tap any polaroid to zoom in and add your own photo.';
  } else if (phase === 'HEALED') {
    headline = 'Patched & suspiciously cheerful.';
    subcopy = customNote ?? HEALED_LINES[healedLineIdx];
  }

  return (
    <div
      key={screenBumpKey > 0 ? `bump-${screenBumpKey}` : 'base'}
      className={`min-h-screen w-full flex flex-col justify-between bg-[#F3F7F5] text-[#172B24] relative overflow-x-hidden ${
        screenBumpKey > 0 ? 'animate-screen-bump' : ''
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.85) 0%, rgba(226, 238, 233, 0.55) 56%, rgba(215, 231, 224, 0.65) 100%)',
      }}
    >
      {/* Falling snow, snowflakes, Christmas tree, waving elf, snowman, acorns & snow hills */}
      <ChristmasDecor />

      {/* Clean minimal header bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-6 sm:px-8 pt-4 pb-1 flex items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight text-[#172B24] whitespace-nowrap shrink-0">
          fragile heart
        </span>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-[#4E665D] hover:text-[#172B24] hover:bg-[#FFFFFF]/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5A43]/40"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? 'Sound off' : 'Sound on'}</span>
        </button>
      </header>

      {/* Main focal stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-1 sm:py-2 flex flex-col items-center justify-center text-center">
        {/* Headline & witty subcopy */}
        <div className="max-w-xl mx-auto mb-1">
          <h1
            key={headline}
            className="font-display font-bold tracking-tight text-[#172B24] leading-[1.06] animate-pop-in"
            style={{
              fontSize:
                phase === 'SHATTERED' || phase === 'REPAIRING'
                  ? 'clamp(1.8rem, 3.8vw, 2.65rem)'
                  : 'clamp(1.85rem, 4.1vw, 2.8rem)',
              textWrap: 'balance',
            }}
          >
            {headline}
          </h1>
          <p
            key={subcopy}
            className="mt-1.5 text-[14px] sm:text-[15.5px] leading-relaxed text-[#4E665D] max-w-[52ch] mx-auto animate-pop-in"
          >
            {subcopy}
          </p>
        </div>

        {/* Heart / Shatter interactive arena — Polaroids are hidden behind the heart until it breaks! */}
        <div
          ref={stageRef}
          className="relative w-full flex flex-col items-center justify-center min-h-[68vh] sm:min-h-[73vh] py-1"
        >
          {/* Floating thought/reaction speech bubble above heart */}
          {phase !== 'SHATTERED' && phase !== 'REPAIRING' && (
            <div className="h-9 mb-1 flex items-end justify-center z-20 relative">
              {visibleBubble && (
                <div
                  key={visibleBubble}
                  className="relative px-4 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D2E0DA] text-[13px] font-medium text-[#172B24] shadow-[0_6px_18px_rgba(143,23,54,0.08)] animate-pop-in whitespace-nowrap"
                >
                  {visibleBubble}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#FFFFFF] border-r border-b border-[#D2E0DA] rotate-45"
                  />
                </div>
              )}
            </div>
          )}

          {/* Layer 1 (BEHIND): Polaroids peeking behind the heart while intact/cracking/healed,
              and revealed front-and-center the instant the heart shatters! */}
          {phase === 'SHATTERED' ? (
            <div className="relative z-20 w-full max-w-[780px] mx-auto animate-pop-in">
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mb-3 text-[13px] text-[#4E665D]">
                <span className="font-medium text-[#172B24]">
                  Hidden polaroids ({uploadedCount}/{polaroids.length} filled)
                </span>
                <span aria-hidden="true">·</span>
                <span>Tap any frame to zoom in, add, or delete a photo</span>
              </div>

              {storageWarning && (
                <p className="mb-3 text-[12.5px] font-medium text-[#9E1B1B]" role="alert">
                  {storageWarning}
                </p>
              )}

              <PolaroidGallery
                polaroids={polaroids}
                onUploadPhoto={handleUploadPhoto}
                onDeletePhoto={handleDeletePhoto}
                onUpdateCaption={handleUpdateCaption}
                onOpenPolaroid={() => playPolaroidClickSound(muted)}
                entranceKey={polaroidEntranceKey}
              />
            </div>
          ) : (
            <PolaroidGallery
              polaroids={polaroids}
              onUploadPhoto={handleUploadPhoto}
              onDeletePhoto={handleDeletePhoto}
              onUpdateCaption={handleUpdateCaption}
              onOpenPolaroid={() => playPolaroidClickSound(muted)}
              isHiddenBehind
              crackLevel={phase === 'REPAIRING' ? 2 : cracks}
            />
          )}

          {/* Layer 2 (FRONT): Giant interactive heart, OR bursting shards revealing the Polaroids! */}
          {phase === 'SHATTERED' || phase === 'REPAIRING' ? (
            <ShatterCanvas
              isRepairing={phase === 'REPAIRING'}
              overlayMode
              onShardPoke={() => playShardPokeSound(muted)}
              onRepairComplete={handleRepairComplete}
            />
          ) : (
            <div className="relative z-10">
              <HeartCharacter
                mood={heartMood}
                cracks={cracks}
                hasKintsugi={hasKintsugi}
                isHovered={isHovered}
                hitKey={hitKey}
                healKey={healKey}
                munchKey={munchKey}
                onHoverChange={handleHoverChange}
                onTap={handleTapHeart}
              />
            </div>
          )}

          {/* Burst particles layer */}
          <div className="absolute inset-0 z-40 pointer-events-none overflow-visible">
            {particles.map((p) => (
              <div
                key={p.id}
                style={
                  {
                    left: p.x,
                    top: p.y,
                    '--dx': p.dx,
                    '--dy': p.dy,
                    '--rot': p.rot,
                  } as React.CSSProperties
                }
                className="absolute animate-particle-burst"
              >
                {p.shape === 'heart' ? (
                  <Heart
                    style={{ width: p.size, height: p.size, color: p.color, fill: p.color }}
                  />
                ) : (
                  <span
                    className="block"
                    style={{
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                      borderRadius: p.shape === 'dot' ? '9999px' : '2px 5px 1px 4px',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Context-sensitive controls & quiet feedback */}
        <div
          className={`w-full mx-auto mt-2 flex flex-col items-center gap-4 ${
            phase === 'HEALED' && showPolaroidsInHealed ? 'max-w-[780px]' : 'max-w-lg'
          }`}
        >
          {/* INTACT hint */}
          {phase === 'INTACT' && (
            <div className="text-[13px] text-[#4E665D] flex items-center gap-2">
              <span>Tap the heart five times</span>
              <span aria-hidden="true">·</span>
              <span>Proceed gently (or not)</span>
            </div>
          )}

          {/* CRACKING integrity bar + Apologize option */}
          {phase === 'CRACKING' && currentCrackScript && (
            <div className="w-full flex flex-col items-center gap-3 animate-pop-in">
              <div className="w-full max-w-[300px]">
                <div className="flex items-center justify-between text-[12px] text-[#4E665D] mb-1.5">
                  <span>{currentCrackScript.statusLabel}</span>
                  <span className="tabular-nums font-medium text-[#172B24]">
                    {integrityPercent}% intact
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#DBE7E2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C92A2A] transition-all duration-200 ease-out"
                    style={{ width: `${integrityPercent}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleApologize}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-[#172B24] bg-[#FFFFFF] border border-[#D2E0DA] hover:bg-[#E8F0ED] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C92A2A]/40"
              >
                <HeartHandshake className="w-4 h-4 text-[#C92A2A]" />
                <span>Apologize nicely</span>
              </button>
            </div>
          )}

          {/* SHATTERED breakup receipt + primary repair action */}
          {(phase === 'SHATTERED' || phase === 'REPAIRING') && (
            <div className="w-full max-w-md flex flex-col items-center gap-4 animate-pop-in">
              <div className="w-full text-left bg-[#FFFFFF] border border-[#D2E0DA] rounded-2xl p-5 shadow-[0_10px_28px_rgba(143,23,54,0.06)]">
                <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#F4DFDC]">
                  <span className="font-display font-semibold text-[16px] text-[#172B24]">
                    Damage report
                  </span>
                  <span className="text-[12px] text-[#4E665D] tabular-nums">
                    Incident #{Math.max(1, stats.shatters)}
                  </span>
                </div>
                <dl className="mt-3 space-y-2.5 text-[13.5px]">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                    <dt className="text-[#4E665D] shrink-0">Cause</dt>
                    <dd className="text-[#172B24] font-medium sm:text-right">
                      {currentReceipt.cause}
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                    <dt className="text-[#4E665D] shrink-0">Recovery plan</dt>
                    <dd className="text-[#172B24] font-medium sm:text-right">
                      {currentReceipt.recovery}
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                    <dt className="text-[#4E665D] shrink-0">Forecast</dt>
                    <dd className="text-[#172B24] font-medium sm:text-right">
                      {currentReceipt.forecast}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={phase === 'REPAIRING'}
                  onClick={handleStartRepair}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[14px] font-semibold text-[#FFFFFF] bg-[#C92A2A] hover:bg-[#9E1B1B] disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_rgba(225,60,100,0.25)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C92A2A]/35"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>{phase === 'REPAIRING' ? 'Gluing back together...' : 'Put it back together'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReceiptIdx((r) => (r + 1) % SHATTER_RECEIPTS.length)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14px] font-medium text-[#172B24] bg-[#FFFFFF] border border-[#D2E0DA] hover:bg-[#E8F0ED] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C92A2A]/40"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#4E665D]" />
                  <span>Another excuse</span>
                </button>
              </div>
            </div>
          )}

          {/* HEALED snack bar + shatter again + view saved polaroids */}
          {phase === 'HEALED' && (
            <div className="w-full flex flex-col items-center gap-4 animate-pop-in">
              <div className="w-full">
                <p className="text-[12px] text-[#4E665D] mb-2">
                  Bribe it with something nice
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {SNACKS.map((snack) => (
                    <button
                      key={snack.id}
                      type="button"
                      onClick={() => handleGiveSnack(snack)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#172B24] bg-[#FFFFFF] border border-[#D2E0DA] hover:bg-[#E8F0ED] hover:border-[#E5B8B4] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C92A2A]/35"
                    >
                      {snack.id === 'cookie' && <Cookie className="w-3.5 h-3.5 text-[#D18517]" />}
                      {snack.id === 'coffee' && <Coffee className="w-3.5 h-3.5 text-[#8A5A44]" />}
                      {snack.id === 'hug' && <Heart className="w-3.5 h-3.5 text-[#C92A2A]" />}
                      {snack.id === 'playlist' && <Music className="w-3.5 h-3.5 text-[#2D9E7A]" />}
                      <span>{snack.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetToIntact}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[14px] font-semibold text-[#FFFFFF] bg-[#C92A2A] hover:bg-[#9E1B1B] transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_rgba(225,60,100,0.22)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C92A2A]/35"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Shatter again</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playPolaroidClickSound(muted);
                    setShowPolaroidsInHealed((v) => !v);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14px] font-medium text-[#172B24] bg-[#FFFFFF] border border-[#D2E0DA] hover:bg-[#E8F0ED] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C92A2A]/40"
                >
                  <Camera className="w-4 h-4 text-[#C92A2A]" />
                  <span>
                    {showPolaroidsInHealed
                      ? 'Hide polaroids'
                      : `Polaroids (${uploadedCount}/${polaroids.length})`}
                  </span>
                </button>
              </div>

              {showPolaroidsInHealed && (
                <div className="w-full max-w-[780px] mt-3">
                  <PolaroidGallery
                    polaroids={polaroids}
                    onUploadPhoto={handleUploadPhoto}
                    onDeletePhoto={handleDeletePhoto}
                    onUpdateCaption={handleUpdateCaption}
                    onOpenPolaroid={() => playPolaroidClickSound(muted)}
                    entranceKey={polaroidEntranceKey + 100}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Quiet unboxed typographic footer stats */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 pb-4 pt-3">
        <div className="pt-3 border-t border-[#D2E0DA]/80 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-[#4E665D]">
          <span>
            Shatters <strong className="font-semibold text-[#172B24] tabular-nums">{stats.shatters}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Apologies <strong className="font-semibold text-[#172B24] tabular-nums">{stats.apologies}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Polaroids <strong className="font-semibold text-[#172B24] tabular-nums">{uploadedCount}/{polaroids.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Drama level <strong className="font-semibold text-[#172B24]">{getDramaRank(stats.shatters)}</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
