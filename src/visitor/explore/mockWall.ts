import plate01 from "./mock/plate-01.jpg";
import plate02 from "./mock/plate-02.jpg";
import plate03 from "./mock/plate-03.jpg";
import plate04 from "./mock/plate-04.jpg";
import plate05 from "./mock/plate-05.jpg";
import plate06 from "./mock/plate-06.jpg";
import plate07 from "./mock/plate-07.jpg";

/*
  MOCK EXPLORE CONTENT — PROPOSAL ONLY.

  This is not Claude's Photo Wall contract and must not be treated as final.
  Every plate below is a generated development image, deliberately unpeopled
  and without a caption, date or place. The renderer reads this provider through
  one small interface, so an approved published-wall projection can replace it
  later without rewriting the environment.
*/

export type ExploreDepth = "foreground" | "middle" | "background";
export type ExploreFrame = "paper" | "slate" | "bare";
export type ExplorePlacement = "floating" | "wall";

export interface ExploreTransform {
  x: number;
  y: number;
  z: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
}

export interface MockExplorePlate {
  id: string;
  assetId: string;
  /** Generated development image, never a real photograph. */
  src: string;
  /** Honest visual description for assistive technology. */
  alt: string;
  width: number;
  height: number;
  depth: ExploreDepth;
  placement: ExplorePlacement;
  frame: ExploreFrame;
  /** Camera progress where this plate sits nearest the viewer, 0–1. */
  at: number;
  transform: ExploreTransform;
  /** Optional compact-screen composition; the desktop transform stays intact. */
  compact: ExploreTransform;
  mock: true;
}

export interface MockExploreWall {
  id: string;
  kind: "mock";
  revision: "development-1";
  /** Expected fields, not a final schema: see docs/stage4-explore.md. */
  fields: readonly string[];
  wallGroup: ExploreTransform;
  compactWallGroup: ExploreTransform;
  plates: readonly MockExplorePlate[];
}

const FIELDS = [
  "id",
  "assetId",
  "src",
  "alt",
  "width",
  "height",
  "depth",
  "placement",
  "frame",
  "at",
  "transform",
  "compact",
] as const;

export const MOCK_EXPLORE_WALL: MockExploreWall = {
  id: "dev-wall-explore-01",
  kind: "mock",
  revision: "development-1",
  fields: FIELDS,
  wallGroup: { x: -250, y: -70, z: -1950, rotateY: 8, rotateZ: -1, scale: 1 },
  compactWallGroup: { x: -40, y: 40, z: -2400, rotateY: 6, rotateZ: -1, scale: 0.72 },
  plates: [
    {
      id: "dev-plate-01",
      assetId: "mock-asset-corridor",
      src: plate01,
      alt: "A dim corridor with warm light falling from an open doorway.",
      width: 928,
      height: 1152,
      depth: "foreground",
      placement: "floating",
      frame: "paper",
      at: 0.2,
      transform: { x: -540, y: 90, z: -1050, rotateY: 8, rotateZ: -3, scale: 1.04 },
      compact: { x: -245, y: -330, z: -1500, rotateY: 8, rotateZ: -3, scale: 1.16 },
      mock: true,
    },
    {
      id: "dev-plate-02",
      assetId: "mock-asset-curtain",
      src: plate02,
      alt: "A sheer curtain lifting at a window during blue hour.",
      width: 1264,
      height: 848,
      depth: "background",
      placement: "floating",
      frame: "bare",
      at: 0.72,
      transform: { x: -470, y: -210, z: -3700, rotateY: 12, rotateZ: -2, scale: 1.28 },
      compact: { x: -205, y: -180, z: -3000, rotateY: 11, rotateZ: -2, scale: 1.2 },
      mock: true,
    },
    {
      id: "dev-plate-03",
      assetId: "mock-asset-rain",
      src: plate03,
      alt: "Rain on dark glass, with distant city lights softly out of focus.",
      width: 928,
      height: 1152,
      depth: "foreground",
      placement: "floating",
      frame: "slate",
      at: 0.32,
      transform: { x: 560, y: 80, z: -1220, rotateY: -10, rotateZ: 3, scale: 0.98 },
      compact: { x: 245, y: -150, z: -1550, rotateY: -9, rotateZ: 3, scale: 1.12 },
      mock: true,
    },
    {
      id: "dev-plate-04",
      assetId: "mock-asset-cups",
      src: plate04,
      alt: "Two small ceramic cups on a dark table, one still steaming.",
      width: 1264,
      height: 848,
      depth: "middle",
      placement: "wall",
      frame: "paper",
      at: 0.4,
      transform: { x: -140, y: -20, z: 0, rotateY: -2, rotateZ: -2, scale: 1 },
      compact: { x: -205, y: 150, z: -2650, rotateY: -2, rotateZ: -2, scale: 1.2 },
      mock: true,
    },
    {
      id: "dev-plate-05",
      assetId: "mock-asset-flowers",
      src: plate05,
      alt: "Dried flowers in a glass vase casting a long shadow on plaster.",
      width: 928,
      height: 1152,
      depth: "middle",
      placement: "wall",
      frame: "bare",
      at: 0.5,
      transform: { x: 150, y: 55, z: 0, rotateY: 3, rotateZ: 2.5, scale: 1 },
      compact: { x: 165, y: 210, z: -2450, rotateY: 3, rotateZ: 2.5, scale: 1.15 },
      mock: true,
    },
    {
      id: "dev-plate-06",
      assetId: "mock-asset-theatre",
      src: plate06,
      alt: "An empty small theatre, one warm spotlight resting on the stage.",
      width: 1264,
      height: 848,
      depth: "middle",
      placement: "floating",
      frame: "paper",
      at: 0.12,
      transform: { x: 40, y: -30, z: -1550, rotateY: -2, rotateZ: -1, scale: 1.58 },
      compact: { x: 5, y: -40, z: -1200, rotateY: -2, rotateZ: -1, scale: 1.48 },
      mock: true,
    },
    {
      id: "dev-plate-07",
      assetId: "mock-asset-balcony",
      src: plate07,
      alt: "A quiet balcony at night with plants and a string of warm lights.",
      width: 1264,
      height: 848,
      depth: "foreground",
      placement: "floating",
      frame: "slate",
      at: 0.88,
      transform: { x: 430, y: 235, z: -760, rotateY: -8, rotateZ: 4, scale: 0.9 },
      compact: { x: 175, y: 285, z: -950, rotateY: -8, rotateZ: 4, scale: 1.05 },
      mock: true,
    },
  ],
};

/** The eventual adapter will resolve a published wall bundle here. */
export function getMockExploreWall(): MockExploreWall {
  return MOCK_EXPLORE_WALL;
}
