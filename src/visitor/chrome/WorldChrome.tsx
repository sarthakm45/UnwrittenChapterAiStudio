import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { HUB_WORLDS } from "../navigation/worlds";

/*
  Persistent chrome: wordmark, the four worlds, sound, and the edition switch.
  The fourth control (harness reset) only exists in the standalone harness and
  can never appear in production, which has no reset path once the session is
  closed.
*/

export function WorldChrome({
  devTools = false,
  onDevReset,
}: {
  devTools?: boolean;
  onDevReset?: () => void;
}) {
  const { world, enter } = useWorld();
  const ports = usePorts();
  const muted = ports.settings.muted;

  const toggleSound = () => {
    if (muted) {
      ports.audio.enable();
      ports.setSettings({ muted: false, soundChoice: "on" });
      ports.audio.chime(2);
    } else {
      ports.audio.disable();
      ports.setSettings({ muted: true, soundChoice: "off" });
    }
  };

  const chooseMode = (mode: "cinematic" | "scrapbook") => {
    ports.setMode(mode);
    if (mode === "scrapbook") enter("scrapbook");
    else if (world === "scrapbook") enter("atrium");
  };

  return (
    <header className="v-chrome" data-quiet={world === "chapter"}>
      <div className="v-chrome-in">
        <button type="button" className="v-wordmark" onClick={() => enter("atrium")} aria-label="Our Unwritten Chapter — return to the Atrium">
          Our Unwritten Chapter
          <i aria-hidden="true" />
        </button>

        <nav className="v-nav" aria-label="The four worlds">
          {HUB_WORLDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="v-nav-btn"
              aria-current={world === item.id}
              onClick={() => enter(item.id)}
            >
              {item.title}
            </button>
          ))}
        </nav>

        <div className="v-chrome-tools">
          <button
            type="button"
            className="v-tool"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? "Sound off — turn sound on" : "Sound on — turn sound off"}
          >
            <span className="v-bars" data-muted={muted} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="v-tool-label">{muted ? "Sound off" : "Sound on"}</span>
          </button>

          <div className="v-mode" role="group" aria-label="Edition">
            <button
              type="button"
              aria-pressed={ports.mode === "cinematic"}
              onClick={() => chooseMode("cinematic")}
            >
              Anime
            </button>
            <button
              type="button"
              aria-pressed={ports.mode === "scrapbook"}
              onClick={() => chooseMode("scrapbook")}
            >
              Scrapbook
            </button>
          </div>

          {devTools && onDevReset ? (
            <button
              type="button"
              className="v-tool"
              onClick={onDevReset}
              title="Harness only — clears visitor harness data, never production state"
            >
              Harness reset
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
