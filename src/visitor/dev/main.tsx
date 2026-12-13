import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../index.css";
import { MockVisitorPorts } from "../integration/MockVisitorPorts";

/*
  Standalone visitor harness. Runs the full visitor experience with mock ports
  so the app, AppContext and Admin Studio are never touched during Stages 0–5.
*/
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MockVisitorPorts devTools />
  </StrictMode>,
);
