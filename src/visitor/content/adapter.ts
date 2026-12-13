import type { VisitorContent } from "./schema";
import { seedContent } from "./seed";

/*
  The visitor's only content entrance.

  Today it serves the local seed. After the Stage 5 contract gate it may load a
  read-only projection from the Admin Studio backend, behind the same function
  and the same validation. Any failure falls back to the seed; the visitor
  never half-renders unpublished content.
*/

export const SUPPORTED_SCHEMA_VERSION = 1;

export const VISITOR_CONTENT: VisitorContent = seedContent;

export function isSupported(content: VisitorContent): boolean {
  return content.schemaVersion === SUPPORTED_SCHEMA_VERSION && Array.isArray(content.chapters);
}

export async function loadVisitorContent(): Promise<VisitorContent> {
  const candidate = VISITOR_CONTENT;
  return isSupported(candidate) ? candidate : seedContent;
}
