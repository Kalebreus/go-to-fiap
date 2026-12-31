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
 const ev=studyEvidence(),n=Math.min(5,ev.today),available=learnAdaptiveBank("todos",5).length;
 return '<section class="panel daily-study"><div><h2>Seu treino de hoje</h2><p class="muted">'+(n>=5?"Meta de hoje concluída.":available?"Questões inéditas sem cronômetro.":"Questões inéditas deste objetivo esgotadas.")+'</p><div class="row between small"><b>'+n+'/5</b><span>'+safe(n>=5?"Meta concluída":"Questões diferentes respondidas hoje")+'</span></div>'+progress(n/5*100)+'</div>'+(available?btn(n>=5?"Continuar praticando":"Praticar agora","dailyFive","primary"):link("Escolher outra matéria","#pratica","outline"))+'</section>';
}
function evidencePanel(s=null){
 const e=studyEvidence(s),coverage=questionCoverage(s);
 const rows=e.strengthened.slice(-5).map(l=>'<li>'+safe(l.t)+'</li>').join("");
 return '<section class="panel evidence-panel"><h2>Evolução comprovada por respostas</h2><div class="evidence-grid"><div><b>'+e.unique+'</b><small>Questões diferentes praticadas</small></div><div><b>'+e.recovered+'</b><small>Erros corrigidos</small></div><div><b>'+e.strengthened.length+'</b><small>Conteúdos reforçados</small></div></div><div class="row between small"><b>Questões autorais praticadas</b><span>'+coverage.practiced+'/'+coverage.total+'</span></div>'+progress(coverage.total?coverage.practiced/coverage.total*100:0,"var(--course-accent)")+'<p class="small muted">'+coverage.remaining+' questões inéditas disponíveis.</p><p class="small muted">Critério: questões diferentes, 80% de acertos recentes e acertos em dois dias.</p><p class="small muted">Indicador de estudo, não garantia de domínio.</p>'+(rows?'<ul>'+rows+'</ul>':'<p>Ainda não há conteúdos reforçados.</p>')+'</section>';
}
function goalExamStart(size,minutes){
 const areas=studyGoals[studyGoal()].exam;
 const title=studyGoal()==="multidisciplinar"?"Simulado multidisciplinar":studyGoal()==="raciocinio"?"Simulado de raciocínio e leitura":"Simulado multidisciplinar e lógica";
 return startQuiz(freshExamQuestions(areas,size),"exam",title,"simulados",minutes);
}
function studyGoalExamCards(){
 const options=[[10,20,"Prática rápida"],[20,40,"Prática intermediária"],[40,80,"Desafio completo"]];
 return goalPicker()+'<div class="notice"><b>Simulados autorais Clever Dolphin.</b><p>Não são avaliações oficiais.</p><p>Não preveem aprovação.</p></div><div class="grid g3" style="margin-top:18px">'+options.map(([n,m,title])=>'<div class="panel subject-card"><h2>'+safe(title)+'</h2><p>'+n+' questões · '+m+' min</p>'+btn("Começar","goalExam:"+n+":"+m,"primary")+'</div>').join("")+'</div>';
}
Object.assign(examTranslations,{"Outros vestibulares":"Other entrance exams","Áreas de estudo":"Study areas","Escolha as áreas de estudo":"Choose your study areas","Seu treino de hoje":"Today's practice","Meta de hoje concluída.":"Today's goal is complete. Continue at your own pace.","Cinco questões sem cronômetro.":"Five questions to build confidence, with no timer.","Questões diferentes respondidas hoje":"Different questions answered today","Meta concluída":"Goal complete","Continuar praticando":"Keep practising","Praticar agora":"Practise now","Evolução comprovada por respostas":"Your strengthened skills","Questões diferentes praticadas":"Different questions practised","Erros corrigidos":"Mistakes corrected on a later attempt","Conteúdos reforçados":"Strengthened topics","Com base nas últimas respostas salvas neste aparelho: um conteúdo fica reforçado quando você acerta questões diferentes, mantém pelo menos 80% de acertos recentes e pratica corretamente em dois dias. É um indicador de estudo, não garantia de domínio.":"Based on recent answers saved on this device: a topic is strengthened when you answer different questions correctly, maintain at least 80% recent accuracy and practise successfully on two days. This is a study indicator, not a guarantee of mastery.","Ainda não há conteúdos reforçados.":"Answer, review and return another day. Your strengthened topics will appear here.","Simulado geral de vestibular":"General entrance exam mock","Pratique diferentes matérias e confira os conteúdos do edital da sua prova.":"Practise different subjects and check your exam's official syllabus.","Não é uma prova oficial nem uma previsão de aprovação.":"This is not an official exam or a prediction of admission.","Treino de hoje":"Today's practice","Minha preparação":"My preparation","21 questões curtas em sete áreas. Responda sem consultar as soluções. Ao final você recebe um mapa de recomendações e correções comentadas.":"21 short questions in seven subject areas. Answer without checking the solutions. At the end, receive recommendations and explanations.","Amostra curta de questões por área. Use-a como ponto de partida, não como previsão de aprovação.":"A short sample of questions per subject. Use it as a starting point, not a prediction of admission.","Ainda não avaliado":"Not yet assessed","Ciências da Natureza e Ciências Humanas":"Natural sciences and humanities","48 questões autorais com resolução comentada e 16 aulas novas em português e inglês. Treinos por objetivo, meta diária de cinco questões e indicadores de evolução.":"48 original questions with explanations and 16 new lessons in Portuguese and English. Goal-based practice, a daily five-question target and progress indicators.","Progresso de aprendizagem":"Learning progress","Treino recomendado":"Recommended practice","10 questões ajustadas ao seu objetivo, nível e revisões pendentes.":"10 questions matched to your goal, level and scheduled reviews.","Reforçar conteúdo":"Strengthen this topic","Revisar conteúdos":"Review topics","Aulas concluídas":"Lessons completed","Seu próximo passo":"Your next step","Estudo completo":"Complete study","Linguagens e ciências":"Languages and sciences","Matemática, lógica e leitura":"Math, logic and reading","Simulado multidisciplinar":"Multidisciplinary practice test","Simulado de raciocínio e leitura":"Reasoning and reading practice test","Simulado multidisciplinar e lógica":"Multidisciplinary and logic practice test","Simulados autorais Clever Dolphin.":"Original Clever Dolphin practice tests.","Questões próprias, organizadas por áreas de estudo. Não são avaliações oficiais e não representam notas de instituições externas.":"Original questions organized by study area. These are not official assessments and do not represent grades from external institutions.","Prática rápida":"Quick practice","Prática intermediária":"Intermediate practice","Desafio completo":"Full challenge","Prática de escrita":"Writing practice","Pratique interpretação, argumentação e proposta de solução com temas próprios.":"Practise interpretation, argumentation and problem-solving with original topics.","Plataforma educacional independente. Sem vínculo com instituições externas ou organizadores de provas.":"Independent educational platform. Not affiliated with external institutions or examination organizers.","Plataforma educacional independente com aulas, questões autorais e evolução de aprendizagem.":"Independent educational platform with lessons, original questions and learning progress.","A programação é uma sugestão semanal. Faça os simulados nas folgas e mantenha o descanso.":"This weekly plan is a suggestion. Practise on days off and make time for rest.","Ainda não há novidades de estudo.":"There are no study updates yet.","Consulte a biblioteca de estudos.":"Explore the study library.","Treinos independentes":"Independent practice","A plataforma usa questões próprias e organização por áreas de estudo, sem vinculação a provas externas.":"The platform uses original questions organized by study area, with no affiliation with external exams.","Trilha com 51 missões de matemática, explicações guiadas e exemplos passo a passo, do ensino fundamental à introdução universitária. Aprofundamento universitário opcional.":"51 mathematics missions, guided explanations and step-by-step examples from school foundations to introductory university topics. Optional university enrichment.","Radar renomeado e mensagem inicial dedicada à aprendizagem com compreensão, mentoria comentada e revisão de dificuldades. A plataforma continua independente.":"Renamed study radar and a home screen focused on understanding, explanations and reviewing difficulties. The platform remains independent.","10 questões ajustadas às suas áreas de estudo, nível e revisões pendentes.":"10 questions matched to your study areas, level and scheduled reviews."});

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

/* Independent, concise section copy; shared route keys and data are unchanged. */
Object.assign(examTranslations,{
 "O que vamos estudar hoje?":"What shall we study today?",
 "Escolha uma matéria":"Choose a subject",
 "Missões em sequência":"Missions in sequence",
 "Aulas em ordem livre":"Lessons in any order",
 "Atividade em andamento":"Activity in progress",
 "Escolher modo de estudo":"Choose a study mode",
 "Quem é você":"About you",
 "Sua jornada de estudos":"Your learning journey",
 "Estudante desde":"Student since",
 "O tempo visível é estimado desde esta versão.":"Visible app time is estimated from this version.",
 "Experiência não representa formação acadêmica.":"Study experience does not represent academic qualifications.",
 "O histórico fica neste navegador.":"Your history stays in this browser.",
 "Suas melhores habilidades":"Your strongest skills",
 "Estamos descobrindo suas habilidades.":"We are discovering your strengths.",
 "Pratique em dias diferentes.":"Practise on different days.",
 "Como avaliamos":"How we assess strengths",
 "Pelo menos 5 questões diferentes.":"At least 5 different questions.",
 "80% ou mais de acertos recentes.":"At least 80% recent accuracy.",
 "Acertos em 2 tópicos.":"Correct answers in 2 topics.",
 "Acertos em pelo menos 2 dias.":"Correct answers on at least 2 days.",
 "Não é uma garantia de domínio.":"This does not guarantee mastery.",
 "Seu avanço nas matérias":"Your subject progress",
 "A porcentagem indica aulas concluídas, não domínio.":"The percentage reflects completed lessons, not mastery.",
 "Comunidade ainda indisponível.":"Community is not available yet.",
 "Salas de chat: nenhuma conectada.":"Chat rooms: none connected.",
 "Meus interesses":"My interests",
 "Nenhum assunto selecionado.":"No topics selected.",
 "Conversas e amizades ainda não estão disponíveis.":"Chats and friendships are not available yet.",
 "Minhas informações pessoais":"My personal information",
 "Os dados ficam neste navegador.":"Your data stays in this browser.",
 "Não são enviados nem verificados.":"It is not sent or verified.",
 "Não é uma conta online.":"This is not an online account.",
 "Quem usa o dispositivo pode ver os dados.":"Anyone using this device may see your data.",
 "Informar contatos é opcional.":"Contact details are optional.",
 "Personalize suas informações":"Personalize your information",
 "JPEG, PNG, WebP ou GIF, até 10 MB.":"JPEG, PNG, WebP or GIF, up to 10 MB.",
 "A foto é recortada e salva neste navegador.":"Your photo is cropped and saved in this browser.",
 "Os contatos são opcionais e ficam neste navegador.":"Contact details are optional and stay in this browser.",
 "Menores de idade devem evitar informar contatos pessoais.":"Minors should avoid entering personal contact details.",
 "Apague nome, foto, contatos e interesses.":"Delete your name, photo, contact details and interests.",
 "Seu progresso de estudo será mantido.":"Your study progress will be kept.",
 "Escolha o que aprender":"Choose what to learn",
 "Estude qualquer assunto, sem ordem obrigatória.":"Study any topic, in any order.",
 "Pratique seus conhecimentos":"Practise your knowledge",
 "Responda uma questão por vez.":"Answer one question at a time.",
 "10 questões ajustadas ao seu nível.":"10 questions matched to your level.",
 "Questões desta matéria, ajustadas ao seu nível.":"Questions in this subject, matched to your level.",
 "Personalizar treino":"Customize practice",
 "Iniciar treino personalizado":"Start customized practice",
 "Cada resposta recebe uma explicação. Sem cronômetro.":"Each answer includes an explanation. No timer.",
 "Teste seus conhecimentos":"Test your knowledge",
 "Escolha a duração da avaliação.":"Choose the assessment duration.",
 "Não são avaliações oficiais.":"These are not official assessments.",
 "Não preveem aprovação.":"They do not guarantee admission.",
 "Resultados anteriores":"Previous results",
 "Ainda não há resultados.":"No results yet.",
 "Resolva a questão":"Answer the question",
 "Nenhum treino em andamento.":"No practice session in progress.",
 "Nenhum treino em andamento":"No practice session in progress",
 "Inicie um treino":"Start a practice session",
 "Escolha a matéria e a quantidade.":"Choose the subject and number of questions.",
 "Escolher exercícios":"Choose exercises",
 "Sua avaliação":"Your assessment",
 "Nenhum simulado em andamento.":"No mock assessment in progress.",
 "Escolha uma avaliação":"Choose an assessment",
 "Nenhum treino foi alterado.":"No practice session was changed.",
 "Escolher simulado":"Choose a mock assessment",
 "Novo simulado":"New mock assessment",
 "Continuar revisão":"Continue review",
 "Voltar às aulas":"Back to lessons",
 "Pratique sua escrita":"Practise your writing",
 "Leia o tema e escreva sua solução.":"Read the prompt and write your solution.",
 "Trocar tema":"Change prompt",
 "Uma prefeitura enfrenta longas filas, mas parte da população não tem internet.":"A municipal government faces long queues, but some residents lack internet access.",
 "Proponha uma solução tecnológica e humana que reduza a espera sem excluir cidadãos.":"Propose a technical and human-centered solution to reduce waiting without excluding residents.",
 "Explique funcionamento, riscos e como medir impacto.":"Explain how it works, its risks and how to measure impact.",
 "Defina o problema.":"Define the problem.",
 "Explique causas e consequências.":"Explain causes and consequences.",
 "Proponha uma solução.":"Propose a solution.",
 "Explique a aplicação, os riscos e a avaliação.":"Explain implementation, risks and evaluation.",
 "Rascunho salvo automaticamente":"Draft saved automatically",
 "Orientar revisão":"Guide revision",
 "Exportar texto":"Export text",
 "Autoavaliação. Não substitui a correção de um professor.":"Self-assessment. It does not replace a teacher's feedback.",
 "Considerei riscos, acessibilidade e viabilidade.":"I considered risks, accessibility and feasibility.",
 "AUTOAVALIAÇÃO":"SELF-ASSESSMENT",
 "Descrição e conteúdo":"Description and content",
 "Aprenda com seus erros":"Learn from your mistakes",
 "Refaça as questões que você errou.":"Retry the questions you answered incorrectly.",
 "Nenhum erro pendente":"No pending mistakes",
 "As novas tentativas corrigidas são registradas.":"Corrected attempts are recorded.",
 "Errar faz parte do aprendizado.":"Mistakes are part of learning.",
 "Acompanhe seu desempenho.":"Track your performance.",
 "Critério: questões diferentes, 80% de acertos recentes e acertos em dois dias.":"Strengthened topics require different questions, 80% recent accuracy and correct answers on two days.",
 "Indicador de estudo, não garantia de domínio.":"This is an indicator, not a guarantee of mastery.",
 "Acertos gerais":"Overall accuracy",
 "Minutos de foco":"Focus minutes",
 "Dias consecutivos":"Consecutive days",
 "Resultados recentes":"Recent results",
 "Sem dados":"No data",
 "Meta sugerida: 85% de acertos. Não é uma nota oficial.":"Suggested goal: 85% accuracy. This is not an official grade.",
 "Ainda não há atividades concluídas.":"No completed activities yet.",
 "Sua rotina de estudos":"Your study routine",
 "Defina uma meta e organize sua semana.":"Set a goal and organize your week.",
 "Escolha de 15 a 180 minutos.":"Choose 15 to 180 minutes.",
 "Minutos por dia":"Minutes per day",
 "Salvar meta":"Save goal",
 "Temporizador de foco":"Focus timer",
 "Calendário semanal":"Weekly calendar",
 "Descanso e checklist":"Rest and checklist",
 "A programação é uma sugestão. Ajuste à sua rotina e descanse.":"The schedule is a suggestion. Adapt it to your routine and rest.",
 "Recomendações recentes":"Recent recommendations",
 "Sugestões de estudo e informações recentes.":"Study suggestions and recent information.",
 "Atualizar recomendações":"Refresh recommendations",
 "Dados disponíveis neste aparelho":"Data available on this device",
 "Atualizações precisam de internet.":"Updates require internet access.",
 "Confira informações na fonte original.":"Verify information at its original source.",
 "Nenhuma recomendação disponível":"No recommendations available",
 "As novas recomendações aparecem após a atualização.":"New recommendations appear after refreshing.",
 "Aprenda desde o início":"Learn from the beginning",
 "Uma missão de cada vez. Sem limite de tempo.":"One mission at a time. No time limit.",
 "Veja um exemplo":"See an example",
 "Uma ideia por vez. Sem cronômetro.":"One idea at a time. No timer.",
 "Como estudar nesta trilha":"How to study on this path",
 "Leia o objetivo. Resolva o exemplo.":"Read the objective. Solve the example.",
 "Se errar, use a pista e tente novamente.":"If you make a mistake, use the hint and try again.",
 "Todas as questões corretas concluem a missão.":"Answer every question correctly to finish the mission.",
 "Missões concluídas podem ser refeitas.":"Completed missions can be repeated.",
 "Conteúdos universitários são opcionais e introdutórios. Não equivalem a formação acadêmica.":"University-level topics are optional and introductory. They do not represent academic qualifications.",
 "Explique por que o exemplo funciona.":"Explain why the example works.",
 "Depois resolva sem consultar.":"Then solve it without looking.",
 "Use uma pista se precisar.":"Use a hint if needed.",
 "Mudanças registradas por data.":"Changes recorded by date.",
 "não vistas":"unread",
 "Novos conteúdos":"New content",
 "Melhorias e correções":"Improvements and fixes",
 "Interface mais simples":"Simpler interface",
 "Textos curtos, áreas independentes e filtros por matéria. Corrigida a separação de sessões de treino e simulado.":"Shorter text, independent views and subject filters. Practice and mock assessment sessions are now separated.",
 "As leituras ficam salvas neste navegador.":"Read status is saved in this browser.",
 "Seu plano personalizado":"Your personalized plan",
 "Estude no nível adequado às suas respostas.":"Study at a level matched to your answers.",
 "Assuntos prioritários":"Priority topics",
 "Iniciar estudo recomendado":"Start recommended study",
 "Nível sugerido por matéria":"Suggested level by subject",
 "Ainda coletando respostas":"Still collecting answers",
 "Treinar":"Practise",
 "O nível é uma estimativa, não uma medição exata.":"The level is an estimate, not an exact measurement.",
 "As recomendações usam respostas recentes.":"Recommendations use recent answers.",
 "Sem tempo limite.":"No time limit.",
 "21 questões em sete matérias.":"21 questions across seven subjects.",
 "Responda sem consultar as soluções.":"Answer without looking at the solutions.",
 "Receba uma correção ao terminar.":"Get feedback when you finish.",
 "Não é uma classificação oficial.":"This is not an official classification.",
 "Reforce sua memória":"Strengthen your memory",
 "Reveja assuntos em intervalos programados.":"Review topics at scheduled intervals.",
 "Não há revisões previstas para hoje.":"No reviews scheduled for today.",
 "Próximas revisões":"Upcoming reviews",
 "Ainda não há revisões":"No reviews yet",
 "Nenhum assunto programado.":"No topics scheduled.",
 "Intervalos: 1, 3, 7, 14 e 30 dias.":"Intervals: 1, 3, 7, 14 and 30 days.",
 "Um erro reinicia o intervalo.":"A mistake resets the interval.",
 "Acertos no mesmo dia não avançam o prazo.":"Correct answers on the same day do not extend the interval.",
 "Os intervalos são estimativas. O histórico fica neste navegador.":"Intervals are estimates. History stays in this browser.",
 "Aprenda a somar por partes":"Learn to add in parts",
 "Entenda os números ao quadrado":"Understand square numbers",
 "Entenda as frações":"Understand fractions",
 "Calcule porcentagens":"Calculate percentages",
 "Descubra o valor de x":"Find the value of x",
 "Altere os valores e observe o resultado.":"Change the values and observe the result.",
 "Ajuste os valores":"Adjust the values",
 "Os modelos são exemplos simplificados.":"The models are simplified examples.",
 "Técnica de estudo":"Study technique",
 "Explique a ideia com suas palavras.":"Explain the idea in your own words.",
 "Resolva sem consultar o exemplo.":"Solve it without looking at the example.",
 "Resolva e confira a explicação.":"Solve it and read the explanation.",
 "Responda todas as questões para concluir.":"Answer every question to finish.",
 "Controle de conclusão":"Completion controls",
 "A leitura concluída não comprova domínio.":"Finishing the reading does not demonstrate mastery.",
 "Links externos exigem internet.":"External links require internet access.",
 "Somente atividades desta matéria.":"Only activities in this subject.",
 "A conclusão das aulas não garante domínio.":"Completing lessons does not guarantee mastery.",
 "Confira o conceito.":"Review the concept.",
 "Estude com a Marina":"Study with Marina",
 "Qual assunto você quer entender hoje?":"What topic would you like to understand today?",
 "Iniciar treino":"Start practice",
 "Tire suas dúvidas":"Ask your questions",
 "Resolva com orientação":"Solve with guidance",
 "Veja como funciona":"See how it works",
 "Sua experiência com Marina":"Your experience with Marina",
 "Ajuste a professora virtual":"Customize your virtual teacher",
 "Fale sua pergunta":"Speak your question",
 "Respostas preparadas sobre os conteúdos disponíveis.":"Prepared answers on supported topics.",
 "Nenhuma questão disponível no momento.":"No questions available right now.",
 "Acesso como visitante. Conta online indisponível.":"Guest access. Online accounts are unavailable.",
 "Baixa um modelo de voz grande. Pode demorar ou não funcionar em alguns dispositivos.":"Downloads a large voice model. It may take time or fail on some devices.",
 "As gravações são em português. A voz em inglês depende dos recursos do navegador.":"Recordings are in Portuguese. English speech depends on browser support.",
 "Instale e estude sem internet":"Install and study offline",
 "Não encontrou a opção? Copie o endereço e abra no Chrome ou Safari. Evite abas anônimas.":"Can't find the option? Copy the address and open it in Chrome or Safari. Avoid private browsing.",
 "Abra o app instalado com internet e aguarde a confirmação.":"Open the installed app online and wait for confirmation.",
 "Teste em modo avião.":"Test in airplane mode.",
 "O progresso é local. Não apague os dados do navegador.":"Progress is local. Do not clear browser data.",
 "Se o sistema liberar espaço, pode ser necessário baixar novamente.":"If the system frees up storage, another download may be needed."
});

Object.assign(examTranslations,{
 "Segurança":"Security","Segurança dos dados":"Data security","Proteger dados":"Protect data","Bloquear dados":"Lock data",
 "Proteja seus estudos":"Protect your studies","Desbloqueie seus estudos":"Unlock your studies","Cofre indisponível":"Vault unavailable",
 "Seus dados existentes serão criptografados sem apagar seu progresso.":"Your existing data will be encrypted without erasing your progress.",
 "Crie uma senha para salvar seu progresso e perfil com segurança.":"Create a password to securely save your progress and profile.",
 "Digite a senha do seu cofre neste dispositivo.":"Enter your vault password on this device.",
 "Não foi possível acessar a cópia protegida. Seus dados não serão substituídos.":"The protected copy could not be accessed. Your data will not be replaced.",
 "Senha de proteção":"Protection password","Confirme a senha":"Confirm password",
 "Use pelo menos 12 caracteres. Prefira uma frase longa e exclusiva.":"Use at least 12 characters. Choose a long, unique passphrase.",
 "A senha não é enviada a nenhum servidor.":"Your password is never sent to a server.",
 "Guarde sua senha. Não existe recuperação de senha neste cofre local.":"Keep your password safe. This local vault has no password recovery.",
 "Protegendo os dados…":"Protecting your data…","Criar cofre seguro":"Create secure vault","Desbloquear":"Unlock",
 "Estudar sem salvar":"Study without saving","Modo visitante: suas atividades não serão salvas ao fechar o app.":"Guest mode: your activities are not saved when you close the app.",
 "Tenho um backup criptografado":"I have an encrypted backup",
 "Restaurar backup criptografado":"Restore encrypted backup","Arquivo de backup":"Backup file",
 "Selecione o backup e informe a senha usada para criptografá-lo.":"Choose a backup and enter the password used to encrypt it.",
 "Restaurar":"Restore","Criptografia AES-256-GCM no dispositivo.":"On-device AES-256-GCM encryption.",
 "Funciona sem internet após a instalação.":"Works offline after installation.",
 "Não é uma conta online. Protege os dados enquanto o cofre estiver bloqueado.":"This is not an online account. It protects data while the vault is locked.",
 "Use uma senha de pelo menos 12 caracteres e confirme corretamente.":"Use a password of at least 12 characters and confirm it correctly.",
 "Outra janela alterou o cofre. Feche as outras janelas e reabra o app.":"Another window changed the vault. Close the other windows and reopen the app.",
 "Outra janela alterou o cofre. Reabra para evitar perda de dados.":"Another window changed the vault. Reopen the app to avoid losing data.",
 "Armazenamento indisponível. Seus dados antigos foram mantidos.":"Storage unavailable. Your previous data was kept.",
 "A criptografia exige um navegador seguro e atualizado.":"Encryption requires a secure, up-to-date browser.",
 "Senha incorreta ou arquivo protegido inválido. Nada foi apagado.":"Incorrect password or invalid protected file. Nothing was deleted.",
 "Não foi possível proteger os dados. Seus dados antigos foram mantidos.":"Could not protect the data. Your previous data was kept.",
 "Modo visitante: progresso não salvo.":"Guest mode: progress is not saved.",
 "Criptografando e salvando…":"Encrypting and saving…","Progresso salvo e criptografado.":"Progress saved and encrypted.",
 "Não foi possível salvar. Exporte um backup criptografado.":"Could not save. Export an encrypted backup.",
 "Dados protegidos. Cofre bloqueado.":"Data protected. Vault locked.",
 "Exportar backup criptografado":"Export encrypted backup",
 "Proteja os dados para exportar um backup criptografado.":"Protect your data to export an encrypted backup.",
 "Backup criptografado. Guarde a senha separadamente.":"Encrypted backup. Keep the password separately.",
 "Não foi possível exportar o backup criptografado.":"Could not export the encrypted backup.",
 "A senha protege os dados locais. Não compartilhe a senha nem deixe o cofre aberto em dispositivos compartilhados.":"The password protects local data. Do not share it or leave the vault unlocked on shared devices.",
 "Bloqueie o cofre ao compartilhar o dispositivo.":"Lock the vault when sharing the device.",
 "Proteja seus dados":"Protect your data","Crie um cofre para editar e salvar informações pessoais.":"Create a vault to edit and save personal information.",
 "O modo visitante não salva informações pessoais.":"Guest mode does not save personal information.",
 "Perfil salvo e criptografado.":"Profile saved and encrypted.",
 "Exportar uma cópia de texto sem criptografia?":"Export an unencrypted text copy?",
 "Altere o idioma após fechar esta janela.":"Change the language after closing this window."
});

Object.assign(examTranslations,{"O backup criptografado contém seu progresso e perfil. Guardar o arquivo?":"The encrypted backup contains your progress and profile. Save the file?"});

Object.assign(examTranslations,{"Cofre de segurança":"Security vault","Perfil e progresso criptografados com senha local. Backup protegido e bloqueio manual.":"Profile and progress encrypted with a local password. Protected backup and manual locking."});

Object.assign(examTranslations,{"Feche outras abas do Clever Dolphin antes de criar o cofre.":"Close other Clever Dolphin tabs before creating the vault."});

Object.assign(examTranslations,{"Há alterações não salvas. Bloquear mesmo assim? O último progresso protegido será mantido.":"There are unsaved changes. Lock anyway? The last protected progress will be kept.","Reabra o app para acessar o cofre.":"Reopen the app to access the vault."});
