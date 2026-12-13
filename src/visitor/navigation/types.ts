export type WorldId =
  | "atrium"
  | "story"
  | "chapter"
  | "explore"
  | "si"
  | "settings"
  | "scrapbook"
  | "ending";

export const WORLD_IDS: readonly WorldId[] = [
  "atrium",
  "story",
  "chapter",
  "explore",
  "si",
  "settings",
  "scrapbook",
  "ending",
];

export function isWorldId(value: string): value is WorldId {
  return (WORLD_IDS as readonly string[]).includes(value);
}
