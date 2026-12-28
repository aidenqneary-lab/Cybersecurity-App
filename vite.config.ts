/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import { classApi } from "./server/node";

/** Online classes while developing: answers /api/ and saves to .data/classes.sqlite. */
const classes = (): Plugin => ({
  name: "class-api",
  configureServer: (server) => void server.middlewares.use(classApi()),
  configurePreviewServer: (server) => void server.middlewares.use(classApi()),
});

export default defineConfig({
  // Relative asset paths so the build can be served from any folder or link.
  base: "./",
  plugins: [react(), tailwindcss(), classes()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  test: { dir: import.meta.dirname, include: ["client/src/**/*.test.ts", "server/**/*.test.ts"] },
  server: {
    port: 3000,
    strictPort: false, // Will find next available port if 3000 is busy
    host: true,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
