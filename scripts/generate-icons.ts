// Draws the favicons and app icons in public/ from the logo in src/lib/brand.ts.
// Run `pnpm generate:icons` after changing the logo and commit the files.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { markSvg, smallMarkSvg } from "../src/lib/brand";

const publicDir = path.resolve("public");

// The tab icon is drawn on a 16 px grid, so 16, 32 and 48 px stay sharp.
const smallMark = smallMarkSvg();
const mark = markSvg();
// iOS and Android crop these themselves, so the tile fills the square. Android may
// crop to a circle, so the lines keep clear of the corners.
const appleIcon = markSvg({ radius: 0, scale: 0.86 });
const maskableIcon = markSvg({ radius: 0, scale: 0.72 });

const files: [file: string, svg: string, size: number][] = [
  ["favicon-16x16.png", smallMark, 16],
  ["favicon-32x32.png", smallMark, 32],
  ["apple-touch-icon.png", appleIcon, 180],
  ["android-chrome-192x192.png", mark, 192],
  ["android-chrome-512x512.png", mark, 512],
  ["android-chrome-maskable-512x512.png", maskableIcon, 512],
  ...[48, 72, 96, 144, 192, 256, 384, 512].map(
    (size): [string, string, number] => [`icons/icon-${size}x${size}.png`, mark, size],
  ),
];

function png(svg: string, size: number) {
  const box = Number(svg.match(/viewBox="0 0 (\d+)/)![1]);
  return sharp(Buffer.from(svg), { density: (72 * size) / box })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// An .ico file is a short table of contents followed by PNG files.
function ico(images: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

for (const [file, svg, size] of files) {
  await fs.writeFile(path.join(publicDir, file), await png(svg, size));
}
await fs.writeFile(
  path.join(publicDir, "favicon.ico"),
  ico(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({ size, data: await png(smallMark, size) })),
    ),
  ),
);
console.log(`Wrote ${files.length + 1} icons to ${publicDir}`);
