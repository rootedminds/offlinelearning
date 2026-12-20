// Generates all PNG icon/splash assets from code, so the repository itself
// stays text-only and every build (local, GitHub Pages, Android, iOS)
// recreates identical artwork. Run via `npm run generate:assets`.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = process.cwd();

// --- Minimal PNG encoder (RGBA, no dependencies) ---
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(width, height, pixelAt) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  let o = 0;
  for (let y = 0; y < height; y++) {
    raw[o++] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelAt(x, y, width, height);
      raw[o++] = r; raw[o++] = g; raw[o++] = b; raw[o++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

// --- Artwork: purple field, rainbow arcs, white star ---
const PURPLE = [124, 58, 237, 255];
const RAINBOW = [[239, 68, 68], [249, 115, 22], [245, 158, 11], [34, 197, 94], [59, 130, 246]];
function inStar(x, y, cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]);
  }
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function artwork(padRatio) {
  return (x, y, w, h) => {
    const s = Math.min(w, h);
    const cx = w / 2, cy = h * 0.62;
    const dist = Math.hypot(x - cx, y - cy);
    if (y < cy) {
      for (let i = 0; i < RAINBOW.length; i++) {
        const r = s / 2 - s * padRatio - i * s * 0.055;
        if (Math.abs(dist - r) < s * 0.023) return [...RAINBOW[i], 255];
      }
    }
    if (inStar(x, y, cx, h * 0.58, s * 0.20)) return [255, 255, 255, 255];
    return PURPLE;
  };
}
function splashArt(x, y, w, h) {
  const s = Math.min(w, h);
  const cx = w / 2, cy = h / 2;
  if (inStar(x, y, cx, cy, s * 0.16)) return [255, 255, 255, 255];
  const dist = Math.hypot(x - cx, y - cy);
  for (let i = 0; i < RAINBOW.length; i++) {
    const r = s * 0.30 - i * s * 0.035;
    if (Math.abs(dist - r) < s * 0.016) return [...RAINBOW[i], 255];
  }
  return [255, 247, 232, 255];
}

function writePng(rel, w, h, pixelAt) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePng(w, h, pixelAt));
}

// Web / PWA icons
writePng('www/icons/icon-192.png', 192, 192, artwork(0.04));
writePng('www/icons/icon-512.png', 512, 512, artwork(0.04));
writePng('www/icons/maskable-512.png', 512, 512, artwork(0.12));
writePng('www/icons/apple-touch-icon.png', 180, 180, artwork(0.04));

// Android launcher icons + splash screens
const densities = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(densities)) {
  const dir = `android/app/src/main/res/mipmap-${density}`;
  writePng(`${dir}/ic_launcher.png`, size, size, artwork(0.04));
  writePng(`${dir}/ic_launcher_round.png`, size, size, artwork(0.04));
  writePng(`${dir}/ic_launcher_foreground.png`, size * 2, size * 2, artwork(0.18));
}
const splashes = {
  'drawable/splash.png': [480, 320],
  'drawable-land-mdpi/splash.png': [320, 240], 'drawable-land-hdpi/splash.png': [480, 360],
  'drawable-land-xhdpi/splash.png': [720, 540], 'drawable-land-xxhdpi/splash.png': [960, 720],
  'drawable-land-xxxhdpi/splash.png': [1280, 960],
  'drawable-port-mdpi/splash.png': [240, 320], 'drawable-port-hdpi/splash.png': [360, 480],
  'drawable-port-xhdpi/splash.png': [540, 720], 'drawable-port-xxhdpi/splash.png': [720, 960],
  'drawable-port-xxxhdpi/splash.png': [960, 1280]
};
for (const [rel, [w, h]] of Object.entries(splashes)) {
  writePng(`android/app/src/main/res/${rel}`, w, h, splashArt);
}

// iOS icon + splash
writePng('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024, 1024, artwork(0.04));
for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
  writePng(`ios/App/App/Assets.xcassets/Splash.imageset/${name}`, 1024, 1024, splashArt);
}

console.log('Generated PNG icon/splash assets.');
