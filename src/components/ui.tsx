import { useEffect, useMemo, useState, type ReactNode, type RefObject } from "react";
import { motion } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";

export function Grain() {
  return <div className="grain" aria-hidden />;
}

/** Floating light motes — cheap CSS particles. */
export function Motes({ count = 26, color = "rgba(235,205,150,0.8)", className = "" }: { count?: number; color?: string; className?: string }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: 20 + Math.random() * 80,
        size: 1 + Math.random() * 2.6,
        dur: 7 + Math.random() * 9,
        delay: -Math.random() * 12,
      })),
    [count],
  );
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {items.map((m) => (
        <span
          key={m.id}
          className="absolute rounded-full"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            background: color,
            boxShadow: `0 0 ${m.size * 4}px ${color}`,
            animation: `mote ${m.dur}s linear ${m.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function useTypewriter(text: string, active = true, speed = 28) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    if (!active) return;
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setN(i);
      if (i % 3 === 0) audio.tick();
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, active, speed]);
  return { shown: text.slice(0, n), done: n >= text.length, skip: () => setN(text.length) };
}

/** Drives a --pulse CSS variable (0..1) from live audio loudness. */
export function useAudioPulse(ref: RefObject<HTMLElement | null>, active = true) {
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let cur = 0;
    const loop = () => {
      const target = audio.level();
      cur += (target - cur) * 0.18;
      ref.current?.style.setProperty("--pulse", cur.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ref, active]);
}

export function TextButton({ children, onClick, disabled, className = "", variant = "line" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string; variant?: "line" | "solid" | "quiet" }) {
  const base = "group relative inline-flex items-center gap-3 eyebrow transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed";
  const v =
    variant === "solid"
      ? "bg-ivory text-ink px-7 py-4 hover:bg-gold-soft"
      : variant === "quiet"
        ? "text-ivory/45 hover:text-ivory py-2"
        : "text-ivory py-3 border-b border-gold/50 hover:border-gold-soft hover:tracking-[0.5em]";
  return (
    <button onClick={() => { audio.tick(); onClick?.(); }} disabled={disabled} className={`${base} ${v} ${className}`}>
      {children}
    </button>
  );
}

/** Cinematic bars that slide in. */
export function Letterbox({ show = true, size = "9%" }: { show?: boolean; size?: string }) {
  return (
    <>
      <motion.div className="pointer-events-none absolute inset-x-0 top-0 z-30 bg-black" initial={{ height: 0 }} animate={{ height: show ? size : 0 }} transition={{ duration: 1.4, ease: [0.7, 0, 0.2, 1] }} />
      <motion.div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-black" initial={{ height: 0 }} animate={{ height: show ? size : 0 }} transition={{ duration: 1.4, ease: [0.7, 0, 0.2, 1] }} />
    </>
  );
}

export function SoundToggle({ className = "" }: { className?: string }) {
  const { settings, setSettings } = useApp();
  return (
    <button
      aria-label={settings.muted ? "Unmute" : "Mute"}
      onClick={() => {
        audio.init();
        audio.setEnabled(true);
        if (settings.muted) audio.startAmbient("warm");
        setSettings({ muted: !settings.muted });
      }}
      className={`eyebrow flex items-center gap-3 text-ivory/50 transition hover:text-ivory ${className}`}
    >
      <span className="flex h-3 items-end gap-[2px]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="w-[2px] bg-current" style={{ height: settings.muted ? 2 : 4 + ((i * 5) % 9), transition: "height .4s" }} />
        ))}
      </span>
      <span className="hidden sm:inline">{settings.muted ? "Sound off" : "Sound on"}</span>
    </button>
  );
}

export function BackButton({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={() => { audio.tick(); onClick(); }} className="eyebrow group flex items-center gap-3 text-ivory/55 transition hover:text-ivory">
      <span className="inline-block h-px w-6 bg-current transition-all duration-500 group-hover:w-10" />
      {label}
    </button>
  );
}

export function Marquee({ children }: { children: ReactNode }) {
  return <div className="eyebrow text-gold/80">{children}</div>;
}
