/* Bilingual display layer. Route keys, answer indexes and storage keys are untouched.
   Both language packs are cached as normal app assets. No translation service used. */
(()=>{
const dict=Object.assign(window.CD_EN||{},examTranslations), key="clever-dolphin-display-language";
let saved;try{saved=localStorage.getItem(key)}catch{}
const requested=new URL(location.href).searchParams.get("lang");
const lang=requested==="en"?"en":requested==="pt-BR"||requested==="pt"?"pt-BR":saved==="en"?"en":"pt-BR";
try{localStorage.setItem(key,lang)}catch{}
document.documentElement.lang=lang;
const en=lang==="en";
const exact=s=>Object.prototype.hasOwnProperty.call(dict,s)?dict[s]:undefined;
const patterns=[
[/^(\d+) tópicos para revisar hoje$/,"$1 topics to review today"],
[/^(\d+) questões · (\d+) min$/,"$1 questions · $2 min"],
[/^(\d+)\/(\d+) critérios$/,"$1/$2 criteria"],
[/^Última curadoria: (.+)$/,"Last curated: $1"],
[/^Sua jornada de (.+)$/,(m,s)=>"Your "+tr(s)+" journey"],
[/^Seu desempenho em (.+)$/,(m,s)=>"Your performance in "+tr(s)],
[/^(\d+)\/(\d+) missões escolares concluídas$/,"$1/$2 school-level missions completed"],
[/^(\d+) aulas para a próxima etapa\.$/,"$1 lessons until the next stage."],
[/^(\d+) aulas$/,"$1 lessons"],
[/^(\d+)\/(\d+) concluídas$/,"$1/$2 completed"],
[/^← (.+)$/,(m,s)=>"← "+tr(s)],
[/^(\d+) min$/,"$1 min"],

[/^(\d+) de (\d+) aulas concluídas(.*)$/,"$1 of $2 lessons completed$3"],
[/^(\d+) aulas concluídas$/,"$1 lessons completed"],
[/^(\d+) de (\d+) missões de base e aprofundamento escolar concluídas\. A matemática universitária é opcional para o vestibular\.$/,"$1 of $2 school-level missions completed. University mathematics is optional for the entrance exam."],
[/^(\d+)% concluíd[oa]$/,"$1% complete"],
[/^(\d+) (?:dia|dias)$/,(m,n)=>n+" "+(n==="1"?"day":"days")],
[/^Questão (\d+) de (\d+) · (\d+) registradas$/,"Question $1 of $2 · $3 saved"],
[/^Questão (\d+) de (\d+)(.*)$/,"Question $1 of $2$3"],
[/^(\d+) de (\d+) respondidas$/,"$1 of $2 answered"],
[/^(\d+) materiais encontrados$/,"$1 resources found"],
[/^(\d+) palavras$/,"$1 words"],
[/^Missão (\d+) de (\d+) · Aprofundamento opcional$/,"Mission $1 of $2 · Optional enrichment"],
[/^Missão (\d+) de (\d+)(.*)$/,"Mission $1 of $2$3"],
[/^Etapa (\d+)(?: · (.+))?$/,(m,n,s)=>"Stage "+n+(s?" · "+tr(s):"")],
[/^✓ (\d+) concluídas$/,"✓ $1 completed"],
[/^Você acertou todas as questões de (.+)\.$/,(m,s)=>"You answered all the questions about "+tr(s)+" correctly."],
[/^([\d]+) tópicos para revisar$/,"$1 topics to review"],
[/^(\d+) revisões previstas$/,"$1 scheduled reviews"],
[/^(\d+) questões$/,"$1 questions"],
[/^(\d+) respostas registradas$/,"$1 answers saved"],
[/^(\d+) registradas$/,"$1 saved"],
[/^(\d+) (?:entrada|entradas)$/,"$1 entries"],
[/^Última curadoria: (.+)$/,"Latest curation: $1"],
[/^([\d]+) arquivo[s]? disponíveis\. A preparação será retomada quando houver conexão\.$/,"$1 files available. Preparation will resume when connected."],
[/^([\d]+) itens custam R\$ ([\d]+)\. Quanto custam ([\d]+) itens, em reais\?$/,"$1 items cost R$$$2. What do $3 items cost in reais?"],
[/^Um produto de R\$ (\d+) recebe desconto de (\d+)%\. Qual é o preço em reais\?$/,"An item costing R$$$1 gets a $2% discount. What is the price in reais?"],
[/^Qual é a área de um retângulo de lados (\d+) e (\d+)\?$/,"What is the area of a rectangle with sides $1 and $2?"],
[/^Qual é a média dos valores (.+)\?$/,"What is the mean of $1?"],
[/^(.+)\. Qual é x\?$/,"$1. What is x?"],
[/^(.+), \.\.\. Qual o próximo termo\?$/,"$1, ... What is the next term?"],
[/^PG: (.+)$/,"Geometric sequence: $1"],
[/^(\d+) pessoas gostam de A, (\d+) de B, (\d+) de ambos\. Quantas gostam de pelo menos um\?$/,"$1 people like A, $2 like B, $3 like both. How many like at least one?"],
[/^A multiplicação tem prioridade sobre a adição\. Calcule (.+)\. Depois faça (.+)\. Confira que não há parênteses mudando a ordem\.$/,"Multiplication takes priority over addition. Calculate $1. Then calculate $2. Check for parentheses that could change the order."],
[/^Calcule o desconto: (.+) reais\. Subtraia do valor original: (.+) reais\. Outra forma: multiplique por (.+)\.$/,"Calculate the discount: $1 reais. Subtract from the original price: $2 reais. Alternatively, multiply by $3."],
[/^Subtraia (.+) dos dois lados para obter (.+)\. Divida os dois lados por (.+)\. Confira: (.+)\.$/,"Subtract $1 from both sides to obtain $2. Divide both sides by $3. Check: $4."],
[/^Como o preço unitário é constante, divida (.+) por (.+) reais por item\. Multiplique (.+) reais\. A relação é diretamente proporcional\.$/,"The unit price is constant. Divide $1 by $2 reais per item. Multiply $3 reais. The relationship is directly proportional."],
[/^Compare os termos: (.+); a diferença seguinte também é (.+)\. Some essa mesma diferença ao último termo: (.+)\.$/,"Compare terms: $1; the next difference is also $2. Add that difference to the last term: $3."],
[/^A área mede a superfície\. Multiplique os lados adjacentes: (.+) unidades quadradas\. O perímetro seria (.+), uma medida diferente\.$/,"Area measures surface. Multiply adjacent sides: $1 square units. Perimeter is $2, a different measure."],
[/^Some os quatro valores: (.+)\. Divida pela quantidade de observações, 4: média = (.+)\.$/,"Add the four values: $1. Divide by the number of observations, 4: mean = $2."],
[/^Compare a razão entre termos: (.+) e (.+)\. Multiplique o último por essa razão: (.+)\.$/,"Compare ratios between terms: $1 and $2. Multiply the last term by the ratio: $3."],
[/^Some (.+)\. As (\d+) pessoas de ambos os grupos foram contadas duas vezes\. Subtraia uma vez: (.+)\.$/,"Add $1. The $2 people in both groups were counted twice. Subtract once: $3."],
[/^Faltam (\d+) para chegar a (\d+)\. Separe (\d+) em (.+)\. Primeiro: (.+)\. Depois: (.+)\. Você usou todas as partes do segundo número\.$/,"You need $1 to reach $2. Split $3 into $4. First: $5. Then: $6. You used every part of the second number."],
[/^Para chegar a (.+), use (.+) do segundo número\.$/,"To reach $1, use $2 from the second number."],
[/^Decomponha (.+) em (.+)\.$/,"Split $1 into $2."],
[/^Some o restante: (.+)\.$/,"Add the remainder: $1."],
[/^Transforme (.+)% em (.+)\.$/,"Convert $1% to $2."],
[/^Multiplique (.+) × (.+) = (.+)\.$/,"Multiply $1 × $2 = $3."],
[/^Sua resposta: (.+)$/,(m,s)=>"Your answer: "+tr(s)],
[/^Veja este erro comum: (.+)$/,(m,s)=>"Watch for this common mistake: "+tr(s)],
[/^Você marcou: (.+)$/,(m,s)=>"You chose: "+tr(s)],
[/^Resposta correta: (.+)$/,(m,s)=>"Correct answer: "+tr(s)],
[/^Conceito: (.+)$/,(m,s)=>"Concept: "+tr(s)],
[/^Vamos tentar de outra forma: (.+)$/,(m,s)=>"Let's try another way: "+tr(s)],
[/^Tente refazer o exemplo de cabeça: (.+)$/,(m,s)=>"Try repeating the example mentally: "+tr(s)],
[/^([\d]+) de ([\d]+)$/,"$1 of $2"],
[/^(\d+)% de (.+)$/,"$1% of $2"],
[/^([−-]?\d+),(\d+)$/,"$1.$2"],
[/^R\$\s?([−-]?\d+),(\d+)$/,"R$$$1.$2"],
[/^(.+) \| Clever Dolphin$/,(m,s)=>tr(s)+" | Clever Dolphin"]
];
function tr(v){
 if(v==null)return v;const input=String(v);if(!en)return input;
 const s=input.trim();if(!s)return input;
 let result=exact(s);
 if(result===undefined){
  for(const [r,repl] of patterns){if(r.test(s)){result=s.replace(r,repl);break}}
 }
 if(result===undefined&&s.includes("\n"))result=s.split("\n").map(x=>tr(x)).join("\n");
 if(result===undefined){
  for(const delim of [" · "," — "," • "," → "])if(s.includes(delim)){
   const parts=s.split(delim);const translated=parts.map(tr);if(translated.some((x,i)=>x!==parts[i])){result=translated.join(delim);break}
  }
 }
 if(result===undefined)return input;
 return input.replace(s,()=>result);
}
function original(v){if(!en)return v;const s=String(v||"").trim();return Object.keys(dict).find(k=>dict[k]===s)||v}
const selector=document.getElementById("languageSelect");
if(selector){
 selector.value=lang;
 selector.addEventListener("change",()=>{const next=selector.value;try{localStorage.setItem(key,next)}catch{};const u=new URL(location.href);u.searchParams.set("lang",next);location.assign(u.href)});
}
function matchText(s){return String(s||"")+" "+tr(s)}
function registerFeed(feed){if(!en)return;for(const r of [...(feed?.items||[]),...(feed?.resources||[])])for(const k of ["title","desc"]){if(typeof r[k]==="string"&&typeof r[k+"_en"]==="string"&&r[k+"_en"].trim())dict[r[k].trim()]=r[k+"_en"].trim()}}
window.CDLanguage={lang,en,tr,original,matchText,registerFeed};
if(!en)return;
const attrs=["placeholder","title","aria-label","alt"];
const skip="script,style,noscript,textarea,input,[contenteditable],.tutor-user,.marina-user,.ms-chat-user,[data-no-translate]";
function nodeText(n){if(n.nodeType!==3||!n.parentElement||n.parentElement.closest(skip))return;const val=tr(n.nodeValue);if(val!==n.nodeValue)n.nodeValue=val}
function nodeAttrs(el){if(el.nodeType!==1||el.closest("script,style,[data-no-translate]"))return;for(const a of attrs){if(!el.hasAttribute(a))continue;const prev=el.getAttribute(a),val=tr(prev);if(val!==prev)el.setAttribute(a,val)}}
function walk(node){if(node.nodeType===3){nodeText(node);return}if(node.nodeType!==1&&node.nodeType!==9&&node.nodeType!==11)return;if(node.nodeType===1&&node.matches("script,style,noscript,[data-no-translate]"))return;nodeAttrs(node);const w=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.nodeType===3)nodeText(n);else nodeAttrs(n)}}
const observer=new MutationObserver(records=>{observer.disconnect();for(const m of records){if(m.type==="characterData")nodeText(m.target);else if(m.type==="attributes")nodeAttrs(m.target);else for(const n of m.addedNodes)walk(n)};observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs})});
walk(document.documentElement);observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
})();
