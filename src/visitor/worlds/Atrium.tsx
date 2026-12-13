import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { HUB_WORLDS } from "../navigation/worlds";
import { Caption, Kicker } from "../design/primitives";
import { VISITOR_CONTENT } from "../content/adapter";
import { SiPresence } from "../chrome/SiPresence";

/*
  The Atrium — the hub. Four worlds, one composition.
  Copy is drawn from strings already approved in the existing experience.
*/

function CoverPlate() {
  return (
    <svg viewBox="0 0 600 800" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="v-cover-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17131c" />
          <stop offset="0.52" stopColor="#4a2b2c" />
          <stop offset="1" stopColor="#c08a56" />
        </linearGradient>
        <radialGradient id="v-cover-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe3b0" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#ffe3b0" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffe3b0" stopOpacity="0" />
        </radialGradient>
        <clipPath id="v-cover-arch">
          <path d="M64 800 V332 a236 236 0 0 1 472 0 V800 Z" />
        </clipPath>
      </defs>

      <rect width="600" height="800" fill="#efe6d4" />

      <g clipPath="url(#v-cover-arch)">
        <rect width="600" height="800" fill="url(#v-cover-sky)" />
        <circle cx="300" cy="470" r="132" fill="url(#v-cover-sun)" />
        <circle cx="300" cy="470" r="46" fill="#f6d9a2" opacity="0.86" />
        <path d="M0 636 Q 150 590 300 638 T 600 636 V800 H0 Z" fill="#1b1418" />
        <path d="M0 704 Q 170 656 340 710 T 600 690 V800 H0 Z" fill="#120d10" />
        <g stroke="#f6e3bd" strokeOpacity="0.18" strokeWidth="1">
          <path d="M0 560 H600" />
          <path d="M0 600 H600" />
          <path d="M120 332 V800" opacity="0.35" />
        </g>
        <circle cx="430" cy="392" r="2" fill="#f6e3bd" opacity="0.8" />
        <circle cx="182" cy="352" r="1.4" fill="#f6e3bd" opacity="0.6" />
        <circle cx="360" cy="330" r="1.2" fill="#f6e3bd" opacity="0.5" />
      </g>

      <path
        d="M64 800 V332 a236 236 0 0 1 472 0 V800"
        fill="none"
        stroke="#a98a4e"
        strokeWidth="1.2"
        opacity="0.75"
      />
      <path
        d="M82 800 V338 a218 218 0 0 1 436 0 V800"
        fill="none"
        stroke="#f6f1e6"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
    </svg>
  );
}

export function Atrium() {
  const ports = usePorts();
  const { enter } = useWorld();

  const completed = ports.progress.completed.length;
  const exploreUnlocked = completed >= 5;
  const sealed = Math.min(completed, 5);
  const hasResume = ports.progress.resume !== null;

  const entries = HUB_WORLDS.map((world) => {
    if (world.id === "explore") {
      return {
        ...world,
        kicker: exploreUnlocked ? "Unlocked" : "Sealed",
        meta: exploreUnlocked ? "Four rooms" : `${sealed} of 5 chapters`,
        line: exploreUnlocked
          ? world.line
          : "Opens after five chapters of Story. No skipping ahead.",
      };
    }
    if (world.id === "story") {
      return {
        ...world,
        meta: hasResume ? "Resume where you left off" : world.meta,
      };
    }
    return world;
  });

  return (
    <main className="v-scroll" aria-label="The Atrium">
      <div className="v-atrium">
        <header className="v-mast">
          <div className="v-mast-rule">
            <Kicker>Invitation · No. 001</Kicker>
            <Kicker gold>For one reader only</Kicker>
          </div>
          <h1 className="v-display" data-world-heading tabIndex={-1}>
            Our <em>Unwritten</em>
            <br />
            Chapter<span className="v-accent">.</span>
          </h1>
          <p className="v-lede">
            Not to browse, not to scroll. To walk through something that really happened — once,
            quietly, with a guide who will not tell you everything.
          </p>
        </header>

        <div className="v-atrium-grid">
          <nav aria-label="Contents">
            <div className="v-contents-head">
              <Kicker>Contents</Kicker>
              <Kicker>Four worlds</Kicker>
            </div>
            <ul className="v-contents">
              {entries.map((world) => {
                const locked = world.id === "explore" && !exploreUnlocked;
                return (
                  <li key={world.id} className="v-entry-li">
                    <button
                      type="button"
                      className="v-entry"
                      data-locked={locked}
                      onClick={() => enter(world.id)}
                      aria-label={`${world.title}${locked ? " — locked" : ""}`}
                    >
                      <span className="v-entry-no" aria-hidden="true">
                        {world.numeral}
                      </span>
                      <span>
                        <span className="v-entry-title">{world.title}</span>
                        <span className="v-entry-meta">
                          {world.kicker}
                          <span aria-hidden="true">·</span>
                          {world.meta}
                          {locked ? (
                            <span className="v-pips" aria-hidden="true">
                              {[0, 1, 2, 3, 4].map((i) => (
                                <i key={i} data-on={i < sealed} />
                              ))}
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <span className="v-entry-note">{world.line}</span>
                      <span className="v-entry-go" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <aside className="v-cover" aria-label="The cover and your guide">
            <figure className="v-cover-figure">
              <div className="v-cover-frame">
                <div className="v-cover-art">
                  <CoverPlate />
                </div>
              </div>
              <figcaption className="v-cover-cap">
                <Caption>Plate I · The cover</Caption>
                <span className="v-hand">For one reader only</span>
              </figcaption>
            </figure>

            <div className="v-guide">
              <div className="v-guide-portrait">
                <SiPresence age={3} />
              </div>
              <div className="v-guide-copy">
                <Kicker gold>Meet your guide</Kicker>
                <p className="v-guide-name">Si AI</p>
                <p className="v-guide-line">
                  “Hi. I’m Si AI. I’ll be walking you through this place — part guide, part very
                  curious companion.”
                </p>
                <button type="button" className="v-link" onClick={() => enter("si")}>
                  Visit her room
                </button>
              </div>
            </div>
          </aside>
        </div>

        <footer className="v-foot">
          <Kicker>
            {completed} / {VISITOR_CONTENT.chapters.length} chapters complete
          </Kicker>
          <Kicker>Prototype session — nothing is stored on a server</Kicker>
          <Kicker>Best experienced in the dark, with headphones</Kicker>
        </footer>
      </div>
    </main>
  );
}
