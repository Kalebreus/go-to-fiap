import {useEffect,useState} from "react";
import type {User,Auth} from "firebase/auth";
export function useAccount(){
 const [user,setUser]=useState<User|null>(null),[error,setError]=useState(""),[auth,setAuth]=useState<Auth|null>(null),[busy,setBusy]=useState(false);
 const config=window.CleverStudioConfig?.firebase;
 useEffect(()=>{if(!config)return;let alive=true,unsubscribe=()=>{};void(async()=>{try{
  const [{initializeApp,getApps,getApp},{getAuth,onAuthStateChanged}]=await Promise.all([import("firebase/app"),import("firebase/auth")]);if(!alive)return;
  const app=getApps().find(a=>a.name==="clever-studio")?getApp("clever-studio"):initializeApp(config,"clever-studio");
  const instance=getAuth(app);setAuth(instance);unsubscribe=onAuthStateChanged(instance,setUser);
 }catch{if(alive)setError("Não foi possível inicializar o acesso.")}})();return()=>{alive=false;unsubscribe()}},[config]);
 async function submit(mode:"login"|"signup"|"google"|"logout",email="",password=""){
  if(!auth){setError("O acesso em nuvem ainda não está configurado.");return}setBusy(true);setError("");
  try{const m=await import("firebase/auth");if(mode==="login")await m.signInWithEmailAndPassword(auth,email,password);else if(mode==="signup")await m.createUserWithEmailAndPassword(auth,email,password);else if(mode==="google")await m.signInWithPopup(auth,new m.GoogleAuthProvider());else await m.signOut(auth)}
  catch{setError("Não foi possível concluir o acesso. Confira as informações e tente novamente.")}finally{setBusy(false)}
 }
 return {user,busy,error,configured:!!config,submit};
}
