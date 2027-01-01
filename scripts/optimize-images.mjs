// Generates the small, web-ready copies of the artwork that the app actually ships.
// Source files in assets/images stay untouched (see assets/manifest.json); this writes
// resized WebP files to assets/web with the same folder layout.
//
// Run with: pnpm images
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = path.join(root, "assets/images");
const outRoot = path.join(root, "assets/web");

// Longest edge in pixels, roughly 3x the largest on-screen size so art stays crisp on phones.
const MAX_EDGE = {
  banners: 1280,
  heroes: 384,
  leagues: 336,
  medals: 144,
  ui: 480,
};
const UI_OVERRIDES = {
  "bg-cyber.webp": 960,
  "bg-login.webp": 960,
  "bg-spy.webp": 960,
  "bg-tech.webp": 960,
  "col-chip.webp": 256,
  "col-gem.webp": 256,
  "col-key.webp": 256,
  "col-robot.webp": 256,
  "first-steps-badge.png": 192,
  "gem-badge.png": 96,
  "logo.webp": 288,
  "xp-potion.png": 256,
};

// The league emblems were cut out of a green screen, which left a faint green haze (up to 30%
// solid) where the background should be clear. Drop anything that weak, and keep the edges soft.
const HAZE = 90;
const SOLID = 235;
async function withoutHaze(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.round(Math.min(1, Math.max(0, (data[i] - HAZE) / (SOLID - HAZE))) * 255);
    if (!data[i]) data.fill(0, i - 3, i);
  }
  return sharp(data, { raw: info });
}

let before = 0;
let after = 0;
for (const folder of Object.keys(MAX_EDGE)) {
  mkdirSync(path.join(outRoot, folder), { recursive: true });
  for (const file of readdirSync(path.join(srcRoot, folder))) {
    if (!/\.(png|webp)$/i.test(file)) continue;
    const src = path.join(srcRoot, folder, file);
    const out = path.join(outRoot, folder, file.replace(/\.(png|webp)$/i, ".webp"));
    const edge = (folder === "ui" && UI_OVERRIDES[file]) || MAX_EDGE[folder];
    await (folder === "leagues" ? await withoutHaze(src) : sharp(src))
      .resize(edge, edge, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, effort: 6 })
      .toFile(out);
    before += statSync(src).size;
    after += statSync(out).size;
  }
}
const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(`Optimized artwork: ${mb(before)} MB -> ${mb(after)} MB in assets/web`);
