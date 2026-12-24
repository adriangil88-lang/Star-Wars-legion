// ORÁCULO 66 — modelos 3D/texturas/mapas del paquete offline vs bytes de models3d/ y referencias de map.json.
// Cada modelo M* citado en map.json (u/up/m/t) tiene .glb en disco y en el paquete (bytes idénticos); cada textura citada idem;
// todo archivo de models3d/{g,t,maps/*,mt,bespin,hangar} está en el índice con bytes idénticos (o mismo contenido que otro, dedup de mapas).
// MUT=missing|stale|ref rompe a propósito. LIST=1 imprime UNVERIFIED.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..','..'));
const M=JSON.parse(fs.readFileSync('models3d/map.json','utf8'));const ix=JSON.parse(fs.readFileSync('pack/idx2.json','utf8'));
const MUT=process.env.MUT||'';let n=0,v=0;const viol=[];const bad=(r,m)=>{v++;viol.push(r+': '+m)};
const cache={};const pk=f=>cache[f]||(cache[f]=fs.readFileSync('pack/'+f));
const chk=(p,rule)=>{n++;if(!fs.existsSync(p)){bad(rule+'-DISCO',p);return}
  let e=ix[p];if(MUT==='missing'&&rule==='GLB'&&!chk.m){chk.m=1;e=null}
  if(!e){bad(rule+'-PACK',p);return}
  const b=pk(e[0]);if(e[1]+e[2]>b.length){bad(rule+'-RANGO',p);return}
  let a=b.subarray(e[1],e[1]+e[2]);if(MUT==='stale'&&!chk.s){chk.s=1;a=Buffer.concat([a.subarray(0,a.length-1),Buffer.from([a[a.length-1]^1])])}
  n++;if(Buffer.compare(a,fs.readFileSync(p))!==0)bad(rule+'-DISTINTO',p)};
const ms=new Set();for(const k in M.u)for(const g of M.u[k])for(const i of g)ms.add(i);for(const k in M.up)for(const i of M.up[k])ms.add(i);
if(MUT==='ref')ms.add('M99999');
for(const i of Object.keys(M.m))ms.add(i);
const glbOk=p=>{n++;const b=fs.readFileSync(p);if(b.length<20||b.toString('latin1',0,4)!=='glTF'||b.readUInt32LE(8)!==b.length)bad('GLB-CABECERA',p)};
for(const i of [...ms].sort()){if(fs.existsSync('models3d/g/'+i+'.glb'))glbOk('models3d/g/'+i+'.glb');n++;if(!M.m[i])bad('MAP-SIN-MODELO',i);chk('models3d/g/'+i+'.glb','GLB')}
const ts=new Set();for(const i in M.t)for(const t of M.t[i])if(t)ts.add(t);
for(const t of [...ts].sort())chk('models3d/t/'+t+'.jpg','TEX');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const d of ['models3d/maps','models3d/mt','models3d/bespin','models3d/hangar'])if(fs.existsSync(d))for(const f of walk(d)){
  if(d==='models3d/maps'?/\.glb$|\/t_[^/]*\.jpg$/.test(f):/\.(glb|jpg|webp|png|bin)$/.test(f))chk(f,'EXTRA')}
for(const f of fs.readdirSync('models3d/t').filter(f=>/^G_.*\.jpg$/.test(f)))chk('models3d/t/'+f,'GTEX');
console.log('ORÁCULO 66 (modelos/mapas del paquete vs models3d/): '+n+' comprobaciones');
if(process.env.LIST)console.log('UNVERIFIED: el contenido interno de los .glb (mallas, escalas h/w/y0) no se valida contra la miniatura; los info.json de models3d/maps (la app no los carga, no van al paquete); texturas de models3d/t no citadas en map.json ni G_*');
if(v){viol.slice(0,25).forEach(x=>console.log('  '+x));console.log('VIOLACIONES '+v)}else console.log('SIN VIOLACIONES');
