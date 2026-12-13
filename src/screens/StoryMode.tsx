import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { BackButton, Motes, SoundToggle, TextButton } from "../components/ui";
import { SiCharacter } from "../components/SiCharacter";
import { CHAPTERS, ROMAN_NUMERALS, type ChapterMeta } from "../data/chapters";

function Poster({ ch }: { ch: ChapterMeta }) {
  if (ch.playable)
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#150f12]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 60% at 50% 38%, rgba(255,214,150,0.65), rgba(196,85,45,0.25) 50%, transparent 75%)" }} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent" />
        <div className="absolute bottom-[-8%] left-1/2 h-[96%] -translate-x-1/2">
          <SiCharacter age={3} outfit="traditional" tone="silhouette" mood="idle" shadow={false} className="h-full w-auto" />
        </div>
        <Motes count={14} color="rgba(255,226,170,0.9)" />
      </div>
    );
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#13111a]">
      <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 34px, #f1e8d6 34px 35px)" }} />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="serif text-[10rem] font-light italic leading-none text-ivory/[0.06]">{ROMAN_NUMERALS[ch.n - 1]}</span>
      </div>
      <p className="hand absolute bottom-6 left-6 text-3xl text-gold/50">still blank…</p>
    </div>
  );
}

function Detail({ ch }: { ch: ChapterMeta }) {
  const { playChapter, progress, go } = useApp();
  const done = progress.completed.includes(ch.n);
  const resume = progress.resume && progress.resume.chapter === ch.n ? progress.resume : null;
  return (
    <div>
      <p className="eyebrow text-gold">Chapter {String(ch.n).padStart(2, "0")} · {ch.milestone}</p>
      <h3 className="serif mt-3 text-4xl font-light leading-none sm:text-5xl">{ch.title}</h3>
      {ch.playable ? (
        <>
          <p className="serif mt-4 max-w-md text-lg italic text-ivory/60">A classroom in the second semester. A bell, a door, a laugh — and the days leading up to Traditional Day. About 70 seconds, the last 38 of them music-driven.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-9 gap-y-3">
            <TextButton variant="solid" onClick={() => { audio.whoosh(); playChapter(1, 0); }}>{done ? "Watch again" : "Begin"}</TextButton>
            {resume && <TextButton variant="line" onClick={() => playChapter(1, resume.scene)}>Resume · scene {resume.scene + 1} of 8</TextButton>}
          </div>
          {done && <p className="eyebrow mt-6 text-[#9bb98a]">✓ Completed</p>}
        </>
      ) : (
        <>
          <p className="serif mt-4 max-w-md text-lg italic text-ivory/50">This is a story milestone, not a finished scene. Nothing has been written or invented for it yet — it waits for the real script.</p>
          <p className="eyebrow mt-6 text-ivory/35">Awaiting script</p>
          {ch.n === 10 && (
            <div className="mt-6">
              <TextButton variant="line" onClick={() => go("ending")}>Prototype: preview the ending sequence</TextButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function StoryMode() {
  const { go, progress } = useApp();
  const [sel, setSel] = useState(1);
  const current = CHAPTERS[sel - 1];

  return (
    <div className="relative h-full w-full overflow-hidden bg-night">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 50% 70% at 85% 40%, rgba(196,85,45,0.14), transparent 70%)" }} />
      <div className="relative z-10 flex h-full flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7">
          <BackButton onClick={() => go("hub")} label="Doors" />
          <div className="flex items-center gap-8">
            <span className="eyebrow hidden text-ivory/40 sm:inline">{progress.completed.length} / 10 complete</span>
            <SoundToggle />
          </div>
        </header>

        <div className="grid min-h-0 flex-1 md:grid-cols-[1.1fr_1fr]">
          <div className="scroll-thin min-h-0 overflow-y-auto px-5 pb-24 sm:px-10">
            <motion.h1 className="serif mb-8 text-[clamp(3rem,8vw,6.5rem)] font-light leading-[0.9]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
              Story<span className="text-gold-soft">.</span>
            </motion.h1>
            <ol>
              {CHAPTERS.map((ch, i) => {
                const active = sel === ch.n;
                const done = progress.completed.includes(ch.n);
                return (
                  <motion.li key={ch.n} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06, duration: 0.9 }} className="border-t border-ivory/10 last:border-b">
                    <button onClick={() => { audio.chime(i); setSel(ch.n); }} onMouseEnter={() => setSel(ch.n)} className="group flex w-full items-baseline gap-4 py-4 text-left sm:gap-6 sm:py-5">
                      <span className={`serif w-10 text-xl italic transition sm:text-2xl ${active ? "text-gold-soft" : "text-ivory/30"}`}>{ROMAN_NUMERALS[i]}</span>
                      <span className={`serif flex-1 text-[clamp(1.3rem,2.6vw,2.2rem)] leading-tight transition-all duration-500 ${active ? "translate-x-2 text-ivory" : ch.playable ? "text-ivory/70" : "text-ivory/35"}`}>{ch.title}</span>
                      <span className="eyebrow text-[0.52rem] text-ivory/35">{done ? "✓" : ch.playable ? "Playable" : "Unwritten"}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div className="overflow-hidden md:hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                          <div className="pb-8 pl-14"><Detail ch={ch} /></div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ol>
          </div>

          <div className="relative hidden min-h-0 flex-col justify-end md:flex">
            <AnimatePresence mode="wait">
              <motion.div key={current.n} className="absolute inset-x-10 bottom-[26%] top-0 border border-ivory/10" style={{ borderRadius: "400px 400px 0 0" }} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                <div className="h-full w-full overflow-hidden" style={{ borderRadius: "400px 400px 0 0" }}><Poster ch={current} /></div>
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div key={current.n} className="relative z-10 px-12 pb-10" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                <Detail ch={current} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
