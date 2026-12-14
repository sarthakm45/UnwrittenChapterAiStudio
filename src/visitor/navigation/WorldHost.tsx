import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Atrium } from "../worlds/Atrium";
import { StoryWorld } from "../worlds/StoryWorld";
import { ChapterWorld } from "../worlds/ChapterWorld";
import { SiWorld } from "../worlds/SiWorld";
import { SettingsWorld } from "../worlds/SettingsWorld";
import { PlaceholderWorld } from "../worlds/PlaceholderWorld";
import { ExploreEntry } from "../explore/ExploreEntry";
import { usePorts } from "../integration/ports";
import { useWorld } from "./WorldProvider";
import { worldVariants } from "./transitions";
import { WORLD_META } from "./worlds";
import type { WorldId } from "./types";

/*
  WorldHost renders the active world, announces it to assistive technology and
  moves focus to its heading. Placeholder worlds are intentionally editorial
  rather than dashboard-like; they are marked as drafts in the UI.
*/

const WORLD_VIEWS: Record<WorldId, () => React.JSX.Element> = {
  atrium: Atrium,
  story: StoryWorld,
  chapter: ChapterWorld,
  explore: ExploreEntry,
  si: SiWorld,
  settings: SettingsWorld,
  scrapbook: PlaceholderWorld,
  ending: PlaceholderWorld,
};

export function WorldHost() {
  const { world, endTransition } = useWorld();
  const ports = usePorts();
  const meta = WORLD_META[world];
  const View = WORLD_VIEWS[world];

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>("[data-world-heading]");
      heading?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [world]);

  return (
    <div className="v-stage" id="visitor-world">
      <p className="v-sr" role="status" aria-live="polite">
        {meta.announce}
      </p>
      <AnimatePresence mode="wait" initial={false} onExitComplete={endTransition}>
        <motion.div
          key={world}
          className="v-world"
          variants={worldVariants(ports.settings.reduceMotion)}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <View />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
