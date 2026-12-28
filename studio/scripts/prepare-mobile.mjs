import {cp,mkdir,readdir,rm} from "node:fs/promises";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"../.."),dest=resolve(root,"mobile-www");
await rm(dest,{recursive:true,force:true});await mkdir(dest,{recursive:true});
for(const name of await readdir(root)){if(/\.(html|css|js)$/.test(name)||name==="feed.json"||name==="assets"||name==="studio-dist")await cp(resolve(root,name),resolve(dest,name),{recursive:true})}
console.log("Capacitor webDir preparado em mobile-www.");
