import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {resolve} from "node:path";
export default defineConfig({
  plugins:[react()],
  base:"./",
  publicDir:false,
  worker:{format:"es"},
  build:{
    outDir:"../studio-dist",
    emptyOutDir:true,
    cssCodeSplit:false,
    rollupOptions:{
      input:resolve(import.meta.dirname,"src/main.tsx"),
      output:{
        entryFileNames:"studio.js",
        chunkFileNames:"chunks/[name]-[hash].js",
        assetFileNames:info=>info.names?.some(n=>n.endsWith(".css"))?"studio.css":"assets/[name]-[hash][extname]"
      }
    }
  }
});
