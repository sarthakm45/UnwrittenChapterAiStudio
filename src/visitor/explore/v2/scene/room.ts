import * as THREE from "three";
import { EXPLORE_VIEW_V2, type ExploreViewV2, type MockPlateV2 } from "../mockContent";
import type { SceneTheme } from "./theme";
import {
  createPhotogramTexture,
  createPlaqueTexture,
  createPlasterTexture,
  createRunnerTexture,
  createTravertineTexture,
  createWindowTexture,
} from "./textures";

export const ROOM = {
  startZ: 2,
  endZ: -34,
  halfWidth: 3.5,
  height: 4.9,
  stationZStart: -1.5,
  stationZSpan: 27,
  nicheCenters: [-10.2, -13.3, -26.88],
  nicheHalfWidth: 0.92,
  nicheArchRadius: 0.92,
  nicheSpring: 1.85,
  nicheDepth: 1.15,
} as const;

export function stationZ(station: number): number {
  return ROOM.stationZStart - station * ROOM.stationZSpan;
}

export type PlatePresentation = "wood" | "brass" | "stone";
export type PlateAnchor =
  | "memory-wall-high"
  | "memory-wall-low"
  | "freestanding"
  | "left-wall"
  | "right-wall"
  | "suspended"
  | "alcove";

export interface PlateMount {
  id: string;
  numeral: string;
  station: number;
  group: THREE.Group;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  width: number;
  height: number;
  study: number;
  presentation: PlatePresentation;
  anchor: PlateAnchor;
  /** distance in front of the artwork where the camera settles */
  approach: number;
}

export interface RoomBuild {
  root: THREE.Group;
  shell: THREE.Group;
  plates: PlateMount[];
  floor: THREE.Mesh;
  sun: THREE.DirectionalLight;
  update(elapsed: number, delta: number): void;
  dispose(): void;
}

function disposeMaterial(material: THREE.Material | THREE.Material[]) {
  if (Array.isArray(material)) material.forEach(disposeMaterial);
  else {
    const map = (material as THREE.MeshStandardMaterial).map;
    if (map) map.dispose();
    material.dispose();
  }
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) disposeMaterial(mesh.material);
  });
}

function standard(color: THREE.ColorRepresentation, roughness = 0.8, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function archShape(width: number, spring: number): THREE.Shape {
  const half = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, 0);
  shape.lineTo(-half, spring);
  shape.absarc(0, spring, half, Math.PI, 0, true);
  shape.lineTo(half, 0);
  shape.lineTo(-half, 0);
  return shape;
}

function archLunetteGeometry(width: number, spring: number, top: number): THREE.ShapeGeometry {
  const half = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, top);
  shape.lineTo(half, top);
  shape.lineTo(half, spring);
  shape.absarc(0, spring, half, 0, Math.PI, false);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 32);
}

function addEdges(parent: THREE.Group, width: number, height: number, color: THREE.ColorRepresentation) {
  const geometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-width / 2, -height / 2, 0),
    new THREE.Vector3(width / 2, -height / 2, 0),
    new THREE.Vector3(width / 2, height / 2, 0),
    new THREE.Vector3(-width / 2, height / 2, 0),
    new THREE.Vector3(-width / 2, -height / 2, 0),
  ]);
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.42 }));
  line.position.z = 0.08;
  parent.add(line);
}

function contactShadowMaterial(): THREE.MeshBasicMaterial {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(128, 160, 30, 128, 160, 168);
    gradient.addColorStop(0, "rgba(0,0,0,0.34)");
    gradient.addColorStop(0.62, "rgba(0,0,0,0.17)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 320);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
}

function addWallShadow(group: THREE.Group, width: number, height: number, material: THREE.Material) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.5, height + 0.5), material);
  shadow.position.z = -0.058;
  group.add(shadow);
}

function plaqueTextureCache(numeral: string, cache: Map<string, THREE.Texture>) {
  const key = `plaque-${numeral}`;
  if (!cache.has(key)) cache.set(key, createPlaqueTexture(numeral));
  return cache.get(key) as THREE.Texture;
}

export function buildRoom(
  theme: SceneTheme,
  view: ExploreViewV2 = EXPLORE_VIEW_V2,
  options: { lite?: boolean } = {},
): RoomBuild {
  const lite = options.lite ?? false;
  const root = new THREE.Group();
  root.name = "explore-v2-room";
  const shell = new THREE.Group();
  root.add(shell);

  const resources: THREE.Texture[] = [];
  const plaques = new Map<string, THREE.Texture>();
  const disposables: Array<THREE.Material> = [];
  const track = <T extends THREE.Texture>(texture: T): T => {
    resources.push(texture);
    return texture;
  };

  const plaster = track(createPlasterTexture(theme.id === "nocturne" ? 9 : 4));
  const travertine = track(createTravertineTexture(theme.id === "nocturne" ? 13 : 11));
  const runner = track(createRunnerTexture(theme.id === "nocturne" ? 17 : 20));
  const windowTexture = track(createWindowTexture(theme));

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.plaster,
    map: plaster,
    roughness: 0.92,
    metalness: 0,
  });
  const floorMaterial = lite
    ? new THREE.MeshStandardMaterial({
        color: theme.colors.floor,
        map: travertine,
        roughness: 0.5,
        metalness: 0.04,
        envMapIntensity: theme.id === "nocturne" ? 0.9 : 0.6,
      })
    : new THREE.MeshPhysicalMaterial({
        color: theme.colors.floor,
        map: travertine,
        roughness: theme.id === "nocturne" ? 0.46 : 0.5,
        metalness: 0.04,
        clearcoat: 0.55,
        clearcoatRoughness: 0.32,
        envMapIntensity: theme.id === "nocturne" ? 0.9 : 0.6,
      });
  const ceilingMaterial = standard(theme.colors.ceiling, 0.95);
  const trimMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.frameBrass,
    roughness: 0.34,
    metalness: 0.92,
  });
  const darkMaterial = standard(theme.colors.alcove, 0.9);
  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.plinth,
    roughness: 0.86,
    metalness: 0,
  });
  [wallMaterial, floorMaterial, ceilingMaterial, trimMaterial, darkMaterial, stoneMaterial].forEach((m) => disposables.push(m));

  const corridorLength = ROOM.startZ - ROOM.endZ;
  const corridorCenterZ = (ROOM.startZ + ROOM.endZ) / 2;

  // Floor + carpet runner.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.halfWidth * 2, corridorLength), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, corridorCenterZ);
  floor.receiveShadow = true;
  shell.add(floor);

  const runnerMaterial = new THREE.MeshStandardMaterial({
    color: theme.id === "nocturne" ? "#3b2f29" : "#6b4b36",
    map: runner,
    roughness: 0.98,
    metalness: 0,
    transparent: true,
    opacity: theme.id === "nocturne" ? 0.72 : 0.8,
  });
  disposables.push(runnerMaterial);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.5, corridorLength - 3.4), runnerMaterial);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.006, corridorCenterZ - 0.6);
  rug.receiveShadow = true;
  shell.add(rug);

  // Left wall (memory wall) and right wall segments around the two alcoves.
  const wallPlane = (width: number, height: number) => new THREE.PlaneGeometry(width, height);

  const sideRoom = { centerZ: -11.9, width: 2.3, depth: 2.4, spring: 2.0, top: 3.32 };
  const sideNear = sideRoom.centerZ + sideRoom.width / 2;
  const sideFar = sideRoom.centerZ - sideRoom.width / 2;
  const leftSegments: Array<[number, number]> = [
    [ROOM.startZ, sideNear],
    [sideFar, ROOM.endZ],
  ];
  leftSegments.forEach(([fromZ, toZ]) => {
    const width = Math.abs(fromZ - toZ);
    if (width < 0.05) return;
    const panel = new THREE.Mesh(wallPlane(width, ROOM.height), wallMaterial);
    panel.rotation.y = Math.PI / 2;
    panel.position.set(-ROOM.halfWidth, ROOM.height / 2, (fromZ + toZ) / 2);
    panel.receiveShadow = true;
    shell.add(panel);
  });
  const sideLunette = new THREE.Mesh(
    archLunetteGeometry(sideRoom.width, sideRoom.spring, sideRoom.top),
    wallMaterial,
  );
  sideLunette.rotation.y = Math.PI / 2;
  sideLunette.position.set(-ROOM.halfWidth, 0, sideRoom.centerZ);
  sideLunette.receiveShadow = true;
  shell.add(sideLunette);
  const sideOver = new THREE.Mesh(
    new THREE.PlaneGeometry(sideRoom.width, ROOM.height - sideRoom.top),
    wallMaterial,
  );
  sideOver.rotation.y = Math.PI / 2;
  sideOver.position.set(-ROOM.halfWidth, (ROOM.height + sideRoom.top) / 2, sideRoom.centerZ);
  shell.add(sideOver);

  const wallGaps = [...ROOM.nicheCenters]
    .sort((a, b) => b - a)
    .map((center) => [center + ROOM.nicheHalfWidth, center - ROOM.nicheHalfWidth] as [number, number]);
  const segments: Array<[number, number]> = [];
  let cursor: number = ROOM.startZ;
  wallGaps.forEach(([gapStart, gapEnd]) => {
    segments.push([cursor, gapStart]);
    cursor = gapEnd;
  });
  segments.push([cursor, ROOM.endZ]);
  segments.forEach(([fromZ, toZ]) => {
    const width = Math.abs(fromZ - toZ);
    if (width < 0.05) return;
    const mesh = new THREE.Mesh(wallPlane(width, ROOM.height), wallMaterial);
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(ROOM.halfWidth, ROOM.height / 2, (fromZ + toZ) / 2);
    mesh.receiveShadow = true;
    shell.add(mesh);
  });

  // Each alcove is an arched opening built from a lunette + wall above it.
  // No CSG or shape holes: this triangulates predictably in every browser.
  const nicheTopHeight = ROOM.nicheSpring + ROOM.nicheArchRadius + 0.04;
  ROOM.nicheCenters.forEach((center) => {
    const lunette = new THREE.Mesh(
      archLunetteGeometry(ROOM.nicheHalfWidth * 2, ROOM.nicheSpring, nicheTopHeight),
      wallMaterial,
    );
    lunette.rotation.y = -Math.PI / 2;
    lunette.position.set(ROOM.halfWidth, 0, center);
    lunette.receiveShadow = true;
    shell.add(lunette);

    const overPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM.nicheHalfWidth * 2, ROOM.height - nicheTopHeight),
      wallMaterial,
    );
    overPanel.rotation.y = -Math.PI / 2;
    overPanel.position.set(ROOM.halfWidth, (ROOM.height + nicheTopHeight) / 2, center);
    overPanel.receiveShadow = true;
    shell.add(overPanel);
  });

  // Slab joints give the stone floor a real scale.
  const jointMaterial = new THREE.LineBasicMaterial({ color: theme.colors.floorDark, transparent: true, opacity: 0.28 });
  disposables.push(jointMaterial);
  const jointPoints: THREE.Vector3[] = [];
  for (let z = ROOM.startZ - 1.5; z > ROOM.endZ + 1; z -= 2.4) {
    jointPoints.push(new THREE.Vector3(-ROOM.halfWidth + 0.1, 0.008, z), new THREE.Vector3(ROOM.halfWidth - 0.1, 0.008, z));
  }
  [-1.2, 1.2].forEach((x) => {
    jointPoints.push(new THREE.Vector3(x, 0.008, ROOM.startZ - 0.6), new THREE.Vector3(x, 0.008, ROOM.endZ + 0.6));
  });
  const joints = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(jointPoints), jointMaterial);
  shell.add(joints);

  // Dark stone baseboard grounds the walls and catches a shadow line.
  const baseboardMaterial = standard(theme.colors.plinth, 0.72);
  disposables.push(baseboardMaterial);
  const baseboardGeometry = new THREE.BoxGeometry(0.07, 0.13, corridorLength);
  [-ROOM.halfWidth + 0.045, ROOM.halfWidth - 0.045].forEach((x) => {
    const baseboard = new THREE.Mesh(baseboardGeometry, baseboardMaterial);
    baseboard.position.set(x, 0.065, corridorCenterZ);
    baseboard.receiveShadow = true;
    shell.add(baseboard);
  });

  // Ceiling.
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.halfWidth * 2, corridorLength), ceilingMaterial);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ROOM.height, corridorCenterZ);
  shell.add(ceiling);

  // Ceiling beams + track lights.
  const beamGeometry = new THREE.BoxGeometry(ROOM.halfWidth * 2, 0.2, 0.26);
  const beamMaterial = standard(theme.colors.beam, 0.9);
  disposables.push(beamMaterial);
  const bulbGeometry = new THREE.SphereGeometry(0.055, 10, 8);
  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: new THREE.Color(theme.colors.practical),
    emissiveIntensity: theme.id === "nocturne" ? 3.2 : 1.4,
    roughness: 0.4,
  });
  disposables.push(bulbMaterial);
  const stemGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6);

  for (let z = -5; z >= ROOM.endZ + 3; z -= 4.2) {
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.set(0, ROOM.height - 0.12, z);
    beam.castShadow = false;
    shell.add(beam);
    [-2.1, 0, 2.1].forEach((x, index) => {
      const stem = new THREE.Mesh(stemGeometry, trimMaterial);
      stem.position.set(x, ROOM.height - 0.38, z + (index === 1 ? 0 : 0.6));
      shell.add(stem);
      const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
      bulb.position.set(x, ROOM.height - 0.57, z + (index === 1 ? 0 : 0.6));
      shell.add(bulb);
    });
  }

  // Warm ceiling practicals give the room a human scale after dark. They are
  // the only point lights in the corridor itself; the rest of the light is
  // architectural sun/moon plus the alcove pendants.
  if (!lite) {
    [-8, -18, -28].forEach((z) => {
      const practical = new THREE.PointLight(
        new THREE.Color(theme.colors.practical),
        theme.id === "nocturne" ? 16 : 3.5,
        10,
        2,
      );
      practical.position.set(0, ROOM.height - 0.85, z);
      root.add(practical);
    });
  }

  // Pilasters and sconces on the memory wall.
  const pilasterGeometry = new THREE.BoxGeometry(0.5, ROOM.height, 0.2);
  [-2.2, -9.8, -19.2, -23.8, -30.6].forEach((z) => {
    const pilaster = new THREE.Mesh(pilasterGeometry, wallMaterial);
    pilaster.position.set(-ROOM.halfWidth + 0.09, ROOM.height / 2, z);
    pilaster.castShadow = true;
    pilaster.receiveShadow = true;
    shell.add(pilaster);
  });

  const sconceMaterial = new THREE.MeshStandardMaterial({
    color: 0xffefcf,
    emissive: new THREE.Color(theme.colors.practical),
    emissiveIntensity: theme.id === "nocturne" ? 2.4 : 1.1,
    roughness: 0.5,
  });
  disposables.push(sconceMaterial);
  const sconceArmGeometry = new THREE.BoxGeometry(0.26, 0.06, 0.06);
  const sconceDiscGeometry = new THREE.CylinderGeometry(0.11, 0.14, 0.08, 18);
  [-6.4, -14.8, -21.8, -31.4].forEach((z) => {
    const arm = new THREE.Mesh(sconceArmGeometry, trimMaterial);
    arm.position.set(-ROOM.halfWidth + 0.13, 2.86, z);
    shell.add(arm);
    const disc = new THREE.Mesh(sconceDiscGeometry, sconceMaterial);
    disc.position.set(-ROOM.halfWidth + 0.28, 2.89, z);
    shell.add(disc);
  });

  // A brass picture rail and visible hang wires make the wall photographs
  // read as installed objects rather than floating images.
  const railFrontLength = Math.abs(ROOM.startZ - 1.4 - sideNear);
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, railFrontLength), trimMaterial);
  railFront.position.set(-ROOM.halfWidth + 0.06, 2.82, (ROOM.startZ - 0.7 + sideNear) / 2);
  shell.add(railFront);
  const railBack = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, Math.abs(sideFar - (ROOM.endZ + 0.7))), trimMaterial);
  railBack.position.set(-ROOM.halfWidth + 0.06, 2.82, (sideFar + ROOM.endZ + 0.7) / 2);
  shell.add(railBack);
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, corridorLength - 1.4), trimMaterial);
  railRight.position.set(ROOM.halfWidth - 0.06, 2.82, corridorCenterZ - 0.2);
  shell.add(railRight);

  // Alcoves: real recesses with back panel, reveals, pendant and a pedestal.
  const nicheBackMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.alcove,
    roughness: 0.94,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  disposables.push(nicheBackMaterial);
  const nicheFloorMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.floor,
    roughness: 0.5,
    metalness: 0.03,
  });
  disposables.push(nicheFloorMaterial);

  ROOM.nicheCenters.forEach((centerZ, index) => {
    const nicheTop = ROOM.nicheSpring + ROOM.nicheArchRadius + 0.04;
    const backX = ROOM.halfWidth + ROOM.nicheDepth;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.nicheHalfWidth * 2, nicheTop), nicheBackMaterial);
    back.rotation.y = -Math.PI / 2;
    back.position.set(backX, nicheTop / 2, centerZ);
    back.receiveShadow = true;
    shell.add(back);

    const alcoveFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM.nicheDepth, ROOM.nicheHalfWidth * 2),
      nicheFloorMaterial,
    );
    alcoveFloor.rotation.x = -Math.PI / 2;
    alcoveFloor.position.set(ROOM.halfWidth + ROOM.nicheDepth / 2, 0.01, centerZ);
    alcoveFloor.receiveShadow = true;
    shell.add(alcoveFloor);

    const ceilingPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM.nicheDepth, ROOM.nicheHalfWidth * 2),
      nicheBackMaterial,
    );
    ceilingPanel.rotation.x = Math.PI / 2;
    ceilingPanel.position.set(ROOM.halfWidth + ROOM.nicheDepth / 2, nicheTop, centerZ);
    shell.add(ceilingPanel);

    [-ROOM.nicheHalfWidth, ROOM.nicheHalfWidth].forEach((offset) => {
      const reveal = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.nicheDepth, nicheTop), nicheBackMaterial);
      reveal.position.set(ROOM.halfWidth + ROOM.nicheDepth / 2, nicheTop / 2, centerZ + offset);
      reveal.rotation.y = offset > 0 ? Math.PI : 0;
      shell.add(reveal);
    });

    // Brass threshold and arch trim.
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(ROOM.nicheDepth, 0.035, 0.06), trimMaterial);
    threshold.position.set(ROOM.halfWidth + ROOM.nicheDepth / 2, 0.018, centerZ - ROOM.nicheHalfWidth + 0.03);
    shell.add(threshold);

    // Pendant: cord, brass shade, warm bulb.
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), trimMaterial);
    cord.position.set(ROOM.halfWidth + 0.42, nicheTop - 0.31, centerZ);
    shell.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.16, 18, 1, true), trimMaterial);
    shade.position.set(ROOM.halfWidth + 0.42, nicheTop - 0.66, centerZ);
    shade.rotation.x = Math.PI;
    shell.add(shade);
    const pendantBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfff4dd,
        emissive: new THREE.Color(theme.colors.practical),
        emissiveIntensity: 5,
      }),
    );
    disposables.push(pendantBulb.material as THREE.Material);
    pendantBulb.position.set(ROOM.halfWidth + 0.42, nicheTop - 0.76, centerZ);
    shell.add(pendantBulb);

    if (index === 2) {
      const console = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 1.65), stoneMaterial);
      console.position.set(ROOM.halfWidth + 0.4, 0.78, centerZ);
      console.castShadow = true;
      console.receiveShadow = true;
      shell.add(console);
      const consoleLegs = new THREE.BoxGeometry(0.08, 0.78, 0.12);
      [-0.55, 0.55].forEach((offset) => {
        const leg = new THREE.Mesh(consoleLegs, trimMaterial);
        leg.position.set(ROOM.halfWidth + 0.6, 0.39, centerZ + offset);
        shell.add(leg);
      });
      const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.26, 22), stoneMaterial);
      vessel.position.set(ROOM.halfWidth + 0.36, 0.96, centerZ + 0.55);
      vessel.castShadow = true;
      shell.add(vessel);
    } else if (index === 0) {
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.02, 0.62), stoneMaterial);
      pedestal.position.set(ROOM.halfWidth + 0.32, 0.51, centerZ + 0.12);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      shell.add(pedestal);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.7), trimMaterial);
      cap.position.set(ROOM.halfWidth + 0.32, 1.04, centerZ + 0.12);
      shell.add(cap);
      const bust = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), stoneMaterial);
      bust.scale.set(0.82, 1.15, 0.72);
      bust.position.set(ROOM.halfWidth + 0.32, 1.28, centerZ + 0.12);
      bust.castShadow = true;
      shell.add(bust);
    } else {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 1.5), stoneMaterial);
      shelf.position.set(ROOM.halfWidth + 0.35, 1.02, centerZ);
      shelf.castShadow = true;
      shell.add(shelf);
      const bracketGeometry = new THREE.BoxGeometry(0.3, 0.04, 0.04);
      [-0.5, 0.5].forEach((offset) => {
        const bracket = new THREE.Mesh(bracketGeometry, trimMaterial);
        bracket.position.set(ROOM.halfWidth + 0.3, 0.96, centerZ + offset);
        shell.add(bracket);
      });
      [-0.48, 0.05, 0.5].forEach((offset, item) => {
        const object = new THREE.Mesh(
          item === 1
            ? new THREE.CylinderGeometry(0.055, 0.085, 0.24, 18)
            : new THREE.SphereGeometry(0.085 - item * 0.012, 18, 14),
          item === 2 ? trimMaterial : stoneMaterial,
        );
        object.position.set(ROOM.halfWidth + 0.32, 1.15, centerZ + offset);
        object.castShadow = true;
        shell.add(object);
      });
    }

    const nicheLight = new THREE.PointLight(new THREE.Color(theme.colors.alcoveLight), theme.lights.alcove * (theme.id === "nocturne" ? 2.1 : 1.55), 5.2, 2);
    nicheLight.position.set(ROOM.halfWidth + 0.42, nicheTop - 0.8, centerZ);
    root.add(nicheLight);
  });

  // A side room opens off the memory wall: a quiet, warm chamber with a
  // stone bench and a skylight, so the plan reads as rooms rather than a
  // single gallery corridor.
  const sideGroup = new THREE.Group();
  const sideFloor = new THREE.Mesh(new THREE.PlaneGeometry(sideRoom.depth, sideRoom.width), floorMaterial);
  sideFloor.rotation.x = -Math.PI / 2;
  sideFloor.position.set(-ROOM.halfWidth - sideRoom.depth / 2, 0.004, sideRoom.centerZ);
  sideFloor.receiveShadow = true;
  sideGroup.add(sideFloor);

  const sideBack = new THREE.Mesh(new THREE.PlaneGeometry(sideRoom.width, sideRoom.top), wallMaterial);
  sideBack.rotation.y = Math.PI / 2;
  sideBack.position.set(-ROOM.halfWidth - sideRoom.depth, sideRoom.top / 2, sideRoom.centerZ);
  sideBack.receiveShadow = true;
  sideGroup.add(sideBack);

  [-1, 1].forEach((side) => {
    const wallZ = sideRoom.centerZ + (side * sideRoom.width) / 2;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(sideRoom.depth, sideRoom.top), wallMaterial);
    panel.rotation.y = side > 0 ? Math.PI : 0;
    panel.position.set(-ROOM.halfWidth - sideRoom.depth / 2, sideRoom.top / 2, wallZ);
    panel.receiveShadow = true;
    sideGroup.add(panel);
  });

  const sideCeiling = new THREE.Mesh(new THREE.PlaneGeometry(sideRoom.depth, sideRoom.width), ceilingMaterial);
  sideCeiling.rotation.x = Math.PI / 2;
  sideCeiling.position.set(-ROOM.halfWidth - sideRoom.depth / 2, sideRoom.top, sideRoom.centerZ);
  sideGroup.add(sideCeiling);

  const skylight = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 32),
    new THREE.MeshBasicMaterial({ map: windowTexture, toneMapped: false }),
  );
  skylight.rotation.x = Math.PI / 2;
  skylight.position.set(-ROOM.halfWidth - sideRoom.depth / 2, sideRoom.top - 0.012, sideRoom.centerZ);
  sideGroup.add(skylight);

  const sideRugMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.runner,
    roughness: 0.96,
    metalness: 0,
  });
  disposables.push(sideRugMaterial);
  const sideRug = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.95), sideRugMaterial);
  sideRug.rotation.x = -Math.PI / 2;
  sideRug.position.set(-ROOM.halfWidth - sideRoom.depth * 0.52, 0.007, sideRoom.centerZ);
  sideRug.receiveShadow = true;
  sideGroup.add(sideRug);

  const baseboardHeight = 0.13;
  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(0.035, baseboardHeight, sideRoom.width), trimMaterial);
  backBoard.position.set(-ROOM.halfWidth - sideRoom.depth + 0.017, baseboardHeight / 2, sideRoom.centerZ);
  sideGroup.add(backBoard);
  [-1, 1].forEach((side) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(sideRoom.depth, baseboardHeight, 0.035), trimMaterial);
    board.position.set(
      -ROOM.halfWidth - sideRoom.depth / 2,
      baseboardHeight / 2,
      sideRoom.centerZ + (side * sideRoom.width) / 2,
    );
    sideGroup.add(board);
  });

  const sideBench = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.4, 1.65), stoneMaterial);
  sideBench.position.set(-ROOM.halfWidth - sideRoom.depth + 0.32, 0.2, sideRoom.centerZ);
  sideBench.castShadow = true;
  sideBench.receiveShadow = true;
  sideGroup.add(sideBench);
  const sideVessel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.34, 22), stoneMaterial);
  sideVessel.position.set(-ROOM.halfWidth - sideRoom.depth + 0.32, 0.57, sideRoom.centerZ - 0.4);
  sideVessel.castShadow = true;
  sideGroup.add(sideVessel);

  const cushionMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.runner,
    roughness: 0.86,
    metalness: 0,
  });
  disposables.push(cushionMaterial);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 1.55), cushionMaterial);
  cushion.position.set(-ROOM.halfWidth - sideRoom.depth + 0.32, 0.43, sideRoom.centerZ);
  cushion.castShadow = true;
  sideGroup.add(cushion);

  const mirrorMaterial = new THREE.MeshStandardMaterial({
    color: "#8f9794",
    roughness: 0.16,
    metalness: 0.95,
    envMapIntensity: 1.4,
  });
  disposables.push(mirrorMaterial);
  const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.025, 32), mirrorMaterial);
  mirror.rotation.z = Math.PI / 2;
  mirror.position.set(-ROOM.halfWidth - sideRoom.depth + 0.03, 1.58, sideRoom.centerZ + 0.35);
  sideGroup.add(mirror);
  const mirrorRim = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.018, 8, 36), trimMaterial);
  mirrorRim.rotation.y = Math.PI / 2;
  mirrorRim.position.set(-ROOM.halfWidth - sideRoom.depth + 0.035, 1.58, sideRoom.centerZ + 0.35);
  sideGroup.add(mirrorRim);

  const sideLight = new THREE.PointLight(new THREE.Color(theme.colors.practical), theme.id === "nocturne" ? 11 : 3.2, 5.8, 2);
  sideLight.position.set(-ROOM.halfWidth - sideRoom.depth / 2, sideRoom.top - 0.35, sideRoom.centerZ);
  sideGroup.add(sideLight);
  const sideThreshold = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, sideRoom.width - 0.1), trimMaterial);
  sideThreshold.position.set(-ROOM.halfWidth, 0.013, sideRoom.centerZ);
  sideGroup.add(sideThreshold);

  const sideCord = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.7, 6), trimMaterial);
  sideCord.position.set(-ROOM.halfWidth - sideRoom.depth * 0.55, sideRoom.top - 0.35, sideRoom.centerZ + 0.35);
  sideGroup.add(sideCord);
  const sideShade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.19, 18, 1, true), trimMaterial);
  sideShade.position.set(-ROOM.halfWidth - sideRoom.depth * 0.55, sideRoom.top - 0.75, sideRoom.centerZ + 0.35);
  sideShade.rotation.x = Math.PI;
  sideGroup.add(sideShade);
  const sideBulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), sconceMaterial);
  sideBulb.position.set(-ROOM.halfWidth - sideRoom.depth * 0.55, sideRoom.top - 0.86, sideRoom.centerZ + 0.35);
  sideGroup.add(sideBulb);
  shell.add(sideGroup);

  // End wall with a tall arched window and bench.
  const endWallMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.plasterDark,
    map: plaster,
    roughness: 0.94,
  });
  disposables.push(endWallMaterial);
  const endWall = new THREE.Mesh(wallPlane(ROOM.halfWidth * 2, ROOM.height), endWallMaterial);
  endWall.position.set(0, ROOM.height / 2, ROOM.endZ);
  endWall.receiveShadow = true;
  shell.add(endWall);

  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, 0, ROOM.endZ + 0.04);
  const windowShape = archShape(3.0, 2.3);
  const windowPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(windowShape, 32),
    new THREE.MeshBasicMaterial({ map: windowTexture, toneMapped: false }),
  );
  windowPlane.position.y = 0.35;
  windowGroup.add(windowPlane);

  const archProfile = new THREE.CurvePath<THREE.Vector3>();
  archProfile.add(new THREE.LineCurve3(new THREE.Vector3(-1.5, 0.35, 0), new THREE.Vector3(-1.5, 2.65, 0)));
  archProfile.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.5, 2.65, 0), new THREE.Vector3(0, 3.95, 0), new THREE.Vector3(1.5, 2.65, 0)));
  archProfile.add(new THREE.LineCurve3(new THREE.Vector3(1.5, 2.65, 0), new THREE.Vector3(1.5, 0.35, 0)));
  const archTrim = new THREE.Mesh(new THREE.TubeGeometry(archProfile, 48, 0.055, 8, false), trimMaterial);
  windowGroup.add(archTrim);

  const mullionMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.frameBrass,
    roughness: 0.4,
    metalness: 0.85,
  });
  disposables.push(mullionMaterial);
  const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.05, 0.045), mullionMaterial);
  vertical.position.set(0, 2.0, 0.02);
  windowGroup.add(vertical);
  [1.25, 2.05, 2.75].forEach((y) => {
    const horizontal = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.035, 0.04), mullionMaterial);
    horizontal.position.set(0, y, 0.02);
    windowGroup.add(horizontal);
  });
  shell.add(windowGroup);

  // Window reflection smeared across the polished floor.
  const reflection = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 5.6),
    new THREE.MeshBasicMaterial({
      map: windowTexture,
      transparent: true,
      opacity: theme.id === "nocturne" ? 0.16 : 0.09,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  reflection.rotation.x = -Math.PI / 2;
  reflection.rotation.z = Math.PI;
  reflection.position.set(0, 0.014, ROOM.endZ + 2.8);
  shell.add(reflection);
  disposables.push(reflection.material as THREE.Material);

  const benchMaterial = standard(theme.colors.wood, 0.68);
  disposables.push(benchMaterial);
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.09, 0.46), benchMaterial);
  seat.position.y = 0.46;
  seat.castShadow = true;
  seat.receiveShadow = true;
  bench.add(seat);
  [-0.92, 0.92].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.4), benchMaterial);
    leg.position.set(x, 0.23, 0);
    leg.castShadow = true;
    bench.add(leg);
  });
  bench.position.set(1.2, 0, ROOM.endZ + 3.4);
  shell.add(bench);

  const midBench = new THREE.Group();
  const midSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.9), stoneMaterial);
  midSeat.position.y = 0.43;
  midSeat.castShadow = true;
  midSeat.receiveShadow = true;
  midBench.add(midSeat);
  [-0.72, 0.72].forEach((zOffset) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.43, 0.12), stoneMaterial);
    leg.position.set(0, 0.215, zOffset);
    leg.castShadow = true;
    midBench.add(leg);
  });
  midBench.position.set(2.62, 0, -16.1);
  shell.add(midBench);

  // Lights.
  const ambient = new THREE.AmbientLight(new THREE.Color(theme.colors.ambient), theme.lights.ambient);
  root.add(ambient);
  const hemisphere = new THREE.HemisphereLight(
    new THREE.Color(theme.colors.hemisphereSky),
    new THREE.Color(theme.colors.hemisphereGround),
    theme.lights.hemisphere,
  );
  hemisphere.position.set(0, ROOM.height, -8);
  root.add(hemisphere);

  const sun = new THREE.DirectionalLight(new THREE.Color(theme.colors.sunlight), theme.lights.sun);
  sun.position.set(-9, 11, ROOM.endZ + 2.5);
  sun.target.position.set(-1, 1.4, -13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 70;
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -8;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 2.5;
  root.add(sun);
  root.add(sun.target);

  const fill = new THREE.DirectionalLight(new THREE.Color(theme.colors.fill), theme.lights.fill);
  fill.position.set(5.5, 4.2, 6);
  root.add(fill);

  // Plate placements are art-directed per anchor but every identity, size,
  // presentation and station comes from the data provider.
  const layout: Record<PlateAnchor, { x?: number; y?: number; rotationY?: number }> = {
    "memory-wall-high": { y: 1.98 },
    "memory-wall-low": { y: 1.25 },
    "left-wall": { y: 1.82 },
    "right-wall": { y: 1.82 },
    freestanding: { x: -1.5, rotationY: 0.32 },
    suspended: { x: -2.0, y: 2.78, rotationY: 0.1 },
    alcove: { x: ROOM.halfWidth + 0.7, y: 1.57 },
  };

  const plateMeshes: PlateMount[] = [];
  const frameMaterials = {
    wood: new THREE.MeshStandardMaterial({ color: theme.colors.frameWood, roughness: 0.58, metalness: 0.06 }),
    brass: new THREE.MeshStandardMaterial({ color: theme.colors.frameBrass, roughness: 0.28, metalness: 0.94 }),
    stone: new THREE.MeshStandardMaterial({ color: theme.colors.frameStone, roughness: 0.78, metalness: 0.02 }),
  };
  disposables.push(frameMaterials.wood, frameMaterials.brass, frameMaterials.stone);
  const wallShadowMaterial = contactShadowMaterial();
  disposables.push(wallShadowMaterial);

  const buildFrame = (spec: PlateSpec, mountGroup: THREE.Group) => {
    const { width, height } = spec;
    const frameWidth = 0.055 + Math.min(width, height) * 0.02;
    const depth = 0.075;
    const material = frameMaterials[spec.presentation];
    const photoTexture = track(createPhotogramTexture(spec.study, width, height));

    const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, height + 0.12, 0.055), standard(theme.colors.mat, 0.9));
    backing.position.z = -0.02;
    backing.castShadow = true;
    backing.receiveShadow = true;
    disposables.push(backing.material as THREE.Material);
    mountGroup.add(backing);

    const artwork = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshStandardMaterial({
        map: photoTexture,
        roughness: 0.5,
        metalness: 0.02,
        emissive: 0xffffff,
        emissiveMap: photoTexture,
        emissiveIntensity: theme.id === "nocturne" ? 0.5 : 0.24,
      }),
    );
    artwork.position.z = 0.018;
    artwork.receiveShadow = true;
    disposables.push(artwork.material as THREE.Material);
    mountGroup.add(artwork);

    const barGeometryHorizontal = new THREE.BoxGeometry(width + 0.16, frameWidth, depth);
    const barGeometryVertical = new THREE.BoxGeometry(frameWidth, height + 0.16, depth);
    [
      { geometry: barGeometryHorizontal, position: [0, (height + 0.12) / 2, 0.02] },
      { geometry: barGeometryHorizontal, position: [0, -(height + 0.12) / 2, 0.02] },
      { geometry: barGeometryVertical, position: [-(width + 0.12) / 2, 0, 0.02] },
      { geometry: barGeometryVertical, position: [(width + 0.12) / 2, 0, 0.02] },
    ].forEach(({ geometry, position }) => {
      const bar = new THREE.Mesh(geometry, material);
      bar.position.set(position[0], position[1], position[2]);
      bar.castShadow = true;
      mountGroup.add(bar);
    });

    addEdges(mountGroup, width, height, theme.colors.frameBrass);

    if (!lite) {
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(width + 0.02, height + 0.02),
        new THREE.MeshStandardMaterial({
          color: theme.colors.glass,
          roughness: 0.06,
          metalness: 0.1,
          transparent: true,
          opacity: 0.045,
          depthWrite: false,
        }),
      );
      glass.position.z = 0.062;
      mountGroup.add(glass);
      disposables.push(glass.material as THREE.Material);
    }

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.069),
      new THREE.MeshStandardMaterial({ map: plaqueTextureCache(spec.numeral, plaques), roughness: 0.5, metalness: 0.2 }),
    );
    plaque.position.set(width / 2 - 0.11, -height / 2 - 0.11, 0.06);
    mountGroup.add(plaque);
    return { artwork, material };
  };

  interface PlateSpec {
    id: string;
    numeral: string;
    study: number;
    station: number;
    anchor: PlateAnchor;
    presentation: PlatePresentation;
    width: number;
    height: number;
    x?: number;
    y?: number;
    rotationY?: number;
  }

  const specs: PlateSpec[] = view.plates.map((plate: MockPlateV2) => ({
      id: plate.id,
      numeral: plate.numeral,
      study: plate.study,
      station: plate.station,
      anchor: plate.anchor,
      presentation: plate.presentation,
      width: plate.width,
      height: plate.height,
      x: layout[plate.anchor].x,
      y: layout[plate.anchor].y,
      rotationY: layout[plate.anchor].rotationY,
    }));

  specs.forEach((spec: PlateSpec) => {
    const group = new THREE.Group();
    const z = stationZ(spec.station);
    let position: THREE.Vector3;
    let normal: THREE.Vector3;

    if (spec.anchor === "alcove") {
      const nicheZ = ROOM.nicheCenters[2] ?? z;
      group.position.set(spec.x ?? ROOM.halfWidth + 0.7, spec.y ?? 1.57, nicheZ);
      group.rotation.y = -Math.PI / 2;
      position = new THREE.Vector3((spec.x ?? ROOM.halfWidth + 0.7) - 0.01, spec.y ?? 1.57, nicheZ);
      normal = new THREE.Vector3(-1, 0, 0);
      buildFrame(spec, group);
      group.position.z = nicheZ;
      group.name = spec.id;
      root.add(group);
      plateMeshes.push({
        id: spec.id,
        numeral: spec.numeral,
        station: spec.station,
        group,
        position,
        normal,
        width: spec.width,
        height: spec.height,
        study: spec.study,
        presentation: spec.presentation,
        anchor: spec.anchor,
        approach: Math.max(1.35, spec.width * 1.5),
      });
      return;
    }

    if (
      spec.anchor === "memory-wall-high" ||
      spec.anchor === "memory-wall-low" ||
      spec.anchor === "left-wall" ||
      spec.anchor === "right-wall"
    ) {
      const y = spec.y ?? 1.9;
      const onRight = spec.anchor === "right-wall";
      const wallX = onRight ? ROOM.halfWidth - 0.075 : -ROOM.halfWidth + 0.075;
      group.position.set(wallX, y, z);
      group.rotation.y = onRight ? -Math.PI / 2 : Math.PI / 2;
      position = new THREE.Vector3(onRight ? ROOM.halfWidth - 0.11 : -ROOM.halfWidth + 0.11, y, z);
      normal = new THREE.Vector3(onRight ? -1 : 1, 0, 0);
      buildFrame(spec, group);
      addWallShadow(group, spec.width, spec.height, wallShadowMaterial);
      const railY = 2.82;
      const frameTop = y + spec.height / 2 + 0.12;
      if (!onRight && railY > frameTop) {
        const wireGeometry = new THREE.CylinderGeometry(0.0035, 0.0035, railY - frameTop, 4);
        [-1, 1].forEach((side) => {
          const wire = new THREE.Mesh(wireGeometry, trimMaterial);
          wire.position.set(side * (spec.width / 2 - 0.1), (railY + frameTop) / 2, 0.02);
          group.add(wire);
        });
      }
      const pictureLight = new THREE.Group();
      const lightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.022), trimMaterial);
      lightArm.position.set(0.1, 0, 0);
      pictureLight.add(lightArm);
      const lightHood = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 0.07, 12, 1, true), trimMaterial);
      lightHood.rotation.z = Math.PI / 2;
      lightHood.position.set(0.23, 0.008, 0);
      pictureLight.add(lightHood);
      const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), sconceMaterial);
      lampGlow.position.set(0.25, 0, 0);
      pictureLight.add(lampGlow);
      pictureLight.position.set(0, spec.height / 2 + 0.36, 0.02);
      group.add(pictureLight);
    } else if (spec.anchor === "freestanding") {
      const x = spec.x ?? -1.6;
      const y = spec.height / 2 + 0.62;
      group.position.set(x, y, z);
      group.rotation.y = spec.rotationY ?? 0.3;
      position = new THREE.Vector3(x, y, z);
      normal = new THREE.Vector3(Math.sin(spec.rotationY ?? 0.3), 0, Math.cos(spec.rotationY ?? 0.3));
      buildFrame(spec, group);
      // Weighted brass stand: two legs and a crossbar.
      const legGeometry = new THREE.BoxGeometry(0.035, spec.height + 0.5, 0.035);
      [-1, 1].forEach((side) => {
        const leg = new THREE.Mesh(legGeometry, frameMaterials.brass);
        leg.position.set(side * (spec.width / 2 + 0.02), -0.26, -0.08);
        leg.rotation.x = 0.075;
        leg.castShadow = true;
        group.add(leg);
      });
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.2, 0.035, 0.05), frameMaterials.brass);
      crossbar.position.set(0, -spec.height / 2 - 0.5, -0.045);
      crossbar.castShadow = true;
      group.add(crossbar);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(spec.width + 0.75, 0.8),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.24, depthWrite: false }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(x, 0.016, z + 0.16);
      root.add(shadow);
      disposables.push(shadow.material as THREE.Material);
    } else {
      const x = spec.x ?? -2.05;
      const y = spec.y ?? 3.05;
      group.position.set(x, y, z);
      group.rotation.y = spec.rotationY ?? 0.1;
      position = new THREE.Vector3(x, y, z);
      normal = new THREE.Vector3(Math.sin(spec.rotationY ?? 0.1), 0, Math.cos(spec.rotationY ?? 0.1));
      buildFrame(spec, group);
      const cableGeometry = new THREE.CylinderGeometry(0.006, 0.006, ROOM.height - (y + spec.height / 2), 5);
      [-1, 1].forEach((side) => {
        const cable = new THREE.Mesh(cableGeometry, trimMaterial);
        cable.position.set(side * (spec.width / 2 - 0.06), (ROOM.height - y - spec.height / 2) / 2 + spec.height / 2 + 0.02, 0);
        group.add(cable);
      });
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18), trimMaterial);
      rose.position.set(0, ROOM.height - y - 0.01, 0);
      group.add(rose);
    }

    group.name = spec.id;
    root.add(group);
    plateMeshes.push({
      id: spec.id,
      numeral: spec.numeral,
      station: spec.station,
      group,
      position,
      normal,
      width: spec.width,
      height: spec.height,
      study: spec.study,
      presentation: spec.presentation,
      anchor: spec.anchor,
      approach: Math.max(1.15, spec.width * 1.75),
    });
  });

  // Warm picture lights lift the prints off the wall. They are skipped in lite
  // mode; the prints keep a low emissive floor so they never go black.
  if (!lite) {
    ["dev-plate-i", "dev-plate-ii", "dev-plate-iii", "dev-plate-iv", "dev-plate-v", "dev-plate-vi"].forEach((id) => {
      const plate = plateMeshes.find((candidate) => candidate.id === id);
      if (!plate) return;
      const spot = new THREE.SpotLight(new THREE.Color(theme.colors.practical), theme.id === "nocturne" ? 34 : 7, 7.5, 0.52, 0.8, 2);
      const offset = 1.25;
      spot.position.set(
        plate.position.x + plate.normal.x * offset + (plate.anchor === "alcove" ? 0 : 0),
        plate.position.y + 1.5,
        plate.position.z + plate.normal.z * offset,
      );
      spot.target.position.copy(plate.position);
      root.add(spot);
      root.add(spot.target);
    });
  }

  const lightMaterials: THREE.Material[] = [];
  const update = (elapsed: number, delta: number) => {
    void delta;
    const flicker = Math.sin(elapsed * 0.7) * 0.02 + Math.sin(elapsed * 1.9) * 0.008;
    bulbMaterial.emissiveIntensity = (theme.id === "nocturne" ? 3.2 : 1.4) + flicker;
    sconceMaterial.emissiveIntensity = (theme.id === "nocturne" ? 2.4 : 1.1) + flicker * 0.5;
    void lightMaterials;
  };

  const dispose = () => {
    disposeTree(root);
    resources.forEach((texture) => texture.dispose());
    plaques.forEach((texture) => texture.dispose());
    disposables.forEach((material) => material.dispose());
  };

  void darkMaterial;
  return { root, shell, plates: plateMeshes, floor, sun, update, dispose };
}
