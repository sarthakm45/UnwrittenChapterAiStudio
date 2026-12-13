import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { SiCharacter, type Mood } from "./SiCharacter";

export function SiPortrait({ mood = "idle", w = 56, h = 68 }: { mood?: Mood; w?: number; h?: number }) {
  const s = w / 100;
  return (
    <div className="relative shrink-0 overflow-hidden bg-[#1b1720]" style={{ width: w, height: h, borderRadius: `${w}px ${w}px 2px 2px` }}>
      <div style={{ position: "absolute", width: 240 * s, left: -70 * s, top: -18 * s }}>
        <SiCharacter age={3} mood={mood} shadow={false} className="block w-full" />
      </div>
    </div>
  );
}

interface Msg { from: "si" | "you"; text: string }

const TOPICS: { keys: RegExp; reply: string; mood: Mood }[] = [
  { keys: /(hi|hello|hey|hiya)\b/i, reply: "Hi! You found the chat. Ask me about Story, Explore, Settings, the camera, or my four ages.", mood: "wave" },
  { keys: /story|chapter|film|memor/i, reply: "Story Mode is a film made of ten milestones — from Traditional Day to the final decision. In this prototype only Chapter 01, “First Glimpse”, is playable. The rest are waiting for their scenes, and I won’t invent them.", mood: "idle" },
  { keys: /explore|unlock|locked/i, reply: "Explore opens once five Story chapters are complete. Until then the door stays shut. (I tried the handle. Twice.)", mood: "curious" },
  { keys: /camera|face|privacy|record/i, reply: "The camera is only used in the face-check step, as a local preview. In this prototype nothing is recorded or sent anywhere, and it’s released right after. Settings → Camera & privacy has the details.", mood: "think" },
  { keys: /setting|sound|music|volume|subtitle|access/i, reply: "Settings has sound and music, subtitles, accessibility (reduced motion, larger text, higher contrast), camera & privacy, and session controls.", mood: "idle" },
  { keys: /who|real|name|identity|secret|shru/i, reply: "Who I really am? Sealed. Until the very end. Ask me again and I’ll just giggle.", mood: "laugh" },
  { keys: /age|old|young|look|grow/i, reply: "I have four looks: 4–5, 8, 12, and today. You can line them all up in Explore → Four Ages once it unlocks.", mood: "shy" },
  { keys: /happen|true|real life|really|behind|scene|dialogue/i, reply: "I can only share what’s been approved for this experience, and right now that’s just the milestone list. I’d rather say nothing than make something up.", mood: "think" },
  { keys: /bye|goodnight|thanks|thank/i, reply: "Anytime. I’ll be right here, being curious.", mood: "wave" },
];
const FALLBACKS = [
  "Hmm. I’m only a scripted prototype right now, so I can’t really think about that. Try asking about Story, Explore, Settings or the camera.",
  "That one’s beyond my script! The real me will be able to chat properly later.",
];
const PROMPTS = ["What is Story Mode?", "How does Explore unlock?", "Is my camera on?", "Who are you really?"];

export function Companion() {
  const { phase } = useApp();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "si", text: "Hi, it’s me again. Ask me anything about this place. (Mock companion: my answers are scripted.)" }]);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const endRef = useRef<HTMLDivElement>(null);
  const fb = useRef(0);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, thinking, open]);
  useEffect(() => setOpen(false), [phase]);

  const ask = (q: string) => {
    if (!q.trim() || thinking) return;
    audio.tick();
    setMsgs((m) => [...m, { from: "you", text: q }]);
    setText("");
    setThinking(true);
    setMood("think");
    const hit = TOPICS.find((t) => t.keys.test(q));
    window.setTimeout(() => {
      const reply = hit ? hit.reply : FALLBACKS[fb.current++ % FALLBACKS.length];
      setMsgs((m) => [...m, { from: "si", text: reply }]);
      setThinking(false);
      setMood(hit ? hit.mood : "curious");
      if (hit?.mood === "laugh") audio.giggle(); else audio.chirp();
    }, 900 + Math.random() * 500);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            onClick={() => { audio.chirp(); setOpen(true); }}
            className="group fixed bottom-4 right-4 z-[60] flex items-center gap-3 sm:bottom-7 sm:right-7"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            aria-label="Talk to Si AI"
          >
            <span className="eyebrow hidden translate-x-2 text-ivory/0 transition-all duration-500 group-hover:translate-x-0 group-hover:text-ivory/80 sm:block">Talk to Si</span>
            <span className="relative block">
              <span className="absolute -inset-1 border border-gold/40" style={{ borderRadius: "999px 999px 4px 4px", animation: "breathe 3.4s ease-in-out infinite" }} />
              <SiPortrait w={52} h={64} />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.aside
            key="panel"
            className="fixed inset-0 z-[70] flex flex-col bg-[#0b0a0e]/97 backdrop-blur-sm sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(640px,82vh)] sm:w-[400px] sm:border sm:border-gold/25"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <header className="flex items-center gap-4 border-b border-ivory/10 p-4">
              <SiPortrait mood={mood} w={48} h={58} />
              <div className="flex-1">
                <p className="serif text-2xl leading-none">Si AI</p>
                <p className="eyebrow mt-2 text-[0.55rem] text-gold/80">Mock companion · scripted replies</p>
              </div>
              <button onClick={() => setOpen(false)} className="eyebrow p-2 text-ivory/50 hover:text-ivory" aria-label="Close chat">Close</button>
            </header>
            <div className="scroll-thin flex-1 space-y-5 overflow-y-auto p-5">
              {msgs.map((m, k) => (
                <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={m.from === "you" ? "text-right" : ""}>
                  <p className={`serif inline-block max-w-[88%] text-left text-lg leading-snug ${m.from === "you" ? "border-r border-gold/60 pr-3 italic text-ivory/60" : "text-ivory"}`}>{m.text}</p>
                </motion.div>
              ))}
              {thinking && <p className="serif text-lg italic text-gold/70 caret">Si is thinking</p>}
              <div ref={endRef} />
            </div>
            <div className="border-t border-ivory/10 p-4">
              <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2">
                {PROMPTS.map((p) => (
                  <button key={p} onClick={() => ask(p)} className="eyebrow text-[0.58rem] text-ivory/45 underline-offset-4 transition hover:text-gold-soft hover:underline">{p}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-3 border-b border-ivory/25 focus-within:border-gold">
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something to Si…" className="serif w-full bg-transparent py-2 text-xl outline-none" />
                <button className="eyebrow text-gold">Send</button>
              </form>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
