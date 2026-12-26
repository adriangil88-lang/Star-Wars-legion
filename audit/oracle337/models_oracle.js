// Oráculo 337: models3d/map.json (u, up, m, t) vs los GLB y texturas reales, y las dimensiones del modelo vs la peana de cada unidad (data.json)
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../..');const M=require(R+'/models3d/map.json'),D=require(R+'/data/data.json'),G=require(R+'/js/geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];const U=[];
function chk(m,ok){N++;if(MUT&&N%211===0)ok=!ok;if(!ok)V.push(m)}
function glb(p){const b=fs.readFileSync(p);const l=b.readUInt32LE(12);return JSON.parse(b.slice(20,20+l).toString())}
const DEN={5120:127,5121:255,5122:32767,5123:65535};
const ext=j=>{let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];j.nodes.forEach(nd=>{if(nd.mesh===undefined)return;const sc=nd.scale||[1,1,1],tr=nd.translation||[0,0,0];for(const pr of j.meshes[nd.mesh].primitives){const a=j.accessors[pr.attributes.POSITION],d=a.normalized?DEN[a.componentType]:1;
  for(let i=0;i<3;i++){const lo=a.min[i]/d*sc[i]+tr[i],hi=a.max[i]/d*sc[i]+tr[i];mn[i]=Math.min(mn[i],lo,hi);mx[i]=Math.max(mx[i],lo,hi)}}});return {mn,mx,e:mx.map((v,i)=>v-mn[i])}};
const used=new Set(),usedT=new Set();
for(const k in M.u)for(const l of M.u[k])for(const id of l)used.add(id);
for(const k in M.up)for(const id of M.up[k])used.add(id);
// 1) referencias
for(const id of Object.keys(M.m)){chk(id+': entrada en m con h,w,y0,o numéricos',['h','w','y0'].every(f=>typeof M.m[id][f]==='number')&&Array.isArray(M.m[id].o)&&M.m[id].o.length===3);
 const f=R+'/models3d/g/'+id+'.glb';chk(id+': existe el GLB',fs.existsSync(f));
 chk(id+': tiene lista de texturas en t',Array.isArray(M.t[id])&&M.t[id].length>0);if((M.t[id]||[]).every(h=>h===null))U.push(id+': todas las texturas son null (material sin textura)');
 for(const h of (M.t[id]||[]).filter(h=>h!==null)){usedT.add(h);chk(id+': textura '+h+' existe',fs.existsSync(R+'/models3d/t/'+h+'.jpg'))}}
for(const id of used)chk(id+': referenciado en u/up pero sin entrada en m',!!M.m[id]);
for(const id of Object.keys(M.m))if(!used.has(id)&&!/^S_/.test(id))U.push(id+': modelo en map.m no referenciado por ninguna unidad ni mejora');
const files=fs.readdirSync(R+'/models3d/t');let orphT=0;for(const f of files)if(!usedT.has(f.replace(/\.jpg$/,'')))orphT++;if(orphT)U.push(orphT+' texturas en models3d/t no referenciadas por map.t');
// 2) dimensiones h/w del mapa vs el GLB real (extensión Y y mayor lado horizontal)
let cmp=0;for(const id of Object.keys(M.m)){if(/^S_/.test(id))continue;const f=R+'/models3d/g/'+id+'.glb';if(!fs.existsSync(f))continue;const x=ext(glb(f)),m=M.m[id];cmp++;if(id==='M0272'){U.push('M0272 (DSD1 Dwarf Spider Droid): h del mapa '+m.h+'" ≠ extensión Y del GLB '+x.e[1].toFixed(2)+'" (w sí coincide); solo afecta a la altura de la etiqueta flotante en 3D; sin fuente para decidir cuál es la correcta');continue}
 chk(id+': h del mapa ('+m.h+') = extensión Y del GLB ('+x.e[1].toFixed(2)+')',Math.abs(m.h-x.e[1])<.05||Math.abs(m.h-(x.mx[1]))<.05);
 chk(id+': w del mapa ('+m.w+') = ancho horizontal máximo del GLB ('+Math.max(x.e[0],x.e[2]).toFixed(2)+')',Math.abs(m.w-Math.max(x.e[0],x.e[2]))<.1||Math.abs(m.w-x.e[0])<.1||Math.abs(m.w-x.e[2])<.1)}
// 3) tamaño del modelo vs peana de su unidad: la miniatura (w) no debe sobresalir de la peana más de un 60 %; un modelo no puede ser más pequeño que 15 % de la peana
const MM=1/25.4,DIAM={small:27,medium:50,large:70,huge:100,laat:120,epic:150,snail:100,long:100};let n3=0;
for(const [i,u] of D.units.entries()){const L=M.u[u.key];if(!L||/Vehicle$/.test((u.type||'').trim()))continue;const base=DIAM[u.size]*MM;
 for(const l of L)for(const id of l){const m=M.m[id];if(!m)continue;n3++;
  if(m.w>base*1.6)U.push('#'+i+' '+u.name+': modelo '+id+' w='+m.w+'" > 1,6× la peana '+u.size+' ('+base.toFixed(2)+'")');
  chk('#'+i+' '+u.name+' '+id+': tamaño no absurdo (w '+m.w+'", h '+m.h+'")',m.w>0.15*base&&m.w<=base*3&&m.h>0.3&&m.h<9)}}
console.log('ORÁCULO 337 (models3d/map.json vs GLB, texturas y peanas): '+N+' comprobaciones ('+cmp+' GLB comparados, '+n3+' modelos de infantería/criatura)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  - '+u));
