import type {Bridge,Snapshot} from "./types";
export const bridge=():Bridge=>{
 const value=window.CleverMarinaBridge;
 if(!value)throw new Error("O conteúdo da plataforma ainda está sendo carregado.");
 return value;
};
export function initial():Snapshot {return bridge().snapshot()}
