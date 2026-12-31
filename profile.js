/* Local, private profile. Contact details and rasterized photos never enter the
   learning export, feed synchronization, analytics, or any network request. */
const PROFILE_KEY="clever-dolphin-private-profile-v1", USAGE_KEY="clever-dolphin-local-usage-v1";
const profileCleanText=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const profilePhotoValid=v=>typeof v==="string"&&v.length<=280000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
const profileEmailValid=v=>!v||(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=254);
const profilePhoneValid=v=>!v||(/^[+\d\s().-]+$/.test(v)&&v.replace(/\D/g,"").length>=7&&v.replace(/\D/g,"").length<=15&&v.indexOf("+",1)<0);
function cleanProfile(value={}){
 const v=value&&typeof value==="object"?value:{},email=profileCleanText(v.email,254),phone=profileCleanText(v.phone,40);
 return {name:profileCleanText(v.name,60),email:profileEmailValid(email)?email:"",phone:profilePhoneValid(phone)?phone:"",photo:profilePhotoValid(v.photo)?v.photo:"",interests:subjects.filter(s=>Array.isArray(v.interests)&&v.interests.includes(s.id)).map(s=>s.id)};
}
function readPrivateProfile(){return cleanProfile(privateProfile)}
let privateProfile=cleanProfile(), profileDraftPhoto="",profilePhotoJob=0;
async function savePrivateProfile(value){
 if(vaultMode!=="unlocked")return false;
 const previous=privateProfile;privateProfile=cleanProfile(value);
 const ok=await vaultSave();if(!ok){privateProfile=previous;vaultLastPayload="";return false}return true;
}
function profileAvatar(photo=privateProfile.photo, cls=""){
 return '<span class="profile-avatar '+safe(cls)+'">'+(profilePhotoValid(photo)?'<img src="'+safe(photo)+'" alt="Foto de perfil">':'<img src="./assets/clever-dolphin.svg" alt="">')+'</span>';
}
function profileDisplayName(){return privateProfile.name?'<span data-no-translate>'+safe(privateProfile.name)+'</span>':"Estudante"}
function updateProfileNav(){const a=document.querySelector("#sidebarProfile");if(a)a.innerHTML=profileAvatar(privateProfile.photo,"profile-avatar-small")+'<span class="profile-nav-name"><b>'+profileDisplayName()+'</b><small>Meu perfil</small></span><span aria-hidden="true">›</span>';const top=document.querySelector('.top-profile');if(top)top.innerHTML=profileAvatar(privateProfile.photo,'profile-avatar-small')}
function profileDateKey(ms){return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(ms))}
function readLocalUsage(){return {...profileUsage}}
let profileUsage={firstSeen:profileDateKey(Date.now()),seconds:0},usageVisibleAt=null,usageStorageOK=true;
function usageWrite(delta=0){
 profileUsage={...profileUsage,seconds:profileUsage.seconds+Math.max(0,delta)};
 if(appStarted&&vaultMode==="unlocked")void vaultSave().then(ok=>{usageStorageOK=ok;updateProfileUsageDisplay()});
}
function usageCheckpoint(stop=false,now=Date.now()){
 if(usageVisibleAt!==null){const delta=Math.max(0,Math.min((now-usageVisibleAt)/1000,30));usageWrite(delta);usageVisibleAt=stop?null:now}
}
function usageResume(now=Date.now()){if(document.visibilityState!=="hidden"&&usageVisibleAt===null)usageVisibleAt=now}
function profileStartUsage(){usageWrite();usageResume();setInterval(()=>{if(document.visibilityState==="hidden"){usageCheckpoint(true);return}usageCheckpoint();updateProfileUsageDisplay()},15000)}
function profileVisibleSeconds(){return profileUsage.seconds+(usageVisibleAt===null?0:Math.max(0,Math.min((Date.now()-usageVisibleAt)/1000,30)))}
function profileDuration(seconds){
 const mins=Math.floor(Math.max(0,seconds)/60);
 return mins===0?"< 1 min":mins<60?mins+" min":Math.floor(mins/60)+" h "+(mins%60)+" min";
}
function updateProfileUsageDisplay(){const e=document.querySelector("[data-profile-usage]");if(e){e.textContent=profileDuration(profileVisibleSeconds());const note=document.querySelector('[data-profile-usage-warning]');if(note)note.hidden=usageStorageOK}}
function profileActivityDays(){
 const date=(v)=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v<=dateKey();
 const done=Object.values(state.done).filter(x=>typeof x==="number"&&x>0&&x<=Date.now()).map(profileDateKey);
 return [...new Set([...state.attempts.map(a=>a.day),...state.history.map(h=>h.date),...Object.keys(state.study),...done].filter(date))].sort();
}
function profileFirstDay(){return [profileUsage.firstSeen,...profileActivityDays()].sort()[0]}
function profileDayDisplay(day){return new Date(day+"T12:00:00").toLocaleDateString(window.CDLanguage?.lang||"pt-BR",{day:"numeric",month:"short",year:"numeric"})}
function profileStage(done){return done<5?{label:"Iniciante",next:5}:done<20?{label:"Em evolução",next:20}:{label:"Estudante experiente",next:null}}
function profileSubjectStats(id){
 const p=subjProgress(id),a=state.attempts.filter(a=>a.s===id&&a.id),latest=new Map();
 for(const entry of a)latest.set(entry.id,entry);
 const recent=[...new Set(a.slice().reverse().map(x=>x.id))].slice(0,12).map(id=>latest.get(id));
 const good=recent.filter(a=>a.ok),rate=recent.length?Math.round(good.length/recent.length*100):null;
 const correctDays=new Set(a.filter(a=>a.ok&&a.day).map(a=>a.day)),topics=new Set(good.map(a=>a.lid).filter(Boolean));
 return {...p,unique:latest.size,recentAccuracy:rate,recentCount:recent.length,strong:recent.length>=5&&rate>=80&&correctDays.size>=2&&topics.size>=2};
}
function profileLearningSummary(){
 const per=subjects.map(s=>({s,...profileSubjectStats(s.id)})),done=per.reduce((sum,p)=>sum+p.done,0);
 return {per,done,unique:per.reduce((sum,p)=>sum+p.unique,0),days:profileActivityDays().length,strong:per.filter(p=>p.strong).sort((a,b)=>b.recentAccuracy-a.recentAccuracy||b.recentCount-a.recentCount),stage:profileStage(done)};
}
function profileSubjectCard(p){
 const s=p.s;
 return '<a class="profile-subject" href="#progresso/'+s.id+'"><span class="subject-icon" style="background:'+safe(s.color)+'">'+safe(s.icon)+'</span><div class="profile-subject-body"><div class="profile-card-row"><h3>'+safe(s.name)+'</h3><b>'+p.pct+'%</b></div><div class="profile-card-row profile-subject-meta"><span>'+p.done+'/'+p.items.length+' <span>aulas</span></span></div>'+progress(p.pct,s.color)+'</div><span class="profile-chevron" aria-hidden="true">›</span></a>';
}
function profileContacts(){
 return '<section class="panel profile-section"><h2>Minhas informações pessoais</h2><div class="profile-contact-row"><span>E-mail</span><b>'+ (privateProfile.email?"Adicionado":"Não informado")+'</b></div><div class="profile-contact-row"><span>Telefone</span><b>'+ (privateProfile.phone?"Adicionado":"Não informado")+'</b></div><ul class="short-list small muted"><li>Os dados ficam neste navegador.</li><li>Não são enviados nem verificados.</li><li>Não é uma conta online.</li><li>Bloqueie o cofre ao compartilhar o dispositivo.</li><li>Informar contatos é opcional.</li></ul>'+link("Editar dados","#perfil/editar","outline")+'</section>';
}
function profileCommunity(){
 const interests=subjects.filter(s=>privateProfile.interests.includes(s.id));
 return '<section class="panel profile-section profile-community"><h2>Minha comunidade</h2><p class="muted">Comunidade ainda indisponível.</p><p>Salas de chat: nenhuma conectada.</p><h3>Meus interesses</h3>'+(interests.length?'<div class="profile-tags">'+interests.map(s=>'<span style="--subject-color:'+safe(s.color)+'">'+safe(s.name)+'</span>').join("")+'</div>':'<p class="small muted">Nenhum assunto selecionado.</p>')+'<p class="small muted">Conversas e amizades ainda não estão disponíveis.</p>'+link("Editar interesses","#perfil/editar","outline")+'</section>';
}
/* XP is recalculated from real, unique learning evidence; no rewards for repeated clicks. */
const rewardThresholds=[0,100,300,650,1200,2200];
function rewardQuestionValid(id){return lessons.some(l=>l.qs.some((_,i)=>id===l.id+"-q"+i))}
function rememberRewardAttempt(a){
 if(!a.ok||!rewardQuestionValid(a.id))return;
 if(!state.rewardEvidence||typeof state.rewardEvidence!=="object"||Array.isArray(state.rewardEvidence))state.rewardEvidence={};
 if(!Object.hasOwn(state.rewardEvidence,a.id))state.rewardEvidence[a.id]={id:a.id,lid:a.lid,topic:a.topic,at:a.at,day:a.day,ok:true};
}
function rewardSummary(){
 const completed=lessons.filter(l=>state.done[l.id]), valid=new Set(lessons.flatMap(l=>l.qs.map((_,i)=>l.id+"-q"+i))), correct=new Map();
 for(const a of state.attempts)if(a.ok&&valid.has(a.id))rememberRewardAttempt(a);
 for(const [id,a] of Object.entries(state.rewardEvidence||{}))if(valid.has(id)&&a?.ok)correct.set(id,a);
 const xp=completed.length*50+correct.size*10,level=rewardThresholds.filter(t=>xp>=t).length,next=rewardThresholds[level]??null,base=rewardThresholds[level-1];
 const events=completed.map(l=>({title:l.t,kind:"Aula concluída",points:50,at:Number(state.done[l.id])>1000000000000?Number(state.done[l.id]):null,day:null})).concat([...correct.values()].map(a=>({title:a.topic||lessons.find(l=>l.id===a.lid)?.t||"Questão autoral",kind:"Questão correta",points:10,at:Number(a.at)>1000000000000?Number(a.at):null,day:/^\d{4}-\d{2}-\d{2}$/.test(a.day||"")?a.day:null})));
 const eventTime=e=>e.at||Date.parse(e.day||"")||0;
 events.sort((a,b)=>eventTime(b)-eventTime(a));
 return {xp,level,next,base,pct:next===null?100:Math.round((xp-base)/(next-base)*100),completed:completed.length,correct:correct.size,events};
}
function rewardPanel(){
 const r=rewardSummary(),badges=[{icon:"✦",name:"Primeira aula",earned:r.completed>=1,goal:"Conclua sua primeira aula."},{icon:"◈",name:"Explorador",earned:r.completed>=5,goal:"Conclua 5 aulas."},{icon:"◎",name:"Bom raciocínio",earned:r.correct>=10,goal:"Acerte 10 questões autorais diferentes."},{icon:"◷",name:"Constância",earned:profileActivityDays().length>=3,goal:"Estude em 3 dias diferentes."}];
 return `<section class="panel reward-card"><div class="reward-medal" aria-hidden="true"><span>${r.level}</span></div><div class="reward-overview"><h2>Nível ${r.level}</h2><strong>${r.xp.toLocaleString(window.CDLanguage?.lang||"pt-BR")} XP</strong><p>${r.next===null?"Você alcançou o nível máximo!":(r.next-r.xp)+" XP para o próximo nível"}</p>${progress(r.pct,"#54d9c2")}</div><div class="reward-levels" aria-label="Níveis disponíveis">${rewardThresholds.map((n,i)=>`<span class="${r.level>=i+1?"earned":""}"><b>${i+1}</b><small>${n} XP</small></span>`).join("")}</div><p class="small muted">50 XP por aula concluída e 10 XP pelo primeiro acerto em cada questão autoral fixa. Repetir ou reabrir aulas não acumula pontos extras.</p></section>
 <section class="panel profile-section"><h2>Conquistas</h2><div class="achievement-grid">${badges.map(b=>`<div class="achievement ${b.earned?"earned":""}"><span aria-hidden="true">${b.icon}</span><b>${safe(b.name)}</b><small>${safe(b.goal)}</small><strong>${b.earned?"Conquistado":"Em progresso"}</strong></div>`).join("")}</div></section>
 <section class="panel profile-section"><h2>Histórico de pontuação</h2>${r.events.length?`<div class="reward-history">${r.events.slice(0,30).map(e=>`<div><span><b>${safe(e.title)}</b><small>${safe(e.kind)}${e.at||e.day?" · "+safe(profileDayDisplay(e.day||profileDateKey(e.at))):""}</small></span><strong>+${e.points} XP</strong></div>`).join("")}</div>`:'<p class="muted">Conclua uma aula ou acerte uma questão para ganhar seus primeiros pontos.</p>'}${r.events.length>30?'<p class="small muted">Últimos 30 registros.</p>':""}</section>`;
}
function profilePrivacyPanel(){
 return '<section class="panel profile-section"><h2>Segurança dos dados</h2><p id="securityState" role="status"></p><p class="small muted">A senha protege os dados locais. Não compartilhe a senha nem deixe o cofre aberto em dispositivos compartilhados.</p>'+(["unlocked","conflict"].includes(vaultMode)?btn("Exportar backup criptografado","export","outline"):'<button class="btn primary" type="button" data-vault-enable>Proteger dados</button>')+'</section><section class="panel profile-section"><h2>Privacidade e uso</h2><p>O Clever Dolphin é uma plataforma educacional independente. Seus registros pessoais ficam neste navegador e não são publicados.</p><p class="small muted">Aulas e materiais externos possuem créditos de autoria. Não inclua dados pessoais em suas anotações.</p></section>';
}
function renderProfile(tab=""){
 const summary=profileLearningSummary(),stage=summary.stage,first=profileFirstDay(),stageGoal=stage.next===null?"Etapa alcançada":(stage.next-summary.done)+' aulas para a próxima etapa.',rr=rewardSummary(),active=["dados","recompensas","privacidade"].includes(tab)?tab:"jornada";
 const journey='<section class="panel profile-section"><h2>Sua jornada de estudos</h2><p><span>Estudante desde</span> · '+safe(profileDayDisplay(first))+'</p><div class="profile-stage-progress"><div class="profile-card-row"><strong>Experiência de estudo</strong><span>'+(stage.next===null?'Etapa alcançada':summary.done+'/'+stage.next+' <span>aulas</span>')+'</span></div>'+progress(stage.next===null?100:100*summary.done/stage.next,"#57cab2")+'<p>'+safe(stageGoal)+'</p></div><div class="profile-metric-grid" aria-label="Resumo de estudo">'+[['◷','Tempo com o app visível',profileDuration(profileVisibleSeconds()),'data-profile-usage'],['✓','Aulas concluídas',summary.done+'/'+lessons.length,''],['◎','Questões diferentes praticadas',summary.unique,''],['↗','Dias de estudo',summary.days,'']].map(([icon,label,value,attr])=>'<div class="panel profile-metric"><span class="profile-metric-icon" aria-hidden="true">'+icon+'</span><strong '+attr+'>'+safe(value)+'</strong><small>'+label+'</small></div>').join("")+'</div><p class="small muted">O tempo visível é estimado desde esta versão. Experiência não representa formação acadêmica.</p><p class="small muted" data-profile-usage-warning '+(usageStorageOK?'hidden':'')+'>Não foi possível salvar o tempo de uso neste navegador.</p></section>'+
 '<section class="panel profile-section profile-strengths"><h2>Suas melhores habilidades</h2>'+(summary.strong.length?'<div class="profile-strong-list">'+summary.strong.map(p=>'<div class="profile-strong-card"><span class="subject-icon" style="background:'+p.s.color+'">'+safe(p.s.icon)+'</span><div><b>'+safe(p.s.name)+'</b><small>'+p.recentCount+' <span>questões recentes diferentes</span></small></div><strong>'+p.recentAccuracy+'%</strong></div>').join("")+'</div>':'<div class="profile-empty"><span aria-hidden="true">✦</span><div><b>Estamos descobrindo suas habilidades.</b><p>Pratique em dias diferentes.</p></div></div>')+'<details class="profile-explain"><summary>Como avaliamos</summary><ul class="short-list"><li>Pelo menos 5 questões diferentes.</li><li>80% ou mais de acertos recentes.</li><li>Acertos em 2 tópicos.</li><li>Acertos em pelo menos 2 dias.</li></ul></details><p class="small muted">Não é uma garantia de domínio.</p></section>'+
 '<section class="profile-section"><h2>Seu avanço nas matérias</h2><div class="profile-subject-list">'+summary.per.map(profileSubjectCard).join("")+'</div><p class="small muted">A porcentagem indica aulas concluídas, não domínio.</p></section>';
 return `<div class="profile-page-head"><h1>Quem é você</h1>${link("Editar perfil","#perfil/editar","outline")}</div>
 <section class="ocean-profile-hero"><div class="ocean-profile-avatar">${profileAvatar()}<span>${rr.level}</span></div><div class="ocean-profile-identity"><h2>${profileDisplayName()}</h2><p>${safe(stage.label)} · <span>Nível</span> ${rr.level}</p><a href="#perfil/recompensas"><b>${rr.xp.toLocaleString(window.CDLanguage?.lang||"pt-BR")} XP</b><span>Ver recompensas</span></a></div></section>
 <nav class="profile-tabs" aria-label="Seções do perfil">${[["jornada","Jornada"],["dados","Dados pessoais"],["recompensas","Recompensas"],["privacidade","Privacidade"]].map(([id,title])=>`<a class="${active===id?"active":""}" href="#perfil${id==="jornada"?"":"/"+id}" ${active===id?'aria-current="page"':""}>${safe(title)}</a>`).join("")}</nav>
 ${active==="jornada"?journey:active==="dados"?'<div class="profile-bottom-grid">'+profileContacts()+profileCommunity()+'</div>':active==="recompensas"?rewardPanel():profilePrivacyPanel()}`;
}
function renderProfileEdit(){
 if(vaultMode!=="unlocked")return head("Proteja seus dados","Crie um cofre para editar e salvar informações pessoais.")+'<section class="panel"><button type="button" class="btn primary" data-vault-enable>Proteger dados</button><p class="small muted">O modo visitante não salva informações pessoais.</p></section>';
 profileDraftPhoto=privateProfile.photo;profilePhotoJob++;
 return '<div class="profile-page-head"><h1>Personalize suas informações</h1>'+link("Voltar","#perfil","outline")+'</div><form id="profileForm" class="profile-form" novalidate autocomplete="off"><section class="panel profile-section"><h2>Foto e nome</h2><div class="profile-photo-editor"><div id="profilePhotoPreview">'+profileAvatar(profileDraftPhoto)+'</div><div><label class="btn primary profile-file-label" for="profilePhoto">Escolher foto</label><input class="profile-file-input" id="profilePhoto" type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Escolher foto"><button class="btn outline" type="button" id="profileRemovePhoto">Remover foto</button><p class="small muted">JPEG, PNG, WebP ou GIF, até 10 MB.</p><p class="small muted">A foto é recortada e salva neste navegador.</p><p id="profilePhotoStatus" class="small" role="status" aria-live="polite"></p></div></div><label for="profileName">Nome ou apelido</label><input id="profileName" type="text" maxlength="60" value="'+safe(privateProfile.name)+'" placeholder="Como quer ser chamado?" ><label for="profileEmail">E-mail (opcional)</label><input id="profileEmail" type="email" maxlength="254" inputmode="email" value="'+safe(privateProfile.email)+'" placeholder="nome@exemplo.com" autocomplete="off"><label for="profilePhone">Telefone (opcional)</label><input id="profilePhone" type="tel" maxlength="40" value="'+safe(privateProfile.phone)+'" placeholder="+55 (11) 99999-9999" autocomplete="off"><p class="small muted">Os contatos são opcionais e ficam neste navegador.</p><p class="small muted">Menores de idade devem evitar informar contatos pessoais.</p></section><section class="panel profile-section"><h2>Áreas de interesse</h2><p class="muted">Escolha seus assuntos de interesse. Isso não conecta você a salas de chat.</p><div class="profile-interest-grid">'+subjects.map(s=>'<label class="profile-interest"><input type="checkbox" name="profileInterest" value="'+s.id+'" '+(privateProfile.interests.includes(s.id)?"checked":"")+'><span class="subject-icon" style="background:'+safe(s.color)+'">'+safe(s.icon)+'</span><span>'+safe(s.name)+'</span></label>').join("")+'</div></section><p id="profileFormStatus" role="status" aria-live="polite" class="small profile-form-status"></p><div class="row profile-form-actions"><button id="profileSave" class="btn primary" type="submit">Salvar perfil</button>'+link("Cancelar","#perfil","outline")+'</div></form><details class="panel profile-explain"><summary>Privacidade e dados locais</summary><p>Apague nome, foto, contatos e interesses.</p><p>Seu progresso de estudo será mantido.</p><button type="button" id="profileClear" class="btn outline">Apagar dados do perfil</button></details>';
}
function profilePhotoStatus(text){const el=document.querySelector("#profilePhotoStatus");if(el)el.textContent=text}
function profilePreview(){const el=document.querySelector("#profilePhotoPreview");if(el)el.innerHTML=profileAvatar(profileDraftPhoto)}
async function prepareProfilePhoto(file){
 if(!file||!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>10*1024*1024)throw Error("format");
 const source=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=source;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40000000)throw Error("size");
  const canvas=document.createElement("canvas");canvas.width=canvas.height=320;
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("canvas");
  const side=Math.min(image.naturalWidth,image.naturalHeight);
  ctx.fillStyle="#e6f6f5";ctx.fillRect(0,0,320,320);
  ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,320,320);
  const data=canvas.toDataURL("image/jpeg",.84);if(!profilePhotoValid(data))throw Error("encoding");
  return data;
 }finally{URL.revokeObjectURL(source)}
}
document.addEventListener("change",async e=>{
 if(e.target.id!=="profilePhoto")return;
 const form=document.querySelector("#profileForm"),file=e.target.files?.[0];if(!form||!file)return;
 const job=++profilePhotoJob,saveButton=form.querySelector("#profileSave");saveButton.disabled=true;profilePhotoStatus("Preparando sua foto…");
 try{const data=await prepareProfilePhoto(file);if(job===profilePhotoJob&&form===document.querySelector("#profileForm")){profileDraftPhoto=data;profilePreview();profilePhotoStatus("Foto pronta. Salve o perfil para aplicar.")}}
 catch{if(job===profilePhotoJob&&form===document.querySelector("#profileForm"))profilePhotoStatus("Não foi possível abrir a foto. Escolha uma imagem válida de até 10 MB.")}
 finally{if(job===profilePhotoJob&&form===document.querySelector("#profileForm")){saveButton.disabled=false;e.target.value=""}}
});
document.addEventListener("submit",async e=>{
 if(e.target.id!=="profileForm")return;e.preventDefault();
 const form=e.target,email=form.querySelector("#profileEmail").value.trim(),phone=form.querySelector("#profilePhone").value.trim(),status=form.querySelector("#profileFormStatus");
 if(form.querySelector("#profileSave").disabled)return;
 if(!profileEmailValid(email)){status.textContent="Informe um e-mail válido ou deixe o campo vazio.";form.querySelector("#profileEmail").focus();return}
 if(!profilePhoneValid(phone)){status.textContent="Informe um telefone válido com 7 a 15 dígitos ou deixe o campo vazio.";form.querySelector("#profilePhone").focus();return}
 form.querySelector("#profileSave").disabled=true;
 if(!await savePrivateProfile({name:form.querySelector("#profileName").value,email,phone,photo:profileDraftPhoto,interests:[...form.querySelectorAll('[name="profileInterest"]:checked')].map(el=>el.value)})){status.textContent="Não foi possível salvar o perfil neste navegador.";form.querySelector("#profileSave").disabled=false;return}
 updateProfileNav();setToast("Perfil salvo e criptografado.");go("perfil");
});
document.addEventListener("click",async e=>{
 if(e.target.closest("[data-vault-enable]")){if(vaultMode==="guest")vaultGate("setup",{running:true});else setToast("Reabra o app para acessar o cofre.");return}
 const b=e.target.closest("#profileRemovePhoto,#profileClear");if(!b)return;
 if(b.id==="profileRemovePhoto"){profilePhotoJob++;profileDraftPhoto="";profilePreview();profilePhotoStatus("Foto removida. Salve o perfil para aplicar.");const save=document.querySelector("#profileSave");if(save)save.disabled=false;}
 else if(confirm(window.CDLanguage?.tr("Apagar os dados pessoais deste perfil? Seu progresso será mantido.")||"Apagar os dados pessoais deste perfil? Seu progresso será mantido.")){if(await savePrivateProfile({})){profilePhotoJob++;updateProfileNav();setToast("Dados do perfil apagados. Seu progresso foi mantido.");go("perfil")}else setToast("Não foi possível apagar os dados do perfil.")}
});
document.addEventListener("visibilitychange",()=>{if(!appStarted)return;if(document.visibilityState==="hidden")usageCheckpoint(true);else usageResume()});
window.addEventListener("pagehide",()=>{if(appStarted)usageCheckpoint(true)});
window.addEventListener("pageshow",()=>{if(appStarted)usageResume()});
Object.assign(examTranslations,{
 "Meu perfil":"My profile","Perfil":"Profile","Perfil de aprendizagem":"Learning profile","Perfil local com foto, dados opcionais, progresso por matéria, pontos fortes e interesses de estudo. A comunidade ainda não está conectada.":"Local profile with photo, optional contact details, progress by subject, strengths and study interests. The community is not connected yet.","Editar perfil":"Edit profile","Voltar":"Back to profile","Foto de perfil":"Profile photo",
 "Seu espaço de aprendizagem":"Your learning space","Primeiro registro":"First activity","Experiência de estudo":"Study experience","Etapa alcançada":"Stage achieved",
 "Em evolução":"Making progress","Estudante experiente":"Experienced learner","Iniciante":"Beginner","aulas":"lessons",
 "Continue aprendendo no seu ritmo.":"Keep learning at your own pace.","Resumo de estudo":"Study summary",
 "Tempo com o app visível":"Time with app visible","Dias de estudo":"Study days","Não foi possível salvar o tempo de uso neste navegador.":"Could not save usage time in this browser.","O tempo visível é estimado desde esta versão. As etapas representam aulas concluídas, não formação acadêmica.":"Visible time is estimated since this version. Stages reflect completed lessons, not academic qualifications.",
 "Seus pontos fortes":"Your strengths","Estamos descobrindo seus pontos fortes.":"We are discovering your strengths.","Pratique em dias diferentes para identificar as áreas em que você se destaca.":"Practise on different days to identify the areas in which you excel.",
 "Como identificamos pontos fortes?":"How do we identify strengths?","São indicadores das respostas mais recentes de cada área: pelo menos cinco questões diferentes, 80% de acertos, dois tópicos corretos e acertos em pelo menos dois dias. Não é uma garantia de domínio.":"These indicators use recent answers in each subject: at least five different questions, 80% accuracy, two correctly answered topics and correct answers on at least two days. They do not guarantee mastery.",
 "questões recentes diferentes":"different recent questions","Progresso por matéria":"Progress by subject","Ponto forte":"Strength","Não iniciada":"Not started","Sem acertos avaliados":"No answers assessed","respostas":"answers","resposta":"answer","de acertos":"accuracy",
 "Minha comunidade":"My community","Ainda não conectada":"Not connected yet","Salas de chat: nenhuma conectada. Escolha os assuntos que gostaria de discutir quando a comunidade for disponibilizada.":"Chat rooms: none connected. Choose the topics you would like to discuss when the community becomes available.",
 "Áreas de interesse":"Areas of interest","Você ainda não selecionou assuntos.":"You have not selected any topics yet.","Editar interesses":"Edit interests",
 "Dados pessoais":"Personal details","E-mail":"Email","Telefone":"Phone","Adicionado":"Added","Não informado":"Not provided","Visíveis apenas na edição do perfil, neste navegador. Não são enviados para um servidor nem verificados.":"Visible only when editing the profile, in this browser. They are not sent to a server or verified.","Editar dados":"Edit details",
 "Seus dados ficam neste navegador. Não é uma conta online. Não informe contatos pessoais se não for necessário.":"Your data stays in this browser. This is not an online account. People with access to your device can see the data; avoid entering personal contacts unnecessarily.",
 "Foto e nome":"Personalize your profile","Escolher foto":"Choose photo","Remover foto":"Remove photo","JPEG, PNG, WebP ou GIF, até 10 MB. A foto é recortada em formato quadrado e salva localmente.":"JPEG, PNG, WebP or GIF, up to 10 MB. The photo is cropped into a square and saved locally.",
 "Nome ou apelido":"Name or nickname","Como quer ser chamado?":"What should we call you?","nome@exemplo.com":"name@example.com","E-mail (opcional)":"Email (optional)","Telefone (opcional)":"Phone (optional)","Não é necessário informar contatos para estudar. Se você for menor de idade, prefira não informar dados de contato. Estes campos não são verificados e não são compartilhados.":"Contact details are not required to study. If you are under 18, avoid providing contact information. These fields are not verified or shared.",
 "Escolha seus assuntos de interesse. Isso não conecta você a salas de chat.":"Choose potential study groups. This does not enroll you in any chat room.",
 "Salvar perfil":"Save profile","Cancelar":"Cancel","Privacidade e dados locais":"Privacy and local data","Remova seu nome, foto, telefone, e-mail e interesses deste navegador sem apagar o progresso das matérias.":"Remove your name, photo, phone, email and interests from this browser without deleting subject progress.","Apagar dados do perfil":"Delete profile details",
 "Preparando sua foto…":"Preparing your photo…","Foto pronta. Salve o perfil para aplicar.":"Photo ready. Save your profile to apply it.","Não foi possível abrir a foto. Escolha uma imagem válida de até 10 MB.":"Could not open the photo. Choose a valid image up to 10 MB.",
 "Informe um e-mail válido ou deixe o campo vazio.":"Enter a valid email or leave the field empty.","Informe um telefone válido com 7 a 15 dígitos ou deixe o campo vazio.":"Enter a valid phone number with 7 to 15 digits or leave the field empty.",
 "Não foi possível salvar o perfil neste navegador.":"Could not save the profile in this browser.","Perfil salvo e criptografado.":"Profile saved on this device.","Foto removida. Salve o perfil para aplicar.":"Photo removed. Save your profile to apply it.",
 "Apagar os dados pessoais deste perfil? Seu progresso será mantido.":"Delete this profile's personal details? Your progress will be kept.","Dados do perfil apagados. Seu progresso foi mantido.":"Profile details deleted. Your progress was kept.","Não foi possível apagar os dados do perfil.":"Could not delete the profile details."
});
