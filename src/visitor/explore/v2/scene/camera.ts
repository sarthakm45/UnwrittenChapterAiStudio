import * as THREE from "three";
import type { PlateMount } from "./room";
import { ROOM } from "./room";

const START_Z = 1.15;
const END_Z = ROOM.endZ + 4.2;
const EYE_HEIGHT = 1.64;
const BASE_FOV = 46;
const COMPACT_FOV = 66;

export interface ExploreCameraOptions {
  reducedMotion?: boolean;
  onTap?: (clientX: number, clientY: number, width: number, height: number) => void;
  onTravel?: () => void;
  onFocusReached?: (plate: PlateMount) => void;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function damp(current: number, target: number, lambda: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

/**
 * A damped physical dolly. Wheel, trackpad, drag and keyboard move the camera
 * through the room; pointer position adds restrained parallax; selecting a
 * plate sends the camera to a composed viewing distance in front of it. The
 * free position is never overwritten, so Escape restores the exact spot.
 */
export class ExploreCamera {
  readonly camera: THREE.PerspectiveCamera;
  private options: ExploreCameraOptions;
  private detach: Array<() => void> = [];

  private travel = 0.028;
  private targetTravel = 0.028;
  private parallax = new THREE.Vector2();
  private targetParallax = new THREE.Vector2();
  private look = new THREE.Vector3(0, EYE_HEIGHT - 0.05, -5);
  private focusPlate: PlateMount | null = null;
  private focusBlend = 0;
  private focusAnchor = new THREE.Vector3();
  private focusLook = new THREE.Vector3();
  private dragging = false;
  private dragMoved = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragLastY = 0;
  private dragStartTime = 0;
  private lastPointer = new THREE.Vector2();
  private roll = 0;
  private baseFov = BASE_FOV;
  private compact = false;
  private disposed = false;

  constructor(options: ExploreCameraOptions = {}) {
    this.options = options;
    this.camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.08, 120);
    this.camera.position.set(0, EYE_HEIGHT, START_Z);
    this.focusAnchor.set(0, EYE_HEIGHT, START_Z);
    this.focusLook.set(0, EYE_HEIGHT, -4);
  }

  attach(element: HTMLElement) {

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? 340 : 1;
      const delta = clamp(event.deltaY * unit, -180, 180);
      this.clearFocus();
      this.targetTravel = clamp(this.targetTravel + delta * 0.00042, 0, 1);
      this.options.onTravel?.();
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    this.detach.push(() => element.removeEventListener("wheel", onWheel));

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      this.dragging = true;
      this.dragMoved = 0;
      this.dragStartX = event.clientX;
      this.dragStartY = event.clientY;
      this.dragLastY = event.clientY;
      this.dragStartTime = performance.now();
      element.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      this.lastPointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -(((event.clientY - rect.top) / rect.height) * 2 - 1),
      );
      if (!this.options.reducedMotion) {
        this.targetParallax.set(this.lastPointer.x, this.lastPointer.y);
      }
      if (!this.dragging) return;
      const dx = event.clientX - this.dragStartX;
      const dy = event.clientY - this.dragStartY;
      this.dragMoved = Math.max(this.dragMoved, Math.hypot(dx, dy));
      if (this.dragMoved > 6) {
        this.clearFocus();
        const dragDelta = (this.dragLastY - event.clientY) / rect.height;
        this.targetTravel = clamp(this.targetTravel + dragDelta * 0.5, 0, 1);
        this.dragLastY = event.clientY;
        this.options.onTravel?.();
      }
      if (event.pointerType === "mouse" && this.dragging) {
        element.style.cursor = "grabbing";
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!this.dragging) return;
      this.dragging = false;
      element.style.cursor = "";
      const duration = performance.now() - this.dragStartTime;
      if (this.dragMoved <= 6 && duration < 500) {
        const rect = element.getBoundingClientRect();
        this.options.onTap?.(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
      }
    };

    const onPointerLeave = () => {
      this.targetParallax.multiplyScalar(0.35);
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", onPointerUp);
    element.addEventListener("pointercancel", onPointerUp);
    element.addEventListener("pointerleave", onPointerLeave);
    this.detach.push(() => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("pointerleave", onPointerLeave);
    });
  }

  resize(width: number, height: number) {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  setCompact(compact: boolean) {
    this.compact = compact;
    this.baseFov = compact ? COMPACT_FOV : BASE_FOV;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
  }

  setReducedMotion(reducedMotion: boolean) {
    this.options.reducedMotion = reducedMotion;
    if (reducedMotion) {
      this.targetParallax.set(0, 0);
      this.parallax.set(0, 0);
    }
  }

  setTravel(value: number) {
    this.travel = THREE.MathUtils.clamp(value, 0, 1);
    this.targetTravel = this.travel;
  }

  nudge(amount: number) {
    this.clearFocus();
    this.targetTravel = clamp(this.targetTravel + amount, 0, 1);
    this.options.onTravel?.();
  }

  travelToStation(station: number, lead = 0.06) {
    this.clearFocus();
    this.targetTravel = clamp(station - lead, 0, 1);
    this.options.onTravel?.();
  }

  focusOn(plate: PlateMount) {
    this.focusPlate = plate;
    this.options.onTravel?.();
  }

  clearFocus() {
    if (!this.focusPlate) return;
    this.focusPlate = null;
    this.options.onTravel?.();
  }

  get focused(): PlateMount | null {
    return this.focusPlate;
  }

  get progress(): number {
    return this.travel;
  }

  get focusAmount(): number {
    return this.focusBlend;
  }

  update(delta: number, time: number) {
    if (this.disposed) return;
    const dt = Math.min(0.05, delta);
    this.travel = damp(this.travel, this.targetTravel, 5.2, dt);
    this.parallax.x = damp(this.parallax.x, this.targetParallax.x, 3.4, dt);
    this.parallax.y = damp(this.parallax.y, this.targetParallax.y, 3.4, dt);

    const freeZ = THREE.MathUtils.lerp(START_Z, END_Z, this.travel);
    const baseX = this.compact ? -1.8 : -0.62;
    const freeX = baseX + this.parallax.x * (this.compact ? 0.22 : 0.3);
    const freeY = EYE_HEIGHT + this.parallax.y * 0.085;
    const bob = Math.sin(time * 0.45) * 0.004;

    const wantedBlend = this.focusPlate ? 1 : 0;
    this.focusBlend = damp(this.focusBlend, wantedBlend, this.options.reducedMotion ? 12 : 4.6, dt);
    if (!this.focusPlate && this.focusBlend < 0.002) this.focusBlend = 0;

    let targetX = freeX;
    let targetY = freeY + bob;
    let targetZ = freeZ;
    let lookX = freeX * 0.9 - (this.compact ? 1.1 : 0.16) + this.parallax.x * 0.18;
    let lookY = EYE_HEIGHT + this.parallax.y * 0.14 - 0.04;
    let lookZ = freeZ - 7;

    if (this.focusPlate) {
      const plate = this.focusPlate;
      // Compose in three-quarter view: the frame is legible, but the floor,
      // ceiling and receding wall stay in shot, so the room is never lost.
      const focusFov = this.compact ? 50 : 46;
      const verticalTan = Math.tan(THREE.MathUtils.degToRad(focusFov / 2));
      const horizontalTan = verticalTan * Math.max(0.4, this.camera.aspect);
      const heightDistance = ((plate.height + 0.55) / (2 * verticalTan)) * 1.1;
      const widthDistance = ((plate.width + 0.55) / (2 * horizontalTan)) * 1.08;
      const distance = THREE.MathUtils.clamp(Math.max(heightDistance, widthDistance, this.compact ? 4.5 : 4.3), 4.2, 6.6);
      const onWall =
        plate.anchor === "left-wall" ||
        plate.anchor === "right-wall" ||
        plate.anchor === "memory-wall-high" ||
        plate.anchor === "memory-wall-low";
      const normalDistance = this.compact
        ? plate.anchor === "freestanding" || plate.anchor === "suspended"
          ? distance
          : Math.min(3.4, distance * 0.88)
        : onWall
          ? Math.min(2.7, distance * 0.62)
          : plate.anchor === "alcove"
            ? 2.1
            : distance;
      const along = Math.sqrt(Math.max(0, distance * distance - normalDistance * normalDistance));
      const desired = new THREE.Vector3(
        plate.position.x + plate.normal.x * normalDistance,
        Math.max(1.42, Math.min(1.86, plate.position.y - (this.compact ? 0.42 : 0.18))),
        plate.position.z + plate.normal.z * normalDistance + along,
      );
      this.focusAnchor.lerp(desired, 1 - Math.exp(-5.5 * dt));
      this.focusLook.lerp(plate.position, 1 - Math.exp(-6.5 * dt));
      const blend = THREE.MathUtils.smoothstep(this.focusBlend, 0, 1);
      targetX = THREE.MathUtils.lerp(freeX, this.focusAnchor.x, blend);
      targetY = THREE.MathUtils.lerp(freeY + bob, this.focusAnchor.y, blend);
      targetZ = THREE.MathUtils.lerp(freeZ, this.focusAnchor.z, blend);
      lookX = THREE.MathUtils.lerp(lookX, this.focusLook.x, blend);
      lookY = THREE.MathUtils.lerp(lookY, this.focusLook.y, blend);
      lookZ = THREE.MathUtils.lerp(lookZ, this.focusLook.z, blend);
    } else {
      this.focusAnchor.set(freeX, freeY, freeZ);
      this.focusLook.set(freeX * 0.5, EYE_HEIGHT, freeZ - 7);
    }

    const smooth = 1 - Math.exp(-(this.options.reducedMotion ? 18 : 8.5) * dt);
    this.camera.position.x += (targetX - this.camera.position.x) * smooth;
    this.camera.position.y += (targetY - this.camera.position.y) * smooth;
    this.camera.position.z += (targetZ - this.camera.position.z) * smooth;

    const lookSmooth = 1 - Math.exp(-11 * dt);
    this.look.x += (lookX - this.look.x) * lookSmooth;
    this.look.y += (lookY - this.look.y) * lookSmooth;
    this.look.z += (lookZ - this.look.z) * lookSmooth;

    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(this.look);

    const wantedRoll = this.options.reducedMotion ? 0 : this.parallax.x * -0.006 + this.parallax.y * 0.003;
    this.roll = damp(this.roll, wantedRoll, 3, dt);
    this.camera.rotateZ(this.roll);

    const wantedFov = THREE.MathUtils.lerp(this.baseFov, this.compact ? 50 : 46, this.focusBlend);
    if (Math.abs(this.camera.fov - wantedFov) > 0.01) {
      this.camera.fov = damp(this.camera.fov, wantedFov, 5, dt);
      this.camera.updateProjectionMatrix();
    }
  }

  project(world: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const vector = world.clone().project(this.camera);
    return {
      x: (vector.x * 0.5 + 0.5) * 100,
      y: (-vector.y * 0.5 + 0.5) * 100,
      visible: vector.z > -1 && vector.z < 1 && Math.abs(vector.x) < 1.25 && Math.abs(vector.y) < 1.25,
    };
  }

  dispose() {
    this.disposed = true;
    this.detach.forEach((fn) => fn());
    this.detach = [];
  }
}
