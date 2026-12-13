import { useCallback, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { VisitorPortsProvider, type VisitorPorts } from "./integration/ports";
import { WorldProvider } from "./navigation/WorldProvider";
import { WorldHost } from "./navigation/WorldHost";
import { WorldChrome } from "./chrome/WorldChrome";
import "./design/tokens.css";
import "./design/base.css";
import "./design/worlds.css";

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

  // Sound persists across refreshes, but browsers only allow audio after a
  // gesture. The first tap or key after a refresh reopens the audio engine.
  useEffect(() => {
    if (ports.settings.muted) return;
    const unlock = () => {
      if (!ports.audio.isEnabled()) ports.audio.enable();
    };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [ports, ports.settings.muted]);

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
