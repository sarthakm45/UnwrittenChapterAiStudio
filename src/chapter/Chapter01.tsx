import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { Letterbox, SoundToggle, TextButton } from "../components/ui";
import { SceneStyles } from "./kit";
import { SCENES } from "./scenes";

type Mode = "title" | "play" | "paused" | "end";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export function Chapter01() {
  const { go, startScene, setResume, completeChapter, settings, setSettings } = useApp();
  const [mode, setMode] = useState<Mode>(startScene > 0 ? "play" : "title");
  const [idx, setIdx] = useState(startScene);
  const [run, setRun] = useState(0);
  const stopMusic = useRef<null | (() => void)>(null);
  const last = SCENES.length - 1;

  const killMusic = useCallback(() => {
    stopMusic.current?.();
    stopMusic.current = null;
  }, []);

  // start ambience if the visitor chose sound
  useEffect(() => {
    if (audio.ready) audio.startAmbient("dark");
    return killMusic;
  }, [killMusic]);

  // title card → play
  useEffect(() => {
    if (mode !== "title") return;
    const t = window.setTimeout(() => setMode("play"), 5200);
    return () => window.clearTimeout(t);
  }, [mode]);

  // scene clock
  useEffect(() => {
    if (mode !== "play") return;
    const t = window.setTimeout(() => {
      if (idx < last) setIdx(idx + 1);
      else setMode("end");
    }, SCENES[idx].dur);
    return () => window.clearTimeout(t);
  }, [mode, idx, run, last]);

  // mood + resume bookmark
  useEffect(() => {
    if (mode === "play") {
      audio.setMood(SCENES[idx].mood);
      setResume({ chapter: 1, scene: idx });
    }
  }, [mode, idx, setResume]);

  // the music-driven sequence begins with the passage of time
  useEffect(() => {
    if (mode === "play" && idx >= 4) {
      if (!stopMusic.current) stopMusic.current = audio.reveal();
    } else {
      killMusic();
    }
  }, [mode, idx, killMusic]);

  useEffect(() => {
    if (mode === "end") completeChapter(1);
  }, [mode, completeChapter]);

  const jump = useCallback((n: number) => {
    killMusic();
    setIdx(Math.max(0, Math.min(last, n)));
    setRun((r) => r + 1);
    setMode("play");
  }, [killMusic, last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") { e.preventDefault(); setMode((m) => (m === "play" ? "paused" : m === "paused" ? "play" : m)); if (mode === "paused") setRun((r) => r + 1); }
      if (e.key === "ArrowRight" && mode === "play") jump(idx + 1);
      if (e.key === "ArrowLeft" && mode === "play") jump(idx - 1);
      if (e.key === "Escape") setMode((m) => (m === "play" ? "paused" : m));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, idx, jump]);

  const scene = SCENES[idx];
  const Scene = scene.C;
  const playing = mode === "play";

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <SceneStyles />
      {(mode === "play" || mode === "paused") && (
        <AnimatePresence initial={false}>
          <motion.div key={`${scene.id}-${run}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: idx === 0 ? 1.6 : 1 }}>
            <Scene />
          </motion.div>
        </AnimatePresence>
      )}
      <div className="vignette z-10" />
      <Letterbox show={mode !== "title" && mode !== "end"} size="8.5%" />

      {/* HUD — lives inside the bars */}
      {(mode === "play" || mode === "paused") && (
        <>
          <div className="absolute inset-x-0 top-0 z-40 flex h-[8.5%] min-h-[48px] items-center justify-between px-4 sm:px-8">
            <p className="eyebrow text-[0.58rem] text-ivory/70">
              <span className="text-gold">Ch. 01</span> <span className="mx-2 text-ivory/25">/</span> First Glimpse
            </p>
            <div className="flex items-center gap-5 sm:gap-8">
              <SoundToggle />
              <button onClick={() => { killMusic(); go("story"); }} className="eyebrow text-[0.58rem] text-ivory/50 transition hover:text-ivory">Leave</button>
            </div>
          </div>

          {settings.subtitles && playing && (
            <AnimatePresence mode="wait">
              <motion.p key={scene.id} className="serif pointer-events-none absolute inset-x-0 z-40 mx-auto max-w-[90%] text-center text-[clamp(1.05rem,2.2vw,1.7rem)] italic text-ivory sm:max-w-2xl" style={{ bottom: "calc(8.5% + 22px)", textShadow: "0 2px 14px #000, 0 0 2px #000" }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.5 }}>
                {scene.caption}
              </motion.p>
            </AnimatePresence>
          )}

          <div className="absolute inset-x-0 bottom-0 z-40 flex h-[8.5%] min-h-[48px] items-center gap-4 px-4 sm:gap-8 sm:px-8">
            <div className="flex flex-1 gap-1.5">
              {SCENES.map((s, i) => (
                <button key={s.id} onClick={() => jump(i)} className="group relative flex-1 py-3" aria-label={`Scene ${i + 1}: ${s.label}`}>
                  <span className="relative block h-[2px] overflow-hidden bg-ivory/15">
                    <span
                      key={i === idx ? `${run}-${mode}` : i}
                      className="absolute inset-y-0 left-0 block bg-gold-soft"
                      style={i < idx ? { width: "100%" } : i === idx ? { width: "100%", transformOrigin: "left center", animation: `prog ${s.dur}ms linear forwards`, animationPlayState: playing ? "running" : "paused" } : { width: 0 }}
                    />
                  </span>
                  <span className="eyebrow pointer-events-none absolute -top-5 left-0 hidden whitespace-nowrap text-[0.5rem] text-ivory/0 transition group-hover:text-ivory/70 md:block">{ROMAN[i]} · {s.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-5">
              <button onClick={() => jump(idx - 1)} className="eyebrow text-ivory/50 hover:text-ivory" aria-label="Previous scene">‹</button>
              <button onClick={() => { if (playing) setMode("paused"); else { setRun((r) => r + 1); setMode("play"); } }} className="eyebrow w-14 text-ivory/80 hover:text-gold-soft">{playing ? "Pause" : "Play"}</button>
              <button onClick={() => jump(idx + 1)} className="eyebrow text-ivory/50 hover:text-ivory" aria-label="Next scene">›</button>
            </div>
          </div>
          <style>{`@keyframes prog{from{transform:scaleX(0)}to{transform:scaleX(1)}} .prog-x{transform-origin:left}`}</style>
        </>
      )}

      {/* title card */}
      <AnimatePresence>
        {mode === "title" && (
          <motion.div key="title" className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1.6 } }} onClick={() => setMode("play")}>
            <motion.p className="eyebrow text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8, delay: 0.5 }}>Chapter 01</motion.p>
            <motion.h2 className="serif mt-6 text-[clamp(3rem,11vw,8.5rem)] font-light leading-[0.95]" initial={{ opacity: 0, letterSpacing: "0.3em", filter: "blur(12px)" }} animate={{ opacity: 1, letterSpacing: "0.02em", filter: "blur(0px)" }} transition={{ duration: 3, delay: 1, ease: [0.2, 0.7, 0.2, 1] }}>
              First Glimpse
            </motion.h2>
            <motion.p className="serif mt-6 text-lg italic text-ivory/55 sm:text-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 3 }}>Traditional Day</motion.p>
            <p className="eyebrow absolute bottom-8 text-ivory/25">Tap to skip</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* chapter title in the final reveal */}
      <AnimatePresence>
        {mode === "play" && idx === last && (
          <motion.div key="reveal-title" className="pointer-events-none absolute inset-x-0 z-40 flex flex-col items-center text-center" style={{ bottom: "17%" }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 12.6, duration: 2.2 }}>
            <span className="eyebrow text-gold-soft">Chapter 01</span>
            <span className="serif mt-2 text-[clamp(2.2rem,6vw,4.4rem)] font-light leading-none" style={{ textShadow: "0 0 30px rgba(0,0,0,0.6)" }}>First Glimpse</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* pause */}
      <AnimatePresence>
        {mode === "paused" && (
          <motion.div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-black/80 px-6 text-center backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="eyebrow text-gold">Paused</p>
            <h3 className="serif text-5xl font-light">{scene.label}</h3>
            <p className="max-w-sm text-sm text-ivory/45">Scenes restart from their beginning when you resume — the camera moves are directed, not scrubbable.</p>
            <div className="flex flex-col items-center gap-3">
              <TextButton variant="solid" onClick={() => { setRun((r) => r + 1); setMode("play"); }}>Resume scene</TextButton>
              <TextButton variant="quiet" onClick={() => jump(0)}>Restart chapter</TextButton>
              <TextButton variant="quiet" onClick={() => setSettings({ subtitles: !settings.subtitles })}>Subtitles: {settings.subtitles ? "on" : "off"}</TextButton>
              <TextButton variant="quiet" onClick={() => { killMusic(); go("story"); }}>Leave to chapters</TextButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* end card */}
      <AnimatePresence>
        {mode === "end" && (
          <motion.div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }}>
            <p className="eyebrow text-gold">Chapter 01 complete</p>
            <h3 className="serif mt-5 text-[clamp(2.6rem,8vw,6rem)] font-light leading-none">First Glimpse</h3>
            <p className="serif mt-6 max-w-md text-lg italic text-ivory/55">Next milestone: <span className="text-ivory/80">Instagram request</span> — its scene has not been written yet.</p>
            <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:gap-10">
              <TextButton variant="solid" onClick={() => { killMusic(); go("story"); }}>Back to chapters</TextButton>
              <TextButton variant="quiet" onClick={() => jump(0)}>Watch again</TextButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
