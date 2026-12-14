import { useState } from "react";
import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { VISITOR_CONTENT } from "../content/adapter";
import { Folio, Kicker, PageHeader, WorldPage } from "../design/primitives";
import { ROMAN_NUMERALS } from "../../data/chapters";

/*
  The Story world: ten milestones as an editorial index. Every line of prose
  below already exists in the current experience; the unwritten chapters keep
  their honest "awaiting script" state rather than being filled in.
*/

const CHAPTER_ONE_SUMMARY =
  "A classroom in the second semester. A bell, a door, a laugh — and the days leading up to Traditional Day. About 70 seconds, the last 38 of them music-driven.";

const UNWRITTEN_SUMMARY =
  "This is a story milestone, not a finished scene. Nothing has been written or invented for it yet — it waits for the real script.";

export function StoryWorld() {
  const ports = usePorts();
  const { enter } = useWorld();
  const chapters = VISITOR_CONTENT.chapters;
  const resume = ports.progress.resume;
  const [selected, setSelected] = useState<number>(resume?.chapter ?? 1);
  const current = chapters.find((chapter) => chapter.n === selected) ?? chapters[0];
  const isDone = ports.progress.completed.includes(current.n);
  const currentResume = resume && resume.chapter === current.n ? resume : null;
  const completed = ports.progress.completed.length;

  return (
    <WorldPage label="Story">
      <PageHeader
        kicker="Story · ten milestones"
        title={
          <>
            Story<span className="v-accent">.</span>
          </>
        }
        deck="Ten milestones, told like a film. This is the main road."
        meta={
          <>
            <Kicker>
              {completed} / {chapters.length} complete
            </Kicker>
            <Kicker>{resume ? `Paused at chapter ${String(resume.chapter).padStart(2, "0")}` : "Not begun"}</Kicker>
          </>
        }
      />

      <div className="v-story-grid">
        <nav aria-label="Chapters">
          <ol className="v-story-list">
            {chapters.map((chapter, index) => {
              const done = ports.progress.completed.includes(chapter.n);
              const active = chapter.n === selected;
              return (
                <li key={chapter.n} className="v-story-row">
                  <button
                    type="button"
                    className="v-story-entry"
                    aria-current={active}
                    onClick={() => setSelected(chapter.n)}
                  >
                    <span className="v-story-no" aria-hidden="true">
                      {ROMAN_NUMERALS[index] ?? chapter.n}
                    </span>
                    <span className="v-story-main">
                      <span className="v-story-title">{chapter.title}</span>
                      <span className="v-story-milestone">{chapter.milestone}</span>
                    </span>
                    <span className="v-story-state">
                      {done ? "✓ Completed" : chapter.playable ? "Playable" : "Unwritten"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <aside className="v-story-detail" aria-label={`Chapter ${current.n}: ${current.title}`}>
          <p className="v-kicker v-story-detail-kicker">
            Selected · chapter {String(current.n).padStart(2, "0")} · {current.milestone}
          </p>
          <h2 className="v-serif v-story-detail-title">{current.title}</h2>

          {current.playable ? (
            <>
              <p className="v-story-detail-copy">{CHAPTER_ONE_SUMMARY}</p>
              <div className="v-story-actions">
                <button
                  type="button"
                  className="v-link"
                  onClick={() => {
                    ports.audio.whoosh();
                    enter("chapter", "0");
                  }}
                >
                  {isDone ? "Watch again" : "Begin"}
                </button>
                {currentResume ? (
                  <button
                    type="button"
                    className="v-quiet"
                    onClick={() => enter("chapter", String(currentResume.scene))}
                  >
                    Resume · scene {currentResume.scene + 1} of 8
                  </button>
                ) : null}
              </div>
              {isDone ? (
                <p className="v-story-done">
                  <Kicker>✓ Completed</Kicker>
                </p>
              ) : null}
            </>
          ) : (
            <>
              <p className="v-story-detail-copy">{UNWRITTEN_SUMMARY}</p>
              <p className="v-story-awaiting">
                <Kicker gold>Awaiting script</Kicker>
              </p>
            </>
          )}
        </aside>
      </div>

      <Folio
        left="Story · ten milestones"
        center={`${completed} of ${chapters.length} written`}
        right="Chapter 01 · Traditional Day"
      />
    </WorldPage>
  );
}
