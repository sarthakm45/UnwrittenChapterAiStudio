import type { Mood } from "../../components/SiCharacter";

/*
  Si's dialogue — copied verbatim from the existing scripted introduction
  (src/screens/SiIntro.tsx). Nothing here is newly written.

  Deliberately excluded for now: the original line about "three doors: Story,
  Explore and Settings". The hub now has four destinations (Si has her own
  room), so that line needs approved replacement copy before it is shown again.
  When that copy arrives it belongs here, not in a component.
*/

export interface SiLine {
  text: string;
  mood: Mood;
  ages?: boolean;
  look?: { x: number; y: number };
}

export const SI_LINES: SiLine[] = [
  { text: "…Oh! Someone’s here.", mood: "curious", look: { x: 0.8, y: 0.2 } },
  {
    text: "Hi. I’m Si AI. I’ll be walking you through this place — part guide, part very curious companion.",
    mood: "wave",
  },
  { text: "I’ve looked a few different ways over the years. Watch.", mood: "idle", ages: true },
  {
    text: "I can talk too — but for now my replies are scripted placeholders. The real conversation comes later. I’ll never make up things about the story, I promise.",
    mood: "think",
    look: { x: 0.6, y: -0.6 },
  },
  { text: "Who am I, really? …That’s sealed until the very end. No peeking.", mood: "laugh" },
];
