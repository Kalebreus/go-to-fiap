import http from "node:http";
import {initializeApp,applicationDefault} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
const cfg=process.env;
const port=Number(cfg.PORT||8080),origin=cfg.ALLOWED_ORIGIN;
if(!origin||!cfg.FIREBASE_PROJECT_ID)throw Error("Configure ALLOWED_ORIGIN e FIREBASE_PROJECT_ID.");
initializeApp({credential:applicationDefault(),projectId:cfg.FIREBASE_PROJECT_ID});
const rates=new Map();
function json(res,status,body){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(body))}
async function read(req,limit){const parts=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>limit)throw Object.assign(Error("Payload excede o limite"),{status:413});parts.push(chunk)}return Buffer.concat(parts)}
function quota(uid){const now=Date.now();for(const [k,v] of rates)if(v.until<now)rates.delete(k);const rate=rates.get(uid)||{n:0,until:now+60000};rate.n++;rates.set(uid,rate);return rate.n<=12}
const server=http.createServer(async(req,res)=>{
 if(req.headers.origin===origin){res.setHeader("Access-Control-Allow-Origin",origin);res.setHeader("Vary","Origin");res.setHeader("Access-Control-Allow-Headers","Authorization, Content-Type");res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS")}
 if(req.method==="OPTIONS"){res.writeHead(req.headers.origin===origin?204:403);return res.end()}
 if(req.method==="GET"&&req.url==="/health")return json(res,200,{ok:true});
 if(req.method!=="POST"||!["/api/voice","/api/transcribe"].includes(req.url))return json(res,404,{error:"Not found"});
 if(req.headers.origin&&req.headers.origin!==origin)return json(res,403,{error:"Origin not allowed"});
 let user;try{const auth=req.headers.authorization||"";if(!auth.startsWith("Bearer "))throw Error("token");user=await getAuth().verifyIdToken(auth.slice(7))}catch{return json(res,401,{error:"Autenticação necessária"})}
 if(!quota(user.uid))return json(res,429,{error:"Aguarde um minuto antes de tentar novamente."});
 try{
  if(req.url==="/api/voice"){
   if(!cfg.ELEVENLABS_API_KEY||!cfg.ELEVENLABS_VOICE_ID)return json(res,503,{error:"Voz em nuvem não configurada"});
   const {text}=JSON.parse((await read(req,12000)).toString());if(typeof text!=="string"||!text.trim()||text.length>1200)return json(res,400,{error:"Texto inválido"});
   const result=await fetch("https://api.elevenlabs.io/v1/text-to-speech/"+encodeURIComponent(cfg.ELEVENLABS_VOICE_ID),{method:"POST",headers:{"xi-api-key":cfg.ELEVENLABS_API_KEY,"Content-Type":"application/json",Accept:"audio/mpeg"},body:JSON.stringify({text,model_id:cfg.ELEVENLABS_MODEL_ID||"eleven_multilingual_v2",voice_settings:{stability:.38,similarity_boost:.78,style:.21,use_speaker_boost:true}}),signal:AbortSignal.timeout(45000)});
   if(!result.ok)return json(res,502,{error:"Provedor de voz indisponível"});const audio=Buffer.from(await result.arrayBuffer());res.writeHead(200,{"Content-Type":"audio/mpeg","Content-Length":audio.length,"Cache-Control":"no-store"});return res.end(audio);
  }
  if(!cfg.OPENAI_API_KEY)return json(res,503,{error:"Transcrição não configurada"});
  const body=await read(req,12*1024*1024),contentType=req.headers["content-type"]||"";if(!contentType.startsWith("multipart/form-data"))return json(res,400,{error:"Envie um arquivo de áudio"});
  const input=await new Request("http://localhost",{method:"POST",headers:{"content-type":contentType},body}).formData(),file=input.get("audio");if(!(file instanceof File)||!file.size||!file.type.startsWith("audio/"))return json(res,400,{error:"Arquivo inválido"});
  const form=new FormData();form.append("file",file,file.name||"pergunta.webm");form.append("model",cfg.OPENAI_TRANSCRIPTION_MODEL||"whisper-1");form.append("language","pt");
  const result=await fetch("https://api.openai.com/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+cfg.OPENAI_API_KEY},body:form,signal:AbortSignal.timeout(60000)});
  if(!result.ok)return json(res,502,{error:"Provedor de transcrição indisponível"});const data=await result.json();return json(res,200,{text:String(data.text||"").slice(0,500)});
 }catch(e){return json(res,e.status||400,{error:"Não foi possível processar o pedido."})}
});
server.requestTimeout=90000;server.listen(port,()=>console.log("Clever Dolphin voice API pronta na porta "+port));
