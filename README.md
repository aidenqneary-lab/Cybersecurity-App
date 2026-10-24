# CyberShield Academy

A static React + TypeScript cybersecurity learning prototype for children aged 7–13. It includes lessons, quizzes, missions, a character shop, parent screens, and ten Shield Leagues. Learning content and leaderboard opponents are prototype placeholders; game state is in memory.

## Run locally

Use Node.js 22+ and pnpm 10. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm dev`. The terminal prints the local URL. Run `pnpm check` for TypeScript validation and `pnpm build` for a production build; `pnpm preview` serves that build for inspection.

## Artwork is included in this repository

The actual PNG and WebP binaries are tracked under [`assets/images`](assets/images), not merely linked to a Manus computer. The export contains **47 images**: **22 hero artworks**, **10 league emblems**, and **15 supporting UI images**, including mascots, backgrounds, the logo, collectibles, and badge icons. The hero collection includes the 21 selectable characters plus the existing, currently unused Inferno artwork.

[`assets/manifest.json`](assets/manifest.json) maps every image to its code key, local path, original source, byte size, and SHA-256 checksum. Selectable heroes also have character IDs, display names, and rarities. The images preserve the original file bytes; no backgrounds were changed, and the transparent hero cutouts were not re-encoded.

[`client/src/lib/imageAssets.ts`](client/src/lib/imageAssets.ts) uses static `new URL(..., import.meta.url).href` references. Vite serves these local files during development and copies/fingerprints them into production build assets. The UI no longer needs Manus storage credentials or the old storage proxy to load its artwork. The existing Manus preview is managed separately and retains its hosted image paths.

### For Claude or another coding assistant

Pull the latest `main` branch before working. Read `assets/manifest.json` and `assets/README.md`, then open or copy the **binary files** in `assets/images/heroes`; do not try to fetch the manifest's old `/manus-storage/` paths. Use the local mappings in `client/src/lib/imageAssets.ts` when changing the app.

A GitHub connector that supports only text may not display image content. In that case, clone the authorized repository using the assistant's coding environment, or download the artwork archive supplied alongside this export and attach the images to a vision-capable conversation. Repository files still require access to this private repository.

## Verify the artwork

Run `node scripts/verify-assets.mjs` from the repository root. It checks that every manifest entry exists, is a real PNG/WebP image, and matches its recorded size and SHA-256 digest.

Keep new source artwork at repo-root `assets/images`, add its mapping to `imageAssets.ts`, and update the manifest. Do not commit secrets, `.env` files, dependency folders, or production build output. Exporting artwork does not establish a new license or change rights in the original images.
