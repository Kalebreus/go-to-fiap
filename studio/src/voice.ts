import {useCallback,useEffect,useRef,useState} from "react";
import {asset,type Clip} from "./catalog";
import type {Answer} from "./types";
export function speechText(a:Answer){const L=(window as any).CDLanguage;if(L?.en)return [a.title,a.body,a.example&&"Example. "+L.tr(a.example),a.tip&&"Watch out. "+L.tr(a.tip)].filter(Boolean).map((x)=>L.tr(x)).join(" ").slice(0,1200);return [a.title,a.body,a.example&&"Exemplo. "+a.example,a.tip&&"Atenção. "+a.tip].filter(Boolean).join(" ").replace(/[×]/g," vezes ").replace(/[÷]/g," dividido por ").replace(/²/g," ao quadrado").replace(/%/g," por cento ").replace(/[=]/g," igual a ").slice(0,1200)}
type SpeechRequest={clip?:Clip;text?:string;token?:string};
export function useVoice(){
 const player=useRef<HTMLAudioElement|null>(null),audioContext=useRef<AudioContext|null>(null),analyzer=useRef<AnalyserNode|null>(null),data=useRef<Uint8Array<ArrayBuffer>|null>(null),worker=useRef<Worker|null>(null),pending=useRef(0),objectUrl=useRef(""),controller=useRef<AbortController|null>(null),ready=useRef(false);
 const [playing,setPlaying]=useState(false),[loading,setLoading]=useState(false),[message,setMessage]=useState(""),[progress,setProgress]=useState(0);
 function getPlayer(){
  if(!player.current){
   const a=new Audio();a.preload="auto";a.onplay=()=>{setPlaying(true);setLoading(false)};a.onpause=()=>setPlaying(false);a.onended=()=>{setPlaying(false);setProgress(1)};a.ontimeupdate=()=>setProgress(Number.isFinite(a.duration)&&a.duration?a.currentTime/a.duration:0);a.onerror=()=>{setPlaying(false);setLoading(false);setMessage("Não consegui reproduzir o áudio. Tente novamente.")};player.current=a;
  }
  return player.current;
 }
 const unlock=()=>{const p=getPlayer();p.muted=false;p.volume=1;return p;};
 const stop=useCallback(()=>{if((window as any).CDLanguage?.en)window.speechSynthesis?.cancel();pending.current++;controller.current?.abort();controller.current=null;player.current?.pause();if(worker.current&&!ready.current){worker.current.terminate();worker.current=null;}setPlaying(false);setLoading(false);setProgress(0)},[]);
 const level=useCallback(()=>{const a=analyzer.current,d=data.current;if(!a||!d)return player.current&&!player.current.paused?0.065:0;a.getByteTimeDomainData(d);let sum=0;for(const v of d)sum+=((v-128)/128)**2;return Math.sqrt(sum/d.length)},[]);
 const play=async(req:SpeechRequest,allowLocal:boolean)=>{
  stop();const current=pending.current,p=unlock();setMessage("");setProgress(0);
  if(objectUrl.current){URL.revokeObjectURL(objectUrl.current);objectUrl.current=""}
  const start=async(url:string)=>{if(current!==pending.current)return;p.src=url;p.muted=false;p.volume=1;try{await p.play()}catch{setMessage("Toque em ouvir novamente para permitir a reprodução.");setLoading(false)}};
  if((window as any).CDLanguage?.en){
   const synth=window.speechSynthesis;
   if(!synth||typeof SpeechSynthesisUtterance==="undefined"){setMessage("English narration is not supported by this browser.");return}
   const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith("en")&&v.localService);
   if(!voice){setMessage("English device voice unavailable. Enable an English text-to-speech voice in your device settings.");return}
   const line=req.text||(req.clip==="acerto"?"Well done! Let's understand why you got it right.":req.clip==="erro"?"That's okay. Let's work through it together.":"Hello! Let's learn one step at a time.");
   const u=new SpeechSynthesisUtterance((window as any).CDLanguage.tr(line));u.lang=voice.lang;u.voice=voice;u.rate=.93;
   u.onstart=()=>{if(current===pending.current)setPlaying(true)};
   u.onend=()=>{if(current===pending.current){setPlaying(false);setProgress(1)}};
   u.onerror=()=>{if(current===pending.current){setPlaying(false);setMessage("English narration could not play on this device.")}};
   synth.speak(u);return;
  }
  if(req.clip){await start(asset(req.clip+".mp3"));return}
  if(!req.text)return;
  const endpoint=window.CleverStudioConfig?.backendUrl;
  if(endpoint&&req.token){
   setLoading(true);setMessage("Preparando a voz da Marina…");try{const c=new AbortController();controller.current=c;const res=await fetch(endpoint.replace(/\/$/,"")+"/api/voice",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+req.token},body:JSON.stringify({text:req.text}),signal:c.signal});if(!res.ok)throw Error("voice");const blob=await res.blob();if(current===pending.current){objectUrl.current=URL.createObjectURL(blob);setMessage("");await start(objectUrl.current)}return}catch{if(current!==pending.current)return;setMessage("A voz online está indisponível. Você pode testar a voz neural local.")}finally{if(current===pending.current)setLoading(false)}
  }
  if(!allowLocal){setMessage("Para ouvir uma resposta nova, ative a voz neural local nas configurações.");return}
  setLoading(true);setMessage(ready.current?"Gerando voz neural local…":"Baixando o modelo neural pela primeira vez. Pode demorar.");
  if(!worker.current){worker.current=new Worker(new URL("./localVoice.worker.ts",import.meta.url),{type:"module"});worker.current.onerror=()=>{setLoading(false);setMessage("Este dispositivo não conseguiu iniciar a voz neural local.");worker.current?.terminate();worker.current=null;ready.current=false;}}
  worker.current.onmessage=e=>{if(e.data.id!==current||pending.current!==current)return;
   if(e.data.type==="progress"){setMessage("Carregando voz neural local… "+Math.round(e.data.progress)+"%");return}
   if(e.data.type==="error"){setLoading(false);setMessage("A síntese neural local falhou neste dispositivo. Use as aulas narradas.");return}
   if(e.data.type==="audio"){ready.current=true;objectUrl.current=URL.createObjectURL(new Blob([e.data.buffer],{type:"audio/wav"}));setMessage("Voz neural local");void start(objectUrl.current)}
  };
  worker.current.postMessage({id:current,text:req.text});
 };
 useEffect(()=>()=>{if((window as any).CDLanguage?.en)window.speechSynthesis?.cancel();pending.current++;controller.current?.abort();player.current?.pause();worker.current?.terminate();if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);void audioContext.current?.close().catch(()=>{})},[]);
 return {playing,loading,message,progress,play,stop,level};
}
