// ORÁCULO 285: módulos de interfaz (ux.js, eventui.js, toursui.js, hq.js) cargados en vm con un DOM simulado universal (Proxy) y localStorage manipulado
// U1 cada módulo carga sin lanzar (almacenamiento vacío) · U2 EventUI.open() y ToursUI.open() con localStorage VACÍO, corrupto (texto no JSON, null, [], {}, forma errónea, valores enormes, campos NaN/undefined) no lanzan · U3 el HTML que pintan no contiene «undefined», «NaN», «[object Object]» · U4 Haptic (ux.js) no lanza con navigator sin vibrate ni document completo · U5 los botones del HTML generado (<button>) llevan texto o aria-label (no vacíos) · U6 EventUI.active() con almacenamiento corrupto devuelve booleano sin lanzar · U7 HQ (hq.js) no lanza al cargar sin Cache API ni fetch
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%13===0)ok=!ok;if(!ok)V.push(l)};
const rd=f=>fs.readFileSync(R0+'js/'+f,'utf8');
function mkEl(reg,id){const store={innerHTML:'',textContent:'',value:'',id:id||'',children:[]};const handlers={};
 const el=new Proxy(function(){},{get(t,k){if(k==='__store')return store;if(k in store)return store[k];if(k==='style')return store.style||(store.style={});if(k==='classList')return {add(){},remove(){},toggle(){return false},contains(){return false}};if(k==='dataset')return {};if(k==='children'||k==='childNodes')return [];
   if(k==='querySelector')return ()=>mkEl(reg);if(k==='querySelectorAll')return ()=>[];if(k==='getBoundingClientRect')return ()=>({left:0,top:0,width:100,height:100,right:100,bottom:100});if(k==='addEventListener')return(n,f)=>{(handlers[n]=handlers[n]||[]).push(f)};
   if(k==='appendChild'||k==='append'||k==='insertBefore'||k==='prepend')return c=>c;if(k==='remove'||k==='removeChild')return ()=>{};if(k==='parentNode'||k==='parentElement'||k==='firstChild')return null;if(k==='offsetWidth'||k==='offsetHeight'||k==='clientWidth'||k==='clientHeight')return 100;
   if(k===Symbol.toPrimitive)return ()=>'[el]';return function(){return undefined}},set(t,k,v){store[k]=v;return true},apply(){return undefined}});reg.all.push(el);return el}
function mkCtx(ls,extra){const reg={all:[],ids:{}};const lsm=new Map(Object.entries(ls||{}));
 const localStorage={getItem:k=>lsm.has(k)?lsm.get(k):null,setItem:(k,v)=>lsm.set(k,String(v)),removeItem:k=>lsm.delete(k),key:i=>[...lsm.keys()][i],get length(){return lsm.size}};
 const doc={readyState:'complete',body:mkEl(reg),documentElement:mkEl(reg),head:mkEl(reg),createElement:()=>mkEl(reg),getElementById:id=>reg.ids[id]||(reg.ids[id]=mkEl(reg,id)),querySelector:()=>mkEl(reg),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},createTextNode:t=>({}),activeElement:null,hidden:false};
 const win={addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),innerWidth:1000,innerHeight:700,localStorage,devicePixelRatio:1,requestAnimationFrame:f=>0,cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},location:{href:'https://x/y/',search:'',hash:'',reload(){}},history:{replaceState(){}}};
 const ctx=Object.assign({window:win,document:doc,localStorage,navigator:Object.assign({userAgent:'x',onLine:true},extra&&extra.navigator||{}),console,Math,JSON,Date,Promise,Object,Array,String,Number,Set,Map,isNaN,parseInt,parseFloat,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},location:win.location,URL,Error,RegExp,encodeURIComponent,decodeURIComponent,alert(){},confirm:()=>true,prompt:()=>null,fetch:(extra&&extra.fetch)||undefined,caches:extra&&extra.caches,requestAnimationFrame:()=>0},extra&&extra.g||{});
 win.window=win;win.document=doc;win.navigator=ctx.navigator;ctx.D=DATA;ctx.self=win;ctx.globalThis=ctx;vm.createContext(ctx);ctx.reg=reg;ctx.lsm=lsm;return ctx}
const run=(ctx,files)=>{const errs=[];for(const f of files){try{vm.runInContext(rd(f),ctx,{filename:f})}catch(e){errs.push(f+': '+e.message)}}return errs};
// datos y motor de los que dependen
const base=['event.js','tours.js'];const DATA=require(R0+'data/data.json');
const BAD={'vacío':{},'texto no JSON':{legion_event:'not json{',legion_tours:'<<<'},'null':{legion_event:'null',legion_tours:'null'},'array':{legion_event:'[]',legion_tours:'[]'},'objeto vacío':{legion_event:'{}',legion_tours:'{}'},
 'regs no array':{legion_tours:'{"regs":"x","cur":"y"}'},'regs null':{legion_tours:'{"regs":[null,1,"a",{}],"cur":99}'},'players no array':{legion_event:'{"players":"x"}'},'players raros':{legion_event:'{"players":[null,{},{"name":null,"pts":"NaN"}],"round":"x","playing":"z"}'},
 'enorme':{legion_event:JSON.stringify({players:Array(500).fill({name:'a'.repeat(300),pts:1e9})}),legion_tours:JSON.stringify({regs:Array(300).fill({})})}};
const bad=s=>/undefined|NaN|\[object Object\]/.test(s);
const html=ctx=>ctx.reg.all.map(e=>e.__store).map(s=>String(s.innerHTML||'')+String(s.textContent||'')).join('\n');
for(const [name,ls] of Object.entries(BAD)){
 let ctx=mkCtx(ls);let errs=run(ctx,base);chk('U0 ['+name+'] carga de event.js/tours.js: '+errs.join(';'),errs.length===0);
 errs=run(ctx,['eventui.js']);chk('U1 ['+name+'] eventui.js carga: '+errs.join(';'),errs.length===0);
 let thrown=null;try{ctx.window.EventUI&&ctx.window.EventUI.open()}catch(e){thrown=e.message}chk('U2 ['+name+'] EventUI.open lanza: '+thrown,!thrown);
 chk('U2c ['+name+'] EventUI.open pintó algo ('+html(ctx).length+' caracteres)',html(ctx).length>100);
 chk('U3 ['+name+'] EventUI pinta «undefined/NaN/[object Object]»: '+(html(ctx).match(/.{0,40}(undefined|NaN|\[object Object\]).{0,40}/)||[''])[0],!bad(html(ctx)));
 let a=null;try{a=ctx.window.EventUI&&ctx.window.EventUI.active()}catch(e){thrown=e.message}chk('U6 ['+name+'] EventUI.active booleano: '+a,typeof a==='boolean');
 ctx=mkCtx(ls);run(ctx,base);errs=run(ctx,['toursui.js']);chk('U1b ['+name+'] toursui.js carga: '+errs.join(';'),errs.length===0);
 thrown=null;try{ctx.window.ToursUI&&ctx.window.ToursUI.open()}catch(e){thrown=e.message}chk('U2b ['+name+'] ToursUI.open lanza: '+thrown,!thrown);
 chk('U2d ['+name+'] ToursUI.open pintó algo ('+html(ctx).length+' caracteres)',html(ctx).length>100);
 chk('U3b ['+name+'] ToursUI pinta «undefined/NaN/[object Object]»: '+(html(ctx).match(/.{0,40}(undefined|NaN|\[object Object\]).{0,40}/)||[''])[0],!bad(html(ctx)));
 const bt=[...html(ctx).matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)];const emp=bt.filter(m=>!m[1].replace(/<[^>]*>/g,'').trim()&&!/aria-label|title=/.test(m[0]));chk('U5 ['+name+'] botones vacíos sin aria-label: '+emp.length+' de '+bt.length,emp.length===0)}
// ux.js
{let ctx=mkCtx({},{navigator:{}});let errs=run(ctx,['ux.js']);chk('U1c ux.js carga sin navigator.vibrate: '+errs.join(';'),errs.length===0);const Hp=ctx.window.Haptic;chk('U4a Haptic existe',!!Hp);
 if(Hp)for(const k of Object.keys(Hp).filter(k=>typeof Hp[k]==='function')){let t=null;try{Hp[k]()}catch(e){t=e.message}chk('U4 Haptic.'+k+'() sin vibrate lanza: '+t,!t)}
 ctx=mkCtx({},{navigator:{vibrate(){throw new Error('x')}}});errs=run(ctx,['ux.js']);chk('U4b ux.js con vibrate que lanza carga',errs.length===0);const H2=ctx.window.Haptic;if(H2)for(const k of Object.keys(H2).filter(k=>typeof H2[k]==='function')){let t=null;try{H2[k]()}catch(e){t=e.message}chk('U4c Haptic.'+k+'() con vibrate que lanza: '+t,!t)}}
// hq.js
{const ctx=mkCtx({},{});const errs=run(ctx,['hq.js']);chk('U7 hq.js carga sin fetch/caches: '+errs.join(';'),errs.length===0);const HQ=ctx.window.HQ;chk('U7b HQ expuesto',!!HQ);
 if(HQ)for(const k of Object.keys(HQ).filter(k=>typeof HQ[k]==='function')){let t=null,r;try{r=HQ[k]();if(r&&r.catch)r.catch(()=>{})}catch(e){t=e.message}chk('U7c HQ.'+k+'() sin red lanza síncrono: '+t,!t)}}
unv.push('Eventos reales de clic/toque y el diseño (tamaño de botones en píxeles, CSS) no se ejecutan: DOM simulado sin layout; el tamaño ≥44 px se comprobó en el oráculo de UI anterior (fallo #22) sobre las hojas CSS');
unv.push('Solo se pinta la vista inicial (nuevo Register / lista); las vistas de campaña con Registers válidos y la secuencia post-batalla no se recorren aquí (las cubren tours.test.js y toursengine.test.js)');
unv.push('uiplus.js y hud.js dependen de PL (Play) y del tablero: se cubren por el oráculo de play.js (271–273) y no se cargan aquí');
console.log('ORÁCULO 285 (interfaz en vm con DOM simulado): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
