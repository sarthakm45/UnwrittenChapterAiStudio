import { useCallback, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { VisitorPortsProvider, type VisitorPorts } from "./integration/ports";
import { WorldProvider } from "./navigation/WorldProvider";
import { WorldHost } from "./navigation/WorldHost";
import { WorldChrome } from "./chrome/WorldChrome";
import "./design/tokens.css";
import "./design/base.css";

/*
  VisitorRoot — the whole visitor experience behind one component.

  It takes its state through VisitorPorts and imports nothing from AppContext,
  so it runs standalone in the harness today and can be mounted in App.tsx at
  the integration gate with a single line.
*/
export function VisitorRoot({
  ports,
  devTools = false,
  onDevReset,
}: {
  ports: VisitorPorts;
  devTools?: boolean;
  onDevReset?: () => void;
}) {
  useEffect(() => {
    document.body.classList.add("visitor");
    return () => document.body.classList.remove("visitor");
  }, []);

  const skipToWorld = useCallback(() => {
    const heading = document.querySelector<HTMLElement>("[data-world-heading]");
    heading?.focus();
  }, []);

  return (
    <VisitorPortsProvider value={ports}>
      <MotionConfig reducedMotion={ports.settings.reduceMotion ? "always" : "user"}>
        <WorldProvider>
          <div className="visitor-root">
            <a
              className="v-skip"
              href="#visitor-world"
              onClick={(event) => {
                event.preventDefault();
                skipToWorld();
              }}
            >
              Skip to the world
            </a>
            <WorldChrome devTools={devTools} onDevReset={onDevReset} />
            <WorldHost />
          </div>
        </WorldProvider>
      </MotionConfig>
    </VisitorPortsProvider>
  );
}
