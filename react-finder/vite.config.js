import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// npm run dev   -> opens the Game Finder with the site's CSS and data/games.json
//                  (publicDir ".." serves the files of the Violet Vault folder).
// npm run build -> makes one file, ../js/react/finder.js, that finder.html loads.
export default defineConfig({
    plugins: [react()],
    publicDir: "..",
    build: {
        outDir: "../js/react",
        emptyOutDir: true,
        copyPublicDir: false,
        rollupOptions: {
            input: "src/main.jsx",
            output: {
                format: "iife",
                entryFileNames: "finder.js"
            }
        }
    }
});
