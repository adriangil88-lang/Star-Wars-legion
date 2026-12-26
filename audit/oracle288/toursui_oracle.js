// ORÁCULO 288: toursui.js con Registers VÁLIDOS (Tours.newRegister + addUnit por facción) en el DOM simulado del oráculo 285
// T1 carga y abre · T3/T4 pinta Register sin undefined/NaN · T5 paseo aleatorio de 80 clics en botones (Unidad, Armar, Post-batalla, Ayuda, Arco…) sin excepción · T7–T12 estado guardado JSON, CP/SP finitos, migrate/validate, gasto ≤ CP · T13 reabrir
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
let seed=12345;const rr=()=>{seed=(seed*1103515245+12345)>>>0;return seed/4294967296};
const Tm=require(R0+'js/tours.js');
const facs=['REBEL','EMPIRE','REPUBLIC','SEPARATIST','MERCENARY'];
function mkReg(fac){const R=Tm.newRegister('R-'+fac,fac);const ids=Object.keys(DATA.units).filter(id=>{const u=DATA.units[id];return u&&u.faction===fac&&!u.old&&u.points>0&&u.type!=='COMMANDER'&&u.rank!=='COMMANDER'}).slice(0,6);let added=0;
 for(const id of ids){try{const r=Tm.addUnit(DATA,R,id,'D'+id,{});if(r&&r.ok)added++}catch(e){}}return {R,added}}
const text=(ctx,from)=>ctx.reg.all.slice(from).map(e=>e.__store).map(s=>String(s.innerHTML||'')+' '+String(s.textContent||'')).join('\n');
for(const fac of facs){
 const {R,added}=mkReg(fac);chk('T0 ['+fac+'] Register creado con unidades ('+added+')',added>=1);
 const ls={legion_tours:JSON.stringify({regs:[R],cur:0})};
 const ctx=mkCtx(ls);ctx.Math=Object.assign(Object.create(Math),{random:rr});let errs=run(ctx,base);ctx.window.Tours=ctx.Tours;ctx.window.GCEvent=ctx.GCEvent;errs=errs.concat(run(ctx,['toursui.js']));chk('T1 ['+fac+'] carga: '+errs.join(';'),errs.length===0);
 let thrown=null;try{ctx.window.ToursUI.open()}catch(e){thrown=e.message}chk('T2 ['+fac+'] open con Register válido: '+thrown,!thrown);
 const t0=text(ctx,0);chk('T3 ['+fac+'] muestra el Register y sus unidades ('+t0.length+' caracteres)',t0.length>200&&/Register|R-/.test(t0));
 chk('T4 ['+fac+'] sin undefined/NaN: '+(t0.match(/.{0,40}(undefined|NaN|\[object Object\]).{0,40}/)||[''])[0],!bad(t0));
 // paseo aleatorio por botones
 let steps=0,labels=new Set(),walkErr=null,badTxt=null;
 for(let k=0;k<80;k++){const from=ctx.reg.all.length;
  // botones "vivos": los creados en el último dibujo (después del último frame); aproximamos con los últimos 60 elementos con onclick
  const btns=ctx.reg.all.slice(Math.max(0,ctx.reg.all.length-80)).map(e=>e.__store).filter(s=>typeof s.onclick==='function'&&s.textContent&&!/^✕/.test(s.textContent));
  if(!btns.length)break;const b=btns[Math.floor(rr()*btns.length)];labels.add(String(b.textContent).slice(0,30));if(process.env.TRACE)console.log(fac,k,b.textContent);
  try{b.onclick({target:b,stopPropagation(){},preventDefault(){}});steps++}catch(e){walkErr='clic «'+b.textContent+'»: '+e.message+' @'+String(e.stack).split('\n')[1].trim().slice(0,90)+' dossiers='+(JSON.parse(ctx.lsm.get('legion_tours')||'{}').regs||[{}])[0].dossiers.length;break}
  const nt=text(ctx,from);if(bad(nt)&&!badTxt)badTxt=(nt.match(/.{0,50}(undefined|NaN|\[object Object\]).{0,50}/)||[''])[0]+' tras «'+b.textContent+'»'}
 chk('T5 ['+fac+'] paseo de '+steps+' clics sin excepción: '+walkErr,!walkErr);chk('T5b ['+fac+'] botones distintos pulsados ('+labels.size+')',labels.size>=3);
 chk('T6 ['+fac+'] ningún clic pintó undefined/NaN: '+badTxt,!badTxt);
 let st=null;try{st=JSON.parse(ctx.lsm.get('legion_tours'))}catch(e){}chk('T7 ['+fac+'] estado guardado es JSON',!!st&&Array.isArray(st.regs));
 if(st){const r=st.regs[st.cur];chk('T8 ['+fac+'] CP/SP numéricos y ≥0 ('+r.cp+'/'+r.sp+')',Number.isFinite(r.cp)&&Number.isFinite(r.sp)&&r.cp>=0&&r.sp>=0);
  chk('T9 ['+fac+'] estado guardado sin NaN/undefined',!/NaN|undefined/.test(JSON.stringify(st)));
  const m=Tm.migrate(JSON.parse(JSON.stringify(r)));chk('T10 ['+fac+'] el Register guardado vuelve a migrar sin error: '+m,!m);
  const v=Tm.validate(DATA,JSON.parse(JSON.stringify(r)));chk('T11 ['+fac+'] validate no lanza ('+(v&&v.errors?v.errors.length+' avisos':typeof v)+')',!!v&&Array.isArray(v.errors));
  chk('T12 ['+fac+'] gasto ≤ CP del Register ('+Tm.spent(DATA,r)+'/'+r.cp+')',Tm.spent(DATA,r)<=r.cp)}
 // reabrir con lo guardado
 const ctx2=mkCtx({legion_tours:ctx.lsm.get('legion_tours')});run(ctx2,base);ctx2.window.Tours=ctx2.Tours;run(ctx2,['toursui.js']);thrown=null;try{ctx2.window.ToursUI.open()}catch(e){thrown=e.message}chk('T13 ['+fac+'] reabrir tras el paseo: '+thrown,!thrown);chk('T14 ['+fac+'] reabrir pinta algo',text(ctx2,0).length>200)}
// Register VACÍO (recién creado): cada vista debe abrirse sin excepción (bug #36: «Armar ejército» lanzaba)
for(const lab of ['＋ Unidad','⚔ Armar ejército','🏁 Post-batalla','📦 Ayuda','📖 Story Arc']){
 const ctx=mkCtx({legion_tours:JSON.stringify({regs:[Tm.newRegister('Vacío','REBEL')],cur:0})});run(ctx,base);ctx.window.Tours=ctx.Tours;run(ctx,['toursui.js']);ctx.window.ToursUI.open();
 const b=ctx.reg.all.map(e=>e.__store).reverse().find(s=>typeof s.onclick==='function'&&s.textContent===lab);chk('E0 botón «'+lab+'» existe en Register vacío',!!b);let th=null,from=ctx.reg.all.length;if(b)try{b.onclick({})}catch(e){th=e.message}
 chk('E1 «'+lab+'» con Register vacío no lanza: '+th,!th);const t=text(ctx,from);chk('E2 «'+lab+'» con Register vacío pinta algo ('+t.length+') sin undefined/NaN',t.length>30&&!bad(t))}
unv.push('El paseo aleatorio usa un DOM simulado sin árbol real: el diseño visual, los selects (cambian por callbacks que el oráculo no activa) y los campos de texto no se ejercitan');
unv.push('Las aleatorias de Tours (dados negros/rojos) usan Math.random sembrado: el cálculo exacto de resultados está cubierto por los oráculos de reglas de Tours anteriores, no aquí');
console.log('ORÁCULO 288 (toursui con Registers válidos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
