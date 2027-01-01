const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const elements=new Map(),storage={};
const el=()=>({textContent:"",innerHTML:"",classList:{toggle(){},remove(){},add(){}},style:{},dataset:{},setAttribute(){},focus(){},scrollIntoView(){}});
const doc={querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll(){return []},getElementById(id){return this.querySelector("#"+id)},addEventListener(){},body:el()};
const ctx=vm.createContext({console,navigator:{onLine:false},document:doc,window:{addEventListener(){},isSecureContext:true},crypto:require("node:crypto").webcrypto,TextEncoder,TextDecoder,atob,btoa,location:{hash:"#inicio"},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v,removeItem:k=>delete storage[k]},setTimeout(){},clearTimeout(){},setInterval(){},Date,Intl,URL,Blob,fetch:()=>Promise.reject(Error("local test")),confirm:()=>true});
for(const file of ["content.js","math-journey.js","exam-content.js","progress-content.js","study-goals.js","mentor.js","extras.js","learn.js","marina.js","profile.js","security.js","funnel.js","app.js"]){
 let code=fs.readFileSync(path.join(root,file),"utf8");
 if(file==="app.js")code=code.replace(/\nstartApp\(\);\s*$/,"");
 vm.runInContext(code,ctx,{filename:file});
}
const run=s=>vm.runInContext(s,ctx);
const js=s=>JSON.parse(run("JSON.stringify("+s+")"));
(async()=>{
const reset=()=>run('state=emptyState();quiz=null;mission=null;marinaExercise=null;marinaUsed=new Set();tutorLast="";location.hash="#pratica";appStarted=false');
const ids=source=>js(source+'.map(q=>q.id)');
const same=source=>assert.equal(run(source),true);
reset();
assert.equal(run('staticBank().length'),256);
assert.equal(run('new Set(staticBank().map(questionStem)).size'),256);
// Old successful and failed attempts from earlier days must never appear in new study.
run('const past=staticBank().filter(q=>q.s==="por").slice(0,3);state.attempts=past.map((q,i)=>({id:q.id,s:q.s,lid:q.lid,ok:i===0,day:"2026-01-01"}))');
same('freshQuestions(staticBank()).every(q=>!past.some(p=>p.id===q.id))');
same('learnAdaptiveBank("por",10).every(q=>!past.some(p=>p.id===q.id))');
// Reject duplicate normalized stems even when IDs differ or answer order changes.
run('const sample=staticBank()[0];const dup={...sample,id:"test-other",q:"  "+sample.q.toUpperCase()+"  "};');
assert.equal(run('uniqueQuestions([sample,dup]).length'),1);
run('markQuestionShown(sample);');
assert.equal(run('freshQuestions([dup]).length'),0);
// The unanswered question already displayed is also excluded after an encrypted restart.
const previous=js('state');
run('state=JSON.parse('+JSON.stringify(JSON.stringify(previous))+');');
assert.equal(run('freshQuestions([sample]).length'),0);
// Clear the rolling attempts window; the old ledger is still authoritative.
run('state.attempts=[]');
same('freshQuestions(staticBank()).every(q=>!past.some(p=>p.id===q.id))');
// New practice sessions, across a day boundary, advance through the whole subject.
reset();
let seen=new Set(),sessions=0,priorLevel=0;
while(true){
 const before=run('learnAdaptiveBank("tec",4).length');if(!before)break;
 run('quiz=null;learnStart("tec");');
 const planned=js('quiz.questions');
 assert(planned.length>0);
 assert(planned.every(q=>!seen.has(q.id)));
 assert(planned.every(q=>q.n>=priorLevel));
 priorLevel=Math.min(...planned.map(q=>q.n));
 for(const q of planned)seen.add(q.id);
 // The actual register function updates both analytics and the durable ledger.
 run('quiz.questions.forEach((q,i)=>{quiz.answers[i]=q.c;record(q,q.c,"adaptive",false)});quiz.result=true;quiz.completedAt=Date.now();state.attempts.forEach(a=>a.day="2026-01-01")');
 assert(++sessions<20);
}
assert.equal(seen.size,run('staticBank().filter(q=>q.s==="tec"&&!q.enrichment).length'));
assert.equal(run('learnAdaptiveBank("tec",10).length'),0);
run('quiz=null;startPractice({s:"tec",size:10})');
assert.equal(run('quiz'),null);
assert.match(run('document.querySelector("#toast").textContent'),/Não há questões inéditas/);
// Adaptive substitution cannot reintroduce past questions or pending questions.
reset();
run('learnStart("mat");const seenBefore=quiz.questions[0];record(seenBefore,(seenBefore.c+1)%seenBefore.a.length,"adaptive",false);quiz.answers[0]=(seenBefore.c+1)%seenBefore.a.length;learnAdaptNext(seenBefore,false,0)');
same('new Set(quiz.questions.map(q=>q.id)).size===quiz.questions.length');
// A question exposed in practice cannot return in diagnostic, exam or Marina.
reset();
run('startPractice({s:"nat",size:5});const issued=quiz.questions[0];quiz=null;diagnosticStart();');
same('learnData().draft.qs.every(q=>q.id!==issued.id)');
const diag=ids('learnData().draft.qs');
assert.equal(diag.length,new Set(diag).size);
run('goalExamStart(20,40);');
const exam=ids('quiz.questions');
assert(exam.every(id=>!diag.includes(id)));
run('location.hash="#professor";window.CleverMarinaBridge.practice()');
let marinaId=run('marinaExercise.q.id');assert(!exam.includes(marinaId)&&!diag.includes(marinaId));
run('window.CleverMarinaBridge.choose(marinaExercise.q.c);window.CleverMarinaBridge.practice()');
assert.notEqual(run('marinaExercise.q.id'),marinaId);
// An explicit review can intentionally show an old wrong question.
reset();
run('const oldError=staticBank()[0];record(oldError,(oldError.c+1)%oldError.a.length,"practice",false);');
assert.equal(run('startQuiz([oldError],"practice","New")'),false);
assert.equal(run('startQuiz([oldError],"practice","Review","revisao",30,{review:true})'),true);
assert.equal(run('quiz.questions[0].id'),run('oldError.id'));
// Guided mission: a previously seen question is excluded. A wrong response advances.
reset();
run('const firstMission=staticBank().find(q=>q.lid==="nat-1");record(firstMission,firstMission.c,"practice",false);location.hash="#primeiros-passos/nat-1";render();journeyAction("journeyStart")');
same('mission.questions.every(q=>q.id!==firstMission.id)');
run('const firstGuided=mission.questions[0].id;journeyAction("journeyChoose",(mission.questions[0].c+1)%mission.questions[0].a.length);journeyAction("journeyCheck");journeyAction("journeyNext")');
assert.equal(run('mission.index'),1);
assert.notEqual(run('mission.questions[mission.index].id'),run('firstGuided'));
// Repair an old saved queue without deleting current/previous answers.
reset();
run('const legacy=staticBank().slice(0,4);rememberAttempt(legacy[2]);quiz={questions:[...legacy,legacy[0]],index:1,answers:{0:legacy[0].c},mode:"practice",title:"Old",returnTo:"pratica"};rememberQuestion(legacy[1]);migrateNovelSessions()');
assert.equal(run('quiz.index'),1);assert.equal(run('quiz.answers[0]'),run('legacy[0].c'));assert.deepEqual(ids('quiz.questions'),js('[legacy[0].id,legacy[1].id,legacy[3].id]'));
// Progress ledger is part of the same AES-GCM payload and survives decryption.
const capsule=await run('VaultCrypto.create("novelty test password 1234",vaultPayload())');
ctx.testEnvelope=capsule.envelope;ctx.testKey=capsule.key;
const decrypted=await run('VaultCrypto.decrypt(testKey,testEnvelope)');
assert.ok(decrypted.state.questionSeen['id:'+run('legacy[2].id')]);
assert.ok(decrypted.state.questionSeen['answered:'+run('legacy[2].id')]);
// All 21 new questions are bilingual, have five distinct alternatives and worked solutions.
same('staticBank().filter(q=>q.mentor?.solution).length>=21');
assert.equal(run('lessons.flatMap(l=>l.qs).filter(q=>q.mentor?.solution).every(q=>q.a.length===5&&new Set(q.a).size===5&&q.c===0&&[q.q,q.e,q.mentor.trap,...q.a].every(t=>!!examTranslations[t]))'),true);
console.log("PASS: unique questions across days, sessions, views, adaptive replacement, diagnostic, mock exam, Marina, guided mission, explicit review, exhaustion, legacy migration and encrypted reload.");
})().catch(e=>{console.error(e);process.exitCode=1});
