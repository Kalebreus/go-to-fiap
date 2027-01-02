const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),local=new Map(),database=new Map();
const store=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)});
function tab(session=new Map(),restricted=false){
 const elements=new Map(),handlers={};
 const el=()=>({textContent:"",innerHTML:"",open:false,classList:{toggle(){},add(){},remove(){}},style:{},dataset:{},setAttribute(){},focus(){}});
 const doc={querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll(){return []},getElementById(id){return this.querySelector("#"+id)},addEventListener(n,f){(handlers[n]??=[]).push(f)},body:el()};
 const ctx=vm.createContext({console,navigator:{onLine:false},document:doc,window:{addEventListener(){},isSecureContext:true},crypto:require("node:crypto").webcrypto,TextEncoder,TextDecoder,atob,btoa,location:{hash:"#inicio",reload(){}},localStorage:store(local),sessionStorage:restricted?{getItem(){throw Error("denied")},setItem(){throw Error("denied")},removeItem(){throw Error("denied")}}:store(session),setTimeout(){},clearTimeout(){},setInterval(){},Date,Intl,URL,Blob,fetch:()=>Promise.reject(Error("local test")),confirm:()=>true,
 testRead:async key=>({available:true,value:database.get(key)??null}),
 testCommit:async (record,expected,erase)=>{const id="clever-dolphin-vault-v1";if((database.get(id)?.revision||0)!==expected)throw Error("conflict");database.set(id,JSON.parse(JSON.stringify(record)));local.set(id,JSON.stringify(record));local.set("clever-dolphin-vault-enabled-v1","1");if(erase)database.delete("state")},
 testWrite:async wrap=>database.set("clever-dolphin-vault-session-wrap-v1",JSON.parse(JSON.stringify(wrap))),
 testDelete:async id=>{const key="clever-dolphin-vault-session-wrap-v1";if(id&&database.get(key)?.id===id)database.delete(key)}
 });
 for(const file of ["content.js","math-journey.js","exam-content.js","progress-content.js","study-goals.js","mentor.js","extras.js","learn.js","marina.js","profile.js","security.js","funnel.js","app.js"]){
  let code=fs.readFileSync(path.join(root,file),"utf8");if(file==="app.js")code=code.replace(/\nstartApp\(\);\s*$/,"");vm.runInContext(code,ctx,{filename:file});
 }
 const run=s=>vm.runInContext(s,ctx);run('vaultReadDB=(key=VAULT_ID)=>testRead(key);vaultCommit=testCommit;vaultSessionWrite=testWrite;vaultSessionDelete=testDelete;let gateShown="";vaultGate=(kind)=>{gateShown=kind};finishAppStart=()=>{appStarted=true;funnelOnBoot()};go=p=>{location.hash="#"+p};');
 return {run,session,handlers};
}
const password="test passphrase long 123",email="learner@example.test";
const AUTH="clever-dolphin-auth-session-v1",WRAP="clever-dolphin-vault-session-wrap-v1";
(async()=>{
 let a=tab();
 await a.run("vaultBoot()");assert.equal(a.run("vaultMode"),"guest");assert.match(a.run("renderHome()"),/Começar agora/);
 assert.match(a.run("funnelSignup()"),/Continuar sem cadastro/);assert.match(a.run("funnelSignup()"),/name="email".*name="password"/);assert.equal(a.run('funnelValidate("wrong","short").email'),"Informe um e-mail válido.");assert.equal(a.run('funnelValidate("","test passphrase long 123").email'),"");assert.doesNotMatch(a.run("funnelSignup()"),/name="email"[^>]*\brequired\b/);
 a.run('funnelChoose()');assert.match(a.run("renderHome()"),/Seu treino de hoje/);assert.equal(database.size,0);
 // Starting a local profile retains work performed as a guest.
 a.run('state.attempts.push({id:"mat-1-q0",s:"mat",lid:"mat-1",ok:true,day:"2027-01-01"})');
 await a.run('funnelRegister('+JSON.stringify(email)+','+JSON.stringify(password)+')');
 await a.run("vaultQueue");
 assert.equal(a.run("vaultMode"),"unlocked");assert.equal(a.run("privateProfile.email"),email);
 assert.equal(a.run("state.attempts.length"),1);
 assert.match(a.run("renderHome()"),/Seu perfil está pronto!/);
 assert.equal(a.run("vaultKey.extractable"),false);
 assert(a.session.has(AUTH));assert(database.has(WRAP));
 const raw=JSON.stringify([...local,...database]);assert(!raw.includes(email)&&!raw.includes(password)&&!raw.includes(JSON.parse(a.session.get(AUTH)).token));
 assert(!JSON.stringify([...a.session]).includes(email)&&!JSON.stringify([...a.session]).includes(password));
 assert(a.run('funnelEvents().some(e=>e.name==="funnel_signup_complete")'));
 // Refresh: independent JavaScript context, same tab session, latest encrypted data.
 a.run('state.signup.welcomePending=false;state.done["mat-1"]=Date.now();funnelCheckActivation()');
 await a.run("vaultSave()");
 let refreshed=tab(a.session);await refreshed.run("vaultBoot()");
 assert.equal(refreshed.run("gateShown"),"");assert.equal(refreshed.run("vaultMode"),"unlocked");assert.equal(refreshed.run("privateProfile.email"),email);assert.equal(refreshed.run('!!state.done["mat-1"]'),true);
 assert(refreshed.run('funnelEvents().some(e=>e.name==="funnel_first_lesson")'));
 for(const route of ["inicio","perfil","trilhas","pratica","biblioteca","progresso","agenda","cadastro"]){refreshed.run('location.hash="#'+route+'";render()');assert.equal(refreshed.run("vaultMode"),"unlocked")}
 assert.equal(refreshed.handlers.visibilitychange.length,2); // usage + progress, no automatic vault lock
 await refreshed.run("vaultQueue");
 // New tab without the temporary token cannot use stored encrypted wrapper.
 let closed=tab();await closed.run("vaultBoot()");assert.equal(closed.run("gateShown"),"unlock");assert.equal(closed.run("vaultMode"),"locked");
 // Corrupt token never authenticates; no plaintext is restored.
 let corrupt=new Map(a.session);const wrong=JSON.parse(corrupt.get(AUTH));wrong.token=a.run("VaultCrypto.newSession().token");corrupt.set(AUTH,JSON.stringify(wrong));
 let tampered=tab(corrupt);await tampered.run("vaultBoot()");assert.equal(tampered.run("gateShown"),"unlock");assert.equal(tampered.run("privateProfile.email"),"");assert(!corrupt.has(AUTH));
 // Open with real password; logout removes temporary key and its wrapped copy.
 await refreshed.run('(async()=>{const s=vaultNewSession(),o=await VaultCrypto.open('+JSON.stringify(password)+',vaultRecord,s);await vaultAcceptOpened(o);await vaultRememberSession(s,o.wrapped);vaultMode="unlocked"})()');
 await refreshed.run("vaultLock()");assert(!a.session.has(AUTH));assert(!database.has(WRAP));
 const afterward=tab(a.session);await afterward.run("vaultBoot()");assert.equal(afterward.run("gateShown"),"unlock");
 const denied=tab(new Map(),true);await denied.run("vaultBoot()");assert.equal(denied.run("gateShown"),"unlock");assert.equal(denied.run("vaultSessionLimited"),true);
 assert.equal(denied.run("vaultNewSession()"),null);
 console.log("PASS: session token + encrypted wrapper, real WebCrypto, refresh and latest progress, independent tab, tampering, logout, restricted storage, local signup, guest, validation and private events.");
})().catch(e=>{console.error(e);process.exitCode=1});
