import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { audio } from "../audio/engine";

export type Phase =
  | "intro"
  | "invite"
  | "camera"
  | "siIntro"
  | "hub"
  | "story"
  | "chapter"
  | "explore"
  | "settings"
  | "ending";

export interface Settings {
  master: number;
  music: number;
  sfx: number;
  ambient: number;
  muted: boolean;
  subtitles: boolean;
  reduceMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
  soundChoice: "ask" | "on" | "off";
}

export interface Progress {
  completed: number[];
  resume: { chapter: number; scene: number } | null;
}

export interface Session {
  email: string | null;
  invitationChecked: boolean;
  cameraConsent: "unknown" | "granted" | "declined";
}

const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.8,
  sfx: 0.8,
  ambient: 0.7,
  muted: false,
  subtitles: true,
  reduceMotion: false,
  largeText: false,
  highContrast: false,
  soundChoice: "ask",
};

const LS_SETTINGS = "ouc.settings.v1";
const LS_PROGRESS = "ouc.progress.v1";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

interface Ctx {
  phase: Phase;
  go: (p: Phase) => void;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  progress: Progress;
  completeChapter: (n: number) => void;
  setResume: (r: Progress["resume"]) => void;
  resetProgress: () => void;
  simulateProgress: (count: number) => void;
  session: Session;
  setSession: (patch: Partial<Session>) => void;
  signOut: () => void;
  activeChapter: number;
  playChapter: (n: number, fromScene?: number) => void;
  startScene: number;
  exploreUnlocked: boolean;
}

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [settings, setSettingsState] = useState<Settings>(() => load(LS_SETTINGS, DEFAULT_SETTINGS));
  const [progress, setProgress] = useState<Progress>(() => load(LS_PROGRESS, { completed: [], resume: null }));
  const [session, setSessionState] = useState<Session>({ email: null, invitationChecked: false, cameraConsent: "unknown" });
  const [activeChapter, setActiveChapter] = useState(1);
  const [startScene, setStartScene] = useState(0);

  useEffect(() => {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
    audio.setVolumes(settings);
    const root = document.documentElement;
    root.classList.toggle("lg-text", settings.largeText);
    root.classList.toggle("hc", settings.highContrast);
    root.classList.toggle("rm", settings.reduceMotion);
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(LS_PROGRESS, JSON.stringify(progress));
  }, [progress]);

  const go = useCallback((p: Phase) => setPhase(p), []);
  const setSettings = useCallback((patch: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...patch })), []);
  const setSession = useCallback((patch: Partial<Session>) => setSessionState((s) => ({ ...s, ...patch })), []);
  const completeChapter = useCallback(
    (n: number) =>
      setProgress((p) => ({ completed: p.completed.includes(n) ? p.completed : [...p.completed, n].sort((a, b) => a - b), resume: null })),
    [],
  );
  const setResume = useCallback((resume: Progress["resume"]) => setProgress((p) => ({ ...p, resume })), []);
  const resetProgress = useCallback(() => setProgress({ completed: [], resume: null }), []);
  const simulateProgress = useCallback(
    (count: number) => setProgress({ completed: Array.from({ length: count }, (_, i) => i + 1), resume: null }),
    [],
  );
  const signOut = useCallback(() => {
    setSessionState({ email: null, invitationChecked: false, cameraConsent: "unknown" });
    setPhase("invite");
  }, []);
  const playChapter = useCallback((n: number, fromScene = 0) => {
    setActiveChapter(n);
    setStartScene(fromScene);
    setPhase("chapter");
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      phase, go, settings, setSettings, progress, completeChapter, setResume, resetProgress, simulateProgress,
      session, setSession, signOut, activeChapter, playChapter, startScene,
      exploreUnlocked: progress.completed.length >= 5,
    }),
    [phase, go, settings, setSettings, progress, completeChapter, setResume, resetProgress, simulateProgress, session, setSession, signOut, activeChapter, playChapter, startScene],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}
