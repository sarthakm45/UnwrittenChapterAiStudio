import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { audio } from "../audio/engine";
import { useApp } from "../state/AppContext";
import { Motes, TextButton } from "../components/ui";

type Stage = "consent" | "requesting" | "scanning" | "verified" | "declined" | "unavailable";
const SCAN_LINES = ["Finding the light…", "Hold still — nothing is being saved", "Reading nothing, remembering nothing", "Mock check complete"];

export function CameraCheck() {
  const { go, setSession } = useApp();
  const [stage, setStage] = useState<Stage>("consent");
  const [line, setLine] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);
  useEffect(() => stopStream, [stopStream]);

  useEffect(() => {
    if ((stage === "scanning" || stage === "verified") && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [stage]);

  const allow = async () => {
    setStage("requesting");
    if (!navigator.mediaDevices?.getUserMedia) {
      setStage("unavailable");
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = s;
      setSession({ cameraConsent: "granted" });
      setStage("scanning");
      SCAN_LINES.forEach((_, i) => window.setTimeout(() => setLine(i), i * 1700));
      window.setTimeout(() => {
        setStage("verified");
        audio.chime(4);
        // release the camera as soon as the mock check ends
        window.setTimeout(stopStream, 1200);
      }, SCAN_LINES.length * 1700);
    } catch {
      setSession({ cameraConsent: "declined" });
      setStage("declined");
    }
  };

  const decline = () => {
    setSession({ cameraConsent: "declined" });
    setStage("declined");
  };

  const active = stage === "scanning" || stage === "verified";

  return (
    <div className="relative flex h-full w-full overflow-y-auto overflow-x-hidden bg-[#08070b] no-scrollbar">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 50% 60% at 28% 55%, rgba(185,154,91,0.12), transparent 70%)" }} />
      <Motes count={18} />
      <div className="relative z-10 m-auto grid w-full max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-[minmax(0,420px)_1fr] md:gap-20">
        {/* The arch */}
        <div className="mx-auto w-full max-w-[300px] md:max-w-none">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-black" style={{ borderRadius: "999px 999px 4px 4px", boxShadow: "0 0 0 1px rgba(185,154,91,0.4), 0 0 0 10px #08070b, 0 0 0 11px rgba(185,154,91,0.18), 0 40px 90px rgba(0,0,0,0.8)" }}>
            {active ? (
              <video ref={videoRef} muted playsInline className="h-full w-full -scale-x-100 object-cover opacity-80 grayscale-[0.4] sepia-[0.25]" />
            ) : (
              <div className="flex h-full w-full items-end justify-center">
                <svg viewBox="0 0 200 260" className="h-[85%] opacity-30">
                  <ellipse cx="100" cy="100" rx="42" ry="54" fill="none" stroke="#d9c28c" strokeWidth="1" strokeDasharray="3 5" />
                  <path d="M20 260 C 30 190, 70 175, 100 175 S 170 190, 180 260" fill="none" stroke="#d9c28c" strokeWidth="1" strokeDasharray="3 5" />
                </svg>
              </div>
            )}
            {stage === "scanning" && (
              <>
                <div className="absolute inset-x-0 top-0 h-full overflow-hidden">
                  <div className="h-[2px] w-full bg-gold-soft shadow-[0_0_24px_6px_rgba(217,194,140,0.55)]" style={{ animation: "scan 2.4s ease-in-out infinite" }} />
                </div>
                <div className="absolute inset-[14%] top-[18%] rounded-[50%] border border-gold-soft/60" style={{ animation: "breathe 2.2s ease-in-out infinite" }} />
              </>
            )}
            {stage === "verified" && (
              <motion.div className="absolute inset-0 flex items-center justify-center bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <motion.svg viewBox="0 0 60 60" className="h-20 w-20" fill="none" stroke="#d9c28c" strokeWidth="1.5">
                  <motion.circle cx="30" cy="30" r="26" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
                  <motion.path d="M18 31 L27 40 L43 21" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.8 }} strokeLinecap="round" />
                </motion.svg>
              </motion.div>
            )}
          </div>
          <p className="eyebrow mt-8 text-center text-ivory/35">{active ? "Live preview · stays on this screen" : "Camera is off"}</p>
        </div>

        <div>
          <p className="eyebrow text-gold">Step 2 of 2 · Face check</p>
          <AnimatePresence mode="wait">
            <motion.div key={stage} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
              {(stage === "consent" || stage === "requesting") && (
                <>
                  <h2 className="serif mt-5 text-[clamp(2.2rem,5vw,4.2rem)] font-light leading-[1]">One more door,<br /><em className="text-gold-soft">before it opens.</em></h2>
                  <p className="serif mt-5 max-w-lg text-lg italic text-ivory/60 sm:text-xl">Si AI would like to look through your camera for a few seconds, so this feels like a private room and not a public page.</p>
                  <dl className="mt-8 max-w-lg space-y-4 text-sm leading-relaxed text-ivory/70">
                    {[
                      ["What happens", "Your camera shows a live preview on this screen only."],
                      ["What doesn’t", "In this prototype nothing is recorded, uploaded or stored, and no face is analysed or matched. The “check” is a clearly mocked animation."],
                      ["Your choice", "You can decline and continue. A real build would offer another way to verify."],
                    ].map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-ivory/10 pt-4">
                        <dt className="eyebrow pt-[3px] text-gold/80">{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-3">
                    <TextButton variant="solid" onClick={allow} disabled={stage === "requesting"}>{stage === "requesting" ? "Waiting for your browser…" : "Allow camera"}</TextButton>
                    <TextButton variant="quiet" onClick={decline}>Not now</TextButton>
                  </div>
                </>
              )}
              {stage === "scanning" && (
                <>
                  <h2 className="serif mt-5 text-[clamp(2rem,4.6vw,3.6rem)] font-light leading-tight">Hold still.</h2>
                  <p className="serif mt-4 min-h-[2.5em] text-xl italic text-gold-soft">{SCAN_LINES[line]}</p>
                  <p className="eyebrow mt-8 text-ivory/35">Mock verification · nothing is captured</p>
                  <div className="mt-6 h-px w-full max-w-md bg-ivory/10"><motion.div className="h-full bg-gold" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: SCAN_LINES.length * 1.7, ease: "linear" }} /></div>
                </>
              )}
              {stage === "verified" && (
                <>
                  <h2 className="serif mt-5 text-[clamp(2.2rem,5vw,4.2rem)] font-light leading-[1]">It’s you,<br /><em className="text-gold-soft">as far as a mock can tell.</em></h2>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/55">Camera released. This was a visual placeholder — no identity was confirmed. The door is open.</p>
                  <div className="mt-9"><TextButton variant="solid" onClick={() => go("siIntro")}>Step inside</TextButton></div>
                </>
              )}
              {(stage === "declined" || stage === "unavailable") && (
                <>
                  <h2 className="serif mt-5 text-[clamp(2.2rem,5vw,4.2rem)] font-light leading-[1]">That’s <em className="text-gold-soft">perfectly fine.</em></h2>
                  <p className="serif mt-5 max-w-md text-lg italic text-ivory/60">{stage === "unavailable" ? "No camera was found on this device." : "The camera stays off."} You can still continue in prototype mode.</p>
                  <div className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-3">
                    <TextButton variant="solid" onClick={() => go("siIntro")}>Continue without camera</TextButton>
                    <TextButton variant="quiet" onClick={() => setStage("consent")}>Reconsider</TextButton>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
