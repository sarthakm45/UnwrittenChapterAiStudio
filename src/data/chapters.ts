export interface ChapterMeta {
  n: number;
  title: string;
  milestone: string;
  playable: boolean;
}

/** The planned story milestones. Only chapter 1 has a directed scene in this prototype. */
export const CHAPTERS: ChapterMeta[] = [
  { n: 1, title: "First Glimpse", milestone: "Traditional Day", playable: true },
  { n: 2, title: "Instagram request", milestone: "Instagram request", playable: false },
  { n: 3, title: "Semester memories", milestone: "Semester memories", playable: false },
  { n: 4, title: "Growing feelings", milestone: "Growing feelings", playable: false },
  { n: 5, title: "Ganpati collaboration", milestone: "Ganpati collaboration", playable: false },
  { n: 6, title: "Connections and conversations", milestone: "Connections and conversations", playable: false },
  { n: 7, title: "Presentations and Navratri", milestone: "Presentations and Navratri", playable: false },
  { n: 8, title: "Photography and shared memories", milestone: "Photography and shared memories", playable: false },
  { n: 9, title: "Final-year progression", milestone: "Final-year progression", playable: false },
  { n: 10, title: "Confession and final decision", milestone: "Confession and final decision", playable: false },
];

export const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
