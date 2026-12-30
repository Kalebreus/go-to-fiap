/* Study objectives and evidence-based progress. All data remains on this device. */
const studyGoals={
 geral:{label:"Estudo completo",areas:["mat","log","por","nat","hum","des","tec"],exam:["mat","por","nat","hum","log"]},
 multidisciplinar:{label:"Linguagens e ciências",areas:["mat","por","nat","hum","des"],exam:["mat","por","nat","hum"]},
 raciocinio:{label:"Matemática, lógica e leitura",areas:["mat","log","por","des","tec"],exam:["mat","log","por"]}
};
function neutralStudyGoal(value){const migrated={enem:"multidisciplinar",fiap:"raciocinio"}[value]||value;return Object.hasOwn(studyGoals,migrated)?migrated:"geral"}
function studyGoal(){return neutralStudyGoal(state.objective)}
// Preserve saved progress and existing session questions; migrate only visible labels.
function neutralActivityTitle(title){
 const names={"Simulado de áreas — ENEM":"Simulado multidisciplinar","Simulado objetivo — FIAP":"Simulado de raciocínio e leitura","Simulado geral de vestibular":"Simulado multidisciplinar e lógica","Simulado objetivo":"Simulado de raciocínio e leitura"};
 return names[title]||title;
}
function migrateStudyLabels(){
 state.objective=neutralStudyGoal(state.objective);
 for(const entry of state.history||[])if(entry.mode==="exam")entry.title=neutralActivityTitle(entry.title);
 if(state.session?.quiz?.mode==="exam")state.session.quiz.title=neutralActivityTitle(state.session.quiz.title);
}
// Old cached feeds and any future exam-specific records are excluded, not rebranded.
const namedExamPattern=/\b(?:fiap|enem|inep|fgv|cebraspe|cespe|fcc|vunesp|fuvest|unicamp|unesp|sisu|encceja|enem-ppl)\b|manual do candidato|caderno de prova|gabarito definitivo|edital de concurso|provas e gabaritos|prova oficial|official exam papers|official answer keys/i;
function independentMaterial(r){return !!r&&r.type!=="Provas"&&!namedExamPattern.test([r.title,r.desc,r.title_en,r.desc_en,r.url,r.source].join(" "))}
function independentFeed(data){return {...data,items:(data.items||[]).filter(independentMaterial),resources:(data.resources||[]).filter(independentMaterial)}}
function goalAreas(){return studyGoals[studyGoal()].areas}
function goalIncludes(s){return goalAreas().includes(s)}
function goalPicker(){
 return '<div class="study-goal"><span class="small muted">Áreas de estudo</span><div class="goal-choices" role="group" aria-label="Escolha as áreas de estudo">'+Object.entries(studyGoals).map(([id,g])=>'<button type="button" class="goal-choice '+(studyGoal()===id?"active":"")+'" aria-pressed="'+(studyGoal()===id)+'" data-action="studyGoal:'+id+'">'+safe(g.label)+'</button>').join("")+'</div></div>';
}
function studyEvidence(s=null){
 const todayKey=dateKey(),latest=new Map(),wrong=new Set(),recovered=new Set(),today=new Set(),by=new Map();
 for(const a of state.attempts){
  if(!a.id||!a.lid||(s&&a.s!==s))continue;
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
function evidencePanel(s=null){
 const e=studyEvidence(s);
 const rows=e.strengthened.slice(-5).map(l=>'<li>'+safe(l.t)+'</li>').join("");
 return '<section class="panel evidence-panel"><h2>O que ficou mais forte</h2><div class="evidence-grid"><div><b>'+e.unique+'</b><small>Questões diferentes praticadas</small></div><div><b>'+e.recovered+'</b><small>Erros corrigidos em nova tentativa</small></div><div><b>'+e.strengthened.length+'</b><small>Conteúdos reforçados</small></div></div><p class="small muted">Com base nas últimas respostas salvas neste aparelho: um conteúdo fica reforçado quando você acerta questões diferentes, mantém pelo menos 80% de acertos recentes e pratica corretamente em dois dias. É um indicador de estudo, não garantia de domínio.</p>'+(rows?'<ul>'+rows+'</ul>':'<p>Responda, revise e volte em outro dia. Seus conteúdos reforçados aparecerão aqui.</p>')+'<div class="row">'+link("Revisar erros","#"+subjectRoute("revisao",s),"outline")+btn("Praticar agora",s?"learnStart:"+s:"dailyFive","primary")+'</div></section>';
}
function goalExamStart(size,minutes){
 const areas=studyGoals[studyGoal()].exam,bank=allQuestions().filter(q=>!q.enrichment&&areas.includes(q.s));
 const count=Math.floor(size/areas.length),remainder=size%areas.length;
 const qs=areas.flatMap((s,i)=>shuffle(bank.filter(q=>q.s===s)).slice(0,count+(i<remainder?1:0)));
 const title=studyGoal()==="multidisciplinar"?"Simulado multidisciplinar":studyGoal()==="raciocinio"?"Simulado de raciocínio e leitura":"Simulado multidisciplinar e lógica";
 startQuiz(shuffle(qs),"exam",title,"simulados",minutes);
}
function studyGoalExamCards(){
 const options=[[10,20,"Prática rápida"],[20,40,"Prática intermediária"],[40,80,"Desafio completo"]];
 return goalPicker()+'<div class="notice"><b>Simulados autorais Clever Dolphin.</b> Questões próprias, organizadas por áreas de estudo. Não são avaliações oficiais e não representam notas de instituições externas.</div><div class="grid g3" style="margin-top:18px">'+options.map(([n,m,title])=>'<div class="panel subject-card"><h2>'+safe(title)+'</h2><p>'+n+' questões · '+m+' min</p>'+btn("Começar","goalExam:"+n+":"+m,"primary")+'</div>').join("")+'</div>';
}
Object.assign(examTranslations,{"Outros vestibulares":"Other entrance exams","Áreas de estudo":"Study areas","Escolha as áreas de estudo":"Choose your study areas","Seu treino de hoje":"Today's practice","Meta de hoje concluída. Você pode continuar no seu ritmo.":"Today's goal is complete. Continue at your own pace.","Cinco questões para criar confiança, sem cronômetro.":"Five questions to build confidence, with no timer.","Questões diferentes respondidas hoje":"Different questions answered today","Meta concluída":"Goal complete","Continuar praticando":"Keep practising","Praticar agora":"Practise now","O que ficou mais forte":"Your strengthened skills","Questões diferentes praticadas":"Different questions practised","Erros corrigidos em nova tentativa":"Mistakes corrected on a later attempt","Conteúdos reforçados":"Strengthened topics","Com base nas últimas respostas salvas neste aparelho: um conteúdo fica reforçado quando você acerta questões diferentes, mantém pelo menos 80% de acertos recentes e pratica corretamente em dois dias. É um indicador de estudo, não garantia de domínio.":"Based on recent answers saved on this device: a topic is strengthened when you answer different questions correctly, maintain at least 80% recent accuracy and practise successfully on two days. This is a study indicator, not a guarantee of mastery.","Responda, revise e volte em outro dia. Seus conteúdos reforçados aparecerão aqui.":"Answer, review and return another day. Your strengthened topics will appear here.","Simulado geral de vestibular":"General entrance exam mock","Pratique diferentes matérias e confira os conteúdos do edital da sua prova.":"Practise different subjects and check your exam's official syllabus.","Não é uma prova oficial nem uma previsão de aprovação.":"This is not an official exam or a prediction of admission.","Treino de hoje":"Today's practice","Minha preparação":"My preparation","21 questões curtas em sete áreas. Responda sem consultar as soluções. Ao final você recebe um mapa de recomendações e correções comentadas.":"21 short questions in seven subject areas. Answer without checking the solutions. At the end, receive recommendations and explanations.","Amostra curta de questões por área. Use-a como ponto de partida, não como previsão de aprovação.":"A short sample of questions per subject. Use it as a starting point, not a prediction of admission.","Ainda não avaliado":"Not yet assessed","Ciências da Natureza e Ciências Humanas":"Natural sciences and humanities","48 questões autorais com resolução comentada e 16 aulas novas em português e inglês. Treinos por objetivo, meta diária de cinco questões e indicadores de evolução.":"48 original questions with explanations and 16 new lessons in Portuguese and English. Goal-based practice, a daily five-question target and progress indicators.","Progresso de aprendizagem":"Learning progress","Treino recomendado":"Recommended practice","10 questões ajustadas ao seu objetivo, nível e revisões pendentes.":"10 questions matched to your goal, level and scheduled reviews.","Reforçar conteúdo":"Strengthen this topic","Revisar conteúdos":"Review topics","Aulas concluídas":"Lessons completed","Seu próximo passo":"Your next step","Estudo completo":"Complete study","Linguagens e ciências":"Languages and sciences","Matemática, lógica e leitura":"Math, logic and reading","Simulado multidisciplinar":"Multidisciplinary practice test","Simulado de raciocínio e leitura":"Reasoning and reading practice test","Simulado multidisciplinar e lógica":"Multidisciplinary and logic practice test","Simulados autorais Clever Dolphin.":"Original Clever Dolphin practice tests.","Questões próprias, organizadas por áreas de estudo. Não são avaliações oficiais e não representam notas de instituições externas.":"Original questions organized by study area. These are not official assessments and do not represent grades from external institutions.","Prática rápida":"Quick practice","Prática intermediária":"Intermediate practice","Desafio completo":"Full challenge","Prática de escrita":"Writing practice","Pratique interpretação, argumentação e proposta de solução com temas próprios.":"Practise interpretation, argumentation and problem-solving with original topics.","Plataforma educacional independente. Sem vínculo com instituições externas ou organizadores de provas.":"Independent educational platform. Not affiliated with external institutions or examination organizers.","Plataforma educacional independente com aulas, questões autorais e evolução de aprendizagem.":"Independent educational platform with lessons, original questions and learning progress.","A programação é uma sugestão semanal. Faça os simulados nas folgas e mantenha o descanso.":"This weekly plan is a suggestion. Practise on days off and make time for rest.","Ainda não há novidades de estudo.":"There are no study updates yet.","Consulte a biblioteca de estudos.":"Explore the study library.","Treinos independentes":"Independent practice","A plataforma usa questões próprias e organização por áreas de estudo, sem vinculação a provas externas.":"The platform uses original questions organized by study area, with no affiliation with external exams.","Trilha com 51 missões de matemática, explicações guiadas e exemplos passo a passo, do ensino fundamental à introdução universitária. Aprofundamento universitário opcional.":"51 mathematics missions, guided explanations and step-by-step examples from school foundations to introductory university topics. Optional university enrichment.","Radar renomeado e mensagem inicial dedicada à aprendizagem com compreensão, mentoria comentada e revisão de dificuldades. A plataforma continua independente.":"Renamed study radar and a home screen focused on understanding, explanations and reviewing difficulties. The platform remains independent.","10 questões ajustadas às suas áreas de estudo, nível e revisões pendentes.":"10 questions matched to your study areas, level and scheduled reviews."});

Object.assign(examTranslations,{
 "Qual matéria você quer estudar?":"Which subject would you like to study?",
 "Escolher outra matéria":"Choose another subject",
 "Escolha sua matéria":"Choose your subject",
 "Escolha sua matéria para aprender do básico ao avançado.":"Choose a subject to learn from basic to advanced.",
 "Escolha a matéria para começar uma jornada guiada.":"Choose a subject to begin guided learning.",
 "Progresso geral":"Overall progress","Trocar matéria":"Switch subject",
 "Ver evolução da matéria":"View subject progress","Visão geral":"Overview",
 "Trilha guiada":"Guided path","Aprenda passo a passo":"Learn step by step",
 "Todas as aulas":"All lessons","Nenhuma aula neste nível":"No lessons at this level",
 "Escolha outro nível para continuar.":"Choose another level to continue.",
 "Questões desta matéria, ajustadas ao seu nível.":"Questions from this subject, adjusted to your level.",
 "Acompanhe a evolução desta matéria.":"Track your progress in this subject.",
 "Respostas recentes":"Recent answers","Nenhuma resposta registrada nesta matéria.":"No answers recorded in this subject.",
 "Aprenda uma ideia por vez, com teoria, exemplo e prática.":"Learn one idea at a time, with theory, examples and practice.",
 "Entenda as ideias essenciais.":"Understand the essential ideas.",
 "Aplique o que aprendeu em novos contextos.":"Apply what you learned in new contexts.",
 "Conecte conceitos e resolva problemas.":"Connect concepts and solve problems.",
 "Trilhas e evolução por matéria":"Subject-specific paths and progress",
 "Cada matéria tem sua própria jornada guiada, exercícios, revisões e indicadores de progresso. A escolha e as respostas ficam salvas neste dispositivo.":"Each subject has its own guided path, exercises, reviews and progress indicators. Your selection and answers are saved on this device.",
 "Trilha concluída":"Path complete",
 "Revisar conteúdos":"Review topics"
});

Object.assign(examTranslations,{"Voltar à matéria":"Back to subject","Explique com suas palavras":"Explain in your own words","Antes de responder, tente explicar por que o exemplo funciona. Depois, aplique a mesma ideia em uma situação diferente.":"Before answering, try explaining why the example works. Then apply the same idea in a different situation."});

Object.assign(examTranslations,{"Acertos acumulados":"Total correct answers","Respostas hoje":"Answers today","Últimos 7 dias":"Last 7 days","Acertos / respostas. Dias sem atividades aparecem como —.":"Correct answers / responses. Days without activities appear as —.","Reforce a memória":"Strengthen your memory","teoria e prática":"theory and practice","Estudar":"Study","Rever":"Review","Universitário":"University level","Trilha guiada":"Guided path","Fundamentos":"Foundations","Desafio avançado":"Advanced challenge","Retomar":"Resume","Missão em andamento":"Mission in progress","Trilha concluída":"Path complete","Pausar e voltar":"Pause and return","Revisar exercícios":"Review exercises","Revisão de erro":"Mistake review","Em estudo":"In progress","Próxima atividade →":"Next activity →","Etapa":"Stage","Trocar matéria":"Switch subject","Progresso geral":"Overall progress","Aulas concluídas":"Lessons completed"});

Object.assign(examTranslations,{
 "Missões em ordem, com orientação":"Guided missions in sequence",
 "Aulas avulsas, no seu ritmo":"Individual lessons, at your pace",
 "Siga uma sequência guiada":"Follow a guided sequence",
 "Pesquise qualquer assunto":"Search any topic",
 "Escolha qualquer assunto, em qualquer nível. Você não precisa seguir uma ordem.":"Choose any topic at any level. No required sequence.",
 "O que você quer aprender?":"What do you want to learn?",
 "Ex.: frações, verbos, energia":"E.g. fractions, verbs, energy",
 "Filtros de aulas":"Lesson filters",
 "Matérias":"Subjects",
 "Nível":"Level",
 "Encontre sua aula":"Find a lesson",
 "aulas encontradas":"lessons found",
 "Teoria, exemplo e exercícios":"Theory, example and exercises",
 "✓ Aula concluída":"✓ Lesson completed",
 "Rever aula":"Review lesson",
 "Abrir aula":"Open lesson",
 "Nenhuma aula encontrada":"No lessons found",
 "Tente outro assunto ou ajuste os filtros.":"Try another topic or adjust your filters.",
 "Mostrar mais aulas":"Show more lessons",
 "Prefere seguir um caminho guiado?":"Prefer a guided path?",
 "Comece pelos fundamentos, com missões em sequência.":"Start with the foundations, with missions in sequence.",
 "Voltar ao catálogo":"Back to lesson catalog",
 "Não precisa saber nada antes de começar. Vamos construir seu conhecimento, uma missão de cada vez.":"No prior knowledge needed. Let's build your knowledge one mission at a time.",
 "Como funciona":"How it works",
 "Entenda":"Understand",
 "Uma ideia por vez":"One idea at a time",
 "Pratique":"Practice",
 "Com pistas e correções":"With hints and corrections",
 "Avance":"Advance",
 "Desbloqueie novas missões":"Unlock new missions",
 "Escolha sua jornada":"Choose your journey",
 "Comece pelos fundamentos da matéria que você escolher.":"Start with the foundations of your chosen subject.",
 "missões":"missions",
 "← Escolher jornada":"← Choose a journey",
 "Explorar aulas":"Explore lessons",
 "Começar":"Start",
 "Continuar":"Continue",
 "Revisar":"Review",
 "Do zero":"Guided"
});
