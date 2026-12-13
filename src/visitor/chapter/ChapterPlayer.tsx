import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Letterbox } from "../../components/ui";
import { SceneStyles } from "../../chapter/kit";
import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { useScenePlayer } from "./useScenePlayer";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/*
  The chapter film, preserved.

  The eight scenes, their art and their animation primitives are the originals
  from src/chapter/scenes.tsx. Only the surrounding chrome is visitor-owned,
  because the original shell reads AppContext. Pacing, controls, captions,
  completion and resume follow Chapter01.tsx exactly.
*/
export function ChapterPlayer({ startScene = 0 }: { startScene?: number }) {
  const ports = usePorts();
  const { enter } = useWorld();
  const player = useScenePlayer(startScene);
  const { mode, setMode, idx, scene, last, playing, jump, pause, resumeScene, togglePause } = player;
  const Scene = scene.C;
  const muted = ports.settings.muted;

  // title card auto-advance, as in the original
  useEffect(() => {
    if (mode !== "title") return;
    const timer = window.setTimeout(() => setMode("play"), 5200);
    return () => window.clearTimeout(timer);
  }, [mode, setMode]);

  // keyboard, as in the original
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === " ") {
        event.preventDefault();
        togglePause();
      }
      if (event.key === "ArrowRight" && mode === "play") jump(idx + 1);
      if (event.key === "ArrowLeft" && mode === "play") jump(idx - 1);
      if (event.key === "Escape") pause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, idx, jump, pause, togglePause]);

  const toggleSound = () => {
    if (muted) {
      ports.audio.enable();
      ports.setSettings({ muted: false, soundChoice: "on" });
      ports.audio.setMood(scene.mood);
      ports.audio.chime(2);
    } else {
      ports.audio.disable();
      ports.setSettings({ muted: true, soundChoice: "off" });
    }
  };

  const leave = () => {
    ports.audio.setMood("warm");
    enter("story");
  };

  return (
    <div className="v-chapter">
      <SceneStyles />

      {(mode === "play" || mode === "paused") && (
        <AnimatePresence initial={false}>
          <motion.div
            key={`${scene.id}-${player.run}`}
            className="v-film"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: idx === 0 ? 1.6 : 1 }}
          >
            <Scene />
          </motion.div>
        </AnimatePresence>
      )}

      <div className="vignette v-chapter-vignette" aria-hidden="true" />
      <Letterbox show={mode !== "title" && mode !== "end"} size="8.5%" />

      {(mode === "play" || mode === "paused") && (
        <>
          <div className="v-hud-top">
            <p className="eyebrow v-hud-label">
              <span className="v-hud-gold">Ch. 01</span>
              <span className="v-hud-sep">/</span>
              First Glimpse
            </p>
            <div className="v-hud-actions">
              <button type="button" className="eyebrow v-hud-btn" onClick={toggleSound} aria-pressed={!muted}>
                {muted ? "Sound off" : "Sound on"}
              </button>
              <button type="button" className="eyebrow v-hud-btn" onClick={leave}>
                Leave
              </button>
            </div>
          </div>

          {ports.settings.subtitles && playing ? (
            <AnimatePresence mode="wait">
              <motion.p
                key={scene.id}
                className="serif v-chapter-subtitle"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                {scene.caption}
              </motion.p>
            </AnimatePresence>
          ) : null}

          <div className="v-hud-bottom">
            <div className="v-rails">
              {Array.from({ length: last + 1 }).map((_, i) => {
                const sceneMeta = i === idx ? scene : null;
                return (
                  <button
                    key={i}
                    type="button"
                    className="v-rail"
                    onClick={() => jump(i)}
                    aria-label={`Scene ${i + 1}${sceneMeta ? `: ${sceneMeta.label}` : ""}`}
                  >
                    <span className="v-rail-line">
                      <span
                        key={i === idx ? `${player.run}-${mode}` : i}
                        className="v-rail-fill"
                        style={
                          i < idx
                            ? { width: "100%" }
                            : i === idx
                              ? {
                                  width: "100%",
                                  animation: `v-prog ${scene.dur}ms linear forwards`,
                                  animationPlayState: playing ? "running" : "paused",
                                }
                              : { width: 0 }
                        }
                      />
                    </span>
                    <span className="eyebrow v-rail-label">
                      {ROMAN[i]} · {i === idx ? scene.label : ""}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="v-hud-actions">
              <button type="button" className="eyebrow v-hud-btn" onClick={() => jump(idx - 1)} aria-label="Previous scene">
                ‹
              </button>
              <button type="button" className="eyebrow v-hud-btn v-hud-btn--wide" onClick={togglePause}>
                {playing ? "Pause" : "Play"}
              </button>
              <button type="button" className="eyebrow v-hud-btn" onClick={() => jump(idx + 1)} aria-label="Next scene">
                ›
              </button>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {mode === "title" && (
          <motion.div
            key="title"
            className="v-chapter-title"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.6 } }}
            onClick={() => setMode("play")}
            role="button"
            tabIndex={0}
            aria-label="Skip the title card"
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setMode("play");
              }
            }}
          >
            <motion.p className="eyebrow v-chapter-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8, delay: 0.5 }}>
              Chapter 01
            </motion.p>
            <motion.h2
              className="serif v-chapter-title-main"
              initial={{ opacity: 0, letterSpacing: "0.3em", filter: "blur(12px)" }}
              animate={{ opacity: 1, letterSpacing: "0.02em", filter: "blur(0px)" }}
              transition={{ duration: 3, delay: 1, ease: [0.2, 0.7, 0.2, 1] }}
            >
              First Glimpse
            </motion.h2>
            <motion.p
              className="serif v-chapter-title-sub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 2, delay: 3 }}
            >
              Traditional Day
            </motion.p>
            <p className="eyebrow v-chapter-tap">Tap to skip</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === "play" && idx === last && (
          <motion.div
            key="reveal-title"
            className="v-reveal-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 12.6, duration: 2.2 }}
          >
            <span className="eyebrow v-chapter-gold">Chapter 01</span>
            <span className="serif v-reveal-title-main">First Glimpse</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === "paused" && (
          <motion.div
            className="v-pause"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="eyebrow v-chapter-gold">Paused</p>
            <h3 className="serif v-pause-title">{scene.label}</h3>
            <p className="v-pause-note">
              Scenes restart from their beginning when you resume — the camera moves are directed, not scrubbable.
            </p>
            <div className="v-pause-actions">
              <button type="button" className="eyebrow v-btn v-btn--solid" onClick={resumeScene}>
                Resume scene
              </button>
              <button type="button" className="eyebrow v-btn v-btn--quiet" onClick={() => jump(0)}>
                Restart chapter
              </button>
              <button
                type="button"
                className="eyebrow v-btn v-btn--quiet"
                onClick={() => ports.setSettings({ subtitles: !ports.settings.subtitles })}
              >
                Subtitles: {ports.settings.subtitles ? "on" : "off"}
              </button>
              <button type="button" className="eyebrow v-btn v-btn--quiet" onClick={leave}>
                Leave to chapters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === "end" && (
          <motion.div className="v-endcard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }}>
            <p className="eyebrow v-chapter-gold">Chapter 01 complete</p>
            <h3 className="serif v-endcard-title">First Glimpse</h3>
            <p className="serif v-endcard-note">
              Next milestone: <span className="v-endcard-em">Instagram request</span> — its scene has not been written yet.
            </p>
            <div className="v-endcard-actions">
              <button type="button" className="eyebrow v-btn v-btn--solid" onClick={leave}>
                Back to chapters
              </button>
              <button type="button" className="eyebrow v-btn v-btn--quiet" onClick={() => jump(0)}>
                Watch again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
