import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(path.join(root, "assets/manifest.json"), "utf8"));
if (manifest.assetCount !== manifest.assets.length) throw new Error("Manifest count mismatch");
const paths = new Set();
for (const asset of manifest.assets) {
  if (paths.has(asset.path)) throw new Error(`Duplicate path: ${asset.path}`);
  paths.add(asset.path);
  const filename = path.resolve(root, asset.path);
  if (!filename.startsWith(root + path.sep)) throw new Error(`Invalid path: ${asset.path}`);
  const bytes = readFileSync(filename);
  if (bytes.length !== asset.bytes) throw new Error(`Size mismatch: ${asset.path}`);
  if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256) {
    throw new Error(`Checksum mismatch: ${asset.path}`);
  }
  if (filename.endsWith(".png")) {
    if (!bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
      throw new Error(`Not a PNG: ${asset.path}`);
    }
  } else if (filename.endsWith(".webp")) {
    if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
      throw new Error(`Not a WebP: ${asset.path}`);
    }
  } else {
    throw new Error(`Unsupported image format: ${asset.path}`);
  }
}
console.log(`Verified ${manifest.assets.length} repository-local images; all sizes and SHA-256 checksums match.`);
