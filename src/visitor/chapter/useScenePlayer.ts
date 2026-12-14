import { useCallback, useEffect, useRef, useState } from "react";
import { usePorts } from "../integration/ports";
import { SCENES } from "../../chapter/scenes";

export type PlayerMode = "title" | "play" | "paused" | "end";

/*
  The visitor's chapter clock.

  Behaviour is a faithful port of src/chapter/Chapter01.tsx: the same scene
  durations, the same title-card auto advance, the same pause semantics (a
  scene restarts from its beginning on resume), the same mood and reveal-score
  cues, the same resume bookmark, and completion recorded once.
*/

export function useScenePlayer(startScene: number) {
  const ports = usePorts();
  const portsRef = useRef(ports);
  portsRef.current = ports;

  const last = SCENES.length - 1;
  const initial = Math.max(0, Math.min(last, Number.isFinite(startScene) ? startScene : 0));

  const [mode, setMode] = useState<PlayerMode>(initial > 0 ? "play" : "title");
  const [idx, setIdx] = useState(initial);
  const [run, setRun] = useState(0);

  const stopScore = useRef<null | (() => void)>(null);
  const completed = useRef(false);

  const killScore = useCallback(() => {
    stopScore.current?.();
    stopScore.current = null;
  }, []);

  // Ambience starts once per chapter visit, and the reveal score always stops.
  useEffect(() => {
    const audio = portsRef.current.audio;
    if (audio.isEnabled()) audio.startAmbient("dark");
    return () => {
      stopScore.current?.();
      stopScore.current = null;
    };
  }, []);

  // Scene clock — identical to the original player.
  useEffect(() => {
    if (mode !== "play") return;
    const timer = window.setTimeout(() => {
      if (idx < last) setIdx(idx + 1);
      else setMode("end");
    }, SCENES[idx].dur);
    return () => window.clearTimeout(timer);
  }, [mode, idx, run, last]);

  // Mood + resume bookmark on every played scene. Scene one is the start, so
  // it is never worth a bookmark (it would read "Resume · scene 1 of 8").
  useEffect(() => {
    if (mode !== "play") return;
    const current = portsRef.current;
    current.audio.setMood(SCENES[idx].mood);
    if (idx > 0) current.setResume({ chapter: 1, scene: idx });
  }, [mode, idx]);

  // The music-driven sequence begins with the passage of time (scene 5).
  useEffect(() => {
    if (mode === "play" && idx >= 4) {
      if (!stopScore.current) stopScore.current = portsRef.current.audio.revealScore();
    } else {
      killScore();
    }
  }, [mode, idx, killScore]);

  // Completion is recorded once per visit; the ports implementation is also
  // idempotent, so a second end trigger can never duplicate progress.
  useEffect(() => {
    if (mode !== "end" || completed.current) return;
    completed.current = true;
    portsRef.current.completeChapter(1);
  }, [mode]);

  const jump = useCallback(
    (n: number) => {
      killScore();
      completed.current = false; // a fresh viewing may record completion once again
      setIdx(Math.max(0, Math.min(last, n)));
      setRun((r) => r + 1);
      setMode("play");
    },
    [killScore, last],
  );

  const pause = useCallback(() => {
    setMode((m) => (m === "play" ? "paused" : m));
  }, []);

  const resumeScene = useCallback(() => {
    setRun((r) => r + 1);
    setMode("play");
  }, []);

  const togglePause = useCallback(() => {
    if (mode === "play") {
      setMode("paused");
      return;
    }
    if (mode === "paused") {
      setRun((r) => r + 1);
      setMode("play");
    }
  }, [mode]);

  return {
    mode,
    setMode,
    idx,
    run,
    scene: SCENES[idx],
    last,
    playing: mode === "play",
    jump,
    pause,
    resumeScene,
    togglePause,
    restartScene: resumeScene,
  };
}
