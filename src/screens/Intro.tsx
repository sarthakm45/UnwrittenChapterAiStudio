import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";

function Letters({ text, delay = 0, className = "", step = 0.07 }: { text: string; delay?: number; className?: string; step?: number }) {
  return (
    <span className={`inline-flex ${className}`} aria-label={text}>
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={{ opacity: 0, filter: "blur(14px)", y: 18 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ delay: delay + i * step, duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

export function Intro() {
  const { go, setSettings } = useApp();
  const [stage, setStage] = useState<"black" | "title" | "leaving">("black");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1400);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (stage !== "title") return;
    const t = window.setTimeout(() => setStage("leaving"), 12500);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== "leaving") return;
    const t = window.setTimeout(() => go("invite"), 1800);
    return () => window.clearTimeout(t);
  }, [stage, go]);

  const begin = (sound: boolean) => {
    if (sound) {
      audio.init();
      audio.setEnabled(true);
      audio.startAmbient("dark");
    }
    setSettings({ soundChoice: sound ? "on" : "off", muted: !sound });
    setStage("title");
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
      <AnimatePresence>
        {stage === "black" && ready && (
          <motion.div
            key="gate"
            className="absolute inset-0 flex flex-col items-center justify-end gap-8 px-6 pb-[14vh] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            transition={{ duration: 2 }}
          >
            <p className="eyebrow text-ivory/35">Best experienced in the dark, with headphones</p>
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-12">
              <button onClick={() => begin(true)} className="eyebrow border-b border-gold/60 pb-2 text-ivory transition-all duration-500 hover:tracking-[0.55em]">
                Begin with sound
              </button>
              <button onClick={() => begin(false)} className="eyebrow pb-2 text-ivory/40 transition hover:text-ivory">
                Begin in silence
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {stage !== "black" && (
        <motion.div className="relative z-10 flex w-full flex-col items-center px-6 text-center" animate={stage === "leaving" ? { opacity: 0, filter: "blur(10px)", scale: 1.04 } : {}} transition={{ duration: 1.6, ease: "easeInOut" }}>
          {/* a faint light that arrives before the words */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "radial-gradient(closest-side, rgba(185,154,91,0.16), transparent)" }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 6, delay: 0.5 }}
          />
          <motion.p className="eyebrow mb-6 text-gold/80 sm:mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 1.2 }}>
            A private story, told once
          </motion.p>
          <h1 className="serif font-light leading-[0.9] text-ivory">
            <span className="block text-[clamp(1.1rem,3vw,2rem)] italic text-ivory/70">
              <Letters text="Our" delay={2} step={0.12} />
            </span>
            <span className="block text-[clamp(2.7rem,13.5vw,10.5rem)] tracking-[0.04em]">
              <Letters text="UNWRITTEN" delay={3} step={0.09} />
            </span>
            <span className="relative mt-2 block text-[clamp(1.2rem,4.4vw,3.2rem)] tracking-[0.5em] sm:mt-4">
              <Letters text="CHAPTER" delay={5} step={0.1} />
              <motion.svg viewBox="0 0 400 12" className="absolute -bottom-3 left-1/2 h-3 w-[70%] -translate-x-1/2" fill="none" preserveAspectRatio="none">
                <motion.path d="M2 7 C 60 2, 120 11, 200 6 S 340 3, 398 7" stroke="#b99a5b" strokeWidth="1.2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 6.2, ease: "easeInOut" }} />
              </motion.svg>
            </span>
          </h1>
          <motion.p className="serif mt-14 max-w-md text-lg italic text-ivory/65 sm:text-xl text-balance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 2.4, delay: 8 }}>
            “Some stories are never planned. They simply happen.”
          </motion.p>
          <motion.button
            onClick={() => setStage("leaving")}
            className="eyebrow absolute bottom-[-30vh] text-ivory/30 transition hover:text-ivory"
            style={{ bottom: "-26vh" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
          >
            Skip
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
