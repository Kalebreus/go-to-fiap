/* Local encrypted vault. Neither password nor unwrapped key is persisted or sent.
   Ciphertexts use AES-GCM with independent 96-bit random nonces and authenticated
   metadata; PBKDF2-SHA-256 (600k iterations) derives a non-extractable AES-256 key.
   IndexedDB is the canonical transactional store. A ciphertext-only localStorage
   mirror is best-effort recovery, not a source of concurrent writes. */
const VAULT_ID="clever-dolphin-vault-v1", VAULT_MARKER="clever-dolphin-vault-enabled-v1", VAULT_ITERATIONS=600000;
const VAULT_SESSION="clever-dolphin-auth-session-v1",VAULT_SESSION_WRAP="clever-dolphin-vault-session-wrap-v1";
const VaultCrypto=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 const b64=bytes=>{let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)};
 const from64=s=>{if(typeof s!=="string"||s.length>32000000||s.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error("invalid envelope");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
 function valid(e){
  return e&&e.format===VAULT_ID&&e.iterations===VAULT_ITERATIONS&&Number.isSafeInteger(e.revision)&&e.revision>=1&&typeof e.salt==="string"&&e.salt.length===24&&typeof e.iv==="string"&&e.iv.length===16&&typeof e.data==="string"&&e.data.length>=24&&e.data.length<=32000000;
 }
 function aad(e){return enc.encode(JSON.stringify([e.format,e.iterations,e.salt,e.revision]))}
 const importAES=bytes=>crypto.subtle.importKey("raw",bytes,{name:"AES-GCM"},false,["encrypt","decrypt"]);
 async function deriveBytes(password,salt){
  if(!crypto?.subtle||!window.isSecureContext)throw Error("crypto unavailable");
  const bytes=enc.encode(password);try{
   const base=await crypto.subtle.importKey("raw",bytes,"PBKDF2",false,["deriveBits"]);
   return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:VAULT_ITERATIONS},base,256));
  }finally{bytes.fill(0)}
 }
 async function derive(password,salt){const bytes=await deriveBytes(password,salt);try{return await importAES(bytes)}finally{bytes.fill(0)}}
 function newSession(){return {id:b64(crypto.getRandomValues(new Uint8Array(16))),token:b64(crypto.getRandomValues(new Uint8Array(32))),timestamp:Date.now()}}
 function validSession(s){try{return !!s&&typeof s.id==="string"&&s.id.length===24&&from64(s.id).length===16&&typeof s.token==="string"&&s.token.length===44&&from64(s.token).length===32&&Number.isSafeInteger(s.timestamp)&&s.timestamp>0}catch{return false}}
 const sessionAAD=(id,salt)=>enc.encode(JSON.stringify([VAULT_ID,"session-v1",id,salt]));
 async function sessionKey(s){if(!validSession(s))throw Error("invalid session");const bytes=from64(s.token);try{return await importAES(bytes)}finally{bytes.fill(0)}}
 async function wrap(bytes,salt,session){
  const iv=crypto.getRandomValues(new Uint8Array(12)),key=await sessionKey(session),salt64=b64(salt);
  const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:sessionAAD(session.id,salt64),tagLength:128},key,bytes);
  return {format:"session-v1",id:session.id,salt:salt64,iv:b64(iv),data:b64(new Uint8Array(data))};
 }
 async function resume(session,w,e){
  if(!valid(e)||!validSession(session)||!w||w.format!=="session-v1"||w.id!==session.id||w.salt!==e.salt||typeof w.iv!=="string"||w.iv.length!==16||typeof w.data!=="string"||w.data.length!==64)throw Error("invalid session");
  const iv=from64(w.iv);if(iv.length!==12)throw Error("invalid session");
  const wrappingKey=await sessionKey(session);
  const bytes=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:sessionAAD(w.id,w.salt),tagLength:128},wrappingKey,from64(w.data)));
  try{if(bytes.length!==32)throw Error("invalid session");const key=await importAES(bytes);return {key,salt:from64(e.salt),payload:await decrypt(key,e)}}finally{bytes.fill(0)}
 }
 async function seal(key,salt,revision,payload){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const e={format:VAULT_ID,iterations:VAULT_ITERATIONS,salt:b64(salt),revision,iv:b64(iv),data:""};
  const bytes=enc.encode(JSON.stringify(payload));
  try{e.data=b64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(e),tagLength:128},key,bytes)));return e}
  finally{bytes.fill(0)}
 }
 async function decrypt(key,e){
  if(!valid(e))throw Error("invalid envelope");
  const iv=from64(e.iv),salt=from64(e.salt);if(iv.length!==12||salt.length!==16)throw Error("invalid envelope");
  const bytes=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad(e),tagLength:128},key,from64(e.data)));
  try{return JSON.parse(dec.decode(bytes))}finally{bytes.fill(0)}
 }
 async function open(password,e,session=null){
  if(!valid(e))throw Error("invalid envelope");const salt=from64(e.salt);if(salt.length!==16)throw Error("invalid salt");
  const bytes=await deriveBytes(password,salt);try{
   const key=await importAES(bytes),payload=await decrypt(key,e);
   return {key,salt,payload,wrapped:session?await wrap(bytes,salt,session):null};
  }finally{bytes.fill(0)}
 }
 async function create(password,payload,session=null){
  const salt=crypto.getRandomValues(new Uint8Array(16)),bytes=await deriveBytes(password,salt);
  try{const key=await importAES(bytes),envelope=await seal(key,salt,1,payload);await decrypt(key,envelope);return {key,salt,envelope,wrapped:session?await wrap(bytes,salt,session):null}}finally{bytes.fill(0)}
 }
 return Object.freeze({valid,derive,seal,decrypt,open,create,newSession,validSession,resume});
})();
let vaultMode="locked",vaultKey=null,vaultSalt=null,vaultRecord=null,vaultCanonicalRevision=0,vaultQueue=Promise.resolve(true),vaultWaiting=0,vaultFailed=false,vaultGateBusy=false,vaultLegacy=null,vaultLastPayload="",vaultSessionLimited=false;
const vaultT=s=>window.CDLanguage?.tr(s)||s;
function vaultReadLS(key){try{return localStorage.getItem(key)}catch{return null}}
function vaultParse(raw){try{return typeof raw==="string"?JSON.parse(raw):raw}catch{return null}}
function vaultMirror(record){
 try{localStorage.setItem(VAULT_ID,JSON.stringify(record));localStorage.setItem(VAULT_MARKER,"1")}catch{try{localStorage.setItem(VAULT_MARKER,"1")}catch{}}
}
async function vaultReadDB(key=VAULT_ID){
 const db=await progressDB();if(!db)return {available:false,value:null};
 return new Promise(resolve=>{try{const req=db.transaction("progress","readonly").objectStore("progress").get(key);req.onsuccess=()=>resolve({available:true,value:req.result??null});req.onerror=()=>resolve({available:false,value:null})}catch{resolve({available:false,value:null})}});
}
/* The random session token exists only in this tab's sessionStorage. The database
   stores a wrapped (encrypted) key, never the token or clear key. One resumable
   session per browser, so abandoned tabs cannot accumulate wrapped keys. */
function vaultSessionSupported(){try{const k=VAULT_SESSION+"-probe";sessionStorage.setItem(k,"1");const ok=sessionStorage.getItem(k)==="1";sessionStorage.removeItem(k);return ok}catch{return false}}
function vaultReadSession(){try{const s=vaultParse(sessionStorage.getItem(VAULT_SESSION));return VaultCrypto.validSession(s)?s:null}catch{return null}}
function vaultNewSession(){vaultSessionLimited=!vaultSessionSupported();return vaultSessionLimited?null:VaultCrypto.newSession()}
async function vaultSessionWrite(w){
 const db=await progressDB();if(!db)throw Error("storage unavailable");
 return new Promise((resolve,reject)=>{try{const tx=db.transaction("progress","readwrite");tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(Error("storage unavailable"));tx.objectStore("progress").put(w,VAULT_SESSION_WRAP)}catch(e){reject(e)}});
}
async function vaultSessionDelete(id){
 if(!id)return;const db=await progressDB();if(!db)return;
 await new Promise(resolve=>{try{const tx=db.transaction("progress","readwrite"),store=tx.objectStore("progress"),req=store.get(VAULT_SESSION_WRAP);tx.oncomplete=tx.onabort=tx.onerror=()=>resolve();req.onsuccess=()=>{if(req.result?.id===id)store.delete(VAULT_SESSION_WRAP)}}catch{resolve()}});
}
async function vaultForgetSession(){const old=vaultReadSession();try{sessionStorage.removeItem(VAULT_SESSION)}catch{};try{await vaultSessionDelete(old?.id)}catch{}}
async function vaultRememberSession(session,wrapped){
 if(!session||!wrapped){vaultSessionLimited=true;await vaultForgetSession();return false}
 try{await vaultSessionWrite(wrapped);sessionStorage.setItem(VAULT_SESSION,JSON.stringify(session));if(vaultReadSession()?.id!==session.id)throw Error("storage unavailable");vaultSessionLimited=false;return true}
 catch{vaultSessionLimited=true;try{sessionStorage.removeItem(VAULT_SESSION)}catch{};try{await vaultSessionDelete(session.id)}catch{};return false}
}
async function vaultAcceptOpened(opened){
 if(!vaultValidPayload(opened.payload))throw Error("invalid data");
 if(vaultCanonicalRevision!==vaultRecord.revision){await vaultCommit(vaultRecord,vaultCanonicalRevision);vaultCanonicalRevision=vaultRecord.revision}
 vaultUsePayload(opened.payload);vaultKey=opened.key;vaultSalt=opened.salt;
}
async function vaultTrySession(){
 vaultSessionLimited=!vaultSessionSupported();if(vaultSessionLimited)return false;
 const session=vaultReadSession();if(!session){await vaultForgetSession();return false}
 try{const w=await vaultReadDB(VAULT_SESSION_WRAP);if(!w.available)throw Error("storage unavailable");
  await vaultAcceptOpened(await VaultCrypto.resume(session,w.value,vaultRecord));
  vaultMode="unlocked";vaultFailed=false;vaultLastPayload=vaultSnapshot();return true;
 }catch{await vaultForgetSession();return false}
}
/* Compare-and-swap protects against two unlocked tabs overwriting each other.
   The legacy IndexedDB copy is removed in the SAME transaction as initial sealing. */
async function vaultCommit(record,expected,eraseLegacy=false){
 const db=await progressDB();if(!db)throw Error("storage unavailable");
 await new Promise((resolve,reject)=>{
  try{
   const tx=db.transaction("progress","readwrite"),store=tx.objectStore("progress"),req=store.get(VAULT_ID);
   let conflict=false;
   tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(Error(conflict?"conflict":"storage unavailable"));
   req.onsuccess=()=>{const old=req.result;const revision=old?.revision||0;if(revision!==expected){conflict=true;tx.abort();return}
    store.put(record,VAULT_ID);if(eraseLegacy)store.delete("state");
   };
  }catch(e){reject(e)}
 });
 vaultMirror(record);
}
function vaultRemoveLegacyLocal(){
 // Only known Clever Dolphin legacy keys. Never clear all browser data.
 try{for(const k of [KEY,PROFILE_KEY,USAGE_KEY])localStorage.removeItem(k)}catch{}
}
function vaultStatusText(){
 if(vaultMode==="guest")return "Modo visitante: progresso não salvo.";
 if(vaultWaiting)return "Criptografando e salvando…";
 if(vaultMode==="unlocked"&&!vaultFailed)return vaultSessionLimited?"Progresso criptografado. Sessão temporária indisponível; a senha será pedida após recarregar.":"Progresso salvo e criptografado.";
 if(vaultFailed)return "Não foi possível salvar. Exporte um backup criptografado.";
 return "Dados protegidos. Cofre bloqueado.";
}
function vaultUpdateStatus(){
 const saved=vaultMode==="unlocked"&&!vaultFailed&&!vaultWaiting;
 progressAvailable=saved;
 for(const el of document.querySelectorAll("[data-save-status]")){el.textContent=vaultT(vaultStatusText());el.classList.toggle("save-warning",!saved)}
 const button=document.getElementById("securityBtn");
 if(button){button.textContent=vaultT(vaultMode==="unlocked"?"Bloquear dados":vaultMode==="guest"?"Proteger dados":"Segurança");button.setAttribute("aria-label",button.textContent)}
 const status=document.getElementById("securityState");if(status)status.textContent=vaultT(vaultStatusText());
}
function vaultPayload(){return {version:1,state,profile:privateProfile,usage:profileUsage}}
function vaultSnapshot(){return JSON.stringify(vaultPayload())}
function vaultValidPayload(p){
 const s=p?.state,u=p?.usage;
 return p?.version===1&&s&&typeof s==="object"&&!Array.isArray(s)&&Array.isArray(s.attempts)&&Array.isArray(s.history)&&s.done&&typeof s.done==="object"&&!Array.isArray(s.done)&&p.profile&&typeof p.profile==="object"&&u&&typeof u==="object"&&typeof u.firstSeen==="string"&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(u.firstSeen)&&Number.isFinite(u.seconds)&&u.seconds>=0;
}
function vaultUsePayload(p){
 if(!vaultValidPayload(p))throw Error("invalid data");
 state={...emptyState(),...p.state};privateProfile=cleanProfile(p.profile);
 profileUsage={firstSeen:p.usage.firstSeen,seconds:p.usage.seconds};
}
async function vaultLoadLegacy(){
 const localRaw=vaultReadLS(KEY),profileRaw=vaultReadLS(PROFILE_KEY),usageRaw=vaultReadLS(USAGE_KEY);
 const b=await vaultReadDB("state"),raw=vaultParse(localRaw),recovered=vaultParse(b.value);
 const isState=v=>v&&typeof v==="object"&&!Array.isArray(v)&&Array.isArray(v.attempts)&&v.done&&typeof v.done==="object";
 const latest=[raw,recovered].filter(isState).sort((a,b)=>Number(b.updated||0)-Number(a.updated||0))[0];
 const valid=latest||(!localRaw&&!b.value);
 const p=vaultParse(profileRaw),u=vaultParse(usageRaw);
 const usage={firstSeen:typeof u?.firstSeen==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(u.firstSeen)?u.firstSeen:profileDateKey(Date.now()),seconds:Number.isFinite(u?.seconds)&&u.seconds>=0?u.seconds:0};
 const hasLegacy=!!(localRaw||profileRaw||usageRaw||b.value);
 return {hasLegacy,available:b.available,invalid:!valid||(profileRaw&&!p)||(usageRaw&&!u),localRaw,profileRaw,usageRaw,backupRaw:b.value,payload:{version:1,state:latest?{...emptyState(),...latest}:emptyState(),profile:cleanProfile(p),usage}};
}
async function vaultLegacyUnchanged(old){
 if(!old)return true;
 if(vaultReadLS(KEY)!==old.localRaw||vaultReadLS(PROFILE_KEY)!==old.profileRaw||vaultReadLS(USAGE_KEY)!==old.usageRaw)return false;
 const b=await vaultReadDB("state");return b.available&&JSON.stringify(b.value)===JSON.stringify(old.backupRaw);
}
function vaultSave(){
 if(vaultMode!=="unlocked"||!vaultKey){vaultUpdateStatus();return Promise.resolve(false)}
 // Snapshot synchronously, then coalesce repeated writes. No plaintext is written.
 const json=vaultSnapshot();if(json===vaultLastPayload&&!vaultFailed)return vaultQueue;
 vaultLastPayload=json;vaultWaiting++;vaultUpdateStatus();
 vaultQueue=vaultQueue.catch(()=>false).then(async()=>{
  if(vaultMode!=="unlocked"||!vaultKey)return false;
  try{
   const record=await VaultCrypto.seal(vaultKey,vaultSalt,vaultCanonicalRevision+1,JSON.parse(json));
   await vaultCommit(record,vaultCanonicalRevision);
   vaultRecord=record;vaultCanonicalRevision=record.revision;vaultFailed=false;return true;
  }catch(e){vaultFailed=true;if(e?.message==="conflict"){vaultMode="conflict";void vaultForgetSession();setToast("Outra janela alterou o cofre. Reabra para evitar perda de dados.")}return false}
 }).finally(()=>{vaultWaiting=Math.max(0,vaultWaiting-1);vaultUpdateStatus()});
 return vaultQueue;
}
function vaultCloseGate(){const d=document.getElementById("vaultDialog");if(d?.open)d.close();if(d)d.innerHTML=""}
function vaultGateError(message){const el=document.getElementById("vaultError");if(el)el.textContent=vaultT(message)}
function vaultSetBusy(b){vaultGateBusy=b;const d=document.getElementById("vaultDialog");if(d)for(const el of d.querySelectorAll("button,input"))el.disabled=b;const status=document.getElementById("vaultBusy");if(status)status.hidden=!b}
function vaultGate(kind,opts={}){
 if(typeof funnelBusy!=="undefined"&&funnelBusy)return;
 const dialog=document.getElementById("vaultDialog");
 const setup=kind==="setup",unlock=kind==="unlock",restore=kind==="restore";
 const lang=window.CDLanguage?.en?"pt-BR":"en";
 const title=setup?"Proteja seus estudos":unlock?"Desbloqueie seus estudos":restore?"Restaurar backup criptografado":"Cofre indisponível";
 const message=setup?(opts.legacy?"Seus dados existentes serão criptografados sem apagar seu progresso.":"Crie uma senha para salvar seu progresso e perfil com segurança."):unlock?"Digite a senha do seu cofre neste dispositivo.":restore?"Selecione o backup e informe a senha usada para criptografá-lo.":"Não foi possível acessar a cópia protegida. Seus dados não serão substituídos.";
 dialog.innerHTML='<section class="vault-card"><div class="row between"><img src="./assets/clever-dolphin.svg" width="48" height="48" alt=""><button class="btn mini outline" type="button" id="vaultLanguage" data-no-translate>'+ (lang==="en"?"English":"Português")+'</button></div><h1>'+title+'</h1><p>'+message+'</p>'+
 (vaultSessionLimited?'<p class="small muted" role="status">Sessão temporária indisponível. Digite a senha após recarregar.</p>':"")+(setup&&opts.legacy?'<p class="small muted">Feche outras abas do Clever Dolphin antes de criar o cofre.</p>':"")+(setup||unlock||restore?'<form id="vaultForm" autocomplete="off">'+(restore?'<label for="vaultFile">Arquivo de backup</label><input id="vaultFile" type="file" accept=".json,application/json" required>':'')+
 '<label for="vaultPassword">Senha de proteção</label><input id="vaultPassword" name="vaultPassword" type="password" '+(setup?'autocomplete="new-password" minlength="12" maxlength="256"':'autocomplete="current-password" maxlength="256"')+' required aria-describedby="vaultHint">'+
 (setup?'<p id="vaultHint" class="small muted">Use pelo menos 12 caracteres. Prefira uma frase longa e exclusiva.</p><label for="vaultConfirm">Confirme a senha</label><input id="vaultConfirm" type="password" autocomplete="new-password" minlength="12" maxlength="256" required>':'<p id="vaultHint" class="small muted">A senha não é enviada a nenhum servidor.</p>')+
 '<p class="small muted">Guarde sua senha. Não existe recuperação de senha neste cofre local.</p><p id="vaultError" role="alert" class="vault-error"></p><p id="vaultBusy" hidden role="status">Protegendo os dados…</p><button type="submit" class="btn primary">'+(setup?"Criar cofre seguro":unlock?"Desbloquear":"Restaurar")+'</button></form>':'<p id="vaultError" role="alert" class="vault-error"></p><button id="vaultRetry" class="btn primary" type="button">Tentar novamente</button>')+
 (setup&&!opts.legacy?'<button type="button" id="vaultGuest" class="btn outline">Estudar sem salvar</button><p class="small muted">Modo visitante: suas atividades não serão salvas ao fechar o app.</p>':'')+
 (setup&&!opts.legacy&&!opts.running?'<button type="button" id="vaultRestore" class="btn outline">Tenho um backup criptografado</button>':'')+
 (opts.running||restore?'<button type="button" id="vaultCancel" class="btn outline">Cancelar</button>':'')+
 '<ul class="short-list small muted"><li>Criptografia AES-256-GCM no dispositivo.</li><li>Funciona sem internet após a instalação.</li><li>Não é uma conta online. Protege os dados enquanto o cofre estiver bloqueado.</li></ul></section>';
 dialog.oncancel=e=>e.preventDefault();if(!dialog.open)dialog.showModal();
 document.getElementById("vaultLanguage").onclick=()=>{if(opts.running){setToast("Altere o idioma após fechar esta janela.");return}const u=new URL(location.href);u.searchParams.set("lang",lang);location.assign(u.href)};
 const form=document.getElementById("vaultForm");
 if(form)form.onsubmit=async e=>{
  e.preventDefault();if(vaultGateBusy)return;
  const input=document.getElementById("vaultPassword"),confirmInput=document.getElementById("vaultConfirm");
  let password=input.value;
  if(setup&&(password.length<12||password!==confirmInput.value)){vaultGateError("Use uma senha de pelo menos 12 caracteres e confirme corretamente.");return}
  const restoreFile=restore?document.getElementById("vaultFile").files?.[0]:null;
  vaultSetBusy(true);vaultGateError("");
  try{
   if(!window.isSecureContext||!crypto?.subtle)throw Error("crypto unavailable");
   const session=vaultNewSession();let wrapped=null;
   if(unlock){
    const opened=await VaultCrypto.open(password,vaultRecord,session);await vaultAcceptOpened(opened);wrapped=opened.wrapped;
   }else{
    if(opts.running||restore){const current=await vaultLoadLegacy();if(current.hasLegacy||!current.available||current.invalid)throw Error("conflict")}
    if(opts.running){usageCheckpoint(false);state.session=sessionSnapshot()}
    if(!opts.running&&!restore){vaultLegacy=await vaultLoadLegacy();if(vaultLegacy.invalid||!vaultLegacy.available)throw Error("storage unavailable")}
    let payload=opts.running?vaultPayload():vaultLegacy?.payload;
    if(restore){
     if(!restoreFile||restoreFile.size>24000000)throw Error("invalid backup");
     const record=JSON.parse(await restoreFile.text()),opened=await VaultCrypto.open(password,record);
     if(!vaultValidPayload(opened.payload))throw Error("invalid backup");payload=opened.payload;
    }
    if(!vaultValidPayload(payload))throw Error("invalid data");
    const created=await VaultCrypto.create(password,payload,session);wrapped=created.wrapped;
    if(!opts.running&&!restore&&!await vaultLegacyUnchanged(vaultLegacy))throw Error("conflict");
    if(opts.running||restore){const current=await vaultLoadLegacy();if(current.hasLegacy||!current.available||current.invalid)throw Error("conflict")}
    await vaultCommit(created.envelope,0,true);
    vaultRecord=created.envelope;vaultCanonicalRevision=1;vaultKey=created.key;vaultSalt=created.salt;
    vaultRemoveLegacyLocal();
    if(!opts.running)vaultUsePayload(payload);vaultLegacy=null;
   }
   await vaultRememberSession(session,wrapped);
   vaultMode="unlocked";vaultFailed=false;vaultLastPayload=vaultSnapshot();vaultCloseGate();
   if(!appStarted)finishAppStart();else{if(restore){restoreSession();seedQuestionHistory();migrateNovelSessions();funnelOnBoot()}vaultUpdateStatus();render();saveProgress(true)}
  }catch(e){
   vaultGateError(e?.message==="conflict"?"Outra janela alterou o cofre. Feche as outras janelas e reabra o app.":e?.message==="storage unavailable"?"Armazenamento indisponível. Seus dados antigos foram mantidos.":e?.message==="crypto unavailable"?"A criptografia exige um navegador seguro e atualizado.":unlock||restore?"Senha incorreta ou arquivo protegido inválido. Nada foi apagado.":"Não foi possível proteger os dados. Seus dados antigos foram mantidos.");
  }finally{password="";input.value="";if(confirmInput)confirmInput.value="";vaultSetBusy(false)}
 };
 const guest=document.getElementById("vaultGuest");if(guest)guest.onclick=()=>{if(opts.running){vaultCloseGate();return}vaultMode="guest";vaultUsePayload(vaultLegacy.payload);vaultCloseGate();finishAppStart()};
 const importBtn=document.getElementById("vaultRestore");if(importBtn)importBtn.onclick=()=>vaultGate("restore");
 const cancel=document.getElementById("vaultCancel");if(cancel)cancel.onclick=()=>opts.running||appStarted?vaultCloseGate():vaultGate("setup");
 const retry=document.getElementById("vaultRetry");if(retry)retry.onclick=()=>location.reload();
}
async function vaultBoot(){
 // Do not begin with a plaintext state when a vault already exists.
 const [canonical]=await Promise.all([vaultReadDB()]);
 const raw=vaultReadLS(VAULT_ID),mirror=vaultParse(raw),c=canonical.value;
 const records=[c,mirror].filter(VaultCrypto.valid).sort((a,b)=>b.revision-a.revision);
 if(records.length||raw||c||vaultReadLS(VAULT_MARKER)){
  if(!records.length||!canonical.available){vaultGate("error");return}
  vaultRecord=records[0];vaultCanonicalRevision=VaultCrypto.valid(c)?c.revision:0;if(await vaultTrySession()){finishAppStart();return}vaultGate("unlock");return;
 }
 vaultLegacy=await vaultLoadLegacy();if(vaultLegacy.invalid){vaultGate("error");return}if(vaultLegacy.hasLegacy){vaultSessionLimited=!vaultSessionSupported();vaultGate("setup",{legacy:true});return}
 vaultMode="guest";vaultUsePayload(vaultLegacy.payload);funnelLaunch=true;finishAppStart();
}
async function vaultLock(automatic=false){
 if(vaultMode==="guest"){vaultGate("setup",{running:true});return}
 if(vaultMode!=="unlocked"){await vaultForgetSession();location.reload();return}
 usageCheckpoint(true);saveProgress(true);
 const ok=await vaultQueue;if(!ok||vaultWaiting||vaultFailed){if(automatic||vaultWaiting||!confirm(vaultT("Há alterações não salvas. Bloquear mesmo assim? O último progresso protegido será mantido."))){setToast("Não foi possível salvar. Exporte um backup criptografado.");usageResume();return}vaultFailed=false;}
 await vaultForgetSession();vaultKey=null;vaultSalt=null;vaultLastPayload="";vaultMode="locked";appStarted=false;window.CleverMarinaUI?.unmount();main.innerHTML="";privateProfile=cleanProfile();updateProfileNav();location.reload();
}
async function vaultExport(){
 if(vaultMode!=="unlocked"&&vaultMode!=="conflict"){setToast("Proteja os dados para exportar um backup criptografado.");if(vaultMode==="guest")vaultGate("setup",{running:true});return}
 if(!confirm(vaultT("O backup criptografado contém seu progresso e perfil. Guardar o arquivo?")))return;
 try{
  const envelope=await VaultCrypto.seal(vaultKey,vaultSalt,Math.max(1,vaultCanonicalRevision),vaultPayload());
  exportText("clever-dolphin-backup-criptografado.json",JSON.stringify(envelope),"application/json");
  setToast("Backup criptografado. Guarde a senha separadamente.");
 }catch{setToast("Não foi possível exportar o backup criptografado.")}
}
window.addEventListener("beforeunload",e=>{if(vaultWaiting||vaultFailed){e.preventDefault();e.returnValue=""}});
