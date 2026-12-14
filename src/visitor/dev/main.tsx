import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../index.css";
import { MockVisitorPorts } from "../integration/MockVisitorPorts";
import { isExplorePreview } from "../explore/ExploreEntry";

/*
  Standalone visitor harness. Runs the full visitor experience with mock ports
  so the app, AppContext and Admin Studio are never touched during Stages 0–5.
*/
// Harness affordance only: ?explore=preview opens the prototype immediately.
if (isExplorePreview()) {
  try {
    sessionStorage.setItem("ouc.visitor.world.v1", "explore");
  } catch {
    /* storage unavailable — the Explore rail is still reachable manually */
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MockVisitorPorts devTools />
  </StrictMode>,
);
