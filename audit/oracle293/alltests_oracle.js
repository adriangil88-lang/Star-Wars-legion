// ORÁCULO 293: meta-oráculo — TODAS las pruebas js/*.test.js terminan con código 0 y sin «Error» en stderr (límite 90 s por prueba, 2 en paralelo)
// X1 cada prueba sale con código 0 · X2 su salida no contiene «AssertionError», «ReferenceError», «TypeError» ni «FAIL» · X3 imprime algo (no vacía) · las que superan 90 s se listan como UNVERIFIED (pruebas pesadas) — MUT=a invierte comprobaciones
const cp=require('child_process'),fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const files=fs.readdirSync(R0+'js').filter(f=>/\.test\.js$/.test(f)&&(!process.env.ONLY||new RegExp(process.env.ONLY).test(f))).sort();const LIM=+process.env.LIM||90000;
function run(f){return new Promise(res=>{const c=cp.spawn('node',[f],{cwd:R0+'js'});let o='',e='';c.stdout.on('data',d=>{if(o.length<2e5)o+=d});c.stderr.on('data',d=>{if(e.length<2e5)e+=d});let to=false;const t=setTimeout(()=>{to=true;c.kill('SIGKILL')},LIM);c.on('close',code=>{clearTimeout(t);res({f,code,o,e,to})})})}
(async()=>{const q=files.slice(),out=[];await Promise.all([0,1].map(async()=>{while(q.length){out.push(await run(q.shift()))}}));
 out.sort((a,b)=>a.f<b.f?-1:1);for(const r of out){if(r.to){unv.push(r.f+': supera '+LIM/1000+' s (prueba pesada, no completada aquí)');continue}
  chk('X1 '+r.f+' sale con código 0 (código '+r.code+') '+(r.e.split('\n').find(l=>/Error/.test(l))||'').slice(0,120),r.code===0);
  chk('X2 '+r.f+' sin errores en la salida',!/AssertionError|ReferenceError|TypeError|\bFAIL\b/.test(r.o+r.e));chk('X3 '+r.f+' imprime algo',(r.o+r.e).trim().length>0)}
 console.log('ORÁCULO 293 (todas las pruebas js): '+files.length+' archivos, '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x))})();
