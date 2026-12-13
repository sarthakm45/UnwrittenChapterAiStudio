import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { BackButton, Motes, SoundToggle } from "../components/ui";
import { SiCharacter } from "../components/SiCharacter";
import { EchoPond, FourAges, LanternRoom, UnwrittenPage } from "./experiments";

interface Exp { id: string; no: string; title: string; line: string; art: ReactNode; C: (p: { onClose: () => void }) => ReactNode }

const EXPS: Exp[] = [
  {
    id: "lantern", no: "i", title: "The Lantern Room", line: "A dark room, a single light, and six small things someone left behind.", C: LanternRoom,
    art: <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 35% 62%, rgba(255,200,120,0.55), transparent 28%), #0b0908" }} />,
  },
  {
    id: "pond", no: "ii", title: "Echo Pond", line: "Touch the water. Every ripple rings a note.", C: EchoPond,
    art: (
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a1214] to-[#142222]">
        {[0, 1, 2].map((i) => <span key={i} className="absolute left-1/2 top-[62%] block rounded-full border border-gold/40" style={{ width: "50%", aspectRatio: "1", marginLeft: "-25%", marginTop: "-25%", transform: "scaleY(.38)", animation: `ringOut 4s ease-out ${i * 1.3}s infinite` }} />)}
      </div>
    ),
  },
  {
    id: "ages", no: "iii", title: "Four Ages", line: "Line her up, from the smallest to today. Make her wave.", C: FourAges,
    art: (
      <div className="absolute inset-0 bg-[#1a141b]">
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-1 px-2">
          {([0, 1, 2, 3] as const).map((a) => <div key={a} className="w-1/4 opacity-70"><SiCharacter age={a} shadow={false} className="w-full" /></div>)}
        </div>
      </div>
    ),
  },
  {
    id: "page", no: "iv", title: "The Unwritten Page", line: "Write something that no one will ever read.", C: UnwrittenPage,
    art: (
      <div className="absolute inset-0 bg-[#100c0b]">
        <div className="absolute left-1/2 top-[18%] h-[56%] w-[46%] -translate-x-1/2 rotate-[-3deg] bg-paper/90" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 18px, rgba(60,40,20,.2) 18px 19px)" }} />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#c4552d]/40 to-transparent" style={{ animation: "flicker 3s infinite" }} />
      </div>
    ),
  },
];

export function Explore() {
  const { go, exploreUnlocked, progress } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const done = Math.min(5, progress.completed.length);

  if (!exploreUnlocked) {
    return (
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0a1012]">
        <Motes count={14} color="rgba(185,154,91,0.6)" />
        <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7">
          <BackButton onClick={() => go("hub")} label="Doors" />
          <SoundToggle />
        </header>
        <div className="relative z-10 m-auto grid w-full max-w-5xl items-center gap-10 px-6 pb-16 md:grid-cols-2">
          <div>
            <svg viewBox="0 0 120 160" className="mx-auto h-48 w-auto md:mx-0 md:h-72" fill="none" stroke="#d9c28c" strokeWidth="0.8">
              <path d="M10 160 V50 a50 50 0 0 1 100 0 V160" /><path d="M24 160 V54 a36 36 0 0 1 72 0 V160" strokeOpacity="0.5" />
              <circle cx="84" cy="100" r="3" fill="#d9c28c" />
              <g transform="translate(48 60)"><rect x="0" y="14" width="24" height="18" /><path d="M4 14 V8 a8 8 0 0 1 16 0 V14" /></g>
              <path d="M60 160 V132" strokeDasharray="2 3" />
            </svg>
          </div>
          <div>
            <p className="eyebrow text-gold">II · Explore</p>
            <h1 className="serif mt-4 text-[clamp(2.6rem,6vw,5rem)] font-light leading-[0.95]">This door is <em className="text-gold-soft">shut.</em></h1>
            <p className="serif mt-5 max-w-md text-xl italic text-ivory/60">It opens after five chapters of the Story have been completed. Not before. (Si AI has already checked.)</p>
            <div className="mt-8 flex items-center gap-3">
              {Array.from({ length: 5 }).map((_, i) => <span key={i} className={`block h-3 w-10 border ${i < done ? "border-gold-soft bg-gold-soft" : "border-ivory/25"}`} />)}
              <span className="eyebrow ml-3 text-ivory/45">{done} / 5</span>
            </div>
            <button onClick={() => go("story")} className="eyebrow mt-10 border-b border-gold/60 pb-2 text-ivory transition hover:tracking-[0.5em]">Return to the Story</button>
          </div>
        </div>
      </div>
    );
  }

  const cur = EXPS.find((e) => e.id === open);
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      <div className="absolute inset-0 flex flex-col md:flex-row">
        {EXPS.map((x, i) => {
          const grow = hover === null ? 1 : hover === i ? 2.4 : 0.7;
          return (
            <motion.button key={x.id} onMouseEnter={() => { setHover(i); audio.chime(i * 2); }} onMouseLeave={() => setHover(null)} onClick={() => { audio.whoosh(); setOpen(x.id); }}
              className="group relative min-h-0 min-w-0 overflow-hidden border-ivory/10 text-left md:border-l first:md:border-l-0" style={{ flexGrow: grow, flexBasis: 0, transition: "flex-grow 1s cubic-bezier(.2,.7,.2,1)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.2, duration: 1.2 }}>
              <div className={`absolute inset-0 transition-all duration-1000 ${hover === i ? "scale-105 brightness-110" : "brightness-75"}`}>{x.art}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/40" />
              <div className="relative flex h-full flex-col justify-between p-5 sm:p-8">
                <span className="serif text-3xl italic text-gold/80">{x.no}</span>
                <div>
                  <h2 className="serif text-[clamp(1.7rem,3.4vw,3.2rem)] font-light leading-[1]">{x.title}</h2>
                  <p className={`serif mt-3 max-w-xs text-base italic text-ivory/60 transition-all duration-700 md:max-h-0 md:overflow-hidden md:opacity-0 ${hover === i ? "md:max-h-28 md:opacity-100" : ""}`}>{x.line}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between bg-gradient-to-b from-black/70 to-transparent p-5 sm:p-8">
        <div className="pointer-events-auto"><BackButton onClick={() => go("hub")} label="Doors" /></div>
        <div className="pointer-events-auto"><SoundToggle /></div>
      </div>
      <AnimatePresence>{cur && <cur.C key={cur.id} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}
