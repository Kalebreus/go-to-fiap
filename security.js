/* Local encrypted vault. The password and derived key are never persisted or sent.
   Ciphertexts use AES-GCM with independent 96-bit random nonces and authenticated
   metadata; PBKDF2-SHA-256 (600k iterations) derives a non-extractable AES-256 key.
   IndexedDB is the canonical transactional store. A ciphertext-only localStorage
   mirror is best-effort recovery, not a source of concurrent writes. */
const VAULT_ID="clever-dolphin-vault-v1", VAULT_MARKER="clever-dolphin-vault-enabled-v1", VAULT_ITERATIONS=600000;
const VaultCrypto=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 const b64=bytes=>{let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)};
 const from64=s=>{if(typeof s!=="string"||s.length>32000000||s.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error("invalid envelope");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
 function valid(e){
  return e&&e.format===VAULT_ID&&e.iterations===VAULT_ITERATIONS&&Number.isSafeInteger(e.revision)&&e.revision>=1&&typeof e.salt==="string"&&e.salt.length===24&&typeof e.iv==="string"&&e.iv.length===16&&typeof e.data==="string"&&e.data.length>=24&&e.data.length<=32000000;
 }
 function aad(e){return enc.encode(JSON.stringify([e.format,e.iterations,e.salt,e.revision]))}
 async function derive(password,salt){
  if(!crypto?.subtle||!window.isSecureContext)throw Error("crypto unavailable");
  const bytes=enc.encode(password);try{
   const base=await crypto.subtle.importKey("raw",bytes,"PBKDF2",false,["deriveKey"]);
   return await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:VAULT_ITERATIONS},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }finally{bytes.fill(0)}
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
 async function open(password,e){if(!valid(e))throw Error("invalid envelope");const salt=from64(e.salt);if(salt.length!==16)throw Error("invalid salt");const key=await derive(password,salt);return {key,salt,payload:await decrypt(key,e)}}
 async function create(password,payload){const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(password,salt);const envelope=await seal(key,salt,1,payload);await decrypt(key,envelope);return {key,salt,envelope}}
 return Object.freeze({valid,derive,seal,decrypt,open,create});
})();
let vaultMode="locked",vaultKey=null,vaultSalt=null,vaultRecord=null,vaultCanonicalRevision=0,vaultQueue=Promise.resolve(true),vaultWaiting=0,vaultFailed=false,vaultGateBusy=false,vaultLegacy=null,vaultLastPayload="",vaultHiddenAt=0;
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
 if(vaultMode==="unlocked"&&!vaultFailed)return "Progresso salvo e criptografado.";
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
  }catch(e){vaultFailed=true;if(e?.message==="conflict"){vaultMode="conflict";setToast("Outra janela alterou o cofre. Reabra para evitar perda de dados.")}return false}
 }).finally(()=>{vaultWaiting=Math.max(0,vaultWaiting-1);vaultUpdateStatus()});
 return vaultQueue;
}
function vaultCloseGate(){const d=document.getElementById("vaultDialog");if(d?.open)d.close();if(d)d.innerHTML=""}
function vaultGateError(message){const el=document.getElementById("vaultError");if(el)el.textContent=vaultT(message)}
function vaultSetBusy(b){vaultGateBusy=b;const d=document.getElementById("vaultDialog");if(d)for(const el of d.querySelectorAll("button,input"))el.disabled=b;const status=document.getElementById("vaultBusy");if(status)status.hidden=!b}
function vaultGate(kind,opts={}){
 const dialog=document.getElementById("vaultDialog");
 const setup=kind==="setup",unlock=kind==="unlock",restore=kind==="restore";
 const lang=window.CDLanguage?.en?"pt-BR":"en";
 const title=setup?"Proteja seus estudos":unlock?"Desbloqueie seus estudos":restore?"Restaurar backup criptografado":"Cofre indisponível";
 const message=setup?(opts.legacy?"Seus dados existentes serão criptografados sem apagar seu progresso.":"Crie uma senha para salvar seu progresso e perfil com segurança."):unlock?"Digite a senha do seu cofre neste dispositivo.":restore?"Selecione o backup e informe a senha usada para criptografá-lo.":"Não foi possível acessar a cópia protegida. Seus dados não serão substituídos.";
 dialog.innerHTML='<section class="vault-card"><div class="row between"><img src="./assets/clever-dolphin.svg" width="48" height="48" alt=""><button class="btn mini outline" type="button" id="vaultLanguage" data-no-translate>'+ (lang==="en"?"English":"Português")+'</button></div><h1>'+title+'</h1><p>'+message+'</p>'+
 (setup&&opts.legacy?'<p class="small muted">Feche outras abas do Clever Dolphin antes de criar o cofre.</p>':"")+(setup||unlock||restore?'<form id="vaultForm" autocomplete="off">'+(restore?'<label for="vaultFile">Arquivo de backup</label><input id="vaultFile" type="file" accept=".json,application/json" required>':'')+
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
   if(unlock){
    const opened=await VaultCrypto.open(password,vaultRecord);if(!vaultValidPayload(opened.payload))throw Error("invalid data");
    if(vaultCanonicalRevision!==vaultRecord.revision){await vaultCommit(vaultRecord,vaultCanonicalRevision);vaultCanonicalRevision=vaultRecord.revision}
    vaultUsePayload(opened.payload);vaultKey=opened.key;vaultSalt=opened.salt;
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
    const created=await VaultCrypto.create(password,payload);
    if(!opts.running&&!restore&&!await vaultLegacyUnchanged(vaultLegacy))throw Error("conflict");
    if(opts.running||restore){const current=await vaultLoadLegacy();if(current.hasLegacy||!current.available||current.invalid)throw Error("conflict")}
    await vaultCommit(created.envelope,0,true);
    vaultRecord=created.envelope;vaultCanonicalRevision=1;vaultKey=created.key;vaultSalt=created.salt;
    vaultRemoveLegacyLocal();
    if(!opts.running)vaultUsePayload(payload);vaultLegacy=null;
   }
   vaultMode="unlocked";vaultFailed=false;vaultLastPayload=vaultSnapshot();vaultCloseGate();
   if(!appStarted)finishAppStart();else{vaultUpdateStatus();render();saveProgress(true)}
  }catch(e){
   vaultGateError(e?.message==="conflict"?"Outra janela alterou o cofre. Feche as outras janelas e reabra o app.":e?.message==="storage unavailable"?"Armazenamento indisponível. Seus dados antigos foram mantidos.":e?.message==="crypto unavailable"?"A criptografia exige um navegador seguro e atualizado.":unlock||restore?"Senha incorreta ou arquivo protegido inválido. Nada foi apagado.":"Não foi possível proteger os dados. Seus dados antigos foram mantidos.");
  }finally{password="";input.value="";if(confirmInput)confirmInput.value="";vaultSetBusy(false)}
 };
 const guest=document.getElementById("vaultGuest");if(guest)guest.onclick=()=>{if(opts.running){vaultCloseGate();return}vaultMode="guest";vaultUsePayload(vaultLegacy.payload);vaultCloseGate();finishAppStart()};
 const importBtn=document.getElementById("vaultRestore");if(importBtn)importBtn.onclick=()=>vaultGate("restore");
 const cancel=document.getElementById("vaultCancel");if(cancel)cancel.onclick=()=>opts.running?vaultCloseGate():vaultGate("setup");
 const retry=document.getElementById("vaultRetry");if(retry)retry.onclick=()=>location.reload();
}
async function vaultBoot(){
 // Do not begin with a plaintext state when a vault already exists.
 const [canonical]=await Promise.all([vaultReadDB()]);
 const raw=vaultReadLS(VAULT_ID),mirror=vaultParse(raw),c=canonical.value;
 const records=[c,mirror].filter(VaultCrypto.valid).sort((a,b)=>b.revision-a.revision);
 if(records.length||raw||c||vaultReadLS(VAULT_MARKER)){
  if(!records.length||!canonical.available){vaultGate("error");return}
  vaultRecord=records[0];vaultCanonicalRevision=VaultCrypto.valid(c)?c.revision:0;vaultGate("unlock");return;
 }
 vaultLegacy=await vaultLoadLegacy();if(vaultLegacy.invalid){vaultGate("error");return}vaultGate("setup",{legacy:vaultLegacy.hasLegacy});
}
async function vaultLock(automatic=false){
 if(vaultMode==="guest"){vaultGate("setup",{running:true});return}
 if(vaultMode!=="unlocked"){location.reload();return}
 usageCheckpoint(true);saveProgress(true);
 const ok=await vaultQueue;if(!ok||vaultWaiting||vaultFailed){if(automatic||vaultWaiting||!confirm(vaultT("Há alterações não salvas. Bloquear mesmo assim? O último progresso protegido será mantido."))){setToast("Não foi possível salvar. Exporte um backup criptografado.");usageResume();return}vaultFailed=false;}
 vaultKey=null;vaultSalt=null;vaultLastPayload="";vaultMode="locked";appStarted=false;window.CleverMarinaUI?.unmount();main.innerHTML="";privateProfile=cleanProfile();updateProfileNav();location.reload();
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
document.addEventListener("visibilitychange",()=>{
 if(document.visibilityState==="hidden")vaultHiddenAt=Date.now();
 else if(vaultMode==="unlocked"&&vaultHiddenAt&&Date.now()-vaultHiddenAt>5*60*1000)void vaultLock(true);
});
window.addEventListener("beforeunload",e=>{if(vaultWaiting||vaultFailed){e.preventDefault();e.returnValue=""}});
