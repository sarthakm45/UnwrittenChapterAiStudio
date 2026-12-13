import { useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { AppProvider, useApp, type Phase } from "./state/AppContext";
import { audio } from "./audio/engine";
import { Grain } from "./components/ui";
import { Companion } from "./components/Companion";
import { Intro } from "./screens/Intro";
import { Invitation } from "./screens/Invitation";
import { CameraCheck } from "./screens/CameraCheck";
import { SiIntro } from "./screens/SiIntro";
import { Hub } from "./screens/Hub";
import { StoryMode } from "./screens/StoryMode";
import { Explore } from "./screens/Explore";
import { Settings } from "./screens/Settings";
import { Ending } from "./screens/Ending";
import { Chapter01 } from "./chapter/Chapter01";

const SCREENS: Record<Phase, () => React.JSX.Element> = {
  intro: Intro,
  invite: Invitation,
  camera: CameraCheck,
  siIntro: SiIntro,
  hub: Hub,
  story: StoryMode,
  chapter: Chapter01,
  explore: Explore,
  settings: Settings,
  ending: Ending,
};
const WITH_COMPANION: Phase[] = ["hub", "story", "explore", "settings"];
const MOOD: Partial<Record<Phase, "dark" | "warm" | "bright">> = { invite: "dark", camera: "dark", siIntro: "warm", hub: "warm", story: "dark", explore: "dark", settings: "dark" };

function Shell() {
  const { phase, settings } = useApp();
  const Screen = SCREENS[phase];

  useEffect(() => {
    const m = MOOD[phase];
    if (m) audio.setMood(m);
    if (phase !== "intro" && phase !== "ending" && audio.ready && !settings.muted) audio.startAmbient(m ?? "dark");
  }, [phase, settings.muted]);

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
      <div className="relative h-full w-full overflow-hidden bg-ink">
        <AnimatePresence mode="wait">
          <motion.div key={phase} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.75, ease: "easeInOut" }}>
            <Screen />
          </motion.div>
        </AnimatePresence>
        {WITH_COMPANION.includes(phase) && <Companion />}
        <Grain />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
