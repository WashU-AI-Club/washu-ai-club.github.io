import { CanvasTexture, type Texture } from "three";

const SIZE = 256;
const PUFFS = [
  [0.5, 0.55, 0.36],
  [0.36, 0.5, 0.24],
  [0.64, 0.46, 0.26],
  [0.5, 0.38, 0.22],
];

function paint(draw: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  return canvas;
}

/**
 * Paints the soft puff that clouds are made of, lit from above. Without it, drei downloads one
 * from a CDN.
 *
 * @returns The puff as a data URL.
 */
export function cloudPuff(): string {
  return paint((context) => {
    PUFFS.forEach(([x, y, r]) => {
      const gradient = context.createRadialGradient(x * SIZE, y * SIZE, 0, x * SIZE, y * SIZE, r * SIZE);
      gradient.addColorStop(0, "rgb(255 255 255 / 0.9)");
      gradient.addColorStop(0.55, "rgb(255 255 255 / 0.45)");
      gradient.addColorStop(1, "rgb(255 255 255 / 0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, SIZE, SIZE);
    });
    context.globalCompositeOperation = "source-atop";
    const light = context.createLinearGradient(0, 30, 0, 225);
    light.addColorStop(0, "rgb(255 255 255)");
    light.addColorStop(0.4, "rgb(224 233 244)");
    light.addColorStop(1, "rgb(142 172 208)");
    context.fillStyle = light;
    context.fillRect(0, 0, SIZE, SIZE);
  }).toDataURL();
}

/**
 * Paints a soft round spot for the shadow under a figure.
 *
 * @returns The spot as a texture that is opaque in the middle.
 */
export function shadowSpot(): Texture {
  return new CanvasTexture(
    paint((context) => {
      const gradient = context.createRadialGradient(SIZE / 2, SIZE / 2, 0, SIZE / 2, SIZE / 2, SIZE / 2);
      gradient.addColorStop(0, "rgb(255 255 255 / 1)");
      gradient.addColorStop(0.35, "rgb(255 255 255 / 0.7)");
      gradient.addColorStop(0.7, "rgb(255 255 255 / 0.18)");
      gradient.addColorStop(1, "rgb(255 255 255 / 0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, SIZE, SIZE);
    }),
  );
}
