import type { WorldId } from "./types";

/*
  World metadata only — no component imports here, so the Atrium can read
  titles while WorldHost owns rendering. Copy is drawn from already-approved
  strings in the existing app wherever a line of prose is needed.
*/

export interface WorldMeta {
  id: WorldId;
  numeral: string;
  title: string;
  kicker: string;
  line: string;
  meta: string;
  announce: string;
  hub: boolean;
}

export const WORLD_META: Record<WorldId, WorldMeta> = {
  atrium: {
    id: "atrium",
    numeral: "",
    title: "The Atrium",
    kicker: "Four worlds",
    line: "",
    meta: "",
    announce: "The Atrium. Four worlds: Story, Explore, Si and Settings.",
    hub: false,
  },
  story: {
    id: "story",
    numeral: "I",
    title: "Story",
    kicker: "Enter the film",
    line: "Ten milestones, told like a film. This is the main road.",
    meta: "Ten chapters · one playable now",
    announce: "The Story world. Ten milestones, told like a film.",
    hub: true,
  },
  chapter: {
    id: "chapter",
    numeral: "I",
    title: "First Glimpse",
    kicker: "Chapter 01",
    line: "",
    meta: "Eight scenes · about 70 seconds",
    announce: "Chapter 01, First Glimpse. The film is playing.",
    hub: false,
  },
  explore: {
    id: "explore",
    numeral: "II",
    title: "Explore",
    kicker: "Sealed",
    line: "Strange little rooms, hidden details, small experiments.",
    meta: "Locked · 0 of 5 chapters",
    announce: "The Explore world. A room of photographs, built to be walked.",
    hub: true,
  },
  si: {
    id: "si",
    numeral: "III",
    title: "Si",
    kicker: "Your guide",
    line: "Hi. I’m Si AI. I’ll be walking you through this place — part guide, part very curious companion.",
    meta: "Four ages · scripted",
    announce: "Si's room. Your guide, at four ages.",
    hub: true,
  },
  settings: {
    id: "settings",
    numeral: "IV",
    title: "Settings",
    kicker: "Quietly adjust",
    line: "Sound, subtitles, accessibility, camera and privacy, session.",
    meta: "Six sections",
    announce: "Settings. Sound, accessibility, camera and privacy, session.",
    hub: true,
  },
  scrapbook: {
    id: "scrapbook",
    numeral: "",
    title: "Our Memories, Still Here",
    kicker: "Scrapbook edition",
    line: "",
    meta: "The same story, kept in paper",
    announce: "The Scrapbook edition, Our Memories, Still Here.",
    hub: false,
  },
  ending: {
    id: "ending",
    numeral: "",
    title: "The Final Decision",
    kicker: "Ending",
    line: "There is a moment this whole story has been walking toward.",
    meta: "Shared by both editions",
    announce: "The final decision.",
    hub: false,
  },
};

export const HUB_WORLDS: WorldMeta[] = [
  WORLD_META.story,
  WORLD_META.explore,
  WORLD_META.si,
  WORLD_META.settings,
];
