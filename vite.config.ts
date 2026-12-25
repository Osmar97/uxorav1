import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

const admin = process.env.ADMIN === "1";

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  // Relative addresses; scripts/prerender.mjs makes them absolute for the real site.
  base: "./",
  publicDir: admin ? false : "public",
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    // The admin page is a build of its own, for its own Worker. The preview has it beside the pages.
    ...(admin && { outDir: "dist-admin", rollupOptions: { input: "admin.html" } }),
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
