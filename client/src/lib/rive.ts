import { RuntimeLoader } from "@rive-app/canvas";
// Bundled with the app, so the player never loads from an outside CDN.
import wasmUrl from "@rive-app/canvas/rive.wasm?url";
import wasmFallbackUrl from "@rive-app/canvas/rive_fallback.wasm?url";

RuntimeLoader.setWasmUrl(wasmUrl);
RuntimeLoader.setWasmFallbackUrl(wasmFallbackUrl);

/** Rive colours are 0xAARRGGBB numbers. */
export const riveColor = (hex: string) => 0xff000000 + parseInt(hex.slice(1), 16);

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
