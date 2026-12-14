import { lazy, Suspense } from "react";
import { usePorts } from "../integration/ports";
import { PlaceholderWorld } from "../worlds/PlaceholderWorld";

/*
  The 3D room and the Stage 4 prototype are separate chunks. Entering Explore
  is the only thing that pulls three.js, the v2 scene and the old plate images
  into the browser; the rest of the visitor app never pays for them.
*/
const ExploreWorldV2 = lazy(() =>
  import("./v2/ExploreWorldV2").then((module) => ({ default: module.ExploreWorldV2 })),
);
const ExploreWorld = lazy(() =>
  import("./ExploreWorld").then((module) => ({ default: module.ExploreWorld })),
);

/*
  Development-only variants of Explore. Vite replaces the flags at build time,
  so the query cannot unlock the world in a shipping bundle. Stage 4 stays
  reachable while the redesign is still under visual review.
*/
function queryValue(): string | null {
  try {
    return new URLSearchParams(window.location.search).get("explore");
  } catch {
    return null;
  }
}

export function isExplorePreview(): boolean {
  if (!import.meta.env.DEV) return false;
  const value = queryValue();
  return value === "preview" || value === "legacy";
}

export function isExploreLegacy(): boolean {
  return import.meta.env.DEV && queryValue() === "legacy";
}

export function ExploreEntry() {
  const ports = usePorts();
  const open = ports.progress.completed.length >= 5 || isExplorePreview();
  if (!open) return <PlaceholderWorld />;
  return (
    <Suspense
      fallback={
        <div
          role="status"
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "#f0e7d8",
            color: "#241c14",
            fontFamily: "var(--v-serif, Georgia, serif)",
            fontSize: "1.4rem",
          }}
        >
          Preparing the room…
        </div>
      }
    >
      {isExploreLegacy() ? <ExploreWorld /> : <ExploreWorldV2 />}
    </Suspense>
  );
}
