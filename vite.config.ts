import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

const rootDir = import.meta.dirname ?? process.cwd();

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(rootDir, "./src") },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: [".freebuff.site", ".agent37.app", "localhost"],
  },
});
