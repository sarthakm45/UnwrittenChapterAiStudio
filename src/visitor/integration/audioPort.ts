import { audio as engine } from "../../audio/engine";
import type { VisitorMood } from "../content/schema";
import type { AudioPort, SettingsView } from "./ports";

/*
  A thin, guarded wrapper over the existing audio engine.

  The engine is imported read-only. Nothing about its behaviour changes:
  audio only starts from a user gesture (the chrome's sound control), ambient
  loops are started through the engine's own dedupe path, and one-shot sounds
  no-op while sound is off.

  `devTools` exposes call counters on window.__visitorAudio so the harness can
  verify the audio lifecycle. Production never passes it.
*/

export interface AudioDebug {
  enable: number;
  disable: number;
  ambient: number;
  mood: VisitorMood[];
  revealStart: number;
  revealStop: number;
}

export function createAudioPort(devTools = false): AudioPort {
  let enabled = false;
  let ambientStarted = false;
  let requestedMood: VisitorMood = "warm";
  let beginPendingScore: (() => void) | null = null;
  const empty: AudioDebug = {
    enable: 0,
    disable: 0,
    ambient: 0,
    mood: [],
    revealStart: 0,
    revealStop: 0,
  };
  // One shared counter object, so React strict-mode double renders can never
  // leave the harness inspecting a discarded port instance.
  const debug: AudioDebug =
    devTools && typeof window !== "undefined"
      ? ((window as unknown as { __visitorAudio?: AudioDebug }).__visitorAudio ??= empty)
      : empty;

  return {
    enable() {
      engine.init();
      engine.setEnabled(true);
      if (!ambientStarted) {
        engine.startAmbient(requestedMood);
        ambientStarted = true;
        debug.ambient += 1;
      }
      enabled = true;
      debug.enable += 1;
      // A score requested before the browser allowed audio starts now.
      beginPendingScore?.();
      beginPendingScore = null;
    },
    disable() {
      engine.setEnabled(false);
      enabled = false;
      debug.disable += 1;
    },
    isEnabled() {
      return enabled;
    },
    setVolumes(settings: SettingsView) {
      engine.setVolumes({
        master: settings.master,
        music: settings.music,
        sfx: settings.sfx,
        ambient: settings.ambient,
        muted: settings.muted,
      });
    },
    setMood(mood: VisitorMood) {
      if (!enabled) return;
      debug.mood.push(mood);
      engine.setMood(mood);
    },
    startAmbient(mood: VisitorMood) {
      requestedMood = mood;
      if (!enabled) return;
      // Exactly one ambient loop per session: later requests only reshape it.
      if (ambientStarted) {
        engine.setMood(mood);
        return;
      }
      engine.startAmbient(mood);
      ambientStarted = true;
      debug.ambient += 1;
    },
    revealScore() {
      let stopped = false;
      let started = false;
      let stop: (() => void) | null = null;
      const begin = () => {
        if (stopped || started) return;
        started = true;
        stop = engine.reveal();
        debug.revealStart += 1;
      };
      if (enabled) begin();
      else beginPendingScore = begin;
      return () => {
        if (stopped) return;
        stopped = true;
        if (beginPendingScore === begin) beginPendingScore = null;
        if (!started) return;
        debug.revealStop += 1;
        stop?.();
        stop = null;
      };
    },
    tick() {
      if (enabled) engine.tick();
    },
    chime(step: number) {
      if (enabled) engine.chime(step);
    },
    whoosh() {
      if (enabled) engine.whoosh();
    },
  };
}
