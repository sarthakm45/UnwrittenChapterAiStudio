import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { Motes, TextButton } from "../components/ui";

const STEPS = ["Reading the invitation", "Checking the seal", "Prototype check complete"];

function Envelope({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button
      onClick={() => { audio.init(); audio.chime(2); onOpen(); }}
      className="group relative block w-[min(78vw,420px)]"
      initial={{ opacity: 0, y: 30, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      exit={{ opacity: 0, y: 80, scale: 0.9, transition: { duration: 0.9 } }}
      transition={{ duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}
      aria-label="Break the seal"
    >
      <svg viewBox="0 0 420 280" className="w-full drop-shadow-[0_30px_50px_rgba(0,0,0,0.8)]">
        <defs>
          <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#efe4cc" />
            <stop offset="1" stopColor="#d6c8a8" />
          </linearGradient>
          <radialGradient id="wax" cx="35%" cy="30%">
            <stop offset="0" stopColor="#e2c27a" />
            <stop offset="0.6" stopColor="#a9863f" />
            <stop offset="1" stopColor="#6b5124" />
          </radialGradient>
        </defs>
        <rect x="4" y="4" width="412" height="272" fill="url(#paper)" />
        <path d="M4 4 L210 160 L416 4" fill="#e3d6b9" stroke="#bfae88" strokeWidth="1" />
        <path d="M4 276 L160 128 M416 276 L260 128" stroke="#c9b993" strokeWidth="1" />
        <g className="transition-transform duration-700 group-hover:scale-110" style={{ transformOrigin: "210px 160px" }}>
          <circle cx="210" cy="160" r="34" fill="url(#wax)" />
          <circle cx="210" cy="160" r="26" fill="none" stroke="#6b5124" strokeWidth="1.2" opacity="0.7" />
          <path d="M200 170 C 196 150, 214 146, 212 158 S 224 176, 220 150" stroke="#4a3716" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      </svg>
      <span className="eyebrow mt-10 block text-center text-ivory/55 transition group-hover:text-ivory">Break the seal</span>
    </motion.button>
  );
}

function Field({ label, value, onChange, type = "text", placeholder, error, autoComplete }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder: string; error?: string; autoComplete?: string }) {
  return (
    <label className="block">
      <span className="eyebrow text-ink/50">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="serif mt-1 w-full border-0 border-b border-ink/30 bg-transparent py-2 text-2xl text-ink outline-none transition focus:border-ink placeholder:text-ink/25"
      />
      {error && <span className="mt-1 block text-xs text-[#8a2f2a]">{error}</span>}
    </label>
  );
}

export function Invitation() {
  const { go, setSession } = useApp();
  const [opened, setOpened] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<{ email?: string; code?: string }>({});
  const [step, setStep] = useState(-1);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) er.email = "Enter an email address in the usual form.";
    if (code.trim().length < 4) er.code = "Invitation codes are at least four characters.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setSession({ email, invitationChecked: true });
    setStep(0);
    STEPS.forEach((_, i) => window.setTimeout(() => { setStep(i); audio.chime(i * 2); }, i * 1300));
    window.setTimeout(() => go("camera"), STEPS.length * 1300 + 400);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-night">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 70% at 78% 12%, rgba(185,154,91,0.22), transparent 60%), radial-gradient(ellipse 80% 60% at 10% 100%, rgba(80,40,50,0.35), transparent 60%)" }} />
      <Motes count={30} />
      {/* ghosted title */}
      <div className="serif pointer-events-none absolute -left-4 bottom-[-4vw] select-none text-[24vw] font-light leading-none text-ivory/[0.035]">Private</div>

      <div className="absolute left-5 top-5 sm:left-10 sm:top-8">
        <p className="eyebrow text-gold/80">Invitation · No. 001</p>
      </div>
      <div className="absolute right-5 top-5 text-right sm:right-10 sm:top-8">
        <p className="eyebrow text-ivory/35">For one reader only</p>
      </div>

      <AnimatePresence mode="wait">
        {!opened ? (
          <div key="env" className="relative z-10 flex flex-col items-center">
            <Envelope onOpen={() => setOpened(true)} />
          </div>
        ) : (
          <motion.div
            key="letter"
            className="relative z-10 flex max-h-full w-full justify-center overflow-y-auto px-4 py-16 no-scrollbar sm:px-8"
            initial={{ opacity: 0, y: 120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="my-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
              <div className="flex flex-col justify-center lg:pr-6">
                <p className="eyebrow mb-6 text-gold">A private memory</p>
                <h2 className="serif text-[clamp(2.4rem,6vw,5rem)] font-light leading-[0.98]">
                  You were <em className="text-gold-soft">invited</em>
                  <br />
                  into a story.
                </h2>
                <p className="serif mt-6 max-w-md text-lg italic text-ivory/60 sm:text-xl">
                  Not to browse, not to scroll. To walk through something that really happened — once, quietly, with a guide who will not tell you everything.
                </p>
                <p className="eyebrow mt-10 hidden text-ivory/30 lg:block">Step 1 of 2 · Invitation → Face check</p>
              </div>

              <form onSubmit={submit} className="relative -rotate-[0.8deg] bg-paper p-7 text-ink shadow-[0_40px_80px_rgba(0,0,0,0.7)] sm:p-10" style={{ backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.35), transparent 30%), repeating-linear-gradient(0deg, rgba(0,0,0,0.018) 0 2px, transparent 2px 4px)" }}>
                <div className="absolute right-5 top-5 h-10 w-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#e2c27a,#8c6c2e)] opacity-90 shadow-md" aria-hidden />
                <p className="eyebrow text-ink/50">Verify the invitation</p>
                <h3 className="serif mt-2 text-3xl font-medium sm:text-4xl">To whoever holds this letter</h3>
                <div className="mt-8 space-y-7">
                  <Field label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} placeholder="you@somewhere.com" error={errors.email} />
                  <Field label="Invitation code" value={code} onChange={setCode} placeholder="Written on your invitation" error={errors.code} />
                </div>

                <div className="mt-8 min-h-[3.5rem]">
                  {step < 0 ? (
                    <button type="submit" className="eyebrow bg-ink px-7 py-4 text-ivory transition hover:bg-[#2a2320]">
                      Verify invitation
                    </button>
                  ) : (
                    <ul className="space-y-2">
                      {STEPS.map((s, i) => (
                        <motion.li key={s} className="flex items-center gap-3 text-sm" initial={{ opacity: 0, x: -8 }} animate={{ opacity: i <= step ? 1 : 0.15, x: 0 }}>
                          <span className={`inline-block h-2 w-2 rounded-full ${i < step || step === STEPS.length - 1 ? "bg-[#4f7a55]" : "animate-pulse bg-gold"}`} />
                          {s}
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </div>

                <p className="mt-6 border-t border-ink/15 pt-4 text-[11px] leading-relaxed text-ink/55">
                  <strong className="font-medium text-ink/75">Prototype notice.</strong> This is a design prototype. Nothing you type is sent, checked or stored — the email and code are only format-checked in your browser. A real build would verify the invitation on a secure server.
                </p>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {opened && step < 0 && (
        <div className="absolute bottom-5 left-5 z-20 sm:bottom-8 sm:left-10">
          <TextButton variant="quiet" onClick={() => setOpened(false)}>Close the letter</TextButton>
        </div>
      )}
    </div>
  );
}
