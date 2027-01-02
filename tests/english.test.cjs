const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
function build(lang){
 const elements=new Map(),storage=new Map(),el=()=>({textContent:"",innerHTML:"",dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},focus(){},scrollIntoView(){},querySelectorAll(){return []},open:false,showModal(){this.open=true},close(){this.open=false}});
 const doc={querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll(){return []},getElementById(id){return this.querySelector("#"+id)},addEventListener(){},body:el(),documentElement:el(),createTreeWalker(){return {nextNode(){return null}}}};
 doc.documentElement.nodeType=1;doc.documentElement.matches=()=>false;doc.documentElement.closest=()=>null;doc.documentElement.hasAttribute=()=>false;
 const ctx=vm.createContext({console,navigator:{onLine:false},document:doc,window:{addEventListener(){},isSecureContext:true},crypto:require("node:crypto").webcrypto,TextEncoder,TextDecoder,atob,btoa,location:{hash:"#inicio",href:"https://example.test/?lang="+lang+"#inicio"},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},setInterval(){},Date,Intl,URL,Blob,fetch:()=>Promise.reject(Error("local test")),confirm:()=>true,NodeFilter:{SHOW_ELEMENT:1,SHOW_TEXT:4},MutationObserver:class{observe(){}disconnect(){}}});
 for(const file of ["content.js","math-journey.js","exam-content.js","progress-content.js","study-goals.js","mentor.js","extras.js","learn.js","marina.js","profile.js","english-data.js","english-ui.js","locale.js","security.js","funnel.js","app.js"]){
  let code=fs.readFileSync(path.join(root,file),"utf8");if(file==="app.js")code=code.replace(/\nstartApp\(\);\s*$/,"");vm.runInContext(code,ctx,{filename:file});
 }
 const run=s=>vm.runInContext(s,ctx),tr=s=>ctx.window.CDLanguage.tr(s);
 return {run,tr,ctx};
}
const en=build("en"),pt=build("pt-BR"),{run,tr}=en;
assert.equal(en.ctx.document.documentElement.lang,"en");assert.equal(pt.ctx.document.documentElement.lang,"pt-BR");
const pairs=[
 ["Começar agora","Start now"],["E-mail (opcional)","Email (optional)"],["Não foi possível verificar o offline","Offline status could not be verified"],["Tente novamente quando houver conexão.","Try again when connected."],["Desafios","Challenges"],["Pesquisar materiais, canais, livros...","Search resources, channels, books..."],["Sáb","Sat"],["Tempo restante","Time remaining"],
 ["Questão 2 de 5 · 1 registradas","Question 2 of 5 · 1 saved"],["✓ 3 concluídas","✓ 3 completed"],["0 de 12 acertos","0 of 12 correct"],["Gabarito comentado (12 questões)","Explained answer key (12 questions)"],["Nível 2","Level 2"],
 ["Separe o segundo número: 17 = 2 + 15","Split the second number: 17 = 2 + 15"],["7 linhas e 7 colunas","7 rows and 7 columns"],["32 quadrados preenchidos entre 100","32 shaded squares out of 100"],["Retire 11 dos dois lados da igualdade.","Subtract 11 from both sides of the equation."],["Atividade concluída ·","Activity completed ·"],
 ["Pergunta por voz","Voice question"],["Gravar pergunta","Record question"],["Enviar pergunta","Send question"],["O ditado não pôde começar.","Dictation could not start."],["O acesso em nuvem ainda não está configurado.","Cloud sign-in is not configured yet."],
 ["Entregar o simulado e revelar o gabarito?","Submit the mock exam and reveal the answer key?"],["Khan Academy — material complementar; exercício autoral Clever Dolphin","Khan Academy — supplementary resource; original Clever Dolphin exercise"]
];
for(const [source,target] of pairs){assert.equal(tr(source),target,source);assert.equal(pt.tr(source),source)}
// All lesson and answer content uses local translations. Numbered answer-key
// headings must translate the question itself, without altering its stable ID.
const curriculum=JSON.parse(run('JSON.stringify(lessons.map(l=>({id:l.id,t:l.t,body:l.body,ex:l.ex,qs:l.qs})))'));
assert.equal(curriculum.length,92);assert.equal(curriculum.flatMap(l=>l.qs).length,256);
for(const l of curriculum){
 assert.notEqual(tr(l.t),l.t,l.id+" title");assert.notEqual(tr(l.body),l.body,l.id+" theory");
 for(const [i,q] of l.qs.entries()){
  assert.equal(tr((i+1)+". "+q.q),(i+1)+". "+tr(q.q),l.id+" answer key");
  if(/[ãõçáéíóúâêôà]/i.test(q.q))assert.notEqual(tr(q.q),q.q,l.id+" question");
  assert.equal(new Set(q.a.map(tr)).size,q.a.length,l.id+" distinct translated choices");
  assert(q.c>=0&&q.c<q.a.length,l.id+" correct index");
 }
}
const data=JSON.parse(fs.readFileSync(path.join(root,"feed.json"),"utf8"));en.ctx.testFeed=data;run("window.CDLanguage.registerFeed(testFeed)");
for(const item of [...data.items,...data.resources])if(item.title_en&&item.desc_en){assert.equal(tr(item.title),item.title_en);assert.equal(tr(item.desc),item.desc_en)}
assert.equal(tr("Fazem três meses."),"Fazem três meses.");assert.match(run('grammarLanguageNote("por-6")'),/kept in Portuguese/);assert.equal(pt.run('grammarLanguageNote("por-6")'),"");
const answers=JSON.parse(run('JSON.stringify(["38 + 17","30 + 15","7 × 6","14 - 3","20 / 3","2/3 + 1/6","37% of 250","1,4,9,16,25"].map(q=>marinaAnswer(q)))'));
for(const a of answers){assert.notEqual(tr(a.title),a.title);assert.notEqual(tr(a.body),a.body);assert.doesNotMatch(tr(a.body),/\b(?:quanto|denominador comum|agora|valor|resultado é|some os|dividir pergunta|número|multiplique pelo|primeiro número)\b/i)}
assert.match(fs.readFileSync(path.join(root,"studio/src/Recorder.tsx"),"utf8"),/recog.lang=.*en-US.*pt-BR/);
assert.match(fs.readFileSync(path.join(root,"index.html"),"utf8"),/english-data\.js[^>]+><\/script><script src="\.\/profile\.js[^>]+><\/script><script src="\.\/english-ui\.js/);
assert.equal(JSON.parse(fs.readFileSync(path.join(root,"assets/manifest.en.webmanifest"),"utf8")).lang,"en");
console.log("PASS: English UI, native Portuguese mode, 92 bilingual lessons, 256 question headings, dynamic lab/progress/quiz strings, Marina math and dictation, bilingual feed, grammar fidelity, and PWA metadata.");
