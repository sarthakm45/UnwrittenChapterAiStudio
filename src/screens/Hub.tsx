import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp, type Phase } from "../state/AppContext";
import { Motes, SoundToggle } from "../components/ui";
import { SiCharacter } from "../components/SiCharacter";

function StoryArt() {
  return (
    <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="hs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2417" />
          <stop offset="0.55" stopColor="#1a1213" />
          <stop offset="1" stopColor="#0a0809" />
        </linearGradient>
        <linearGradient id="hshaft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#hs)" />
      <g fill="#ffe3b3" opacity="0.9">
        <rect x="210" y="90" width="120" height="150" />
        <rect x="210" y="260" width="120" height="150" opacity="0.8" />
      </g>
      <g stroke="#1a1213" strokeWidth="5"><path d="M270 90 V410 M210 250 H330" /></g>
      <polygon points="210,240 330,240 120,800 -80,800" fill="url(#hshaft)" />
      {/* desks */}
      <g fill="#0b0809"><rect x="30" y="560" width="190" height="14" /><rect x="50" y="574" width="6" height="160" /><rect x="196" y="574" width="6" height="160" /><rect x="220" y="620" width="200" height="14" /></g>
      {/* writing student, from behind */}
      <g fill="#0b0809"><circle cx="118" cy="500" r="26" /><path d="M70 580 C 74 530, 160 530, 166 580 Z" /></g>
    </svg>
  );
}
function ExploreArt({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="he" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1517" />
          <stop offset="1" stopColor="#14201f" />
        </linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffcf86" /><stop offset="1" stopColor="#ffcf86" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="800" fill="url(#he)" />
      {Array.from({ length: 34 }).map((_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 500} r={(i % 3) * 0.5 + 0.5} fill="#e9dfc6" opacity={0.2 + (i % 5) * 0.12} />)}
      {[[90, 250, 1], [260, 380, 0.7], [170, 520, 0.9], [320, 180, 0.5]].map(([x, y, s], i) => (
        <g key={i} opacity={locked ? 0.28 : 1} style={{ animation: `flicker ${3 + i}s infinite` }}>
          <circle cx={x} cy={y} r={60 * s} fill="url(#lamp)" opacity="0.55" />
          <line x1={x} y1="0" x2={x} y2={y - 14 * s} stroke="#c9b27a" strokeWidth="0.8" opacity="0.5" />
          <rect x={x - 8 * s} y={y - 14 * s} width={16 * s} height={26 * s} fill="#ffcf86" opacity="0.9" />
        </g>
      ))}
      <path d="M0 700 C 100 660, 220 720, 400 650 V800 H0Z" fill="#070c0d" />
    </svg>
  );
}
function SettingsArt() {
  return (
    <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <rect width="400" height="800" fill="#121014" />
      <g fill="none" stroke="#b99a5b" strokeOpacity="0.35" strokeWidth="0.8" style={{ transformOrigin: "200px 330px", animation: "swing 22s ease-in-out infinite" }}>
        {[40, 80, 120, 170, 230].map((r) => <circle key={r} cx="200" cy="330" r={r} strokeDasharray={r % 80 === 0 ? "2 6" : "none"} />)}
        <path d="M200 100 V560 M-30 330 H430" />
      </g>
      <circle cx="200" cy="330" r="4" fill="#d9c28c" />
    </svg>
  );
}

interface Door { id: Phase; no: string; title: string; kicker: string; line: string; art: ReactNode }

export function Hub() {
  const { go, progress, exploreUnlocked } = useApp();
  const [hover, setHover] = useState<number | null>(null);
  const done = progress.completed.length;

  const doors: Door[] = [
    { id: "story", no: "I", title: "Story", kicker: progress.resume ? "Resume where you left off" : "Enter the film", line: "Ten milestones, told like a film. This is the main road.", art: <StoryArt /> },
    { id: "explore", no: "II", title: "Explore", kicker: exploreUnlocked ? "Unlocked" : `Locked · ${done} of 5 chapters`, line: exploreUnlocked ? "Strange little rooms, hidden details, small experiments." : "Opens after five chapters of Story. No skipping ahead.", art: <ExploreArt locked={!exploreUnlocked} /> },
    { id: "settings", no: "III", title: "Settings", kicker: "Quietly adjust", line: "Sound, subtitles, accessibility, camera and privacy, session.", art: <SettingsArt /> },
  ];

  const look = hover === null ? { x: 0, y: 0 } : { x: (hover - 1) * 0.9, y: -0.1 };

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      <div className="absolute inset-0 flex flex-col md:flex-row">
        {doors.map((d, i) => {
          const locked = d.id === "explore" && !exploreUnlocked;
          const grow = hover === null ? (i === 0 ? 1.35 : 1) : hover === i ? 2.6 : 0.8;
          return (
            <motion.button
              key={d.id}
              onMouseEnter={() => { setHover(i); audio.chime(i * 2 + 1); }}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => { if (locked) { audio.tick(); return setHover(i); } audio.whoosh(); go(d.id); }}
              className="group relative min-h-0 min-w-0 overflow-hidden border-ivory/10 text-left md:border-l first:md:border-l-0"
              style={{ flexGrow: grow, flexBasis: 0, transition: "flex-grow 1s cubic-bezier(.2,.7,.2,1)" }}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.25, duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
              aria-label={`${d.title}${locked ? " (locked)" : ""}`}
            >
              <div className={`absolute inset-0 transition-all duration-1000 ${hover === i ? "scale-105 brightness-110" : "scale-100 brightness-75"}`}>{d.art}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40" />
              <div className="relative flex h-full flex-col justify-between p-5 sm:p-8 md:p-10 md:pb-[21vh]">
                <span className="serif text-3xl italic text-gold/80 md:text-5xl">{d.no}</span>
                <div>
                  <p className="eyebrow mb-3 flex items-center gap-3 text-gold-soft">
                    {locked && <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor"><rect x="3" y="7" width="10" height="7" /><path d="M5 7V5a3 3 0 0 1 6 0v2" /></svg>}
                    {d.kicker}
                  </p>
                  <h2 className="serif text-[clamp(2.6rem,7.5vw,6.8rem)] font-light leading-[0.9] tracking-tight">{d.title}</h2>
                  <p className={`serif mt-3 max-w-xs text-base italic text-ivory/65 transition-all duration-700 md:text-lg md:max-h-0 md:overflow-hidden md:opacity-0 ${hover === i ? "md:max-h-24 md:opacity-100" : ""}`}>{d.line}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <Motes count={22} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between bg-gradient-to-b from-black/70 to-transparent p-5 sm:p-8">
        <div>
          <p className="eyebrow text-ivory/80">Our Unwritten Chapter</p>
          <p className="eyebrow mt-2 text-[0.55rem] text-gold/70">Choose a door</p>
        </div>
        <div className="pointer-events-auto"><SoundToggle /></div>
      </div>

      {/* Si leans in between the doors */}
      <motion.div className="pointer-events-none absolute bottom-0 left-1/2 hidden h-[40vh] -translate-x-1/2 sm:block" initial={{ y: "100%" }} animate={{ y: "46%" }} transition={{ delay: 1.4, duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}>
        <SiCharacter age={3} mood={hover === null ? "idle" : "curious"} look={look} className="h-full w-auto" />
      </motion.div>
    </div>
  );
}
