/* Clever Dolphin — jornada inicial e histórico de novidades. */
// Every lesson belongs to exactly one guided subject path. Legacy mission IDs remain unchanged.
const journeySubjectGroups=Object.fromEntries(subjects.map(s=>[s.id,s.id==="mat"?mathUnits:[1,2,3].map((n,i)=>({name:["Fundamentos","Intermediário","Desafio avançado"][i],subtitle:["Entenda as ideias essenciais.","Aplique o que aprendeu em novos contextos.","Conecte conceitos e resolva problemas."][i],color:["mint","blue","violet"][i],icon:s.icon,ids:lessons.filter(l=>l.s===s.id&&l.n===n).map(l=>l.id)})).filter(g=>g.ids.length)]));
const journeyGroups=Object.values(journeySubjectGroups).flat();
const journeyIds=journeyGroups.flatMap(g=>g.ids);
const journeyPathOf=id=>lessons.find(l=>l.id===id)?.s;
const journeyPathIds=path=>(journeySubjectGroups[path==="math"?"mat":path]||[]).flatMap(g=>g.ids);
const journeyPathUrl=path=>"#primeiros-passos/"+(path==="math"?"mat":path);
const journeyNextId=id=>{const ids=journeyPathIds(journeyPathOf(id)),i=ids.indexOf(id);return [...ids.slice(i+1),...ids.slice(0,i)].find(x=>!journeyDone(x))};
let mission = null;
let newsFilter = "all";
let newsDay = "all";
const featureLog = [
  {id:"profile-2026-12-30",date:"2026-12-30",title:"Perfil de aprendizagem",desc:"Perfil local com foto, dados opcionais, progresso por matéria, pontos fortes e interesses de estudo. A comunidade ainda não está conectada.",route:"#perfil",section:"Plataforma"},
  {id:"subject-paths-2026-12-30",date:"2026-12-30",title:"Trilhas e evolução por matéria",desc:"Cada matéria tem sua própria jornada guiada, exercícios, revisões e indicadores de progresso. A escolha e as respostas ficam salvas neste dispositivo.",route:"#trilhas",section:"Plataforma"},
  {id:"independent-2026-12-30",date:"2026-12-30",title:"Treinos independentes",desc:"A plataforma usa questões próprias e organização por áreas de estudo, sem vinculação a provas externas.",route:"#pratica",section:"Plataforma"},
  {id:"exam-expansion-2026-12-30",date:"2026-12-30",title:"Ciências da Natureza e Ciências Humanas",desc:"48 questões autorais com resolução comentada e 16 aulas novas em português e inglês. Treinos por objetivo, meta diária de cinco questões e indicadores de evolução.",route:"#pratica",section:"Plataforma"},
  {id:"bilingual-2026-12-29",date:"2026-12-29",title:"Idioma inglês e português",desc:"Interface, aulas, questões e materiais disponíveis em dois idiomas. A escolha é salva sem alterar o progresso.",route:"#inicio",section:"Plataforma"},
  {id:"math-mastery-2026-12-29",date:"2026-12-29",title:"Matemática do zero ao avançado",desc:"Trilha com 51 missões de matemática, explicações guiadas e exemplos passo a passo, do ensino fundamental à introdução universitária. Aprofundamento universitário opcional.",route:"#primeiros-passos",section:"Plataforma"},
  {id:"guided-flow-2026-12-29",date:"2026-12-29",title:"Nova jornada de estudo",desc:"Uma atividade por vez, botão Próxima atividade, registro imediato de respostas e aulas concluídas, retomada da sessão e início com navegação simplificada.",route:"#pratica",section:"Plataforma"},
  {id:"resume-sync-2026-12-29",date:"2026-12-29",title:"Estudos sem perder o progresso",desc:"Reconexão automática, recuperação de sessão, backup local e evolução por respostas e dias de estudo. A atualização do Radar e da Biblioteca Viva ocorre quando a internet retorna.",route:"#progresso",section:"Plataforma"},
  {id:"marina-2026-12-28",date:"2026-12-28",title:"Sala da Marina",desc:"Professora virtual original com voz e ditado quando disponíveis, lousa interativa, explicações do acervo e exercícios conectados ao desempenho e à revisão espaçada.",route:"#professor",section:"Plataforma"},
  {id:"adaptive-2026-12-27",date:"2026-12-27",title:"Aprendizagem personalizada e visual",desc:"Novo diagnóstico de 15 questões, plano adaptativo, revisão espaçada por tópico, professor virtual local e cinco experiências visuais. Duas aulas de cálculo mental foram adicionadas à trilha.",route:"#meu-plano",section:"Plataforma"},
  {id:"identidade-2026-12-27",date:"2026-12-27",title:"Identidade Clever Dolphin",desc:"Radar renomeado e mensagem inicial dedicada à aprendizagem com compreensão, mentoria comentada e revisão de dificuldades. A plataforma continua independente.",route:"#radar",section:"Plataforma"},
  {id:"mentor-2026-12-27",date:"2026-12-27",title:"Mentoria em cada resposta",desc:"Correções didáticas para todas as 84 questões preexistentes e exercícios gerados, tanto para acertos como para erros. Resoluções, pegadinhas, exemplos de transferência e fontes de concordância. A plataforma também recebeu a identidade Clever Dolphin.",route:"#pratica",section:"Plataforma"},
  {id:"journey-launch-2026-12-27", date:"2026-12-27", title:"Jornada para iniciantes",desc:"Uma trilha de 15 missões em quatro etapas, com teoria curta, exercícios guiados, feedback imediato, XP e sequência de dias. Progresso salvo neste navegador.",route:"#primeiros-passos",section:"Plataforma"},
  {id:"updates-launch-2026-12-27", date:"2026-12-27", title:"Histórico de atualizações",desc:"Nova página que reúne materiais, treinos, fontes oficiais e melhorias por data. As novas entradas do feed aparecem automaticamente após a publicação.",route:"#novidades",section:"Plataforma"}
];
function journeyData(){
  if(!state.journey || typeof state.journey!=="object")state.journey={};
  const j=state.journey;
  if(!j.completed||typeof j.completed!=="object")j.completed={};
  if(!j.days||typeof j.days!=="object")j.days={};
  if(!j.paused||typeof j.paused!=="object")j.paused={};
  return j;
}
function journeyDone(id){return !!(state.done[id]||journeyData().completed[id])}
function journeySummary(path="mat"){
  const j=journeyData(),ids=journeyPathIds(path),done=ids.filter(journeyDone).length;
  const xp=Object.keys(j.completed).filter(id=>ids.includes(id)).length*20;
  const days=new Set(state.attempts.filter(a=>ids.includes(a.lid)).map(a=>a.day));let day=dateKey(),streak=0;if(!days.has(day))day=addDays(day,-1);
  while(days.has(day)&&streak<370){streak++;day=addDays(day,-1)}
  const next=ids.find(id=>!journeyDone(id));
  return {done,xp,streak,next,total:ids.length,today:days.has(dateKey())};
}
function journeyUnlocked(id){
  const ids=journeyPathIds(journeyPathOf(id)),i=ids.indexOf(id);
  return i>=0&&(journeyDone(id)||i===0||id===ids.find(x=>!journeyDone(x))||journeyDone(ids[i-1])||mission?.id===id||!!journeyData().paused[id]);
}
function journeyLink(label,href,cls="journey-btn"){return '<a class="'+cls+'" href="'+safe(href)+'">'+safe(label)+'</a>'}
function journeyButton(label,action,cls="journey-btn",disabled=false){return '<button type="button" class="'+cls+'" data-action="'+safe(action)+'" '+(disabled?'disabled':'')+'>'+safe(label)+'</button>'}
function journeyActive(path){
 const j=journeyData(),ids=journeyPathIds(path);
 if(mission&&ids.includes(mission.id)&&mission.phase!=="done")return mission;
 return ids.map(id=>j.paused[id]).find(m=>m&&m.phase!=="done")||null;
}
function renderJourneyStart(){
 const paths=subjects.map(s=>({s,j:journeySummary(s.id),active:journeyActive(s.id)}));
 const resume=paths.find(x=>x.active&&x.s.id===selectedSubject())||paths.find(x=>x.active)||paths.find(x=>x.s.id===selectedSubject()&&x.j.done>0&&x.j.next)||paths.find(x=>x.j.done>0&&x.j.next);
 return `<div class="guided-start"><header class="guided-start-hero"><div><h1>Começar do zero</h1><p>Não precisa saber nada antes de começar. Vamos construir seu conhecimento, uma missão de cada vez.</p></div><img src="./assets/clever-dolphin.svg" width="112" height="112" alt=""></header>
 <section class="guided-method" aria-label="Como funciona"><div><span aria-hidden="true">1</span><b>Entenda</b><small>Uma ideia por vez</small></div><div><span aria-hidden="true">2</span><b>Pratique</b><small>Com pistas e correções</small></div><div><span aria-hidden="true">3</span><b>Avance</b><small>Desbloqueie novas missões</small></div></section>
 ${resume?`<section class="guided-resume"><div><small>Continue de onde parou</small><h2>${safe(resume.s.name)}</h2><p>${safe(lessons.find(l=>l.id===(resume.active?.id||resume.j.next))?.t||"")}</p></div>${journeyLink("Retomar missão →","#primeiros-passos/"+(resume.active?.id||resume.j.next))}</section>`:""}
 <section class="guided-paths"><h2>Escolha sua jornada</h2><p class="muted">Comece pelos fundamentos da matéria que você escolher.</p><div class="guided-path-list">${paths.map(({s,j,active})=>{const next=active?.id||j.next||journeyPathIds(s.id)[0],group=journeySubjectGroups[s.id].find(g=>g.ids.includes(next)),pct=Math.round(j.done/j.total*100);return `<a class="guided-path-card" href="#primeiros-passos/${s.id}"><span class="guided-path-icon" aria-hidden="true">${s.icon}</span><div class="guided-path-info"><h3>${safe(s.name)}</h3><p>${j.next?safe(group.name):"Trilha concluída"} · ${safe(lessons.find(l=>l.id===next).t)}</p><div class="guided-path-progress"><div class="journey-progress" role="progressbar" aria-label="Progresso da trilha" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><small>${j.done}/${j.total} <span>missões</span></small></div></div><span class="guided-path-cta">${j.next?(j.done||active?"Continuar":"Começar"):"Revisar"} <span aria-hidden="true">›</span></span></a>`}).join("")}</div></section></div>`;
}
function renderJourney(){
 const id=location.hash.split("/")[1],path=journeyIds.includes(id)?journeyPathOf(id):SUB[id]?id:null;
 if(!path)return renderJourneyStart();
 if(id&&journeyIds.includes(id)&&journeyUnlocked(id))return renderMission(id);
 const active=journeyActive(path),j=journeySummary(path),groups=journeySubjectGroups[path];
 const next=active?.id||j.next||journeyPathIds(path)[0];
 const activeGroup=groups.findIndex(g=>g.ids.includes(next)),pct=Math.round(j.done/j.total*100);
 const subject=SUB[path].name;
 const coreDone=mathJourneyIds.filter(id=>!lessons.find(l=>l.id===id)?.enrichment&&journeyDone(id)).length;
 const coreTotal=mathJourneyIds.filter(id=>!lessons.find(l=>l.id===id)?.enrichment).length;
 return `<div class="row between"><a class="text-link" href="#primeiros-passos">← Escolher jornada</a><a class="text-link" href="#trilhas/${path}">Explorar aulas</a></div>
 <section class="journey-head guided-journey-head"><div><h1>${path==="mat"?"Matemática do zero":safe(subject)}</h1><p>${path==="mat"?"Aprenda uma ideia por vez, do ensino fundamental à introdução universitária.":"Aprenda uma ideia por vez, com teoria, exemplo e prática."}</p><div class="journey-current"><small>${active?"Continue de onde parou":j.next?"Sua próxima missão":"Trilha concluída"}</small><strong>${safe(lessons.find(l=>l.id===next)?.t||"Revisar")}</strong></div>${journeyLink(active?"Retomar missão →":j.next?"Começar missão →":"Revisar primeira missão", "#primeiros-passos/"+next)}</div><div class="guided-journey-illustration" aria-hidden="true"><img src="./assets/clever-dolphin.svg" alt="" width="100" height="100"><span>${path==="mat"?"1 + 1 = 2":safe(SUB[path].icon)}</span></div></section>
 <div class="journey-stats"><div><span class="stat-flag">✓</span><div><small>Missões concluídas</small><strong>${j.done}/${j.total}</strong></div></div><div><span class="stat-gem">✦</span><div><small>Experiência</small><strong>${j.xp} XP</strong></div></div><div><span class="stat-flame">↗</span><div><small>Sequência</small><strong>${j.streak} ${j.streak===1?"dia":"dias"}</strong></div></div></div>
 <div class="row">${link("Ver evolução da matéria","#progresso/"+path,"outline")}</div><section class="panel guided-roadmap"><div class="journey-map-top"><h2>Sua trilha</h2><p>${pct}% concluído</p></div><div class="journey-progress" role="progressbar" aria-label="Progresso da trilha" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><p class="small muted">${path==="mat"?coreDone+" de "+coreTotal+" missões de base e aprofundamento escolar concluídas. A matemática universitária é opcional para o vestibular.":"Abra uma etapa para ver suas missões."}</p>
 <div class="guided-units">${groups.map((g,gi)=>{const count=g.ids.filter(journeyDone).length;return `<details class="guided-unit ${g.color}" ${gi===activeGroup?"open":""}><summary><span class="guided-unit-icon" aria-hidden="true">${g.icon}</span><span class="guided-unit-text"><small>${g.university?"Aprofundamento universitário":"Etapa "+(gi+1)}</small><strong>${safe(g.name)}</strong><span>${safe(g.subtitle)}</span></span><span class="guided-unit-count">${count}/${g.ids.length}</span></summary><div class="guided-missions">${g.ids.map((mid,i)=>{const l=lessons.find(x=>x.id===mid),done=journeyDone(mid),open=journeyUnlocked(mid),current=mid===next;return `<${open?"a":"div"} ${open?'href="#primeiros-passos/'+mid+'"':""} class="guided-mission ${done?"done":current?"current":open?"available":"locked"}"><span class="guided-mission-status" aria-hidden="true">${done?"✓":open?"○":"·"}</span><span><b>${safe(l.t)}</b><small>${done?"Concluída · revisar":current?"Próximo passo":open?"Disponível":"Conclua a missão anterior"}</small></span>${open?'<span class="guided-chevron" aria-hidden="true">›</span>':""}</${open?"a":"div"}>`}).join("")}</div></details>`}).join("")}</div></section>
 <details class="panel activity-details"><summary>Como estudar nesta trilha</summary><p>Leia o objetivo, siga cada passo do exemplo e tente a questão sozinho. Se errar, reveja a pista e tente novamente. Ao terminar, a missão é registrada e você segue para a próxima. Você pode voltar às missões concluídas sem perder XP.</p>${path==="mat"?"<p>As etapas universitárias são introdutórias, não equivalem a um curso de graduação, mestrado ou doutorado.</p>":""}</details>`;
}
function missionVisual(id){
 const dots=n=>Array.from({length:n},()=>'<i aria-hidden="true"></i>').join("");
 if(id==="mat-20")return '<figure class="teaching-visual"><figcaption>Como o número 347 é formado</figcaption><div class="place-value"><div><strong>3</strong><small>Centenas</small><b>300</b></div><div><strong>4</strong><small>Dezenas</small><b>40</b></div><div><strong>7</strong><small>Unidades</small><b>7</b></div></div><p>300 + 40 + 7 = 347</p></figure>';
 if(id==="mat-21")return '<figure class="teaching-visual"><figcaption>6 grupos de 4 = 24</figcaption><div class="number-groups" role="img" aria-label="Seis grupos de quatro pontos">'+Array.from({length:6},()=>'<span class="number-group">'+dots(4)+'</span>').join("")+'</div><p>4 + 4 + 4 + 4 + 4 + 4</p></figure>';
 if(id==="mat-22")return '<figure class="teaching-visual"><figcaption>23 ÷ 5 = 4 grupos e resto 3</figcaption><div class="number-groups" role="img" aria-label="Quatro grupos completos de cinco pontos e três pontos que sobraram">'+Array.from({length:4},()=>'<span class="number-group">'+dots(5)+'</span>').join("")+'<span class="number-group remainder">'+dots(3)+'</span></div><p>20 em grupos completos + 3 restantes</p></figure>';
 if(id==="mat-24")return '<figure class="teaching-visual"><figcaption>4 de 8 partes iguais</figcaption><div class="fraction-bar" role="img" aria-label="Barra dividida em oito partes iguais, quatro preenchidas">'+Array.from({length:8},(_,i)=>'<span class="'+(i<4?"filled":"")+'"></span>').join("")+'</div><p>4/8 = 1/2</p></figure>';
 if(id==="mat-23")return '<figure class="teaching-visual"><figcaption>De −3 a 2: avance cinco unidades</figcaption><div class="number-line" role="img" aria-label="Reta numérica de menos quatro a quatro, com menos três e dois marcados">'+Array.from({length:9},(_,i)=>'<span class="'+(i===1?"start":i===6?"finish":"")+'"><i></i><b>'+String(i-4).replace("-","−")+'</b></span>').join("")+'</div><p>−3 + 5 = 2</p></figure>';
 return "";
}
function missionTeaching(l){
 const g=mathGuide[l.id];if(!g)return '<section class="mission-theory"><h2>Primeiro, entenda</h2><p>'+safe(l.body)+'</p></section><section class="mission-example"><h2>Exemplo guiado</h2><p>'+safe(l.ex)+'</p></section><div class="mission-common"><strong>Explique com suas palavras</strong><p>Antes de responder, tente explicar por que o exemplo funciona. Depois, aplique a mesma ideia em uma situação diferente.</p></div>';
 return `<div class="mission-goal"><small>Você vai aprender</small><p>${safe(g.goal)}</p></div><section class="mission-theory"><h2>Entenda passo a passo</h2><ol class="teaching-steps">${g.steps.map(x=>`<li>${safe(x)}</li>`).join("")}</ol></section>${missionVisual(l.id)}<section class="mission-example worked-example"><h2>Vamos resolver juntos</h2><ol class="worked-steps">${g.example.map((x,i)=>`<li class="${i===g.example.length-1?"worked-result":""}"><span class="worked-number">${i===g.example.length-1?"✓":i+1}</span><span>${safe(x)}</span></li>`).join("")}</ol></section><div class="mission-common"><strong>Erro comum</strong><p>${safe(g.trap)}</p></div>${g.extra?`<details class="activity-details mission-depth"><summary>Quer entender mais a fundo?</summary><p>${safe(g.extra)}</p></details>`:""}`;
}
function renderMission(id){
 const l=lessons.find(x=>x.id===id),g=journeyGroups.find(x=>x.ids.includes(id)),path=journeyPathOf(id),ids=journeyPathIds(path),mapUrl=journeyPathUrl(path);
 if(!mission||mission.id!==id){
  const j=journeyData();
  if(mission&&mission.phase!=="done")j.paused[mission.id]=mission;
  const previous=j.paused[id];delete j.paused[id];
  mission=previous&&Array.isArray(previous.questions)&&previous.questions.length?previous:{id,phase:"learn",questions:l.qs.map((q,i)=>qRandom(l,q,i)),index:0,choice:null,checked:false,errors:0,start:Date.now()};
 }
 const m=mission,total=m.questions.length,guide=mathGuide[id],groupIndex=journeySubjectGroups[path].findIndex(x=>x.ids.includes(id));
 let body=`<div class="mission-top"><a href="${mapUrl}" class="mission-back">← Minha trilha</a><span>Etapa ${groupIndex+1} · ${safe(g.name)}</span></div>`;
 if(m.phase==="done"){
  const next=journeyNextId(id);
  return body+`<div class="mission-screen ${g.color} mission-finish"><div class="celebrate" aria-hidden="true">✓</div><h1>Missão concluída!</h1><p>Você acertou todas as questões de ${safe(l.t)}.</p>${savedLabel("Missão concluída")}<div class="mission-results"><div><strong>${m.earned?"+20":"0"} XP</strong><small>Experiência</small></div><div><strong>${total}/${total}</strong><small>Questões concluídas</small></div><div><strong>${m.errors}</strong><small>Tentativas extras</small></div></div>${next?journeyLink("Próxima atividade →","#primeiros-passos/"+next):journeyLink("Ver minha trilha",mapUrl)}${journeyLink("Voltar à trilha",mapUrl,"journey-btn ghost")}</div>`;
 }
 if(m.phase==="learn"){
  return body+`<div class="mission-screen ${g.color} guided-lesson"><div class="mission-concept"><span class="concept-icon" aria-hidden="true">${safe(g.icon)}</span><div><span class="journey-kicker">Missão ${ids.indexOf(id)+1} de ${ids.length} ${l.enrichment?"· Aprofundamento opcional":""}</span><h1>${safe(l.t)}</h1></div></div>${missionTeaching(l)}<p class="mission-reassure">No seu ritmo. Você pode consultar uma pista e tentar novamente.</p>${journeyButton(m.index||m.choice!==null?"Voltar à prática →":"Vamos praticar →","journeyStart")}</div>`;
 }
 const q=m.questions[m.index],ok=m.checked&&m.choice===q.c,mastered=m.index+(ok?1:0),p=Math.round(mastered/total*100);
 return body+`<div class="mission-screen ${g.color} mission-quiz guided-lesson"><div class="mission-qtop"><span>Questão ${m.index+1} de ${total}</span><span>✓ ${mastered} concluídas</span></div><div class="journey-progress" role="progressbar" aria-label="Questões concluídas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i></div><h1>${safe(q.q)}</h1><div class="mission-options">${q.a.map((answer,i)=>`<button type="button" class="mission-option ${m.checked?(i===q.c?"correct":i===m.choice?"incorrect":""):i===m.choice?"chosen":""}" data-action="journeyChoose:${i}" aria-pressed="${i===m.choice}" ${m.checked?"disabled":""}><span>${String.fromCharCode(65+i)}</span>${safe(answer)}</button>`).join("")}</div>
 ${!m.checked?`<details class="mission-hint"><summary>Preciso de uma pista</summary><p>${safe(q.hint||guide?.hint||l.body)}</p></details>`:`${compactFeedback(q,m.choice)}${!ok&&guide?`<div class="mission-common"><strong>Vamos por partes</strong><p>${safe(guide.hint)}</p><p>Veja este erro comum: ${safe(guide.trap)}</p></div>`:""}${savedLabel(ok&&m.index===total-1?"Missão concluída":"Resposta registrada")}`}
 <div class="guided-action">${m.checked?journeyButton(ok?"Próxima atividade →":"Tentar novamente",ok?"journeyNext":"journeyRetry"):journeyButton("Conferir resposta","journeyCheck","journey-btn",m.choice===null)}${journeyButton("Rever explicação","journeyTheory","journey-btn ghost")}</div></div>`;
}
function journeyAction(act,p){
  const m=mission;
  if(!m||route()!=="primeiros-passos"||!journeyUnlocked(m.id))return;
  if(act==="journeyStart"&&m.phase==="learn"){m.phase="quiz";persist();render();focusQuestion(".mission-quiz h1");return}
  if(act==="journeyTheory"&&m.phase==="quiz"){m.phase="learn";persist();render();focusQuestion(".mission-concept h1");return}
  if(m.phase!=="quiz")return;
  const q=m.questions[m.index];
  function registerMission(){
    if(m.completedAt)return;
    const j=journeyData();m.completedAt=Date.now();m.earned=!j.completed[m.id];j.completed[m.id]??=m.completedAt;j.days[dateKey()]=true;state.done[m.id]??=m.completedAt;const spent=Math.min(30,Math.max(1,Math.round((m.completedAt-m.start)/60000)));state.study[dateKey()]=(state.study[dateKey()]||0)+spent;state.history.unshift({title:lessons.find(x=>x.id===m.id).t,subject:journeyPathOf(m.id),mode:"journey",good:m.questions.length,total:m.questions.length,date:dateKey(),spent});state.history=state.history.slice(0,100);
  }
  if(act==="journeyChoose"&&!m.checked&&Number.isInteger(Number(p))&&Number(p)>=0&&Number(p)<q.a.length){m.choice=Number(p);render()}
  if(act==="journeyCheck"&&!m.checked&&m.choice!==null){m.checked=true;record(q,m.choice,"journey",false);if(m.choice!==q.c)m.errors++;else if(m.index===m.questions.length-1)registerMission();persist();render();focusQuestion(".activity-feedback")}
  if(act==="journeyRetry"&&m.checked&&m.choice!==q.c){m.choice=null;m.checked=false;render()}
  if(act==="journeyNext"&&m.checked&&m.choice===q.c){
    if(m.index+1<m.questions.length){m.index++;m.choice=null;m.checked=false}
    else{registerMission();m.phase="done";persist();setToast(m.earned?"Missão concluída. +20 XP!":"Revisão concluída!");const next=journeyNextId(m.id);if(next){go("primeiros-passos/"+next);return}}
    
    persist();render();focusQuestion(".mission-quiz h1")
  }
}
function newsEntries(){
  const map=new Map(), normalize=s=>String(s||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const add=(r,part)=>{
    if(!r||typeof r.title!=="string"||!/^https?:\/\//i.test(r.url||""))return;
    const date=/^\d{4}-\d{2}-\d{2}$/.test(r.date||"")?r.date:feed.updated||"";
    const key=date+"|"+normalize(r.title)+"|"+r.url.replace(/\/$/,"");
    const prior=map.get(key);
    if(prior){if(!prior.sections.includes(part))prior.sections.push(part);if(part==="Biblioteca"){prior.subject=r.s;prior.resourceType=r.type}if((r.desc||"").length>(prior.desc||"").length)prior.desc=r.desc;return}
    map.set(key,{...r,date,sections:[part],subject:r.s,resourceType:part==="Biblioteca"?r.type:null,kind:r.type==="Oficial"?"official":"material"})
  };
  (feed.items||[]).forEach(r=>add(r,"Radar"));(feed.resources||[]).forEach(r=>add(r,"Biblioteca"));
  const list=[...map.values(),...featureLog.map(x=>({...x,sections:[x.section],kind:"feature",source:"Clever Dolphin"}))];
  return list.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function newsFullDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)?dateObj(d).toLocaleDateString(window.CDLanguage?.lang||"pt-BR",{day:"numeric",month:"long",year:"numeric"}):"Data não informada"}
function newsKey(e){let str=[e.date,e.title,e.desc].join("|"),h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(36)}
function newsUnread(list){const seen=state.newsSeen||{};return list.filter(x=>!seen[newsKey(x)]).length}
function renderNews(){
  const entries=newsEntries(),latest=entries[0]?.date,latestCount=entries.filter(x=>x.date===latest).length,unread=newsUnread(entries),dates=[...new Set(entries.map(x=>x.date))],visible=entries.filter(x=>(newsFilter==="all"||x.kind===newsFilter)&&(newsDay==="all"||x.date===newsDay));
  const grouped=[...new Set(visible.map(x=>x.date))];
  return '<div class="news-hero"><div><span class="eyebrow">O SITE EVOLUI COM VOCÊ</span><h1>O que há de novo?</h1><p>Veja o conteúdo adicionado, as fontes oficiais e as melhorias da plataforma, organizados por dia.</p><div class="news-actions">'+btn("Sincronizar agora","refreshFeed","primary")+btn("Marcar como visto","newsSeen","outline")+'</div></div><div class="news-hero-icon" aria-hidden="true"><span>✦</span><span>↻</span><span>✧</span></div></div>'+
    '<div class="news-stats"><div><small>Última curadoria</small><strong>'+safe(feed.updated?newsFullDate(feed.updated):"Sem data")+'</strong><span class="news-status '+(feedOnline?'online':'')+'">'+(feedOnline?"Feed público carregado":"Exibindo dados disponíveis")+'</span></div><div><small>Entradas na data mais recente</small><strong>'+latestCount+'</strong><span>'+safe(latest?newsFullDate(latest):"—")+'</span></div><div><small>Ainda não vistas</small><strong>'+unread+'</strong><span>Neste navegador</span></div></div>'+
    '<div class="panel news-filters"><div><h2>Histórico</h2><p class="muted small">'+visible.length+' '+(visible.length===1?"entrada":"entradas")+'</p></div><div class="filter" aria-label="Filtrar atualizações">'+[["all","Tudo"],["material","Materiais e treinos"],["official","Informações oficiais"],["feature","Melhorias do site"]].map(x=>'<button class="'+(newsFilter===x[0]?'active':'')+'" aria-pressed="'+(newsFilter===x[0])+'" data-action="newsFilter:'+x[0]+'">'+x[1]+'</button>').join("")+'</div><label class="news-date-label">Data <select id="newsDate"><option value="all">Todas as datas</option>'+dates.map(d=>'<option value="'+safe(d)+'" '+(d===newsDay?'selected':'')+'>'+safe(newsFullDate(d))+'</option>').join("")+'</select></label></div>'+
    '<div class="news-timeline">'+grouped.map(d=>'<section class="news-group"><div class="news-date"><span aria-hidden="true"></span><div><h2>'+safe(newsFullDate(d))+'</h2><p>'+visible.filter(x=>x.date===d).length+' '+(visible.filter(x=>x.date===d).length===1?"entrada":"entradas")+'</p></div></div><div class="news-cards">'+visible.filter(x=>x.date===d).map(e=>'<article class="news-entry"><div class="news-entry-badges">'+(e.kind==="feature"?pill("Melhoria","green"):e.kind==="official"?pill("Oficial","green"):pill("Material","blue"))+e.sections.map(x=>pill(x)).join("")+(e.subject&&SUB[e.subject]?pill(SUB[e.subject].name):"")+(!(state.newsSeen||{})[newsKey(e)]?'<span class="news-new">Não visto</span>':'')+'</div><h3>'+safe(e.title)+'</h3><details><summary>Ver conteúdo adicionado ou atualizado</summary><p>'+safe(e.desc||"")+'</p></details><div class="news-entry-bottom"><span class="muted small">'+safe(e.source||"Clever Dolphin")+'</span>'+(e.route?link("Abrir página",e.route,"mini outline"):external("Consultar fonte",e.url,"mini outline"))+'</div></article>').join("")+'</div></section>').join("")+'</div>'+
    (visible.length?'':empty("Nenhuma atualização neste filtro","Selecione outra categoria ou data."))+'<p class="news-footnote">As datas são as registradas na curadoria pública. O histórico mostra as entradas atualmente mantidas no feed, não cada revisão intermediária do repositório. As melhorias da plataforma são registradas separadamente.</p>';
}
function newsAction(act,p){
  if(act==="newsFilter"){newsFilter=p;render()}
  if(act==="newsSeen"){state.newsSeen??={};newsEntries().forEach(e=>state.newsSeen[newsKey(e)]=true);persist();setToast("Atualizações marcadas como vistas.");render()}
}
document.addEventListener("change",e=>{if(e.target.id==="newsDate"){newsDay=e.target.value;render()}});

