// Oráculo 315: specops.html (UI) en vm con DOM simulado: al empezar cada misión, el rival IA (S.W[1]) usa los pesos aprendidos de ESA misión; cambiar de misión no deja pesos pegados.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%7===0)ok=!ok;if(!ok)V.push(m)}
const J=f=>JSON.parse(fs.readFileSync(R+f,'utf8'));
const html=fs.readFileSync(R+'specops.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const inline=scripts.find(s=>s.includes('function start('));
const SO=require(R+'js/specops.js');
const W0=SO.AI.W0;
const noop=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':noop,apply:()=>noop,set:()=>true});
const vals={ms:'shifting',s0:'0',s1:'1',l0:'A',l1:'A',l2:'A'};
const els={};const el=id=>els[id]||(els[id]=new Proxy({value:vals[id]!==undefined?vals[id]:'',style:{},classList:{add(){},remove(){}},innerHTML:'',textContent:'',disabled:false,getContext:()=>noop,width:720,height:720,addEventListener(){},insertAdjacentHTML(){},setAttribute(){},getBoundingClientRect:()=>({left:0,top:0,width:720,height:720})},{get:(t,k)=>k in t?t[k]:noop,set:(t,k,v)=>{t[k]=v;return true}}));
const fetchLocal=u=>Promise.resolve({json:()=>Promise.resolve(JSON.parse(fs.readFileSync(R+u,'utf8')))});
const ctx={console,Math,JSON,Object,Array,Promise,setTimeout:(f)=>0,clearTimeout(){},requestAnimationFrame:()=>0,SpecOps:SO,Dice:require(R+'js/dice.js'),
 document:{getElementById:el,createElement:()=>el('_tmp'),addEventListener(){},body:el('body')},window:{},localStorage:{getItem:()=>null,setItem(){}},fetch:fetchLocal,prompt:()=>'1',alert(){},confirm:()=>true,navigator:{},location:{href:'x'},performance:{now:()=>0},Image:function(){return noop}};
ctx.window=ctx;vm.createContext(ctx);
let err=null;try{vm.runInContext(inline+';globalThis.__api={get AIW(){return AIW},get AIG(){return AIG},get S(){return S},get MS(){return MS},start:typeof start==="function"?start:null,get D(){return D}};',ctx)}catch(e){err=e}
chk('I0 el script de specops.html se ejecuta en vm ('+(err?err.message:'ok')+')',!err);
const api=ctx.__api;
function run(mis){vals.ms=mis;els.ms&&(els.ms.value=mis);try{api.start()}catch(e){return e}return null}
if(api){
 // esperar a que las promesas de fetch terminen
 const wait=()=>new Promise(r=>setImmediate(r));
 (async()=>{
  for(let i=0;i<40;i++)await wait();
  chk('I1 la UI carga D (specops.json)',!!api.D);
  const gen=J('data/specops_ai.json').weights;
  const files={vehicle:J('data/specops_ai_vehicle.json'),codes:J('data/specops_ai_codes.json'),shields:J('data/specops_ai_shields.json')};
  const seq=['shifting','vehicle','codes','shields','shifting','codes','vehicle','shifting','shields'];
  for(const mis of seq){const e=run(mis);chk('M0 start('+mis+') sin error'+(e?': '+e.message:''),!e);if(e)continue;
   const S=api.S;chk('M1 '+mis+': hay partida con S.W[1]',!!(S&&S.W&&S.W[1]));if(!(S&&S.W&&S.W[1]))continue;
   const want=files[mis]?files[mis].ambusher:gen;
   const same=JSON.stringify(S.W[1])===JSON.stringify(want);
   chk('M2 '+mis+': el rival IA usa '+(files[mis]?'los pesos aprendidos de la misión (ambusher)':'los pesos genéricos de specops_ai.json'),same);
   chk('M3 '+mis+': AIW de la UI coincide con S.W[1]',JSON.stringify(api.AIW)===JSON.stringify(S.W[1]));
   chk('M4 '+mis+': la misión de la partida es '+mis,S.mission===mis||S.mis===mis||api.MS===mis)}
  const distinct=new Set(Object.values(files).map(f=>JSON.stringify(f.ambusher)));
  chk('D1 los pesos de las 3 misiones entrenadas son distintos entre sí',distinct.size===3);
  chk('D2 los pesos genéricos difieren de los de cada misión',Object.values(files).every(f=>JSON.stringify(f.ambusher)!==JSON.stringify(gen)));
  U.push('Solo se ejecuta start() con DOM simulado (sin dibujo ni 3D ni interacción del jugador); el comportamiento de la IA con esos pesos lo cubren los oráculos 301–304');
  const out=['ORÁCULO 315 (specops.html: pesos IA por misión, sin estado pegado): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
  out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'))})()
}else console.log('ORÁCULO 315: no se pudo cargar la UI\nVIOLACIONES 1\n  '+(err&&err.message))
