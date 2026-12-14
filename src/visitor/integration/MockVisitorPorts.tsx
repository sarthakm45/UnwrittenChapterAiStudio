import { useCallback, useEffect, useMemo, useState } from "react";
import { VisitorRoot } from "../VisitorRoot";
import { createAudioPort } from "./audioPort";
import type {
  EndingPort,
  PresentationMode,
  ProgressView,
  SessionView,
  SettingsView,
  VisitorPorts,
} from "./ports";

/*
  Harness-only ports implementation.

  Mirrors the existing Settings / Progress / Session shapes so the legacy
  adapter can be dropped in at the integration gate. Reads real progress for
  display parity, but every write goes to a visitor-owned dev key — the real
  prototype state is never touched.
*/

const DEV_SETTINGS = "ouc.visitor.dev.settings.v1";
const DEV_PROGRESS = "ouc.visitor.dev.progress.v1";
const DEV_SESSION = "ouc.visitor.dev.session.v1";
const PREFS = "ouc.visitor.prefs.v1";
const REAL_PROGRESS = "ouc.progress.v1";

const DEFAULT_SETTINGS: SettingsView = {
  master: 0.8,
  music: 0.8,
  sfx: 0.8,
  ambient: 0.7,
  muted: true,
  subtitles: true,
  reduceMotion: false,
  largeText: false,
  highContrast: false,
  soundChoice: "off",
};

const DEFAULT_PROGRESS: ProgressView = { completed: [], resume: null };
const DEFAULT_SESSION: SessionView = { email: null, cameraConsent: "unknown" };

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...(JSON.parse(raw) as object) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / quota — the harness still works in memory */
  }
}

function clearHarnessData() {
  for (const key of [DEV_SETTINGS, DEV_PROGRESS, DEV_SESSION, PREFS]) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
  try {
    sessionStorage.removeItem("ouc.visitor.world.v1");
  } catch {
    /* ignore */
  }
}

export function MockVisitorPorts({ devTools = false }: { devTools?: boolean }) {
  const [settings, setSettingsState] = useState<SettingsView>(() =>
    readJSON<SettingsView>(DEV_SETTINGS, DEFAULT_SETTINGS),
  );
  const [progress, setProgress] = useState<ProgressView>(() => {
    const own = readJSON<ProgressView>(DEV_PROGRESS, DEFAULT_PROGRESS);
    if (own.completed.length || own.resume) return own;
    return readJSON<ProgressView>(REAL_PROGRESS, DEFAULT_PROGRESS);
  });
  const [session, setSessionState] = useState<SessionView>(() =>
    readJSON<SessionView>(DEV_SESSION, DEFAULT_SESSION),
  );
  const [mode, setModeState] = useState<PresentationMode>(() =>
    readJSON<{ mode: PresentationMode }>(PREFS, { mode: "cinematic" }).mode,
  );
  const ending = useMemo<EndingPort>(() => ({ closed: false, decision: null, response: null }), []);
  const audio = useMemo(() => createAudioPort(devTools), [devTools]);

  const setSettings = useCallback((patch: Partial<SettingsView>) => {
    setSettingsState((current) => ({ ...current, ...patch }));
  }, []);

  const setSession = useCallback((patch: Partial<SessionView>) => {
    setSessionState((current) => ({ ...current, ...patch }));
  }, []);

  const setMode = useCallback((next: PresentationMode) => {
    setModeState(next);
    writeJSON(PREFS, { mode: next });
  }, []);

  const completeChapter = useCallback((n: number) => {
    setProgress((current) => {
      if (current.completed.includes(n) && current.resume === null) return current;
      return {
        completed: current.completed.includes(n)
          ? current.completed
          : [...current.completed, n].sort((a, b) => a - b),
        resume: null,
      };
    });
  }, []);

  const setResume = useCallback((resume: ProgressView["resume"]) => {
    setProgress((current) => ({ ...current, resume }));
  }, []);

  const resetProgress = useCallback(() => setProgress(DEFAULT_PROGRESS), []);

  const signOut = useCallback(() => {
    setSessionState(DEFAULT_SESSION);
  }, []);

  useEffect(() => {
    writeJSON(DEV_SETTINGS, settings);
    audio.setVolumes(settings);
    const root = document.documentElement;
    root.classList.toggle("lg-text", settings.largeText);
    root.classList.toggle("hc", settings.highContrast);
    root.classList.toggle("rm", settings.reduceMotion);
  }, [settings, audio]);

  useEffect(() => {
    writeJSON(DEV_PROGRESS, progress);
  }, [progress]);

  useEffect(() => {
    writeJSON(DEV_SESSION, session);
  }, [session]);

  const ports = useMemo<VisitorPorts>(
    () => ({
      settings,
      setSettings,
      progress,
      completeChapter,
      setResume,
      resetProgress,
      session,
      setSession,
      signOut,
      audio,
      ending,
      mode,
      setMode,
    }),
    [
      settings,
      setSettings,
      progress,
      completeChapter,
      setResume,
      resetProgress,
      session,
      setSession,
      signOut,
      audio,
      ending,
      mode,
      setMode,
    ],
  );

  const handleDevReset = useCallback(() => {
    clearHarnessData();
    window.location.reload();
  }, []);

  return <VisitorRoot ports={ports} devTools={devTools} onDevReset={handleDevReset} />;
}
