export const introText="Oi! Que bom que você chegou. Eu sou a Marina. Senta aqui comigo. Hoje, a gente vai estudar no seu ritmo. Se errar, tudo bem. Eu vou te mostrar o caminho, passo a passo. Por onde quer começar?";
export const topics=[
 {key:"soma",title:"Cálculo mental",icon:"calculator",query:"Como faço 49 + 13?",lid:"mat-18",desc:"Some por partes"},
 {key:"quadrados",title:"Raciocínio lógico",icon:"grid",query:"Por que 1, 4, 9, 16, 25 segue com 36?",lid:"log-1",desc:"Descubra padrões"},
 {key:"haver",title:"Português",icon:"book",query:"Por que haver existencial é impessoal?",lid:"por-6",desc:"Entenda a gramática"},
 {key:"fracoes",title:"Frações",icon:"percent",query:"Quanto é 2/3 + 1/6?",lid:"mat-2",desc:"Entenda as partes"},
 {key:"porcentagem",title:"Porcentagens",icon:"percent",query:"Quanto é 25% de 200?",lid:"mat-5",desc:"Calcule descontos"}
] as const;
export type Clip="intro"|"soma"|"quadrados"|"haver"|"fracoes"|"porcentagem"|"acerto"|"erro"|"foco";
export const asset=(name:string)=>new URL("./assets/studio/"+name,document.baseURI).href;
export const matchClip=(q:string):Clip|undefined=>{
 const t=q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
 const match=topics.find(x=>x.query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()===t);
 if(match)return match.key;
 if(/49\s*\+\s*13/.test(t)&&!/[+*/−-]\s*\d+\s*[+*/−-]/.test(t))return "soma";
 if(/1\s*,\s*4\s*,\s*9\s*,\s*16\s*,\s*25/.test(t))return "quadrados";
 if(/haver.*impessoal|impessoal.*haver/.test(t))return "haver";
 if(/2\s*\/\s*3\s*\+\s*1\s*\/\s*6/.test(t)&&!/[+−-]\s*1\s*\/\s*6\s*[+−-]/.test(t))return "fracoes";
 if(/25\s*%\s*de\s*200(?!\d)/.test(t)&&!/(desconto|aumento)/.test(t))return "porcentagem";
};
