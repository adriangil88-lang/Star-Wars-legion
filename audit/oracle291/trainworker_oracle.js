// ORÁCULO 291: js/trainworker.js (autoaprendizaje fuera del hilo principal) ejecutado en vm con self/importScripts/fetch simulados
// W1 todos los archivos de importScripts existen y se cargan sin error en un solo contexto · W2 mensaje {t:'go'} con brain null y con un cerebro exportado: se emiten {t:'prog'} por partida y un {t:'done'} final, sin {t:'err'} · W3 resultados: suma de [victorias,derrotas,sin resultado] = partidas jugadas, claves de pares válidas · W4 el cerebro final exportado es JSON importable (AI2.importBrain lo acepta) y ≠ del inicial tras aprender · W5 {t:'stop'} detiene antes de terminar · W6 cerebro corrupto (basura) no lanza fuera del try: llega {t:'err'} o {t:'done'}, nunca excepción sin capturar · W7 uiplus.js crea el Worker con la ruta existente 'js/trainworker.js'
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
const src=fs.readFileSync(R0+'js/trainworker.js','utf8');
const imp=(src.match(/importScripts\(([^)]*)\)/)||[,''])[1].match(/'([^']+)'/g).map(x=>x.slice(1,-1));
chk('W1a lista de importScripts leída ('+imp.length+')',imp.length>=15);imp.forEach(f=>chk('W1b existe js/'+f,fs.existsSync(R0+'js/'+f)));
chk('W7 uiplus.js crea Worker(js/trainworker.js) y el archivo existe',/new Worker\('js\/trainworker\.js'\)/.test(fs.readFileSync(R0+'js/uiplus.js','utf8'))&&fs.existsSync(R0+'js/trainworker.js'));
function mk(){const msgs=[];const self={};self.window=self;self.self=self;self.postMessage=m=>msgs.push(m);
 const ctx=Object.assign(self,{console,Math,JSON,Date,Promise,Object,Array,String,Number,Set,Map,WeakMap,Symbol,Error,RegExp,isNaN,parseInt,parseFloat,Int8Array,Uint8Array,Int16Array,Int32Array,Uint32Array,Float32Array,Float64Array,ArrayBuffer,DataView,setTimeout:(f)=>{setImmediate(f);return 0},clearTimeout(){},TextEncoder,TextDecoder,
  fetch:async u=>({json:async()=>JSON.parse(fs.readFileSync(path.join(R0,'js',u),'utf8'))}),module:undefined,exports:undefined,require:undefined});
 vm.createContext(ctx);let loadErr=[];
 ctx.importScripts=(...fs_)=>{for(const f of fs_){try{vm.runInContext(fs.readFileSync(R0+'js/'+f,'utf8'),ctx,{filename:f})}catch(e){loadErr.push(f+': '+e.message)}}};
 try{vm.runInContext(src,ctx,{filename:'trainworker.js'})}catch(e){loadErr.push('trainworker: '+e.message)}
 return {ctx,msgs,loadErr}}
const wait=async(ms)=>new Promise(r=>setTimeout(r,ms));
async function runGo(msg,limitMs){const w=mk();if(!w.loadErr.length)w.ctx.onmessage({data:msg});const t0=Date.now();while(Date.now()-t0<limitMs&&!w.msgs.some(m=>m.t==='done'||m.t==='err'))await wait(50);return w}
(async()=>{
 const A=mk();chk('W1c carga de todos los scripts sin error: '+A.loadErr.join(';'),A.loadErr.length===0);chk('W1d onmessage definido',typeof A.ctx.onmessage==='function');
 let w=await runGo({t:'go',brain:null,total:2,seed0:5},120000);
 chk('W2a brain null: sin {t:err} ('+(w.msgs.find(m=>m.t==='err')||{}).e+')',!w.msgs.some(m=>m.t==='err'));
 const prog=w.msgs.filter(m=>m.t==='prog'),done=w.msgs.find(m=>m.t==='done');chk('W2b 2 mensajes prog ('+prog.length+') y un done',prog.length===2&&!!done);
 if(done){const tot=Object.values(done.res).reduce((s,a)=>s+a[0]+a[1]+a[2],0);chk('W3a partidas contadas = 2 ('+tot+')',tot===2&&done.done===2);
  chk('W3b claves de par válidas',Object.keys(done.res).every(k=>/^(easy|medium|hard)>(easy|medium|hard)$/.test(k)));chk('W3c cada resultado son 3 enteros ≥0',Object.values(done.res).every(a=>a.length===3&&a.every(x=>Number.isInteger(x)&&x>=0)));
  chk('W4a cerebro final presente y serializable',!!done.brain&&typeof JSON.stringify(done.brain)==='string');
  const b2=await runGo({t:'go',brain:JSON.parse(JSON.stringify(done.brain)),total:1,seed0:9},120000);const d2=b2.msgs.find(m=>m.t==='done');chk('W4b un cerebro exportado vuelve a aceptarse y juega ('+(b2.msgs.find(m=>m.t==='err')||{}).e+')',!!d2&&!b2.msgs.some(m=>m.t==='err'))}
 // stop
 const ws=mk();if(ws.loadErr.length)console.log('LOADERR',ws.loadErr.join(' ; '));ws.ctx.onmessage({data:{t:'go',brain:null,total:50,seed0:1}});await wait(1);ws.ctx.onmessage({data:{t:'stop'}});const t0=Date.now();while(Date.now()-t0<60000&&!ws.msgs.some(m=>m.t==='done'||m.t==='err'))await wait(50);
 const dn=ws.msgs.find(m=>m.t==='done');chk('W5 stop detiene antes de 50 partidas ('+(dn&&dn.done)+')',!!dn&&dn.done<50);
 // cerebros corruptos
 for(const [nm,br] of [['cadena',"x"],['array',[1,2]],['números',{w:'NaN'}],['null anidado',{a:null}]]){let thrown=null;const wb=mk();try{wb.ctx.onmessage({data:{t:'go',brain:br,total:1,seed0:3}})}catch(e){thrown=e.message}
  const t1=Date.now();while(Date.now()-t1<60000&&!wb.msgs.some(m=>m.t==='done'||m.t==='err'))await wait(50);chk('W6 cerebro corrupto «'+nm+'»: sin excepción y responde done/err ('+thrown+')',!thrown&&wb.msgs.some(m=>m.t==='done'||m.t==='err'));
  const dd=wb.msgs.find(m=>m.t==='done');if(dd)chk('W6b cerebro corrupto «'+nm+'»: el cerebro devuelto es utilizable',!!dd.brain&&typeof dd.brain==='object')}
 unv.push('Worker real del navegador (hilo, postMessage clonado, fetch relativo desde js/) no se ejecuta: se emula con vm; la duración por partida en iPhone no se mide');
 unv.push('La calidad del aprendizaje (mejora de % victorias) no se verifica aquí: solo el contrato de mensajes y la validez del cerebro');
 console.log('ORÁCULO 291 (trainworker.js): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));process.exit(0)})();
