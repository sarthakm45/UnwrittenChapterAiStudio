# VisitorContent — proposal v1 (not a final contract)

Status: **proposal.** To be compared against Claude's actual Admin Studio model
before Stage 5. No Admin field is renamed silently; `content/mapping.ts` holds
the translation and `VisitorContent.raw` keeps untouched source data.

## Proposed fields and their provenance

| Visitor field | Meaning | Today's source |
|---|---|---|
| `chapters[].n` | chapter number | `CHAPTERS[].n` |
| `chapters[].title` | display title | `CHAPTERS[].title` |
| `chapters[].milestone` | milestone label | `CHAPTERS[].milestone` |
| `chapters[].playable` | has a directed scene | `CHAPTERS[].playable` |
| `scenes[]` | 8 directed Chapter 01 scenes (id, label, caption, duration, mood) | `SCENES` metadata, added Stage 2 |
| `characters[]` | Si / SS / SM, with `status` | Si = existing rig, SS/SM pending artwork |
| `media[]` | photographs, plates, alt, credit, approval flag | none approved yet |
| `ending` | milestone list and `yes-no` decision | existing ending + later beats |

## Open questions for Stage 5

1. Exact Admin field names for chapters, scenes, media and character artwork.
2. Whether media approval is a boolean, a status enum, or a publish timestamp.
3. Where the Yes/No decision and the closed-session marker live: visitor
   storage or shared progress.
4. Whether scene durations stay authored in code or become Admin data.
5. How approved anime character assets are referenced (URL, asset id, version).

Until those are answered, the visitor renders the local seed and renders
missing data as the existing honest “unwritten” state — never invented copy.
