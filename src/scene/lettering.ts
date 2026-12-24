import { CanvasTexture, SRGBColorSpace } from "three";

const LINE_HEIGHT = 1.25;
/** Text is painted larger than it appears, so it stays sharp while a bubble pops past full size. */
const OVERSAMPLE = 2;

export interface Lettering {
  texture: CanvasTexture;
  /** The text's size, as a multiple of the font size. */
  width: number;
  height: number;
}

/** Splits text into lines no wider than `limit`, breaking between words. */
function wrap(context: CanvasRenderingContext2D, text: string, limit: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const longer = lines.length > 0 ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length > 0 && context.measureText(longer).width <= limit) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/**
 * Paints text for use in the scene, in the page's own font.
 *
 * @param text The text.
 * @param color The text's color.
 * @param pixels How large the font appears on screen, in device pixels.
 * @param maxWidth The widest a line can be, as a multiple of the font size.
 * @returns The painted text and its size.
 */
export function letter(text: string, color: string, pixels: number, maxWidth: number): Lettering {
  const size = Math.ceil(pixels * OVERSAMPLE);
  const font = `400 ${size}px ${getComputedStyle(document.documentElement).fontFamily}`;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  context.font = font;
  const lines = wrap(context, text, maxWidth * size);
  canvas.width = Math.ceil(Math.max(...lines.map((line) => context.measureText(line).width)));
  canvas.height = Math.ceil(lines.length * LINE_HEIGHT * size);

  // Resizing a canvas clears its settings.
  context.font = font;
  context.fillStyle = color;
  // Centers capital letters in each line, so the text looks level in its bubble.
  const baseline = (LINE_HEIGHT * size + context.measureText("H").actualBoundingBoxAscent) / 2;
  lines.forEach((line, index) => context.fillText(line, 0, index * LINE_HEIGHT * size + baseline));

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, width: canvas.width / size, height: canvas.height / size };
}
