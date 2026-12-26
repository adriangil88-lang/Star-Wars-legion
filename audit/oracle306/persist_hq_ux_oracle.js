// Oráculo 306: persist.js (copia IndexedDB de localStorage), hq.js (texturas HQ por paquetes) y ux.js (hápticos, atajos) en vm con APIs simuladas.
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%9===0)ok=!ok;if(!ok)V.push(m)}
const src=f=>fs.readFileSync(R+f,'utf8');
const tick=()=>new Promise(r=>setTimeout(r,0));
async function settle(){for(let i=0;i<8;i++)await tick()}
// ---------- IndexedDB / Storage simulados ----------
class Storage{constructor(){this.m=new Map()}get length(){return this.m.size}key(i){return [...this.m.keys()][i]??null}getItem(k){return this.m.has(k)?this.m.get(k):null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
function mkIDB(init,opts){opts=opts||{};const data=new Map(init||[]);const log={put:[],del:[]};
 const os={getAllKeys(){const r={result:[...data.keys()]};return r},getAll(){return{result:[...data.values()]}},put(v,k){data.set(k,v);log.put.push([k,v])},delete(k){data.delete(k);log.del.push(k)}};
 const db={transaction(){const tx={objectStore:()=>os};setTimeout(()=>{tx.oncomplete&&tx.oncomplete()},0);return tx},createObjectStore(){}};
 return{data,log,indexedDB:{open(){const rq={result:db};setTimeout(()=>{if(opts.err){rq.onerror&&rq.onerror();return}rq.onupgradeneeded&&rq.onupgradeneeded();rq.onsuccess&&rq.onsuccess()},0);return rq}}}}
function mkWin(idb,ls0){const localStorage=new Storage();for(const [k,v] of ls0||[])localStorage.setItem(k,v);const sessionStorage=new Storage();const reloads=[];
 const win={localStorage,sessionStorage,addEventListener(){}};const ctx={window:win,Storage,localStorage,sessionStorage,indexedDB:idb.indexedDB,navigator:{storage:{persist(){return Promise.resolve(true)}}},location:{reload(){reloads.push(1)}},setTimeout:(f,ms)=>{if(ms>=1000)return 0;return setTimeout(f,ms)},clearTimeout,console};
 ctx.window.window=win;return{ctx,win,localStorage,sessionStorage,reloads}}
(async()=>{
 // ----- persist.js -----
 // 1) copia a IDB lo que escribe la app
 let idb=mkIDB();let W=mkWin(idb);vm.createContext(W.ctx);const orig=Storage.prototype.setItem;
 vm.runInContext(src('js/persist.js'),W.ctx);const n=await W.win.PERSIST_READY;
 chk('P1 PERSIST_READY resuelve (0 restauradas con IDB vacío)',n===0);
 W.localStorage.setItem('legion_a','uno');W.localStorage.setItem('swl_b','dos');W.localStorage.setItem('otra','x');await settle();
 chk('P2 setItem legion* se copia a IDB',idb.data.get('legion_a')==='uno');chk('P3 setItem swl* se copia a IDB',idb.data.get('swl_b')==='dos');chk('P4 claves ajenas no se copian',!idb.data.has('otra'));
 W.localStorage.setItem('legion_a',5);await settle();chk('P5 valores no texto se guardan como texto',idb.data.get('legion_a')==='5');
 W.localStorage.removeItem('legion_a');await settle();chk('P6 removeItem borra también en IDB',!idb.data.has('legion_a')&&idb.log.del.includes('legion_a'));
 Storage.prototype.setItem=orig;
 // 2) restauración: localStorage vacío, IDB con datos
 idb=mkIDB([['legion_s','guardada'],['swl_t','otra'],['ajena','no'],['legion_num',42]]);W=mkWin(idb);vm.createContext(W.ctx);vm.runInContext(src('js/persist.js'),W.ctx);
 const n2=await W.win.PERSIST_READY;await settle();
 chk('R1 restaura las claves legion*/swl* que faltan (2 textos)',n2===2&&W.localStorage.getItem('legion_s')==='guardada'&&W.localStorage.getItem('swl_t')==='otra');
 chk('R2 no restaura claves ajenas ni valores que no son texto',W.localStorage.getItem('ajena')===null&&W.localStorage.getItem('legion_num')===null);
 chk('R3 tras restaurar recarga la página una sola vez',W.reloads.length===1&&W.sessionStorage.getItem('swl_restored')==='1');
 Storage.prototype.setItem=orig;
 W.sessionStorage.setItem('swl_restored','1');
 // 3) no pisa lo que ya hay en localStorage; copia a IDB lo que solo está en localStorage
 idb=mkIDB([['legion_k','viejo']]);W=mkWin(idb,[['legion_k','nuevo'],['legion_solo','ls']]);vm.createContext(W.ctx);vm.runInContext(src('js/persist.js'),W.ctx);const n3=await W.win.PERSIST_READY;await settle();
 chk('R4 no pisa un valor existente de localStorage',W.localStorage.getItem('legion_k')==='nuevo'&&n3===0);
 chk('R5 lo que solo está en localStorage se copia a IDB',idb.data.get('legion_solo')==='ls');chk('R6 sin restauración no recarga',W.reloads.length===0);
 Storage.prototype.setItem=orig;
 // 4) error de IDB: resuelve 0 y no rompe localStorage
 idb=mkIDB([],{err:true});W=mkWin(idb);vm.createContext(W.ctx);vm.runInContext(src('js/persist.js'),W.ctx);const n4=await W.win.PERSIST_READY;
 chk('E1 si IDB falla, PERSIST_READY resuelve 0',n4===0);W.localStorage.setItem('legion_z','1');chk('E2 localStorage sigue funcionando',W.localStorage.getItem('legion_z')==='1');
 Storage.prototype.setItem=orig;
 // sin indexedDB
 W=mkWin(mkIDB());W.ctx.indexedDB=undefined;vm.createContext(W.ctx);vm.runInContext(src('js/persist.js'),W.ctx);chk('E3 sin indexedDB resuelve 0 sin lanzar',(await W.win.PERSIST_READY)===0);Storage.prototype.setItem=orig;
 // ----- hq.js -----
 function mkHQ(opts){opts=opts||{};const cs=new Map();const caches={async open(n){if(!cs.has(n))cs.set(n,new Map());const m=cs.get(n);return{async put(k,v){m.set(k,v)},async match(k){return m.get(k)}}}};
  const ls=new Storage();if(opts.ls)for(const k in opts.ls)ls.setItem(k,opts.ls[k]);
  const pk={1:new Uint8Array([1,2,3,4,5,6]),2:new Uint8Array([9,8,7,6])};const fetched=[];let failN=opts.fail||0;
  class Resp{constructor(b,o){this.b=b;this.headers=(o&&o.headers)||{};this.ok=true}async blob(){return{size:this.b.byteLength,b:this.b}}}
  const ctx={window:{},localStorage:ls,caches,location:{href:'https://x.test/app/index.html'},URL:Object.assign(function(u,b){return new URL(u,b)},{createObjectURL:b=>'blob:'+b.size}),Response:Resp,navigator:{storage:{persist(){}}},setTimeout:(f)=>{f();return 0},console,Promise,
   fetch:async u=>{fetched.push(u);if(/hq\.json$/.test(u))return{ok:true,json:async()=>({packs:2,files:{'a.jpg':[1,0,3],'b.jpg':[1,3,3],'c.jpg':[2,0,4]}})};if(failN>0){failN--;return{ok:false,status:503}}const n=+u.match(/hq(\d+)\.bin/)[1];return{ok:true,arrayBuffer:async()=>pk[n].buffer.slice(pk[n].byteOffset,pk[n].byteOffset+pk[n].length)}}};
  ctx.window=ctx;ctx.URL=URL;ctx.URL.createObjectURL=b=>'blob:'+b.size;vm.createContext(ctx);vm.runInContext(src('js/hq.js'),ctx);return{HQ:ctx.HQ,ls,cs,fetched,Resp}}
 let H=mkHQ();chk('H1 HQ desactivado por defecto',H.HQ.on()===false&&(await H.HQ.get('a.jpg'))===null);
 const prog=[];await H.HQ.download((d,t,x)=>prog.push([d,t,x]));
 chk('H2 descarga los 2 paquetes y avisa del progreso',prog[0][0]===0&&prog[0][1]===2&&prog[prog.length-1][0]===2&&prog[prog.length-1][2]==='Listo');
 chk('H3 marca paquetes terminados y activa HQ',JSON.parse(H.ls.getItem('swl_hq_p')).join()==='1,2'&&H.ls.getItem('swl_hq')==='1'&&H.HQ.on()===true);
 const cache=H.cs.get('swl-hq-v1');chk('H4 cada archivo se guarda en la caché con su ruta y tamaño',cache&&cache.size===3&&[...cache.values()].map(r=>r.b.byteLength).sort().join()==='3,3,4');
 const u=await H.HQ.get('c.jpg');chk('H5 get devuelve una URL de blob del tamaño correcto',u==='blob:4');chk('H6 get de un archivo ausente → null',(await H.HQ.get('zz.jpg'))===null);
 chk('H7 state: parts=2',H.HQ.state().parts===2&&H.HQ.state().on===true);
 // reanudar
 H=mkHQ({ls:{swl_hq_p:'[1]'}});await H.HQ.download();chk('H8 reanuda: no vuelve a bajar el paquete 1',!H.fetched.some(f=>/hq1\.bin/.test(f))&&H.fetched.some(f=>/hq2\.bin/.test(f)));
 // reintentos
 H=mkHQ({fail:3});await H.HQ.download();chk('H9 reintenta hasta 4 veces (3 fallos y luego bien)',H.fetched.filter(f=>/hq1\.bin/.test(f)).length===4&&H.ls.getItem('swl_hq')==='1');
 H=mkHQ({fail:99});let thr=false;try{await H.HQ.download()}catch(e){thr=true}chk('H10 si fallan los 4 intentos lanza error y no activa HQ',thr&&H.ls.getItem('swl_hq')!=='1'&&H.fetched.filter(f=>/hq1\.bin/.test(f)).length===4);
 chk('H11 un fallo no marca el paquete como hecho',(H.ls.getItem('swl_hq_p')||'[]')==='[]');
 chk('H12 URL del paquete apunta a la rama maxcalidad',H.fetched.some(f=>/raw\.githubusercontent\.com\/adriangil88-lang\/Star-Wars-legion\/maxcalidad\/hq\/hq1\.bin$/.test(f)));
 // ----- ux.js -----
 const lst={};const vib=[];const ctx={window:{},document:{addEventListener:(t,f)=>{lst[t]=f},createElement:()=>({setAttribute(){},appendChild(){},style:{}}),body:{appendChild(){}},getElementById:id=>id==='q'?q:null,querySelector:s=>/sheet|pop/.test(s)?sheetEl:null},navigator:{vibrate:p=>{vib.push(p);return true}},localStorage:new Storage(),setTimeout:(f)=>0,console,innerWidth:800,innerHeight:600};
 const q={offsetParent:{},focused:0,focus(){this.focused++}};const sheetEl={style:{display:'flex'}};ctx.window=ctx;let undone=0;ctx.PL={undo(){undone++},canUndo:true,bd:{v3:false,_zoom(f){ctx.zoomed=f}}};
 vm.createContext(ctx);vm.runInContext(src('js/ux.js'),ctx);const Hp=ctx.Haptic;
 chk('X1 Haptic activado por defecto',Hp.on===true);Hp.pulse('hit');chk('X2 pulse(hit) vibra 18 ms',JSON.stringify(vib[0])==='[18]');Hp.pulse('win');chk('X3 pulse(win) patrón de 5',vib[1].length===5);Hp.pulse('zzz');chk('X4 patrón desconocido = 10 ms',JSON.stringify(vib[2])==='[10]');
 Hp.set(false);const nv=vib.length;Hp.pulse('hit');chk('X5 desactivado no vibra y se guarda',vib.length===nv&&ctx.localStorage.getItem('swl_haptic')==='0');Hp.set(true);chk('X6 reactivar se guarda',ctx.localStorage.getItem('swl_haptic')==='1');
 const kd=e=>{let pd=0;e.preventDefault=()=>{pd++};lst.keydown(e);return pd};
 chk('X7 Ctrl+Z deshace',kd({key:'z',ctrlKey:true,target:{tagName:'DIV'}})===1&&undone===1);chk('X8 Ctrl+Mayús+Z no deshace',(kd({key:'Z',ctrlKey:true,shiftKey:true,target:{tagName:'DIV'}}),undone===1));
 chk('X9 escribir en INPUT no dispara atajos',(kd({key:'z',ctrlKey:true,target:{tagName:'INPUT'}}),undone===1));
 chk('X10 «+» acerca ×1,1 y «-» aleja ×0,9',(kd({key:'+',target:{tagName:'DIV'}}),ctx.zoomed===1.1)&&(kd({key:'-',target:{tagName:'DIV'}}),ctx.zoomed===0.9));
 chk('X11 «/» enfoca el buscador',(kd({key:'/',target:{tagName:'DIV'}}),q.focused===1));chk('X12 Esc cierra la hoja abierta',(kd({key:'Escape',target:{tagName:'DIV'}}),sheetEl.style.display==='none'));
 U.push('Sin navegador real: IndexedDB, Cache Storage y vibración son simulados; el truco de hápticos de iPhone (interruptor nativo) no se prueba');
 U.push('uiplus.js y hud.js (≈48 KB de DOM acoplado a PL) quedan fuera de este oráculo: se cubren indirectamente con 285/289 y los tests js');
 const out=['ORÁCULO 306 (persist.js, hq.js, ux.js en vm): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
 out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
})().catch(e=>{console.log('ERROR',e&&e.stack||e);process.exit(1)});
