/* Local-first onboarding. Events contain only an allowed event name and time;
   never email, password, profile data, identifiers or network requests. */
const FUNNEL_EVENTS="clever-dolphin-funnel-events-v1",FUNNEL_CHOICE="clever-dolphin-funnel-choice-v1";
const FUNNEL_NAMES=["funnel_view","funnel_cta_click","funnel_signup_start","funnel_signup_complete","funnel_guest_continue","funnel_activation_view","funnel_activation_start","funnel_first_lesson","funnel_return"];
let funnelLaunch=false,funnelChoice=false,funnelMemoryEvents=[],funnelBusy=false;
function funnelEvents(){
 try{const v=JSON.parse(sessionStorage.getItem(FUNNEL_EVENTS)||"[]");if(Array.isArray(v)){const valid=v.filter(e=>FUNNEL_NAMES.includes(e?.name)&&Number.isSafeInteger(e.at));return [...new Map([...valid,...funnelMemoryEvents].map(e=>[e.name,e])).values()].slice(-100)}}catch{}
 return funnelMemoryEvents.slice();
}
function funnelTrack(name){
 if(!FUNNEL_NAMES.includes(name))return;
 const events=funnelEvents();if(events.some(e=>e.name===name))return;
 const next=[...events,{name,at:Date.now()}].slice(-100);funnelMemoryEvents=next;
 try{sessionStorage.setItem(FUNNEL_EVENTS,JSON.stringify(next))}catch{}
}
function funnelHasChoice(){if(funnelChoice)return true;try{return sessionStorage.getItem(FUNNEL_CHOICE)==="1"}catch{return false}}
function funnelChoose(){funnelChoice=true;try{sessionStorage.setItem(FUNNEL_CHOICE,"1")}catch{}}
function funnelShouldShowIntro(){return funnelLaunch&&vaultMode==="guest"&&!funnelHasChoice()}
function funnelOnBoot(){if(vaultMode==="unlocked"&&state.signup?.registeredAt)funnelTrack("funnel_return")}
function funnelCheckActivation(){
 if(vaultMode!=="unlocked"||!state.signup?.registeredAt||state.signup.firstLessonAt)return;
 if(lessons.some(l=>state.done[l.id])){state.signup.firstLessonAt=Date.now();funnelTrack("funnel_first_lesson")}
}
function funnelIntro(){
 funnelTrack("funnel_view");
 return '<section class="panel funnel-card funnel-intro"><img src="./assets/clever-dolphin.svg" width="100" height="100" alt=""><h1>Estude no seu ritmo</h1><p>Aprenda com aulas, questões inéditas e progresso real.</p><button type="button" class="btn primary" data-funnel="start">Começar agora</button><small class="muted">Gratuito. Funciona offline após a instalação.</small></section>';
}
function funnelSignup(){
 if(vaultMode==="unlocked")return head("Seu perfil está protegido","Seu progresso fica criptografado neste navegador.")+'<section class="panel funnel-card">'+link("Meu perfil","#perfil","primary")+'</section>';
 if(vaultMode!=="guest")return head("Cofre indisponível","Reabra o aplicativo para acessar seus dados.");
 funnelTrack("funnel_signup_start");
 return '<section class="panel funnel-card"><h1>Crie seu perfil gratuito</h1><p>Salve seu progresso com proteção por senha.</p><form id="funnelForm" novalidate autocomplete="off"><label for="funnelEmail">E-mail (opcional)</label><input id="funnelEmail" type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" aria-describedby="funnelEmailError"><small id="funnelEmailError" class="funnel-error" aria-live="polite"></small><label for="funnelPassword">Senha de proteção</label><input id="funnelPassword" type="password" name="password" autocomplete="new-password" minlength="12" maxlength="256" required aria-describedby="funnelPasswordHint funnelPasswordError"><small id="funnelPasswordHint" class="muted">Use 12 caracteres ou mais. Guarde a senha: não há recuperação.</small><small id="funnelPasswordError" class="funnel-error" aria-live="polite"></small><p class="funnel-privacy small muted">Perfil local. O e-mail não é verificado nem enviado. Os dados ficam criptografados neste navegador.</p><p id="funnelResult" class="funnel-error" role="status"></p><button type="submit" class="btn primary">Criar perfil</button></form><button type="button" class="funnel-secondary" data-funnel="guest">Continuar sem cadastro</button><small class="muted">No modo visitante, o progresso não é salvo.</small><button type="button" class="funnel-secondary" data-funnel="restore">Tenho um backup criptografado</button></section>';
}
function funnelWelcome(){
 funnelTrack("funnel_activation_view");
 const done=lessons.some(l=>state.done[l.id]),named=!!privateProfile.name;
 return '<section class="panel funnel-card funnel-welcome"><img src="./assets/clever-dolphin.svg" width="84" height="84" alt=""><h1>Seu perfil está pronto!</h1><p>Seu progresso será salvo neste navegador.</p><ul class="funnel-checklist"><li><span aria-hidden="true">✓</span><div><b>Perfil protegido</b><small>Concluído</small></div></li><li><span aria-hidden="true">'+(named?'✓':'○')+'</span><div><b>Adicione seu nome (opcional)</b><small>'+(named?'Concluído':'Personalize quando quiser')+'</small></div></li><li><span aria-hidden="true">'+(done?'✓':'○')+'</span><div><b>Faça sua primeira aula</b><small>'+(done?'Concluído':'Pendente')+'</small></div></li></ul><button type="button" class="btn primary" data-funnel="activate">'+(done?'Continuar estudando':'Começar primeira aula')+'</button></section>';
}
function funnelRetention(){
 if(vaultMode!=="unlocked"||!state.signup?.registeredAt)return "";
 const done=lessons.filter(l=>state.done[l.id]).length;
 return '<section class="panel funnel-retention"><h2>Seu avanço</h2><p><strong>'+done+'/'+lessons.length+'</strong> aulas concluídas.</p><p class="small muted">'+(done===lessons.length?'Todas as aulas concluídas.':'Reserve alguns minutos para uma aula inédita.')+'</p></section>';
}
function funnelMetrics(){
 const events=funnelEvents(),count=events.length;
 if(!count)return "";
 return '<section class="panel profile-section"><h2>Registros de uso nesta sessão</h2><p><strong>'+count+'</strong> eventos do cadastro.</p><p class="small muted">Somente neste navegador. Nenhum dado enviado.</p><details><summary>Ver eventos desta sessão</summary><ul class="short-list">'+events.map(e=>'<li><code data-no-translate>'+safe(e.name)+'</code></li>').join("")+'</ul></details></section>';
}
function funnelValidate(email,password){
 return {email:(email&&!profileEmailValid(email))?"Informe um e-mail válido.":"",password:password.length<12||password.length>256?"Use uma senha de 12 a 256 caracteres.":""};
}
function funnelFieldError(field,message){
 const el=document.getElementById(field==="email"?"funnelEmail":"funnelPassword"),err=document.getElementById(field==="email"?"funnelEmailError":"funnelPasswordError");
 if(el)el.setAttribute("aria-invalid",String(!!message));if(err)err.textContent=vaultT(message);
}
async function funnelRegister(email,password){
 email=email.trim();if(vaultMode!=="guest"||funnelBusy||vaultGateBusy)throw Error("conflict");
 const errors=funnelValidate(email,password);if(errors.email||errors.password)throw Error("invalid signup");
 funnelBusy=true;
 try{
  if(!window.isSecureContext||!crypto?.subtle)throw Error("crypto unavailable");
  const old=await vaultLoadLegacy();if(!old.available)throw Error("storage unavailable");if(old.hasLegacy||old.invalid)throw Error("conflict");
  if(vaultReadLS(VAULT_ID)||vaultReadLS(VAULT_MARKER))throw Error("conflict");
  usageCheckpoint(false);state.session=sessionSnapshot();
  const signup={registeredAt:Date.now(),welcomePending:true,firstLessonAt:0},profile=cleanProfile({...privateProfile,email});
  const payload={...vaultPayload(),state:{...state,signup},profile};
  if(!vaultValidPayload(payload))throw Error("invalid data");
  const session=vaultNewSession(),created=await VaultCrypto.create(password,payload,session);
  if(!await vaultLegacyUnchanged(old))throw Error("conflict");
  await vaultCommit(created.envelope,0,true);
  vaultRecord=created.envelope;vaultCanonicalRevision=1;vaultKey=created.key;vaultSalt=created.salt;
  // Keep any guest activity that took place during encryption and save it next.
  state.signup=signup;privateProfile=cleanProfile({...privateProfile,email});vaultLegacy=null;
  await vaultRememberSession(session,created.wrapped);
  vaultMode="unlocked";vaultFailed=false;vaultLastPayload=JSON.stringify(payload);
  funnelChoose();funnelTrack("funnel_signup_complete");
  vaultCloseGate();go("inicio");vaultUpdateStatus();saveProgress(true);
 }finally{funnelBusy=false}
}
document.addEventListener("input",e=>{
 if(e.target.id==="funnelEmail"){const value=e.target.value.trim();funnelFieldError("email",value&&!profileEmailValid(value)?"Informe um e-mail válido.":"")}
 if(e.target.id==="funnelPassword"){const value=e.target.value;funnelFieldError("password",value&&value.length<12?"Use uma senha de 12 a 256 caracteres.":"")}
});
document.addEventListener("submit",async e=>{
 const form=e.target;if(form.id!=="funnelForm")return;e.preventDefault();if(funnelBusy)return;
 const email=form.querySelector("#funnelEmail"),password=form.querySelector("#funnelPassword"),result=form.querySelector("#funnelResult");
 const errors=funnelValidate(email.value.trim(),password.value);
 for(const field of ["email","password"])funnelFieldError(field,errors[field]);
 if(errors.email||errors.password){(errors.email?email:password).focus();return}
 const fields=[...form.querySelectorAll("input,button")];fields.forEach(el=>el.disabled=true);result.textContent=vaultT("Protegendo os dados…");
 let pass=password.value;
 try{await funnelRegister(email.value,pass)}
 catch(err){result.textContent=vaultT(err?.message==="conflict"?"Já existem dados protegidos. Reabra o aplicativo.":err?.message==="storage unavailable"?"Armazenamento indisponível. Tente novamente.":err?.message==="crypto unavailable"?"Use um navegador seguro e atualizado.":"Não foi possível criar o perfil. Tente novamente.");}
 finally{pass="";password.value="";fields.forEach(el=>el.disabled=false);if(form.isConnected&&result.textContent!==vaultT("Protegendo os dados…"))password.focus()}
});
document.addEventListener("click",e=>{
 const button=e.target.closest("[data-funnel]");if(!button||funnelBusy)return;
 switch(button.dataset.funnel){
 case "start":funnelTrack("funnel_cta_click");go("cadastro");break;
 case "guest":funnelTrack("funnel_guest_continue");funnelChoose();go("inicio");break;
 case "restore":if(vaultMode==="guest")vaultGate("restore");break;
 case "activate":{
  if(vaultMode!=="unlocked"||!state.signup)return;
  funnelTrack("funnel_activation_start");state.signup.welcomePending=false;const lesson=nextLesson();
  // Never suggest an already completed lesson.
  go(lesson?"aula/"+lesson.id:"inicio");persist();break;
 }
 }
});
