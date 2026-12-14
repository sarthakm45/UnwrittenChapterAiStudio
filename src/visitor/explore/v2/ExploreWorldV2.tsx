import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePorts } from "../../integration/ports";
import { useWorld } from "../../navigation/WorldProvider";
import { WORLD_META } from "../../navigation/worlds";
import { getExploreViewV2, type MockPlateV2 } from "./mockContent";
import { SCENE_THEMES, type SceneThemeId } from "./scene/theme";
import { ExploreScene } from "./scene/ExploreScene";
import type { PlateMount } from "./scene/room";
import { PlateCard, type PlateFocus } from "./ui/PlateCard";
import { PlateRail } from "./ui/PlateRail";
import "./exploreV2.css";

const THEME_KEY = "ouc.explore.theme.v2";

function readTheme(): SceneThemeId {
  try {
    const stored = sessionStorage.getItem(THEME_KEY);
    if (stored === "daylight" || stored === "nocturne") return stored;
  } catch {
    /* storage unavailable — daylight is the authored default */
  }
  return "daylight";
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function detectLite(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  let dataSaver = false;
  try {
    dataSaver = window.matchMedia("(prefers-reduced-data: reduce)").matches;
  } catch {
    /* no reduced-data support */
  }
  return memory <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4 || dataSaver;
}

function isCompactViewport() {
  try {
    return window.matchMedia("(max-width: 720px)").matches;
  } catch {
    return false;
  }
}

function toFocus(plate: PlateMount | null): PlateFocus | null {
  if (!plate) return null;
  return {
    id: plate.id,
    numeral: plate.numeral,
    study: plate.study,
    presentation: plate.presentation,
    anchor: plate.anchor,
    width: plate.width,
    height: plate.height,
  };
}

export function ExploreWorldV2() {
  const ports = usePorts();
  const { enter } = useWorld();
  const view = useMemo(() => getExploreViewV2(), []);
  const reducedMotion = ports.settings.reduceMotion;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<ExploreScene | null>(null);
  const mountedRef = useRef(true);
  const veilTimer = useRef<number | null>(null);

  const [themeId, setThemeId] = useState<SceneThemeId>(readTheme);
  const [lite, setLite] = useState(detectLite);
  const [compact, setCompact] = useState(isCompactViewport);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [focus, setFocus] = useState<PlateFocus | null>(null);
  const [progress, setProgress] = useState(0.028);
  const [nearest, setNearest] = useState(0);
  const [announcement, setAnnouncement] = useState("The memory room. Scroll or swipe to walk.");
  const [veil, setVeil] = useState(false);

  const liteRef = useRef(lite);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Build the renderer once per mount / retry. StrictMode's first pass is
  // cancelled before the delayed initialisation runs, so only one WebGL
  // context is created in development.
  useEffect(() => {
    let disposed = false;
    const timer = window.setTimeout(() => {
      const stage = stageRef.current;
      if (!stage || disposed) return;
      stage.replaceChildren();
      try {
        const forceFull = import.meta.env.DEV && new URLSearchParams(window.location.search).get("quality") === "full";
        if (forceFull) {
          liteRef.current = false;
          setLite(false);
        }
        if (!webglAvailable()) {
          throw new Error("WebGL is unavailable in this browser.");
        }
        const scene = new ExploreScene(stage, SCENE_THEMES[themeId], {
          lite: liteRef.current,
          reducedMotion: reducedRef.current,
          forceFull,
          callbacks: {
            onReady: () => {
              if (!mountedRef.current) return;
              setReady(true);
              setAnnouncement("The room is ready. Scroll or swipe to walk; select a plate to step closer.");
            },
            onError: (message) => {
              if (!mountedRef.current) return;
              setError(message);
            },
            onFocusChange: (plate) => {
              if (!mountedRef.current) return;
              const next = toFocus(plate);
              setFocus(next);
              setAnnouncement(
                next
                  ? `Development plate ${next.numeral} focused. Press Escape to step back.`
                  : "Back in the room.",
              );
            },
            onTick: (position, index) => {
              if (!mountedRef.current) return;
              setProgress((current) => (Math.abs(current - position) < 0.004 ? current : position));
              setNearest((current) => (current === index ? current : index));
            },
            onPerf: () => {
              if (!mountedRef.current) return;
              liteRef.current = true;
              setLite(true);
              setAnnouncement("Detail reduced to keep the room smooth. All photographs remain available.");
            },
          },
        });
        if (disposed) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        if (import.meta.env.DEV) {
          (window as unknown as { __exploreV2?: ExploreScene }).__exploreV2 = scene;
        }
      } catch (cause) {
        if (disposed || !mountedRef.current) return;
        stage.replaceChildren();
        setError(cause instanceof Error ? cause.message : "The room could not be rendered.");
      }
    }, 30);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      if (import.meta.env.DEV) {
        delete (window as unknown as { __exploreV2?: ExploreScene }).__exploreV2;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  // Theme changes rebuild architecture, materials and light without moving the
  // visitor or touching the data provider.
  useEffect(() => {
    sceneRef.current?.setTheme(SCENE_THEMES[themeId]);
    try {
      sessionStorage.setItem(THEME_KEY, themeId);
    } catch {
      /* storage is optional */
    }
    const chrome = document.querySelector<HTMLElement>(".v-chrome");
    chrome?.setAttribute("data-explore-theme", themeId);
    return () => {
      chrome?.removeAttribute("data-explore-theme");
    };
  }, [themeId]);

  useEffect(() => {
    liteRef.current = lite;
    sceneRef.current?.setLite(lite);
  }, [lite]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    sceneRef.current?.setCompact(compact);
  }, [compact]);

  useEffect(() => {
    let media: MediaQueryList | null = null;
    try {
      media = window.matchMedia("(max-width: 720px)");
    } catch {
      return;
    }
    const onChange = () => setCompact(media ? media.matches : false);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (veilTimer.current) window.clearTimeout(veilTimer.current);
    };
  }, []);

  const chooseTheme = useCallback(
    (next: SceneThemeId) => {
      if (next === themeId) return;
      if (veilTimer.current) window.clearTimeout(veilTimer.current);
      setVeil(true);
      veilTimer.current = window.setTimeout(() => {
        setThemeId(next);
        window.requestAnimationFrame(() => setVeil(false));
      }, reducedMotion ? 0 : 200);
    },
    [themeId, reducedMotion],
  );

  const closePlate = useCallback(() => {
    sceneRef.current?.clear();
    sectionRef.current?.focus({ preventScroll: true });
  }, []);

  const selectPlate = useCallback((plate: MockPlateV2) => {
    sceneRef.current?.select(plate.id);
  }, []);

  const walk = useCallback((direction: 1 | -1) => {
    sceneRef.current?.walk(direction * 0.075);
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    const inControl = Boolean(target.closest("button, a, input, select, textarea"));
    if (event.key === "Escape") {
      if (focus) {
        event.preventDefault();
        event.stopPropagation();
        closePlate();
      }
      return;
    }
    if (inControl) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      sceneRef.current?.walk(event.key === "PageDown" ? 0.2 : 0.06);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      sceneRef.current?.walk(event.key === "PageUp" ? -0.2 : -0.06);
    } else if (event.key === "Home") {
      event.preventDefault();
      sceneRef.current?.goToStation(-0.02);
    } else if (event.key === "End") {
      event.preventDefault();
      sceneRef.current?.goToStation(1);
    } else if (/^[1-6]$/.test(event.key)) {
      event.preventDefault();
      sceneRef.current?.selectIndex(Number(event.key) - 1);
    }
  };

  const activeId = view.plates[nearest]?.id ?? view.plates[0].id;
  const legacyHref = useMemo(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("explore", "legacy");
      return url.toString();
    } catch {
      return "?explore=legacy";
    }
  }, []);

  const hints = compact
    ? ["Swipe to walk", "Tap a photograph to step closer"]
    : ["Scroll to walk", "Click a photograph to step closer", "Esc to step back"];

  return (
    <section
      ref={sectionRef}
      className="vx"
      data-theme={themeId}
      data-ready={ready}
      data-lite={lite}
      data-compact={compact}
      data-focus={focus ? "true" : "false"}
      data-high-contrast={ports.settings.highContrast}
      data-reduced={reducedMotion}
      aria-labelledby="vx-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button, a, input, select, textarea")) return;
        sectionRef.current?.focus({ preventScroll: true });
      }}
    >
      <h1 id="vx-title" className="vx-sr" data-world-heading tabIndex={-1}>
        Explore. The memory room.
      </h1>

      <div className="vx-stage" ref={stageRef} aria-hidden="true" />

      <div className="vx-scrim" aria-hidden="true" />

      <header className="vx-top">
        <div className="vx-mast">
          <p className="vx-kicker">
            World II · Explore <span>Development room</span>
          </p>
          <p className="vx-display" aria-hidden="true">
            The Memory <em>Room</em>
          </p>
          <p className="vx-deck">{WORLD_META.explore.line} A single room, built to be walked.</p>
        </div>
        <div className="vx-tools">
          <div className="vx-seg" role="group" aria-label="Room light">
            {(Object.keys(SCENE_THEMES) as SceneThemeId[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={themeId === id}
                onClick={() => chooseTheme(id)}
                title={SCENE_THEMES[id].note}
              >
                {SCENE_THEMES[id].label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="vx-tool"
            aria-pressed={lite}
            onClick={() => setLite((value) => !value)}
            title="Reduces render resolution, shadows and detail. Every photograph stays available."
          >
            Lite
          </button>
          <button type="button" className="vx-tool vx-tool--exit" onClick={() => enter("atrium")}>
            Atrium
          </button>
        </div>
      </header>

      <div className="vx-footer">
        <div className="vx-hint" aria-hidden="true">
          {hints.map((line, index) => (
            <span key={line} data-lead={index === 0}>
              {line}
            </span>
          ))}
        </div>
        <PlateRail
          plates={view.plates}
          activeId={activeId}
          focusedId={focus?.id ?? null}
          progress={progress}
          onSelect={selectPlate}
          onWalk={walk}
        />
        <div className="vx-position">
          <span>{String(nearest + 1).padStart(2, "0")}</span>
          <i>/ {String(view.plates.length).padStart(2, "0")}</i>
          <small>{focus ? "Focused" : "In the room"}</small>
        </div>
      </div>

      <div className="vx-progress" role="progressbar" aria-label="Position in the room" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      {focus ? (
        <PlateCard
          plate={focus}
          onClose={closePlate}
          onPrev={() => sceneRef.current?.step(-1)}
          onNext={() => sceneRef.current?.step(1)}
        />
      ) : null}

      <div className="vx-loading" data-hidden={ready} aria-hidden={ready}>
        <div className="vx-loading-in">
          <p className="vx-kicker">World II · Explore</p>
          <p className="vx-loading-title">Preparing the room</p>
          <p className="vx-loading-line">Plaster, stone, late light and six development plates.</p>
          <span className="vx-loading-bar" aria-hidden="true">
            <i />
          </span>
        </div>
      </div>

      {error ? (
        <div className="vx-fallback" role="alert">
          <div className="vx-fallback-in">
            <p className="vx-kicker">The room did not open</p>
            <h2>This browser could not provide a 3D canvas.</h2>
            <p>{error}</p>
            <p>The room cannot be drawn here. The six development plates are listed below, and the Stage 4 prototype can still be opened.</p>
            <div className="vx-fallback-actions">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setLite(true);
                  setAttempt((value) => value + 1);
                }}
              >
                Retry in lite mode
              </button>
              <a href={legacyHref}>Open the Stage 4 fallback</a>
              <button type="button" onClick={() => enter("atrium")}>
                Return to the Atrium
              </button>
            </div>
            <ol className="vx-fallback-list">
              {view.plates.map((plate) => (
                <li key={plate.id}>
                  <span>{plate.numeral}</span> Neutral light study {String(plate.study + 1).padStart(2, "0")} ·{" "}
                  {String(plate.anchor).replace(/-/g, " ")} · no caption
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}

      <div className="vx-veil" data-on={veil} aria-hidden="true" />

      <p className="vx-sr" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
