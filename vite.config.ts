import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { database } from "./src/content/database";

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  // Relative addresses; scripts/prerender.mjs makes them absolute for the real site.
  base: "./",
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    // The admin page needs the database. Without one it only exists in the preview.
    ...((process.env.PREVIEW === "1" || database.url) && !isSsrBuild && { rollupOptions: { input: ["index.html", "admin.html"] } }),
  },
  server: {
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
