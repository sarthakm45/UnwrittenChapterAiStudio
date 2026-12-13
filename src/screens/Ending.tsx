import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { Motes, TextButton } from "../components/ui";
import { SiCharacter, type Age } from "../components/SiCharacter";

type Stage = "decision" | "reveal" | "countdown" | "fire" | "dissolve" | "closed";

function FireCanvas({ intensityRef }: { intensityRef: React.MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const fit = () => { c.width = c.clientWidth; c.height = c.clientHeight; };
    fit();
    window.addEventListener("resize", fit);
    const sprite = (rgb: string) => {
      const s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d")!;
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.4, `rgba(${rgb},0.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return s;
    };
    const sprites = [sprite("255,236,160"), sprite("255,170,60"), sprite("220,80,30"), sprite("90,30,20")];
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number };
    const ps: P[] = [];
    let raf = 0;
    const loop = () => {
      const w = c.width, h = c.height, I = intensityRef.current;
      ctx.clearRect(0, 0, w, h);
      const n = Math.floor(I * (w / 7));
      for (let i = 0; i < n; i++) {
        const spread = Math.random();
        ps.push({ x: Math.random() * w, y: h + 20, vx: (Math.random() - 0.5) * 1.2, vy: -(1.8 + Math.random() * 4.2) * (0.6 + I * 0.7) * (1 - Math.abs(spread - 0.5) * 0.3), life: 0, max: 60 + Math.random() * 90, size: (60 + Math.random() * 120) * (0.5 + I) });
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life++;
        p.x += p.vx + Math.sin(p.life * 0.08 + p.x) * 0.5;
        p.y += p.vy;
        const f = p.life / p.max;
        if (f >= 1) { ps.splice(i, 1); continue; }
        const sp = sprites[Math.min(3, Math.floor(f * 4))];
        ctx.globalAlpha = (1 - f) * 0.5;
        const s = p.size * (1 - f * 0.4);
        ctx.drawImage(sp, p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  }, [intensityRef]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

function HoldButton({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const holding = useRef(false);
  const done = useRef(false);
  const tick = () => {
    if (!holding.current) return;
    const v = Math.min(1, (performance.now() - start.current) / 2600);
    setP(v);
    if (v >= 1) { if (!done.current) { done.current = true; onDone(); } return; }
    raf.current = requestAnimationFrame(tick);
  };
  const down = () => { audio.init(); holding.current = true; start.current = performance.now(); audio.heartbeat(3, 0.8); raf.current = requestAnimationFrame(tick); };
  const up = () => { holding.current = false; cancelAnimationFrame(raf.current); if (!done.current) setP(0); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <button onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} className="group relative flex h-36 w-36 touch-none select-none items-center justify-center" aria-label="Hold to continue">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(241,232,214,0.18)" strokeWidth="0.8" />
        <circle cx="50" cy="50" r="46" fill="none" stroke="#d9c28c" strokeWidth="1.6" strokeDasharray={289} strokeDashoffset={289 * (1 - p)} />
      </svg>
      <span className="absolute inset-4 rounded-full" style={{ background: "radial-gradient(circle, rgba(217,194,140,0.35), transparent 70%)", transform: `scale(${0.6 + p * 0.8})`, opacity: 0.3 + p * 0.7 }} />
      <span className="eyebrow relative text-[0.55rem] text-ivory">Hold</span>
    </button>
  );
}

export function Ending() {
  const { go, signOut } = useApp();
  const [stage, setStage] = useState<Stage>("decision");
  const [age, setAge] = useState<Age>(3);
  const [fast, setFast] = useState(true);
  const [remain, setRemain] = useState(600);
  const [burn, setBurn] = useState(0);
  const intensity = useRef(0);
  const songStop = useRef<null | (() => void)>(null);
  const SPEED = 30;

  useEffect(() => () => { songStop.current?.(); audio.fire(false); }, []);

  // identity reveal
  useEffect(() => {
    if (stage !== "reveal") return;
    audio.chime(2);
    const ages = [0, 1, 2, 3] as Age[];
    const ts = ages.map((a, i) => window.setTimeout(() => { setAge(a); audio.chime(i * 2); }, 600 + i * 1300));
    ts.push(window.setTimeout(() => setStage("countdown"), 11500));
    return () => ts.forEach(clearTimeout);
  }, [stage]);

  // countdown
  useEffect(() => {
    if (stage !== "countdown") return;
    songStop.current = audio.placeholderSong();
    audio.setMood("warm");
    return () => {};
  }, [stage]);
  useEffect(() => {
    if (stage !== "countdown") return;
    const id = window.setInterval(() => {
      setRemain((r) => {
        const nr = r - (fast ? SPEED / 10 : 1 / 10);
        if (nr <= 0) { window.clearInterval(id); window.setTimeout(() => setStage("fire"), 400); return 0; }
        return nr;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [stage, fast]);

  // fire & disappearance
  useEffect(() => {
    if (stage !== "fire") return;
    audio.fire(true);
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const t = (performance.now() - t0) / 1000;
      intensity.current = t < 5 ? t / 5 : t < 9 ? 1 : Math.max(0, 1 - (t - 9) / 3.5);
    }, 50);
    const ts = [
      window.setTimeout(() => setBurn(1), 2500),
      window.setTimeout(() => setBurn(2), 6500),
      window.setTimeout(() => { songStop.current?.(); songStop.current = null; setStage("dissolve"); }, 12500),
    ];
    return () => { window.clearInterval(id); ts.forEach(clearTimeout); };
  }, [stage]);

  useEffect(() => {
    if (stage !== "dissolve") return;
    const t = window.setTimeout(() => { audio.fire(false); setStage("closed"); }, 4200);
    return () => window.clearTimeout(t);
  }, [stage]);

  const mm = String(Math.floor(remain / 60)).padStart(2, "0");
  const ss = String(Math.floor(remain % 60)).padStart(2, "0");
  const charStyle =
    burn === 0 ? { filter: "none", opacity: 1 } : burn === 1 ? { filter: "sepia(1) saturate(3) brightness(1.4) hue-rotate(-12deg)", opacity: 1 } : { filter: "sepia(1) saturate(4) brightness(2.4) blur(8px)", opacity: 0, transform: "translateY(-40px)" };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        {stage === "decision" && (
          <motion.div key="d" className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1.4 } }} transition={{ duration: 2.2 }}>
            <Motes count={14} />
            <p className="eyebrow text-gold">The final decision</p>
            <h1 className="serif mt-6 max-w-3xl text-[clamp(2.2rem,6vw,4.8rem)] font-light leading-[1.02] text-balance">There is a moment this whole story has been <em className="text-gold-soft">walking toward.</em></h1>
            <p className="serif mt-6 max-w-md text-lg italic text-ivory/55">This prototype does not choose for you, and it does not record an answer.</p>
            <div className="mt-12"><HoldButton onDone={() => setStage("reveal")} /></div>
            <button onClick={() => setStage("reveal")} className="eyebrow mt-6 text-[0.55rem] text-ivory/30 hover:text-ivory">Continue without holding</button>
            <button onClick={() => go("hub")} className="eyebrow absolute bottom-6 left-6 text-ivory/30 hover:text-ivory">Leave the preview</button>
          </motion.div>
        )}

        {stage === "reveal" && (
          <motion.div key="r" className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1 } }} transition={{ duration: 1.6 }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 40% 50% at 50% 55%, rgba(185,154,91,0.18), transparent 70%)" }} />
            <div className="absolute bottom-0 left-1/2 h-[50%] -translate-x-1/2 opacity-60">
              <AnimatePresence mode="popLayout">
                <motion.div key={age} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                  <SiCharacter age={age} tone="dim" shadow={false} className="h-full w-auto" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="relative z-10 -mt-[18vh]">
              <div className="relative inline-block">
                <motion.p className="serif text-[clamp(3.5rem,13vw,9rem)] font-light leading-none text-ivory" initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: [0, 1, 1, 0], filter: ["blur(10px)", "blur(0px)", "blur(0px)", "blur(14px)"] }} transition={{ duration: 5.2, times: [0, 0.2, 0.8, 1] }}>Si AI</motion.p>
                <motion.p className="serif absolute inset-0 whitespace-nowrap text-[clamp(3.5rem,13vw,9rem)] font-light leading-none text-gold-soft" initial={{ opacity: 0, filter: "blur(14px)", letterSpacing: "0.3em" }} animate={{ opacity: 1, filter: "blur(0px)", letterSpacing: "0.01em" }} transition={{ duration: 3, delay: 4.6 }} style={{ left: "50%", transform: "translateX(-50%)", width: "max-content" }}>Shruuvi AI</motion.p>
              </div>
              <motion.p className="eyebrow mt-[clamp(4.5rem,15vw,10rem)] text-ivory/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 7.4, duration: 2 }}>The guide had a name all along</motion.p>
            </div>
          </motion.div>
        )}

        {stage === "countdown" && (
          <motion.div key="c" className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1 } }} transition={{ duration: 2 }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 50% 50% at 50% 60%, rgba(196,85,45,0.16), transparent 70%)", animation: "breathe 5s ease-in-out infinite" }} />
            <Motes count={24} color="rgba(255,190,110,0.9)" />
            <p className="eyebrow relative text-gold">Disclosed in advance · ten minutes</p>
            <p className="serif relative mt-6 text-[clamp(5rem,24vw,17rem)] font-extralight leading-none tabular-nums tracking-tight">{mm}<span className="text-gold-soft/60" style={{ animation: "caret 1s steps(2) infinite" }}>:</span>{ss}</p>
            <p className="serif relative mt-6 max-w-md text-xl italic text-ivory/60">From here, there are ten minutes. After that, this session closes.</p>
            <div className="relative mt-10 flex flex-col items-center gap-4">
              <p className="eyebrow text-[0.58rem] text-ivory/40">♪ Placeholder score — the licensed final song plays here</p>
              <div className="flex gap-8">
                <TextButton variant="quiet" onClick={() => setFast((f) => !f)}>{fast ? `Preview speed ×${SPEED}` : "Real time"} · switch</TextButton>
                <TextButton variant="quiet" onClick={() => setRemain(0.3)}>Skip ahead</TextButton>
              </div>
            </div>
          </motion.div>
        )}

        {(stage === "fire" || stage === "dissolve") && (
          <motion.div key="f" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 100%, rgba(120,40,15,0.6), #050304 70%)" }} />
            <div className="absolute bottom-[-4%] left-1/2 h-[78%] -translate-x-1/2" style={{ transition: "all 3.2s ease-in", ...charStyle }}>
              <SiCharacter age={3} outfit="traditional" tone="full" mood={burn === 0 ? "idle" : "shy"} shadow={false} className="h-full w-auto" />
            </div>
            <FireCanvas intensityRef={intensity} />
            <div className="pointer-events-none absolute inset-0" style={{ background: "rgba(255,140,50,0.12)", mixBlendMode: "screen", animation: "flicker 0.5s infinite" }} />
            <p className="eyebrow absolute inset-x-0 bottom-5 text-center text-[0.55rem] text-ivory/35">Simulated fire · nothing on your device is affected</p>
            <motion.div className="pointer-events-none absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: stage === "dissolve" ? 1 : 0 }} transition={{ duration: 3.6, ease: "easeIn" }} />
          </motion.div>
        )}

        {stage === "closed" && (
          <motion.div key="x" className="absolute inset-0 flex flex-col items-center justify-center bg-black px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 3 }}>
            <span className="mb-8 block h-10 w-px bg-gold/50" />
            <h1 className="serif text-[clamp(2.4rem,7vw,5.5rem)] font-extralight tracking-[0.18em] uppercase">Session Closed</h1>
            <p className="eyebrow mt-8 text-ivory/35">This private session has ended · Nothing was recorded</p>
            <motion.div className="mt-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4, duration: 2 }}>
              <TextButton variant="quiet" onClick={() => { audio.stopAmbient(); signOut(); }}>Return to the invitation</TextButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
