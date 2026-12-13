import { useMemo, type CSSProperties, type ReactNode } from "react";
import { motion, type TargetAndTransition } from "framer-motion";

/** A 16:9 box that always covers the viewport — all scene art is authored in 1600×900 units. */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      className="absolute overflow-visible"
      style={{ left: "50%", top: "50%", width: "max(100vw, 177.78vh)", height: "max(56.25vw, 100vh)", transform: "translate(-50%,-50%)" }}
    >
      {children}
    </div>
  );
}

export function Svg({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none" className={`absolute inset-0 h-full w-full ${className}`} style={style}>
      {children}
    </svg>
  );
}

/** Directed camera move */
export function Cam({ from, to, dur, origin = "50% 50%", ease = "easeInOut", children }: { from: TargetAndTransition; to: TargetAndTransition; dur: number; origin?: string; ease?: string | number[]; children: ReactNode }) {
  return (
    <motion.div className="absolute inset-0" style={{ transformOrigin: origin }} initial={from} animate={to} transition={{ duration: dur, ease: ease as never }}>
      {children}
    </motion.div>
  );
}

/** Parallax layer — drifts independently of the camera */
export function Depth({ dx = 0, dy = 0, dur, children, blur = 0 }: { dx?: number; dy?: number; dur: number; children: ReactNode; blur?: number }) {
  return (
    <motion.div className="absolute inset-0" initial={{ x: 0, y: 0 }} animate={{ x: dx, y: dy }} transition={{ duration: dur, ease: "linear" }} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
      {children}
    </motion.div>
  );
}

export const pct = (x: number, y: number) => ({ left: `${(x / 1600) * 100}%`, top: `${(y / 900) * 100}%` });

/** Anonymous silhouette of a student, rim lit */
export function Figure({ tint, rim = "#f0bf7a", lean = 0, className = "", style, still }: { tint?: string; rim?: string; lean?: number; className?: string; style?: CSSProperties; still?: boolean }) {
  return (
    <svg viewBox="0 0 70 180" className={`fig ${still ? "still" : ""} ${className}`} style={{ filter: `drop-shadow(0 0 1.5px ${rim}) drop-shadow(0 0 8px ${rim}55)`, ...style }}>
      <g className="fbob" style={{ transform: `rotate(${lean}deg)` }}>
        <g className="fleg pt a"><rect x="24" y="96" width="9" height="76" rx="4" fill="#0b090c" /></g>
        <g className="fleg pt b"><rect x="38" y="96" width="9" height="76" rx="4" fill="#0b090c" /></g>
        <path d="M18 42 Q35 32 52 42 L55 104 L15 104 Z" fill="#0d0a0e" />
        {tint && <path d="M16 46 Q35 40 54 46 L56 78 Q35 70 14 80 Z" fill={tint} opacity="0.85" />}
        <rect x="31" y="30" width="8" height="12" fill="#0b090c" />
        <ellipse cx="35" cy="20" rx="12" ry="14" fill="#0b090c" />
        <g className="farm pt a"><rect x="9" y="44" width="7" height="52" rx="3.5" fill="#0b090c" /></g>
        <g className="farm pt b"><rect x="54" y="44" width="7" height="52" rx="3.5" fill="#0b090c" /></g>
      </g>
    </svg>
  );
}

/** The protagonist, seen from behind. Intentionally faceless. */
export function Protagonist({ className = "", style, turn = 0 }: { className?: string; style?: CSSProperties; turn?: number }) {
  return (
    <svg viewBox="0 0 500 560" className={className} style={style}>
      <defs>
        <linearGradient id="pshirt" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#151a27" />
          <stop offset="0.7" stopColor="#252d42" />
          <stop offset="1" stopColor="#4a4e5e" />
        </linearGradient>
        <linearGradient id="prim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd391" />
          <stop offset="1" stopColor="#ffd391" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M20 560 C 20 410, 100 335, 250 325 C 400 335, 480 410, 480 560 Z" fill="url(#pshirt)" />
      <path d="M470 560 C 472 430, 420 355, 340 336" stroke="url(#prim)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="222" y="262" width="56" height="74" fill="#3d2b27" />
      <g style={{ transformOrigin: "250px 280px", transform: `rotate(${turn}deg)`, transition: "transform 2.2s cubic-bezier(.3,.8,.3,1)" }}>
        <ellipse cx="250" cy="180" rx="80" ry="94" fill="#0c0a0e" />
        <ellipse cx="333" cy="208" rx="9" ry="17" fill="#4b3430" />
        <path d="M200 100 C 240 80, 300 90, 322 130 M190 130 C 230 108, 290 112, 318 160" stroke="#2a2430" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M318 112 C 344 156, 340 222, 312 268" stroke="#ffcf8a" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.75" />
      </g>
    </svg>
  );
}

export function Petals({ count = 22, colors = ["#e08a2f", "#f2a93b", "#c4552d", "#f6c85f"] }: { count?: number; colors?: string[] }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        i,
        left: Math.random() * 100,
        dur: 7 + Math.random() * 7,
        delay: -Math.random() * 12,
        size: 7 + Math.random() * 9,
        dx: -80 + Math.random() * 160,
        c: colors[i % colors.length],
      })),
    [count, colors],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p) => (
        <span
          key={p.i}
          className="absolute top-0 block"
          style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.62, background: p.c, borderRadius: "70% 30% 70% 30%", opacity: 0.85, ["--dx" as never]: `${p.dx}px`, animation: `petal ${p.dur}s linear ${p.delay}s infinite` }}
        />
      ))}
    </div>
  );
}

/** One-off CSS for scene art */
export function SceneStyles() {
  return (
    <style>{`
      .fig .pt{transform-box:fill-box;transform-origin:50% 0}
      .fig .fbob{animation:fbob .8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
      .fig .fleg.a{animation:fl .8s ease-in-out infinite}
      .fig .fleg.b{animation:fl .8s ease-in-out infinite reverse}
      .fig .farm.a{animation:fl .8s ease-in-out infinite reverse}
      .fig .farm.b{animation:fl .8s ease-in-out infinite}
      .fig.still .fbob,.fig.still .fleg,.fig.still .farm{animation:none}
      @keyframes fbob{0%,50%,100%{transform:translateY(0)}25%,75%{transform:translateY(-3px)}}
      @keyframes fl{0%,100%{transform:rotate(14deg)}50%{transform:rotate(-14deg)}}
      @keyframes doorOpen{from{transform:scaleX(1)}to{transform:scaleX(0.1)}}
      @keyframes pageIn{from{transform:rotateX(-80deg);opacity:0}to{transform:rotateX(0);opacity:1}}
      @keyframes sky{0%{background:linear-gradient(#2a3a5a,#e9a766)}25%{background:linear-gradient(#7fa6c9,#f6e3b8)}50%{background:linear-gradient(#e4a56a,#7a3a3a)}75%{background:linear-gradient(#10121c,#2b2a3a)}100%{background:linear-gradient(#2a3a5a,#e9a766)}}
      @keyframes pulseGlow{0%,100%{transform:scale(1);opacity:.75}50%{transform:scale(1.07);opacity:1}}
      @keyframes rayTurn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
      @keyframes flash{0%{opacity:0}12%{opacity:.9}100%{opacity:0}}
    `}</style>
  );
}
