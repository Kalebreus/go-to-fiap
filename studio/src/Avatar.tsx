import {useEffect,useRef,useState} from "react";
import {asset} from "./catalog";
type Props={level:()=>number;playing:boolean;reduced:boolean};
const VERT=`attribute vec2 a;varying vec2 uv;uniform vec2 offset;uniform float breath;
void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);vec2 p=a; p.y*=1.+breath*.004; p.x+=offset.x*(.4+.6*uv.y); p.y+=offset.y; gl_Position=vec4(p,0.,1.);}`;
const FRAG=`precision mediump float;varying vec2 uv;uniform sampler2D base;uniform sampler2D blink;uniform sampler2D mouth;uniform float shut;uniform float talk;uniform float time;uniform float motion;
void main(){vec2 q=uv;float head=1.-smoothstep(.26,.60,q.y);float edge=smoothstep(.10,.34,abs(q.x-.5));q.x+=motion*(sin(time*1.25)*.009*head+sin(time*2.1+q.y*8.)*.006*edge);q.y+=motion*sin(time*1.6)*.004*(1.-head);vec4 c=texture2D(base,q);
float eyes=smoothstep(.35,.40,uv.x)*(1.-smoothstep(.66,.72,uv.x))*smoothstep(.175,.205,uv.y)*(1.-smoothstep(.262,.287,uv.y));
float lips=smoothstep(.46,.48,uv.x)*(1.-smoothstep(.56,.58,uv.x))*smoothstep(.288,.301,uv.y)*(1.-smoothstep(.328,.35,uv.y));
c=mix(c,texture2D(blink,q),eyes*shut);c=mix(c,texture2D(mouth,q),lips*talk);gl_FragColor=c;}`;
function loadImg(src:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src;});}
export default function Avatar({level,playing,reduced}:Props){
 const ref=useRef<HTMLCanvasElement>(null), live=useRef({level,playing,reduced});live.current={level,playing,reduced};
 const [gpu,setGpu]=useState(false),[fallback,setFallback]=useState<"base"|"blink"|"talk">("base");
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  let destroyed=false,id=0,clean=()=>{},fallbackId=0;
  const startFallback=()=>{setGpu(false);let last="base";const draw=(time:number)=>{if(destroyed)return;const s=live.current;const k=!s.reduced&&time%4700<130?"blink":s.playing&&(s.level()>.025||Math.sin(time/105)>.3)?"talk":"base";if(k!==last){last=k;setFallback(k)}fallbackId=requestAnimationFrame(draw)};fallbackId=requestAnimationFrame(draw)};
  const run=async()=>{
   const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw Error("WebGL unavailable");
   function shader(kind:number,src:string){const sh=gl!.createShader(kind)!;gl!.shaderSource(sh,src);gl!.compileShader(sh);if(!gl!.getShaderParameter(sh,gl!.COMPILE_STATUS))throw Error(gl!.getShaderInfoLog(sh)||"shader");return sh;}
   const program=gl.createProgram()!,vs=shader(gl.VERTEX_SHADER,VERT),fs=shader(gl.FRAGMENT_SHADER,FRAG);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("program");gl.useProgram(program);
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
   const imgs=await Promise.all([loadImg(asset("marina.webp")),loadImg(asset("marina-blink.webp")),loadImg(asset("marina-talk.webp"))]);if(destroyed)return;
   const textures=imgs.map((im,i)=>{const t=gl.createTexture()!;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.uniform1i(gl.getUniformLocation(program,["base","blink","mouth"][i]),i);return t;});
   const off=gl.getUniformLocation(program,"offset"),breath=gl.getUniformLocation(program,"breath"),blink=gl.getUniformLocation(program,"shut"),mouth=gl.getUniformLocation(program,"talk");
   let next=performance.now()+2300,blinkAt=-1000,smoothed=0,previous=0;
   const draw=(t:number)=>{
    if(destroyed)return;id=requestAnimationFrame(draw);if(t-previous<15)return;previous=t;
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,1.7);if(!w||!h)return;
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);gl.viewport(0,0,canvas.width,canvas.height);}
    const s=live.current;if(t>next){blinkAt=t;next=t+3300+Math.random()*2700}
    const phase=(t-blinkAt)/170,closed=phase>=0&&phase<1?Math.sin(phase*Math.PI):0,b=s.reduced?0:Math.sin(t/1700),amp=s.playing?Math.min(1,Math.max(0,(s.level()-.009)*14)):0;
    smoothed=smoothed*.35+amp*.65;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(gl.getUniformLocation(program,"time"),t/1000);gl.uniform1f(gl.getUniformLocation(program,"motion"),s.reduced?0:1);gl.uniform2f(off,b*.009,b*.007);gl.uniform1f(breath,b);gl.uniform1f(blink,s.reduced?0:closed);gl.uniform1f(mouth,smoothed);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   };
   const lost=(e:Event)=>{e.preventDefault();cancelAnimationFrame(id);startFallback()};canvas.addEventListener("webglcontextlost",lost,true);
   clean=()=>{canvas.removeEventListener("webglcontextlost",lost,true);textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buf);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
   setGpu(true);id=requestAnimationFrame(draw);
  };
  run().catch(()=>{if(!destroyed)startFallback()});
  return()=>{destroyed=true;cancelAnimationFrame(id);cancelAnimationFrame(fallbackId);clean()};
 },[]);
 return <div className="ms-avatar" aria-label="Marina, professora virtual animada" role="img" data-renderer={gpu?"webgl":"image"}>
   <img className="ms-avatar-fallback" style={{opacity:gpu?0:1}} src={asset(fallback==="blink"?"marina-blink.webp":fallback==="talk"?"marina-talk.webp":"marina.webp")} alt="" draggable={false}/>
   <canvas ref={ref} style={{opacity:gpu?1:0}} aria-hidden="true"/>
 </div>;
}
