import { createContext, useContext } from "react";

/*
  The visitor integration boundary.

  Worlds never import AppContext, and they never import Claude's Admin Studio.
  They read a narrow, structural projection called VisitorPorts. A mock
  implementation drives the standalone harness; at the integration gate a
  legacy adapter maps these same fields onto the existing useApp() context.
*/

export type PresentationMode = "cinematic" | "scrapbook";
export type Decision = "yes" | "no";
export type ResponsePath = "yes-respectful" | "no-respectful";

/** Mirrors the fields of the existing Settings; declared structurally. */
export interface SettingsView {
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

export interface ProgressView {
  completed: number[];
  resume: { chapter: number; scene: number } | null;
}

export interface SessionView {
  email: string | null;
  cameraConsent: "unknown" | "granted" | "declined";
}

/**
 * Ending state is visitor-owned until the integration gate agrees otherwise.
 * Production has no reset path; only the harness may clear it.
 */
export interface EndingPort {
  closed: boolean;
  decision: Decision | null;
  response: ResponsePath | null;
}

export interface AudioPort {
  enable(): void;
  disable(): void;
  isEnabled(): boolean;
  setVolumes(settings: SettingsView): void;
  tick(): void;
  chime(step: number): void;
  whoosh(): void;
}

export interface VisitorPorts {
  settings: SettingsView;
  setSettings(patch: Partial<SettingsView>): void;
  progress: ProgressView;
  completeChapter(n: number): void;
  resetProgress(): void;
  session: SessionView;
  signOut(): void;
  audio: AudioPort;
  ending: EndingPort;
  mode: PresentationMode;
  setMode(mode: PresentationMode): void;
}

const PortsContext = createContext<VisitorPorts | null>(null);

export const VisitorPortsProvider = PortsContext.Provider;

export function usePorts(): VisitorPorts {
  const ports = useContext(PortsContext);
  if (!ports) throw new Error("VisitorPorts missing: VisitorRoot must wrap the visitor tree");
  return ports;
}
