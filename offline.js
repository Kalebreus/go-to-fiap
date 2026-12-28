(()=>{
 const btn=document.getElementById("offlineBtn"),dialog=document.getElementById("offlineDialog");
 const status=document.getElementById("offlineStatus"),detail=document.getElementById("offlineDetail"),install=document.getElementById("offlineInstall"),retry=document.getElementById("offlineRetry"),update=document.getElementById("offlineUpdate");
 let registration=null,prompt=null,ready=false,reloadOnChange=false,downloading=false;
 const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 function label(message,description){
   status.textContent=message;detail.textContent=description;
   btn.dataset.ready=String(ready);btn.textContent=!navigator.onLine?"Offline":ready?"Offline ✓":"Offline";
 }
 function instructions(){
   install.hidden=standalone();
   install.textContent=prompt?"Instalar aplicativo":"Como instalar";
 }
 function connection(){
   if(ready)label(navigator.onLine?"Pronto para estudar offline":"Sem internet • pronto para estudar","Aulas, exercícios, explicações, progresso e gravações da Marina estão neste dispositivo. Links externos, novas curadorias e serviços em nuvem precisam de conexão.");
   else if(!navigator.onLine)label("Sem internet","O pacote completo ainda não foi confirmado. Conecte-se uma vez para concluir o download.");
   else if(!downloading)label("Preparando modo offline…","Aguarde enquanto o conteúdo é salvo no aparelho.");
 }
 function check(){
   const worker=navigator.serviceWorker?.controller;
   if(!worker){connection();return;}
   const channel=new MessageChannel();
   const timer=setTimeout(()=>channel.port1.close(),5000);
   channel.port1.onmessage=e=>{
     clearTimeout(timer);channel.port1.close();
     ready=!!e.data.ready;downloading=false;
     if(ready){connection();retry.hidden=true;}
     else {label("Download incompleto",e.data.done+" de "+e.data.total+" arquivos disponíveis. Conecte-se e tente novamente.");retry.hidden=false;}
     update.hidden=!registration?.waiting;
   };
   worker.postMessage({type:"CD_STATUS"},[channel.port2]);
 }
 async function setup(){
   if(!("serviceWorker" in navigator)){
     label("Offline não suportado","Abra o Clever Dolphin pelo Chrome no Android ou Safari no iPhone, fora de uma janela privada.");return;
   }
   try{
     registration=await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
     function observe(worker){
       if(!worker)return;
       worker.addEventListener("statechange",()=>{
         if(worker.state==="installed"){update.hidden=!registration.waiting;check();}
         if(worker.state==="redundant"&&!ready){downloading=false;label("Não foi possível concluir o download","Verifique sua conexão e o espaço de armazenamento. Abra novamente para tentar.");retry.hidden=false;}
       });
     }
     observe(registration.installing);
     registration.addEventListener("updatefound",()=>observe(registration.installing));
     update.hidden=!registration.waiting;
     check();
     if(navigator.onLine)registration.update().catch(()=>{});
   }catch{
     if(!ready){downloading=false;label("Não foi possível preparar o offline","Conecte-se, verifique o espaço livre e tente novamente.");retry.hidden=false;}
   }
 }
 btn.addEventListener("click",()=>{dialog.showModal();check();instructions();});
 document.getElementById("offlineClose").onclick=()=>dialog.close();
 retry.onclick=()=>{
   const worker=navigator.serviceWorker?.controller;
   if(!worker){location.reload();return;}
   const channel=new MessageChannel();channel.port1.onmessage=()=>{channel.port1.close();check();};worker.postMessage({type:"CD_REPAIR"},[channel.port2]);label("Verificando arquivos…","Mantenha a conexão até concluir.");
 };
 update.onclick=()=>{reloadOnChange=true;registration?.waiting?.postMessage({type:"CD_ACTIVATE"});};
 install.onclick=async()=>{
   if(prompt){
     const p=prompt;prompt=null;await p.prompt();await p.userChoice;instructions();
   }else document.getElementById("offlineInstructions").hidden=false;
   if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
 };
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;instructions();});
 window.addEventListener("appinstalled",()=>{prompt=null;instructions();});
 window.addEventListener("online",()=>{connection();setup();});
 window.addEventListener("offline",()=>{connection();check();});
 navigator.serviceWorker?.addEventListener("controllerchange",()=>{if(reloadOnChange)location.reload();else check();});
 navigator.serviceWorker?.addEventListener("message",e=>{
   if(e.data?.type==="CD_DOWNLOAD"&&!ready){downloading=true;label("Baixando conteúdo…",e.data.done+" de "+e.data.total+" arquivos. Mantenha o aplicativo aberto.");}
   if(e.data?.type==="CD_DOWNLOAD_DONE"){check();setTimeout(check,700);}
 });
 instructions();connection();setup();
})();
