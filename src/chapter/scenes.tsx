import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { audio } from "../audio/engine";
import { Motes, useAudioPulse } from "../components/ui";
import { SiCharacter } from "../components/SiCharacter";
import { Cam, Depth, Figure, Frame, Petals, Protagonist, Svg } from "./kit";

const later = (fn: () => void, ms: number) => window.setTimeout(fn, ms);

/* ───────────────────────── 1 · A student writing ───────────────────────── */
export function SceneWriting() {
  return (
    <Frame>
      <Cam from={{ scale: 1 }} to={{ scale: 1.16 }} dur={9.5} origin="62% 62%" ease="easeInOut">
        <Depth dx={-26} dur={9.5}>
          <Svg>
            <defs>
              <linearGradient id="w1wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12111a" /><stop offset="1" stopColor="#2b222a" /></linearGradient>
              <linearGradient id="w1win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3d6" /><stop offset="1" stopColor="#f2b96c" /></linearGradient>
              <linearGradient id="w1shaft" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffdca0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffdca0" stopOpacity="0" /></linearGradient>
              <filter id="w1blur"><feGaussianBlur stdDeviation="9" /></filter>
              <clipPath id="w1clip"><rect x="1020" y="120" width="450" height="410" /></clipPath>
            </defs>
            <rect width="1600" height="900" fill="url(#w1wall)" />
            <rect x="80" y="140" width="540" height="270" fill="#16201e" stroke="#2c2118" strokeWidth="12" />
            <g stroke="#9fb0a6" strokeOpacity="0.28" strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M120 190 q40 -14 80 0 t80 0 t80 0 t60 0" /><path d="M120 232 q50 -10 90 0 t90 0 t90 0" /><path d="M120 276 q30 -12 70 0 t70 0 t70 0 t90 0" /><path d="M120 330 h160 M300 330 h120" />
            </g>
            <rect x="1010" y="110" width="470" height="430" fill="#2a1e17" />
            <rect x="1020" y="120" width="450" height="410" fill="url(#w1win)" />
            <g clipPath="url(#w1clip)" filter="url(#w1blur)" opacity="0.65">
              <circle cx="1100" cy="190" r="70" fill="#7f9a5a" /><circle cx="1240" cy="150" r="90" fill="#9bb26a" /><circle cx="1390" cy="230" r="80" fill="#7f9a5a" /><circle cx="1180" cy="340" r="60" fill="#c8b878" />
            </g>
            <g stroke="#2a1e17" strokeWidth="9"><path d="M1245 120 V530 M1020 325 H1470" /></g>
            <polygon points="1020,530 1470,530 1000,900 150,900" fill="url(#w1shaft)" style={{ mixBlendMode: "screen" }} />
            <polygon points="1020,120 1020,530 120,900 120,640" fill="url(#w1shaft)" opacity="0.35" style={{ mixBlendMode: "screen" }} />
          </Svg>
        </Depth>
        {/* the rest of the class, out of focus */}
        <Depth dx={-50} dur={9.5} blur={2}>
          <Svg>
            <g fill="#09080b">
              <rect x="120" y="560" width="400" height="16" /><rect x="190" y="450" width="70" height="72" rx="30" /><path d="M150 560 C 150 500, 300 500, 300 560Z" />
              <rect x="1080" y="590" width="440" height="16" /><circle cx="1220" cy="500" r="36" /><path d="M1170 590 C 1170 530, 1290 530, 1290 590Z" />
              <circle cx="1390" cy="520" r="32" /><path d="M1345 600 C 1345 545, 1440 545, 1440 600Z" />
            </g>
          </Svg>
        </Depth>
        <Depth dx={-90} dur={9.5}>
          <div className="absolute" style={{ left: "27%", top: "29%", width: "30%" }}>
            <Protagonist className="w-full" />
          </div>
          <Svg>
            <defs>
              <linearGradient id="w1desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a352a" /><stop offset="1" stopColor="#1d1411" /></linearGradient>
              <linearGradient id="w1note" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6df" /><stop offset="1" stopColor="#dccfae" /></linearGradient>
            </defs>
            <polygon points="640,716 1500,640 1600,900 480,900" fill="url(#w1desk)" />
            <path d="M640 716 L1500 640" stroke="#e8b472" strokeWidth="2.5" opacity="0.6" />
            <polygon points="870,706 1160,676 1210,790 880,822" fill="url(#w1note)" />
            <g stroke="#a89a78" strokeWidth="1.2" opacity="0.7">
              <path d="M878 735 L1170 706 M882 758 L1180 728 M886 781 L1190 750 M890 802 L1198 770" />
            </g>
            <g stroke="#1b1d2c" strokeWidth="3" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1} style={{ animation: "dash 7s 0.8s linear forwards" }}>
              <path pathLength={1} strokeDasharray={1} d="M900 744 q9 -14 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" />
              <path pathLength={1} strokeDasharray={1} d="M906 768 q8 -12 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" />
            </g>
            <g style={{ animation: "pen 2.4s ease-in-out infinite" }}>
              <path d="M830 530 C 900 600, 960 680, 1002 722" stroke="#1c2233" strokeWidth="46" strokeLinecap="round" fill="none" />
              <path d="M830 530 C 900 600, 960 680, 1002 722" stroke="#50566a" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6" transform="translate(16 -6)" />
              <ellipse cx="1012" cy="728" rx="26" ry="17" fill="#8a6350" />
              <path d="M1018 722 L1068 676" stroke="#0f0f14" strokeWidth="5" strokeLinecap="round" />
            </g>
          </Svg>
        </Depth>
      </Cam>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 40% 50% at 72% 28%, rgba(255,214,150,0.35), transparent 70%)", mixBlendMode: "screen", animation: "breathe 6s ease-in-out infinite" }} />
      <Motes count={38} color="rgba(255,226,170,0.9)" />
    </Frame>
  );
}

/* ───────────────────────── 2 · The bell ───────────────────────── */
export function SceneBell() {
  const [ring, setRing] = useState(false);
  const [min, setMin] = useState(0);
  useEffect(() => {
    const ts = [0, 1, 2, 3].map((i) => later(() => { audio.tick(); setMin(i + 1); }, 300 + i * 450));
    ts.push(later(() => { setRing(true); audio.bell(); }, 2300));
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <Frame>
      <div className="absolute inset-0" style={ring ? { animation: "shake 0.12s linear 12" } : undefined}>
        <Cam from={{ scale: 1.15 }} to={{ scale: ring ? 1.02 : 1.08 }} dur={5} origin="50% 55%">
          <Svg>
            <defs>
              <linearGradient id="b2bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d0c11" /><stop offset="1" stopColor="#241d1e" /></linearGradient>
              <linearGradient id="b2brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6b4a1c" /><stop offset="0.35" stopColor="#f0cb7c" /><stop offset="0.6" stopColor="#c19540" /><stop offset="1" stopColor="#5a3d17" /></linearGradient>
              <radialGradient id="b2glow"><stop offset="0" stopColor="#ffdca0" stopOpacity="0.5" /><stop offset="1" stopColor="#ffdca0" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#b2bg)" />
            <circle cx="800" cy="420" r="420" fill="url(#b2glow)" />
            {/* clock */}
            <g transform="translate(800 230)">
              <circle r="118" fill="#2a2018" /><circle r="108" fill="#ece1c8" />
              {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="0" y1="-98" x2="0" y2={i % 3 === 0 ? -80 : -88} stroke="#2a2018" strokeWidth={i % 3 === 0 ? 4 : 2} transform={`rotate(${i * 30})`} />)}
              <line x1="0" y1="0" x2="0" y2="-52" stroke="#2a2018" strokeWidth="6" strokeLinecap="round" transform="rotate(-62)" />
              <g style={{ transform: `rotate(${-24 + min * 6}deg)`, transition: "transform .3s cubic-bezier(.5,1.8,.5,1)" }}>
                <line x1="0" y1="0" x2="0" y2="-84" stroke="#a63a2f" strokeWidth="3" strokeLinecap="round" />
              </g>
              <circle r="6" fill="#2a2018" />
            </g>
            {/* bracket + bell */}
            <rect x="720" y="372" width="160" height="14" fill="#1a1411" />
            <g transform="translate(800 386)">
              <g style={{ transformOrigin: "0px 0px", animation: ring ? "swing 0.22s ease-in-out infinite" : undefined }}>
                <line x1="0" y1="0" x2="0" y2="22" stroke="#1a1411" strokeWidth="10" />
                <path d="M-80 200 C -78 110, -48 50, 0 44 C 48 50, 78 110, 80 200 L 108 224 L -108 224 Z" fill="url(#b2brass)" />
                <path d="M-108 224 L 108 224" stroke="#f6dc9a" strokeWidth="3" opacity="0.7" />
                <circle cx="0" cy="238" r="16" fill="#4a3515" />
              </g>
            </g>
            {ring && [0, 1, 2].map((i) => (
              <circle key={i} cx="800" cy="560" r="150" fill="none" stroke="#f6dc9a" strokeWidth="2" style={{ transformOrigin: "800px 560px", animation: `ringOut 1.6s ease-out ${i * 0.45}s infinite` }} />
            ))}
          </Svg>
        </Cam>
      </div>
      {ring && <div className="pointer-events-none absolute inset-0 bg-white" style={{ animation: "flash 0.6s ease-out forwards" }} />}
    </Frame>
  );
}

/* ───────────────────────── 3 · The door and returning students ───────────────────────── */
const WALKERS = [
  { delay: 1.8, tint: "#7a3a4a", dur: 3.6, endX: 12 },
  { delay: 2.5, tint: undefined, dur: 3.4, endX: 20 },
  { delay: 3.1, tint: "#3a5a56", dur: 3.5, endX: 6 },
  { delay: 3.8, tint: undefined, dur: 3.2, endX: 32 },
];
export function SceneDoor() {
  useEffect(() => {
    const t = later(() => audio.door(), 500);
    const t2 = later(() => audio.chirp(), 4700);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []);
  return (
    <Frame>
      <Cam from={{ scale: 1.04, x: 0 }} to={{ scale: 1.14, x: -30 }} dur={8.5} origin="60% 60%">
        <Depth dx={-24} dur={8.5}>
          <Svg>
            <defs>
              <linearGradient id="d3wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14121a" /><stop offset="1" stopColor="#272029" /></linearGradient>
              <linearGradient id="d3door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff4d8" /><stop offset="1" stopColor="#f6c680" /></linearGradient>
              <linearGradient id="d3leaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a2a20" /><stop offset="1" stopColor="#5a4030" /></linearGradient>
              <linearGradient id="d3spill" x1="0.5" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffdca0" stopOpacity="0.6" /><stop offset="1" stopColor="#ffdca0" stopOpacity="0" /></linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#d3wall)" />
            <rect x="780" y="160" width="300" height="620" fill="#0b090c" />
            <rect x="796" y="176" width="268" height="604" fill="url(#d3door)" />
            <g style={{ animation: "doorOpen 1.8s 0.6s cubic-bezier(.5,0,.2,1) forwards", transformBox: "fill-box", transformOrigin: "0% 50%" }}>
              <rect x="796" y="176" width="268" height="604" fill="url(#d3leaf)" />
              <rect x="830" y="215" width="200" height="200" fill="none" stroke="#2a1d15" strokeWidth="5" />
              <circle cx="1034" cy="490" r="8" fill="#d9b868" />
            </g>
            <motion.polygon points="796,780 1064,780 760,900 -200,900" fill="url(#d3spill)" style={{ mixBlendMode: "screen" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 1.8 }} />
          </Svg>
        </Depth>
        {/* students coming back in */}
        {WALKERS.map((w, i) => (
          <motion.div key={i} className="absolute" style={{ aspectRatio: "70/180", translate: "-50% 0" }}
            initial={{ left: "57%", bottom: "17%", height: "34%", opacity: 0 }}
            animate={{ left: `${w.endX}%`, bottom: "-3%", height: "86%", opacity: [0, 1, 1, 1] }}
            transition={{ delay: w.delay, duration: w.dur, ease: [0.4, 0.1, 0.6, 1] }}>
            <Figure tint={w.tint} className="h-full w-full" />
          </motion.div>
        ))}
        {/* her */}
        <motion.div className="absolute" style={{ aspectRatio: "240/440", translate: "-50% 0" }}
          initial={{ left: "57%", bottom: "17%", height: "36%", opacity: 0 }}
          animate={{ left: "47%", bottom: "-4%", height: "96%", opacity: 1 }}
          transition={{ delay: 4.6, duration: 3.6, ease: [0.3, 0.1, 0.5, 1] }}>
          <SiCharacter age={3} mood="laugh" tone="silhouette" shadow={false} className="h-full w-full" />
        </motion.div>
        <Depth dx={-70} dur={8.5} blur={3}>
          <div className="absolute" style={{ left: "-2%", top: "44%", width: "34%" }}><Protagonist className="w-full" turn={0} /></div>
        </Depth>
      </Cam>
      <Motes count={22} color="rgba(255,226,170,0.8)" />
    </Frame>
  );
}

/* ───────────────────────── 4 · The laugh ───────────────────────── */
export function SceneLaugh() {
  useEffect(() => {
    const ts = [later(() => audio.giggle(), 900), later(() => audio.giggle(), 3300), later(() => audio.heartbeat(3, 0.9), 4200)];
    return () => ts.forEach(clearTimeout);
  }, []);
  const bokeh = [[300, 220, 70], [520, 400, 46], [1180, 180, 90], [1330, 420, 60], [980, 560, 40], [140, 520, 52], [700, 120, 34], [1450, 250, 40]];
  return (
    <Frame>
      <Cam from={{ scale: 1.05 }} to={{ scale: 1.22, x: -20 }} dur={8.5} origin="64% 40%">
        <Depth dx={-20} dur={8.5} blur={7}>
          <Svg>
            <defs>
              <linearGradient id="l4bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#201a22" /><stop offset="0.6" stopColor="#6a4a38" /><stop offset="1" stopColor="#e9b46c" /></linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#l4bg)" />
            {bokeh.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#ffdca0" opacity={0.2 + (i % 3) * 0.12} />)}
            <rect x="900" y="100" width="520" height="440" fill="#ffecc4" opacity="0.8" />
            <g fill="#0f0c10" opacity="0.8"><rect x="100" y="640" width="560" height="22" /><rect x="900" y="660" width="700" height="24" /></g>
          </Svg>
        </Depth>
        {/* laugh ripples */}
        <div className="absolute" style={{ left: "63%", top: "28%", width: 0, height: 0 }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="absolute -left-[12vw] -top-[12vw] block h-[24vw] w-[24vw] rounded-full border border-[#ffe0aa]/60" style={{ animation: `ringOut 2.6s ease-out ${i * 0.65}s infinite` }} />
          ))}
        </div>
        <Depth dx={-34} dur={8.5}>
          <motion.div className="absolute" style={{ left: "64%", bottom: "-6%", height: "98%", aspectRatio: "240/440", translate: "-50% 0" }}
            initial={{ filter: "blur(10px)", opacity: 0 }} animate={{ filter: "blur(0px)", opacity: 1 }} transition={{ duration: 2.6, delay: 0.3 }}>
            <SiCharacter age={3} mood="laugh" tone="dim" veil={0.92} shadow={false} className="h-full w-full" />
          </motion.div>
        </Depth>
        <Depth dx={-80} dur={8.5} blur={9}>
          <div className="absolute" style={{ left: "-6%", top: "46%", width: "40%" }}><Protagonist className="w-full" turn={3} /></div>
        </Depth>
      </Cam>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 30% 40% at 64% 24%, rgba(255,236,196,0.55), transparent 70%)", mixBlendMode: "screen", animation: "breathe 3s ease-in-out infinite" }} />
      <Motes count={30} color="rgba(255,236,190,0.9)" />
    </Frame>
  );
}

/* ───────────────────────── 5 · Days pass ───────────────────────── */
export function SceneDays() {
  const [d, setD] = useState(1);
  useEffect(() => {
    const id = window.setInterval(() => setD((x) => { if (x >= 12) { clearInterval(id); return x; } audio.tick(); return x + 1; }), 600);
    return () => clearInterval(id);
  }, []);
  return (
    <Frame>
      <Cam from={{ scale: 1.0 }} to={{ scale: 1.1 }} dur={8.5} origin="50% 40%">
        <Svg>
          <defs>
            <linearGradient id="y5bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f0e14" /><stop offset="1" stopColor="#201a1f" /></linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#y5bg)" />
        </Svg>
        <div className="absolute overflow-hidden" style={{ left: "36%", top: "9%", width: "28%", height: "58%", borderRadius: "999px 999px 0 0", boxShadow: "0 0 0 10px #1a1411, 0 0 120px rgba(255,200,130,0.25)" }}>
          <div className="absolute inset-0" style={{ animation: "sky 2.8s linear infinite" }} />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute inset-y-0 left-1/2 w-[6px] -translate-x-1/2 bg-[#1a1411]" />
          <div className="absolute inset-x-0 top-[38%] h-[6px] bg-[#1a1411]" />
        </div>
        <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: "70%" }}>
          <p className="eyebrow text-gold-soft/80">Day</p>
          <div className="relative h-[16vw] max-h-[130px] w-full overflow-hidden text-center [perspective:600px]" style={{ height: "clamp(70px,11vw,150px)" }}>
            <AnimatePresence mode="popLayout">
              <motion.span key={d} className="serif absolute inset-x-0 block text-[clamp(4rem,10vw,9rem)] font-light leading-none" initial={{ rotateX: -80, opacity: 0, y: -20 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} exit={{ rotateX: 80, opacity: 0, y: 20 }} transition={{ duration: 0.35 }}>
                {String(d).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="mt-3 flex gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="block h-6 w-px bg-ivory transition-all duration-300" style={{ opacity: i < d ? 0.8 : 0.12, transform: `scaleY(${i < d ? 1 : 0.4})` }} />
            ))}
          </div>
        </div>
      </Cam>
      <Motes count={20} />
    </Frame>
  );
}

/* ───────────────────────── Corridor (shared by 6, 7, 8) ───────────────────────── */
function Corridor({ glow = 0.6, banner = true, rangoli = true, id }: { glow?: number; banner?: boolean; rangoli?: boolean; id: string }) {
  const wallL = (t: number) => ({ x: 560 * t, top: 250 * t, bot: 900 - 280 * t });
  const ts = [0.0, 0.2, 0.42, 0.64];
  const garlandCol = ["#f08a24", "#f6c030", "#e0701c"];
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1a1218" /><stop offset="1" stopColor="#3a2a28" /></linearGradient>
        <linearGradient id={`${id}wallR`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#1a1218" /><stop offset="1" stopColor="#3a2a28" /></linearGradient>
        <linearGradient id={`${id}floor`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1a1214" /><stop offset="1" stopColor="#5a4030" /></linearGradient>
        <radialGradient id={`${id}end`} cx="50%" cy="55%" r="65%"><stop offset="0" stopColor="#fffbe8" /><stop offset="0.5" stopColor="#ffe0a0" /><stop offset="1" stopColor="#e8a050" /></radialGradient>
        <radialGradient id={`${id}halo`}><stop offset="0" stopColor="#ffe6b0" stopOpacity={glow} /><stop offset="1" stopColor="#ffe6b0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="#0c0a0e" />
      <polygon points="0,0 1600,0 1040,250 560,250" fill="#15101a" />
      <polygon points="0,0 560,250 560,620 0,900" fill={`url(#${id}wall)`} />
      <polygon points="1600,0 1040,250 1040,620 1600,900" fill={`url(#${id}wallR)`} />
      <polygon points="0,900 560,620 1040,620 1600,900" fill={`url(#${id}floor)`} />
      <rect x="560" y="250" width="480" height="370" fill={`url(#${id}end)`} />
      <circle cx="800" cy="440" r="520" fill={`url(#${id}halo)`} style={{ mixBlendMode: "screen" }} />
      {/* pillars */}
      {ts.map((t, i) => {
        const a = wallL(t), b = wallL(t + 0.07);
        return (
          <g key={i} fill="#0e0a0d">
            <polygon points={`${a.x},${a.top} ${b.x},${b.top} ${b.x},${b.bot} ${a.x},${a.bot}`} />
            <polygon points={`${1600 - a.x},${a.top} ${1600 - b.x},${b.top} ${1600 - b.x},${b.bot} ${1600 - a.x},${a.bot}`} />
          </g>
        );
      })}
      {/* garlands: along walls and across */}
      {ts.slice(0, 3).map((t, i) => {
        const a = wallL(t + 0.035), b = wallL(ts[i + 1] + 0.035);
        const sag = (b.x - a.x) * 0.32;
        return (
          <g key={i} fill="none" strokeLinecap="round">
            {[0, 1].map((k) => <path key={`l${k}`} d={`M ${a.x} ${a.top + 18} Q ${(a.x + b.x) / 2} ${(a.top + b.top) / 2 + sag + 30} ${b.x} ${b.top + 18}`} stroke={garlandCol[k]} strokeWidth={14 - i * 3 - k * 3} strokeDasharray={`0 ${12 - i * 2.4}`} strokeDashoffset={k * 6} />)}
            {[0, 1].map((k) => <path key={`r${k}`} d={`M ${1600 - a.x} ${a.top + 18} Q ${1600 - (a.x + b.x) / 2} ${(a.top + b.top) / 2 + sag + 30} ${1600 - b.x} ${b.top + 18}`} stroke={garlandCol[k]} strokeWidth={14 - i * 3 - k * 3} strokeDasharray={`0 ${12 - i * 2.4}`} strokeDashoffset={k * 6} />)}
            <path d={`M ${a.x} ${a.top + 18} Q 800 ${a.top + 18 + (1600 - 2 * a.x) * 0.16} ${1600 - a.x} ${a.top + 18}`} stroke={garlandCol[2]} strokeWidth={15 - i * 3} strokeDasharray={`0 ${13 - i * 2.5}`} />
            <path d={`M ${a.x} ${a.top + 18} Q 800 ${a.top + 18 + (1600 - 2 * a.x) * 0.16} ${1600 - a.x} ${a.top + 18}`} stroke={garlandCol[1]} strokeWidth={9 - i * 2} strokeDasharray={`0 ${13 - i * 2.5}`} strokeDashoffset="6" />
          </g>
        );
      })}
      {banner && (
        <g>
          <path d="M360 90 Q 800 150 1240 90 L1240 190 Q 800 250 360 190 Z" fill="#6e1f2e" />
          <path d="M360 90 Q 800 150 1240 90" stroke="#d9b868" strokeWidth="4" fill="none" />
          <path d="M360 190 Q 800 250 1240 190" stroke="#d9b868" strokeWidth="4" fill="none" />
          <text x="800" y="186" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="58" letterSpacing="16" fill="#f1dfa8" style={{ fontVariant: "small-caps" }}>TRADITIONAL DAY</text>
        </g>
      )}
      {rangoli && (
        <g transform="translate(800 780) scale(1 0.26)">
          <circle r="300" fill="#2a1a1c" opacity="0.7" />
          {[280, 240, 200, 160, 120, 80].map((r, i) => <circle key={r} r={r} fill="none" stroke={["#c4552d", "#f2a93b", "#e8e0c8", "#b4616a", "#f6c85f", "#c4552d"][i]} strokeWidth={i % 2 ? 10 : 6} strokeDasharray={i % 2 ? "2 12" : "none"} strokeLinecap="round" />)}
          {Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx="0" cy="-205" rx="22" ry="52" fill={i % 2 ? "#f2a93b" : "#c4552d"} transform={`rotate(${i * 30})`} opacity="0.95" />)}
          <circle r="42" fill="#f6e3b0" />
        </g>
      )}
      {/* diyas */}
      {[[330, 800, 1], [1270, 800, 1], [470, 700, 0.7], [1130, 700, 0.7], [640, 640, 0.45], [960, 640, 0.45]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} style={{ animation: `flicker ${2 + i * 0.3}s infinite` }}>
          <circle r="46" fill="#ffc870" opacity="0.28" />
          <path d="M-16 0 Q 0 22 16 0 Z" fill="#8a4a2a" /><path d="M0 -4 Q -9 -18 0 -34 Q 9 -18 0 -4Z" fill="#ffd27a" />
        </g>
      ))}
    </Svg>
  );
}

/* ───────────────────────── 6 · Traditional Day preparation ───────────────────────── */
export function ScenePrep() {
  const crossers = [
    { from: -10, to: 108, bottom: "-4%", h: "74%", tint: "#c4552d", delay: 0.6, dur: 6.5 },
    { from: 110, to: -12, bottom: "6%", h: "52%", tint: "#b4616a", delay: 1.6, dur: 6 },
    { from: -10, to: 108, bottom: "13%", h: "38%", tint: "#f2a93b", delay: 3.2, dur: 5.5 },
    { from: 110, to: -10, bottom: "16%", h: "30%", tint: "#3a5a56", delay: 4.4, dur: 4.4 },
  ];
  return (
    <Frame>
      <Cam from={{ scale: 1.0 }} to={{ scale: 1.32 }} dur={9.5} origin="50% 48%" ease="easeIn">
        <Corridor id="p6" glow={0.5} />
        {crossers.map((c, i) => (
          <motion.div key={i} className="absolute" style={{ aspectRatio: "70/180", translate: "-50% 0", bottom: c.bottom, height: c.h, zIndex: 2 }}
            initial={{ left: `${c.from}%`, scaleX: c.from < 0 ? 1 : -1 }} animate={{ left: `${c.to}%` }} transition={{ delay: c.delay, duration: c.dur, ease: "linear" }}>
            <Figure tint={c.tint} className="h-full w-full" rim="#ffc870" />
          </motion.div>
        ))}
      </Cam>
      <Petals count={26} />
      <Motes count={26} color="rgba(255,200,120,0.9)" />
    </Frame>
  );
}

/* ───────────────────────── 7 · Everyone waits ───────────────────────── */
export function SceneWait() {
  useEffect(() => {
    const t = later(() => audio.heartbeat(6, 0.84), 200);
    return () => clearTimeout(t);
  }, []);
  const crowd = [0.06, 0.2, 0.34, 0.5].flatMap((t, i) => {
    const x = 560 * t + 80 * (1 - t) + 40;
    const feetY = 900 - 280 * t - 30;
    const h = 0.7 * (1 - 0.85 * t);
    const tints = ["#7a3a4a", undefined, "#c4552d", "#3a5a56", undefined, "#b4616a"];
    return [-1, 1].map((s) => ({ key: `${i}${s}`, left: s === -1 ? x : 1600 - x, bottom: ((900 - feetY) / 900) * 100, h: h * 100, tint: tints[(i * 2 + (s === 1 ? 1 : 0)) % tints.length], flip: s === 1 }));
  });
  return (
    <Frame>
      <Cam from={{ scale: 1.05 }} to={{ scale: 1.26 }} dur={6.5} origin="50% 46%">
        <Corridor id="w7" glow={0.75} banner={false} />
        <div className="pointer-events-none absolute" style={{ left: "35%", top: "27.7%", width: "30%", height: "41%", background: "radial-gradient(ellipse, rgba(255,246,214,0.95), transparent 70%)", mixBlendMode: "screen", animation: "pulseGlow 0.84s ease-in-out infinite" }} />
        {crowd.map((c) => (
          <div key={c.key} className="absolute" style={{ left: `${(c.left / 1600) * 100}%`, bottom: `${c.bottom}%`, height: `${c.h}%`, aspectRatio: "70/180", translate: "-50% 0", transform: c.flip ? "scaleX(-1)" : undefined }}>
            <Figure still tint={c.tint} className="h-full w-full" rim="#ffd9a0" lean={c.flip ? -2 : 2} />
          </div>
        ))}
        <Depth dx={-20} dur={6.5} blur={4}>
          <div className="absolute" style={{ left: "34%", top: "56%", width: "32%" }}><Protagonist className="w-full" turn={-5} /></div>
        </Depth>
      </Cam>
      <Petals count={14} />
      <Motes count={24} color="rgba(255,226,170,0.9)" />
    </Frame>
  );
}

/* ───────────────────────── 8 · Her entrance ───────────────────────── */
export function SceneEntrance() {
  const root = useRef<HTMLDivElement>(null);
  useAudioPulse(root);
  const [t, setT] = useState(0); // phase 0 far · 1 near silhouette · 2 dim · 3 full
  const [veil, setVeil] = useState(1);
  const [mood, setMood] = useState<"idle" | "shy">("idle");
  useEffect(() => {
    const ts = [
      later(() => setT(1), 5200),
      later(() => setT(2), 8200),
      later(() => setT(3), 10200),
      later(() => setVeil(0), 11200),
      later(() => setMood("shy"), 13600),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  const tone = t <= 1 ? "silhouette" : t === 2 ? "dim" : "full";
  return (
    <div ref={root} className="absolute inset-0">
      <Frame>
        <Cam from={{ scale: 1.0 }} to={{ scale: 1.16 }} dur={15} origin="50% 50%" ease="linear">
          <motion.div className="absolute inset-0" animate={{ filter: t >= 1 ? "blur(12px)" : "blur(0px)" }} transition={{ duration: 1.6, delay: 0.1 }}>
            <Corridor id="e8" glow={1} banner={false} rangoli={t < 1} />
          </motion.div>
        </Cam>

        {/* distant silhouette approaching through the light */}
        <AnimatePresence>
          {t === 0 && (
            <motion.div key="far" className="absolute" style={{ aspectRatio: "240/440", translate: "-50% 0", left: "50%" }}
              initial={{ height: "22%", bottom: "32%", opacity: 0 }} animate={{ height: "44%", bottom: "25%", opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 5.2, ease: "easeOut", opacity: { duration: 1.6 } }}>
              <SiCharacter age={3} outfit="traditional" mood="walk" tone="silhouette" shadow={false} className="h-full w-full" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* bloom + rays, breathing with the music */}
        <div className="pointer-events-none absolute inset-0" style={{ opacity: t >= 1 ? 1 : 0.3, transition: "opacity 2s" }}>
          <div className="absolute left-1/2 top-[34%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2" style={{ background: "conic-gradient(from 0deg, transparent, rgba(255,230,170,0.22), transparent 10%, rgba(255,230,170,0.18) 22%, transparent 32%, rgba(255,230,170,0.22) 48%, transparent 60%, rgba(255,230,170,0.16) 78%, transparent)", maskImage: "radial-gradient(circle, #000 20%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, #000 20%, transparent 70%)", animation: "rayTurn 70s linear infinite", mixBlendMode: "screen" }} />
          <div className="absolute left-1/2 top-[36%] h-[85%] w-[55%] -translate-x-1/2 -translate-y-1/2" style={{ background: "radial-gradient(ellipse, rgba(255,226,160,0.85), transparent 65%)", mixBlendMode: "screen", opacity: "calc(0.4 + var(--pulse, 0) * 1.1)", transform: "scale(calc(1 + var(--pulse, 0) * 0.25))" }} />
        </div>

        {/* close: the camera tilts up from the hem to the face */}
        {t >= 1 && (
          <motion.div className="absolute" style={{ left: "50%", height: "128%", aspectRatio: "240/440", translate: "-50% 0" }}
            initial={{ top: "-44%", scale: 0.96 }} animate={{ top: "9%", scale: 1 }} transition={{ duration: 7.6, ease: [0.45, 0.05, 0.25, 1] }}>
            <SiCharacter age={3} outfit="traditional" mood={mood} tone={tone} veil={veil} look={{ x: 0, y: -0.1 }} shadow={false} className="h-full w-full" />
          </motion.div>
        )}
        <Petals count={30} />
        <Motes count={40} color="rgba(255,236,190,0.95)" />
      </Frame>
      {t === 1 && <div className="pointer-events-none absolute inset-0 bg-[#fff2d0]" style={{ animation: "flash 1.4s ease-out forwards" }} />}
    </div>
  );
}

export const SCENES = [
  { id: "writing", label: "A classroom", dur: 9500, caption: "Second semester. A classroom. Someone is writing.", mood: "dark" as const, C: SceneWriting },
  { id: "bell", label: "The bell", dur: 5200, caption: "The bell.", mood: "dark" as const, C: SceneBell },
  { id: "door", label: "The door", dur: 8500, caption: "The door opens. Everyone is coming back.", mood: "warm" as const, C: SceneDoor },
  { id: "laugh", label: "A laugh", dur: 8500, caption: "Behind him, a girl is laughing. He can’t quite see her face.", mood: "warm" as const, C: SceneLaugh },
  { id: "days", label: "Days pass", dur: 7600, caption: "Ten, maybe fifteen days pass.", mood: "warm" as const, C: SceneDays },
  { id: "prep", label: "Preparations", dur: 9000, caption: "Traditional Day is coming. The college is getting ready.", mood: "bright" as const, C: ScenePrep },
  { id: "wait", label: "Anticipation", dur: 6200, caption: "Everyone turns toward the door.", mood: "bright" as const, C: SceneWait },
  { id: "entrance", label: "Her entrance", dur: 15500, caption: "Her entrance.", mood: "bright" as const, C: SceneEntrance },
];
