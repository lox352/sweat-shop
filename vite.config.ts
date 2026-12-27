import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import { livePatterns } from "./scripts/live-patterns.mjs";

export default defineConfig({
  // Developing, patterns come from the designs as they are in hand: see scripts/live-patterns.mjs.
  plugins: [react(), livePatterns()],
  // Served from a project page, so assets resolve under the repository name.
  base: "/sweat-shop/",
  build: {
    /*
     * Raw sizes, which say little: three.js is most of a
     * megabyte raw and a fifth of that over the wire. What a phone fetches is
     * held to budgets, gzipped, by scripts/budgets.mjs.
     */
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // The yarns are named for what they are, for their budget: by their file they would be another index.
        chunkFileNames: ({ facadeModuleId }) => (facadeModuleId?.endsWith("/pattern/yarns/index.ts") ? "assets/yarns-[hash].js" : "assets/[name]-[hash].js"),
      },
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
    /*
     * Many tests knit a whole sweater, which is seconds of work, and on a
     * slow day of the machine that checks a change it is half as long again.
     * The five seconds a test has by default is no measure of those: this is
     * for one that has hung.
     */
    testTimeout: 30_000,
  },
});
