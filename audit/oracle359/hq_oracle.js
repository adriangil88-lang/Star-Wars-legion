// Oráculo 359: js/hq.js (texturas de máxima calidad: descarga por paquetes reanudable, caché, estado) con fetch/caches/localStorage simulados
const fs=require('fs'),path=require('path'),vm=require('vm');const SRC=fs.readFileSync(path.resolve(__dirname,'../../js/hq.js'),'utf8');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||359;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const RAW='https://raw.githubusercontent.com/adriangil88-lang/Star-Wars-legion/maxcalidad/hq/hq';
function env(o){
 const ls=new Map(o.ls||[]);const cache=new Map();const log={fetch:[],delays:[],persist:0,opened:[],cb:[]};
 const sbx={location:{href:'https://x.test/app/index.html'},URL,Response,Blob,setTimeout:(f,ms)=>{log.delays.push(ms);f();return 0},console,JSON,Promise,Object,Array};
 sbx.localStorage={getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>{if(o.lsThrow)throw new Error('q');ls.set(k,String(v))}};
 sbx.navigator=o.noStorage?{}:{storage:{persist(){log.persist++;return Promise.resolve(true)}}};
 sbx.caches=o.noCaches?undefined:{open:async n=>{log.opened.push(n);return{match:async u=>cache.has(u)?new Response(cache.get(u)):undefined,put:async(u,r)=>{cache.set(u,Buffer.from(await r.arrayBuffer()))}}}};
 let fails=Object.assign({},o.fails||{});
 sbx.fetch=async u=>{log.fetch.push(u);if(u==='models3d/hq.json')return{ok:true,json:async()=>o.ix};
  const m=/hq(\d+)\.bin$/.exec(u);const n=+m[1];if(fails[n]>0){fails[n]--;if(o.httpErr)return{ok:false,status:503};throw new Error('net')}
  return{ok:true,arrayBuffer:async()=>{const b=o.bins[n];return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}};
 sbx.window=sbx;sbx.URL=Object.assign(function(...a){return new URL(...a)},{createObjectURL:b=>'blob:'+b.size});sbx.URL.prototype=URL.prototype;
 vm.createContext(sbx);vm.runInContext(SRC,sbx);return{H:sbx.HQ,ls,cache,log,sbx}}
function mkIx(){const packs=ri(1,5),files={},bins={};for(let n=1;n<=packs;n++){const k=ri(1,4);let off=0,parts=[];for(let j=0;j<k;j++){const len=ri(1,60);const b=Buffer.alloc(len);for(let q=0;q<len;q++)b[q]=ri(0,255);parts.push(b);files['t/f'+n+'_'+j+'.jpg']=[n,off,len];off+=len}bins[n]=Buffer.concat(parts)}return{ix:{v:1,packs,files},bins}}
const key=p=>new URL('hq/'+p,'https://x.test/app/index.html').href;
(async()=>{
 for(let i=0;i<300;i++){
  const {ix,bins}=mkIx();const packs=ix.packs;const doneIn=[];for(let n=1;n<=packs;n++)if(rnd()<.3)doneIn.push(n);
  const failN=rnd()<.4?ri(1,packs):0,failCnt=failN?ri(1,6):0;const httpErr=rnd()<.5;
  const E=env({ix,bins,ls:doneIn.length?[['swl_hq_p',JSON.stringify(doneIn)]]:[],fails:failN?{[failN]:failCnt}:{},httpErr,noStorage:rnd()<.2});
  chk('S0 #'+i+' sin swl_hq: off y get=null',E.H.on()===false&&await E.H.get('t/a.jpg')===null);
  chk('S1 #'+i+' state inicial',JSON.stringify(E.H.state())===JSON.stringify({on:false,parts:doneIn.length}));
  const cb=[];let res,err=null;
  try{res=await E.H.download((a,b,t)=>cb.push([a,b,t]))}catch(e){err=e}
  const willFail=failN&&!doneIn.includes(failN)&&failCnt>=4;
  const todo=[];for(let n=1;n<=packs;n++)if(!doneIn.includes(n))todo.push(n);
  if(willFail){
   chk('D1 #'+i+' falla tras 4 intentos del paquete '+failN+' y lanza error',err&&(httpErr?/HTTP 503/.test(err.message):/net/.test(err.message)));
   const fetchedFail=E.log.fetch.filter(u=>u===RAW+failN+'.bin').length;chk('D2 #'+i+' exactamente 4 intentos',fetchedFail===4);
   const done=JSON.parse(E.ls.get('swl_hq_p')||'[]');const exDone=doneIn.concat(todo.filter(n=>n<failN)).sort((a,b)=>a-b);
   chk('D3 #'+i+' paquetes anteriores guardados, el fallido no ('+done+' vs '+exDone+')',JSON.stringify(done.slice().sort((a,b)=>a-b))===JSON.stringify(exDone));
   chk('D4 #'+i+' no marca swl_hq=1',E.ls.get('swl_hq')!=='1'&&E.H.on()===false);
   chk('D5 #'+i+' esperas 800/1600/2400/3200 entre intentos',JSON.stringify(E.log.delays)===JSON.stringify([800,1600,2400,3200]));
   // reanudar: sin fallos ya
   const E2=env({ix,bins,ls:[['swl_hq_p',E.ls.get('swl_hq_p')]],fails:{},cacheInit:null});
   const r2=await E2.H.download(()=>{});const fetched=E2.log.fetch.filter(u=>/\.bin$/.test(u)).map(u=>+/hq(\d+)\.bin$/.exec(u)[1]);
   chk('D6 #'+i+' al reanudar solo descarga los paquetes pendientes',JSON.stringify(fetched)===JSON.stringify(todo.filter(n=>n>=failN)));
  }else{
   chk('D7 #'+i+' termina y devuelve true',err===null&&res===true);
   const tries=failN&&!doneIn.includes(failN)?failCnt+1:1;
   chk('D8 #'+i+' un fetch del .bin por paquete pendiente (reintentos incluidos)',E.log.fetch.filter(u=>/\.bin$/.test(u)).length===todo.length-(failN&&!doneIn.includes(failN)?1:0)+(failN&&!doneIn.includes(failN)?tries:0));
   chk('D9 #'+i+' URL de descarga correcta',E.log.fetch.filter(u=>/\.bin$/.test(u)).every(u=>/^https:\/\/raw\.githubusercontent\.com\/adriangil88-lang\/Star-Wars-legion\/maxcalidad\/hq\/hq\d\.bin$/.test(u)));
   chk('D10 #'+i+' paquetes ya hechos no se piden',doneIn.every(n=>!E.log.fetch.includes(RAW+n+'.bin')));
   const exDelays=[];if(failN&&!doneIn.includes(failN))for(let t=0;t<failCnt;t++)exDelays.push(800*(t+1));chk('D11 #'+i+' esperas por reintento',JSON.stringify(E.log.delays)===JSON.stringify(exDelays));
   // contenido de caché
   let okc=true,cnt=0;for(const p in ix.files){const [n,o,l]=ix.files[p];if(doneIn.includes(n)){if(E.cache.has(key(p)))okc=false;continue}cnt++;const c=E.cache.get(key(p));if(!c||!c.equals(bins[n].subarray(o,o+l)))okc=false}
   chk('D12 #'+i+' cada archivo de los paquetes nuevos está en caché con sus bytes exactos',okc&&E.cache.size===cnt);
   chk('D13 #'+i+' swl_hq=1, todos los paquetes anotados, state on',E.ls.get('swl_hq')==='1'&&JSON.parse(E.ls.get('swl_hq_p')).slice().sort((a,b)=>a-b).join()===Array.from({length:packs},(_,k)=>k+1).join()&&E.H.state().on===true&&E.H.state().parts===packs);
   chk('D14 #'+i+' callback: (n-1,packs,"Paquete n/packs") por pendiente y final (packs,packs,"Listo")',JSON.stringify(cb)===JSON.stringify(todo.map(n=>[n-1,packs,'Paquete '+n+'/'+packs]).concat([[packs,packs,'Listo']])));
   chk('D15 #'+i+' persist() solo si existe navigator.storage',E.log.persist===(E.sbx.navigator.storage?1:0));
   chk('D16 #'+i+' caché con nombre swl-hq-v1',E.log.opened.every(n=>n==='swl-hq-v1'));
   // get con la caché llena
   const ps=Object.keys(ix.files).filter(p=>!doneIn.includes(ix.files[p][0]));if(ps.length){const p=ps[ri(0,ps.length-1)];const g=await E.H.get(p);chk('G1 #'+i+' get devuelve blob URL del tamaño del archivo',g==='blob:'+ix.files[p][2]);
    E.cache.delete(key(p));chk('G2 #'+i+' segunda llamada usa la memoria (aunque la caché haya cambiado)',await E.H.get(p)===g);
    chk('G3 #'+i+' archivo ausente en la caché ⇒ null',await E.H.get('t/noexiste.jpg')===null)}
   // sin Cache API: off
   const E3=env({ix,bins,ls:[['swl_hq','1']],noCaches:true});chk('G4 #'+i+' sin Cache API: on()=false y get=null',E3.H.on()===false&&await E3.H.get('t/x.jpg')===null);
  }
 }
 U.push('no cubierto: la descarga real desde la rama maxcalidad (red) y el uso de las URL en view3d.js/gallery3d.js');
 console.log('ORÁCULO 359 (hq.js: texturas de máxima calidad): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
})();
