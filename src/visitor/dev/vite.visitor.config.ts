import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/*
  Visitor-only dev config. Lives inside src/visitor so the root vite.config.ts,
  package.json and index.html stay untouched.
*/

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");

export default defineConfig({
  root: repoRoot,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(repoRoot, "src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5180,
    strictPort: false,
    allowedHosts: true,
    fs: {
      allow: [repoRoot],
    },
  },
});
