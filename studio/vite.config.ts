import {defineConfig,type Plugin} from "vite";
import react from "@vitejs/plugin-react";
import {resolve} from "node:path";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {createHash} from "node:crypto";

// Build an exact app-shell inventory; only static entry dependencies are bundled
// for offline study. The optional neural voice model is intentionally not downloaded.
function offlineInventory():Plugin{
  return {
    name:"clever-offline-inventory",
    generateBundle:{order:"post",handler(_options,bundle){
      const root=resolve(import.meta.dirname,"..");
      const html=readFileSync(resolve(root,"index.html"),"utf8");
      const paths=new Set<string>(["index.html","studio-dist/studio.css"]);
      for(const match of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g))paths.add(match[1].slice(2));
      for(const file of readdirSync(resolve(root,"assets"),{recursive:true,encoding:"utf8"})){
        if(statSync(resolve(root,"assets",file)).isFile())paths.add("assets/"+file.replaceAll("\\","/"));
      }
      const seen=new Set<string>();
      function include(name:string){
        if(seen.has(name))return;seen.add(name);
        const item=bundle[name];if(!item)throw new Error("Missing offline build asset: "+name);
        paths.add("studio-dist/"+name);
        if(item.type==="chunk")for(const dep of item.imports)include(dep);
      }
      include("studio.js");
      const hash=createHash("sha256");
      for(const path of [...paths].sort()){
        const name=path.split("?")[0];
        if(name.startsWith("studio-dist/")){
          const item=bundle[name.slice("studio-dist/".length)];
          if(!item)throw new Error("Missing offline asset: "+name);
          hash.update(item.type==="chunk"?item.code:item.source);
        }else hash.update(readFileSync(resolve(root,name)));
        hash.update(path);
      }
      hash.update(readFileSync(resolve(root,"sw.js")));
      this.emitFile({type:"asset",fileName:"offline-version.js",source:"const OFFLINE_RELEASE = "+JSON.stringify(hash.digest("hex").slice(0,20))+";\nconst OFFLINE_FILES = "+JSON.stringify([...paths].sort())+";\n"});
    }}
  };
}
export default defineConfig({
  plugins:[react(),offlineInventory()],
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
