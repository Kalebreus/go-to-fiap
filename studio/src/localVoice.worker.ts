// Experimental on-device voice. The model and Portuguese voice weights are
// downloaded only after the user explicitly enables local synthesis.
import {KokoroTTS} from "kokoro-js";
import {phonemize} from "phonemizer";
const ctx=self as unknown as {onmessage:((e:MessageEvent<{id:number;text:string}>)=>void)|null;postMessage:(m:unknown,transfer?:Transferable[])=>void};
let engine:Promise<KokoroTTS>|null=null;
function wav(parts:Float32Array[]){
 const length=parts.reduce((n,p)=>n+p.length,0)+Math.max(0,parts.length-1)*2400;
 const buffer=new ArrayBuffer(44+length*2),view=new DataView(buffer);
 function str(at:number,v:string){for(let i=0;i<v.length;i++)view.setUint8(at+i,v.charCodeAt(i))}
 str(0,"RIFF");view.setUint32(4,36+length*2,true);str(8,"WAVE");str(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,24000,true);view.setUint32(28,48000,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,"data");view.setUint32(40,length*2,true);
 let at=44;parts.forEach(p=>{for(const x of p){view.setInt16(at,Math.max(-1,Math.min(1,x))*32767,true);at+=2}at+=4800});return buffer;
}
ctx.onmessage=async e=>{
 const {id,text}=e.data;
 try{
  if(!engine)engine=KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm",progress_callback:(p:any)=>{if(p.status==="progress")ctx.postMessage({id,type:"progress",progress:p.progress||0})}}).catch(err=>{engine=null;throw err});
  const model=await engine;
  const chunks=text.trim().match(/[^.!?\n]+[.!?\n]*/g)||[text];const parts:Float32Array[]=[];
  for(const line of chunks){
   for(const segment of line.match(/.{1,180}(?:\s|$)|.{1,180}/g)||[]){if(!segment.trim())continue;const phones=(await phonemize(segment,"pt-br")).join(" ");const {input_ids}=model.tokenizer(phones,{truncation:true});const audio=await model.generate_from_ids(input_ids,{voice:"pf_dora" as never,speed:.96});parts.push(new Float32Array(audio.audio));}
  }
  if(!parts.length)throw Error("No generated audio");
  const buffer=wav(parts);ctx.postMessage({id,type:"audio",buffer},[buffer]);
 }catch(e){ctx.postMessage({id,type:"error",message:e instanceof Error?e.message:"Síntese indisponível"})}
};
