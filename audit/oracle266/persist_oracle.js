// ORÁCULO 266: persist.js (copia redundante de localStorage en IndexedDB) ejecutado en un entorno simulado (vm) con IndexedDB/localStorage falsos.
// R1 localStorage vacío + IDB con claves legion*/swl* → se restauran todas (y solo esas) y se recarga una vez · R2 claves de otro prefijo no se restauran ni copian · R3 no pisa lo que ya hay en localStorage
// R4 valores NO string en IDB (objeto, número, null, undefined, array) no se vuelcan como «[object Object]»: se ignoran · R5 si setItem falla (cuota) a mitad de la restauración, el resto de claves se restaura igual y el volcado a IDB sigue
// R6 sin IDB (error al abrir / indexedDB ausente) la promesa resuelve en ≤2,5 s y la app arranca sin excepción · R7 setItem/removeItem de claves legion* se reflejan en IDB (put/delete); otras claves no · R8 recarga solo una vez por sesión
// R9 claves no string en IDB (número, array) no rompen la restauración · R10 lo que existe en localStorage y no en IDB se copia a IDB
const fs=require('fs'),vm=require('vm'),path=require('path');const SRC=fs.readFileSync(path.join(__dirname,'../../js/persist.js'),'utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%4===0)ok=!ok;if(!ok)V.push(l)};
function env(o){const ls=new Map(Object.entries(o.ls||{}));const idb=o.idb;const puts=[],dels=[];let reloads=0;const ss=new Map();let quota=o.quota||null,setCalls=0;
 class Storage{getItem(k){return ls.has(String(k))?ls.get(String(k)):null}setItem(k,v){setCalls++;if(quota&&quota(String(k),setCalls))throw new Error('QuotaExceeded');ls.set(String(k),String(v))}removeItem(k){ls.delete(String(k))}get length(){return ls.size}key(i){return [...ls.keys()][i]??null}}
 const localStorage=new Storage();const sessionStorage={getItem:k=>ss.has(k)?ss.get(k):null,setItem:(k,v)=>ss.set(k,String(v))};
 const win={localStorage,PERSIST_READY:null};
 const indexedDB=o.noidb?undefined:{open(){const rq={};setTimeout(()=>{if(o.openError){rq.onerror&&rq.onerror();return}const store=new Map(idb);const db={createObjectStore(){},transaction(){const tx={};const os={getAllKeys(){const r={};setTimeout(()=>{r.result=[...store.keys()]},0);return r},getAll(){const r={};setTimeout(()=>{r.result=[...store.values()]},0);return r},put(v,k){store.set(k,v);puts.push([k,v])},delete(k){store.delete(k);dels.push(k)}};tx.objectStore=()=>os;setTimeout(()=>{tx.oncomplete&&tx.oncomplete()},5);return tx}};rq.result=db;rq.onupgradeneeded&&rq.onupgradeneeded();rq.onsuccess&&rq.onsuccess()},0);rq.result={createObjectStore(){}};return rq}};
 const ctx={window:win,Storage,localStorage,sessionStorage,indexedDB,navigator:{storage:{persist(){}}},location:{reload(){reloads++}},setTimeout,clearTimeout,console};
 ctx.window.sessionStorage=sessionStorage;vm.createContext(ctx);return {ctx,ls,puts,dels,get reloads(){return reloads},ss,win}}
const run=async(o)=>{const e=env(o);try{vm.runInContext(SRC,e.ctx);}catch(x){e.err=x}const t0=Date.now();e.n=e.win.PERSIST_READY?await e.win.PERSIST_READY:undefined;e.ms=Date.now()-t0;return e};
(async()=>{
 // R1/R2/R3/R10
 let e=await run({idb:new Map([['legion_army','{"a":1}'],['swl_x','1'],['otra','zzz'],['legion_game','{"g":1}']]),ls:{legion_game:'{"g":2}',legion_new:'n'}});
 chk('R1 no restauró legion_army/swl_x',e.ls.get('legion_army')==='{"a":1}'&&e.ls.get('swl_x')==='1');chk('R2 restauró clave de otro prefijo',!e.ls.has('otra'));chk('R3 pisó legion_game ('+e.ls.get('legion_game')+')',e.ls.get('legion_game')==='{"g":2}');
 chk('R1b recarga tras restaurar: '+e.reloads,e.reloads===1&&e.n===2);chk('R10 no copió legion_new a IDB',e.puts.some(p=>p[0]==='legion_new'&&p[1]==='n'));chk('R2b copió «otra»/no prefijo a IDB',!e.puts.some(p=>p[0]==='otra'));
 // R4
 e=await run({idb:new Map([['legion_obj',{a:1}],['legion_num',5],['legion_arr',[1,2]],['legion_null',null],['legion_undef',undefined],['legion_ok','{"ok":1}']])});
 for(const k of ['legion_obj','legion_num','legion_arr','legion_null','legion_undef'])chk('R4 volcó valor no string a localStorage: '+k+'='+e.ls.get(k),!e.ls.has(k));chk('R4b legion_ok restaurado',e.ls.get('legion_ok')==='{"ok":1}');
 // R5
 e=await run({idb:new Map([['legion_a','1'],['legion_b','2'],['legion_c','3']]),ls:{legion_z:'z'},quota:(k,n)=>k==='legion_a'});
 chk('R5 con cuota en la 1ª clave, no restauró el resto ('+[...e.ls.keys()]+')',e.ls.get('legion_b')==='2'&&e.ls.get('legion_c')==='3');chk('R5b no copió legion_z a IDB tras fallo',e.puts.some(p=>p[0]==='legion_z'));
 // R6
 e=await run({noidb:1,ls:{}});chk('R6 sin IDB lanzó '+(e.err&&e.err.message),!e.err);chk('R6b promesa tarda '+e.ms,e.ms<=2700);
 e=await run({openError:1,ls:{}});chk('R6c error al abrir lanzó',!e.err);chk('R6d resuelve a 0',e.n===0);
 // R7
 e=await run({idb:new Map()});e.ctx.localStorage.setItem('legion_k','v');e.ctx.localStorage.setItem('otra','v');e.ctx.localStorage.removeItem('legion_k');e.ctx.localStorage.removeItem('otra2');
 chk('R7 setItem legion_k no se reflejó en IDB',e.puts.some(p=>p[0]==='legion_k'&&p[1]==='v'));chk('R7b setItem «otra» se reflejó',!e.puts.some(p=>p[0]==='otra'));chk('R7c removeItem legion_k no borró en IDB',e.dels.includes('legion_k'));chk('R7d removeItem «otra2» borró',!e.dels.includes('otra2'));
 // R8
 e=await run({idb:new Map([['legion_a','1']])});const r1=e.reloads;const e2=env({idb:new Map([['legion_a','1']])});e2.ss.set('swl_restored','1');vm.runInContext(SRC,e2.ctx);await e2.win.PERSIST_READY;chk('R8 recarga con swl_restored ya puesto ('+e2.reloads+')',e2.reloads===0);chk('R8b primera vez recarga',r1===1);
 // R9
 e=await run({idb:new Map([[5,'x'],[['legion_arr'],'y'],['legion_s','s']])});chk('R9 excepción con claves no string: '+(e.err&&e.err.message),!e.err);chk('R9b legion_s restaurado',e.ls.get('legion_s')==='s');
 // R11 sin clear(): la app no usa localStorage.clear, pero un clear() externo resucita datos
 unv.push('IndexedDB real (transacciones, orden de eventos, cuota, modo privado de Safari) no se ejecuta: se usa un IDB simulado; localStorage.clear() no se intercepta (la app no lo usa; un borrado externo se restauraría en el siguiente arranque)');
 unv.push('el comportamiento de recarga en iOS (sessionStorage por pestaña) no se prueba en un navegador real');
 console.log('ORÁCULO 266 (persist.js): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));process.exit(0)})();
