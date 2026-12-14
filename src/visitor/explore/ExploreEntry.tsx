import { usePorts } from "../integration/ports";
import { PlaceholderWorld } from "../worlds/PlaceholderWorld";
import { ExploreWorld } from "./ExploreWorld";

/*
  Development-only bypass for reviewing Explore before five Story chapters are
  complete. Vite replaces the flag at build time, so the query cannot unlock the
  world in a shipping bundle.
*/
export function isExplorePreview(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    return new URLSearchParams(window.location.search).get("explore") === "preview";
  } catch {
    return false;
  }
}

export function ExploreEntry() {
  const ports = usePorts();
  const open = ports.progress.completed.length >= 5 || isExplorePreview();
  return open ? <ExploreWorld /> : <PlaceholderWorld />;
}
