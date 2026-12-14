import * as THREE from "three";
import type { SceneTheme } from "./theme";

/*
  Procedural materials and neutral photographic placeholders.

  No approved real photographs exist in the repository. These light studies are
  deliberately abstract, unpeopled and uncaptioned so the room can be reviewed
  without pretending a generated scene is a personal memory. Every frame also
  carries a physical DEVELOPMENT plaque.
*/

function seeded(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D unavailable");
  return { canvas, context };
}

function grain(context: CanvasRenderingContext2D, width: number, height: number, strength: number, seed: number) {
  const random = seeded(seed);
  const image = context.getImageData(0, 0, width, height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (random() - 0.5) * strength;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  context.putImageData(image, 0, 0);
}

function softEllipse(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  inner: string,
  outer: string,
) {
  const g = context.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  context.save();
  context.translate(x, y);
  context.scale(1, ry / rx);
  context.translate(-x, -y);
  context.fillStyle = g;
  context.beginPath();
  context.arc(x, y, rx, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function leaf(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  angle: number,
  color: string,
) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function createPlasterTexture(seed = 4): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(768, 768);
  const random = seeded(seed);
  context.fillStyle = "#e7e2da";
  context.fillRect(0, 0, 768, 768);
  for (let i = 0; i < 900; i += 1) {
    const alpha = 0.005 + random() * 0.016;
    context.fillStyle = random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(40,35,28,${alpha})`;
    const w = 8 + random() * 90;
    const h = 3 + random() * 24;
    context.fillRect(random() * 768, random() * 768, w, h);
  }
  for (let i = 0; i < 60; i += 1) {
    context.strokeStyle = `rgba(255,255,255,${0.012 + random() * 0.018})`;
    context.lineWidth = 1 + random() * 2;
    context.beginPath();
    context.moveTo(random() * 768, 0);
    context.bezierCurveTo(random() * 768, 250, random() * 768, 520, random() * 768, 768);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.25, 1.25);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createTravertineTexture(seed = 11): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(1024, 1024);
  const random = seeded(seed);
  context.fillStyle = "#eee8de";
  context.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i += 1) {
    const y = random() * 1024;
    context.strokeStyle = `rgba(120,100,78,${0.015 + random() * 0.04})`;
    context.lineWidth = 0.6 + random() * 2.4;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(300, y + random() * 18, 740, y - random() * 16, 1024, y + random() * 6);
    context.stroke();
  }
  for (let i = 0; i < 260; i += 1) {
    context.fillStyle = `rgba(255,255,255,${0.02 + random() * 0.05})`;
    context.fillRect(random() * 1024, random() * 1024, 1 + random() * 4, 1 + random() * 18);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.7, 6);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createRunnerTexture(seed = 20): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(512, 1024);
  const random = seeded(seed);
  context.fillStyle = "#d8c8b2";
  context.fillRect(0, 0, 512, 1024);
  for (let x = 0; x < 512; x += 4) {
    context.strokeStyle = `rgba(80,56,40,${0.02 + random() * 0.04})`;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + random() * 4, 1024);
    context.stroke();
  }
  for (let y = 0; y < 1024; y += 7) {
    context.strokeStyle = `rgba(255,248,236,${0.02 + random() * 0.035})`;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(512, y + random() * 3);
    context.stroke();
  }
  context.strokeStyle = "rgba(76,52,38,0.22)";
  context.lineWidth = 6;
  context.strokeRect(18, 18, 476, 988);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paintSky(theme: SceneTheme, width: number, height: number): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(width, height);
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, theme.colors.skyTop);
  gradient.addColorStop(0.44, theme.colors.skyBottom);
  gradient.addColorStop(0.78, theme.colors.horizon);
  gradient.addColorStop(0.86, theme.colors.foliage);
  gradient.addColorStop(1, theme.colors.foliage);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  softEllipse(
    context,
    width * (theme.id === "daylight" ? 0.7 : 0.28),
    height * 0.62,
    width * 0.32,
    height * 0.28,
    theme.id === "daylight" ? "rgba(255,237,199,0.9)" : "rgba(204,222,240,0.45)",
    "rgba(255,255,255,0)",
  );

  context.fillStyle = theme.colors.foliage;
  context.globalAlpha = 0.7;
  context.beginPath();
  context.moveTo(0, height * 0.8);
  for (let x = 0; x <= width; x += 40) {
    context.lineTo(x, height * (0.79 + Math.sin(x * 0.005) * 0.014 + Math.sin(x * 0.013) * 0.01));
  }
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();
  context.globalAlpha = 1;

  for (let i = 0; i < 16; i += 1) {
    const x = (i / 16) * width + (i % 2) * 30;
    leaf(context, x, height * 0.88 + (i % 4) * 8, 24, 10, -0.6 + (i % 3) * 0.4, theme.colors.foliage);
  }
  return canvas;
}

export function createSkyTexture(theme: SceneTheme): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(paintSky(theme, 1024, 512));
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWindowTexture(theme: SceneTheme): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(paintSky(theme, 1024, 1024));
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSunPatchTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(1024, 512);
  context.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 4; i += 1) {
    const x = 140 + i * 210;
    const g = context.createLinearGradient(x, 0, x + 120, 512);
    g.addColorStop(0, "rgba(255,231,189,0)");
    g.addColorStop(0.35, "rgba(255,231,189,0.28)");
    g.addColorStop(1, "rgba(255,214,157,0)");
    context.fillStyle = g;
    context.save();
    context.translate(x, 0);
    context.rotate(-0.32);
    context.fillRect(0, -80, 92 + i * 8, 760);
    context.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paintStudy(study: number, width: number, height: number): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(width, height);
  const random = seeded(100 + study * 37);
  const w = width;
  const h = height;

  if (study === 1) {
    const g = context.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#10283c");
    g.addColorStop(0.55, "#1d4155");
    g.addColorStop(1, "#0b1924");
    context.fillStyle = g;
    context.fillRect(0, 0, w, h);
    context.strokeStyle = "rgba(218,231,223,0.46)";
    context.lineWidth = 5;
    for (let i = 0; i < 9; i += 1) {
      context.beginPath();
      const startX = w * (0.12 + i * 0.1);
      context.moveTo(startX, h * 0.9);
      context.bezierCurveTo(startX - 30, h * 0.6, startX + 40, h * 0.34, startX + random() * 160 - 80, h * 0.1);
      context.stroke();
    }
    for (let i = 0; i < 34; i += 1) {
      leaf(context, w * random(), h * (0.12 + random() * 0.7), 22 + random() * 26, 5 + random() * 6, random() * Math.PI, "rgba(222,235,226,0.35)");
    }
    softEllipse(context, w * 0.5, h * 0.46, w * 0.4, h * 0.32, "rgba(255,255,255,0.08)", "rgba(0,0,0,0)");
  } else if (study === 2) {
    context.fillStyle = "#d8c8b1";
    context.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i += 1) {
      const x = w * (0.05 + i * 0.23);
      const g = context.createLinearGradient(x, 0, x + w * 0.16, h);
      g.addColorStop(0, "rgba(255,255,255,0.24)");
      g.addColorStop(0.48, "rgba(113,87,62,0.18)");
      g.addColorStop(1, "rgba(255,255,255,0.02)");
      context.fillStyle = g;
      context.save();
      context.translate(x, 0);
      context.rotate(0.16);
      context.fillRect(0, -60, w * 0.2, h + 120);
      context.restore();
    }
    softEllipse(context, w * 0.18, h * 0.35, w * 0.32, h * 0.5, "rgba(255,240,203,0.4)", "rgba(255,255,255,0)");
  } else if (study === 3) {
    const g = context.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#b7a58e");
    g.addColorStop(0.42, "#d9c7aa");
    g.addColorStop(0.58, "#71685a");
    g.addColorStop(0.7, "#50483d");
    g.addColorStop(1, "#27241f");
    context.fillStyle = g;
    context.fillRect(0, 0, w, h);
    softEllipse(context, w * 0.74, h * 0.3, w * 0.18, h * 0.14, "rgba(255,236,195,0.85)", "rgba(255,255,255,0)");
    context.fillStyle = "rgba(30,25,20,0.55)";
    context.beginPath();
    context.moveTo(0, h * 0.74);
    for (let x = 0; x <= w; x += 16) {
      context.lineTo(x, h * (0.7 + Math.sin(x * 0.008) * 0.02 + Math.sin(x * 0.02) * 0.008));
    }
    context.lineTo(w, h);
    context.lineTo(0, h);
    context.closePath();
    context.fill();
  } else if (study === 4) {
    context.fillStyle = "#17120f";
    context.fillRect(0, 0, w, h);
    softEllipse(context, w * 0.45, h * 0.43, w * 0.39, h * 0.48, "rgba(238,219,186,0.52)", "rgba(0,0,0,0)");
    softEllipse(context, w * 0.6, h * 0.28, w * 0.24, h * 0.2, "rgba(255,232,196,0.28)", "rgba(0,0,0,0)");
    context.strokeStyle = "rgba(219,200,171,0.2)";
    context.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      context.beginPath();
      context.moveTo(0, h * (0.4 + i * 0.07));
      context.bezierCurveTo(w * 0.3, h * (0.43 + i * 0.05), w * 0.7, h * (0.39 + i * 0.07), w, h * (0.42 + i * 0.06));
      context.stroke();
    }
  } else if (study === 5) {
    context.fillStyle = "#2a2018";
    context.fillRect(0, 0, w, h);
    const g = context.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, "rgba(20,13,9,0.8)");
    g.addColorStop(0.55, "rgba(64,44,30,0.42)");
    g.addColorStop(1, "rgba(228,186,136,0.4)");
    context.fillStyle = g;
    context.fillRect(0, 0, w, h);
    context.strokeStyle = "rgba(214,174,126,0.38)";
    context.lineWidth = w * 0.085;
    context.beginPath();
    context.arc(w * 0.5, h * 0.78, w * 0.3, Math.PI, Math.PI * 2);
    context.lineTo(w * 0.8, h);
    context.moveTo(w * 0.2, h);
    context.lineTo(w * 0.2, h * 0.78);
    context.stroke();
    context.save();
    context.translate(w * 0.5, h * 0.78);
    context.rotate(-0.18);
    const shaft = context.createLinearGradient(-w * 0.1, 0, w * 0.1, 0);
    shaft.addColorStop(0, "rgba(255,238,200,0)");
    shaft.addColorStop(0.5, "rgba(255,238,200,0.32)");
    shaft.addColorStop(1, "rgba(255,238,200,0)");
    context.fillStyle = shaft;
    context.fillRect(-w * 0.1, -h * 0.78, w * 0.2, h);
    context.restore();
  } else {
    // Warm chiaroscuro: a tall window light, a deep branch shadow.
    const g = context.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#c9a578");
    g.addColorStop(0.4, "#8f6746");
    g.addColorStop(0.72, "#4d3423");
    g.addColorStop(1, "#241811");
    context.fillStyle = g;
    context.fillRect(0, 0, w, h);
    context.save();
    context.translate(w * 0.58, -h * 0.1);
    context.rotate(0.22);
    const light = context.createLinearGradient(0, 0, w * 0.3, h);
    light.addColorStop(0, "rgba(255,240,205,0.92)");
    light.addColorStop(0.5, "rgba(255,220,168,0.38)");
    light.addColorStop(1, "rgba(255,210,150,0)");
    context.fillStyle = light;
    context.fillRect(0, 0, w * 0.34, h * 1.4);
    context.restore();
    // Branch silhouette, drawn from the lower left.
    context.strokeStyle = "rgba(30,19,12,0.82)";
    context.lineCap = "round";
    for (let i = 0; i < 4; i += 1) {
      context.lineWidth = 8 - i * 1.4;
      context.beginPath();
      const startX = w * (0.08 + i * 0.09);
      context.moveTo(startX, h * 1.02);
      context.bezierCurveTo(startX + 60, h * 0.72, startX - 40, h * 0.48, startX + 120, h * 0.18);
      context.stroke();
      for (let j = 1; j <= 4; j += 1) {
        const bx = startX + j * w * 0.045;
        const by = h * (0.72 - j * 0.12);
        context.beginPath();
        context.moveTo(bx, by);
        context.lineTo(bx + w * (0.05 + j * 0.012), by - h * 0.08);
        context.lineWidth = 2.2;
        context.stroke();
        leaf(context, bx + w * 0.05, by - h * 0.09, 18, 7, -0.5 + j * 0.2, "rgba(29,19,12,0.75)");
      }
    }
    const vignette = context.createRadialGradient(w * 0.55, h * 0.4, w * 0.1, w * 0.5, h * 0.5, w * 0.8);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(16,10,7,0.55)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, w, h);
  }

  // Vignette and grain unify the studies as photographic paper.
  const vignette = context.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, study === 1 || study === 4 ? "rgba(0,0,0,0.34)" : "rgba(44,31,20,0.18)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, w, h);
  grain(context, w, h, study === 4 ? 11 : 8, 500 + study);

  return canvas;
}

export function createPhotogramTexture(study: number, width: number, height: number): THREE.CanvasTexture {
  const longEdge = Math.round(Math.max(width, height) * 620);
  const w = width >= height ? longEdge : Math.round(longEdge * (width / height));
  const h = height >= width ? longEdge : Math.round(longEdge * (height / width));
  const texture = new THREE.CanvasTexture(paintStudy(study, w, h));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createPlaqueTexture(numeral: string): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(512, 160);
  context.fillStyle = "#211b16";
  context.fillRect(0, 0, 512, 160);
  context.strokeStyle = "rgba(208,181,132,0.64)";
  context.lineWidth = 2;
  context.strokeRect(7, 7, 498, 146);
  context.textAlign = "center";
  context.fillStyle = "#e6d6b8";
  context.font = "42px Georgia, serif";
  context.fillText(`PLATE ${numeral}`, 256, 78);
  context.fillStyle = "rgba(230,214,184,0.66)";
  context.font = "18px Arial, sans-serif";
  context.fillText("DEVELOPMENT", 256, 116);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
