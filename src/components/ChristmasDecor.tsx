import { useMemo } from 'react';

interface FlakeDef {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: string;
  isStar: boolean;
}

function DetailedSnowflake({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M24 4 L24 44 M6.68 14 L41.32 34 M6.68 34 L41.32 14" />
        <path d="M24 10 L19.5 6.5 M24 10 L28.5 6.5" />
        <path d="M24 38 L19.5 41.5 M24 38 L28.5 41.5" />
        <path d="M12 17 L11 11.5 M12 17 L6.8 19" />
        <path d="M36 31 L37 36.5 M36 31 L41.2 29" />
        <path d="M12 31 L6.8 29 M12 31 L11 36.5" />
        <path d="M36 17 L41.2 19 M36 17 L37 11.5" />
      </g>
    </svg>
  );
}

function AcornIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 64" className={className} aria-hidden="true">
      {/* Stem */}
      <path d="M28 14 C28 8 33 5 36 5" fill="none" stroke="#5E3A22" strokeWidth="3.5" strokeLinecap="round" />
      {/* Nut body */}
      <path
        d="M12 28 C12 46 21 56 28 59 C35 56 44 46 44 28 Z"
        fill="#C98A4B"
        stroke="#5E3A22"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Warm shine on acorn */}
      <path
        d="M20 33 C19 41 21 47 24 51"
        fill="none"
        stroke="#E9B97D"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Cross-hatched acorn cap */}
      <path
        d="M8 25 C8 16 17 12 28 12 C39 12 48 16 48 25 C48 28 45 30 41 30 L15 30 C11 30 8 28 8 25 Z"
        fill="#7A4C2C"
        stroke="#4A2D18"
        strokeWidth="2.5"
      />
      <path
        d="M16 18 L24 28 M24 14 L34 28 M34 15 L42 26 M20 27 L30 14 M30 27 L40 16"
        stroke="#4A2D18"
        strokeWidth="1.4"
        opacity="0.55"
      />
    </svg>
  );
}

function ChristmasTree({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 168" className={className} aria-hidden="true">
      {/* Trunk */}
      <rect x="55" y="136" width="20" height="24" rx="3" fill="#7A4C2C" stroke="#4A2D18" strokeWidth="2.4" />
      {/* Bottom tier */}
      <path d="M12 138 L65 76 L118 138 Z" fill="#184E3A" stroke="#103326" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Snow dusting on bottom tier */}
      <path d="M16 136 Q32 142 46 134 Q65 142 84 134 Q100 142 114 136" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.88" />
      {/* Middle tier */}
      <path d="M22 104 L65 48 L108 104 Z" fill="#1F634A" stroke="#103326" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M26 102 Q44 109 65 101 Q86 109 104 102" fill="none" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" opacity="0.85" />
      {/* Top tier */}
      <path d="M34 70 L65 24 L96 70 Z" fill="#267558" stroke="#103326" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Tinsel garland */}
      <path d="M40 62 Q65 74 90 62" fill="none" stroke="#F4C554" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M28 96 Q65 114 102 96" fill="none" stroke="#F4C554" strokeWidth="2.6" strokeLinecap="round" />
      {/* Ornaments */}
      <circle cx="48" cy="86" r="5" fill="#D92626" stroke="#7A1313" strokeWidth="1.5" />
      <circle cx="78" cy="82" r="5" fill="#F4C554" stroke="#8C6214" strokeWidth="1.5" />
      <circle cx="42" cy="122" r="5.5" fill="#F4C554" stroke="#8C6214" strokeWidth="1.5" />
      <circle cx="67" cy="120" r="5.5" fill="#D92626" stroke="#7A1313" strokeWidth="1.5" />
      <circle cx="92" cy="124" r="5.5" fill="#D92626" stroke="#7A1313" strokeWidth="1.5" />
      <circle cx="60" cy="54" r="4.2" fill="#D92626" stroke="#7A1313" strokeWidth="1.4" />
      {/* Golden star on top */}
      <path
        d="M65 4 L69.5 14 L80 14.8 L71.8 21.5 L74.5 32 L65 26 L55.5 32 L58.2 21.5 L50 14.8 L60.5 14 Z"
        fill="#F6C445"
        stroke="#9A6C12"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Snowman({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 156" className={className} aria-hidden="true">
      {/* Twig arms */}
      <path d="M30 88 L8 72 M15 77 L12 67 M15 77 L6 80" fill="none" stroke="#6B442A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M90 88 L112 72 M105 77 L108 67 M105 77 L114 80" fill="none" stroke="#6B442A" strokeWidth="3.5" strokeLinecap="round" />
      {/* Bottom snowball */}
      <circle cx="60" cy="122" r="30" fill="#FFFFFF" stroke="#B7C8C2" strokeWidth="2.5" />
      {/* Middle snowball */}
      <circle cx="60" cy="84" r="22" fill="#FFFFFF" stroke="#B7C8C2" strokeWidth="2.5" />
      {/* Charcoal buttons */}
      <circle cx="60" cy="80" r="3" fill="#23332D" />
      <circle cx="60" cy="92" r="3" fill="#23332D" />
      <circle cx="60" cy="112" r="3.2" fill="#23332D" />
      {/* Head snowball */}
      <circle cx="60" cy="48" r="18" fill="#FFFFFF" stroke="#B7C8C2" strokeWidth="2.5" />
      {/* Rosy cheeks */}
      <circle cx="49" cy="52" r="3.5" fill="#F4A7A7" opacity="0.7" />
      <circle cx="71" cy="52" r="3.5" fill="#F4A7A7" opacity="0.7" />
      {/* Eyes */}
      <circle cx="53.5" cy="44" r="2.4" fill="#1D2B26" />
      <circle cx="66.5" cy="44" r="2.4" fill="#1D2B26" />
      {/* Carrot nose */}
      <path d="M60 48 L75 51.5 L60 54 Z" fill="#EC7A2B" stroke="#9A4512" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Smile dots */}
      <path d="M53 56 Q60 61 67 56" fill="none" stroke="#1D2B26" strokeWidth="2" strokeLinecap="round" />
      {/* Cranberry scarf */}
      <path d="M40 64 Q60 72 80 64 L78 73 Q60 80 42 73 Z" fill="#C92A2A" stroke="#7A1313" strokeWidth="2" strokeLinejoin="round" />
      <path d="M69 70 L78 92 L67 94 L62 72 Z" fill="#C92A2A" stroke="#7A1313" strokeWidth="2" strokeLinejoin="round" />
      {/* Cute top hat */}
      <rect x="42" y="29" width="36" height="6" rx="3" fill="#23332D" />
      <rect x="47" y="8" width="26" height="23" rx="3" fill="#23332D" />
      <rect x="47" y="24" width="26" height="5" fill="#C92A2A" />
    </svg>
  );
}

function CuteElf({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 120" className={className} aria-hidden="true">
      {/* Elf shoes / legs */}
      <path d="M36 96 L34 110 L24 110 C21 110 21 105 26 104" fill="#1E6B4F" stroke="#103326" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M58 96 L60 110 L70 110 C73 110 73 105 68 104" fill="#1E6B4F" stroke="#103326" strokeWidth="2.2" strokeLinecap="round" />
      {/* Tunic body */}
      <path d="M28 96 L34 62 L62 62 L68 96 Z" fill="#1F6D50" stroke="#103326" strokeWidth="2.3" strokeLinejoin="round" />
      {/* Belt */}
      <rect x="30" y="79" width="36" height="7" rx="2" fill="#3A251B" />
      <rect x="43" y="78" width="10" height="9" rx="1.5" fill="#F4C554" stroke="#8C6214" strokeWidth="1.6" />
      {/* Pointy red collar */}
      <path d="M30 62 L40 70 L48 63 L56 70 L66 62 Z" fill="#D92626" stroke="#7A1313" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Waving left arm */}
      <path d="M33 66 L16 54" stroke="#1F6D50" strokeWidth="7" strokeLinecap="round" />
      <circle cx="15" cy="53" r="4.5" fill="#F8D2B8" stroke="#A67456" strokeWidth="1.6" />
      {/* Right arm */}
      <path d="M63 66 L76 78" stroke="#1F6D50" strokeWidth="7" strokeLinecap="round" />
      <circle cx="77" cy="79" r="4.5" fill="#F8D2B8" stroke="#A67456" strokeWidth="1.6" />
      {/* Pointy ears */}
      <path d="M29 44 L19 41 L28 50 Z" fill="#F8D2B8" stroke="#A67456" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M67 44 L77 41 L68 50 Z" fill="#F8D2B8" stroke="#A67456" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="48" cy="46" r="18" fill="#F8D2B8" stroke="#A67456" strokeWidth="2.1" />
      {/* Rosy cheeks */}
      <circle cx="38" cy="50" r="3.2" fill="#F09A9A" opacity="0.7" />
      <circle cx="58" cy="50" r="3.2" fill="#F09A9A" opacity="0.7" />
      {/* Happy eyes */}
      <circle cx="42" cy="44" r="2.2" fill="#23332D" />
      <circle cx="54" cy="44" r="2.2" fill="#23332D" />
      {/* Smile */}
      <path d="M43 52 Q48 57 53 52" fill="none" stroke="#6E3F2C" strokeWidth="2" strokeLinecap="round" />
      {/* Green elf hat */}
      <path d="M28 36 L48 4 L68 36 Z" fill="#1F6D50" stroke="#103326" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Red brim */}
      <rect x="27" y="31" width="42" height="8" rx="4" fill="#D92626" stroke="#7A1313" strokeWidth="2" />
      {/* White pom-pom */}
      <circle cx="48" cy="6" r="4.5" fill="#FFFFFF" stroke="#B7C8C2" strokeWidth="1.6" />
    </svg>
  );
}

/** Cute Santa hat perched right on the giant pixel heart! */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 86" className={className} aria-hidden="true">
      {/* Main drooping red cap */}
      <path
        d="M12 60 C16 26 42 10 74 16 C86 18 94 28 96 42 C96 48 92 50 86 44 C82 38 78 32 70 32 C64 40 68 52 72 60 Z"
        fill="#D92626"
        stroke="#7A1313"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Subtle shading highlight */}
      <path
        d="M28 48 C34 30 48 22 66 23"
        fill="none"
        stroke="#FF7D7D"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Fluffy white fur brim */}
      <rect
        x="4"
        y="52"
        width="74"
        height="18"
        rx="9"
        fill="#FFFFFF"
        stroke="#B8C8C2"
        strokeWidth="2.6"
      />
      {/* Fluffy white pom-pom */}
      <circle
        cx="95"
        cy="47"
        r="11"
        fill="#FFFFFF"
        stroke="#B8C8C2"
        strokeWidth="2.6"
      />
    </svg>
  );
}

function PineSprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 92 48" className={className} aria-hidden="true">
      <path d="M6 24 Q46 18 86 24" fill="none" stroke="#5E3A22" strokeWidth="3" strokeLinecap="round" />
      <g stroke="#1E5F47" strokeWidth="3" strokeLinecap="round">
        <path d="M18 23 L10 10 M18 23 L10 36" />
        <path d="M32 21 L24 7 M32 21 L24 37" />
        <path d="M46 21 L39 6 M46 21 L39 38" />
        <path d="M60 22 L54 8 M60 22 L54 37" />
        <path d="M74 23 L68 11 M74 23 L68 35" />
      </g>
      {/* Holly berries */}
      <circle cx="44" cy="22" r="4.2" fill="#D92626" stroke="#7A1313" strokeWidth="1.2" />
      <circle cx="51" cy="27" r="4.2" fill="#D92626" stroke="#7A1313" strokeWidth="1.2" />
      <circle cx="41" cy="29" r="3.8" fill="#D92626" stroke="#7A1313" strokeWidth="1.2" />
    </svg>
  );
}

export function ChristmasDecor() {
  const flakes = useMemo<FlakeDef[]>(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const seed = (i * 37) % 100;
        const size = i % 5 === 0 ? 15 + (i % 3) * 4 : 5 + (i % 4) * 2.2;
        return {
          id: i,
          left: `${(i * 3.7 + (seed % 5)) % 98}%`,
          size,
          duration: 10 + (i % 6) * 2.6,
          delay: -(i * 1.15),
          opacity: i % 5 === 0 ? 0.55 : 0.45 + (i % 4) * 0.12,
          drift: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10)}px`,
          isStar: i % 5 === 0,
        };
      }),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Gentle drifting snowfall */}
      {flakes.map((f) => (
        <div
          key={f.id}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': f.drift,
            } as React.CSSProperties
          }
          className="absolute -top-6 animate-snow-fall text-[#A9C4BA]"
        >
          {f.isStar ? (
            <DetailedSnowflake className="w-full h-full" />
          ) : (
            <span className="block w-full h-full rounded-full bg-white shadow-[0_0_4px_rgba(148,179,169,0.5)]" />
          )}
        </div>
      ))}

      {/* Large soft ornamental corner snowflakes */}
      <DetailedSnowflake className="hidden sm:block absolute top-14 left-[5%] w-12 h-12 text-[#C4DAD2] opacity-65 animate-slow-spin" />
      <DetailedSnowflake className="hidden sm:block absolute top-20 right-[6%] w-14 h-14 text-[#C4DAD2] opacity-60 animate-slow-spin-reverse" />
      <DetailedSnowflake className="hidden md:block absolute top-[44%] left-[3%] w-9 h-9 text-[#C4DAD2] opacity-55" />
      <DetailedSnowflake className="hidden md:block absolute top-[40%] right-[4%] w-10 h-10 text-[#C4DAD2] opacity-50" />

      {/* Upper corner pine sprigs & acorns */}
      <div className="hidden sm:block absolute top-2 left-2 rotate-[18deg] opacity-90">
        <PineSprig className="w-24 h-12" />
      </div>
      <div className="hidden sm:block absolute top-2 right-2 -scale-x-100 rotate-[-18deg] opacity-90">
        <PineSprig className="w-24 h-12" />
      </div>
      <AcornIllustration className="hidden md:block absolute top-24 left-[11%] w-9 h-10 -rotate-12 opacity-90" />
      <AcornIllustration className="hidden md:block absolute top-32 right-[12%] w-8 h-9 rotate-15 opacity-85" />

      {/* Soft snowy hills curving across the bottom edge */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-[96px] sm:h-[130px]"
      >
        <path
          d="M0 78 Q220 26 480 76 T980 68 Q1220 24 1440 72 L1440 160 L0 160 Z"
          fill="#EBF2F0"
        />
        <path
          d="M0 104 Q280 58 620 106 T1240 94 Q1360 80 1440 96 L1440 160 L0 160 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Bottom-left cluster: Christmas tree + cheeky waving elf + acorn */}
      <div className="hidden sm:flex items-end absolute bottom-3 left-3 md:left-7 lg:left-12 gap-0">
        <ChristmasTree className="w-24 md:w-32 lg:w-36 h-auto drop-shadow-[0_10px_18px_rgba(24,78,58,0.14)]" />
        <CuteElf className="w-16 md:w-20 lg:w-24 h-auto -ml-5 mb-1 drop-shadow-[0_8px_14px_rgba(24,78,58,0.12)]" />
        <AcornIllustration className="w-7 md:w-8 h-auto -ml-1 mb-2 rotate-12" />
      </div>

      {/* Bottom-right cluster: Cozy snowman + small pine tree + acorn */}
      <div className="hidden sm:flex items-end absolute bottom-3 right-3 md:right-7 lg:right-12 gap-1">
        <AcornIllustration className="w-7 md:w-8 h-auto mb-2 -rotate-12" />
        <Snowman className="w-20 md:w-24 lg:w-28 h-auto drop-shadow-[0_10px_18px_rgba(40,68,58,0.12)]" />
        <ChristmasTree className="w-16 md:w-20 lg:w-24 h-auto -ml-4 mb-1 opacity-95 drop-shadow-[0_8px_14px_rgba(24,78,58,0.12)]" />
      </div>

      {/* Compact mobile corner peeking tree & snowman */}
      <ChristmasTree className="sm:hidden absolute bottom-2 -left-4 w-16 h-auto opacity-85" />
      <Snowman className="sm:hidden absolute bottom-2 -right-3 w-16 h-auto opacity-90" />
    </div>
  );
}
