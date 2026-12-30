/* Study objectives and evidence-based progress. All data remains on this device. */
const studyGoals={
 geral:{label:"Outros vestibulares",areas:["mat","log","por","nat","hum","des","tec"],exam:["mat","por","nat","hum","log"]},
 enem:{label:"ENEM",areas:["mat","por","nat","hum","des"],exam:["mat","por","nat","hum"]},
 fiap:{label:"FIAP",areas:["mat","log","por","des","tec"],exam:["mat","log","por"]}
};
function studyGoal(){return Object.hasOwn(studyGoals,state.objective)?state.objective:"geral"}
function goalAreas(){return studyGoals[studyGoal()].areas}
function goalIncludes(s){return goalAreas().includes(s)}
function goalPicker(){
 return '<div class="study-goal"><span class="small muted">Meu objetivo de estudo</span><div class="goal-choices" role="group" aria-label="Escolha seu objetivo">'+Object.entries(studyGoals).map(([id,g])=>'<button type="button" class="goal-choice '+(studyGoal()===id?"active":"")+'" aria-pressed="'+(studyGoal()===id)+'" data-action="studyGoal:'+id+'">'+safe(g.label)+'</button>').join("")+'</div></div>';
}
function studyEvidence(){
 const todayKey=dateKey(),latest=new Map(),wrong=new Set(),recovered=new Set(),today=new Set(),by=new Map();
 for(const a of state.attempts){
  if(!a.id||!a.lid)continue;
  latest.set(a.id,a);
  if(!a.ok){wrong.add(a.id);recovered.delete(a.id)}
  else if(wrong.has(a.id))recovered.add(a.id);
  if(a.day===todayKey)today.add(a.id);
  if(!by.has(a.lid))by.set(a.lid,[]);by.get(a.lid).push(a);
 }
 const strengthened=[],practiced=[];
 for(const l of lessons){
  const a=by.get(l.id)||[];if(!a.length)continue;practiced.push(l);
  const recent=[...new Set(a.slice().reverse().map(x=>x.id))];
  const results=recent.slice(0,5).map(id=>latest.get(id)).filter(Boolean);
  const correct=results.filter(x=>x.ok);
  const days=new Set(a.filter(x=>x.ok).map(x=>x.day).filter(Boolean));
  const minimum=Math.max(2,Math.min(3,l.qs.length));
  if(correct.length>=minimum&&correct.length/results.length>=.8&&days.size>=2)strengthened.push(l);
 }
 return {today:today.size,unique:latest.size,recovered:recovered.size,strengthened,practiced};
}
function dailyStudyCard(){
 const ev=studyEvidence(),n=Math.min(5,ev.today);
 return '<section class="panel daily-study"><div><h2>Seu treino de hoje</h2><p class="muted">'+(n>=5?"Meta de hoje concluída. Você pode continuar no seu ritmo.":"Cinco questões para criar confiança, sem cronômetro.")+'</p><div class="row between small"><b>'+n+'/5</b><span>'+safe(n>=5?"Meta concluída":"Questões diferentes respondidas hoje")+'</span></div>'+progress(n/5*100)+'</div>'+btn(n>=5?"Continuar praticando":"Praticar agora","dailyFive","primary")+'</section>';
}
function evidencePanel(){
 const e=studyEvidence();
 const rows=e.strengthened.slice(-5).map(l=>'<li>'+safe(l.t)+'</li>').join("");
 return '<section class="panel evidence-panel"><h2>O que ficou mais forte</h2><div class="evidence-grid"><div><b>'+e.unique+'</b><small>Questões diferentes praticadas</small></div><div><b>'+e.recovered+'</b><small>Erros corrigidos em nova tentativa</small></div><div><b>'+e.strengthened.length+'</b><small>Conteúdos reforçados</small></div></div><p class="small muted">Com base nas últimas respostas salvas neste aparelho: um conteúdo fica reforçado quando você acerta questões diferentes, mantém pelo menos 80% de acertos recentes e pratica corretamente em dois dias. É um indicador de estudo, não garantia de domínio.</p>'+(rows?'<ul>'+rows+'</ul>':'<p>Responda, revise e volte em outro dia. Seus conteúdos reforçados aparecerão aqui.</p>')+'<div class="row">'+link("Revisar erros","#revisao","outline")+btn("Praticar agora","dailyFive","primary")+'</div></section>';
}
function goalExamStart(size,minutes){
 const areas=studyGoals[studyGoal()].exam,bank=allQuestions().filter(q=>!q.enrichment&&areas.includes(q.s));
 const count=Math.floor(size/areas.length),remainder=size%areas.length;
 const qs=areas.flatMap((s,i)=>shuffle(bank.filter(q=>q.s===s)).slice(0,count+(i<remainder?1:0)));
 const title=studyGoal()==="enem"?"Simulado de áreas — ENEM":studyGoal()==="fiap"?"Simulado objetivo — FIAP":"Simulado geral de vestibular";
 startQuiz(shuffle(qs),"exam",title,"simulados",minutes);
}
function studyGoalExamCards(){
 const g=studyGoal(),fiap=g==="fiap";
 const options=fiap?[[10,20],[21,45],[30,75]]:[[20,40],[40,80]];
 return goalPicker()+'<div class="notice"><b>Simulados autorais.</b> '+(fiap?"Matemática, lógica e interpretação, com formato de treino independente da FIAP.":g==="enem"?"Questões das quatro áreas objetivas. A redação deve ser treinada separadamente; não calculamos nota TRI.":"Pratique diferentes matérias e confira os conteúdos do edital da sua prova.")+' <span>Não é uma prova oficial nem uma previsão de aprovação.</span></div><div class="grid g3" style="margin-top:18px">'+options.map(([n,m])=>'<div class="panel subject-card"><h2>'+n+' questões</h2><p>'+m+' min</p>'+btn("Começar","goalExam:"+n+":"+m,"primary")+'</div>').join("")+'</div><div class="panel" style="margin-top:14px"><h3>Provas e gabaritos oficiais do ENEM</h3><p class="muted">Acesse as provas anteriores publicadas pelo Inep. O material oficial exige internet.</p>'+external("Abrir provas do Inep","https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/","outline")+'</div>';
}
Object.assign(examTranslations,{
"Outros vestibulares":"Other entrance exams","Meu objetivo de estudo":"My study goal","Escolha seu objetivo":"Choose your goal","Seu treino de hoje":"Today's practice","Meta de hoje concluída. Você pode continuar no seu ritmo.":"Today's goal is complete. Continue at your own pace.","Cinco questões para criar confiança, sem cronômetro.":"Five questions to build confidence, with no timer.","Questões diferentes respondidas hoje":"Different questions answered today","Meta concluída":"Goal complete","Continuar praticando":"Keep practising","Praticar agora":"Practise now","O que ficou mais forte":"Your strengthened skills","Questões diferentes praticadas":"Different questions practised","Erros corrigidos em nova tentativa":"Mistakes corrected on a later attempt","Conteúdos reforçados":"Strengthened topics","Com base nas últimas respostas salvas neste aparelho: um conteúdo fica reforçado quando você acerta questões diferentes, mantém pelo menos 80% de acertos recentes e pratica corretamente em dois dias. É um indicador de estudo, não garantia de domínio.":"Based on recent answers saved on this device: a topic is strengthened when you answer different questions correctly, maintain at least 80% recent accuracy and practise successfully on two days. This is a study indicator, not a guarantee of mastery.","Responda, revise e volte em outro dia. Seus conteúdos reforçados aparecerão aqui.":"Answer, review and return another day. Your strengthened topics will appear here.","Simulado de áreas — ENEM":"Subject mock exam — ENEM","Simulado objetivo — FIAP":"Multiple-choice mock exam — FIAP","Simulado geral de vestibular":"General entrance exam mock","Matemática, lógica e interpretação, com formato de treino independente da FIAP.":"Math, logic and reading comprehension in an independent FIAP practice format.","Questões das quatro áreas objetivas. A redação deve ser treinada separadamente; não calculamos nota TRI.":"Questions from the four objective subject areas. Practise essay writing separately; we do not calculate an IRT score.","Pratique diferentes matérias e confira os conteúdos do edital da sua prova.":"Practise different subjects and check your exam's official syllabus.","Não é uma prova oficial nem uma previsão de aprovação.":"This is not an official exam or a prediction of admission.","Provas e gabaritos oficiais do ENEM":"Official ENEM exams and answer keys","Acesse as provas anteriores publicadas pelo Inep. O material oficial exige internet.":"Access past exams published by Inep. Official materials require an internet connection.","Abrir provas do Inep":"Open Inep exams","Treino de hoje":"Today's practice","Minha preparação":"My preparation","Vestibular FIAP":"FIAP entrance exam","Preparação independente para ENEM, FIAP e outros vestibulares.":"Independent preparation for ENEM, FIAP and other entrance exams.","21 questões curtas em sete áreas. Responda sem consultar as soluções. Ao final você recebe um mapa de recomendações e correções comentadas.":"21 short questions in seven subject areas. Answer without checking the solutions. At the end, receive recommendations and explanations.","Amostra curta de questões por área. Use-a como ponto de partida, não como previsão de aprovação.":"A short sample of questions per subject. Use it as a starting point, not a prediction of admission.","Ainda não avaliado":"Not yet assessed","Ciências da Natureza e Ciências Humanas":"Natural sciences and humanities","48 questões autorais com resolução comentada e 16 aulas novas em português e inglês. Treinos por objetivo, meta diária de cinco questões e indicadores de evolução.":"48 original questions with explanations and 16 new lessons in Portuguese and English. Goal-based practice, a daily five-question target and progress indicators.","Progresso de aprendizagem":"Learning progress","Treino recomendado":"Recommended practice","10 questões ajustadas ao seu objetivo, nível e revisões pendentes.":"10 questions matched to your goal, level and scheduled reviews.","FIAP: calendário e inscrições":"FIAP: calendar and registration","Reforçar conteúdo":"Strengthen this topic","Revisar conteúdos":"Review topics","Aulas concluídas":"Lessons completed","Seu próximo passo":"Your next step"
});
