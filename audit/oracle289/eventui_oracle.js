// ORÁCULO 289: eventui.js con eventos VÁLIDOS (GCEvent.create 4–16 jugadores) jugados de punta a punta en el DOM simulado
// G1/G2 carga y open · G3 cada ronda: botón «Jugar», PlayAPI.start llamado, EventUI.onOver cierra la ronda, hasta «terminado» (ganando, perdiendo, empatando, mixto) · G4 sin undefined/NaN · G5–G11 estado final coherente (rondas, campeón con corte, EP) · G12 onOver sin partida en curso inocuo
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
const rd=f=>fs.readFileSync(R0+'js/'+f,'utf8');
function mkEl(reg,id){const store={innerHTML:'',textContent:'',value:'',id:id||'',children:[]};const handlers={};
 const el=new Proxy(function(){},{get(t,k){if(k==='__store')return store;if(k in store)return store[k];if(k==='style')return store.style||(store.style={});if(k==='classList')return {add(){},remove(){},toggle(){return false},contains(){return false}};if(k==='dataset')return {};if(k==='children'||k==='childNodes')return [];
   if(k==='querySelector')return ()=>mkEl(reg);if(k==='querySelectorAll')return ()=>[];if(k==='getBoundingClientRect')return ()=>({left:0,top:0,width:100,height:100,right:100,bottom:100});if(k==='addEventListener')return(n,f)=>{(handlers[n]=handlers[n]||[]).push(f)};
   if(k==='appendChild'||k==='append'||k==='insertBefore'||k==='prepend')return c=>c;if(k==='remove'||k==='removeChild')return ()=>{};if(k==='parentNode'||k==='parentElement'||k==='firstChild')return null;if(k==='offsetWidth'||k==='offsetHeight'||k==='clientWidth'||k==='clientHeight')return 100;
   if(k===Symbol.toPrimitive)return ()=>'[el]';return function(){return undefined}},set(t,k,v){store[k]=v;return true},apply(){return undefined}});reg.all.push(el);return el}
function mkCtx(ls,extra){const reg={all:[],ids:{}};const lsm=new Map(Object.entries(ls||{}));
 const localStorage={getItem:k=>lsm.has(k)?lsm.get(k):null,setItem:(k,v)=>lsm.set(k,String(v)),removeItem:k=>lsm.delete(k),key:i=>[...lsm.keys()][i],get length(){return lsm.size}};
 const doc={readyState:'complete',body:mkEl(reg),documentElement:mkEl(reg),head:mkEl(reg),createElement:()=>mkEl(reg),getElementById:id=>reg.ids[id]||(reg.ids[id]=mkEl(reg,id)),querySelector:()=>mkEl(reg),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},createTextNode:t=>({}),activeElement:null,hidden:false};
 const win={addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),innerWidth:1000,innerHeight:700,localStorage,devicePixelRatio:1,requestAnimationFrame:f=>0,cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},location:{href:'http../../y/',search:'',hash:'',reload(){}},history:{replaceState(){}}};
 const ctx=Object.assign({window:win,document:doc,localStorage,navigator:Object.assign({userAgent:'x',onLine:true},extra&&extra.navigator||{}),console,Math,JSON,Date,Promise,Object,Array,String,Number,Set,Map,isNaN,parseInt,parseFloat,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},location:win.location,URL,Error,RegExp,encodeURIComponent,decodeURIComponent,alert(){},confirm:()=>true,prompt:()=>null,fetch:(extra&&extra.fetch)||undefined,caches:extra&&extra.caches,requestAnimationFrame:()=>0},extra&&extra.g||{});
 win.window=win;win.document=doc;win.navigator=ctx.navigator;ctx.D=DATA;ctx.self=win;ctx.globalThis=ctx;vm.createContext(ctx);ctx.reg=reg;ctx.lsm=lsm;return ctx}
const run=(ctx,files)=>{const errs=[];for(const f of files){try{vm.runInContext(rd(f),ctx,{filename:f})}catch(e){errs.push(f+': '+e.message)}}return errs};

const base=['event.js','tours.js'];const DATA=require(R0+'data/data.json');
const bad=s=>/undefined|NaN|\[object Object\]/.test(s);
let seed=777;const rr=()=>{seed=(seed*1103515245+12345)>>>0;return seed/4294967296};
const text=(ctx,from)=>ctx.reg.all.slice(from).map(e=>e.__store).map(s=>String(s.innerHTML||'')+' '+String(s.textContent||'')).join('\n');
const uids=Object.keys(DATA.units).filter(id=>DATA.units[id]&&DATA.units[id].points>0).slice(0,8);
function fakeS(winner,defeatedAll){const units={};const pl=[{units:[]},{units:[]}];uids.forEach((id,i)=>{const side=i%2;const k='u'+i;units[k]={def:id,defeated:defeatedAll||i%3===0,upgrades:[]};pl[side].units.push(k)});return {players:pl,units,winner,vp:[3,2]}}
const NAMES=['Tú','A','B','C','D','E','F','G','H','I','J','K','L','M','N','O'];
let cases=0;
for(const n of [4,5,8,9,13,16]){for(const mode of ['gana','pierde','empate','mixto']){cases++;
 const E0=Tm0();function Tm0(){return require(R0+'js/event.js').create(NAMES.slice(0,n),1000+n)}
 const ctx=mkCtx({legion_event:JSON.stringify(E0)});ctx.Math=Object.assign(Object.create(Math),{random:rr});let errs=run(ctx,base);ctx.window.Tours=ctx.Tours;
 const starts=[];ctx.window.PlayAPI={start(o){starts.push(o)}};
 errs=errs.concat(run(ctx,['eventui.js']));chk('G1 [n='+n+' '+mode+'] carga: '+errs.join(';'),errs.length===0);
 let th=null;try{ctx.window.EventUI.open()}catch(e){th=e.message}chk('G2 [n='+n+' '+mode+'] open: '+th,!th);
 let steps=0,stuck=null,badTxt=null,final=null;
 for(let k=0;k<60;k++){const from=ctx.reg.all.length;
  const btns=ctx.reg.all.slice(Math.max(0,from-40)).map(e=>e.__store).filter(s=>typeof s.onclick==='function'&&/Jugar/.test(s.textContent||''));
  const st=JSON.parse(ctx.lsm.get('legion_event')||'null');if(!st){stuck='sin estado';break}
  if(st.stage==='done'){final=st;break}
  if(!btns.length){stuck='sin botón Jugar en etapa '+st.stage+' ronda '+st.round;break}
  const nstart=starts.length;try{btns[btns.length-1].onclick({})}catch(e){stuck='clic: '+e.message;break}
  if(starts.length===nstart){stuck='PlayAPI.start no llamado';break}
  const w=mode==='gana'?0:mode==='pierde'?1:mode==='empate'?null:(rr()<.5?0:rr()<.5?1:null);
  const S=fakeS(w===null?null:(w===0?0:1),mode!=='pierde');try{ctx.window.EventUI.onOver(DATA,S,0)}catch(e){stuck='onOver: '+e.message;break}
  try{ctx.window.EventUI.open()}catch(e){stuck='reabrir: '+e.message;break}steps++;
  const nt=text(ctx,from);if(bad(nt)&&!badTxt)badTxt=(nt.match(/.{0,50}(undefined|NaN|\[object Object\]).{0,50}/)||[''])[0]}
 chk('G3 [n='+n+' '+mode+'] evento llega a «terminado» en '+steps+' pasos: '+stuck,!stuck&&!!final);chk('G4 [n='+n+' '+mode+'] sin undefined/NaN en pantalla: '+badTxt,!badTxt);
 if(final){chk('G5 [n='+n+' '+mode+'] no queda partida en curso (playing)',final.playing===null||final.playing===undefined);
  chk('G6 [n='+n+' '+mode+'] puntos de evento enteros ≥0',final.players.every(p=>Number.isInteger(p.ep)&&p.ep>=0));
  const sw=require(R0+'js/event.js').swissRounds(n);chk('G7 [n='+n+' '+mode+'] rondas jugadas = '+sw.rounds+' ('+final.round+')',final.round===sw.rounds);
  if(sw.cut&&n>sw.cut)chk('G8 [n='+n+' '+mode+'] con corte hay campeón ('+final.champion+')',final.champion!==undefined&&final.champion!==null);
  chk('G9 [n='+n+' '+mode+'] el estado final pasa migrate',!require(R0+'js/event.js').migrate(JSON.parse(JSON.stringify(final))));
  chk('G10 [n='+n+' '+mode+'] jugador 0 jugó rondas ('+final.players[0].played+')',final.players[0].played>=1);
  if(mode==='gana'&&!(sw.cut&&n>sw.cut))chk('G11 [gana] gana todas: EP = 3·rondas ('+final.players[0].ep+')',final.players[0].ep===3*final.round)}
 // onOver duplicado o sin partida en curso no cambia nada
 const before=ctx.lsm.get('legion_event');try{ctx.window.EventUI.onOver(DATA,fakeS(0,true),0)}catch(e){th=e.message}chk('G12 [n='+n+' '+mode+'] onOver sin partida en curso es inocuo',ctx.lsm.get('legion_event')===before)}}
unv.push('La partida real (PlayAPI.start con ejércitos/misión) está sustituida por un stub: se comprueba que se llama y que onOver cierra la ronda, no que la partida arranque');
unv.push('El botón «Empezar evento» (setup) lee el número de jugadores de un input simulado: setup se verifica en oráculo 285, no con paseo');
unv.push('El resultado de la partida usa un estado S sintético (PD de unidades derrotadas, VP): el cálculo de pdOf se verifica solo por coherencia, no contra partidas reales');
console.log('ORÁCULO 289 (eventui con eventos válidos de punta a punta): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
