import * as THREE from "three";
import { ROOM, stationZ } from "./room";

/*
  A ginger cat built from simple sculptural forms — deliberately not a cartoon
  sticker. It wanders, rests near frames, follows the visitor occasionally and
  never says anything. Behaviour carries no invented story: it is ambient
  presence the way a real room has one.
*/

type CatState = "rest" | "walk" | "sit" | "sleep" | "play" | "follow";

interface CatContext {
  cameraZ: number;
  focused: string | null;
  travelDelta: number;
}

const FUR_BASE = "#b06a3a";
const FUR_DARK = "#7c4524";
const FUR_LIGHT = "#e3c8a6";

function furTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.fillStyle = FUR_BASE;
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i += 1) {
    const x = (i / 26) * 512 + (i % 2) * 8;
    ctx.strokeStyle = `rgba(94,52,27,${0.32 + (i % 3) * 0.09})`;
    ctx.lineWidth = 5 + (i % 4) * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 22, 70, x - 18, 170, x + 8, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = `rgba(255,235,210,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 1, 3 + Math.random() * 6);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function capsule(radius: number, length: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 10), material);
  mesh.castShadow = true;
  return mesh;
}

function lerpAngle(from: number, to: number, t: number) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * t;
}

export class RoomCat {
  readonly group = new THREE.Group();
  readonly props = new THREE.Group();
  private textures: THREE.Texture[] = [];
  private body = new THREE.Group();
  private bodyCore: THREE.Mesh;
  private head = new THREE.Group();
  private legs: THREE.Mesh[] = [];
  private tail = new THREE.Group();
  private tailJoints: THREE.Group[] = [];
  private toy: THREE.Mesh;
  private toyStart = new THREE.Vector3(2.35, 0.06, -16.4);
  private state: CatState = "rest";
  private timer = 3.2;
  private walkFrom = new THREE.Vector3();
  private walkTo = new THREE.Vector3();
  private walkTime = 1;
  private walkDuration = 1;
  private facing = Math.PI * 0.85;
  private targetFacing = Math.PI * 0.85;
  private lookWeight = 0;
  private followCooldown = 14;
  private focusCooldown = 0;
  private materials: THREE.Material[] = [];
  private restingSpots = [
    new THREE.Vector3(0.9, 0, -3.4),
    new THREE.Vector3(-1.35, 0, stationZ(0.185)),
    new THREE.Vector3(2.3, 0, stationZ(0.33)),
    new THREE.Vector3(-0.6, 0, stationZ(0.56)),
    new THREE.Vector3(2.1, 0, stationZ(0.74)),
    new THREE.Vector3(1.25, 0, ROOM.endZ + 3.9),
  ];
  private walkTargets = [
    new THREE.Vector3(0.2, 0, stationZ(0.24)),
    new THREE.Vector3(-1.1, 0, stationZ(0.35)),
    new THREE.Vector3(1.7, 0, stationZ(0.45)),
    new THREE.Vector3(0.5, 0, stationZ(0.6)),
    new THREE.Vector3(-1.4, 0, stationZ(0.78)),
    new THREE.Vector3(1.2, 0, stationZ(0.9)),
  ];

  constructor() {
    const fur = furTexture();
    this.textures.push(fur);
    const bodyMaterial = new THREE.MeshStandardMaterial({ map: fur, roughness: 0.92, metalness: 0 });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: FUR_DARK, roughness: 0.95 });
    const lightMaterial = new THREE.MeshStandardMaterial({ color: FUR_LIGHT, roughness: 0.94 });
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: "#d9a94e",
      emissive: new THREE.Color("#5d3f10"),
      emissiveIntensity: 0.5,
      roughness: 0.32,
    });
    const noseMaterial = new THREE.MeshStandardMaterial({ color: "#a56a5a", roughness: 0.7 });
    const toyMaterial = new THREE.MeshStandardMaterial({ color: "#a98555", roughness: 0.24, metalness: 0.9 });
    this.materials.push(bodyMaterial, darkMaterial, lightMaterial, eyeMaterial, noseMaterial, toyMaterial);

    // Body: low, long and slightly heavy, like a real cat at rest.
    this.bodyCore = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), bodyMaterial);
    this.bodyCore.scale.set(1, 0.9, 1.72);
    this.bodyCore.position.set(0, 0.29, 0);
    this.bodyCore.castShadow = true;
    this.bodyCore.receiveShadow = true;
    this.body.add(this.bodyCore);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), lightMaterial);
    chest.scale.set(0.92, 0.9, 0.85);
    chest.position.set(0, 0.27, 0.21);
    this.body.add(chest);

    // Legs.
    const legPositions: Array<[number, number]> = [
      [-0.095, 0.2],
      [0.095, 0.2],
      [-0.1, -0.21],
      [0.1, -0.21],
    ];
    legPositions.forEach(([x, z]) => {
      const leg = capsule(0.034, 0.16, darkMaterial);
      leg.position.set(x, 0.15, z);
      leg.rotation.x = z > 0 ? 0.08 : -0.05;
      this.legs.push(leg);
      this.body.add(leg);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), lightMaterial);
      paw.scale.set(1, 0.6, 1.35);
      paw.position.set(x, 0.028, z + 0.03);
      paw.castShadow = true;
      this.body.add(paw);
    });

    // Head.
    this.head.position.set(0, 0.44, 0.36);
    this.body.add(this.head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 16), bodyMaterial);
    skull.scale.set(1.02, 0.94, 1);
    skull.castShadow = true;
    this.head.add(skull);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), lightMaterial);
    muzzle.scale.set(1.1, 0.7, 1);
    muzzle.position.set(0, -0.026, 0.085);
    this.head.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), noseMaterial);
    nose.position.set(0, -0.002, 0.133);
    this.head.add(nose);
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), eyeMaterial);
      eye.position.set(side * 0.038, 0.026, 0.094);
      this.head.add(eye);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.085, 4, 1, true), bodyMaterial);
      ear.position.set(side * 0.062, 0.1, -0.004);
      ear.rotation.z = side * 0.24;
      ear.rotation.x = -0.12;
      ear.castShadow = true;
      this.head.add(ear);
    });

    // Tail: a chain of tapering forms, animated as one soft curve.
    this.tail.position.set(0, 0.32, -0.26);
    for (let i = 0; i < 6; i += 1) {
      const joint = new THREE.Group();
      joint.position.z = i === 0 ? 0 : -0.07;
      const segment = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028 - i * 0.0026, 0.075, 3, 8),
        i === 5 ? darkMaterial : bodyMaterial,
      );
      segment.rotation.x = Math.PI / 2;
      segment.position.z = -0.03;
      segment.castShadow = true;
      joint.add(segment);
      if (i > 0) this.tailJoints[this.tailJoints.length - 1].add(joint);
      else this.tail.add(joint);
      this.tailJoints.push(joint);
    }
    this.body.add(this.tail);

    this.group.add(this.body);
    this.group.scale.setScalar(0.95);
    this.group.position.copy(this.restingSpots[2]);

    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext("2d");
    if (shadowCtx) {
      const gradient = shadowCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
      gradient.addColorStop(0, "rgba(20,12,6,0.42)");
      gradient.addColorStop(0.55, "rgba(20,12,6,0.2)");
      gradient.addColorStop(1, "rgba(20,12,6,0)");
      shadowCtx.fillStyle = gradient;
      shadowCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    this.textures.push(shadowTexture);
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.9),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.005;
    this.group.add(contact);

    this.toy = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), toyMaterial);
    this.toy.castShadow = true;
    this.toy.position.copy(this.toyStart);
    this.props.add(this.toy);
  }

  private chooseNext(context: CatContext) {
    const distToVisitor = Math.abs(this.group.position.z - context.cameraZ);
    this.focusCooldown = Math.max(0, this.focusCooldown - 1);
    this.followCooldown = Math.max(0, this.followCooldown - 1);

    const wantsToLead = this.followCooldown <= 0 && context.travelDelta > 0.012 && distToVisitor < 11;
    if (wantsToLead) {
      this.followCooldown = 26 + Math.random() * 14;
      const ahead = stationZ(Math.min(0.97, 0.1 + Math.random() * 0.85));
      const route = this.walkTargets[Math.floor(Math.random() * this.walkTargets.length)];
      this.beginWalk(new THREE.Vector3(THREE.MathUtils.clamp(route.x, -2.2, 2.4), 0, ahead), "follow");
      return;
    }

    if (this.focusCooldown <= 0 && context.cameraZ > ROOM.nicheCenters[1] + 1 && context.cameraZ < ROOM.nicheCenters[1] + 7) {
      this.focusCooldown = 20;
      this.beginWalk(new THREE.Vector3(1.55, 0, ROOM.nicheCenters[1] + 0.2), "walk");
      return;
    }

    const roll = Math.random();
    if (roll < 0.34) {
      const spot = this.restingSpots[Math.floor(Math.random() * this.restingSpots.length)];
      this.beginWalk(spot, "walk");
      return;
    }
    if (roll < 0.42 && distToVisitor < 7) {
      this.beginWalk(new THREE.Vector3(2.1, 0, this.toyStart.z), "play");
      return;
    }
    if (roll < 0.62) {
      this.setState("sit", 5 + Math.random() * 7);
    } else if (roll < 0.82) {
      this.setState("sleep", 9 + Math.random() * 12);
    } else {
      this.setState("rest", 6 + Math.random() * 8);
    }
  }

  private beginWalk(target: THREE.Vector3, next: CatState) {
    this.walkFrom.copy(this.group.position);
    this.walkTo.copy(target);
    this.walkDuration = Math.max(1.4, this.walkFrom.distanceTo(target) / 0.42);
    this.walkTime = 0;
    this.state = "walk";
    this.pendingState = next;
    this.targetFacing = Math.atan2(target.x - this.group.position.x, target.z - this.group.position.z);
  }

  private pendingState: CatState = "rest";

  private setState(state: CatState, duration: number) {
    this.state = state;
    this.timer = duration;
  }

  notice() {
    this.setState("sit", 4.5);
    this.lookWeight = 0.9;
  }

  update(delta: number, elapsed: number, context: CatContext) {
    const dt = Math.min(0.05, delta);
    this.timer -= dt;

    if (this.state === "walk") {
      this.walkTime += dt;
      const t = Math.min(1, this.walkTime / this.walkDuration);
      const eased = t * t * (3 - 2 * t);
      this.group.position.lerpVectors(this.walkFrom, this.walkTo, eased);
      this.group.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.006;
      this.targetFacing = Math.atan2(this.walkTo.x - this.walkFrom.x, this.walkTo.z - this.walkFrom.z);
      if (t >= 1) {
        this.group.position.y = 0;
        if (this.pendingState === "follow") this.setState("sit", 8 + Math.random() * 6);
        else if (this.pendingState === "play") this.setState("play", 3.5 + Math.random() * 2);
        else this.setState(Math.random() > 0.45 ? "sit" : "rest", 5 + Math.random() * 7);
      }
    } else if (this.timer <= 0) {
      this.chooseNext(context);
    }

    if (this.state === "play") {
      const bat = Math.sin(elapsed * 4.2) * 0.5;
      this.legs[0].rotation.x = -0.5 + bat * 0.3;
      this.toy.position.x = this.toyStart.x + Math.sin(elapsed * 1.4) * 0.16;
      this.toy.position.z = this.toyStart.z + Math.cos(elapsed * 1.1) * 0.1;
    } else {
      this.legs[0].rotation.x = THREE.MathUtils.lerp(this.legs[0].rotation.x, 0.08, 1 - Math.exp(-4 * dt));
      this.toy.position.x = THREE.MathUtils.lerp(this.toy.position.x, this.toyStart.x, 1 - Math.exp(-1.6 * dt));
      this.toy.position.z = THREE.MathUtils.lerp(this.toy.position.z, this.toyStart.z, 1 - Math.exp(-1.6 * dt));
    }

    if (this.state === "walk") {
      this.legs.forEach((leg, index) => {
        leg.rotation.x = Math.sin(elapsed * 8 + index * 1.7) * 0.45;
      });
    } else {
      this.legs.forEach((leg, index) => {
        leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, index < 2 ? 0.55 : -0.5, 1 - Math.exp(-6 * dt));
      });
    }

    // Posture: sit upright, sleep curled on one side, walk level.
    const sitting = this.state === "sit" || this.state === "play" || this.state === "follow";
    const sleeping = this.state === "sleep";
    const bodyPitch = sleeping ? 0 : sitting ? -0.62 : 0;
    const bodyLift = sleeping ? -0.13 : sitting ? 0.035 : 0;
    const bodyRoll = sleeping ? 1.28 : 0;
    this.body.rotation.x = THREE.MathUtils.lerp(this.body.rotation.x, bodyPitch, 1 - Math.exp(-3.4 * dt));
    this.body.rotation.z = THREE.MathUtils.lerp(this.body.rotation.z, bodyRoll, 1 - Math.exp(-2.2 * dt));
    this.body.position.y = THREE.MathUtils.lerp(this.body.position.y, bodyLift, 1 - Math.exp(-3 * dt));
    this.head.rotation.x = THREE.MathUtils.lerp(
      this.head.rotation.x,
      sleeping ? 0.5 : sitting ? 0.32 : 0.05,
      1 - Math.exp(-2.6 * dt),
    );

    // Tail sway.
    this.tailJoints.forEach((joint, index) => {
      const amplitude = sleeping ? 0.02 : sitting ? 0.12 : 0.2;
      joint.rotation.y = Math.sin(elapsed * 1.5 + index * 0.6) * amplitude;
      joint.rotation.x = -0.18 + (sleeping ? -0.5 : 0) + Math.sin(elapsed * 0.9 + index) * 0.012;
    });

    // Turn toward the visitor if they stand close, otherwise face travel.
    const dx = context.cameraZ - this.group.position.z;
    const close = Math.abs(dx) < 6.5 && Math.abs(dx) > 0.8;
    this.lookWeight = THREE.MathUtils.lerp(this.lookWeight, close && !sleeping ? 1 : 0, 1 - Math.exp(-1.8 * dt));
    const toCamera = Math.atan2(-this.group.position.x, dx);
    this.targetFacing = this.state === "walk" ? this.targetFacing : this.state === "sit" ? this.facing : this.targetFacing;
    const blendedFacing = this.targetFacing + (close ? Math.atan2(0 - this.group.position.x, dx) * 0.35 : 0);
    this.facing = lerpAngle(this.facing, blendedFacing, 1 - Math.exp(-2.2 * dt));
    this.group.rotation.y = this.facing;
    this.head.rotation.y = this.lookWeight * THREE.MathUtils.clamp(toCamera * 0.4, -0.5, 0.5);

    // Keep the cat inside the room.
    this.group.position.x = THREE.MathUtils.clamp(this.group.position.x, -2.4, 2.6);
    this.group.position.z = THREE.MathUtils.clamp(this.group.position.z, ROOM.endZ + 2.2, ROOM.startZ - 1);
  }

  dispose() {
    this.group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
    });
    this.materials.forEach((material) => material.dispose());
    this.textures.forEach((texture) => texture.dispose());
  }
}
