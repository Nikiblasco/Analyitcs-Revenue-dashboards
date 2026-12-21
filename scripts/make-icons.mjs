/*
 * Makes the app icons from one square source image.
 *
 *   node scripts/make-icons.mjs [source] [outputFolder]
 *
 * Defaults: source public/hotel/logo.png, output public/icons.
 *
 * The source is already a full-bleed 1024x1024 icon (solid background to every
 * edge, artwork inside the central safe zone). This script ONLY resizes it:
 * no padding, no added background, no shrinking of the artwork. The maskable
 * icon is the same image, because it is already designed for the maskable
 * safe zone.
 */
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const source = resolve(root, process.argv[2] ?? "public/hotel/logo.png");
const outDir = resolve(root, process.argv[3] ?? "public/icons");

const TARGETS = [
  ["pwa-192.png", 192],
  ["pwa-512.png", 512],
  ["pwa-maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-32.png", 32],
  ["favicon-48.png", 48],
];

if (!existsSync(source)) {
  console.error(`Source image not found: ${source}`);
  process.exit(1);
}

const meta = await sharp(source).metadata();

if (meta.width !== meta.height) {
  console.error(
    `The source must be square, but it is ${meta.width}x${meta.height}.`,
  );
  process.exit(1);
}

if (meta.width < 512) {
  console.error(
    `The source is only ${meta.width}px wide; at least 512px is needed.`,
  );
  process.exit(1);
}

await mkdir(outDir, { recursive: true });

for (const [name, size] of TARGETS) {
  await sharp(source)
    // "fill": the image is square, so this is a plain resize.
    .resize(size, size, { fit: "fill" })
    .png({ compressionLevel: 9 })
    .toFile(resolve(outDir, name));

  console.log(`${name}  ${size}x${size}`);
}
