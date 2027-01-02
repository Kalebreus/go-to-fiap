/* Shared by the page and service worker so a malformed update cannot overwrite
   the last valid offline curatorial snapshot. This file must remain dependency-free. */
const CleverFeedValidation=(()=>{
 const itemTypes=new Set(["Oficial","Material"]), resourceTypes=new Set(["Livro","Apostila","Vídeo","Site","Oficial"]);
 const subjects=new Set(["mat","log","por","des","tec","nat","hum","todos"]);
 const text=v=>typeof v==="string"&&v.trim().length>0;
 const date=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 function httpURL(value){
  if(!text(value)||value!==value.trim()||/[\u0000-\u001f\u007f]/.test(value)||!/^https?:\/\//i.test(value))return null;
  try{const url=new URL(value);return ["http:","https:"].includes(url.protocol)&&url.hostname&&!url.username&&!url.password?url:null}catch{return null}
 }
 function collection(entries,max,resource){
  if(!Array.isArray(entries)||entries.length>max)return false;
  const ids=new Set(),titles=new Set(),urls=new Set();
  for(const r of entries){
   if(!r||typeof r!=="object"||Array.isArray(r)||!["title","desc","source"].every(k=>text(r[k]))||!date(r.date)||!(resource?resourceTypes:itemTypes).has(r.type))return false;
   if(!["title_en","desc_en"].every(k=>r[k]===undefined||typeof r[k]==="string"))return false;
   const url=httpURL(r.url);if(!url)return false;
   const key=r.title.normalize("NFKC").trim().toLowerCase(),link=url.href;
   if(titles.has(key)||urls.has(link))return false;
   titles.add(key);urls.add(link);
   if(resource){if(!text(r.id)||!/^[a-zA-Z0-9_.-]+$/.test(r.id)||ids.has(r.id)||!subjects.has(r.s))return false;ids.add(r.id)}
  }
  return true;
 }
 function valid(data){return !!data&&typeof data==="object"&&!Array.isArray(data)&&date(data.updated)&&collection(data.items,75,false)&&collection(data.resources,100,true)}
 function assertValid(data){if(!valid(data))throw Error("Curadoria inválida");return data}
 return Object.freeze({valid,assertValid,httpURL});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CleverFeedValidation;
