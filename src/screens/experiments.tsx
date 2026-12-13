import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { SiCharacter, AGE_LABELS, AGE_NAMES, type Age, type Mood } from "../components/SiCharacter";
import { Motes } from "../components/ui";

export function Shell({ title, hint, onClose, children }: { title: string; hint: string; onClose: () => void; children: ReactNode }) {
  return (
    <motion.div className="fixed inset-0 z-[55] overflow-hidden bg-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      {children}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-5 sm:p-8">
        <div>
          <p className="eyebrow text-gold">{title}</p>
          <p className="serif mt-2 max-w-xs text-base italic text-ivory/55 sm:text-lg">{hint}</p>
        </div>
        <button onClick={onClose} className="eyebrow pointer-events-auto text-ivory/60 transition hover:text-ivory">Close</button>
      </div>
    </motion.div>
  );
}

/* ───────────────── The Lantern Room ───────────────── */
const ITEMS = [
  { id: "pen", x: 22, y: 64, label: "A pen. Something was being written.", icon: <path d="M4 34 L30 8 L38 16 L12 42 L2 44 Z M26 12 L34 20" /> },
  { id: "bell", x: 70, y: 26, label: "A bell. It rang once, and everything changed rooms.", icon: <path d="M8 36 C 8 18, 14 8, 22 8 C 30 8, 36 18, 36 36 L40 40 L4 40 Z M18 44 h8" /> },
  { id: "marigold", x: 44, y: 78, label: "A marigold petal. Garlands, somewhere nearby.", icon: <path d="M22 4 C 30 12, 38 14, 40 22 C 36 30, 30 34, 22 40 C 14 34, 8 30, 4 22 C 8 14, 14 12, 22 4 Z M22 14 V30 M14 22 H30" /> },
  { id: "phone", x: 82, y: 70, label: "A phone. A request, waiting to be seen.", icon: <path d="M12 4 h20 v38 h-20 Z M18 36 h8" /> },
  { id: "camera", x: 30, y: 30, label: "A camera. Light, kept for later.", icon: <path d="M4 14 h10 l4 -6 h10 l4 6 h10 v26 h-38 Z M22 34 a8 8 0 1 0 0.01 0" /> },
  { id: "diya", x: 58, y: 52, label: "A small flame. It will outlast the night.", icon: <path d="M6 28 Q 22 46 38 28 Z M22 24 Q 14 14 22 2 Q 30 14 22 24" /> },
];

export function LanternRoom({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -400, y: -400 });
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const move = (e: React.PointerEvent) => setPos({ x: e.clientX, y: e.clientY });
  const R = 150;
  const click = (e: React.PointerEvent, id: string, label: string) => {
    e.stopPropagation();
    const el = e.currentTarget.getBoundingClientRect();
    const d = Math.hypot(el.left + el.width / 2 - pos.x, el.top + el.height / 2 - pos.y);
    if (d > R + 20 && !found.includes(id)) return;
    if (!found.includes(id)) {
      setFound((f) => [...f, id]);
      audio.chime(found.length * 2);
    }
    setMsg(label);
  };
  const all = found.length === ITEMS.length;
  useEffect(() => { if (all) { audio.giggle(); } }, [all]);

  return (
    <Shell title="The Lantern Room" hint="Move the light. Look for small things left behind." onClose={onClose}>
      <div ref={ref} className="absolute inset-0 touch-none cursor-none" onPointerMove={move} onPointerDown={move}>
        <div className="absolute inset-0" style={{ background: "#08070a" }} />
        <div className="absolute inset-0" style={{ WebkitMaskImage: `radial-gradient(circle ${R}px at ${pos.x}px ${pos.y}px, #000 25%, transparent 100%)`, maskImage: `radial-gradient(circle ${R}px at ${pos.x}px ${pos.y}px, #000 25%, transparent 100%)` }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, #3a2a1f, #15100f 70%)" }} />
          <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" fill="none" stroke="#e9cf9a" strokeOpacity="0.35" strokeWidth="0.15">
            {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M0 ${60 + i * 3} H100`} />)}
            <path d="M8 8 h28 v34 h-28 z M22 8 v34 M8 25 h28" /><path d="M64 10 h26 v52 h-26 z" /><path d="M0 60 H100" strokeOpacity="0.6" />
          </svg>
          {ITEMS.map((it) => (
            <svg key={it.id} viewBox="0 0 44 48" className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 sm:h-16 sm:w-16" style={{ left: `${it.x}%`, top: `${it.y}%` }} fill="none" stroke="#ffe0a8" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">{it.icon}</svg>
          ))}
        </div>
        {/* found items stay faintly lit */}
        {ITEMS.map((it) => (
          <button key={it.id} onPointerDown={(e) => click(e, it.id, it.label)} aria-label={it.label} className="absolute z-10 h-16 w-16 -translate-x-1/2 -translate-y-1/2" style={{ left: `${it.x}%`, top: `${it.y}%` }}>
            <svg viewBox="0 0 44 48" className="h-full w-full transition-opacity duration-1000" style={{ opacity: found.includes(it.id) ? 0.55 : 0 }} fill="none" stroke="#d9c28c" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">{it.icon}</svg>
          </button>
        ))}
        <div className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe0a8]" style={{ left: pos.x, top: pos.y, boxShadow: "0 0 30px 12px rgba(255,200,120,0.6)" }} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-6 text-center sm:p-10">
        <AnimatePresence mode="wait">
          <motion.p key={msg || "none"} className="serif mx-auto min-h-[2em] max-w-lg text-xl italic text-gold-soft sm:text-2xl" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{all ? "That’s all of them. …Did you hear a giggle?" : msg}</motion.p>
        </AnimatePresence>
        <p className="eyebrow mt-3 text-ivory/40">{found.length} / {ITEMS.length} found</p>
      </div>
      {all && (
        <motion.div className="pointer-events-none absolute bottom-0 right-4 z-10 h-[34vh] sm:right-[10%]" initial={{ y: "100%" }} animate={{ y: "30%" }} transition={{ duration: 1.4 }}>
          <SiCharacter age={3} mood="laugh" tone="dim" className="h-full w-auto" />
        </motion.div>
      )}
    </Shell>
  );
}

/* ───────────────── Echo Pond ───────────────── */
export function EchoPond({ onClose }: { onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const rip = useRef<{ x: number; y: number; r: number; a: number; max: number }[]>([]);
  const last = useRef(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    const fit = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; };
    fit();
    window.addEventListener("resize", fit);
    let raf = 0;
    const loop = () => {
      const w = c.width, h = c.height;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0a1214"); g.addColorStop(1, "#0f1a1a");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // moon
      const mg = ctx.createRadialGradient(w * 0.7, h * 0.22, 0, w * 0.7, h * 0.22, h * 0.3);
      mg.addColorStop(0, "rgba(240,225,190,0.5)"); mg.addColorStop(1, "rgba(240,225,190,0)");
      ctx.fillStyle = mg; ctx.fillRect(0, 0, w, h);
      ctx.beginPath(); ctx.arc(w * 0.7, h * 0.22, h * 0.035, 0, 7); ctx.fillStyle = "#f0e3c0"; ctx.fill();
      rip.current = rip.current.filter((r) => r.a > 0.01);
      for (const r of rip.current) {
        r.r += (r.max - r.r) * 0.018 + 0.6;
        r.a *= 0.985;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, Math.max(1, r.r - k * 14 * devicePixelRatio), Math.max(1, (r.r - k * 14 * devicePixelRatio) * 0.38), 0, 0, 7);
          ctx.strokeStyle = `rgba(233,207,154,${r.a * (1 - k * 0.3)})`;
          ctx.lineWidth = 1.4 * devicePixelRatio;
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  }, []);

  const drop = useCallback((e: React.PointerEvent, big = false) => {
    const rect = cv.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left) * devicePixelRatio, y = (e.clientY - rect.top) * devicePixelRatio;
    rip.current.push({ x, y, r: 4, a: 0.9, max: (big ? 360 : 220) * devicePixelRatio });
    audio.chime(Math.floor(((e.clientX - rect.left) / rect.width) * 9));
    setCount((n) => n + 1);
  }, []);

  return (
    <Shell title="Echo Pond" hint="Touch the water. Each place has its own note." onClose={onClose}>
      <canvas ref={cv} className="absolute inset-0 h-full w-full touch-none cursor-crosshair" onPointerDown={(e) => drop(e, true)} onPointerMove={(e) => { const n = performance.now(); if (e.buttons === 0 && e.pointerType === "mouse" && n - last.current > 420) { last.current = n; rip.current.push({ x: (e.clientX - cv.current!.getBoundingClientRect().left) * devicePixelRatio, y: (e.clientY - cv.current!.getBoundingClientRect().top) * devicePixelRatio, r: 2, a: 0.28, max: 90 * devicePixelRatio }); } }} />
      <p className="eyebrow pointer-events-none absolute inset-x-0 bottom-8 text-center text-ivory/35">{count === 0 ? "Nothing has touched the water yet" : `${count} ripple${count > 1 ? "s" : ""}, already forgotten`}</p>
    </Shell>
  );
}

/* ───────────────── Four Ages ───────────────── */
const AGE_NOTES = [
  "Pigtails, a mustard frock, and the widest eyes.",
  "Two braids, a pinafore, and a ribbon that keeps escaping.",
  "A hairband, a school tie, and a half-hidden grin.",
  "Long hair, a quiet smile — and a saree for Traditional Day.",
];
export function FourAges({ onClose }: { onClose: () => void }) {
  const [age, setAge] = useState<Age>(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [trad, setTrad] = useState(false);
  const moods: Mood[] = ["idle", "wave", "laugh", "curious", "shy", "walk"];
  return (
    <Shell title="Four Ages" hint="One character, four ways of looking. Placeholder artwork." onClose={onClose}>
      <div className="absolute inset-0" onPointerMove={(e) => setLook({ x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2 })} style={{ background: "radial-gradient(ellipse 50% 60% at 50% 60%, #2a2028, #0a090c 75%)" }}>
        <Motes count={18} />
        <div className="absolute inset-x-0 bottom-[22%] flex h-[56%] items-end justify-center sm:bottom-[18%] sm:h-[64%]">
          <AnimatePresence mode="popLayout">
            <motion.div key={age + (trad ? "t" : "")} className="h-full" initial={{ opacity: 0, y: 20, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.6 }}>
              <SiCharacter age={age} mood={mood} look={look} outfit={trad ? "traditional" : "default"} className="h-full w-auto" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black to-transparent px-5 pb-6 pt-16 sm:px-12">
          <div className="mx-auto max-w-3xl">
            <p className="serif text-center text-xl italic text-ivory/70 sm:text-2xl">{AGE_NOTES[age]}</p>
            <div className="relative mx-auto mt-6 flex max-w-xl items-center justify-between">
              <div className="absolute inset-x-0 top-[6px] h-px bg-ivory/20" />
              {AGE_LABELS.map((l, i) => (
                <button key={l} onClick={() => { setAge(i as Age); audio.chime(i * 2); setMood(i === 0 ? "wave" : "idle"); }} className="group relative flex flex-col items-center gap-3">
                  <span className={`block h-3 w-3 border transition ${i === age ? "border-gold-soft bg-gold-soft" : "border-ivory/40 bg-ink group-hover:border-gold"}`} />
                  <span className={`eyebrow text-[0.58rem] ${i === age ? "text-gold-soft" : "text-ivory/40"}`}>{l}</span>
                  <span className="serif -mt-1 hidden text-sm italic text-ivory/30 sm:block">{AGE_NAMES[i]}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2">
              {moods.map((m) => (
                <button key={m} onClick={() => { setMood(m); if (m === "laugh") audio.giggle(); else audio.chirp(); }} className={`eyebrow text-[0.58rem] transition ${mood === m ? "text-gold-soft" : "text-ivory/40 hover:text-ivory"}`}>{m}</button>
              ))}
              {age === 3 && <button onClick={() => setTrad((t) => !t)} className={`eyebrow text-[0.58rem] ${trad ? "text-gold-soft" : "text-ivory/40 hover:text-ivory"}`}>Traditional Day</button>}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ───────────────── The Unwritten Page ───────────────── */
export function UnwrittenPage({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"write" | "burn" | "gone">("write");
  const embers = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ i, left: 22 + Math.random() * 56, size: 2 + Math.random() * 3, dur: 3 + Math.random() * 4, delay: Math.random() * 1.8 })), []);
  const release = () => {
    if (!text.trim()) return;
    audio.fire(true);
    setState("burn");
    window.setTimeout(() => { audio.fire(false); setState("gone"); }, 5200);
  };
  return (
    <Shell title="The Unwritten Page" hint="Write anything. It is never saved, never sent, never read." onClose={onClose}>
      <div className="absolute inset-0 flex items-center justify-center px-5" style={{ background: "radial-gradient(ellipse 50% 50% at 50% 50%, #241a14, #07060a 75%)" }}>
        <motion.div className="relative aspect-[3/4] w-full max-w-[420px] bg-paper p-8 shadow-[0_40px_90px_rgba(0,0,0,0.8)] sm:p-12" style={{ maxHeight: "74vh", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 33px, rgba(60,40,20,0.14) 33px 34px)" }}
          animate={state === "burn" ? { filter: ["brightness(1) sepia(0)", "brightness(1.4) sepia(0.8)", "brightness(0.2) sepia(1)"], opacity: [1, 1, 0], y: [0, -6, -30] } : state === "gone" ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: state === "burn" ? 5 : 0.6 }}>
          <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 280))} disabled={state !== "write"} placeholder="Once, I meant to say…" className="hand h-full w-full resize-none bg-transparent text-[1.7rem] leading-[34px] text-[#2a2118] outline-none placeholder:text-[#2a2118]/30" />
        </motion.div>
        {state === "burn" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: "linear-gradient(to top, rgba(196,85,45,0.35), transparent)", animation: "flicker 0.4s infinite" }} />
            {embers.map((e) => (
              <span key={e.i} className="absolute rounded-full" style={{ left: `${e.left}%`, top: "62%", width: e.size, height: e.size, background: "#ffb45a", boxShadow: "0 0 10px 2px #e0701c", animation: `mote ${e.dur}s ease-out ${e.delay}s infinite` }} />
            ))}
          </div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 p-6 sm:p-10">
        {state === "write" && (
          <>
            <button onClick={release} disabled={!text.trim()} className="eyebrow border-b border-gold/60 pb-2 text-ivory transition hover:tracking-[0.5em] disabled:opacity-25">Let it go</button>
            <p className="eyebrow text-[0.55rem] text-ivory/30">{text.length} / 280 · stays in this tab, then vanishes</p>
          </>
        )}
        {state === "burn" && <p className="serif text-xl italic text-gold-soft">Letting go…</p>}
        {state === "gone" && (
          <>
            <p className="serif text-2xl italic text-ivory/70">Gone. Nobody read it.</p>
            <button onClick={() => { setText(""); setState("write"); }} className="eyebrow text-ivory/50 hover:text-ivory">A new page</button>
          </>
        )}
      </div>
    </Shell>
  );
}
