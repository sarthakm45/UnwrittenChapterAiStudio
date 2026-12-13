import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { isWorldId, type WorldId } from "./types";

/*
  The visitor WorldController.

  It owns "where am I" only. Settings, progress, session and audio stay in the
  existing app state, reached through VisitorPorts. No URL routing is used:
  the experience is invitation-gated, single-file and timer-directed, so
  addressable states would add cost without serving the visitor.
*/

interface WorldContextValue {
  world: WorldId;
  node: string | null;
  enter: (world: WorldId, node?: string | null) => void;
  back: () => void;
  isTransitioning: boolean;
  endTransition: () => void;
}

const WorldContext = createContext<WorldContextValue | null>(null);
const STORAGE_KEY = "ouc.visitor.world.v1";

function readStoredWorld(): WorldId {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw && isWorldId(raw)) return raw;
  } catch {
    /* storage unavailable — start at the Atrium */
  }
  return "atrium";
}

export function WorldProvider({ children }: { children: ReactNode }) {
  const [world, setWorld] = useState<WorldId>(readStoredWorld);
  const [node, setNode] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const worldRef = useRef(world);
  const historyRef = useRef<WorldId[]>([]);
  const timerRef = useRef<number | null>(null);

  const beginPassage = useCallback(() => {
    setIsTransitioning(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsTransitioning(false), 1100);
  }, []);

  const enter = useCallback(
    (next: WorldId, nextNode: string | null = null) => {
      if (next === worldRef.current) {
        setNode(nextNode);
        return;
      }
      historyRef.current = [...historyRef.current, worldRef.current];
      worldRef.current = next;
      setWorld(next);
      setNode(nextNode);
      beginPassage();
    },
    [beginPassage],
  );

  const back = useCallback(() => {
    if (worldRef.current === "atrium") return;
    const target = historyRef.current.pop() ?? "atrium";
    worldRef.current = target;
    setWorld(target);
    setNode(null);
    beginPassage();
  }, [beginPassage]);

  const endTransition = useCallback(() => setIsTransitioning(false), []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, world);
    } catch {
      /* ignore */
    }
  }, [world]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // The chapter player owns Escape (pause), exactly as the original did.
      if (worldRef.current === "chapter") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

  const value = useMemo<WorldContextValue>(
    () => ({ world, node, enter, back, isTransitioning, endTransition }),
    [world, node, enter, back, isTransitioning, endTransition],
  );

  return <WorldContext.Provider value={value}>{children}</WorldContext.Provider>;
}

export function useWorld(): WorldContextValue {
  const ctx = useContext(WorldContext);
  if (!ctx) throw new Error("useWorld must be used inside WorldProvider");
  return ctx;
}
