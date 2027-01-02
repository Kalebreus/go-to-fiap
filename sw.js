/* The Vite build emits the exact release, bilingual packs and required studio dependencies. */
importScripts("./studio-dist/offline-version.js","./feed-validation.js");
const SCOPE = self.registration.scope;
const PREFIX = "clever-dolphin-offline-";
const CACHE = PREFIX + OFFLINE_RELEASE;
const DATA = "clever-dolphin-feed-v1";
const abs = path => new URL(path,SCOPE).href;
const URLS = [...new Set(OFFLINE_FILES.map(abs))];
const feedURL = abs("feed.json");
const pageURL = abs("index.html");
const total=URLS.length+1;
async function validateFeed(res){if(!res.ok)throw Error("Radar indisponível");const data=await res.clone().json();return CleverFeedValidation.assertValid(data);}
async function refreshFeedNetwork(){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),10000);
 try{const res=await fetch(feedURL,{cache:"no-store",signal:c.signal});await validateFeed(res);await (await caches.open(DATA)).put(feedURL,res);}
 finally{clearTimeout(timer)}
}
async function saveFeed(){
 const cache=await caches.open(DATA);
 try{await refreshFeedNetwork();}
 catch(e){const saved=await cache.match(feedURL);if(!saved)throw e;await validateFeed(saved);}
}

const notify = async message => {
  for (const c of await self.clients.matchAll({type:"window",includeUncontrolled:true})) c.postMessage(message);
};
async function download(url,cache) {
  const res = await fetch(url,{cache:"reload"});
  if (!res.ok || res.type === "opaque") throw Error("Falha ao baixar "+url);
  await cache.put(url,res);
}
self.addEventListener("install", event => event.waitUntil((async()=>{
  const cache = await caches.open(CACHE);
  let count=0;
  // Small batches avoid excessive simultaneous downloads on mobile.
  for(let i=0;i<URLS.length;i+=5){
    await Promise.all(URLS.slice(i,i+5).map(async url=>{
      await download(url,cache);
      count++;
    }));
    await notify({type:"CD_DOWNLOAD",done:count,total});
  }
  await saveFeed();
  await notify({type:"CD_DOWNLOAD",done:total,total});
  await notify({type:"CD_DOWNLOAD_DONE"});
})()));
// Android Chrome may run this once after network returns even if the page has been suspended.
self.addEventListener("sync",event=>{
  if(event.tag==="clever-feed-sync")event.waitUntil((async()=>{await refreshFeedNetwork();await notify({type:"CD_FEED_SYNCED"})})());
});
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("message",event=>{
  if(event.data?.type==="CD_ACTIVATE"){self.skipWaiting();return;}
  if(event.data?.type==="CD_REPAIR"){event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try{for(const url of URLS)if(!await cache.match(url))await download(url,cache);await saveFeed();}
    finally{event.ports[0]?.postMessage({done:true});}
  })());return;}
  if(event.data?.type==="CD_STATUS")event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    const matches=await Promise.all(URLS.map(url=>cache.match(url)));
    let feedReady=false;try{const res=await (await caches.open(DATA)).match(feedURL);if(res){await validateFeed(res);feedReady=true}}catch{}
    const count=matches.filter(Boolean).length+Number(feedReady);
    event.ports[0]?.postMessage({ready:count===total,done:count,total,feedReady,release:OFFLINE_RELEASE});
  })());
});
async function getFeed(req){
  const cache=await caches.open(DATA);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),5000);
  try{
    const response=await fetch(req,{signal:controller.signal});
    if(response.ok){await validateFeed(response);await cache.put(feedURL,response.clone());return response;}
    throw Error("Feed indisponível");
  }catch{
    const response=await cache.match(feedURL);
    if(!response||!await validateFeed(response).then(()=>true,()=>false))return new Response("{}",{status:503,headers:{"Content-Type":"application/json"}});
    const headers=new Headers(response.headers);headers.set("X-Clever-Offline","1");
    return new Response(response.body,{status:200,headers});
  }finally{clearTimeout(timeout)}
}
async function rangeResponse(req,res){
  const range=req.headers.get("range");
  if(!range)return res;
  const bytes=await res.arrayBuffer(),size=bytes.byteLength;
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  let start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  let end=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
  if(start>=size||end<start)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  const headers=new Headers(res.headers);
  headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
  headers.set("Content-Length",String(end-start+1));headers.set("Accept-Ranges","bytes");headers.delete("Content-Encoding");
  return new Response(bytes.slice(start,end+1),{status:206,headers});
}
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=="GET"||!req.url.startsWith(SCOPE))return;
  if(url.href===feedURL){event.respondWith(getFeed(req));return;}
  if(req.mode==="navigate"){
    event.respondWith((async()=>{
      const hit=await (await caches.open(CACHE)).match(pageURL);
      return hit||fetch(req);
    })());return;
  }
  // Only the immutable, same-origin predownloaded assets; never store external websites or personal data.
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(req.url);
    if(hit)return rangeResponse(req,hit);
    return fetch(req);
  })());
});



/* Guided activity flow release: 2026-12-29. */

/* Expanded guided mathematics curriculum release: 2026-12-29. */
