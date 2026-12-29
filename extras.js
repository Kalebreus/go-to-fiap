/* Clever Dolphin — jornada inicial e histórico de novidades. */
const journeyGroups = [
  {name:"Fundamentos numéricos", subtitle:"Aprenda a somar e subtrair com calma e por partes.", color:"mint", icon:"＋", ids:["mat-18","mat-19"]},
  {name:"Primeiros passos", subtitle:"Ganhe confiança com números, padrões e leitura.", color:"mint", icon:"✦", ids:["mat-1","log-1","por-1","mat-2"]},
  {name:"Conectando ideias", subtitle:"Reconheça relações e aprenda a pensar com clareza.", color:"violet", icon:"◇", ids:["mat-3","log-2","por-2","mat-4"]},
  {name:"Problemas do dia a dia", subtitle:"Transforme situações comuns em soluções.", color:"amber", icon:"☀", ids:["mat-5","por-3","des-1","mat-6"]},
  {name:"Seu próximo nível", subtitle:"Use leitura, escrita e tecnologia com intenção.", color:"blue", icon:"✷", ids:["por-4","des-2","tec-1"]}
];
const journeyIds = journeyGroups.flatMap(g=>g.ids);
let mission = null;
let newsFilter = "all";
let newsDay = "all";
const featureLog = [
  {id:"guided-flow-2026-12-29",date:"2026-12-29",title:"Nova jornada de estudo",desc:"Uma atividade por vez, botão Próxima atividade, registro imediato de respostas e aulas concluídas, retomada da sessão e início com navegação simplificada.",route:"#pratica",section:"Plataforma"},
  {id:"resume-sync-2026-12-29",date:"2026-12-29",title:"Estudos sem perder o progresso",desc:"Reconexão automática, recuperação de sessão, backup local e evolução por respostas e dias de estudo. A atualização do Radar e da Biblioteca Viva ocorre quando a internet retorna.",route:"#progresso",section:"Plataforma"},
  {id:"marina-2026-12-28",date:"2026-12-28",title:"Sala da Marina",desc:"Professora virtual original com voz e ditado quando disponíveis, lousa interativa, explicações do acervo e exercícios conectados ao desempenho e à revisão espaçada.",route:"#professor",section:"Plataforma"},
  {id:"adaptive-2026-12-27",date:"2026-12-27",title:"Aprendizagem personalizada e visual",desc:"Novo diagnóstico de 15 questões, plano adaptativo, revisão espaçada por tópico, professor virtual local e cinco experiências visuais. Duas aulas de cálculo mental foram adicionadas à trilha.",route:"#meu-plano",section:"Plataforma"},
  {id:"identidade-2026-12-27",date:"2026-12-27",title:"Identidade Clever Dolphin",desc:"Radar renomeado e mensagem inicial dedicada à aprendizagem com compreensão, mentoria comentada e revisão de dificuldades. A plataforma continua independente da FIAP.",route:"#radar",section:"Plataforma"},
  {id:"mentor-2026-12-27",date:"2026-12-27",title:"Mentoria em cada resposta",desc:"Correções didáticas para todas as 84 questões preexistentes e exercícios gerados, tanto para acertos como para erros. Resoluções, pegadinhas, exemplos de transferência e fontes de concordância. A plataforma também recebeu a identidade Clever Dolphin.",route:"#pratica",section:"Plataforma"},
  {id:"journey-launch-2026-12-27", date:"2026-12-27", title:"Jornada para iniciantes",desc:"Uma trilha de 15 missões em quatro etapas, com teoria curta, exercícios guiados, feedback imediato, XP e sequência de dias. Progresso salvo neste navegador.",route:"#primeiros-passos",section:"Plataforma"},
  {id:"updates-launch-2026-12-27", date:"2026-12-27", title:"Histórico de atualizações",desc:"Nova página que reúne materiais, treinos, fontes oficiais e melhorias por data. As novas entradas do feed aparecem automaticamente após a publicação.",route:"#novidades",section:"Plataforma"}
];
function journeyData(){
  if(!state.journey || typeof state.journey!=="object")state.journey={};
  state.journey.completed??={}; state.journey.days??={};
  return state.journey;
}
function journeyDone(id){return !!(state.done[id]||journeyData().completed[id])}
function journeySummary(){
  const j=journeyData(),done=journeyIds.filter(journeyDone).length,
  xp=Object.keys(j.completed).filter(id=>journeyIds.includes(id)).length*20;
  let day=dateKey(),streak=0;
  if(!j.days[day])day=addDays(day,-1);
  while(j.days[day]&&streak<370){streak++;day=addDays(day,-1)}
  return {done,xp,streak,next:journeyIds.find(id=>!journeyDone(id)),today:!!j.days[dateKey()]};
}
function journeyUnlocked(id){const n=journeyIds.indexOf(id);return n>=0&&(journeyDone(id)||n===0||id==="mat-1"||journeyDone(journeyIds[n-1]))}
function journeyLink(label,href,cls="journey-btn"){return '<a class="'+cls+'" href="'+safe(href)+'">'+safe(label)+'</a>'}
function journeyButton(label,action,cls="journey-btn",disabled=false){return '<button type="button" class="'+cls+'" data-action="'+safe(action)+'" '+(disabled?'disabled':'')+'>'+safe(label)+'</button>'}
function renderJourney(){
  const id=location.hash.split("/")[1], j=journeySummary();
  if(id&&journeyUnlocked(id))return renderMission(id);
  // Keep a paused mission available when returning to the map.
  const completed=Math.round(j.done/journeyIds.length*100);
  return '<div class="journey-head"><div><span class="journey-kicker">APRENDER SEM PRESSA</span><h1>Sua jornada começa aqui.</h1><p>Uma pequena vitória por vez. Aprenda o essencial para a FIAP com missões de poucos minutos, no seu ritmo.</p>'+
    journeyLink(j.next?"Começar próxima missão":"Revisar primeira missão","#primeiros-passos/"+(j.next||journeyIds[0]))+
    '</div><div class="journey-art" aria-hidden="true"><div class="art-orbit orbit-a"></div><div class="art-orbit orbit-b"></div><div class="art-star star-a">✦</div><div class="art-star star-b">✧</div><div class="art-star star-c">•</div><div class="mascot"><div class="mascot-face"><i></i><i></i><span></span></div><div class="mascot-fin"></div><div class="mascot-foot"></div></div><div class="art-label">VAMOS NESSA!</div></div></div>'+
    '<div class="journey-stats"><div><span class="stat-gem">✦</span><div><small>Experiência</small><strong>'+j.xp+' XP</strong></div></div><div><span class="stat-flame">↗</span><div><small>Sequência</small><strong>'+j.streak+' '+(j.streak===1?"dia":"dias")+'</strong></div></div><div><span class="stat-flag">⚑</span><div><small>Missões</small><strong>'+j.done+' / '+journeyIds.length+'</strong></div></div></div>'+
    '<div class="journey-layout"><div class="journey-map"><div class="journey-map-top"><h2>Mapa de aprendizagem</h2><p>'+completed+'% concluído</p></div>'+
    '<div class="journey-progress" role="progressbar" aria-label="Progresso da jornada" aria-valuenow="'+completed+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+completed+'%"></i></div>'+
    journeyGroups.map((g,gi)=>'<section class="journey-unit '+g.color+'"><div class="unit-heading"><span class="unit-icon" aria-hidden="true">'+g.icon+'</span><div><small>ETAPA '+(gi+1)+'</small><h3>'+safe(g.name)+'</h3><p>'+safe(g.subtitle)+'</p></div><span class="unit-count">'+g.ids.filter(journeyDone).length+'/'+g.ids.length+'</span></div><div class="mission-path">'+g.ids.map((id,i)=>{
      const l=lessons.find(x=>x.id===id),done=journeyDone(id),open=journeyUnlocked(id),next=j.next===id;
      const badge=done?"✓":open?SUB[l.s].icon:"·";
      return '<div class="mission-stop '+(i%2?'right':'left')+' '+(done?'mastered':next?'current':open?'available':'locked')+'">'+(open?'<a href="#primeiros-passos/'+id+'" class="mission-node" aria-label="'+safe(l.t)+(done?', concluída':', disponível')+'">'+badge+'</a>':'<span class="mission-node" aria-label="Bloqueada">'+badge+'</span>')+'<div class="mission-text"><small>'+safe(SUB[l.s].name)+' · 3–5 min</small><strong>'+safe(l.t)+'</strong><span>'+(done?"Concluída • revisar":next?"Próxima missão":open?"Disponível":"Conclua a missão anterior")+'</span></div></div>'
    }).join("")+'</div></section>').join("")+'</div>'+
    '<aside class="journey-aside"><div class="journey-tip"><span class="tip-symbol" aria-hidden="true">☀</span><h3>Uma meta pequena</h3><p>Complete uma missão hoje. O importante é construir uma rotina, não acertar tudo na primeira tentativa.</p><div class="daily-mission"><span>'+ (j.today?'✓':'○')+'</span><strong>'+(j.today?'Meta de hoje cumprida!':'1 missão hoje')+'</strong></div></div><div class="journey-tip secondary-tip"><h3>Como funciona</h3><ul><li>Leia uma explicação curta.</li><li>Responda e receba feedback sem pressão.</li><li>Domine as questões para desbloquear a próxima missão.</li><li>Ganhe 20 XP pela primeira conclusão de cada missão.</li></ul><a href="#trilhas" class="text-link">Ver trilha completa</a></div></aside></div>';
}
function renderMission(id){
  const l=lessons.find(x=>x.id===id),g=journeyGroups.find(x=>x.ids.includes(id)),s=SUB[l.s];
  if(!mission||mission.id!==id)mission={id,phase:"learn",questions:l.qs.map((q,i)=>qRandom(l,q,i)),index:0,choice:null,checked:false,errors:0,start:Date.now()};
  const m=mission,total=m.questions.length;
  let body='<div class="mission-top"><a href="#primeiros-passos" class="mission-back">← Voltar ao mapa</a><span>'+safe(g.name)+' · '+safe(s.name)+'</span></div>';
  if(m.phase==="done"){
    const next=journeyIds[journeyIds.indexOf(id)+1];
    return body+'<div class="mission-screen '+g.color+' mission-finish"><div class="celebrate" aria-hidden="true">✦</div><span class="journey-kicker">MISSÃO CONCLUÍDA</span><h1>Mandou bem!</h1><p>Você dominou todas as questões de '+safe(l.t)+'. Cada tentativa é parte do aprendizado.</p><div class="mission-results"><div><strong>'+ (m.earned?"+20":"0")+' XP</strong><small>'+(m.earned?'Experiência conquistada':'Missão revisada')+'</small></div><div><strong>'+total+'/'+total+'</strong><small>Questões dominadas</small></div><div><strong>'+m.errors+'</strong><small>Tentativas extras</small></div></div>'+ (next?journeyLink("Próxima missão","#primeiros-passos/"+next):journeyLink("Concluir jornada","#primeiros-passos"))+journeyLink("Voltar ao mapa","#primeiros-passos","journey-btn ghost")+'</div>';
  }
  if(m.phase==="learn"){
    return body+'<div class="mission-screen '+g.color+'"><div class="mission-concept"><span class="concept-icon" aria-hidden="true">'+safe(s.icon)+'</span><div><span class="journey-kicker">MISSÃO '+(journeyIds.indexOf(id)+1)+' · 3–5 MIN</span><h1>'+safe(l.t)+'</h1></div></div><section class="mission-theory"><h2>Primeiro, entenda</h2><p>'+safe(l.body)+'</p></section><section class="mission-example"><span class="example-tag">EXEMPLO GUIADO</span><p>'+safe(l.ex)+'</p></section><p class="mission-reassure">Não precisa decorar tudo agora. Você pode repetir as perguntas quantas vezes quiser.</p>'+journeyButton("Vamos praticar","journeyStart")+'</div>';
  }
  const q=m.questions[m.index],p=Math.round(m.index/total*100),ok=m.checked&&m.choice===q.c;
  return body+'<div class="mission-screen '+g.color+' mission-quiz"><div class="mission-qtop"><span>Questão '+(m.index+1)+' de '+total+'</span><span>✓ '+m.index+' dominadas</span></div><div class="journey-progress" role="progressbar" aria-label="Questões dominadas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i style="width:'+p+'%"></i></div><h1>'+safe(q.q)+'</h1><div class="mission-options">'+q.a.map((answer,i)=>'<button type="button" class="mission-option '+(m.checked?(i===q.c?'correct':i===m.choice?'incorrect':''):i===m.choice?'chosen':'')+'" data-action="journeyChoose:'+i+'" aria-pressed="'+(i===m.choice)+'" '+(m.checked?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+safe(answer)+'</button>').join("")+'</div>'+
    (!m.checked?'<details class="mission-hint"><summary>Preciso de uma pista</summary><p>'+safe(l.body)+'</p><p>'+safe(l.ex)+'</p></details>':compactFeedback(q,m.choice)+savedLabel(ok&&m.index===total-1?"Missão concluída":"Resposta registrada"))+
    (m.checked?journeyButton(ok?(m.index===total-1?"Próxima atividade →":"Próxima atividade →"):"Tentar novamente",ok?"journeyNext":"journeyRetry"):journeyButton("Conferir resposta","journeyCheck","journey-btn",m.choice===null))+'</div>';
}
function journeyAction(act,p){
  const m=mission;
  if(!m||route()!=="primeiros-passos"||!journeyUnlocked(m.id))return;
  if(act==="journeyStart"&&m.phase==="learn"){m.phase="quiz";render();return}
  if(m.phase!=="quiz")return;
  const q=m.questions[m.index];
  function registerMission(){
    if(m.completedAt)return;
    const j=journeyData();m.completedAt=Date.now();m.earned=!j.completed[m.id];j.completed[m.id]??=m.completedAt;j.days[dateKey()]=true;state.done[m.id]??=m.completedAt;const spent=Math.max(1,Math.round((m.completedAt-m.start)/60000));state.study[dateKey()]=(state.study[dateKey()]||0)+spent;state.history.unshift({title:lessons.find(x=>x.id===m.id).t,mode:"journey",good:m.questions.length,total:m.questions.length,date:dateKey(),spent});state.history=state.history.slice(0,100);
  }
  if(act==="journeyChoose"&&!m.checked&&Number.isInteger(Number(p))&&Number(p)>=0&&Number(p)<q.a.length){m.choice=Number(p);render()}
  if(act==="journeyCheck"&&!m.checked&&m.choice!==null){m.checked=true;record(q,m.choice,"journey",false);if(m.choice!==q.c)m.errors++;else if(m.index===m.questions.length-1)registerMission();persist();render();focusQuestion(".activity-feedback")}
  if(act==="journeyRetry"&&m.checked&&m.choice!==q.c){m.choice=null;m.checked=false;render()}
  if(act==="journeyNext"&&m.checked&&m.choice===q.c){
    if(m.index+1<m.questions.length){m.index++;m.choice=null;m.checked=false}
    else{registerMission();m.phase="done";persist();setToast(m.earned?"Missão concluída. +20 XP!":"Revisão concluída!");const next=journeyIds[journeyIds.indexOf(m.id)+1];if(next){go("primeiros-passos/"+next);return}}
    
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
function newsFullDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)?dateObj(d).toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"}):"Data não informada"}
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

