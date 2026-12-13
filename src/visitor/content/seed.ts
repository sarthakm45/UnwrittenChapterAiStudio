import { CHAPTERS } from "../../data/chapters";
import type { VisitorContent } from "./schema";

/*
  Seed content, derived strictly from what already exists in the repository.

  - Chapters come from src/data/chapters.ts (read-only import).
  - Scenes are added in Stage 2 from the metadata already declared in
    src/chapter/scenes.tsx; Stage 0 does not import scene components, so the
    harness bundle stays light.
  - No summaries, captions, names or dialogue are invented here.
*/

export const seedContent: VisitorContent = {
  schemaVersion: 1,
  source: "seed",
  chapters: CHAPTERS.map((chapter) => ({
    n: chapter.n,
    title: chapter.title,
    milestone: chapter.milestone,
    playable: chapter.playable,
  })),
  scenes: [],
  characters: [
    { id: "si", displayName: "Si AI", status: "approved-anime" },
    { id: "ss", displayName: "SS", status: "pending" },
    { id: "sm", displayName: "SM", status: "pending" },
  ],
  media: [],
  ending: {
    milestones: CHAPTERS.map((chapter) => chapter.n),
    decision: "yes-no",
  },
  raw: { note: "Proposal seed — chapter metadata only." },
};
