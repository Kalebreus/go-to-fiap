(()=>{
 const btn=document.getElementById("offlineBtn"),dialog=document.getElementById("offlineDialog");
 const status=document.getElementById("offlineStatus"),detail=document.getElementById("offlineDetail"),install=document.getElementById("offlineInstall"),retry=document.getElementById("offlineRetry"),update=document.getElementById("offlineUpdate");
 let registration=null,prompt=null,ready=false,reloadOnChange=false,downloading=false,installed=false,setupTask=null,lastUpdateCheck=0,repairing=false,lastRepair=0;
 const observed=new WeakSet();
 const note=document.getElementById("offlineInstallNote"),guide=document.getElementById("offlineInstructions");
 const ua=navigator.userAgent||"",apple=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),android=/Android/i.test(ua);
 if(apple)document.getElementById("offlineAndroid").hidden=true;else if(android)document.getElementById("offlineApple").hidden=true;
 const standalone=()=>installed||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 function refreshButton(){btn.dataset.ready=String(ready);btn.dataset.installed=String(standalone());btn.dataset.update=String(!!registration?.waiting);btn.textContent=registration?.waiting?"Atualizar app":!standalone()?"Instalar app":!navigator.onLine?"Offline":ready?"Offline ✓":"Offline";}
 function label(message,description){
   status.textContent=message;detail.textContent=description;
   refreshButton();
 }
 function instructions(){
   install.hidden=standalone();
   guide.hidden=standalone();
   install.textContent=prompt?"Instalar aplicativo":"Ver como instalar";
   note.textContent=standalone()?"Aplicativo instalado.":prompt?"Toque para abrir a confirmação de instalação do navegador.":apple?"No iPhone, a instalação é feita pelo menu Compartilhar do Safari.":"Se o navegador não oferecer instalação automática, utilize o menu indicado abaixo.";
   refreshButton();
 }
 function connection(){
   if(ready)label(navigator.onLine?"Pronto para estudar offline":"Sem internet • pronto para estudar","Aulas, exercícios, explicações, Biblioteca Viva, Radar, progresso e gravações da Marina estão neste dispositivo. Links externos, futuras curadorias e serviços em nuvem precisam de conexão.");
   else if(!navigator.onLine)label("Sem internet","O pacote completo ainda não foi confirmado. Conecte-se uma vez para concluir o download.");
   else if(!downloading)label("Preparando modo offline…","Aguarde enquanto o conteúdo é salvo no aparelho.");
 }
 function check(){
   const worker=navigator.serviceWorker?.controller;
   if(!worker){connection();return;}
   const channel=new MessageChannel();
   const timer=setTimeout(()=>{channel.port1.close();if(!ready){label("Não foi possível verificar o offline","Tente novamente quando houver conexão.");retry.hidden=false;}},5000);
   channel.port1.onmessage=e=>{
     clearTimeout(timer);channel.port1.close();
     ready=!!e.data.ready;downloading=false;
     if(ready){connection();retry.hidden=true;}
     else {label("Download incompleto",e.data.done+" de "+e.data.total+" arquivos disponíveis. A preparação será retomada quando houver conexão.");retry.hidden=false;if(navigator.onLine&&!repairing&&Date.now()-lastRepair>30000)repairCache();}
     update.hidden=!registration?.waiting;refreshButton();
   };
   worker.postMessage({type:"CD_STATUS"},[channel.port2]);
 }
 function setup(){if(setupTask)return setupTask;setupTask=registerOffline().finally(()=>{setupTask=null});return setupTask}
 async function registerOffline(){
   if(!("serviceWorker" in navigator)){
     label("Offline não suportado","Abra o Clever Dolphin pelo Chrome no Android ou Safari no iPhone, fora de uma janela privada.");return;
   }
   try{
     registration=await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
     function observe(worker){
       if(!worker)return;
       worker.addEventListener("statechange",()=>{
         if(worker.state==="installed"){update.hidden=!registration.waiting;refreshButton();check();}
         if(worker.state==="redundant"&&!ready){downloading=false;label("Não foi possível concluir o download","Verifique sua conexão e o espaço de armazenamento. Abra novamente para tentar.");retry.hidden=false;}
       });
     }
     observe(registration.installing);
     if(!observed.has(registration)){observed.add(registration);registration.addEventListener("updatefound",()=>observe(registration.installing));}
     update.hidden=!registration.waiting;refreshButton();
     check();
     if(navigator.onLine&&Date.now()-lastUpdateCheck>15000){lastUpdateCheck=Date.now();registration.update().catch(()=>{});}
   }catch{
     if(!ready){downloading=false;label("Não foi possível preparar o offline","Conecte-se, verifique o espaço livre e tente novamente.");retry.hidden=false;}
   }
 }
 btn.addEventListener("click",()=>{dialog.showModal();check();instructions();});
 document.getElementById("offlineClose").onclick=()=>dialog.close();
 function repairCache(){
   if(repairing)return;
   const worker=navigator.serviceWorker?.controller;
   if(!worker){void setup();return;}
   repairing=true;lastRepair=Date.now();const channel=new MessageChannel();const finish=()=>{repairing=false;channel.port1.close();check()};const timer=setTimeout(finish,60000);channel.port1.onmessage=()=>{clearTimeout(timer);finish()};worker.postMessage({type:"CD_REPAIR"},[channel.port2]);label("Verificando arquivos…","Mantenha a conexão até concluir.");
 }
 retry.onclick=repairCache;
 update.onclick=()=>{reloadOnChange=true;registration?.waiting?.postMessage({type:"CD_ACTIVATE"});};
 install.onclick=async()=>{
   if(prompt){
     const p=prompt;prompt=null;try{await p.prompt();const choice=await p.userChoice;if(choice.outcome==="accepted")installed=true;}catch{}instructions();
   }else {guide.hidden=false;guide.scrollIntoView({block:"nearest",behavior:"smooth"});}
   if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
 };
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;instructions();});
 window.addEventListener("appinstalled",()=>{prompt=null;installed=true;instructions();});
 document.getElementById("offlineCopy").onclick=async()=>{const input=document.getElementById("offlineAddress");try{await navigator.clipboard.writeText(input.value);note.textContent="Link copiado. Abra-o no Chrome ou Safari.";}catch{input.focus();input.select();note.textContent="Copie o endereço selecionado e abra no navegador.";}};
 window.addEventListener("online",()=>{connection();lastUpdateCheck=0;setup();});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&navigator.onLine)setup();});
 window.addEventListener("offline",()=>{connection();check();});
 navigator.serviceWorker?.addEventListener("controllerchange",()=>{if(reloadOnChange)location.reload();else check();});
 navigator.serviceWorker?.addEventListener("message",e=>{
   if(e.data?.type==="CD_DOWNLOAD"&&!ready){downloading=true;label("Baixando conteúdo…",e.data.done+" de "+e.data.total+" arquivos. Mantenha o aplicativo aberto.");}
   if(e.data?.type==="CD_DOWNLOAD_DONE"){check();setTimeout(check,700);}
 });
 instructions();connection();setup();
 if(new URLSearchParams(location.search).get("instalar")==="1"&&!standalone())dialog.showModal();
})();



