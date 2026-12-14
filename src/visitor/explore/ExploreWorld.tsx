import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { WORLD_META } from "../navigation/worlds";
import { getMockExploreWall, type MockExplorePlate } from "./mockWall";
import { useExploreCamera } from "./useExploreCamera";
import { MemoryPrint, plateTransform } from "./MemoryPrint";
import { SelectedPlate } from "./SelectedPlate";
import { CatPresence } from "./CatPresence";
import { CharacterNiche } from "./CharacterNiche";
import "./explore.css";

function detectLite(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  let dataSaver = false;
  try {
    dataSaver = window.matchMedia("(prefers-reduced-data: reduce)").matches;
  } catch {
    /* old browser: assume no data saver */
  }
  return memory <= 2 || dataSaver;
}

function initialPlates(): MockExplorePlate[] {
  // The far curtain sits behind the hero at the opening; it stays deferred.
  return getMockExploreWall().plates.filter((plate) => plate.id !== "dev-plate-02");
}

function nearestIndex(plates: readonly MockExplorePlate[], progress: number): number {
  let best = 0;
  let distance = Infinity;
  plates.forEach((plate, index) => {
    const next = Math.abs(plate.at - progress);
    if (next < distance) {
      distance = next;
      best = index;
    }
  });
  return best;
}

export function ExploreWorld() {
  const ports = usePorts();
  const { enter } = useWorld();
  const wall = useMemo(() => getMockExploreWall(), []);
  const plates = wall.plates;
  const [lite, setLite] = useState(detectLite);
  const [compact, setCompact] = useState(() => {
    try {
      return window.matchMedia("(max-width: 720px)").matches;
    } catch {
      return false;
    }
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const reducedMotion = ports.settings.reduceMotion;

  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia("(max-width: 720px)");
    } catch {
      return;
    }
    const onChange = () => setCompact(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const stops = useMemo(() => plates.map((plate) => plate.at), [plates]);
  const camera = useExploreCamera({
    stops,
    locked: selectedId !== null,
    reducedMotion,
    lite,
  });

  const activeIndex = nearestIndex(plates, camera.progress);
  const activePlate = plates[activeIndex];
  const selectedIndex = selectedId ? plates.findIndex((plate) => plate.id === selectedId) : -1;
  const selected = selectedIndex >= 0 ? plates[selectedIndex] : null;

  const bucket = Math.round(camera.progress * 24);
  const ordered = useMemo(() => [...plates].sort((a, b) => a.at - b.at), [plates]);
  const [activated, setActivated] = useState<Set<string>>(() => {
    // Six of seven plates are needed for the opening composition; the far
    // curtain loads when the camera first moves. Selection always loads direct.
    return new Set(initialPlates().map((plate) => plate.id));
  });

  useEffect(() => {
    const near = nearestIndex(ordered, camera.progress);
    const ids = new Set<string>([ordered[near].id]);
    [near - 1, near + 1].forEach((index) => {
      if (index >= 0 && index < ordered.length) ids.add(ordered[index].id);
    });
    ordered.forEach((plate) => {
      if (Math.abs(plate.at - camera.progress) < 0.22) ids.add(plate.id);
    });
    setActivated((current) => {
      let changed = false;
      const next = new Set(current);
      ids.forEach((id) => {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      });
      return changed ? next : current;
    });
  }, [bucket, camera.progress, ordered]);

  const openPlate = useCallback((plate: MockExplorePlate, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setSelectedId(plate.id);
  }, []);

  const closePlate = useCallback(() => {
    setSelectedId(null);
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 40);
  }, []);

  const stepPlate = useCallback(
    (direction: 1 | -1) => {
      setSelectedId((current) => {
        if (!current) return current;
        const index = plates.findIndex((plate) => plate.id === current);
        const next = (index + direction + plates.length) % plates.length;
        return plates[next].id;
      });
    },
    [plates],
  );

  const entries = plates.map((plate, index) => ({ plate, index }));
  const wallPlates = compact ? [] : entries.filter((entry) => entry.plate.placement === "wall");
  const floating = compact ? entries : entries.filter((entry) => entry.plate.placement === "floating");

  const wallStyle = {
    transform: plateTransform(compact ? wall.compactWallGroup : wall.wallGroup),
  };
  const liteLabel = lite ? "Lite mode: on" : "Lite mode: off";

  useEffect(() => {
    document.querySelector<HTMLElement>(".v-chrome")?.setAttribute("data-immersive", "true");
    return () => {
      document.querySelector<HTMLElement>(".v-chrome")?.removeAttribute("data-immersive");
    };
  }, []);

  return (
    <section
      className="v-explore"
      data-lite={lite}
      data-reduced={reducedMotion}
      data-open={selected !== null}
      data-compact={compact}
      data-explore-ready="true"
      aria-labelledby="v-explore-title"
    >
      <h1 className="v-exp-title v-sr" id="v-explore-title" data-world-heading tabIndex={-1}>
        Explore.
      </h1>

      <div className="v-exp-mast" aria-hidden="true" inert={selected !== null}>
        <p className="v-exp-kicker">
          World II · Explore <span>Prototype</span>
        </p>
        <p className="v-exp-display">
          Explore<span className="v-exp-dot">.</span>
        </p>
        <p className="v-exp-deck">{WORLD_META.explore.line}</p>
      </div>

      <div className="v-exp-tools" inert={selected !== null}>
        <span className="v-exp-mock">Mock wall · development 1</span>
        <button
          type="button"
          className="v-exp-lite"
          aria-pressed={lite}
          onClick={() => setLite((value) => !value)}
          title="Reduce depth effects and motion; photos and navigation stay available."
        >
          {liteLabel}
        </button>
        <button type="button" className="v-exp-exit" onClick={() => enter("atrium")}>
          Return to the Atrium
        </button>
      </div>

      <div
        className="v-exp-space"
        ref={camera.viewportRef}
        aria-label="Explore room. Scroll, swipe or use arrow keys to move the camera. Tab through the plates and press Enter to inspect one."
        role="region"
        tabIndex={0}
        inert={selected !== null}
      >
        <div className="v-exp-ambient" aria-hidden="true">
          <span className="v-exp-light v-exp-light--one" />
          <span className="v-exp-light v-exp-light--two" />
          <span className="v-exp-haze" />
        </div>

        <div className="v-exp-world" ref={camera.worldRef}>
          <div className="v-exp-hall" aria-hidden="true">
            <div className="v-exp-backwall" />
            <div className="v-exp-sidewall v-exp-sidewall--left" />
            <div className="v-exp-sidewall v-exp-sidewall--right" />
            <div className="v-exp-floor" />
            <div className="v-exp-doorlight" />
          </div>

          <div className="v-exp-wallgroup" style={wallStyle} aria-label="Development memory wall">
            <div className="v-exp-wallboard" aria-hidden="true">
              <span className="v-exp-wallboard-rule v-exp-wallboard-rule--one" />
              <span className="v-exp-wallboard-rule v-exp-wallboard-rule--two" />
              <span className="v-exp-wallboard-tape" />
            </div>
            <span className="v-exp-wallstring" aria-hidden="true" />
            {wallPlates.map(({ plate, index }) => (
              <MemoryPrint
                key={plate.id}
                plate={plate}
                index={index}
                total={plates.length}
                transform={compact ? plate.compact : plate.transform}
                activated={activated.has(plate.id)}
                onSelect={openPlate}
              />
            ))}
            <span className="v-exp-wallboard-label" aria-hidden="true">
              Mock memory wall
            </span>
          </div>

          {floating.map(({ plate, index }) => (
            <MemoryPrint
              key={plate.id}
              plate={plate}
              index={index}
              total={plates.length}
              transform={compact ? plate.compact : plate.transform}
              activated={activated.has(plate.id)}
              onSelect={openPlate}
            />
          ))}

          <CharacterNiche initial="SS" name="SS" side="left" />
          <CharacterNiche initial="SM" name="SM" side="right" />
          <CatPresence lite={lite} compact={compact} />
        </div>

        <div className="v-exp-vignette" aria-hidden="true" />
      </div>

      <div className="v-exp-hud" inert={selected !== null}>
        <div className="v-exp-hint">
          <span className="v-exp-hint-line">Scroll or swipe to walk</span>
          <span>Select a plate to step closer</span>
        </div>
        <p className="v-exp-position" aria-live="off">
          <span>{String(activeIndex + 1).padStart(2, "0")}</span> / {String(plates.length).padStart(2, "0")}
          <i>{activePlate.depth}</i>
        </p>
      </div>

      <nav className="v-exp-rail" aria-label="Move through the room" inert={selected !== null}>
        <button
          type="button"
          className="v-exp-rail-step"
          onClick={() => camera.goTo(camera.progress - 0.14)}
          aria-label="Move backwards through the room"
        >
          ←
        </button>
        <div className="v-exp-rail-track">
          <span className="v-exp-rail-fill" style={{ width: `${camera.progress * 100}%` }} aria-hidden="true" />
          {plates.map((plate, index) => (
            <button
              key={plate.id}
              type="button"
              className="v-exp-rail-btn"
              data-active={index === activeIndex}
              aria-label={`Move to development plate ${String(index + 1).padStart(2, "0")}, ${plate.depth}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => camera.goTo(plate.at)}
            >
              {String(index + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="v-exp-rail-step"
          onClick={() => camera.goTo(camera.progress + 0.14)}
          aria-label="Move forwards through the room"
        >
          →
        </button>
      </nav>

      <div className="v-exp-progress" role="progressbar" aria-label="Position in the room" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(camera.progress * 100)}>
        <span style={{ transform: `scaleX(${camera.progress})` }} />
      </div>

      <p className="v-exp-footnote" inert={selected !== null}>
        Prototype · generated plates only · no real memories, captions, dates or places. SS and SM
        presence placeholders; approved character art pending.
      </p>

      <SelectedPlate
        plate={selected}
        index={selectedIndex}
        total={plates.length}
        onClose={closePlate}
        onPrev={() => stepPlate(-1)}
        onNext={() => stepPlate(1)}
      />
    </section>
  );
}
