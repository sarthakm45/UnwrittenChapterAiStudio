import * as THREE from "three";
import type { SceneTheme } from "./theme";
import { buildRoom, type PlateMount, type RoomBuild } from "./room";
import { ExploreCamera } from "./camera";
import { RoomCat } from "./cat";
import { createSkyTexture } from "./textures";

export interface ExploreSceneCallbacks {
  onReady?(): void;
  onError?(message: string): void;
  onFocusChange?(plate: PlateMount | null): void;
  onTick?(progress: number, nearest: number): void;
  onPerf?(mode: "full" | "lite"): void;
}

interface HitPlane extends THREE.Mesh {
  userData: { plateId: string };
}

export class ExploreScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly cameraCtl: ExploreCamera;
  private container: HTMLElement;
  private callbacks: ExploreSceneCallbacks;
  private theme: SceneTheme;
  private room: RoomBuild;
  private cat = new RoomCat();
  private environment: THREE.Texture;
  private hitPlanes: HitPlane[] = [];
  private focusedId: string | null = null;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private resizeObserver: ResizeObserver | null = null;
  private frame = 0;
  private paused = false;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private disposed = false;
  private lite = false;
  private forceFull = false;
  private reducedMotion = false;
  private travelSignal = 0;
  private tickTimer = 0;
  private frameSamples: number[] = [];
  private perfDecided = false;

  constructor(
    container: HTMLElement,
    theme: SceneTheme,
    options: { lite?: boolean; reducedMotion?: boolean; forceFull?: boolean; callbacks?: ExploreSceneCallbacks } = {},
  ) {
    this.container = container;
    this.theme = theme;
    this.callbacks = options.callbacks ?? {};
    this.forceFull = options.forceFull ?? false;
    this.lite = options.forceFull ? false : options.lite ?? false;
    this.reducedMotion = options.reducedMotion ?? false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.lite,
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = theme.lights.exposure;
    this.renderer.shadowMap.enabled = !this.lite;
    // Software rasterisers (SwiftShader, llvmpipe) exist in CI and on very old
    // devices; they get the lite room automatically rather than a frozen one.
    try {
      const gl = this.renderer.getContext();
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (!this.forceFull && /swiftshader|llvmpipe|software/i.test(name)) this.lite = true;
    } catch {
      /* renderer name is optional */
    }
    this.renderer.shadowMap.enabled = !this.lite;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(this.pixelRatio());
    this.renderer.domElement.className = "vx-canvas";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(this.renderer.domElement);

    this.cameraCtl = new ExploreCamera({
      reducedMotion: this.reducedMotion,
      onTap: (x, y, width, height) => this.handleTap(x, y, width, height),
    });
    this.cameraCtl.setCompact(window.matchMedia ? window.matchMedia("(max-width: 720px)").matches : false);
    this.cameraCtl.attach(this.renderer.domElement);

    this.scene.background = new THREE.Color(theme.colors.background);
    this.scene.fog = new THREE.Fog(new THREE.Color(theme.colors.fog), theme.lights.fogNear, theme.lights.fogFar);
    this.environment = createSkyTexture(theme);
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = theme.id === "nocturne" ? 0.34 : 0.42;
    this.room = buildRoom(theme, undefined, { lite: this.lite });
    this.scene.add(this.room.root);
    this.scene.add(this.cat.group, this.cat.props);
    this.room.sun.castShadow = !this.lite;
    this.registerHits();
    this.resize();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost);
    this.clock.start();
    this.loop();
    this.callbacks.onReady?.();
    if (this.lite) this.callbacks.onPerf?.("lite");
  }

  private pixelRatio() {
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    return Math.min(dpr, this.lite ? (dpr > 1 ? 1 : 0.9) : 1.6);
  }

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.callbacks.onError?.("The graphics context was lost.");
  };

  private registerHits() {
    this.hitPlanes = [];
    this.room.plates.forEach((plate) => {
      const hit = new THREE.Mesh(
        new THREE.PlaneGeometry(plate.width + 0.28, plate.height + 0.28),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
      ) as unknown as HitPlane;
      hit.position.z = 0.1;
      hit.userData = { plateId: plate.id };
      plate.group.add(hit);
      this.hitPlanes.push(hit);
    });
  }

  private clearHits() {
    this.hitPlanes.forEach((hit) => {
      hit.removeFromParent();
      hit.geometry.dispose();
      (hit.material as THREE.Material).dispose();
    });
    this.hitPlanes = [];
  }

  private resize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(width, height, false);
    this.cameraCtl.resize(width, height);
  }

  private nearestIndex() {
    const progress = this.cameraCtl.progress;
    let best = 0;
    let distance = Infinity;
    this.room.plates.forEach((plate, index) => {
      const value = Math.abs(plate.station - progress);
      if (value < distance) {
        distance = value;
        best = index;
      }
    });
    return best;
  }

  private loop = () => {
    if (this.disposed || this.paused) return;
    this.frame = requestAnimationFrame(this.loop);
    const delta = Math.min(0.05, this.clock.getDelta());
    this.elapsed += delta;
    const previousProgress = this.cameraCtl.progress;
    this.cameraCtl.update(delta, this.elapsed);
    const progress = this.cameraCtl.progress;
    this.travelSignal += Math.abs(progress - previousProgress);

    if (this.focusedId && !this.cameraCtl.focused) {
      this.focusedId = null;
      this.callbacks.onFocusChange?.(null);
    }

    this.room.update(this.elapsed, delta);
    this.cat.update(delta, this.elapsed, {
      cameraZ: this.cameraCtl.camera.position.z,
      focused: this.focusedId,
      travelDelta: this.travelSignal,
    });
    this.travelSignal = Math.max(0, this.travelSignal - delta * 0.012);

    this.tickTimer += delta;
    if (this.tickTimer > 0.14) {
      this.tickTimer = 0;
      this.callbacks.onTick?.(progress, this.nearestIndex());
    }

    this.adapt(delta);
    this.renderer.render(this.scene, this.cameraCtl.camera);
  };

  private adapt(delta: number) {
    if (this.lite || this.perfDecided) return;
    this.frameSamples.push(delta);
    if (this.frameSamples.length > 200) this.frameSamples.shift();
    if (this.frameSamples.length === 180) {
      const average = this.frameSamples.reduce((sum, value) => sum + value, 0) / this.frameSamples.length;
      if (average > 0.042) {
        this.perfDecided = true;
        this.setLite(true);
        this.callbacks.onPerf?.("lite");
      } else {
        this.perfDecided = true;
      }
    }
  }

  private handleTap(clientX: number, clientY: number, width: number, height: number) {
    this.pointer.set((clientX / width) * 2 - 1, -(clientY / height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.cameraCtl.camera);
    const plates = this.raycaster.intersectObjects(this.hitPlanes, false);
    if (plates.length > 0) {
      const id = (plates[0].object as HitPlane).userData.plateId;
      this.select(id);
      return;
    }
    const catHits = this.raycaster.intersectObject(this.cat.group, true);
    if (catHits.length > 0) {
      this.cat.notice();
      return;
    }
    if (this.focusedId) this.clear();
  }

  select(id: string) {
    const plate = this.room.plates.find((candidate) => candidate.id === id);
    if (!plate) return;
    this.focusedId = id;
    this.cameraCtl.focusOn(plate);
    this.callbacks.onFocusChange?.(plate);
  }

  clear() {
    if (!this.focusedId) return;
    this.focusedId = null;
    this.cameraCtl.clearFocus();
    this.callbacks.onFocusChange?.(null);
  }

  step(direction: 1 | -1) {
    if (!this.focusedId) return;
    const index = this.room.plates.findIndex((plate) => plate.id === this.focusedId);
    if (index < 0) return;
    const next = (index + direction + this.room.plates.length) % this.room.plates.length;
    this.select(this.room.plates[next].id);
  }

  selectIndex(index: number) {
    const plate = this.room.plates[index];
    if (plate) this.select(plate.id);
  }

  walk(delta: number) {
    this.cameraCtl.nudge(delta);
  }

  goToStation(station: number) {
    this.cameraCtl.travelToStation(station);
  }

  setTheme(theme: SceneTheme) {
    if (this.disposed || theme.id === this.theme.id) return;
    this.theme = theme;
    const previousFocus = this.focusedId;
    this.focusedId = null;
    this.cameraCtl.clearFocus();

    this.scene.remove(this.room.root);
    this.clearHits();
    this.room.dispose();
    this.environment.dispose();

    this.environment = createSkyTexture(theme);
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = theme.id === "nocturne" ? 0.34 : 0.42;
    this.scene.background = new THREE.Color(theme.colors.background);
    this.scene.fog = new THREE.Fog(new THREE.Color(theme.colors.fog), theme.lights.fogNear, theme.lights.fogFar);
    this.renderer.toneMappingExposure = theme.lights.exposure;

    this.room = buildRoom(theme, undefined, { lite: this.lite });
    this.scene.add(this.room.root);
    this.room.sun.castShadow = !this.lite;
    this.registerHits();
    if (previousFocus) {
      const plate = this.room.plates.find((candidate) => candidate.id === previousFocus);
      if (plate) this.select(plate.id);
    }
  }

  setLite(lite: boolean) {
    if (this.lite === lite) return;
    this.lite = lite;
    this.renderer.setPixelRatio(this.pixelRatio());
    this.renderer.shadowMap.enabled = !lite;
    this.room.sun.castShadow = !lite;
    this.resize();
  }

  setReducedMotion(reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.cameraCtl.setReducedMotion(reducedMotion);
  }

  setCompact(compact: boolean) {
    this.cameraCtl.setCompact(compact);
  }

  /** Deterministic stepping for capture and QA; the normal app never calls it. */
  pause() {
    this.paused = true;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  resume() {
    if (!this.paused || this.disposed) return;
    this.paused = false;
    this.clock.getDelta();
    this.loop();
  }

  advance(seconds = 1, steps = 30) {
    const dt = seconds / Math.max(1, steps);
    for (let i = 0; i < steps; i += 1) {
      this.elapsed += dt;
      this.cameraCtl.update(dt, this.elapsed);
      this.cat.update(dt, this.elapsed, {
        cameraZ: this.cameraCtl.camera.position.z,
        focused: this.focusedId,
        travelDelta: 0,
      });
      this.room.update(this.elapsed, dt);
    }
    this.renderer.render(this.scene, this.cameraCtl.camera);
  }

  renderNow() {
    this.renderer.render(this.scene, this.cameraCtl.camera);
  }

  get progress() {
    return this.cameraCtl.progress;
  }

  get plates() {
    return this.room.plates;
  }

  focusCat() {
    this.cat.notice();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost);
    this.cameraCtl.dispose();
    this.clearHits();
    this.cat.dispose();
    this.scene.remove(this.room.root, this.cat.group, this.cat.props);
    this.room.dispose();
    this.environment.dispose();
    this.scene.environment = null;
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
