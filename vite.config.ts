import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  // Relative addresses; scripts/prerender.mjs makes them absolute for the real site.
  base: "./",
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    // The admin page has no database behind it yet, so it only exists in the preview.
    ...(process.env.PREVIEW === "1" && !isSsrBuild && { rollupOptions: { input: ["index.html", "admin.html"] } }),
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
