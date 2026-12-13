import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { Motes, useTypewriter } from "../components/ui";
import { SiCharacter, AGE_LABELS, type Age, type Mood } from "../components/SiCharacter";

interface Line {
  text: string;
  mood: Mood;
  ages?: boolean;
  sfx?: "giggle" | "chirp";
  look?: { x: number; y: number };
}

const LINES: Line[] = [
  { text: "…Oh! Someone’s here.", mood: "curious", sfx: "chirp", look: { x: 0.8, y: 0.2 } },
  { text: "Hi. I’m Si AI. I’ll be walking you through this place — part guide, part very curious companion.", mood: "wave", sfx: "chirp" },
  { text: "I’ve looked a few different ways over the years. Watch.", mood: "idle", ages: true },
  { text: "There are three doors: Story, Explore, and Settings. Story is the heart of everything. Explore stays locked until you’ve finished five chapters.", mood: "idle", look: { x: -0.7, y: -0.3 } },
  { text: "I can talk too — but for now my replies are scripted placeholders. The real conversation comes later. I’ll never make up things about the story, I promise.", mood: "think", look: { x: 0.6, y: -0.6 } },
  { text: "Who am I, really? …That’s sealed until the very end. No peeking.", mood: "laugh", sfx: "giggle" },
];

export function SiIntro() {
  const { go } = useApp();
  const [i, setI] = useState(-1);
  const [ageIdx, setAgeIdx] = useState<Age>(3);
  const line = LINES[Math.max(0, i)];
  const { shown, done, skip } = useTypewriter(line.text, i >= 0, 24);

  useEffect(() => {
    const t = window.setTimeout(() => setI(0), 1800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (i < 0) return;
    if (line.sfx === "giggle") audio.giggle();
    if (line.sfx === "chirp") audio.chirp();
    if (!line.ages) {
      setAgeIdx(3);
      return;
    }
    let a = 0;
    setAgeIdx(0);
    const id = window.setInterval(() => {
      a++;
      if (a > 3) {
        window.clearInterval(id);
        return;
      }
      audio.chime(a * 2);
      setAgeIdx(a as Age);
    }, 1500);
    return () => window.clearInterval(id);
  }, [i, line]);

  const next = () => {
    if (!done) return skip();
    if (i < LINES.length - 1) setI(i + 1);
    else go("hub");
  };
  const last = i === LINES.length - 1;

  return (
    <div className="relative h-full w-full overflow-hidden bg-night" onClick={next}>
      {/* room */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #0c0b10 0%, #17131a 62%, #0a090c 62.1%, #0d0b0f 100%)" }} />
      <div className="absolute left-[4%] top-[8%] h-[52%] w-[26%] min-w-[110px]" style={{ background: "linear-gradient(180deg, rgba(220,180,110,0.28), rgba(220,180,110,0.04))", clipPath: "polygon(0 12%, 50% 0, 100% 12%, 100% 100%, 0 100%)" }}>
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-3 gap-[3px] p-[3px] [&>*]:bg-[#0b0a0e]/80">
          {Array.from({ length: 6 }).map((_, k) => <span key={k} />)}
        </div>
      </div>
      <div className="absolute left-[4%] top-[20%] h-[75%] w-[60%] origin-top-left skew-x-[-18deg] opacity-60" style={{ background: "linear-gradient(100deg, rgba(240,200,130,0.16), transparent 70%)", clipPath: "polygon(0 0, 40% 0, 100% 100%, 20% 100%)" }} />
      <div className="absolute inset-x-0 top-[62%] h-px bg-ivory/10" />
      <Motes count={26} />
      <div className="vignette" />

      <div className="absolute left-5 top-5 sm:left-10 sm:top-8"><p className="eyebrow text-gold/80">Meet your guide</p></div>
      <button onClick={(e) => { e.stopPropagation(); go("hub"); }} className="eyebrow absolute right-5 top-5 z-30 text-ivory/35 transition hover:text-ivory sm:right-10 sm:top-8">Skip</button>

      {/* Si */}
      <div className="absolute bottom-0 left-1/2 flex h-[72%] -translate-x-1/2 items-end justify-center sm:left-[58%] sm:h-[82%]">
        <motion.div
          className="relative h-full"
          initial={{ y: "70%" }}
          animate={{ y: i < 0 ? "70%" : i === 0 ? "18%" : "0%" }}
          transition={{ duration: i === 0 ? 1.6 : 1.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <AnimatePresence mode="popLayout">
            <motion.div key={ageIdx} className="h-full" initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 0.6 }}>
              <SiCharacter age={ageIdx} mood={line.ages ? "idle" : line.mood} look={line.look} className="h-full w-auto" />
            </motion.div>
          </AnimatePresence>
          {line.ages && (
            <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 translate-y-full gap-5 pt-3">
              {AGE_LABELS.map((l, k) => (
                <span key={l} className={`eyebrow transition ${k === ageIdx ? "text-gold-soft" : "text-ivory/25"}`}>{l}</span>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* dialogue */}
      <AnimatePresence>
        {i >= 0 && (
          <motion.div className="absolute inset-x-0 bottom-0 z-20" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
            <div className="bg-gradient-to-t from-black via-black/85 to-transparent px-5 pb-8 pt-20 sm:px-[8vw] sm:pb-10">
              <div className="max-w-2xl">
                <p className="eyebrow mb-3 flex items-center gap-4 text-gold"><span className="inline-block h-px w-8 bg-gold" />Si AI</p>
                <p className="serif min-h-[4.2em] text-[clamp(1.25rem,2.6vw,2rem)] leading-snug text-ivory">{shown}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="eyebrow text-ivory/30">{i + 1} / {LINES.length}</span>
                  <button className="eyebrow text-ivory/70 transition hover:text-gold-soft" onClick={(e) => { e.stopPropagation(); next(); }}>
                    {done ? (last ? "Open the doors →" : "Continue →") : "Skip text"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
