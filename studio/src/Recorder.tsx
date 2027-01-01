import {useEffect,useRef,useState} from "react";
import {Mic,Square,Send,Trash2} from "lucide-react";
export default function Recorder({onSend,token}:{onSend:(text:string)=>void;token?:()=>Promise<string|undefined>}){
 const [active,setActive]=useState(false),[message,setMessage]=useState(""),[transcript,setTranscript]=useState(""),[url,setUrl]=useState(""),[busy,setBusy]=useState(false),[dictate,setDictate]=useState(false);
 const rec=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),recognition=useRef<any>(null),blob=useRef<Blob|null>(null),urlRef=useRef(""),mounted=useRef(true);
 const cleanup=()=>{try{recognition.current?.stop()}catch{};if(rec.current?.state==="recording")rec.current.stop();stream.current?.getTracks().forEach(t=>t.stop());stream.current=null};
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;cleanup();if(urlRef.current)URL.revokeObjectURL(urlRef.current)}},[]);
 async function start(){
  setMessage("");setTranscript("");try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error("unsupported");
   const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current){s.getTracks().forEach(t=>t.stop());return}stream.current=s;
   const r=new MediaRecorder(s),chunks:Blob[]=[];rec.current=r;
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(!mounted.current)return;blob.current=new Blob(chunks,{type:r.mimeType});if(urlRef.current)URL.revokeObjectURL(urlRef.current);urlRef.current=URL.createObjectURL(blob.current);setUrl(urlRef.current);setActive(false)};
   r.start();setActive(true);
   if(dictate){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(R){try{const recog=new R();recog.lang=(window as any).CDLanguage?.en?"en-US":"pt-BR";recog.continuous=true;recog.interimResults=true;recog.onresult=(e:any)=>{setTranscript(Array.from(e.results as ArrayLike<any>).map((r:any)=>r[0].transcript).join(" "))};recog.onerror=()=>setMessage("O ditado não está disponível. Você pode digitar a pergunta.");recognition.current=recog;recog.start()}catch{setMessage("O ditado não pôde começar.")}}else setMessage("Este navegador não possui ditado integrado.")}
  }catch{stream.current?.getTracks().forEach(t=>t.stop());setMessage("Não consegui acessar o microfone. Confira as permissões ou digite a pergunta.")}
 }
 async function transcribe(){
  const endpoint=window.CleverStudioConfig?.backendUrl;if(!endpoint||!blob.current)return;setBusy(true);setMessage("");
  try{const id=await token?.();if(!id)throw Error("login");const f=new FormData();f.append("audio",blob.current,"pergunta."+(/mp4/.test(blob.current.type)?"mp4":"webm"));const res=await fetch(endpoint.replace(/\/$/,"")+"/api/transcribe",{method:"POST",headers:{Authorization:"Bearer "+id},body:f});if(!res.ok)throw Error("transcribe");const data=await res.json();setTranscript(data.text||"")}catch{setMessage("Não foi possível transcrever. Entre na sua conta ou digite a pergunta.")}finally{setBusy(false)}
 }
 return <div className="ms-recorder"><div className={"ms-mic-orb "+(active?"recording":"")}><Mic size={38}/></div><h3>{active?"Estou ouvindo":"Fale com a Marina"}</h3><p>Grave sua pergunta, confira o áudio e envie o texto para a professora.</p><label className="ms-check"><input type="checkbox" checked={dictate} disabled={active} onChange={e=>setDictate(e.target.checked)}/> Ativar ditado do navegador (o áudio pode ser processado pelo provedor do navegador)</label><button className="ms-primary" onClick={active?cleanup:start}>{active?<><Square size={18}/> Parar gravação</>:<><Mic size={18}/> Gravar pergunta</>}</button>{url&&<><audio controls src={url}/><button className="ms-soft" onClick={()=>{URL.revokeObjectURL(urlRef.current);urlRef.current="";setUrl("");blob.current=null;setTranscript("")}}><Trash2 size={15}/> Apagar gravação</button>{window.CleverStudioConfig?.backendUrl&&<button className="ms-soft" disabled={busy} onClick={transcribe}>{busy?"Transcrevendo…":"Transcrever áudio na nuvem"}</button>}</>}<textarea aria-label="Texto da pergunta" placeholder="Confirme ou digite sua pergunta…" value={transcript} onChange={e=>setTranscript(e.target.value)} rows={3}/><button className="ms-primary" disabled={!transcript.trim()||active} onClick={()=>onSend(transcript)}><Send size={16}/> Enviar pergunta</button>{message&&<p role="status" className="ms-note">{message}</p>}</div>
}

