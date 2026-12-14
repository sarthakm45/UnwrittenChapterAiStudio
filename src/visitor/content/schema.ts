/*
  VisitorContent — PROPOSAL v1. Not a final contract.

  This shape is a proposal for how the visitor reads story content. Before
  Stage 5 it must be compared, line by line, against Claude's actual Admin
  Studio model, and the agreement recorded in docs/PROPOSAL-content-v1.md.
  Nothing in this file renames an Admin field silently; translation lives in
  mapping.ts and unknown source data is preserved in `raw`.
*/

export type VisitorMood = "dark" | "warm" | "bright";

export interface VisitorChapter {
  n: number;
  title: string;
  milestone: string;
  playable: boolean;
}

export interface VisitorScene {
  chapter: number;
  index: number;
  id: string;
  label: string;
  caption: string;
  durationMs: number;
  mood: VisitorMood;
}

export interface VisitorCharacter {
  id: "si" | "ss" | "sm";
  displayName: string;
  /** Final representation must be approved artwork; silhouettes never ship as final. */
  status: "approved-anime" | "pending";
}

export interface VisitorMedia {
  id: string;
  kind: "photograph" | "plate";
  url: string | null;
  alt: string;
  credit: string;
  /** A photograph renders only when this is true and alt + credit are present. */
  approved: boolean;
}

export interface VisitorEnding {
  milestones: number[];
  decision: "yes-no";
}

export interface VisitorContent {
  schemaVersion: 1;
  source: "seed" | "admin";
  chapters: VisitorChapter[];
  scenes: VisitorScene[];
  characters: VisitorCharacter[];
  media: VisitorMedia[];
  ending: VisitorEnding;
  /** Untouched source payload, so no field is lost while the contract is provisional. */
  raw?: unknown;
}
