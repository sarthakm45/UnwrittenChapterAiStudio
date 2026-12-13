import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { WORLD_META } from "../navigation/worlds";
import type { WorldId } from "../navigation/types";
import { Kicker, StageStamp } from "../design/primitives";

/*
  Preparation worlds.

  These are intentionally editorial rather than "coming soon" cards, but every
  development sentence below is marked DRAFT and stays inside a bordered note,
  so it can never be mistaken for approved production copy.
*/

const STAGE: Record<WorldId, string> = {
  atrium: "",
  story: "Stage 1",
  chapter: "Stage 1",
  explore: "Stage 4",
  si: "Stage 1",
  settings: "Stage 1",
  scrapbook: "Stage 3",
  ending: "Stage 5",
};

const NOTE: Record<WorldId, string> = {
  atrium: "",
  chapter: "The chapter film is mounted in Stage 1.",
  story:
    "The ten-milestone index, resume state and the existing playable Chapter 01 are set into this world in Stage 1. The eight coded scenes are not changed.",
  explore:
    "The floating memory world, scroll-controlled camera, interactive photographs, the ginger cat and SS / SM presence arrive in Stage 4, after the Scrapbook foundation exists. Until then this door stays sealed.",
  si:
    "Si’s room and her presence inside the other worlds are staged in Stage 1, using her existing handcrafted rig. Only her already-approved scripted lines will be used.",
  settings:
    "The existing sound, subtitle, accessibility, camera and session controls are wrapped for this world in Stage 1, with behaviour unchanged.",
  scrapbook:
    "Our Memories, Still Here is built in Stage 3: the same story data, the same decisions and the same complete ending as Anime Mode, kept in paper.",
  ending:
    "The ending is assembled in Stage 5 and shared by both editions: Yes and No, both respectful, then the identity reveal, the ten-minute countdown, the destruction and Session Closed.",
};

export function PlaceholderWorld() {
  const { world, enter, back } = useWorld();
  const ports = usePorts();
  const meta = WORLD_META[world];
  const sealed = Math.min(ports.progress.completed.length, 5);
  const exploreLocked = world === "explore" && sealed < 5;

  return (
    <main className="v-scroll" aria-label={`${meta.title} — in preparation`}>
      <div className="v-prep">
        <Kicker gold>
          {meta.numeral ? `World ${meta.numeral} · ${meta.title}` : meta.kicker}
        </Kicker>
        <h1 className="v-display" data-world-heading tabIndex={-1}>
          {meta.title}
          <span className="v-accent">.</span>
        </h1>

        {meta.line ? <p className="v-lede">{meta.line}</p> : null}

        {exploreLocked ? (
          <p className="v-lede">
            It opens after five chapters of the Story have been completed. Not before.
            <span className="v-pips" aria-hidden="true" style={{ marginLeft: 12 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} data-on={i < sealed} />
              ))}
            </span>
          </p>
        ) : null}

        <StageStamp stage={STAGE[world]} />

        <p className="v-prep-note">
          <strong>Draft · development note</strong>
          {NOTE[world]}
        </p>

        <div className="v-actions">
          <button type="button" className="v-link" onClick={() => enter("atrium")}>
            Return to the Atrium
          </button>
          <button type="button" className="v-quiet" onClick={back}>
            Back
          </button>
          {world === "explore" && exploreLocked ? (
            <button type="button" className="v-quiet" onClick={() => enter("story")}>
              Return to the Story
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
