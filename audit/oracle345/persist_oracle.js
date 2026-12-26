// Oráculo 345: js/persist.js (copia redundante localStorage → IndexedDB y restauración) con IndexedDB/localStorage simulados
const fs=require('fs'),path=require('path'),vm=require('vm');const SRC=fs.readFileSync(path.resolve(__dirname,'../../js/persist.js'),'utf8');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%37===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const KEYS=['legion_brain2','legion_save','swl_cfg','swl_x','other','foo_legion','Legion_a','swl','legion',''];
const VALS=['a','{"x":1}','','😀','long'.repeat(50)];
async function run(i){
 const idb=new Map(),ls=new Map();const writes=[];
 // estado inicial aleatorio
 for(const k of KEYS)if(rnd()<.4)idb.set(k,rnd()<.9?VALS[Math.floor(rnd()*VALS.length)]:(rnd()<.5?12:null));
 for(const k of KEYS)if(rnd()<.4)ls.set(k,VALS[Math.floor(rnd()*VALS.length)]);
 const ls0=new Map(ls),idb0=new Map(idb);
 function Storage(){}Storage.prototype.setItem=function(k,v){ls.set(k,String(v))};Storage.prototype.getItem=function(k){return ls.has(k)?ls.get(k):null};Storage.prototype.removeItem=function(k){ls.delete(k)};
 Storage.prototype.key=function(i){return [...ls.keys()][i]};Object.defineProperty(Storage.prototype,'length',{get(){return ls.size}});
 const localStorage=new Storage();let reloads=0,persistCalls=0;const sess=new Map();
 const W={Storage,localStorage,sessionStorage:{getItem:k=>sess.has(k)?sess.get(k):null,setItem:(k,v)=>sess.set(k,String(v))},location:{reload:()=>reloads++},navigator:{storage:{persist:()=>{persistCalls++}}},
  indexedDB:{open(){const rq={};setTimeout(()=>{rq.result={createObjectStore(){}};rq.onupgradeneeded&&rq.onupgradeneeded();
    const db={transaction(name,mode){const tx={objectStore(){return{getAllKeys(){const r={result:[...idb.keys()]};return r},getAll(){return{result:[...idb.values()]}},put(v,k){idb.set(k,v);writes.push(['put',k,v])},delete(k){idb.delete(k);writes.push(['del',k])}}}};if(mode==='readonly')setTimeout(()=>tx.oncomplete&&tx.oncomplete(),0);return tx}};
    rq.result=db;rq.onsuccess&&rq.onsuccess()},0);return rq}},setTimeout,console};
 W.window=W;const ctx=vm.createContext(W);vm.runInContext(SRC,ctx);
 const n=await W.PERSIST_READY;
 const PRE=/^(legion|swl)/;
 // restauración esperada: claves con prefijo, valor texto en IDB, ausentes en localStorage
 const exp=new Map(ls0);let expN=0;for(const [k,v] of idb0)if(PRE.test(k)&&typeof v==='string'&&!ls0.has(k)){exp.set(k,v);expN++}
 chk('R1 #'+i+': restaura exactamente '+expN+' claves (devolvió '+n+')',n===expN);
 chk('R2 #'+i+': contenido final de localStorage = esperado',[...exp.keys()].every(k=>ls.get(k)===exp.get(k))&&ls.size===exp.size);
 chk('R3 #'+i+': nunca pisa una clave presente en localStorage',[...ls0].every(([k,v])=>ls.get(k)===v));
 chk('R4 #'+i+': no restaura claves sin prefijo ni valores no texto',[...idb0].every(([k,v])=>PRE.test(k)&&typeof v==='string'||!ls.has(k)||ls0.has(k)));
 chk('R5 #'+i+': recarga una sola vez si restauró algo ('+reloads+')',reloads===(expN>0?1:0));
 chk('R6 #'+i+': pide almacenamiento persistente',persistCalls===1);
 // lo que existe en localStorage (con prefijo) y falta en IDB se copia
 const missing=[...ls0.keys()].filter(k=>PRE.test(k)&&!idb0.has(k));
 chk('C1 #'+i+': copia a IDB las claves de localStorage ausentes en IDB',missing.every(k=>idb.get(k)===ls0.get(k)));
 // escrituras posteriores: setItem/removeItem reflejan solo claves con prefijo, en localStorage real
 for(let j=0;j<30;j++){const k=KEYS[Math.floor(rnd()*KEYS.length)],isPre=PRE.test(k);const before=idb.has(k)?idb.get(k):'__none__';
  if(rnd()<.6){const v=rnd()<.8?VALS[Math.floor(rnd()*VALS.length)]:12345;localStorage.setItem(k,v);chk('W1 #'+i+' set '+k,ls.get(k)===String(v)&&(isPre?idb.get(k)===String(v):(idb.has(k)?idb.get(k):'__none__')===before))}
  else{localStorage.removeItem(k);chk('W2 #'+i+' remove '+k,!ls.has(k)&&(isPre?!idb.has(k):(idb.has(k)?idb.get(k):'__none__')===before))}}
 // setItem sobre sessionStorage u otro Storage no se copia
 const other=new Storage();const nb=idb.size;other.setItem('legion_zz','1');chk('O1 #'+i+': otro Storage no se refleja en IDB',idb.size===nb&&!idb.has('legion_zz'))}
(async()=>{for(let i=0;i<150;i++)await run(i);
 // sin IndexedDB: el fallback termina (PERSIST_READY=0) sin lanzar
 {let ok=false;const W={Storage:function(){},localStorage:{},sessionStorage:{},location:{reload(){}},navigator:{},setTimeout,console};W.Storage.prototype.setItem=function(){};W.Storage.prototype.removeItem=function(){};W.window=W;const c=vm.createContext(W);try{vm.runInContext(SRC,c);ok=(await W.PERSIST_READY)===0}catch(e){}chk('F1 sin indexedDB: PERSIST_READY=0 sin lanzar',ok)}
 U.push('PERSIST_READY espera como máximo 2,5 s (temporizador) si IndexedDB no responde; no se simula iOS real ni el borrado de localStorage por inactividad');
 console.log('ORÁCULO 345 (persist.js: copia IDB y restauración): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length)})();
