/* Marina — classroom with local curriculum, visual explanations and optional browser speech. */
let marinaAutoVoice=false, marinaChat=[], marinaExercise=null, marinaContext=null, marinaMood="idle", marinaSpeaking=false, marinaSpeech=null, marinaRecognition=null, marinaListening=false, marinaStatus="", marinaBoardStep=0, marinaUsed=new Set();
const marinaPresets=[
 ["Somar mentalmente","Como faço 49 + 13?"],
 ["Entender sequências","Por que 1, 4, 9, 16, 25 segue com 36?"],
 ["Gramática","Por que haver existencial é impessoal?"],
 ["Porcentagem","Quanto é 25% de 200?"],
 ["Outra explicação","Explique de novo"]
];
const marinaNum=n=>Number(n.toFixed(8)).toLocaleString("pt-BR",{maximumFractionDigits:8});
function marinaFormat(n){return marinaNum(Number(n))}
function marinaProfile(){
 const attempts=state.attempts.filter(a=>a.mode==="marina");
 return {n:attempts.length,good:attempts.filter(a=>a.ok).length};
}
function marinaSaveMessage(q,a){
 marinaChat.push({question:q,answer:a});
 marinaChat=marinaChat.slice(-20);
 marinaBoardStep=0;
 if(a.lid)tutorLast=a.lid;
}
function marinaBoardFor(query,lid){
 const t=normLearn(window.CDLanguage?.original(query)||query);
 const m=t.match(/(?:^|[^\d.,−\-])([0-9]{1,5})\s*\+\s*([0-9]{1,5})(?![\d.,])/);
 if(m&&lid==="mat-18"&&!/[+−\-×*÷/]\s*\d/.test(t.slice((m.index||0)+m[0].length))){
  const a=+m[1],b=+m[2],jump=Math.min((10-a%10)%10,b),mid=a+jump,rest=b-jump;
  return {kind:"sum",title:"Ponte da dezena",values:[a,mid,a+b],jumps:[jump,rest],steps:[
   jump?"Para chegar a "+mid+", use "+jump+" do segundo número.":"O primeiro número já está em uma dezena.",
   "Decomponha "+b+" em "+jump+" + "+rest+".",
   "Some o restante: "+mid+" + "+rest+" = "+(a+b)+"."
  ]};
 }
 if(lid==="log-1"&&/1\s*[,; ]\s*4\s*[,; ]\s*9\s*[,; ]\s*16\s*[,; ]\s*25/.test(t)){
  return {kind:"squares",title:"Números quadrados",steps:["Cada termo é o número da posição multiplicado por ele mesmo.","Os cinco primeiros termos são 1², 2², 3², 4² e 5².","O sexto tem 6 linhas e 6 colunas: 6 × 6 = 36."]};
 }
 const p=t.match(/(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:de|of)\s*(\d{1,8}(?:[.,]\d+)?)/);
 if(p&&lid==="mat-5"&&+p[1].replace(",",".")<=100){
  const rate=+p[1].replace(",","."),base=+p[2].replace(",",".");
  return {kind:"percent",title:"Entenda o percentual",rate,base,steps:["Porcentagem significa uma parte de 100.","Transforme "+marinaNum(rate)+"% em "+marinaNum(rate/100)+".","Multiplique "+marinaNum(base)+" × "+marinaNum(rate/100)+" = "+marinaNum(base*rate/100)+"."]};
 }
 return null;
}
function marinaAnswer(query,chosen){
 const t=normLearn(window.CDLanguage?.original(query)||query).trim(),last=marinaChat.at(-1)?.answer;
 if(/^(nao entendi|explique de novo|outra forma|mais facil|mais simples|outro exemplo|repita)[.!? ]*$/.test(t)&&last){
  if(last.board)return {...last,title:"Vamos por partes",body:last.board.steps.join("\n"),tip:"Avance uma etapa por vez na lousa. Quando dominar, tente uma questão.",transfer:""};
  if(marinaContext?.q&&last.lid===marinaContext.q.lid){
   const q=marinaContext.q,l=lessons.find(x=>x.id===q.lid),n=mentorNotes[q.id]||generatedTips[q.lid]||q.mentor||{};
   return {title:"Retomando a questão",body:q.e||n.solution||l.body,example:n.transfer||l.ex,tip:n.trap,lid:l.id};
  }
 }
 const fr=t.match(/(?:^|[^\d.,/−-])(\d{1,3})\s*\/\s*(\d{1,3})\s*([+−-])\s*(\d{1,3})\s*\/\s*(\d{1,3})(?![\d./])/);
 if(fr&&!/^\s*[+−\-×*÷/]/.test(t.slice((fr.index||0)+fr[0].length))&&!/[+−\-×*÷/]\s*$/.test(t.slice(0,fr.index||0))){
  const a=+fr[1],b=+fr[2],c=+fr[4],d=+fr[5],add=fr[3]==="+";
  if(!b||!d)return {title:"Denominador igual a zero",body:"Uma fração com denominador zero não está definida. Use um denominador diferente de zero.",example:"1/2 é metade de um inteiro.",lid:"mat-2"};
  const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x),den=b*d/gcd(b,d),left=a*(den/b),right=c*(den/d),num=add?left+right:left-right,g=gcd(num,den);
  const result=den/g===1?String(num/g):num/g+"/"+den/g;
  return {title:"Somando ou subtraindo frações",body:"Vamos encontrar um denominador comum. O menor múltiplo comum de "+b+" e "+d+" é "+den+". Reescreva as frações: "+a+"/"+b+" = "+left+"/"+den+" e "+c+"/"+d+" = "+right+"/"+den+". Agora "+(add?"some":"subtraia")+" os numeradores: "+left+" "+(add?"+":"−")+" "+right+" = "+num+". O resultado é "+num+"/"+den+(g>1?", que simplifica para "+result:"")+".",example:"1/2 + 1/4 = 2/4 + 1/4 = 3/4.",tip:"O denominador indica o tamanho das partes. Só some ou subtraia numeradores depois de igualar os denominadores.",lid:"mat-2"};
 }
 const p=t.match(/(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:de|of)\s*(\d{1,8}(?:[.,]\d+)?)/);
 if(p&&!/desconto|aumento|acrescimo|preco final/.test(t)){
  const rate=+p[1].replace(",","."),base=+p[2].replace(",",".");
  const ans={title:"Calculando uma porcentagem",body:marinaNum(rate)+"% equivale a "+marinaNum(rate)+"/100 = "+marinaNum(rate/100)+". Multiplique pelo valor: "+marinaNum(base)+" × "+marinaNum(rate/100)+" = "+marinaNum(rate/100*base)+".",example:"10% de 80 = 0,10 × 80 = 8.",lid:"mat-5"};
  ans.board=marinaBoardFor(query,ans.lid);return ans;
 }
 if(/1\s*[,; ]\s*4\s*[,; ]\s*9\s*[,; ]\s*16\s*[,; ]\s*25/.test(t)){
  return {title:"Por que o próximo termo é 36?",body:"A regra usual é elevar a posição ao quadrado: 1 × 1 = 1, 2 × 2 = 4, 3 × 3 = 9, 4 × 4 = 16 e 5 × 5 = 25. Na sexta posição, multiplicamos 6 por ele mesmo: 6² = 36. Outras regras podem existir para uma sequência finita; essa é a regularidade simples que explica todos os termos.",example:"O sétimo termo seria 7² = 49.",tip:"Elevar ao quadrado significa multiplicar pela própria base.",lid:"log-1",board:marinaBoardFor(query,"log-1")};
 }
 // Reject multi-operator expressions before the legacy single-operation tutor can match a fragment.
 const compact=t.match(/[\d.,()\s+−\-×*÷/]+/g)||[];
 if(compact.some(x=>x.trim().replace(/^[+−\-]/,"").match(/\d\s*[+−\-×*÷/]\s*-?\d+\s*[+−\-×*÷/]\s*\d/))){
  const l=lessons.find(x=>x.id==="mat-1");
  return {title:"Ordem das operações",body:"Para resolver uma expressão com várias operações, primeiro calcule parênteses, depois potências, multiplicações e divisões, e por último somas e subtrações. Nesta versão eu calculo diretamente operações de dois números; divida a expressão em etapas para que possamos conferir cada uma.",example:l.ex,lid:l.id};
 }
 const answer=tutorAnswer(query,chosen);
 answer.board=marinaBoardFor(query,answer.lid);
 return answer;
}
function marinaSend(query,chosen=""){
 const q=String(query||"").trim().slice(0,500);
 if(!q&&!chosen)return;
 marinaStopVoice();marinaStopMic();
 marinaExercise=null;marinaMood="idle";marinaStatus="";
 marinaSaveMessage(q||"Explique este conteúdo",marinaAnswer(q,chosen));
 render();marinaScroll();if(marinaAutoVoice)marinaSpeak(marinaChat.at(-1).answer);
}
function marinaScroll(){
 const stream=document.getElementById("marinaStream");if(stream)stream.scrollTop=stream.scrollHeight;
}
function marinaReadText(a){return [a.title,a.body,a.example?"Exemplo. "+a.example:"",a.tip?"Atenção. "+a.tip:"",a.transfer?"Agora aplique. "+a.transfer:""].filter(Boolean).join(" ")}
function marinaUpdateVoice(){
 const stage=document.getElementById("marinaStage");
 if(stage){stage.dataset.mood=marinaSpeaking?"speaking":marinaMood;stage.dataset.listening=String(marinaListening)}
 const status=document.getElementById("marinaStatus");
 if(status)status.textContent=marinaStatus||(marinaListening?"Ouvindo…":marinaSpeaking?"Marina está falando":"");
 const listen=document.getElementById("marinaMic");
 if(listen){listen.textContent=marinaListening?"Parar gravação":"🎙 Usar microfone";listen.setAttribute("aria-pressed",String(marinaListening))}
 const auto=document.getElementById("marinaAuto");if(auto){auto.textContent=marinaAutoVoice?"Voz automática: ligada":"Voz automática: desligada";auto.setAttribute("aria-pressed",String(marinaAutoVoice))}
 const read=document.getElementById("marinaVoice");
 if(read){read.textContent=marinaSpeaking?"■ Parar voz":"🔊 Ouvir resposta";read.setAttribute("aria-pressed",String(marinaSpeaking))}
}
function marinaStopVoice(){
 if(marinaSpeech){marinaSpeech.onstart=marinaSpeech.onend=marinaSpeech.onerror=null;marinaSpeech=null;}
 if("speechSynthesis" in window)window.speechSynthesis.cancel();
 marinaSpeaking=false;marinaUpdateVoice();
}
function marinaSpeak(a){
 if(marinaSpeaking){marinaStopVoice();marinaStatus="";marinaUpdateVoice();return}
 if(!a||!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){marinaStatus="A síntese de voz não está disponível neste navegador.";marinaUpdateVoice();return}
 marinaStopMic();marinaStopVoice();
 const u=new SpeechSynthesisUtterance(marinaReadText(a));
 const voices=window.speechSynthesis.getVoices();
 const voice=voices.find(v=>v.lang.toLowerCase()==="pt-br")||voices.find(v=>v.lang.toLowerCase().startsWith("pt"));
 if(voice)u.voice=voice;
 u.lang="pt-BR";u.rate=.93;u.pitch=1.08;
 marinaSpeech=u;marinaSpeaking=true;marinaStatus="";
 u.onstart=()=>{if(marinaSpeech===u){marinaSpeaking=true;marinaUpdateVoice()}};
 u.onend=()=>{if(marinaSpeech===u){marinaSpeech=null;marinaSpeaking=false;marinaUpdateVoice()}};
 u.onerror=()=>{if(marinaSpeech===u){marinaSpeech=null;marinaSpeaking=false;marinaStatus="Não foi possível reproduzir a voz neste dispositivo.";marinaUpdateVoice()}};
 try{window.speechSynthesis.speak(u)}catch{u.onerror()}marinaUpdateVoice();
}
function marinaStopMic(){
 if(marinaRecognition){const r=marinaRecognition;marinaRecognition=null;r.onend=r.onerror=r.onresult=null;try{r.abort()}catch{}}
 marinaListening=false;marinaUpdateVoice();
}
function marinaMic(){
 if(marinaListening){marinaStopMic();marinaStatus="Microfone interrompido.";marinaUpdateVoice();return}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){marinaStatus="Este navegador não permite ditado. Você pode digitar a pergunta.";marinaUpdateVoice();return}
 marinaStopVoice();const r=new Recognition();r.lang=window.CDLanguage?.en?"en-US":"pt-BR";r.continuous=false;r.interimResults=false;
 marinaRecognition=r;marinaListening=true;marinaStatus="";
 r.onresult=e=>{if(marinaRecognition!==r)return;const input=document.getElementById("marinaQuery");if(input){input.value=Array.from(e.results).map(x=>x[0].transcript).join(" ").slice(0,500);input.focus()}marinaStatus="Confira a transcrição e envie quando quiser.";marinaListening=false;marinaUpdateVoice()};
 r.onerror=e=>{if(marinaRecognition!==r)return;marinaStatus=e.error==="not-allowed"?"Permissão de microfone negada. Você pode digitar.":"Não consegui captar sua voz. Tente novamente ou digite.";marinaListening=false;marinaUpdateVoice()};
 r.onend=()=>{if(marinaRecognition===r){marinaRecognition=null;marinaListening=false;marinaUpdateVoice()}};
 try{r.start()}catch{marinaStopMic();marinaStatus="Não foi possível iniciar o microfone."}marinaUpdateVoice();
}
function marinaFeedback(q,choice){
 const l=lessons.find(x=>x.id===q.lid),n=mentorNotes[q.id]||generatedTips[q.lid]||q.mentor||{},ok=choice===q.c;
 return {title:ok?"Muito bem! Vamos aprofundar.":"Calma, vamos desmontar esse raciocínio.",body:(choice>=0?"Sua resposta: "+q.a[choice]+". ":"")+"Resposta correta: "+q.a[q.c]+".\n"+(n.solution||q.e||l.body)+"\n\nConceito: "+l.body,example:n.transfer||l.ex,tip:n.trap||"Confira o enunciado e a regra estudada.",transfer:"Explique a regra com suas palavras e depois tente uma nova questão.",lid:q.lid,board:marinaBoardFor(q.q,q.lid)};
}
function marinaOpenContext(q,choice){
 if(!q||!Array.isArray(q.a)||!lessons.some(l=>l.id===q.lid))return;
 marinaStopVoice();marinaStopMic();marinaExercise=null;marinaContext={q,choice,from:location.hash};marinaMood=choice===q.c?"happy":"idle";marinaStatus="";
 marinaSaveMessage(q.q,marinaFeedback(q,choice));go("professor");marinaScroll();
}
function marinaStartExercise(){
 marinaStopVoice();marinaStopMic();
 const previous=marinaExercise,previousOk=previous?.choice===previous?.q.c, lid=tutorLast||learnPlan()[0]?.id,l=lessons.find(x=>x.id===lid);
 let bank=allQuestions().filter(q=>!q.enrichment||l?.enrichment||previous?.q.enrichment),pool;
 if(previous&&previous.choice!==null){
  let s=previous.q.s,n=previousOk?Math.min(previous.q.n+1,learnProfile(s).level):Math.max(1,previous.q.n-1);
  pool=bank.filter(q=>q.s===s&&q.n===n&&!marinaUsed.has(q.id));
  if(!previousOk){const same=pool.filter(q=>q.lid===previous.q.lid);if(same.length)pool=same}
 }else if(l){pool=bank.filter(q=>q.lid===l.id&&!marinaUsed.has(q.id))}
 if(!pool?.length)pool=learnAdaptiveBank(l?.s||"todos",10).filter(q=>!marinaUsed.has(q.id));
 if(!pool.length){marinaUsed.clear();pool=learnAdaptiveBank(l?.s||"todos",10)}
 const q=pool[0];if(!q){setToast("Não há questões disponíveis.");return}
 marinaUsed.add(q.id);marinaExercise={q,choice:null};marinaMood="idle";marinaStatus="";render();
 document.getElementById("marinaPractice")?.scrollIntoView({block:"nearest",behavior:"smooth"});
}
function marinaChoose(i){
 const ex=marinaExercise;if(!ex||ex.choice!==null||!Number.isInteger(i)||i<0||i>=ex.q.a.length)return;
 const ok=record(ex.q,i,"marina",false);ex.choice=i;marinaMood=ok?"happy":"idle";
 marinaSaveMessage(ex.q.q,marinaFeedback(ex.q,i));persist();render();marinaScroll();
 document.getElementById("marinaFeedback")?.focus({preventScroll:true});if(marinaAutoVoice)marinaSpeak(marinaChat.at(-1).answer);
}
function marinaBoardHtml(board){
 if(!board)return "";
 let step=Math.min(marinaBoardStep,board.steps.length-1),graphic="";
 if(board.kind==="sum")graphic='<div class="marina-bridge">'+board.values.map((v,i)=>'<div class="marina-number '+(i<=step+1?"lit":"")+'">'+safe(v)+'</div>'+(i<2?'<span class="'+(i<=step?"lit":"")+'">+'+safe(board.jumps[i])+' →</span>':"")).join("")+'</div>';
 if(board.kind==="squares"){const n=step===0?3:step===1?5:6;graphic='<div class="marina-square-wrap"><div class="marina-square" style="--n:'+n+'" role="img" aria-label="'+n+' linhas e '+n+' colunas">'+Array.from({length:n*n},()=>"<i></i>").join("")+'</div><b>'+n+' × '+n+' = '+n*n+'</b></div>'}
 if(board.kind==="percent")graphic='<div class="marina-percent"><div aria-label="'+safe(board.rate)+' por cento" role="img"><i style="width:'+board.rate+'%"></i></div><b>'+safe(marinaNum(board.rate))+'%</b><span>'+safe(marinaNum(board.base*board.rate/100))+' de '+safe(marinaNum(board.base))+'</span></div>';
 return '<section class="marina-board" aria-label="Lousa de explicação"><div class="marina-board-head"><span>LOUSA INTERATIVA</span><small>Etapa '+(step+1)+'/'+board.steps.length+'</small></div><h3>'+safe(board.title)+'</h3>'+graphic+'<p aria-live="polite">'+safe(board.steps[step])+'</p><div class="marina-board-controls"><button type="button" data-marina="boardPrev" '+(step===0?'disabled':'')+'>Anterior</button><button type="button" data-marina="boardNext" '+(step===board.steps.length-1?'disabled':'')+'>Próxima etapa →</button></div></section>';
}
function marinaReply(m,i,last){
 const a=m.answer;
 return '<div class="tutor-user"><b>Você</b><p>'+safe(m.question)+'</p></div><article class="tutor-reply marina-reply" '+(last?'id="marinaFeedback" tabindex="-1"':'')+'><div class="marina-reply-author"><span>M</span> Marina</div><h3>'+safe(a.title)+'</h3><p class="marina-pre">'+safe(a.body)+'</p>'+(a.example?'<div class="tutor-example"><b>Exemplo</b><p>'+safe(a.example)+'</p></div>':'')+(a.tip?'<p><b>Atenção.</b> '+safe(a.tip)+'</p>':'')+(a.transfer?'<p><b>Aplicação.</b> '+safe(a.transfer)+'</p>':'')+'<div class="marina-reply-actions"><button type="button" class="btn mini outline" data-marina="read" data-index="'+i+'">🔊 Ouvir</button>'+(a.lid?link("Abrir aula","#aula/"+a.lid,"mini outline")+(labForLesson(a.lid)?link("Laboratório","#laboratorio/"+labForLesson(a.lid),"mini outline"):""):"")+'</div></article>';
}
function marinaExerciseHtml(){
 if(!marinaExercise)return "";
 const {q,choice}=marinaExercise,done=choice!==null;
 return '<section id="marinaPractice" class="panel marina-practice"><div class="row between"><span class="eyebrow">TREINO COM MARINA</span>'+pill(levels[q.n],levelClass[q.n])+'</div><h3>'+safe(q.q)+'</h3><div class="options">'+q.a.map((v,i)=>'<button type="button" class="option '+(done?(i===q.c?'correct':i===choice?'wrong':''):'')+'" data-marina="choose" data-index="'+i+'" '+(done?'disabled':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+safe(v)+'</span></button>').join("")+'</div>'+(done?'<p class="small muted">Explicação detalhada no chat. Seu resultado foi salvo no desempenho e na revisão.</p><button type="button" class="btn primary" data-marina="practice">Próxima questão →</button>':'<p class="small muted">Escolha uma alternativa. Sua resposta orienta a próxima atividade.</p>')+'</section>';
}
function renderMarinaTutor(){
 const last=marinaChat.at(-1)?.answer, p=marinaProfile(),recommended=learnPlan()[0], n=learnDue().length;
 return head("Sala da Marina","Sua professora virtual. Estude, converse e pratique no seu ritmo.",link("Meu plano","#meu-plano","outline"))+
 '<div class="marina-layout"><aside class="marina-sidebar"><section class="marina-character"><div id="marinaStage" class="marina-stage" data-mood="'+(marinaSpeaking?"speaking":marinaMood)+'" data-listening="'+marinaListening+'"><div class="marina-stage-top"><span><i></i> TUTORA VIRTUAL</span><span>CD</span></div><div class="marina-portrait" role="img" aria-label="Marina, professora virtual de cabelos azul-marinho e óculos"></div><div class="marina-stage-name"><span>PROFESSORA</span><h2>Marina<span>.</span></h2><p>Uma dúvida de cada vez.</p></div></div><div class="marina-voice"><button id="marinaVoice" type="button" class="btn primary" data-marina="voice" '+(!last?'disabled':'')+' aria-pressed="'+marinaSpeaking+'">'+(marinaSpeaking?'■ Parar voz':'🔊 Ouvir resposta')+'</button><button id="marinaAuto" type="button" class="btn outline" data-marina="auto" aria-pressed="'+marinaAutoVoice+'">'+(marinaAutoVoice?"Voz automática: ligada":"Voz automática: desligada")+'</button></div></section><section class="panel marina-progress"><h3>Seu aprendizado</h3><div class="marina-stats"><div><strong>'+p.n+'</strong><span>Questões com Marina</span></div><div><strong>'+(p.n?Math.round(100*p.good/p.n)+"%":"—")+'</strong><span>Acertos com Marina</span></div></div><div class="marina-next"><span>PRÓXIMO FOCO</span><b>'+safe(recommended?.t||"Revisão de conteúdos")+'</b><small>'+safe(recommended?learnReason(recommended):"Continue praticando.")+'</small><button class="btn primary" type="button" data-marina="recommended">Estudar agora</button></div><a href="#revisao-espacada" class="marina-due">'+n+' conteúdo(s) para revisar <span>→</span></a></section></aside><div class="marina-main"><section class="panel tutor-panel marina-conversation"><header class="marina-chat-header"><div><h2>Conversa de estudo</h2><p class="small muted">Tutoria guiada pelo acervo do Clever Dolphin</p></div>'+(marinaContext?.from&&marinaContext.from!=="#professor"?'<a class="btn mini outline" href="'+safe(marinaContext.from)+'">Voltar à questão</a>':'')+'</header><div id="marinaStream" class="tutor-stream marina-stream" aria-live="polite">'+(marinaChat.length?marinaChat.map((m,i)=>marinaReply(m,i,i===marinaChat.length-1)).join(""):'<article class="tutor-reply marina-reply"><div class="marina-reply-author"><span>M</span> Marina</div><h3>Vamos começar?</h3><p>Eu vou te ajudar a entender o raciocínio. Escolha um conteúdo, peça uma explicação ou pratique comigo. Não precisa ter pressa.</p></article>')+'</div><div class="marina-chips" aria-label="Sugestões de dúvidas">'+marinaPresets.map((x,i)=>'<button type="button" data-marina="preset" data-index="'+i+'">'+safe(x[0])+'</button>').join("")+'</div><form id="marinaForm"><label for="marinaTopic">Conteúdo (opcional)</label><select id="marinaTopic"><option value="">Identificar pela pergunta</option>'+lessons.map(l=>'<option value="'+l.id+'">'+safe(SUB[l.s].name+" — "+l.t)+'</option>').join("")+'</select><label for="marinaQuery">Sua dúvida</label><textarea id="marinaQuery" maxlength="500" rows="2" placeholder="Ex.: por que 49 + 13 dá 62?"></textarea><div class="marina-form-actions"><button id="marinaMic" type="button" class="btn outline" data-marina="mic" aria-pressed="'+marinaListening+'">'+(marinaListening?'Parar gravação':'🎙 Usar microfone')+'</button><button type="submit" class="btn primary">Enviar pergunta →</button></div><p id="marinaStatus" role="status" class="small muted">'+safe(marinaStatus)+'</p></form></section>'+(last?.board?'<div id="marinaBoard">'+marinaBoardHtml(last.board)+'</div>':'')+marinaExerciseHtml()+'<section class="panel marina-training"><div><h3>Hora de praticar</h3><p class="small muted">Questões do acervo e feedback que acompanha seu nível.</p></div><button class="btn primary" type="button" data-marina="practice">Praticar comigo</button></section><details class="marina-disclosure"><summary>Sobre a professora virtual e privacidade</summary><p>Esta versão usa o tutor local, conteúdos e regras adaptativas do Clever Dolphin. Ela não é uma IA generativa e pode não identificar perguntas abertas. O histórico da conversa dura enquanto a página estiver aberta. O progresso das questões fica no navegador. A voz depende do seu dispositivo; o ditado só é iniciado quando você pede e pode ser processado pelo serviço de reconhecimento de voz do navegador. Confira a transcrição antes de enviar.</p></details></div></div>';
}
document.addEventListener("submit",e=>{if(e.target.id!=="marinaForm")return;e.preventDefault();marinaSend(document.getElementById("marinaQuery").value,document.getElementById("marinaTopic").value)});
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-marina]");if(!b||b.disabled)return;
 const i=Number(b.dataset.index);
 switch(b.dataset.marina){
  case "preset":if(marinaPresets[i])marinaSend(marinaPresets[i][1]);break;
  case "read":case "voice":marinaSpeak(b.dataset.marina==="read"?marinaChat[i]?.answer:marinaChat.at(-1)?.answer);break;
  case "auto":marinaAutoVoice=!marinaAutoVoice;if(!marinaAutoVoice)marinaStopVoice();marinaStatus=marinaAutoVoice?"Marina lerá as novas respostas em voz alta.":"A voz automática foi desativada.";marinaUpdateVoice();break;
  case "mic":marinaMic();break;
  case "practice":marinaStartExercise();break;
  case "choose":marinaChoose(i);break;
  case "recommended":{const l=learnPlan()[0];if(l)marinaSend("Quero estudar "+l.t,l.id);break}
  case "boardPrev":case "boardNext":{const board=marinaChat.at(-1)?.answer.board;if(!board)break;marinaBoardStep=Math.max(0,Math.min(board.steps.length-1,marinaBoardStep+(b.dataset.marina==="boardNext"?1:-1)));const el=document.getElementById("marinaBoard");if(el)el.innerHTML=marinaBoardHtml(board);break}
  case "context":try{const data=JSON.parse(b.dataset.context);marinaOpenContext(data.q,data.choice)}catch{setToast("Explicação indisponível.");}break;
 }
});
window.addEventListener("hashchange",()=>{if(route()!=="professor"){marinaStopVoice();marinaStopMic();marinaStatus=""}else requestAnimationFrame(marinaScroll)});

/* React studio adapter. Existing curriculum and progress remain the source of truth. */
window.CleverMarinaBridge={
 snapshot(){
  const l=learnPlan()[0];
  return {messages:marinaChat.slice(-20),exercise:marinaExercise,context:marinaContext?{from:marinaContext.from}:null,
   recommendation:l?{title:l.t,reason:"Baseado no seu plano adaptativo",id:l.id}:null,
   stats:{...marinaProfile(),due:learnDue().length,total:state.attempts.length},
   lessons:lessons.map(l=>({id:l.id,t:l.t,s:l.s,n:l.n,label:SUB[l.s]?.name||l.s}))};
 },
 ask(query,topic=""){
  const q=String(query||"").trim().slice(0,500);if(!q)return null;
  marinaExercise=null;marinaSaveMessage(q,marinaAnswer(q,topic));if(typeof saveSession==="function")saveSession();return marinaChat.at(-1);
 },
 practice(){
  const previous=marinaExercise;if(previous&&previous.choice===null)return previous;
  const lid=tutorLast||learnPlan()[0]?.id,l=lessons.find(x=>x.id===lid),bank=allQuestions().filter(q=>!q.enrichment||l?.enrichment||previous?.q.enrichment);let pool;
  if(previous){
   const s=previous.q.s,ok=previous.choice===previous.q.c,n=ok?Math.min(previous.q.n+1,learnProfile(s).level):Math.max(1,previous.q.n-1);
   pool=bank.filter(q=>q.s===s&&q.n===n&&!marinaUsed.has(q.id));
   if(!ok){const same=pool.filter(q=>q.lid===previous.q.lid);if(same.length)pool=same}
  }else if(l)pool=bank.filter(q=>q.lid===l.id&&!marinaUsed.has(q.id));
  if(!pool?.length)pool=learnAdaptiveBank(l?.s||"todos",10).filter(q=>!marinaUsed.has(q.id));
  if(!pool.length){marinaUsed.clear();pool=learnAdaptiveBank(l?.s||"todos",10)}
  if(!pool[0])return null;marinaUsed.add(pool[0].id);marinaExercise={q:pool[0],choice:null};if(typeof saveSession==="function")saveSession();return marinaExercise;
 },
 choose(i){
  const ex=marinaExercise;if(!ex||ex.choice!==null||!Number.isInteger(i)||i<0||i>=ex.q.a.length)return null;
  const ok=record(ex.q,i,"marina",false);ex.choice=i;marinaSaveMessage(ex.q.q,marinaFeedback(ex.q,i));persist();
  return {exercise:ex,message:marinaChat.at(-1),ok};
 }
};

