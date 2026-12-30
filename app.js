const $=x=>document.querySelector(x), $$=x=>[...document.querySelectorAll(x)];
const main=$("#main"), KEY="foco-fiap-v1";
const levels=["","Básico","Intermediário","Avançado"], levelClass=["","basic","inter","advanced"];
const names={inicio:"Início",perfil:"Meu perfil",trilhas:"Aprender",pratica:"Exercícios",simulados:"Simulados",desafio:"Pratique sua escrita",biblioteca:"Biblioteca",revisao:"Revisão de erros",progresso:"Desempenho",agenda:"Sua rotina de estudos",radar:"Recomendações recentes",aula:"Aula","primeiros-passos":"Começar do zero",novidades:"Atualizações","meu-plano":"Seu plano personalizado",diagnostico:"Descubra seu nível",professor:"Professora virtual","revisao-espacada":"Revisão espaçada",laboratorio:"Laboratório visual"};
const SUB=Object.fromEntries(subjects.map(s=>[s.id,s]));
const safe=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate=x=>new Date(x+"T12:00:00").toLocaleDateString(window.CDLanguage?.lang||"pt-BR",{day:"2-digit",month:"short"});
const dateKey=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const dateObj=d=>new Date(d+"T12:00:00-03:00");
const addDays=(d,n)=>{let t=dateObj(d);t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const emptyState=()=>({done:{},attempts:[],errors:{},favorites:[],drafts:{},checks:{},study:{},history:[],goal:60,objective:"geral",selectedSubject:null,theme:"light",updated:0});
let state=emptyState();try{const saved=JSON.parse(localStorage.getItem(KEY)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved)){state={...state,...saved};if(!Array.isArray(state.attempts))state.attempts=[];if(!state.done||typeof state.done!=="object")state.done={};if(!Array.isArray(state.history))state.history=[]}}catch{}
let practiceCustomOpen=false;
let feed=independentFeed(initialFeed), feedOnline=false, syncStatus="Neste navegador", saveTimer, quiz=null, practiceFilter="todos", practiceLevel=0, libFilter="todos", libType="Todos", libQuery="", libFav=false, trailFilter="todos", trailLevel=0, trailQuery="", trailLimit=12, writingIndex=0, pomodoro={left:1500,running:false,end:0,mode:"Foco"};
const setToast=(msg)=>{const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove("show"),2800)};
/* Local progress: synchronous primary copy + IndexedDB recovery copy. */
let lastSessionJSON="",dbPromise=null,backupQueue=Promise.resolve(),appStarted=false,progressAvailable=true;
const DB_NAME="clever-dolphin-progress";
function progressDB(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise(resolve=>{
   if(!("indexedDB" in window)){resolve(null);return}
   try{const open=indexedDB.open(DB_NAME,1);open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains("progress"))open.result.createObjectStore("progress")};open.onsuccess=()=>resolve(open.result);open.onerror=()=>resolve(null);open.onblocked=()=>resolve(null)}catch{resolve(null)}
 });
 return dbPromise;
}
async function readBackup(){
 const db=await progressDB();if(!db)return null;
 return new Promise(resolve=>{try{const req=db.transaction("progress","readonly").objectStore("progress").get("state");req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null)}catch{resolve(null)}});
}
function backupProgress(json,localOK){
 backupQueue=backupQueue.catch(()=>{}).then(async()=>{
   const db=await progressDB();if(!db){if(!localOK)showStorageStatus(false);return}
   await new Promise(resolve=>{try{
     const tx=db.transaction("progress","readwrite");tx.objectStore("progress").put(json,"state");
     tx.oncomplete=()=>{if(!localOK)showStorageStatus(true);resolve()};tx.onerror=tx.onabort=()=>{if(!localOK)showStorageStatus(false);resolve()}
   }catch{if(!localOK)showStorageStatus(false);resolve()}});
 });
}
function showStorageStatus(ok){
 progressAvailable=ok;syncStatus=ok?"Neste dispositivo":"Não foi possível salvar — exporte seu progresso";
 $$("[data-save-status]").forEach(el=>{el.textContent=ok?"Progresso salvo neste dispositivo":"Não foi possível salvar. Exporte seu progresso.";el.classList.toggle("save-warning",!ok)});
}
function sessionSnapshot(){
 return {version:1,route:location.hash.slice(1)||"inicio",subject:selectedSubject(),quiz,pomodoro,mission,writingIndex,
  lab:{mode:currentLabMode,values:labValues},tutor:{last:tutorLast,messages:tutorMessages.slice(-20)},
  marina:{chat:marinaChat.slice(-20),exercise:marinaExercise,context:marinaContext,boardStep:marinaBoardStep,used:[...marinaUsed].slice(-150)}};
}
function saveProgress(force=false){
 if(!appStarted)return;
 let snap;try{snap=JSON.stringify(sessionSnapshot())}catch{return}
 if(!force&&snap===lastSessionJSON)return;
 lastSessionJSON=snap;state.session=JSON.parse(snap);state.updated=Math.max(Date.now(),Number(state.updated||0)+1);
 const json=JSON.stringify(state);let localOK=false;
 try{localStorage.setItem(KEY,json);localOK=true}catch{}
 showStorageStatus(localOK);backupProgress(json,localOK);
}
function saveSession(){saveProgress(false)}
function persist(){saveProgress(true);updateSide()}
function restoreSession(){
 const s=state.session;if(!s||s.version!==1)return;
 const q=s.quiz;if(q&&Array.isArray(q.questions)&&q.questions.length&&q.answers&&Number.isInteger(q.index)&&q.index>=0&&q.index<q.questions.length&&["practice","adaptive","exam"].includes(q.mode))quiz=q;
 if(s.pomodoro&&Number.isFinite(s.pomodoro.left)&&Number.isFinite(s.pomodoro.end))pomodoro={...pomodoro,...s.pomodoro};
 if(s.mission&&Array.isArray(s.mission.questions)&&journeyIds.includes(s.mission.id))mission=s.mission;
 if(Number.isInteger(s.writingIndex)&&s.writingIndex>=0&&s.writingIndex<prompts.length)writingIndex=s.writingIndex;
 if(s.lab?.values){labValues={...labValues,...s.lab.values};currentLabMode=s.lab.mode||""}
 if(s.tutor){tutorLast=s.tutor.last||"";tutorMessages=Array.isArray(s.tutor.messages)?s.tutor.messages.slice(-20):[]}
 if(s.marina){marinaChat=Array.isArray(s.marina.chat)?s.marina.chat.slice(-20):[];marinaExercise=s.marina.exercise||null;marinaContext=s.marina.context||null;marinaBoardStep=Number(s.marina.boardStep)||0;marinaUsed=new Set(s.marina.used||[])}
 // A home-screen launch without an explicit destination resumes the last open page.
 if(!location.hash&&s.route&&names[s.route.split("/")[0]])try{history.replaceState(null,"","#"+s.route)}catch{location.hash=s.route}
 lastSessionJSON=JSON.stringify(s);
}
async function startApp(){
 let timer;try{
   const raw=await Promise.race([readBackup(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1200)})]);
   if(raw){const b=typeof raw==="string"?JSON.parse(raw):raw;if(b&&Array.isArray(b.attempts)&&b.done&&Number(b.updated)>Number(state.updated||0))state={...emptyState(),...b}}
 }catch{}finally{clearTimeout(timer)}
 migrateStudyLabels();restoreSession();if(quiz&&!quiz.result&&quiz.mode!=="exam")registerQuizCompletion();appStarted=true;profileStartUsage();setTheme();render();tickStudyTimers();saveProgress(true);boot();
}
/* Confirm internet using a real fresh feed response, not only the network icon. */
let feedTimer=null,feedRequest=null,feedGeneration=0,failures=0,lastFeedCheck=0,connectionState="checking";
const networkAvailable=()=>navigator.onLine!==false;
function connectionStatus(kind){
 connectionState=kind;
 const el=$("#connectionStatus");if(!el)return;el.dataset.state=kind;
 const labels={online:"Online · conteúdo sincronizado",offline:"Offline · continue estudando",checking:"Reconectando e sincronizando…",retry:"Rede sem acesso · nova tentativa automática"};
 const label=$("#connectionLabel");if(label&&label.textContent!==labels[kind])label.textContent=labels[kind];
}
function scheduleFeed(ms){
 clearTimeout(feedTimer);feedTimer=null;
 if(networkAvailable()&&document.visibilityState!=="hidden")feedTimer=setTimeout(()=>getFeed(),ms);
}
function queueBackgroundSync(){
 const sw=navigator.serviceWorker;if(!sw)return;
 sw.ready.then(reg=>reg.sync?.register("clever-feed-sync")).catch(()=>{});
}
function refreshFeedView(oldOnline,changed){
 if(!changed&&oldOnline===feedOnline)return;
 const r=route();
 if(!["inicio","radar","biblioteca","novidades"].includes(r))return;
 // Don't rebuild a form while someone is typing or a dialog/menu is open.
 if($(".home-tools")?.open||document.activeElement?.id==="libSearch"||$("#searchDialog").open||$("#offlineDialog").open||$("#sidebar").classList.contains("open"))return;
 render();
}
async function getFeed(manual=false,force=false){
 if(!appStarted)return;
 if(feedRequest&&!force){if(manual)setToast("Sincronização em andamento.");return}
 if(feedRequest)feedRequest.abort();clearTimeout(feedTimer);
 const generation=++feedGeneration,controller=new AbortController();feedRequest=controller;
 const oldOnline=feedOnline;lastFeedCheck=Date.now();
 if(!networkAvailable())connectionStatus("offline");else if(!feedOnline)connectionStatus("checking");
 let changed=false,success=false;
 const timeout=setTimeout(()=>controller.abort(),10000);
 try{
   const r=await fetch("./feed.json",{cache:"no-store",signal:controller.signal});
   if(!r.ok)throw Error("Feed indisponível");
   const payload=await r.json();if(!Array.isArray(payload.items)||!Array.isArray(payload.resources))throw Error("Feed inválido");const data=independentFeed(payload);
   if(generation!==feedGeneration)return;
   changed=JSON.stringify(feed)!==JSON.stringify(data);feed=data;window.CDLanguage?.registerFeed(data);
   success=networkAvailable()&&r.headers.get("X-Clever-Offline")!=="1";
 }catch{}finally{
   clearTimeout(timeout);
   if(generation!==feedGeneration)return;
   feedRequest=null;feedOnline=success;
   if(success){failures=0;connectionStatus("online");scheduleFeed(300000)}
   else{connectionStatus(networkAvailable()?"retry":"offline");queueBackgroundSync();if(networkAvailable())scheduleFeed([5000,15000,30000,60000,120000,300000][Math.min(failures++,5)])}
   refreshFeedView(oldOnline,changed);
   if(manual)setToast(success?"Radar e Biblioteca Viva sincronizados.":"Sem acesso ao servidor. A última curadoria continua disponível.");
 }
}
async function boot(){connectionStatus(networkAvailable()?"checking":"offline");await getFeed(false,true)}
function resumeSync(){
 if(!appStarted||document.visibilityState==="hidden")return;
 if(networkAvailable()&&(!feedOnline||Date.now()-lastFeedCheck>=15000))getFeed();
}
window.addEventListener("online",()=>{if(!appStarted)return;failures=0;getFeed(false,true)});
window.addEventListener("offline",()=>{if(!appStarted)return;clearTimeout(feedTimer);const wasOnline=feedOnline;feedOnline=false;connectionStatus("offline");refreshFeedView(wasOnline,false);getFeed(false,true)});
window.addEventListener("focus",resumeSync);
window.addEventListener("pageshow",resumeSync);
document.addEventListener("visibilitychange",()=>{if(!appStarted)return;if(document.visibilityState==="hidden"){saveSession();clearTimeout(feedTimer)}else{tickStudyTimers();resumeSync();if(feedOnline&&!feedRequest)scheduleFeed(300000)}});
window.addEventListener("pagehide",()=>{if(appStarted)saveSession()});
navigator.serviceWorker?.addEventListener("message",e=>{if(e.data?.type==="CD_FEED_SYNCED"&&networkAvailable()&&appStarted)getFeed()});
function setTheme(){document.body.classList.toggle("dark",state.theme==="dark");$("#themeBtn").textContent=state.theme==="dark"?"☀":"☾"}
function selectedSubject(){return SUB[state.selectedSubject]?state.selectedSubject:null}
function routeSubject(){const [r,id]=location.hash.slice(1).split("/");if(r==="inicio"||!r)return selectedSubject();if(r==="aula")return lessons.find(l=>l.id===id)?.s||null;if(r==="primeiros-passos")return lessons.find(l=>l.id===id)?.s||(SUB[id]?id:null);if(r==="pratica"&&id==="ativa")return quiz?.mode!=="exam"?quizSubject():null;if(r==="simulados"&&id==="ativo")return quiz?.mode==="exam"?quizSubject():null;return ["trilhas","pratica","progresso","revisao","revisao-espacada","biblioteca"].includes(r)&&SUB[id]?id:null}
function quizSubject(){if(!quiz?.questions?.length)return null;const ids=[...new Set(quiz.questions.map(q=>q.s))];return ids.length===1&&SUB[ids[0]]?ids[0]:null}
function subjectRoute(r,s){return r+(SUB[s]?"/"+s:"")}
function updateSide(){const s=routeSubject(),p=s?subjProgress(s):{done:lessons.filter(l=>state.done[l.id]).length,items:lessons};const pct=p.items.length?Math.round(p.done/p.items.length*100):0;$("#sideSubject").textContent=s?SUB[s].name:"Progresso geral";$("#sidePercent").textContent=pct+"%";$("#sideBar").style.width=pct+"%";$("#sideText").textContent=p.done+" de "+p.items.length+" aulas concluídas"}
function stats(){let a=state.attempts, n=a.length, c=a.filter(x=>x.ok).length;return{n,c,pct:n?Math.round(c/n*100):0,done:Object.keys(state.done).filter(k=>state.done[k]).length,err:Object.keys(state.errors).length,minutes:Object.values(state.study).reduce((a,b)=>a+b,0)}}
function subjInfo(id){return lessons.filter(l=>l.s===id)}
function subjProgress(id){let items=subjInfo(id),done=items.filter(l=>state.done[l.id]).length,a=state.attempts.filter(x=>x.s===id),good=a.filter(x=>x.ok).length;return{items,done,pct:items.length?Math.round(done/items.length*100):0,n:a.length,good,accuracy:a.length?Math.round(good/a.length*100):null}}
function subjectLessonOrder(id){const items=subjInfo(id);return id==="mat"?items.sort((a,b)=>mathJourneyIds.indexOf(a.id)-mathJourneyIds.indexOf(b.id)):items.sort((a,b)=>a.n-b.n||learnOrder(a)-learnOrder(b))}
function subjectNext(id){const ls=subjectLessonOrder(id);return ls.find(l=>!state.done[l.id])||ls[0]}
function subjectChooser(title="Qual matéria você quer estudar?"){return '<section class="home-section subject-picker"><h2>'+safe(title)+'</h2><div class="subject-picker-grid">'+subjects.map(subjectCard).join("")+'</div></section>'}
function subjectMetrics(id){
 const p=subjProgress(id),s=SUB[id];return '<section class="panel subject-progress-panel"><div class="row between"><h2>'+safe(s.name)+'</h2><b>'+p.pct+'%</b></div>'+progress(p.pct,s.color)+'<div class="home-metrics simple-metrics">'+[["Aulas concluídas",p.done+"/"+p.items.length],["Respostas registradas",p.n],["Taxa de acertos",p.accuracy===null?"Sem dados":p.accuracy+"%"]].map(([label,value])=>'<div class="home-metric"><div><b>'+value+'</b><small>'+label+'</small></div></div>').join("")+'</div><p class="small muted">A conclusão das aulas não garante domínio.</p></section>';
}
function sectionSubjectFilter(r,s){
 return '<label class="panel section-scope"><span>Matéria</span><select data-section-scope="'+safe(r)+'" aria-label="Matéria"><option value="todos" '+(!s?"selected":"")+'>Todas</option>'+subjects.map(x=>'<option value="'+x.id+'" '+(s===x.id?"selected":"")+'>'+safe(x.name)+'</option>').join("")+'</select></label>';
}
// Translate the complete source first: splitting before translation would lose dictionary matches.
// Preserve every sentence and number; long educational passages are not clipped or truncated.
function learningParagraphs(value){
 const v=window.CDLanguage?.tr(String(value??""))??String(value??"");
 return '<div class="short-copy" data-no-translate>'+v.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])|\n+/u).filter(Boolean).map(t=>'<p>'+safe(t)+'</p>').join("")+'</div>';
}
function route(){return (location.hash.slice(1).split("/")[0]||"inicio")}
function go(p){if(location.hash==="#"+p)render();else location.hash=p}
function closeMenu(){$("#sidebar").classList.remove("open");$("#backdrop").hidden=true;$("#menu").setAttribute("aria-expanded","false");$("#mobileMore").setAttribute("aria-expanded","false")}
const pill=(s,c="")=>`<span class="pill ${c}">${safe(s)}</span>`;
const btn=(txt,action,c="primary")=>`<button class="btn ${c}" data-action="${safe(action)}">${safe(txt)}</button>`;
const link=(txt,href,c="outline")=>`<a class="btn ${c}" href="${safe(href)}">${safe(txt)}</a>`;
const external=(txt,url,c="outline")=>`<a class="btn ${c}" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(txt)}</a>`;
const head=(title,desc,extra="")=>`<div class="head"><div><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;
const section=(title,url="",cta="Ver tudo")=>`<div class="section-head"><h2>${title}</h2>${url?`<a href="${url}">${cta}</a>`:""}</div>`;
const empty=(title,desc,action="")=>`<div class="panel empty"><div><b>${title}</b><p>${desc}</p>${action}</div></div>`;
const progress=(n,c="#87ad34")=>`<div class="track"><i style="width:${Math.max(0,Math.min(n,100))}%;background:${c}"></i></div>`;
const subjectButtons=(active,action,all=true)=>`<div class="filter">${all?`<button class="${active==="todos"?"active":""}" data-action="${action}:todos">Todas</button>`:""}${subjects.map(s=>`<button class="${active===s.id?"active":""}" data-action="${action}:${s.id}">${safe(s.name)}</button>`).join("")}</div>`;
function lessonRow(l,i){return `<a class="lesson-row" href="#aula/${l.id}"><span class="lesson-no ${state.done[l.id]?"done":""}">${state.done[l.id]?"✓":String(i+1).padStart(2,"0")}</span><div class="flex"><h3>${safe(l.t)}</h3><p>${SUB[l.s].name} • teoria e prática</p></div>${pill(l.enrichment?"Universitário":levels[l.n],levelClass[l.n])}<span class="btn mini outline">${state.done[l.id]?"Rever":"Estudar"}</span></a>`}
function subjectCard(s){let p=subjProgress(s.id);return `<a class="panel subject-card" href="#trilhas/${s.id}" aria-label="${safe(s.name)}"><div class="subject-main"><span class="subject-icon" style="background:${s.color}">${s.icon}</span><div><h3>${safe(s.name)}</h3><p>${p.items.length} aulas</p></div></div><p>${safe(s.desc)}</p><div class="row between small"><b>${p.done}/${p.items.length} concluídas</b><span class="muted">${p.pct}%</span></div>${progress(p.pct,s.color)}</a>`}
function nextLesson(){const recommended=learnPlan().find(l=>!state.done[l.id]);if(recommended)return recommended;let not=lessons.filter(x=>!x.enrichment&&goalIncludes(x.s)&&!state.done[x.id]);if(!not.length)return lessons.find(x=>goalIncludes(x.s))||lessons[0];const weak=subjects.filter(s=>goalIncludes(s.id)).map(s=>({id:s.id,...subjProgress(s.id)})).filter(x=>x.accuracy!==null&&x.accuracy<70&&x.done<x.items.length).sort((a,b)=>a.accuracy-b.accuracy)[0];if(weak)return not.find(l=>l.s===weak.id)||not[0];return not.sort((a,b)=>a.n-b.n)[0]}
function studyTopic(d){const index=(dateObj(d).getUTCDay()+6)%7;return ["Fundamentos","Lógica","Leitura","Matemática","Desafio","Revisão geral","Descanso e checklist"][index]}
const homeGroups=[
 {title:"Aprender",description:"Comece no seu nível e avance passo a passo.",tone:"teal",tiles:[
 ["primeiros-passos","✦","Começar do zero","Missões em ordem, com orientação"],["diagnostico","◎","Diagnóstico","Descubra seu nível"],["trilhas","▤","Aprender","Aulas avulsas, no seu ritmo"],["meu-plano","↗","Plano adaptativo","Estudo no seu ritmo"],["professor","◈","Marina","Professora virtual"],["laboratorio","▦","Laboratório","Cálculos e exemplos visuais"]]},
 {title:"Praticar e revisar",description:"Aprenda com cada acerto e cada erro.",tone:"violet",tiles:[
 ["pratica","✓","Exercícios","Prática com explicações"],["simulados","◷","Simulados","Treine para a prova"],["desafio","✎","Desafios","Resolução de problemas"],["revisao-espacada","↻","Repetição espaçada","Reforce sua memória"],["revisao","↺","Revisão de erros","Corrija suas dificuldades"],["progresso","▥","Desempenho","Acompanhe sua evolução"]]},
 {title:"Explorar e organizar",description:"Encontre materiais e acompanhe as novidades.",tone:"blue",tiles:[
 ["perfil","◉","Meu perfil","Progresso por matéria"],["biblioteca","▥","Biblioteca Viva","Livros, vídeos e materiais"],["radar","◉","Radar","Curadoria de fontes"],["novidades","✧","Atualizações","O que foi adicionado"],["agenda","▦","Agenda","Planeje seu estudo"]]}
];
function homeTile(tile,tone){const [route,icon,title,description]=tile;return `<a class="home-tile tone-${tone}" href="#${route}"><span class="home-tile-icon" aria-hidden="true">${icon}</span><span class="home-tile-copy"><strong>${title}</strong><small>${description}</small></span><span class="home-tile-arrow" aria-hidden="true">›</span></a>`}
function resumeQuizCard(mode="any"){if(!quiz||quiz.result||(mode==="exam"&&quiz.mode!=="exam")||(mode==="practice"&&quiz.mode==="exam"))return "";const answered=Object.keys(quiz.answers).length,href=quiz.mode==="exam"?"#simulados/ativo":"#pratica/ativa";return `<div class="resume-session"><div><strong>Sessão em andamento</strong><p>${safe(quiz.title)} · questão ${quiz.index+1} de ${quiz.questions.length} · ${answered} respondidas</p></div>${link("Retomar",href,"primary")}</div>`}
function evolutionData(s=null){const attempts=s?state.attempts.filter(a=>a.s===s):state.attempts,now=attempts.filter(a=>a.day===dateKey()),last=attempts.slice(-10),prior=attempts.slice(-20,-10),rate=arr=>arr.length?Math.round(arr.filter(a=>a.ok).length/arr.length*100):null;return{today:now.length,good:attempts.filter(a=>a.ok).length,recent:rate(last),previous:rate(prior),delta:last.length>=10&&prior.length>=5?rate(last)-rate(prior):null}}
function evolutionLabel(e){return e.delta===null?"Responda mais questões para comparar sua evolução.":e.delta>0?"+"+e.delta+" pontos percentuais de acerto nos últimos 10 exercícios.":e.delta<0?e.delta+" pontos percentuais nos últimos 10 exercícios. Revise os temas difíceis.":"Precisão estável nos últimos 10 exercícios."}
function nextActivityLesson(id){
 const current=lessons.find(l=>l.id===id);if(!current)return null;
 const ordered=subjectLessonOrder(current.s),at=ordered.findIndex(l=>l.id===id);
 return [...ordered.slice(at+1),...ordered.slice(0,at)].find(l=>!state.done[l.id])||null;
}
function nextActivityLink(id,label="Próxima atividade →"){
 const next=nextActivityLesson(id),subject=lessons.find(l=>l.id===id)?.s;
 return link(next?label:"Voltar às aulas",next?"#aula/"+next.id:"#"+subjectRoute("trilhas",subject),"primary");
}
function savedLabel(text="Resposta registrada"){
 return '<p class="activity-saved" role="status"><span aria-hidden="true">✓</span> '+safe(text)+' · <span data-save-status>'+ (progressAvailable?"Progresso salvo neste dispositivo":"Não foi possível salvar. Exporte seu progresso.")+'</span></p>';
}
function focusQuestion(target=".qbox h2"){
 const el=$(target);if(el){el.setAttribute("tabindex","-1");el.focus({preventScroll:true});el.scrollIntoView({block:"start",behavior:"instant"})}
}
function compactFeedback(q,choice){
 const ok=choice===q.c,l=lessons.find(x=>x.id===q.lid),note=mentorNotes[q.id]||generatedTips[q.lid]||q.mentor||{};
 return '<div class="activity-feedback '+(ok?"is-correct":"is-error")+'" role="status"><strong>'+ (ok?"✓ Você acertou!":"Vamos corrigir juntos.")+'</strong><p><b>Resposta correta:</b> '+safe(q.a[q.c])+'</p>'+learningParagraphs(note.solution||q.e||l?.ex||"Confira o conceito.")+'</div><details class="activity-details"><summary>Explicação completa e exemplos</summary>'+mentorPanel(q,choice)+'</details>';
}
function renderHome(){
 const s=selectedSubject(),a=stats(),selected=s?subjProgress(s):null,active=quiz&&!quiz.result&&(!s||quizSubject()===s),paused=s?journeyActive(s):mission&&mission.phase!=="done"?mission:subjects.map(x=>journeyActive(x.id)).find(Boolean),draft=learnData().draft;
 const next=s?subjectNext(s):nextLesson();
 const current=active?{t:quiz.title,href:quiz.mode==="exam"?"#simulados/ativo":"#pratica/ativa",cta:"Retomar atividade",note:"Questão "+(quiz.index+1)+" de "+quiz.questions.length}:paused?{t:lessons.find(l=>l.id===paused.id)?.t,href:"#primeiros-passos/"+paused.id,cta:"Retomar missão",note:"Missão em andamento"}:draft&&!s?{t:"Descubra seu nível",href:"#diagnostico",cta:"Retomar atividade",note:"Avaliação em andamento"}:{t:next.t,href:"#aula/"+next.id,cta:a.done||a.n?"Continuar estudando":"Começar a estudar",note:SUB[next.s].name};
 return `<div class="home-heading"><div><h1>O que vamos estudar hoje?</h1></div>${s?btn("Todas as matérias","clearSubject","outline"):""}</div>
 <section class="home-continue" aria-labelledby="home-continue-title"><div class="home-continue-content"><span class="home-kicker">${active||paused?"Atividade em andamento":"Seu próximo passo"}</span><h2 id="home-continue-title">${safe(current.t)}</h2><p>${safe(current.note)}</p>${link(current.cta,current.href,"primary")}</div><img class="home-dolphin" src="./assets/clever-dolphin.svg" alt="" width="96" height="96">${selected?`<div class="home-continue-progress"><div class="row between"><span>${safe(SUB[s].name)}</span><strong>${selected.done}/${selected.items.length}</strong></div>${progress(selected.pct,"#c5f36d")}</div>`:""}</section>
 ${subjectChooser("Escolha uma matéria")}
 ${dailyStudyCard()}
 <nav class="home-mode-switch" aria-label="Escolher modo de estudo">${[["primeiros-passos"+(s?"/"+s:""),"✦","Começar do zero","Missões em sequência"],["trilhas"+(s?"/"+s:""),"▤","Aprender","Aulas em ordem livre"]].map((t,i)=>homeTile(t,i?"blue":"teal")).join("")}</nav>`;
}
function subjectActions(s){return '<div class="home-tile-grid primary-study-grid">'+[[subjectRoute("primeiros-passos",s),"✦","Trilha guiada","Aprenda passo a passo"],[subjectRoute("pratica",s),"✓","Praticar questões","Treine com feedback"],[subjectRoute("revisao",s),"↻","Revisar erros","Reforce o aprendizado"],[subjectRoute("revisao-espacada",s),"◎","Revisão espaçada","Reforce a memória"]].map(t=>homeTile(t,"teal")).join("")+'</div>'}
function catalogSubject(){const id=location.hash.split("/")[1];return SUB[id]?id:null}
function catalogLessons(s){
 // Interleave subjects so the all-subject catalog never defaults to mathematics.
 const sets=s?[subjectLessonOrder(s)]:subjects.map(x=>subjectLessonOrder(x.id));
 const all=[];for(let i=0;i<Math.max(...sets.map(a=>a.length));i++)for(const ls of sets)if(ls[i])all.push(ls[i]);
 const norm=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const term=norm(trailQuery);
 return all.filter(l=>(!trailLevel||l.n===trailLevel)&&(!term||norm([l.t,l.body,SUB[l.s].name,levels[l.n]].map(x=>window.CDLanguage?.matchText(x)||x).join(" ")).includes(term)));
}
function catalogLesson(l){
 const s=SUB[l.s],done=!!state.done[l.id];
 return `<a class="catalog-lesson" href="#aula/${l.id}"><div class="catalog-lesson-top"><span class="catalog-symbol" style="--subject-color:${s.color}" aria-hidden="true">${s.icon}</span><span class="catalog-subject">${safe(s.name)}</span>${pill(l.enrichment?"Universitário":levels[l.n],levelClass[l.n])}</div><h3>${safe(l.t)}</h3><p class="catalog-lesson-meta">${done?"✓ Aula concluída":"Teoria, exemplo e exercícios"}</p><span class="catalog-open">${done?"Rever aula":"Abrir aula"} <span aria-hidden="true">→</span></span></a>`;
}
function catalogResults(s){
 const ls=catalogLessons(s);
 return `<div class="catalog-result-head"><h2>Encontre sua aula</h2><span class="muted" role="status">${ls.length} <span>aulas encontradas</span></span></div>${ls.length?'<div class="catalog-grid">'+ls.slice(0,trailLimit).map(catalogLesson).join("")+'</div>':empty("Nenhuma aula encontrada","Tente outro assunto ou ajuste os filtros.")}${ls.length>trailLimit?'<div class="catalog-more">'+btn("Mostrar mais aulas","catalogMore","outline")+'</div>':""}`;
}
function renderTrails(){
 const s=catalogSubject(),p=s?subjProgress(s):null;
 return `<div class="lesson-catalog"><header class="catalog-hero"><div><h1>Escolha o que aprender</h1><p>Estude qualquer assunto, sem ordem obrigatória.</p></div><div class="catalog-hero-icon" aria-hidden="true">▤</div><label class="catalog-search-label" for="trailSearch">O que você quer aprender?</label><div class="catalog-search-box"><span aria-hidden="true">⌕</span><input id="trailSearch" type="search" autocomplete="off" placeholder="Ex.: frações, verbos, energia" value="${safe(trailQuery)}"></div></header>
 <section class="catalog-filters" aria-label="Filtros de aulas"><h2>Matérias</h2><div class="catalog-chips"><a href="#trilhas" class="${!s?"active":""}" ${!s?'aria-current="page"':""}>Todas</a>${subjects.map(x=>`<a href="#trilhas/${x.id}" class="${s===x.id?"active":""}" ${s===x.id?'aria-current="page"':""}><span aria-hidden="true">${x.icon}</span> ${safe(x.name)}</a>`).join("")}</div><h2>Nível</h2><div class="catalog-chips">${["Todos os níveis",...levels.slice(1)].map((x,i)=>`<button type="button" class="${trailLevel===i?"active":""}" aria-pressed="${trailLevel===i}" data-action="trailLevel:${i}">${x}</button>`).join("")}</div></section>
 ${s?`<section class="catalog-subject-summary"><div><h2>${safe(SUB[s].name)}</h2><p>${p.done} de ${p.items.length} aulas concluídas</p>${progress(p.pct,SUB[s].color)}</div><b>${p.pct}%</b></section>`:""}
 <section id="trailResults">${catalogResults(s)}</section></div>`;
}
function renderLesson(id){
 const l=lessons.find(x=>x.id===id);if(!l)return empty("Aula indisponível","Este conteúdo não está disponível.");
 const s=SUB[l.s],related=resources.filter(r=>r.s===l.s).slice(0,4),done=!!state.done[l.id];
 return `<div class="row between lesson-local-nav">${link("Voltar","#trilhas/"+l.s,"outline")}${pill(s.name)}${pill(l.enrichment?"Universitário":levels[l.n],levelClass[l.n])}</div>
 <div class="grid lesson-layout"><div class="stack"><section class="panel lesson-header" style="border-left-color:${s.color}"><h1>${safe(l.t)}</h1>${pill(done?"Concluída":"Em estudo",done?"green":"blue")}</section><section class="panel lesson-content"><h2>Conceito</h2>${learningParagraphs(l.body)}<div class="example"><b>Exemplo resolvido</b>${learningParagraphs(l.ex)}</div><details class="activity-details"><summary>Técnica de estudo</summary><p>Explique a ideia com suas palavras.</p><p>Resolva sem consultar o exemplo.</p></details></section>
 <section class="panel"><h2>Exercícios</h2><p class="muted">Resolva e confira a explicação.</p><div class="row">${btn(quiz&&!quiz.result&&quiz.returnTo==="aula/"+l.id?"Retomar exercícios":done?"Revisar exercícios":"Resolver exercícios","lessonQuiz:"+l.id,done?"outline":"primary")}${done?nextActivityLink(l.id):""}</div>${done?savedLabel("Aula concluída"):'<p class="small muted">Responda todas as questões para concluir.</p>'}</section>
 <details class="panel activity-details"><summary>Controle de conclusão</summary>${btn(done?"Reabrir aula":"Marcar leitura como concluída","complete:"+l.id,"outline")}<p class="small muted">A leitura concluída não comprova domínio.</p></details></div>
 ${related.length?`<aside class="stack lesson-side"><section class="panel"><h2>Materiais relacionados</h2><div class="stack">${related.map(r=>`<a class="lesson-row" href="${safe(r.url)}" target="_blank" rel="noopener noreferrer"><div class="flex"><b>${safe(r.title)}</b><p>${safe(r.source)}</p></div></a>`).join("")}</div><p class="small muted">Links externos exigem internet.</p></section></aside>`:""}</div>`;
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function qRandom(l,q,index){let correct=q.a[q.c],options=shuffle(q.a);return {...q,a:options,c:options.indexOf(correct),id:l.id+"-q"+index,s:l.s,topic:l.t,lid:l.id,n:l.n,enrichment:!!l.enrichment}}
function staticBank(){return lessons.flatMap(l=>l.qs.map((q,i)=>qRandom(l,q,i)))}
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const fmtNum=n=>Number(n).toLocaleString("pt-BR",{maximumFractionDigits:4});
function numQ(lid,prompt,right,wrong,ex){let l=lessons.find(x=>x.id===lid);let values=[...new Set([right,...wrong])];for(let step=1;values.length<4;step++){if(!values.includes(right+step))values.push(right+step)}let opt=shuffle(values.slice(0,4).map(fmtNum));return{q:prompt,a:opt,c:opt.indexOf(fmtNum(right)),e:ex,id:lid+"-g-"+prompt,s:l.s,lid:l.id,topic:l.t,n:l.n}}
function generatedBank(){let out=[];for(let i=0;i<5;i++){
let a=rnd(3,14),b=rnd(2,9),c=rnd(2,8);out.push(numQ("mat-1",a+" + "+b+" × "+c+" = ?",a+b*c,[(a+b)*c,a+b+c,a*b+c],"A multiplicação tem prioridade sobre a adição. Calcule "+b+" × "+c+" = "+b*c+". Depois faça "+a+" + "+b*c+" = "+(a+b*c)+". Confira que não há parênteses mudando a ordem."));
let base=rnd(2,12)*100,p=rnd(1,5)*10,result=base*(100-p)/100;out.push(numQ("mat-5","Um produto de R$ "+base+" recebe desconto de "+p+"%. Qual é o preço em reais?",result,[base+base*p/100,base-p,base*p/100],"Calcule o desconto: "+p+"/100 × "+base+" = "+(base*p/100)+" reais. Subtraia do valor original: "+base+" − "+(base*p/100)+" = "+result+" reais. Outra forma: multiplique por "+fmtNum((100-p)/100)+". "));
let x=rnd(2,15),k=rnd(2,9),d=rnd(3,12);out.push(numQ("mat-6",k+"x + "+d+" = "+(k*x+d)+". Qual é x?",x,[x+1,x-1,k*x],"Subtraia "+d+" dos dois lados para obter "+k+"x = "+(k*x)+". Divida os dois lados por "+k+": x = "+x+". Confira: "+k+" × "+x+" + "+d+" = "+(k*x+d)+". "));
let unit=rnd(3,25),n=rnd(3,8),m=n+rnd(2,5);out.push(numQ("mat-4",n+" itens custam R$ "+(n*unit)+". Quanto custam "+m+" itens, em reais?",m*unit,[n*unit,m*unit+unit,m],"Como o preço unitário é constante, divida "+(n*unit)+" por "+n+" = "+unit+" reais por item. Multiplique "+m+" × "+unit+" = "+(m*unit)+" reais. A relação é diretamente proporcional."));
let r=rnd(2,9),f=rnd(1,20);out.push(numQ("log-1",[f,f+r,f+2*r,f+3*r].join(", ")+", ... Qual o próximo termo?",f+4*r,[f+3*r+1,f+5*r,f+4*r+1],"Compare os termos: "+(f+r)+" − "+f+" = "+r+"; a diferença seguinte também é "+r+". Some essa mesma diferença ao último termo: "+(f+3*r)+" + "+r+" = "+(f+4*r)+". "));
let p2=rnd(2,10),q2=p2+rnd(3,8);out.push(numQ("mat-12","Qual é a área de um retângulo de lados "+p2+" e "+q2+"?",p2*q2,[2*(p2+q2),p2+q2,p2*q2+1],"A área mede a superfície. Multiplique os lados adjacentes: "+p2+" × "+q2+" = "+(p2*q2)+" unidades quadradas. O perímetro seria 2 × ("+p2+" + "+q2+"), uma medida diferente."));
let g=rnd(3,15),dd=rnd(1,4);out.push(numQ("mat-14", "Qual é a média dos valores "+[g-dd,g,g+dd,g+2*dd].join(", ")+"?",g+dd/2,[g,g+dd,g+2*dd],"Some os quatro valores: "+[g-dd,g,g+dd,g+2*dd].join(" + ")+" = "+(4*g+2*dd)+". Divida pela quantidade de observações, 4: média = "+fmtNum(g+dd/2)+". "));
let kk=rnd(2,6),ini=rnd(2,7);out.push(numQ("mat-16","PG: "+ini+", "+ini*kk+", "+ini*kk*kk+", ...",ini*kk**3,[ini*kk**2+kk,ini*kk**2+ini,ini*kk**4],"Compare a razão entre termos: "+(ini*kk)+" ÷ "+ini+" = "+kk+" e "+(ini*kk*kk)+" ÷ "+(ini*kk)+" = "+kk+". Multiplique o último por essa razão: "+(ini*kk*kk)+" × "+kk+" = "+(ini*kk**3)+". "));
let i1=rnd(10,25),i2=rnd(10,25),both=rnd(2,9);out.push(numQ("log-5",i1+" pessoas gostam de A, "+i2+" de B, "+both+" de ambos. Quantas gostam de pelo menos um?",i1+i2-both,[i1+i2,i1+i2+both,both],"Some "+i1+" + "+i2+" = "+(i1+i2)+". As "+both+" pessoas de ambos os grupos foram contadas duas vezes. Subtraia uma vez: "+(i1+i2)+" − "+both+" = "+(i1+i2-both)+". "));
}return out}
function allQuestions(){return [...staticBank(),...generatedBank()]}
function record(q,i,mode,save=true){let ok=i===q.c;const a={id:q.id,s:q.s,lid:q.lid,topic:q.topic,ok,at:Date.now(),day:dateKey(),mode};state.attempts.push(a);state.attempts=state.attempts.slice(-2500);if(ok)delete state.errors[q.id];else state.errors[q.id]={...q,chosen:i,at:Date.now()};reviewAfter(q,ok);if(save)persist();return ok}
function startQuiz(questions,mode,title,returnTo="pratica",minutes=30){if(quiz&&!quiz.result&&!quiz.completedAt&&!confirm(window.CDLanguage?.tr("Você tem uma sessão em andamento. Deseja substituí-la? As respostas registradas são preservadas.")||"Você tem uma sessão em andamento. Deseja substituí-la? As respostas registradas são preservadas.")){return}if(!questions.length){setToast("Não há questões neste filtro.");return}quiz={questions,mode,title,returnTo,index:0,answers:{},result:false,started:Date.now(),end:mode==="exam"?Date.now()+minutes*60000:0,minutes};go(mode==="exam"?"simulados/ativo":"pratica/ativa");saveSession()}
function startPractice({s="todos",n=0,size=10}={}){let bank=allQuestions().filter(q=>!q.enrichment&&(s==="todos"||q.s===s)&&(!n||q.n===n));startQuiz(shuffle(bank).slice(0,size),"practice",SUB[s]?"Treino de questões · "+SUB[s].name:"Treino de questões",subjectRoute("pratica",s))}
function startExam(size,minutes){let bank=allQuestions().filter(q=>!q.enrichment&&["mat","log","por"].includes(q.s));let count=Math.floor(size/3),qs=[];for(let s of ["mat","log","por"])qs.push(...shuffle(bank.filter(q=>q.s===s)).slice(0,count+(s==="mat"?size%3:0)));startQuiz(shuffle(qs),"exam","Simulado objetivo","simulados",minutes)}
function registerQuizCompletion(){
 if(!quiz||quiz.completedAt)return;
 const total=quiz.questions.length;
 if(quiz.mode!=="exam"&&!quiz.questions.every((_,i)=>quiz.answers[i]!==undefined))return;
 quiz.good=quiz.questions.filter((q,i)=>quiz.answers[i]===q.c).length;
 quiz.completedAt=Date.now();
 const lid=quiz.returnTo?.startsWith("aula/")?quiz.returnTo.slice(5):null;
 if(lid&&lessons.some(l=>l.id===lid)&&quiz.mode!=="exam")state.done[lid]??=quiz.completedAt;
 state.history.unshift({title:quiz.title,subject:quizSubject(),mode:quiz.mode,good:quiz.good,total,date:dateKey(),spent:Math.max(1,Math.round((quiz.completedAt-quiz.started)/60000))});
 state.history=state.history.slice(0,100);
}
function finishQuiz(){
 if(!quiz||quiz.result)return;
 if(quiz.mode==="exam"){
  const unanswered=quiz.questions.length-Object.keys(quiz.answers).length;
  quiz.questions.forEach((q,i)=>record(q,quiz.answers[i]??-1,quiz.mode,false));if(unanswered)setToast(unanswered+" questão(ões) ficaram em branco.");
 }
 registerQuizCompletion();
 if(!quiz.completedAt)return;
 quiz.result=true;persist();render();focusQuestion(".result-score");
}
function resultNext(){
 const lid=quiz.returnTo?.startsWith("aula/")?quiz.returnTo.slice(5):null;
 if(quiz.mode==="exam")return link("Novo simulado","#simulados","primary");
 if(lid)return nextActivityLink(lid);
 if(/^(revisao|revisao-espacada)(\/|$)/.test(quiz.returnTo||""))return link("Continuar revisão","#"+quiz.returnTo,"primary");
 return btn("Próxima atividade →","nextPractice","primary");
}
function renderPractice(){
 const activeRoute=location.hash.endsWith("/ativa");
 if(activeRoute&&quiz&&quiz.mode!=="exam")return renderQuiz();
 if(activeRoute)return head("Resolva a questão","Nenhum treino em andamento.")+empty("Inicie um treino","Escolha a matéria e a quantidade.",link("Escolher exercícios","#pratica","primary"));
 const subject=routeSubject();practiceFilter=subject||"todos";
 return head("Pratique seus conhecimentos"+(subject?" · "+safe(SUB[subject].name):""),"Responda uma questão por vez.")+sectionSubjectFilter("pratica",subject)+((!subject||quizSubject()===subject)?resumeQuizCard("practice"):"")+(!subject?goalPicker():"")+
 '<div class="panel activity-start"><h2>Treino recomendado</h2><p class="muted">'+(subject?"Questões desta matéria, ajustadas ao seu nível.":"10 questões ajustadas ao seu nível.")+'</p>'+btn("Começar treino","learnStart"+(subject?":"+subject:""),"primary")+'</div>'+
 '<section class="panel"><h2>Personalizar treino</h2><div class="filter">'+["Todos os níveis",...levels.slice(1)].map((x,i)=>'<button class="'+(practiceLevel===i?"active":"")+'" aria-pressed="'+(practiceLevel===i)+'" data-action="practiceLevel:'+i+'">'+x+'</button>').join("")+'</div><div class="form-row"><label>Quantidade<select id="practiceSize"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label></div>'+btn("Iniciar treino personalizado","practiceStart","primary")+'<p class="small muted">Cada resposta recebe uma explicação. Sem cronômetro.</p></section>';
}
function renderExam(){
 if(location.hash.endsWith("/ativo"))return quiz?.mode==="exam"?renderQuiz():head("Sua avaliação","Nenhum simulado em andamento.")+empty("Escolha uma avaliação","Nenhum treino foi alterado.",link("Escolher simulado","#simulados","primary"));
 const exams=state.history.filter(h=>h.mode==="exam");
 return head("Teste seus conhecimentos","Escolha a duração da avaliação.")+resumeQuizCard("exam")+studyGoalExamCards()+section("Resultados anteriores")+'<div class="panel">'+(exams.length?historyHtml(exams.slice(0,8)):'<p class="muted">Ainda não há resultados.</p>')+'</div>';
}
function clock(sec){return String(Math.floor(Math.max(0,sec)/60)).padStart(2,"0")+":"+String(Math.max(0,sec)%60).padStart(2,"0")}
function quizRouteMatches(){return !!quiz&&(quiz.mode==="exam"?location.hash==="#simulados/ativo":location.hash==="#pratica/ativa")}
function renderQuiz(){
 if(!quiz)return empty("Nenhum treino em andamento","Inicie uma atividade para praticar.",link("Escolher atividade","#pratica","primary"));
 const total=quiz.questions.length;
 if(quiz.result){
  const p=Math.round(quiz.good/total*100);
  return head(quiz.mode==="exam"?"Avaliação concluída":"Atividade concluída",safe(quiz.title))+`<div class="panel activity-result"><div class="result-score">${p}%</div><h2>${quiz.good} de ${total} acertos</h2><p class="muted">${p>=85?"Ótimo trabalho!":p>=60?"Bom progresso.":"Cada tentativa conta."}</p>${savedLabel("Atividade concluída")} ${progress(p)}<div class="activity-next">${resultNext()}${quiz.questions.some((q,i)=>quiz.answers[i]!==q.c)?btn("Refazer erros","retryQuizErrors","outline"):""}${link("Voltar","#"+quiz.returnTo,"outline")}</div></div><details class="panel activity-details"><summary>Gabarito comentado (${total} questões)</summary><div class="stack">${quiz.questions.map((q,i)=>`<article class="activity-result-question"><h3>${i+1}. ${safe(q.q)}</h3><p class="small"><b>Sua resposta:</b> ${safe(q.a[quiz.answers[i]]??"Em branco")}</p>${mentorPanel(q,quiz.answers[i])}</article>`).join("")}</div></details>`;
 }
 const q=quiz.questions[quiz.index],v=quiz.answers[quiz.index],answered=v!==undefined,immediate=quiz.mode!=="exam",count=Object.keys(quiz.answers).length,p=Math.round(count/total*100),last=quiz.index===total-1;
 const lessonId=quiz.returnTo?.startsWith("aula/")?quiz.returnTo.slice(5):null;
 return `<div class="head activity-head"><div><h1>${immediate?"Resolva a questão":"Sua avaliação"}</h1><p>${safe(quiz.title)} · Questão ${quiz.index+1} de ${total}</p></div>${immediate?btn("Pausar treino","pausePractice","outline"):`<div class="panel"><small class="muted">Tempo restante</small><div class="timer" data-exam>${clock(Math.ceil((quiz.end-Date.now())/1000))}</div></div>`}</div>
 <div class="activity-progress"><div class="row between"><b class="small">${count} de ${total} respondidas</b><span class="small muted">${p}%</span></div>${progress(p)}</div>
 <div class="${immediate?"activity-layout":"grid lesson-layout"}"><div class="panel qbox"><div class="row">${pill(SUB[q.s].name)}${pill(levels[q.n],levelClass[q.n])}</div><h2>${safe(q.q)}</h2><div class="options">${q.a.map((x,i)=>`<button type="button" class="option ${answered&&immediate?(i===q.c?"correct":i===v?"wrong":""):i===v?"selected":""}" data-action="answer:${i}" aria-pressed="${i===v}" ${answered&&immediate?"disabled":""}><span class="letter">${String.fromCharCode(65+i)}</span><span>${safe(x)}</span></button>`).join("")}</div>
 ${immediate?(answered?`${compactFeedback(q,v)}${savedLabel(last&&lessonId?"Aula concluída":last?"Atividade concluída":"Resposta registrada")}${quiz.mode==="adaptive"&&quiz.adaptNotice?`<p class="small muted">${safe(quiz.adaptNotice)}</p>`:""}<div class="activity-next">${last&&lessonId?`${btn("Próxima atividade →","advanceLesson","primary")}${btn("Ver resultado","nextQ","outline")}`:btn(last?"Ver resultado da atividade":"Próxima atividade →","nextQ","primary")}</div>`:"<p class='small muted'>Escolha uma alternativa para receber a correção.</p>"):`<div class="row between" style="margin-top:18px">${quiz.index>0?btn("Anterior","prevQ","outline"):"<span></span>"}${btn(last?"Entregar simulado":"Próxima questão →","nextQ","primary")}</div>`}</div>
 ${!immediate?`<aside class="panel lesson-side"><h3>Questões</h3><div class="question-nav">${quiz.questions.map((_,i)=>`<button class="${quiz.index===i?"current":""} ${quiz.answers[i]!==undefined?"answered":""}" data-action="jumpQ:${i}">${i+1}</button>`).join("")}</div><p class="muted small">O gabarito aparece após a entrega.</p>${btn("Entregar simulado","finishQuiz","secondary")}</aside>`:""}</div>`;
}
function reviewErrors(s=routeSubject()){return Object.values(state.errors).filter(q=>!s||q.s===s).sort((a,b)=>b.at-a.at)}
function renderReview(){
 const s=routeSubject(),es=reviewErrors(s);
 return head("Aprenda com seus erros"+(s?" · "+safe(SUB[s].name):""),"Refaça as questões que você errou.",es.length?btn("Refazer todas","reviewAll"):"")+sectionSubjectFilter("revisao",s)+(es.length?'<p class="muted">'+es.length+' <span>questões pendentes</span></p><div class="stack">'+es.map((q,i)=>`<article class="panel"><div class="row between">${pill(SUB[q.s].name)}${pill(levels[q.n],levelClass[q.n])}</div><h3>${safe(q.q)}</h3><p class="small muted">Sua resposta anterior: ${safe(q.a[q.chosen]??"Em branco")}</p><details class="activity-details"><summary>Ver explicação</summary>${mentorPanel(q,q.chosen)}</details>${btn("Refazer questão","reviewOne:"+i,"primary")}</article>`).join("")+'</div>':empty("Nenhum erro pendente","As novas tentativas corrigidas são registradas."))+'<p class="small muted">Errar faz parte do aprendizado.</p>';
}
function historyHtml(items){return items.map(h=>`<div class="history-row"><div><b>${safe(h.title)}</b><p class="muted small">${fmtDate(h.date)} • ${h.spent} min</p></div><b>${h.good}/${h.total}</b>${pill(Math.round(h.good/h.total*100)+"%",h.good/h.total>=.7?"green":"orange")}</div>`).join("")}
function streak(){let count=0,d=dateKey();if(!state.attempts.some(a=>a.day===d)&&!state.study[d])d=addDays(d,-1);for(let i=0;i<400;i++){if(state.attempts.some(a=>a.day===d)||state.study[d]){count++;d=addDays(d,-1)}else break}return count}
function renderSubjectPerformance(s){
 const p=subjProgress(s),e=evolutionData(s),attempts=state.attempts.filter(a=>a.s===s),days=Array.from({length:7},(_,i)=>{const d=addDays(dateKey(),i-6),q=attempts.filter(a=>a.day===d);return {d,n:q.length,good:q.filter(a=>a.ok).length}});
 return head("Seu desempenho em "+safe(SUB[s].name),"Somente atividades desta matéria.")+sectionSubjectFilter("progresso",s)+subjectMetrics(s)+evidencePanel(s)+'<section class="panel evolution-panel"><h2>Resultados recentes</h2><p>'+safe(evolutionLabel(e))+'</p><div class="evolution-totals"><div><b>'+e.good+'</b><small>Acertos acumulados</small></div><div><b>'+e.today+'</b><small>Respostas hoje</small></div><div><b>'+p.done+'/'+p.items.length+'</b><small>Aulas concluídas</small></div></div><h3>Últimos 7 dias</h3><div class="evolution-days">'+days.map(d=>'<div class="evolution-day"><span>'+fmtDate(d.d)+'</span><div class="chartbar"><i style="width:'+(d.n?100*d.good/d.n:0)+'%;background:var(--success)"></i></div><b>'+(d.n?d.good+"/"+d.n:"—")+'</b></div>').join("")+'</div><p class="small muted">Acertos / respostas. Dias sem atividades aparecem como —.</p></section>'+section("Respostas recentes")+'<div class="panel stack">'+(attempts.length?attempts.slice(-10).reverse().map(a=>'<div class="row between"><div><b>'+safe(lessons.find(l=>l.id===a.lid)?.t||a.topic||SUB[s].name)+'</b><p class="small muted">'+fmtDate(a.day)+'</p></div>'+pill(a.ok?"Acertou":"Revisar",a.ok?"green":"orange")+'</div>').join(""):'<p class="muted">Nenhuma resposta registrada nesta matéria.</p>')+'</div><div class="row">'+btn("Exportar progresso","export","outline")+'</div>';
}
function renderPerformance(){const subject=routeSubject();if(subject)return renderSubjectPerformance(subject);let a=stats(),e=evolutionData();const days=Array.from({length:7},(_,i)=>{const d=addDays(dateKey(),i-6),q=state.attempts.filter(x=>x.day===d);return {d,n:q.length,good:q.filter(x=>x.ok).length}});return head("Sua evolução","Acompanhe seu desempenho.")+sectionSubjectFilter("progresso",null)+evidencePanel()+`<div class="grid g4">${[["◎",a.n?a.pct+"%":"—","Acertos gerais"],["▤",a.n,"Respostas registradas"],["◷",a.minutes,"Minutos de foco"],["✦",streak(),"Dias consecutivos"]].map(m=>`<div class="panel metric"><span class="metric-icon">${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div></div>`).join("")}</div><section class="panel evolution-panel"><div><h2>Resultados recentes</h2><p>${safe(evolutionLabel(e))}</p><span data-save-status class="small muted">${progressAvailable?"Progresso salvo neste dispositivo":"Não foi possível salvar. Exporte seu progresso."}</span></div><div class="evolution-totals"><div><b>${e.good}</b><small>Acertos acumulados</small></div><div><b>${e.today}</b><small>Respostas hoje</small></div><div><b>${a.done}/${lessons.length}</b><small>Aulas concluídas</small></div></div><h3>Últimos 7 dias</h3><div class="evolution-days">${days.map(d=>`<div class="evolution-day"><span>${fmtDate(d.d)}</span><div class="chartbar"><i style="width:${d.n?100*d.good/d.n:0}%;background:var(--success)"></i></div><b>${d.n?d.good+"/"+d.n:"—"}</b></div>`).join("")}</div><p class="small muted">Acertos / respostas. Dias sem atividades aparecem como —.</p></section><div class="grid g2" style="margin-top:18px"><div class="panel"><h2>Precisão por matéria</h2><div class="bar-chart">${subjects.map(s=>{let x=subjProgress(s.id);return`<div><div class="chart-label"><a class="text-link" href="#progresso/${s.id}">${s.name}</a><span>${x.accuracy===null?"Sem dados":x.accuracy+"%"}</span></div><div class="chartbar"><i style="width:${x.accuracy??0}%;background:${s.color}"></i></div></div>`}).join("")}</div><div class="notice">Meta sugerida: 85% de acertos. Não é uma nota oficial.</div></div><div class="panel"><h2>Aulas concluídas</h2><div class="bar-chart">${subjects.map(s=>{let x=subjProgress(s.id);return`<div><div class="chart-label"><a class="text-link" href="#progresso/${s.id}">${s.name}</a><span>${x.done}/${x.items.length}</span></div><div class="chartbar"><i style="width:${x.pct}%;background:${s.color}"></i></div></div>`}).join("")}</div></div></div>${section("Histórico de atividades")}<div class="panel">${state.history.length?historyHtml(state.history.slice(0,15)):"<p class='muted'>Ainda não há atividades concluídas.</p>"}</div><div class="row" style="margin-top:18px">${btn("Exportar progresso","export","outline")}<span class="small muted"><span data-save-status>${progressAvailable?"Progresso salvo neste dispositivo":"Não foi possível salvar. Exporte seu progresso."}</span></span></div>`}
function renderLibrary(){let selected=location.hash.split("/")[1];libFilter=selected&&SUB[selected]?selected:"todos";let list=resources.concat((feed.resources||[]).map((r,i)=>({...r,id:r.id||"live"+i})));if(libFav)list=list.filter(r=>state.favorites.includes(r.id));list=list.filter(r=>(libFilter==="todos"||r.s===libFilter||r.s==="todos")&&(libType==="Todos"||r.type===libType)&&(!libQuery||[r.title,r.desc,r.source].map(x=>window.CDLanguage?.matchText(x)||x).join(" ").toLocaleLowerCase("pt-BR").includes(libQuery.toLocaleLowerCase("pt-BR"))));return head("Biblioteca de estudos","Livros, apostilas, canais de vídeo, ferramentas e fontes oficiais organizadas por matéria. As descrições e treinos autorais ficam disponíveis offline; os links externos exigem conexão.")+`<div class="panel" style="margin-bottom:18px"><input type="search" id="libSearch" placeholder="Pesquisar materiais, canais, livros..." value="${safe(libQuery)}">${subjectButtons(libFilter,"libFilter")}<div class="filter">${["Todos","Oficial","Livro","Apostila","Vídeo","Site"].map(t=>`<button class="${libType===t?"active":""}" data-action="libType:${t}">${t}</button>`).join("")}<button class="${libFav?"active":""}" data-action="libFav">★ Favoritos</button></div><div class="row between"><span class="small muted">${list.length} materiais encontrados</span>${btn("Limpar filtros","clearLibrary","mini outline")}</div></div><div id="resourceList" class="grid g3">${list.map(resourceCard).join("")}</div>${list.length?"":empty("Nenhum material encontrado","Experimente remover filtros ou pesquisar outro termo.")}`}
function resourceCard(r){return `<article class="panel resource"><div class="row between">${pill(r.type,r.type==="Oficial"?"green":r.type==="Vídeo"?"orange":"blue")}<button class="iconbutton star" aria-label="${state.favorites.includes(r.id)?"Remover favorito":"Favoritar"}" data-action="favorite:${safe(r.id)}">${state.favorites.includes(r.id)?"★":"☆"}</button></div><h3>${safe(r.title)}</h3><details class="activity-details resource-details"><summary>Descrição e conteúdo</summary>${learningParagraphs(r.desc)}</details>${window.CDLanguage?.en&&window.CDLanguage.tr(r.desc)===r.desc?'<p class="small muted">Original source content (Portuguese)</p>':""}<div class="row between"><span class="small muted">${safe(r.source)}</span>${external("Acessar",r.url,"mini outline")}</div></article>`}
function renderWriting(){let p=prompts[writingIndex],draft=state.drafts[writingIndex]||"",checked=state.checks[writingIndex]||{},checklist=["Identifiquei o problema e o público afetado.","Apresentei uma tese e uma solução clara.","Expliquei como a solução funciona e quem a executará.","Considerei riscos, acessibilidade e viabilidade.","Propus indicadores mensuráveis de sucesso.","Revisei coerência, gramática e pontuação."];return head("Pratique sua escrita","Leia o tema e escreva sua solução.")+`<div class="grid lesson-layout"><div class="stack"><div class="panel"><div class="row between">${pill("TEMA AUTORAL","green")}${btn("Trocar tema","nextPrompt","mini outline")}</div><h2 style="margin:15px 0 9px">${safe(p.title)}</h2>${learningParagraphs(p.body)}<div class="example"><b>Estrutura sugerida:</b><ol><li>Defina o problema.</li><li>Explique causas e consequências.</li><li>Proponha uma solução.</li><li>Explique a aplicação, os riscos e a avaliação.</li></ol></div></div><div class="panel"><div class="row between"><h2>Sua resposta</h2><span class="small muted" id="wordcount">${draft.trim()?draft.trim().split(/\s+/).length:0} palavras</span></div><textarea id="draft" placeholder="Escreva sua proposta aqui..." style="margin-top:14px">${safe(draft)}</textarea><div class="row between" style="margin-top:12px"><span class="small muted">Rascunho salvo automaticamente</span><div class="row">${btn("Orientar revisão","mentorWriting","primary")}${btn("Exportar texto","exportDraft","outline")}</div></div><div id="writingMentor"></div></div></div><aside class="stack lesson-side"><div class="panel"><h3>Checklist de autoavaliação</h3><p class="small muted" style="margin:8px 0">Autoavaliação. Não substitui a correção de um professor.</p>${checklist.map((c,i)=>`<label class="checkline"><input type="checkbox" data-write-check="${i}" ${checked[i]?"checked":""}>${safe(c)}</label>`).join("")}<div class="row between" style="margin-top:14px"><b id="rubricCount">${Object.values(checked).filter(Boolean).length}/6 critérios</b>${pill("AUTOAVALIAÇÃO","blue")}</div><div id="rubricBar">${progress(Object.values(checked).filter(Boolean).length/6*100)}</div></div></aside></div>`}
function renderAgenda(){let start=dateKey(),startWeek=addDays(start,-((dateObj(start).getUTCDay()+6)%7)),end=addDays(startWeek,6),ds=[];for(let d=startWeek;d<=end;d=addDays(d,1))ds.push(d);let cur=nextLesson();return head("Sua rotina de estudos","Defina uma meta e organize sua semana.")+`<div class="grid g2"><div class="panel"><h2>Meta diária</h2><p class="muted small" style="margin:8px 0 12px">Escolha de 15 a 180 minutos.</p><div class="form-row"><label>Minutos por dia<input id="goalInput" type="number" min="15" max="180" step="5" value="${state.goal}"></label><label>Hoje já focou<input disabled value="${state.study[dateKey()]||0} min" class="search-input"></label></div>${btn("Salvar meta","saveGoal")}</div><div class="panel home-focus"><div><h2>Temporizador de foco</h2><p class="small">${safe(pomodoro.mode)}</p></div><div class="home-clock" data-pomo>${clock(pomodoro.left)}</div><div class="row">${btn(pomodoro.running?"Pausar":"Iniciar","pomodoro","primary")}${btn("Reiniciar","pomoreset","outline")}</div></div></div>${section("Calendário semanal")}<div class="panel"><div class="calendar">${["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map(x=>`<span class="day-label">${x}</span>`).join("")}${ds.map(d=>`<div class="day ${d===dateKey()?"today":""} ${state.study[d]||state.attempts.some(a=>a.day===d)?"done":""}" title="${safe(fmtDate(d)+" • "+studyTopic(d))}"><strong>${Number(d.slice(-2))}</strong><span>${safe(studyTopic(d))}</span>${d===dateKey()?"<span>Hoje</span>":""}${state.study[d]||state.attempts.some(a=>a.day===d)?"<span>✓</span>":""}</div>`).join("")}</div><p class="small muted">A programação é uma sugestão. Ajuste à sua rotina e descanse.</p></div>`;}
function feedCard(i){return `<article class="feed-item"><div class="row between">${pill(i.type||"Material",i.type==="Oficial"?"green":"blue")}<span class="small muted">${safe(i.date||feed.updated)}</span></div><h3>${safe(i.title)}</h3>${i.s&&SUB[i.s]?pill(SUB[i.s].name):""}<details class="activity-details"><summary>Ver recomendação</summary>${learningParagraphs(i.desc)}</details>${window.CDLanguage?.en&&window.CDLanguage.tr(i.desc)===i.desc?'<p class="small muted">Original source content (Portuguese)</p>':""}<div class="row between"><span class="small muted">${safe(i.source||"Fonte")}</span>${external("Consultar fonte",i.url,"mini outline")}</div></article>`}
function renderRadar(){return head("Recomendações recentes","Sugestões de estudo e informações recentes.",btn("Atualizar recomendações","refreshFeed","outline"))+`<section class="notice"><div class="row between"><b>Última curadoria: ${safe(feed.updated)}</b>${pill(feedOnline?"Dados sincronizados":"Dados disponíveis neste aparelho",feedOnline?"green":"blue")}</div><p>Atualizações precisam de internet.</p><p>Confira informações na fonte original.</p></section><div class="grid g2">${feed.items.length?feed.items.map(feedCard).join(""):empty("Nenhuma recomendação disponível","As novas recomendações aparecem após a atualização.")}</div>`;}
function render(){window.CleverMarinaUI?.unmount();let r=route(),id=location.hash.split("/")[1]||"";if(!names[r])r="inicio";const focused=routeSubject();if(focused&&r!=="inicio")state.selectedSubject=focused;$("#crumb").textContent=names[r];$$("[data-route]").forEach(a=>{if(["pratica","progresso","revisao","revisao-espacada","biblioteca"].includes(a.dataset.route))a.setAttribute("href","#"+subjectRoute(a.dataset.route,selectedSubject()))});$$("nav a").forEach(a=>a.classList.toggle("active",a.dataset.route===(r==="aula"?"trilhas":r)));$$(".nav-group").forEach(g=>{if(g.querySelector("a.active"))g.open=true});let content;switch(r){case"perfil":content=id==="editar"?renderProfileEdit():renderProfile();break;case"meu-plano":content=renderLearning();break;case"diagnostico":content=renderDiagnostic();break;case"professor":content='<div id="marina-react-root"><div class="marina-studio-loading">Preparando a sala da Marina…</div></div>';break;case"revisao-espacada":content=renderSpaced();break;case"laboratorio":content=renderLab();break;case"primeiros-passos":content=renderJourney();break;case"novidades":content=renderNews();break;case"trilhas":content=renderTrails();break;case"aula":content=renderLesson(id);break;case"pratica":content=renderPractice();break;case"simulados":content=renderExam();break;case"revisao":content=renderReview();break;case"progresso":content=renderPerformance();break;case"biblioteca":content=renderLibrary();break;case"desafio":content=renderWriting();break;case"agenda":content=renderAgenda();break;case"radar":content=renderRadar();break;default:content=renderHome()}main.innerHTML=`<div class="page ${r}">${content}</div>`;const category=({progresso:"perfil",aula:"trilhas","meu-plano":"trilhas",diagnostico:"trilhas",professor:"trilhas",laboratorio:"trilhas",simulados:"pratica",desafio:"pratica","revisao-espacada":"pratica",revisao:"pratica",radar:"biblioteca",novidades:"biblioteca"})[r]||r;$$(".mobile-nav a").forEach(a=>{const active=a.dataset.route===category;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});$("#mobileMore").classList.toggle("active",["agenda","biblioteca","radar","novidades"].includes(r));document.body.classList.toggle("marina-immersive",r==="professor");if(r==="professor")window.CleverMarinaUI?.mount(document.getElementById("marina-react-root"));updateSide();updateProfileNav();document.title=names[r]+" | Clever Dolphin";closeMenu();saveSession()}
function exportText(filename,content,type="text/plain"){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function searchGlobal(q=""){const norm=x=>String(x??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),term=norm(q).trim(),match=x=>norm(x).includes(term),row=(title,meta,href,attr="")=>`<a class="lesson-row" href="${safe(href)}" data-searchlink ${attr}><div class="flex"><b>${safe(title)}</b><p>${safe(meta)}</p></div><span aria-hidden="true">›</span></a>`,groups=homeGroups.flatMap(g=>g.tiles),pages=groups.filter(t=>match(t.slice(2).map(x=>window.CDLanguage?.matchText(x)||x).join(" "))).slice(0,6),ls=lessons.filter(l=>match([l.t,l.body,SUB[l.s].name].map(x=>window.CDLanguage?.matchText(x)||x).join(" "))).slice(0,12),rs=resources.concat(feed.resources||[]).filter(r=>match([r.title,r.desc,r.source].map(x=>window.CDLanguage?.matchText(x)||x).join(" "))).slice(0,10),rad=(feed.items||[]).filter(r=>match([r.title,r.desc,r.source].map(x=>window.CDLanguage?.matchText(x)||x).join(" "))).slice(0,8);
 const section=(title,items)=>items.length?`<h3 class="search-group-title">${title}</h3>${items.join("")}`:"";
 $("#searchResults").innerHTML=section("Páginas",pages.map(t=>row(t[2],t[3],"#"+t[0])))+section("Aulas",ls.map(l=>row(l.t,"Aula · "+SUB[l.s].name,"#aula/"+l.id)))+section("Biblioteca Viva",rs.map(r=>row(r.title,r.type+" · "+r.source,"#biblioteca",`data-search-library="${safe(r.title)}"`)))+section("Radar",rad.map((r)=>row(r.title,r.type+" · "+r.source,"#radar",`data-search-radar="${safe(r.title)}"`)))||"<p class='muted'>Nenhum resultado. Tente outro termo.</p>";
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");const searchLink=e.target.closest("[data-searchlink]");if(searchLink){$("#searchDialog").close();if(searchLink.dataset.searchLibrary!==undefined){e.preventDefault();libFilter="todos";libType="Todos";libFav=false;libQuery=searchLink.dataset.searchLibrary;go("biblioteca");return;}if(searchLink.dataset.searchRadar!==undefined){e.preventDefault();const title=searchLink.dataset.searchRadar;go("radar");setTimeout(()=>{const card=$$(".feed-item").find(el=>el.querySelector("h3")?.textContent===(window.CDLanguage?.tr(title)||title));card?.scrollIntoView({block:"center"});if(card){card.setAttribute("tabindex","-1");card.focus({preventScroll:true})}},120);return;}}if(!b)return;let [act,p,p2]=b.dataset.action.split(":");switch(act){
case"journeyTheory":case"journeyStart":case"journeyChoose":case"journeyCheck":case"journeyRetry":case"journeyNext":journeyAction(act,p);break;
case"newsFilter":case"newsSeen":newsAction(act,p);break;
case"learnStart":case"diagnosticStart":case"diagChoose":case"diagPrev":case"diagNext":case"spacedToday":case"spacedOne":case"tutorPrompt":case"labStep":learnAction(act,p);break;
case"clearSubject":state.selectedSubject=null;persist();go("inicio");break;
case"trail":trailFilter=p;trailLevel=0;go("trilhas"+(p==="todos"?"":"/"+p));break;
case"trailLevel":trailLevel=Number(p);trailLimit=12;render();break;
case"catalogMore":trailLimit+=12;$("#trailResults").innerHTML=catalogResults(catalogSubject());break;
case"studyGoal":if(Object.hasOwn(studyGoals,p)){state.objective=p;persist();render()}break;
case"dailyFive":startQuiz(learnAdaptiveBank("todos",5),"adaptive","Treino de hoje","pratica");break;
case"goalExam":goalExamStart(Number(p),Number(p2));break;
case"practiceFilter":practiceCustomOpen=true;practiceFilter=p;go(subjectRoute("pratica",p));break;
case"practiceLevel":practiceCustomOpen=true;practiceLevel=Number(p);render();break;
case"practiceStart":startPractice({s:routeSubject()||"todos",n:practiceLevel,size:Number($("#practiceSize")?.value||10)});break;
case"quick":startPractice({s:p,size:10});break;
case"dailyPractice":startPractice({s:nextLesson().s,size:10});break;
case"lessonQuiz":{let l=lessons.find(x=>x.id===p);if(!l)return;if(quiz&&!quiz.result&&quiz.returnTo==="aula/"+p){go("pratica/ativa");return}startQuiz(shuffle([...l.qs.map((q,i)=>qRandom(l,q,i)),...generatedBank().filter(q=>q.lid===p).slice(0,3)]),"practice",l.t,"aula/"+l.id);break}
case"complete":if(state.done[p])delete state.done[p];else state.done[p]=Date.now();persist();setToast(state.done[p]?"Aula concluída. Muito bem!":"Aula reaberta.");render();break;
case"exam":startExam(Number(p),Number(p2));break;
case"answer":if(!quiz||quiz.result||!quizRouteMatches())return;let idx=quiz.index,i=Number(p);if(quiz.mode!=="exam"&&quiz.answers[idx]!==undefined)return;quiz.answers[idx]=i;if(quiz.mode!=="exam"){const correct=record(quiz.questions[idx],i,quiz.mode,false);if(quiz.mode==="adaptive")learnAdaptNext(quiz.questions[idx],correct,idx);registerQuizCompletion()}persist();render();if(quiz.mode!=="exam"){const fb=$(".activity-feedback");if(fb){fb.setAttribute("tabindex","-1");fb.focus({preventScroll:true});fb.scrollIntoView({block:"nearest",behavior:"instant"})}}break;
case"nextQ":if(!quiz||quiz.result||!quizRouteMatches()||(quiz.mode!=="exam"&&quiz.answers[quiz.index]===undefined))return;if(quiz.index===quiz.questions.length-1){if(quiz.mode==="exam"&&!confirm("Entregar o simulado e revelar o gabarito?"))return;finishQuiz()}else{quiz.index++;persist();render();focusQuestion()}break;
 case"nextPractice":if(!quizRouteMatches()||!quiz.result||quiz.mode==="exam")return;learnStart(quizSubject()||"todos");break;
 case"advanceLesson":{if(!quizRouteMatches()||!quiz||!quiz.returnTo?.startsWith("aula/")||!quiz.questions.every((_,i)=>quiz.answers[i]!==undefined))return;registerQuizCompletion();quiz.result=true;const next=nextActivityLesson(quiz.returnTo.slice(5));persist();go(next?"aula/"+next.id:subjectRoute("trilhas",quizSubject()));break;}
 case"pausePractice":if(!quizRouteMatches()||quiz.mode==="exam")return;saveSession();go(subjectRoute("pratica",quizSubject()));break;
case"prevQ":if(!quizRouteMatches()||quiz.mode!=="exam"||quiz.result)return;quiz.index=Math.max(0,quiz.index-1);render();break;
case"jumpQ":if(!quizRouteMatches()||quiz.mode!=="exam"||quiz.result)return;quiz.index=Number(p);render();break;
case"finishQuiz":if(!quizRouteMatches()||quiz.mode!=="exam"||quiz.result)return;if(confirm("Entregar o simulado? Esta ação revela o gabarito."))finishQuiz();break;
case"endPractice":if(confirm("Encerrar treino? As respostas já foram salvas.")){quiz=null;go("pratica");saveSession()}break;
case"retryQuizErrors":{if(!quizRouteMatches()||!quiz.result)return;const wrong=quiz.questions.filter((q,i)=>quiz.answers[i]!==q.c);if(wrong.length)startQuiz(shuffle(wrong),"practice","Nova tentativa",subjectRoute("pratica",quizSubject()));break;}
case"reviewAll":startQuiz(shuffle(reviewErrors()),"practice","Revisão de erros",subjectRoute("revisao",routeSubject()));break;
case"reviewOne":{let q=reviewErrors()[Number(p)];if(q)startQuiz([q],"practice","Revisão de erro",subjectRoute("revisao",routeSubject()));break}
case"clearLibrary":libFilter="todos";libType="Todos";libFav=false;libQuery="";go("biblioteca");break;
case"libFilter":libFilter=p;go("biblioteca"+(p==="todos"?"":"/"+p));break;
case"libType":libType=p;render();break;
case"libFav":libFav=!libFav;render();break;
case"favorite":{let i=state.favorites.indexOf(p);if(i<0)state.favorites.push(p);else state.favorites.splice(i,1);persist();render();break}
case"mentorWriting":showWritingMentor();break;
case"nextPrompt":writingIndex=(writingIndex+1)%prompts.length;render();break;
case"exportDraft":exportText("desafio-clever-dolphin-"+(writingIndex+1)+".txt",prompts[writingIndex].title+"\n\n"+(state.drafts[writingIndex]||""));break;
case"saveGoal":{let n=Number($("#goalInput").value);if(n<15||n>180||!Number.isFinite(n)){setToast("Escolha uma meta entre 15 e 180 minutos.");return}state.goal=n;persist();setToast("Meta diária atualizada.");render();break}
case"pomodoro":if(pomodoro.running){pomodoro.left=Math.max(0,Math.ceil((pomodoro.end-Date.now())/1000));pomodoro.running=false}else{pomodoro.running=true;pomodoro.end=Date.now()+pomodoro.left*1000}render();break;
case"pomoreset":pomodoro={left:1500,running:false,end:0,mode:"Foco"};render();break;
case"refreshFeed":getFeed(true);break;
case"export":exportText("meu-progresso-clever-dolphin.json",JSON.stringify(state,null,2),"application/json");break;
}});
document.addEventListener("input",e=>{if(e.target.id==="libSearch"){libQuery=e.target.value;let pos=e.target.selectionStart;render();let el=$("#libSearch");el.focus();el.setSelectionRange(pos,pos)}if(e.target.id==="trailSearch"){trailQuery=e.target.value;trailLimit=12;const results=$("#trailResults");if(results)results.innerHTML=catalogResults(catalogSubject())}if(e.target.id==="globalSearch")searchGlobal(e.target.value);if(e.target.id==="draft"){state.drafts[writingIndex]=e.target.value;$("#wordcount").textContent=(e.target.value.trim()?e.target.value.trim().split(/\s+/).length:0)+" palavras";persist()}});
document.addEventListener("change",e=>{const scope=e.target.dataset.sectionScope;if(["pratica","progresso","revisao","revisao-espacada"].includes(scope)){go(subjectRoute(scope,e.target.value));return}if(e.target.dataset.writeCheck!==undefined){state.checks[writingIndex]??={};state.checks[writingIndex][e.target.dataset.writeCheck]=e.target.checked;persist();let n=Object.values(state.checks[writingIndex]).filter(Boolean).length;$("#rubricCount").textContent=n+"/6 critérios";$("#rubricBar").innerHTML=progress(n/6*100)}});


function toggleMenu(){const open=$("#sidebar").classList.toggle("open");$("#backdrop").hidden=!open;$("#menu").setAttribute("aria-expanded",String(open));$("#mobileMore").setAttribute("aria-expanded",String(open))}$("#menu").onclick=toggleMenu;$("#mobileMore").onclick=toggleMenu;$("#backdrop").onclick=closeMenu;
$("#themeBtn").onclick=()=>{state.theme=state.theme==="dark"?"light":"dark";setTheme();persist()};
$("#searchBtn").onclick=()=>{$("#searchDialog").showModal();$("#globalSearch").value="";searchGlobal();$("#globalSearch").focus()};$("#closeSearch").onclick=()=>$("#searchDialog").close();document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();$("#searchBtn").click()}});
window.addEventListener("hashchange",e=>{if(!appStarted)return;if(route()!=="trilhas"||!e.oldURL||!new URL(e.oldURL).hash.startsWith("#trilhas")){trailLevel=0;trailQuery=""}trailLimit=12;practiceLevel=0;render();window.scrollTo({top:0,behavior:"instant"})});
function tickStudyTimers(){if(!appStarted)return;
 if(pomodoro.running){pomodoro.left=Math.max(0,Math.ceil((pomodoro.end-Date.now())/1000));const el=$("[data-pomo]");if(el)el.textContent=clock(pomodoro.left);
  if(!pomodoro.left){pomodoro.running=false;const focus=pomodoro.mode==="Foco";if(focus){state.study[dateKey()]=(state.study[dateKey()]||0)+25;pomodoro.left=300;pomodoro.mode="Pausa";setToast("Foco concluído! Hora de descansar.")}else{pomodoro.left=1500;pomodoro.mode="Foco";setToast("Pausa concluída. Pronto para outra sessão?")}pomodoro.end=0;persist();if(route()==="inicio")render()}}
 if(quiz?.mode==="exam"&&!quiz.result){const left=Math.max(0,Math.ceil((quiz.end-Date.now())/1000));const el=$("[data-exam]");if(el)el.textContent=clock(left);if(!left){setToast("Tempo encerrado. Simulado entregue.");finishQuiz()}}
}
setInterval(tickStudyTimers,1000);
startApp();



