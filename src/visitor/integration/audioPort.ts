import { audio as engine } from "../../audio/engine";
import type { AudioPort, SettingsView } from "./ports";

/*
  A thin, guarded wrapper over the existing audio engine.
  The engine is imported read-only; nothing about its behaviour changes.
  Audio only starts from a user gesture (the chrome's sound control), exactly
  as the existing screens do.
*/
export function createAudioPort(): AudioPort {
  let enabled = false;

  return {
    enable() {
      engine.init();
      engine.setEnabled(true);
      engine.startAmbient("warm");
      enabled = true;
    },
    disable() {
      engine.setEnabled(false);
      enabled = false;
    },
    isEnabled() {
      return enabled;
    },
    setVolumes(settings: SettingsView) {
      engine.setVolumes({
        master: settings.master,
        music: settings.music,
        sfx: settings.sfx,
        ambient: settings.ambient,
        muted: settings.muted,
      });
    },
    tick() {
      if (enabled) engine.tick();
    },
    chime(step: number) {
      if (enabled) engine.chime(step);
    },
    whoosh() {
      if (enabled) engine.whoosh();
    },
  };
}
