/*
  Theme layer for the rebuilt Explore room.

  A theme changes architecture, materials, light and presentation — never the
  memory data. The visitor can switch themes without changing a single plate.
*/

export type SceneThemeId = "daylight" | "nocturne";

export interface SceneTheme {
  id: SceneThemeId;
  label: string;
  note: string;
  colors: {
    background: string;
    fog: string;
    plaster: string;
    plasterDark: string;
    floor: string;
    floorDark: string;
    ceiling: string;
    wood: string;
    brass: string;
    mat: string;
    runner: string;
    ink: string;
    accent: string;
    sunlight: string;
    fill: string;
    practical: string;
    skyTop: string;
    skyBottom: string;
    horizon: string;
    foliage: string;
    frameWood: string;
    frameBrass: string;
    frameStone: string;
    alcove: string;
    alcoveLight: string;
    beam: string;
    plinth: string;
    glass: string;
    ambient: string;
    hemisphereSky: string;
    hemisphereGround: string;
  };
  lights: {
    ambient: number;
    hemisphere: number;
    sun: number;
    fill: number;
    alcove: number;
    practical: number;
    exposure: number;
    fogNear: number;
    fogFar: number;
  };
}

export const SCENE_THEMES: Record<SceneThemeId, SceneTheme> = {
  daylight: {
    id: "daylight",
    label: "Daylight",
    note: "travertine · plaster · late sun",
    colors: {
      background: "#c4b09a",
      fog: "#c7b29a",
      plaster: "#c9b198",
      plasterDark: "#a98f74",
      floor: "#8a735c",
      floorDark: "#6a5542",
      ceiling: "#a8957f",
      wood: "#463225",
      brass: "#a17f4c",
      mat: "#e8dcc7",
      runner: "#6b4632",
      ink: "#2f261e",
      accent: "#8f5636",
      sunlight: "#ffd7a1",
      fill: "#9fb8cc",
      practical: "#ffbf82",
      skyTop: "#7fa8c9",
      skyBottom: "#c7d9e6",
      horizon: "#d9c7a8",
      foliage: "#4c5a42",
      frameWood: "#3f2e21",
      frameBrass: "#9b7845",
      frameStone: "#bcae98",
      alcove: "#4a3c2e",
      alcoveLight: "#ffcb96",
      beam: "#98846d",
      plinth: "#ab9983",
      glass: "#dfe8e4",
      ambient: "#d9c6ae",
      hemisphereSky: "#b9cfe0",
      hemisphereGround: "#795c41",
    },
    lights: {
      ambient: 0.27,
      hemisphere: 0.46,
      sun: 3.4,
      fill: 0.3,
      alcove: 5.2,
      practical: 0.9,
      exposure: 0.8,
      fogNear: 13,
      fogFar: 60,
    },
  },
  nocturne: {
    id: "nocturne",
    label: "Nocturne",
    note: "slate · limewash · moonlight",
    colors: {
      background: "#0d1218",
      fog: "#101720",
      plaster: "#4f5552",
      plasterDark: "#333837",
      floor: "#2b302e",
      floorDark: "#1c201f",
      ceiling: "#3c403e",
      wood: "#241d19",
      brass: "#b18b5b",
      mat: "#d3cabb",
      runner: "#3b2e27",
      ink: "#e5ddce",
      accent: "#c09266",
      sunlight: "#c4d6eb",
      fill: "#4d6a84",
      practical: "#ffb46f",
      skyTop: "#102033",
      skyBottom: "#3c5364",
      horizon: "#243238",
      foliage: "#27352e",
      frameWood: "#17130f",
      frameBrass: "#a98555",
      frameStone: "#41433e",
      alcove: "#101619",
      alcoveLight: "#ffb878",
      beam: "#2a2e2c",
      plinth: "#40443f",
      glass: "#c9d6d8",
      ambient: "#36414e",
      hemisphereSky: "#395068",
      hemisphereGround: "#171b19",
    },
    lights: {
      ambient: 0.16,
      hemisphere: 0.26,
      sun: 0.85,
      fill: 0.22,
      alcove: 7.2,
      practical: 1.5,
      exposure: 0.9,
      fogNear: 10,
      fogFar: 46,
    },
  },
};
