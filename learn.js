/* Clever Dolphin — aprendizagem adaptativa, diagnóstico, revisão e laboratório.
   Tudo é processado no navegador, sem IA externa ou coleta de dados. */
const learnIntervals=[1,3,7,14,30];
const learnFoundation=["mat-20","mat-18","mat-19","log-1","por-1","mat-21","mat-22","mat-23","mat-1","log-2","por-2","mat-24","mat-25","mat-26","mat-2","mat-3","mat-4","mat-5"];
const learnDiagnosticIds=["mat-18-q0","mat-19-q0","mat-2-q0","log-1-q0","log-2-q0","log-4-q1","por-1-q0","por-6-q0","por-9-q0","des-1-q1","des-3-q1","des-4-q0","tec-1-q0","tec-2-q1","tec-4-q1","nat-1-q0","nat-3-q1","nat-4-q2","hum-1-q0","hum-2-q0","hum-3-q1"];
function learnData(){ if(!state.learning||typeof state.learning!=="object")state.learning={}; const x=state.learning; if(!x.reviews||typeof x.reviews!=="object")x.reviews={}; return x; }
function learnRecent(lid){const map=new Map();for(const a of state.attempts){if(a.lid!==lid)continue;const key=(a.id||a.topic)+"|"+a.day;const old=map.get(key);if(!old||!a.ok)map.set(key,a)}return [...map.values()].slice(-10);}
function learnSkill(lid){const recent=learnRecent(lid),n=recent.length,good=recent.filter(a=>a.ok).length;return {n,good,score:n?good/n:null};}
function learnProfile(s){let recent=state.attempts.filter(a=>a.s===s&&!lessons.find(l=>l.id===a.lid)?.enrichment),seen=new Map();recent.forEach(a=>{const k=(a.id||a.topic)+"|"+a.day;const old=seen.get(k);if(!old||!a.ok)seen.set(k,a)});const r=[...seen.values()].slice(-25),n=r.length,good=r.filter(a=>a.ok).length;const diagnostic=learnData().diagnostic?.subjects?.[s];return {n,good,score:n?good/n:null,level:n>=4?(good/n>=.83&&r.filter(a=>a.ok&&lessons.find(l=>l.id===a.lid)?.n>=2).length>=3?3:good/n>=.6?2:1):diagnostic?.level||1};}
function learnReviewMap(){const data=learnData(),map=data.reviews;if(!data.reviewSeeded){const lastBy=new Map();for(const a of state.attempts)if(a.lid)lastBy.set(a.lid,a);for(const [id,last] of lastBy){if(!lessons.some(l=>l.id===id)||map[id]||!last.day)continue;map[id]={due:last.ok?addDays(last.day,1):last.day,stage:last.ok?1:0,lastDay:last.day,lastOk:last.ok};}data.reviewSeeded=true;}return map;}
function reviewAfter(q,ok){if(!q.lid)return;const map=learnReviewMap(),today=dateKey();let old=map[q.lid];if(!ok){map[q.lid]={due:today,stage:0,lastDay:today,lastOk:false};return}if(old?.lastDay===today&&old.lastOk)return;if(old?.lastOk&&old.due>today)return;const stage=old&&old.lastOk&&old.due<=today?Math.min(old.stage,learnIntervals.length-1):0;const interval=learnIntervals[stage];map[q.lid]={due:addDays(today,interval),stage:Math.min(stage+1,learnIntervals.length-1),lastDay:today,lastOk:true};}
function learnDue(){let map=learnReviewMap(),today=dateKey();return lessons.filter(l=>map[l.id]&&map[l.id].due<=today).sort((a,b)=>map[a.id].due.localeCompare(map[b.id].due));}
function learnOrder(l){let i=learnFoundation.indexOf(l.id);return i<0?100+lessons.indexOf(l):i}
function learnPriority(l){const sk=learnSkill(l.id),p=learnProfile(l.s),due=learnReviewMap()[l.id];let v=0;if(sk.score!==null&&sk.score<.75)v+=65+(1-sk.score)*30;if(due&&due.due<=dateKey())v+=30;if(!state.done[l.id]&&sk.n<2)v+=25;if(l.n>p.level)v-=60;if(l.n===1)v+=8;if(sk.score>=.85&&sk.n>=2)v-=35;return v-learnOrder(l)*.045;}
function learnPlan(){
 const fresh=freshQuestions(staticBank().filter(q=>!q.enrichment&&goalIncludes(q.s))),ids=new Set(fresh.map(q=>q.lid));
 const eligible=lessons.filter(l=>!l.enrichment&&goalIncludes(l.s)&&!state.done[l.id]&&ids.has(l.id)),by=eligible.filter(l=>l.n<=learnProfile(l.s).level);
 const pool=(by.length?by:eligible).sort((a,b)=>a.n-b.n||learnPriority(b)-learnPriority(a));
 return pool.slice(0,3);
}
function learnAdaptiveBank(s="todos",size=10){
 const bank=freshQuestions(staticBank().filter(q=>!q.enrichment&&(s==="todos"?goalIncludes(q.s):q.s===s)));
 const areas=s==="todos"?goalAreas():[s],eligible=[];
 for(const area of areas){
  const all=bank.filter(q=>q.s===area),level=learnProfile(area).level,atLevel=all.filter(q=>q.n<=level);
  // Only advance once all unseen questions at the suggested level are exhausted.
  eligible.push(...(atLevel.length?atLevel:all.filter(q=>q.n===Math.min(...all.map(x=>x.n)))));
 }
 const score=q=>learnPriority(lessons.find(l=>l.id===q.lid));
 eligible.sort((a,b)=>a.n-b.n||score(b)-score(a));
 let selected=[],counts={};
 if(s==="todos")for(const area of areas){const q=eligible.find(x=>x.s===area);if(q&&selected.length<size){selected.push(q);counts[q.lid]=1}}
 for(const q of eligible){if(selected.length>=size)break;if(counts[q.lid]>=2||selected.some(x=>x.id===q.id))continue;selected.push(q);counts[q.lid]=(counts[q.lid]||0)+1}
 for(const q of eligible)if(selected.length<size&&!selected.some(x=>x.id===q.id))selected.push(q);
 return selected;
}
function learnStart(s="todos"){startQuiz(learnAdaptiveBank(s,10),"adaptive",SUB[s]?"Treino adaptativo · "+SUB[s].name:"Treino adaptativo",SUB[s]?subjectRoute("pratica",s):"meu-plano");}
function learnAdaptNext(q,ok,index){
 if(!quiz||quiz.review||quiz.mode!=="adaptive"||index>=quiz.questions.length-1)return;
 const previous=quiz.questions[index-1],previousOk=previous&&quiz.answers[index-1]===previous.c&&previous.s===q.s;
 const goal=ok?(previousOk?Math.min(q.n+1,learnProfile(q.s).level):q.n):Math.max(1,q.n-1);
 if(ok&&!previousOk){quiz.adaptNotice="Continue consolidando o raciocínio.";return;}
 const used=new Set(quiz.questions.slice(0,index+1).map(x=>x.id));
 const remaining=new Set(quiz.questions.slice(index+2).map(x=>x.id));
 let pool=freshQuestions(staticBank().filter(x=>!x.enrichment&&x.s===q.s&&x.n===goal&&!used.has(x.id)&&!remaining.has(x.id)));
 if(!ok)pool.sort((a,b)=>(b.lid===q.lid)-(a.lid===q.lid)||learnPriority(lessons.find(l=>l.id===b.lid))-learnPriority(lessons.find(l=>l.id===a.lid)));
 if(pool.length){quiz.questions[index+1]=pool[0];quiz.adaptNotice=ok&&goal>q.n?"Dois acertos na área: a próxima questão amplia o desafio.":!ok?"A próxima questão reforça a base antes de avançar.":"A próxima questão consolida o nível atual."}
 else quiz.adaptNotice="Continue com a próxima questão inédita.";
}
function learnLevel(n){return ["","Fundamentos","Intermediário","Desafio avançado"][n]||"Fundamentos"}
function learnReason(l){let sk=learnSkill(l.id);if(sk.score!==null&&sk.score<.75)return "Pratique: houve erros recentes.";if(learnDue().some(x=>x.id===l.id))return "Revisão prevista para hoje.";return state.done[l.id]?"Reforce este assunto.":"Assunto indicado para seu nível."}
function learnPlanCard(l){return '<article class="learn-topic"><div class="learn-topic-icon" style="background:'+safe(SUB[l.s].color)+'">'+safe(SUB[l.s].icon)+'</div><div><small>'+safe(SUB[l.s].name)+' · '+safe(learnLevel(l.n))+'</small><h3>'+safe(l.t)+'</h3><p>'+safe(learnReason(l))+'</p></div>'+link("Estudar","#aula/"+l.id,"mini outline")+'</article>'}
function renderLearning(){
 const plan=learnPlan(),diagnostic=learnData().diagnostic,available=learnAdaptiveBank("todos",10).length;
 return head("Plano de estudos","Assuntos e níveis sugeridos pelas respostas.")+
 '<section class="panel"><h2>Assuntos recomendados</h2><div class="stack">'+(plan.length?plan.map(learnPlanCard).join(""):'<p class="muted">Nenhuma aula inédita recomendada neste momento.</p>')+'</div>'+(available?btn("Iniciar estudo recomendado","learnStart","primary"):link("Escolher outra matéria","#pratica","outline"))+'</section>'+
 '<section class="panel"><h2>Nível sugerido por matéria</h2><div class="learn-profile">'+subjects.map(s=>{const p=learnProfile(s.id);return '<div class="learn-profile-row"><div><b>'+safe(s.name)+'</b><small>'+safe(p.n<4&&!diagnostic?.subjects?.[s.id]?.total?"Poucas respostas registradas":learnLevel(p.level))+'</small></div>'+btn("Treinar","learnStart:"+s.id,"mini outline")+'</div>'}).join("")+'</div><p class="small muted">Nível estimado, não uma classificação oficial.</p><p class="small muted">Sugestões baseadas nas respostas recentes.</p></section>';
}
function learnHome(){const d=learnData().diagnostic,p=learnPlan()[0],n=learnDue().length;return '<section class="learn-home panel"><div><span class="eyebrow">APRENDIZAGEM PERSONALIZADA</span><h2>'+(!d?'Qual é seu ponto de partida?':'Seu próximo passo: '+safe(p?.t||"Revisão"))+'</h2><p>'+(!d?'Comece com um diagnóstico sem pressão e descubra o nível sugerido em cada matéria.':'Plano ajustado com base nas respostas recentes e nos tópicos que precisam de revisão.')+'</p></div><div class="learn-home-actions">'+link(!d?"Fazer diagnóstico":"Meu plano","#"+(!d?"diagnostico":"meu-plano"),"primary")+link(n+" revisões previstas","#revisao-espacada","outline")+link("Perguntar ao mentor","#professor","outline")+'</div></section>'}
function diagnosticStart(){
 const L=learnData();if(L.draft){render();return}
 const bank=freshQuestions(staticBank().filter(q=>!q.enrichment));
 const qs=subjects.flatMap(s=>{
  const pool=bank.filter(q=>q.s===s.id),preferred=learnDiagnosticIds.map(id=>pool.find(q=>q.id===id)).filter(Boolean),used=new Set(preferred.map(q=>q.id));
  return [...preferred,...pool.filter(q=>!used.has(q.id)).sort((a,b)=>a.n-b.n)].slice(0,3)
 });
 if(!qs.length){setToast(novelEmpty);return}
 L.draft={qs,idx:0,answers:{},novelVersion:1};persist();render();
}
function renderDiagnostic(){const L=learnData(),run=L.draft,result=L.diagnostic;
if(!run)return head("Diagnóstico de aprendizagem","Sem tempo limite.")+'<section class="learn-hero"><div><h2>'+ (result?"Seu diagnóstico foi concluído":"Avalie seus conhecimentos")+'</h2><p>Até 21 questões inéditas em sete matérias.</p><p>Responda sem consultar as respostas.</p><p>Correção ao finalizar.</p><p class="small muted">Não é uma classificação oficial.</p>'+btn(result?"Novo diagnóstico":"Começar diagnóstico","diagnosticStart","primary")+'</div><div class="learn-hero-symbol">◎</div></section>'+(result?diagnosticResult(result):"");
let q=run.qs[run.idx],selected=run.answers[run.idx];if(!q){delete L.draft;return renderDiagnostic()}markQuestionShown(q);
return head("Diagnóstico de aprendizagem","O gabarito aparece ao terminar.")+'<div class="panel diagnostic-quiz"><div class="row between"><b>Questão '+(run.idx+1)+' de '+run.qs.length+'</b>'+pill(SUB[q.s].name)+'</div>'+progress(Math.round(Object.keys(run.answers).length/run.qs.length*100))+'<h2>'+safe(q.q)+'</h2><div class="options">'+q.a.map((a,i)=>'<button class="option '+(i===selected?"selected":"")+'" data-action="diagChoose:'+i+'" aria-pressed="'+(selected===i)+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+safe(a)+'</span></button>').join("")+'</div><div class="row between">'+(run.idx?btn("Anterior","diagPrev","outline"):"<span></span>")+'<button class="btn primary" data-action="diagNext" '+(selected===undefined?"disabled":"")+'>'+(run.idx===run.qs.length-1?"Ver diagnóstico":"Próxima questão →")+'</button></div></div>';
}
function diagnosticResult(r){return '<div class="panel" style="margin-top:18px"><h2>Resultado por matéria</h2><p class="small muted">Resultado estimado. Não prevê aprovação.</p><div class="learn-profile">'+subjects.map(s=>{let p=r.subjects[s.id];if(!p?.total)return '<div class="learn-profile-row"><div><b>'+safe(s.name)+'</b><small>Ainda não avaliado</small></div></div>';return '<div class="learn-profile-row"><div><b>'+safe(s.name)+'</b><small>'+p.good+'/'+p.total+' · '+safe(learnLevel(p.level))+'</small></div>'+progress(p.good/p.total*100,s.color)+'</div>'}).join("")+'</div>'+'</div>'+section("Correção do diagnóstico")+'<div class="stack">'+r.questions.map((q,i)=>'<article class="panel"><details><summary><b>'+safe(q.q)+'</b> '+pill(r.answers[i]===q.c?"Acertou":"Revisar",r.answers[i]===q.c?"green":"orange")+'</summary>'+mentorPanel(q,r.answers[i])+'</details></article>').join("")+'</div>'}
function diagnosticAction(act,p){if(act==="diagnosticStart"){diagnosticStart();return}const L=learnData(),run=L.draft;if(!run)return;if(act==="diagChoose"){const i=Number(p);if(i>=0&&i<run.qs[run.idx].a.length)run.answers[run.idx]=i;}if(act==="diagPrev")run.idx=Math.max(0,run.idx-1);if(act==="diagNext"){if(run.answers[run.idx]===undefined)return;if(run.idx<run.qs.length-1)run.idx++;else{const by={};subjects.forEach(s=>{const indices=run.qs.map((q,i)=>q.s===s.id?i:-1).filter(i=>i>=0);const good=indices.filter(i=>run.answers[i]===run.qs[i].c).length;by[s.id]={good,total:indices.length,level:indices.length&&good===indices.length?2:1}});L.diagnostic={date:dateKey(),subjects:by,questions:run.qs,answers:run.answers};delete L.draft;run.qs.forEach((q,i)=>record(q,run.answers[i],"diagnostic",false));setToast("Avaliação concluída. Resultado registrado.")}}persist();render();}
function renderSpaced(){
 const s=routeSubject(),map=learnReviewMap(),due=learnDue().filter(l=>!s||l.s===s),all=lessons.filter(l=>map[l.id]&&(!s||l.s===s)).sort((a,b)=>map[a.id].due.localeCompare(map[b.id].due));
 return head("Revisão espaçada"+(s?" · "+safe(SUB[s].name):""),"Revisão em dias programados.")+sectionSubjectFilter("revisao-espacada",s)+
 '<section class="learn-hero"><div><h2>'+due.length+' '+(due.length===1?"tópico para revisar":"tópicos para revisar")+' hoje</h2>'+(due.length?btn("Começar revisão de hoje","spacedToday","primary"):'<p>Não há revisões previstas para hoje.</p>')+'</div><div class="learn-hero-symbol" aria-hidden="true">↻</div></section>'+
 section("Próximas revisões")+(all.length?'<div class="stack">'+all.map(l=>'<div class="panel spaced-row"><div><b>'+safe(l.t)+'</b><p class="small muted">'+safe(SUB[l.s].name)+' · '+safe(map[l.id].due<=dateKey()?"Disponível hoje":"Próxima revisão: "+fmtDate(map[l.id].due))+'</p></div>'+btn("Revisar","spacedOne:"+l.id,"mini outline")+'</div>').join("")+'</div>':empty("Ainda não há revisões","Nenhum assunto programado."))+
 '<details class="panel activity-details"><summary>Calendário de revisão</summary><ul class="short-list"><li>Intervalos: 1, 3, 7, 14 e 30 dias.</li><li>Um erro reinicia o intervalo.</li><li>Acertos no mesmo dia não avançam o prazo.</li></ul></details><p class="small muted">Intervalos estimados. Histórico neste navegador.</p>';
}
function spacedStart(id){const s=routeSubject();let ls=(id?lessons.filter(l=>l.id===id):learnDue()).filter(l=>!s||l.s===s);let bank=staticBank();let questions=ls.slice(0,10).flatMap(l=>shuffle(bank.filter(q=>q.lid===l.id)).slice(0,2));startQuiz(questions,"practice","Revisão espaçada",subjectRoute("revisao-espacada",s),30,{review:true})}

/* Tutor de conteúdo local: matemática básica exata e busca guiada de conceitos.
   Não inventa respostas fora do material e nunca executa o texto digitado. */
let tutorMessages=[], tutorLast="";
const tutorAliases={
 "mat-18":"somar soma adicao adicao mental calculo mental dezena dezenas ponte completar arredondar 49 13",
 "mat-19":"subtrair subtracao diferenca tirar menos desconto mental",
 "mat-1":"operacoes prioridade parenteses multiplicar dividir negativos ordem expressao",
 "mat-2":"fracao fracoes decimal denominador numerador mmc",
 "mat-3":"potencia expoente raiz mdc mmc",
 "mat-4":"regra de tres proporcao razao proporcional",
 "mat-5":"porcentagem percentual desconto aumento porcento taxa",
 "mat-6":"equacao x isolar primeiro grau igualdade",
 "mat-7":"sistema equacoes eliminacao substituicao",
 "mat-8":"segundo grau discriminante delta bhaskara raizes",
 "mat-9":"inequacao desigualdade intervalo sinal",
 "mat-10":"funcao afim reta grafico coeficiente",
 "mat-11":"parabola quadratica vertice maximo minimo",
 "mat-12":"area perimetro triângulo triangulo retangulo pitagoras hipotenusa",
 "mat-13":"volume litro cubo unidade centimetro",
 "mat-14":"media mediana moda estatistica dados",
 "mat-15":"probabilidade combinatoria dado duplas",
 "mat-16":"progressao pa pg juros aritmetica geometrica",
 "mat-17":"exponencial logaritmo logaritmos",
 "log-1":"sequencia padrao quadrados quadrado sucessao 1 4 9 16 25",
 "log-2":"negacao proposicao quantificador todos algum nenhum",
 "log-3":"conectivos tabela verdade implicacao",
 "log-4":"deducao argumentos consequente premissa inferencia logica",
 "log-5":"conjuntos uniao intersecao venn",
 "log-6":"ordenacao fila restricao",
 "log-7":"algoritmo fluxo condicao repeticao",
 "log-8":"contraexemplo refutar universal",
 "por-1":"tema tese ideia principal texto interpretacao",
 "por-2":"inferencia pressuposto implicito interpretar",
 "por-3":"coesao conclusao concessao conectivos embora portanto",
 "por-4":"genero noticia artigo opiniao finalidade",
 "por-5":"metafora ironia hiperbole ambiguidade semantica",
 "por-6":"haver havia houve haviam haveria havera impessoal concordancia verbo existir existencial faz meses",
 "por-7":"crase pontuacao virgula regencia",
 "por-8":"multimodal correlacao causalidade pontos percentuais",
 "por-9":"falacia falacias argumentacao evidencia ad hominem",
 "des-1":"desafio problema tese restricoes",
 "des-2":"redacao estrutura desenvolvimento conclusao introducao",
 "des-3":"solucao viavel metricas piloto",
 "des-4":"revisao redacao tempo estatistica inventar",
 "tec-1":"ia inteligencia artificial chatbot vies automacao",
 "tec-2":"privacidade seguranca autenticação senha dados",
 "tec-3":"inclusao acessibilidade sustentabilidade",
 "tec-4":"inovacao piloto hipotese"
};
function normLearn(v){return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function tutorCalc(query){
 const m=normLearn(query).match(/(?:^|[^\d])(-?\d{1,5}(?:[.,]\d{1,3})?)\s*([+−\-×*÷/])\s*(-?\d{1,5}(?:[.,]\d{1,3})?)(?![\d.,])/);
 if(!m)return null;
 // Don't present an excerpt of a longer expression as its answer.
 const tail=normLearn(query).slice((m.index||0)+m[0].length),before=normLearn(query).slice(0,m.index||0);
 if(/^\s*[+−\-×*÷/]/.test(tail)||/[+−\-×*÷/]\s*$/.test(before))return null;
 let a=Number(m[1].replace(",",".")),b=Number(m[3].replace(",",".")),op=m[2],result,explain,example,lid;
 const f=n=>Number(n.toFixed(8)).toLocaleString(window.CDLanguage?.lang||"pt-BR",{maximumFractionDigits:8});
 if(op==="+"){result=a+b;lid="mat-18";if(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0){let jump=Math.min(b,(10-a%10)%10),rest=b-jump,mid=a+jump;explain=jump?`Faltam ${jump} para chegar a ${mid}. Separe ${b} em ${jump} + ${rest}. Primeiro: ${a} + ${jump} = ${mid}. Depois: ${mid} + ${rest} = ${result}. Você usou todas as partes do segundo número.`:`O primeiro número já está em uma dezena ou a soma é direta. Some ${f(a)} + ${f(b)} = ${f(result)}; você pode separar o segundo número em dezenas e unidades.`;}else explain=`Some os valores com atenção aos sinais e às casas decimais: ${f(a)} + ${f(b)} = ${f(result)}.`;example="Confira a decomposição no laboratório de adição mental.";}
 else if(op==="-"||op==="−"){result=a-b;lid="mat-19";explain=`Retire ${f(b)} de ${f(a)}. A diferença é ${f(result)}; confira pelo caminho inverso: ${f(result)} + ${f(b)} = ${f(a)}.`;example="Quando o segundo número termina em 9, pode ajudar retirar a dezena seguinte e devolver 1."}
 else if(op==="×"||op==="*"){result=a*b;lid="mat-1";explain=`Multiplique ${f(a)} por ${f(b)} = ${f(result)}. Para inteiros não negativos, pense em ${f(b)} grupos de ${f(a)}; com sinais, aplique a regra da multiplicação.`;example="5 × 3 representa 5 + 5 + 5."}
 else{lid="mat-2";if(b===0)return {title:"Divisão por zero",body:"Não há resultado definido para divisão por zero nos números reais. Para a/b, o divisor precisa ser diferente de zero.",example:"12 ÷ 3 = 4, pois 4 × 3 = 12.",lid};result=a/b;explain=`Dividir pergunta quantas vezes o divisor cabe no dividendo, ou como repartir uma quantidade. ${f(a)} ÷ ${f(b)} = ${f(result)}${Number(result.toFixed(8))!==result?" (aproximadamente)":""}.`;example="Confira pela multiplicação do quociente pelo divisor."}
 return{title:"Vamos calcular juntos",body:explain,example,lid};
}
function tutorAnswer(query,chosen){const normalized=normLearn(window.CDLanguage?.original(query)||query).trim(),calculation=tutorCalc(query);if(calculation){tutorLast=calculation.lid||"";return calculation;}
 let lid=lessons.some(l=>l.id===chosen)?chosen:null;
 const repeat=/^(nao entendi|explique de novo|outra forma|mais facil|mais simples|outro exemplo|i don.t understand|explain again|simpler|another example)/.test(normalized);if(!lid&&repeat)lid=tutorLast||null;
 if(!lid){const words=normalized.match(/[a-z0-9]+/g)||[];let ranked=lessons.map(l=>{let title=normLearn(window.CDLanguage?.matchText(l.t)||l.t),alias=normLearn(tutorAliases[l.id]||"");let score=words.reduce((x,w)=>x+(w.length>=3&&alias.split(/\s+/).includes(w)?3:0)+(w.length>=4&&title.includes(w)?2:0),0);if(l.id==="log-1"&&/1\s*[,; ]\s*4\s*[,; ]\s*9/.test(normalized))score+=20;return{l,score}}).sort((a,b)=>b.score-a.score);if(ranked[0]?.score>0)lid=ranked[0].l.id;}
 let l=lessons.find(x=>x.id===lid);if(!l)return{title:"Vamos localizar sua dúvida",body:"Não consegui identificar com segurança o assunto. Escolha a matéria no menu ou pergunte por um conceito da biblioteca, como frações, sequências, concordância ou porcentagem. Posso também explicar operações simples, como 49 + 13.",example:"Se você tem um enunciado mais complexo, escolha o tópico relacionado para receber a teoria e os exemplos disponíveis."};
 tutorLast=l.id;
 const q=l.qs[0],note=mentorNotes[l.id+"-q0"];if(repeat&&note)return {title:"Vamos tentar de outra forma: "+l.t,body:note.solution,example:note.transfer,tip:note.trap,lid:l.id};return {title:l.t,body:l.body,example:l.ex,tip:note?.trap||q?.e,transfer:note?.transfer||"",lid:l.id};}
function tutorSend(query,chosen){query=String(query||"").trim().slice(0,500);if(!query&&!chosen)return;const q=query||"Explique este conteúdo",answer=tutorAnswer(q,chosen);tutorMessages.push({question:q,answer});tutorMessages=tutorMessages.slice(-12);render();const stream=$("#tutorStream");if(stream)stream.scrollTop=stream.scrollHeight;}
function renderTutor(){return head("Professor virtual","Tire dúvidas de conteúdo, peça um exemplo e volte à teoria quando precisar.")+'<div class="grid lesson-layout"><section class="panel tutor-panel"><div class="tutor-brand"><span class="tutor-avatar">CD</span><div><h2>Mentor Clever Dolphin</h2><p class="small muted">Tutor local · explicações do acervo e operações simples</p></div></div><div id="tutorStream" class="tutor-stream" aria-live="polite">'+(tutorMessages.length?tutorMessages.map(m=>'<div class="tutor-user"><b>Você</b><p>'+safe(m.question)+'</p></div><div class="tutor-reply"><h3>'+safe(m.answer.title)+'</h3><p>'+safe(m.answer.body)+'</p><div class="tutor-example"><b>Exemplo</b><p>'+safe(m.answer.example||"")+'</p></div>'+(m.answer.tip?'<p><b>Atenção:</b> '+safe(m.answer.tip)+'</p>':"")+(m.answer.transfer?'<p><b>Outra aplicação:</b> '+safe(m.answer.transfer)+'</p>':"")+(m.answer.lid?'<div class="row">'+link("Abrir aula","#aula/"+m.answer.lid,"mini outline")+(labForLesson(m.answer.lid)?link("Ver laboratório","#laboratorio/"+labForLesson(m.answer.lid),"mini outline"):"")+'</div>':"")+'</div>').join(""):'<div class="tutor-reply"><h3>Olá! Vamos aprender no seu ritmo.</h3><p>Você pode perguntar sobre operações simples, gramática, raciocínio lógico ou escolher um conteúdo para receber uma explicação guiada.</p></div>')+'</div><form id="tutorForm"><label for="tutorTopic">Conteúdo (opcional)</label><select id="tutorTopic"><option value="">Identificar pela pergunta</option>'+lessons.map(l=>'<option value="'+l.id+'">'+safe(SUB[l.s].name+" — "+l.t)+'</option>').join("")+'</select><label for="tutorQuery">Sua dúvida</label><textarea id="tutorQuery" maxlength="500" rows="3" placeholder="Por que a resposta de 49 + 13 é 62?"></textarea><button class="btn primary" type="submit">Perguntar</button></form></section><aside class="stack"><div class="panel"><h3>Experimente perguntar</h3><div class="tutor-presets">'+[["soma","Como faço 49 + 13?"],["quadrados","Por que 1, 4, 9, 16, 25 segue com 36?"],["haver","Por que haver existencial é impessoal?"],["fracao","Como somar frações?"],["outra","Explique de novo"]].map(x=>btn(x[1],"tutorPrompt:"+x[0],"outline")).join("")+'</div></div><div class="panel"><h3>Calendário de revisão</h3><p class="muted small">O professor virtual reconhece tópicos do acervo, explica cálculos com operadores simples e encaminha para aulas. Não é uma IA generativa, não avalia automaticamente textos livres e não garante respostas a perguntas fora do conteúdo. As perguntas não são enviadas a servidores.</p></div></aside></div>'}
document.addEventListener("submit",e=>{if(e.target.id==="tutorForm"){e.preventDefault();tutorSend($("#tutorQuery").value,$("#tutorTopic").value)}});

const labModes=[["soma","Adição mental"],["quadrados","Quadrados e padrões"],["fracoes","Frações"],["porcentagem","Porcentagem"],["equacao","Equações"]];
let currentLabMode="";let labValues={a:49,b:13,n:6,num:3,den:4,base:200,pct:25,k:3,x:5,offset:4,step:0};
function labForLesson(id){return {"mat-18":"soma","mat-19":"soma","mat-1":"soma","log-1":"quadrados","mat-3":"quadrados","mat-2":"fracoes","mat-5":"porcentagem","mat-6":"equacao"}[id]||""}
function labLink(id){let mode=labForLesson(id);return mode?'<div class="lab-lesson-link"><b>Aprenda visualmente</b><p>Manipule os valores e acompanhe a resolução, uma etapa de cada vez.</p>'+link("Abrir laboratório","#laboratorio/"+mode,"outline")+'</div>':""}
function labSlider(key,label,min,max,value){return '<label class="lab-slider"><span>'+safe(label)+' <strong data-lab-value="'+key+'">'+value+'</strong></span><input type="range" min="'+min+'" max="'+max+'" value="'+value+'" data-lab-control="'+key+'" aria-label="'+safe(label)+'"></label>'}
function labVisual(mode){const v=labValues;if(mode==="soma"){let gap=(10-v.a%10)%10,jump=Math.min(gap,v.b),rest=v.b-jump,mid=v.a+jump,end=v.a+v.b;let start=String(v.a),midText=String(mid);return '<div class="lab-result"><h2>'+v.a+' + '+v.b+' = '+(v.step>=2?end:"?")+'</h2><p>'+(!jump?"A primeira etapa pode ser direta, sem precisar completar outra dezena.":"Separe o segundo número: "+v.b+" = "+jump+" + "+rest)+'</p><div class="number-bridge"><div><b>'+start+'</b><small>Começo</small></div><span class="'+(v.step>=1?"bridge-on":"")+'">+'+jump+' →</span><div class="'+(v.step>=1?"bridge-on":"")+'"><b>'+(v.step>=1?midText:"?")+'</b><small>Primeira parte</small></div><span class="'+(v.step>=2?"bridge-on":"")+'">+'+rest+' →</span><div class="'+(v.step>=2?"bridge-on":"")+'"><b>'+(v.step>=2?end:"?")+'</b><small>Resultado</small></div></div><p class="lab-explain">'+(v.step===0?"Quanto falta para chegar à próxima dezena? Use apenas a parte necessária.":v.step===1?v.a+" + "+jump+" = "+mid+". Agora faltam "+rest+" unidades.":mid+" + "+rest+" = "+end+". Confira: "+jump+" + "+rest+" = "+v.b+".")+'</p>'+btn(v.step>=2?"Recomeçar":"Mostrar próxima etapa","labStep","primary")+'</div>';}
 if(mode==="quadrados"){let n=v.n;return '<div class="lab-result"><h2>'+n+'² = '+n*n+'</h2><p>'+n+' linhas com '+n+' unidades em cada uma. Conte os quadradinhos: '+n+' × '+n+' = '+n*n+'.</p><div class="square-grid" style="grid-template-columns:repeat('+n+',1fr)" aria-label="'+n+' por '+n+' quadrados">'+Array.from({length:n*n},(_,i)=>'<i style="--delay:'+Math.min(i*9,500)+'ms" aria-hidden="true"></i>').join("")+'</div><div class="lab-sequence">'+Array.from({length:Math.min(n,12)},(_,i)=>'<span class="'+(i===n-1?"current":"")+'">'+(i+1)+'² = '+(i+1)**2+'</span>').join("")+'</div><p class="lab-explain">Do quadrado anterior para este, acrescente '+(2*n-1)+' unidades (uma nova linha e coluna sem contar o canto duas vezes).</p></div>';}
 if(mode==="fracoes"){let n=Math.min(v.num,v.den),d=v.den;return '<div class="lab-result"><h2>'+n+'/'+d+' = '+(n/d).toLocaleString(window.CDLanguage?.lang||"pt-BR",{maximumFractionDigits:4})+(n%d!==0&&d!==2&&d!==4&&d!==5&&d!==8&&d!==10?" (valor arredondado quando necessário)":"")+'</h2><p>O inteiro foi dividido em '+d+' partes iguais; '+n+' foram selecionadas.</p><div class="fraction-strip" role="img" aria-label="'+n+' de '+d+' partes preenchidas" style="grid-template-columns:repeat('+d+',1fr)">'+Array.from({length:d},(_,i)=>'<span class="'+(i<n?"filled":"")+'"></span>').join("")+'</div><p class="lab-explain">Cada parte tem tamanho 1/'+d+'. Somar '+n+' partes iguais gera '+n+'/'+d+'. O denominador indica o número total de partes.</p></div>';}
 if(mode==="porcentagem"){let part=v.base*v.pct/100;return '<div class="lab-result"><h2>'+v.pct+'% de R$ '+v.base+' = R$ '+part.toLocaleString(window.CDLanguage?.lang||"pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</h2><div class="percent-grid" role="img" aria-label="'+v.pct+' quadrados preenchidos entre 100">'+Array.from({length:100},(_,i)=>'<i class="'+(i<v.pct?"filled":"")+'"></i>').join("")+'</div><p class="lab-explain">Por cento significa de cada 100. Calcule '+v.pct+'/100 × '+v.base+' = '+part.toLocaleString(window.CDLanguage?.lang||"pt-BR",{maximumFractionDigits:2})+'. Num desconto, subtraia esse valor do preço original.</p></div>';}
 const total=v.k*v.x+v.offset;return '<div class="lab-result"><h2>'+v.k+'x + '+v.offset+' = '+total+'</h2><div class="balance-demo"><div><b>Esquerda</b><div class="balance-blocks">'+Array.from({length:v.k},()=>'<span>x</span>').join("")+(v.step===0?'<span class="constant">+'+v.offset+'</span>':"")+'</div></div><div class="balance-equals">=</div><div><b>Direita</b><div class="balance-blocks"><span class="constant">'+(v.step===0?total:total-v.offset)+'</span></div></div></div><p class="lab-explain">'+(v.step===0?"Retire "+v.offset+" dos dois lados da igualdade.":v.step===1?"Agora "+v.k+"x = "+(total-v.offset)+". Divida os dois lados por "+v.k+".":"x = "+v.x+". Verifique: "+v.k+" × "+v.x+" + "+v.offset+" = "+total+".")+'</p>'+btn(v.step>=2?"Recomeçar":"Mostrar próxima etapa","labStep","primary")+'</div>';
}
function labMode(){let m=location.hash.split("/")[1];return labModes.some(x=>x[0]===m)?m:"soma"}
function renderLab(){const mode=labMode(),v=labValues;if(currentLabMode!==mode){currentLabMode=mode;v.step=0;}let controls=mode==="soma"?labSlider("a","Primeiro número",1,99,v.a)+labSlider("b","Segundo número",1,30,v.b):mode==="quadrados"?labSlider("n","Lado do quadrado",1,12,v.n):mode==="fracoes"?labSlider("den","Partes no inteiro",2,12,v.den)+labSlider("num","Partes escolhidas",1,v.den,Math.min(v.num,v.den)):mode==="porcentagem"?labSlider("base","Valor inicial (R$)",10,500,v.base)+labSlider("pct","Porcentagem",0,100,v.pct):labSlider("k","Quantidade de x",1,6,v.k)+labSlider("x","Valor de x",1,12,v.x)+labSlider("offset","Valor adicional",1,15,v.offset);
 return head(({soma:"Aprenda a somar por partes",quadrados:"Entenda os números ao quadrado",fracoes:"Entenda as frações",porcentagem:"Calcule porcentagens",equacao:"Descubra o valor de x"})[mode],"Mude os números para testar o cálculo.")+'<nav class="lab-tabs" aria-label="Experimentos">'+labModes.map(x=>'<a class="'+(x[0]===mode?"active":"")+'" href="#laboratorio/'+x[0]+'">'+safe(x[1])+'</a>').join("")+'</nav><div class="grid lesson-layout"><section class="panel lab-panel"><div id="labVisual" aria-live="polite">'+labVisual(mode)+'</div></section><aside class="panel lab-settings"><h3>Ajuste os valores</h3>'+controls+'<p class="small muted">Exemplos simplificados.</p></aside></div>';}
document.addEventListener("input",e=>{const k=e.target.dataset?.labControl;if(!k||!Object.hasOwn(labValues,k))return;const val=Number(e.target.value);if(!Number.isFinite(val))return;labValues[k]=val;labValues.step=0;if(k==="den"){labValues.num=Math.min(labValues.num,val);const input=$('[data-lab-control="num"]');if(input){input.max=val;input.value=labValues.num;}const n=$('[data-lab-value="num"]');if(n)n.textContent=labValues.num;}const el=$('[data-lab-value="'+k+'"]');if(el)el.textContent=val;const target=$("#labVisual");if(target)target.innerHTML=labVisual(labMode())});
function learnAction(act,p){switch(act){case"learnStart":learnStart(p||"todos");break;case"diagnosticStart":case"diagChoose":case"diagPrev":case"diagNext":diagnosticAction(act,p);break;case"spacedToday":spacedStart();break;case"spacedOne":spacedStart(p);break;case"tutorPrompt":{const options={soma:"Como faço 49 + 13?",quadrados:"Por que 1, 4, 9, 16, 25 segue com 36?",haver:"Por que haver existencial é impessoal?",fracao:"Como somar frações?",outra:"Explique de novo"};tutorSend(options[p]||"Explique de novo","");break}case"labStep":labValues.step=(labValues.step+1)%3;const el=$("#labVisual");if(el)el.innerHTML=labVisual(labMode());if(typeof saveSession==="function")saveSession();break;}}


document.addEventListener("change",e=>{if(e.target.dataset?.labControl&&typeof saveSession==="function")saveSession()});
