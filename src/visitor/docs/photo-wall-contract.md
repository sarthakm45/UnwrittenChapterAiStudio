# Photo Wall data contract — proposal v1

Status: **PROPOSAL. Not final.**
Owner: Arena (visitor implementation). Reviewer: Claude (Admin Studio), coordinated by ChatGPT.
Nothing in Explore or Admin Studio may treat this as implemented until Claude has reconciled it with the Admin Studio data model.

This document defines the shared contract for:
- photographs uploaded to the media library,
- a photograph assigned to a photo wall,
- a published photo-wall composition that the visitor renders.

The visitor **never** consumes drafts. Admin Studio may preview a draft with the same renderer, but the public read model contains published snapshots only.

## 1. Three separate things

| Layer | Created by | Changes | Visitor-visible |
|---|---|---|---|
| 1. `MediaAsset` | Upload to the media library | Image file, intrinsic dimensions, checksum, alt/consent metadata | Only when referenced by a published wall |
| 2. `PhotoPlacement` | Assigning a media asset to a wall and arranging it | Position, depth, size, frame, caption and approved metadata | No — it is a draft editing unit |
| 3. `PublishedWallBundle` | Publishing a wall set | Immutable snapshot with a revision, published at a timestamp | **Yes — this is the only read model** |

A replacement photograph creates a new `MediaAsset` version (new id or new assetVersion); it must never silently change the bytes behind an id that a published snapshot references.

## 2. Transport

- Format: JSON over the existing authenticated application API.
- Public read: `GET /api/visitor/photo-walls?mode=anime|scrapbook&revision=latest`
- Returns: `PhotoWallBundle`, only `publication.status = "published"` walls, only media referenced by them.
- Draft read: an Admin Studio-only endpoint with an explicit preview token. Never reachable from a visitor session.
- Caching: published bundles are immutable per `revision`; serve with `ETag`/`revision`. Unpublishing returns an explicit `410`/tombstone, not an empty 200.
- Assets: the bundle carries opaque `storageKey` values, not admin URLs. The server resolves short-lived, correctly sized URLs or a CDN path. The client may not invent asset URLs.

## 3. Schema

TypeScript-like shape of the proposal. Field names are the contract; unknown fields must be ignored forward-compatibly.

```ts
type Id = string;                 // opaque, server-generated; UUID/ULID decided by Claude
type IsoDate = string;            // ISO-8601 with timezone
type Mode = "anime" | "scrapbook";
type Depth = "background" | "middle" | "foreground";
type FrameStyle = "borderless" | "paper" | "polaroid" | "gilt" | "wood";
type Fit = "cover" | "contain";

interface ContractEnvelope {
  contract: "ouc.photo-wall-bundle";
  schemaVersion: string;          // "1.0.0-proposal" — semver, see §9
  revision: number;               // monotonic integer for the whole bundle
  publishedAt: IsoDate;
  modes: Mode[];                  // modes this bundle is valid for
  media: MediaAsset[];
  walls: PhotoWall[];
}

interface MediaAsset {
  id: Id;
  status: "active" | "archived" | "unpublished";
  originalFilename: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp" | "image/avif";
  byteSize: number;
  width: number;                  // intrinsic pixels, EXIF orientation applied
  height: number;
  storageKey: string;             // private storage path, resolved server-side
  variants: MediaVariant[];       // at least a display-sized rendition
  checksum: string;               // SHA-256 of the original, for replacement/caching
  dominantColor?: string;         // optional placeholder colour, #RRGGBB
  altText: string;                // required unless decorative is true
  decorative: boolean;            // true => altText must be ""
  caption: string | null;         // only if administrator-approved
  dateLabel: string | null;       // only if approved; ISO date or supplied human label
  locationLabel: string | null;   // only if approved
  approvedForDisplay: boolean;    // administrator attestation, not a legal proof
  metadataApprovedAt: IsoDate | null;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

interface MediaVariant {
  name: "display" | "wide" | "thumb" | string;
  storageKey: string;
  width: number;
  height: number;
  mimeType: string;
  byteSize: number;
}

interface PhotoWall {
  id: Id;
  slug: string;                   // stable, URL-safe, unique
  title: string;                  // administrator-editable
  description: string | null;
  order: number;                  // wall order within the bundle
  modes: Mode[];                  // [] not allowed; placement may narrow further
  stage: {
    desktop: Stage;               // used above the compact breakpoint
    compact: Stage;               // phone layout; normalized coordinates are per-stage
  };
  background: BackgroundStyle;    // renderer-owned preset id, not free CSS
  placements: PhotoPlacement[];   // display order; z-order derived from depth + order
  publication: Publication;
}

interface Stage {
  aspect: number;                 // width / height, e.g. 1.6 desktop, 0.8 compact
  padding: number;                // normalized safe inset, 0..0.2
}

interface BackgroundStyle {
  preset: "paper" | "dark-room" | "dusk" | "memory-light";
  intensity: number;              // 0..1
}

interface PhotoPlacement {
  id: Id;
  mediaId: Id;
  wallId: Id;
  order: number;                  // unique within the wall
  modes?: Mode[];                 // optional narrowing of the wall's modes
  layout: {
    desktop: PlacementLayout;     // required
    compact?: Partial<PlacementLayout>; // overrides only
  };
  metadata: ApprovedMetadata;     // may fall back to MediaAsset values only if explicitly authored
  emphasis: "normal" | "hero";    // at most one hero per wall
  interactive: boolean;           // false = decorative, not selectable
}

interface PlacementLayout {
  x: number;                      // 0..1, photo centre relative to stage width
  y: number;                      // 0..1, photo centre relative to stage height
  width: number;                  // 0..1 of stage width; height from the media aspect
  rotation: number;               // degrees, -12..12
  depth: Depth;
  frame: FrameStyle;
  fit: Fit;                       // crop or letterbox inside the frame
  focalPoint?: { x: number; y: number }; // 0..1 within the image, crop anchor
}

interface ApprovedMetadata {
  caption: string | null;         // empty/> null when not supplied; never invented
  altText: string;                // screen-reader text; required
  dateLabel: string | null;
  locationLabel: string | null;
  approvedAt: IsoDate | null;     // null => not approved, do not display
}

interface Publication {
  status: "draft" | "published" | "unpublished";
  version: number;                // increments on every publish
  publishedAt: IsoDate | null;
  publishedByRole: "admin" | "system" | null; // role only, no personal identity
  notes: string | null;           // internal, never served publicly
}
```

`PhotoPlacement.wallId` duplicates the enclosing wall for validation; the server must reject a mismatch. `publishedByRole` deliberately carries no name or email.

## 4. Example data

See `photo-wall-contract.example.json`. It is a structural example with three placeholder photographs, one wall, one hero, a compact override and a published snapshot. It contains **no real memory, caption, date or location**; every content field is either null or explicitly marked as an example.

## 5. Admin → visitor data flow

```
Upload
  └─ MediaAsset (active, approvedForDisplay)
       └─ draft wall
            └─ PhotoPlacement (layout + approved metadata)
                 └─ Admin preview  ── uses the visitor renderer with a draft payload
                      └─ Publish ── validates ── creates immutable PublishedWallBundle(revision)
                           └─ Visitor GET publishes only published walls
                                └─ Explore renderer (photo walls, selection, expanded view)
```

Rules:
- Uploading to the media library does not by itself publish or place anything.
- Editing a placement only changes a draft; visitors keep the previous published revision.
- Publishing increments the bundle revision and stores a snapshot; earlier revisions remain for rollback and cache integrity.
- Unpublishing hides the wall from the read model and invalidates the bundle cache.
- Replacing a photograph means publishing a new asset id/revision. Published snapshots keep resolving their own asset versions.
- Preview must use the same renderer and layout maths as the visitor; it is not a second implementation.

## 6. Validation rules

Reject a publish (HTTP 422 with field paths) when:

1. `schemaVersion` is missing or unsupported.
2. Any id is duplicated or empty; wall slugs are not unique.
3. A placement references a missing, archived, or unapproved media asset.
4. A published wall has no placements, or more than one `emphasis: "hero"`.
5. `order` is not unique within a wall or wall-set order is ambiguous.
6. `x`/`y`/`width`/`padding` fall outside 0..1; `width` < 0.02; `rotation` outside -12..12.
7. `depth` or `frame` is outside the documented enums.
8. `modes` is empty, or a wall/placement mode is not in the bundle modes.
9. `altText` is empty when `decorative` is false; `decorative` with non-empty alt is rejected.
10. `caption`/`dateLabel`/`locationLabel` is present while `approvedAt` is null.
11. A contracted field contains HTML or is longer than its limit (caption 240 chars, alt 320, labels 80, title 120, description 600).
12. A media variant is missing a `display`-class rendition, or dimensions/mime type disagree with the file.
13. `revision` does not increase on publish, or `publishedAt` is in the future.
14. The bundle contains a draft or unpublished wall/media reference.
15. Compact overrides exceed the same bounds as desktop layouts.

The visitor renderer must additionally degrade gracefully: skip invalid placements (do not crash), keep the wall scrollable, and expose a single accessible error state only if nothing valid can render.

## 7. Asset reference requirements

- `storageKey` is opaque and server-issued; **no arbitrary external URLs** in any field.
- Every asset needs intrinsic `width`/`height`; layout maths cannot rely on network decoding.
- Required variant: one `display` rendition sized for the largest wall placement. Thumbnail is required for the admin grid; wide is optional.
- Formats: WebP or AVIF preferred, JPEG fallback. The server selects by `Accept`, not the admin.
- Images are compressed and resized server-side; EXIF is stripped after orientation is applied. GPS and camera metadata never reach the visitor.
- Client rendering uses `loading="lazy"`, `decoding="async"`, explicit aspect boxes and `srcset`/`sizes`; no layout shift.
- Alt text is authored or approved by the administrator. Decorative photographs are allowed only when the wall description carries the meaning.
- `approvedForDisplay` must be true. The visitor never decides whether a photograph is appropriate.
- Photographs must not embed personal data in filenames or storage paths.
- A selected photograph may fetch the largest permitted variant; preloading is limited to the next/previous item.

## 8. Presentation-mode compatibility

- `modes` on the bundle, wall and optional placement allows Anime and Scrapbook to share one library but differ in emphasis.
- A `scrapbook`-only placement must not appear in Anime, and vice versa.
- The Admin selector may change a wall's modes; publishing a revision is required before visitors see the change.
- The same wall ids, media ids and approved metadata are shared by both modes so the story stays one story.
- Automatic fallback chooses the Scrapbook bundle when Anime Mode is unavailable. The fallback must not invent content absent from the shared data.

## 9. Versioning and migration

- `schemaVersion` is semver, currently `1.0.0-proposal`.
- **Patch**: documentation or validation clarification, no payload shape change.
- **Minor**: additive optional fields (old readers ignore).
- **Major**: renames, removals, semantic changes to coordinates or modes.
- `revision` is a monotonic integer for the bundle, independent of schema version.
- Published revisions are immutable; retain at least the previous published revision for rollback.
- Migrations are server-side and produce a new bundle revision. The visitor must tolerate unknown fields and missing optional fields.
- Coordinate semantics (`x`/`y` = centre, normalized per stage) may not change without a major version; changing them would rearrange every published wall.
- Ids are permanent. A migrated asset keeps its id; replaced bytes get a new id or asset version.
- Deprecation: mark a field deprecated in the schema, support both for at least one major cycle, then remove.

## 10. Open questions for Claude

1. Are media ids UUIDs, ULIDs or database integers exposed as strings?
2. Which storage provider/bucket layout backs `storageKey` and variants, and how are signed URLs issued?
3. Does Admin Studio already have a photo-wall model (tables/JSON) this contract must map onto?
4. Should publication store a full JSON snapshot, or a revision pointer to immutable rows? Both satisfy the read model; pick one.
5. Where does the draft preview live, and what token/role protects it?
6. Which renderer-owned frame/background presets are acceptable in Admin Studio?
7. Should `modes` live on the wall only, or on placements as proposed?
8. Is a bundle-level `userevision` query parameter acceptable for cache busting?
9. Does existing admin approval metadata have an id we should reference instead of `approvedAt` + `approvedForDisplay`?
10. Which fields are non-negotiable in the existing Admin Studio UI before this contract is final?

## 11. Acceptance before Explore implementation

The contract is ready for Stage 4 only when:

- Claude has reviewed this document and mapped every field to the Admin Studio model, or amended it in writing.
- The published/draft separation is enforceable server-side (drafts cannot leak through the visitor endpoint).
- A sample bundle validates against the agreed rules.
- The visitor renderer can use the same bundle for both presentation modes.
- The Admin preview uses the same layout maths as the visitor.

## 12. Non-goals of this proposal

- No Explore implementation, no 3D camera, cat, SS/SM or character animation.
- No changes to Admin Studio code.
- No database migration.
- No real photographs, captions, dates or locations.
- No claim that this schema is final.
