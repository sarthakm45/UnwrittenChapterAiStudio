import type { VisitorChapter } from "./schema";

/*
  Translation seam between a future Admin Studio payload and the visitor.

  The field names below are HYPOTHETICAL and marked as such: they exist to make
  Stage 5 a conversation about specific names rather than a rewrite. No Admin
  field is renamed silently, and every mapper is total — unknown or missing
  values degrade to the honest "unwritten" state instead of invented content.
*/

export const CONTRACT_STATUS = "proposal" as const;

export interface AdminChapterShape {
  /** Placeholder name. To be confirmed against Claude's model at Stage 5. */
  chapter_number: number;
  title: string;
  milestone: string;
  status?: string;
}

export function mapAdminChapters(rows: AdminChapterShape[]): VisitorChapter[] {
  return rows.map((row) => ({
    n: row.chapter_number,
    title: row.title,
    milestone: row.milestone,
    playable: row.status === "playable",
  }));
}
