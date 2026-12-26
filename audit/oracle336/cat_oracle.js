// Oráculo 336: catálogo de terreno Terrain.CAT contra los modelos 3D reales (models3d/g/S_*.glb): casco y altura vs caja del modelo
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../..');const T=require(R+'/js/terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];const U=[];
function chk(m,ok){N++;if(MUT&&N%11===0)ok=!ok;if(!ok)V.push(m)}
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const ar=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a/2)};
const convex=P=>{let s=0;for(let i=0;i<P.length;i++){const z=cr(P[i],P[(i+1)%P.length],P[(i+2)%P.length]);if(Math.abs(z)<1e-9)continue;if(s&&Math.sign(z)!==s)return false;s=Math.sign(z)}return true};
function glb(p){const b=fs.readFileSync(p);const l=b.readUInt32LE(12);return JSON.parse(b.slice(20,20+l).toString())}
let sumMax=0;
for(const c of T.CAT){
 chk(c.k+': campos básicos',typeof c.k==='string'&&typeof c.name==='string'&&['scatter','area','obstacle'].includes(c.type)&&['open','difficult','impassable'].includes(c.mv)&&['light','heavy','none'].includes(c.cover)&&c.h>0&&c.max>=0);
 chk(c.k+': casco convexo con área >0,5',convex(c.hull)&&ar(c.hull)>.5);
 const xs=c.hull.map(p=>p[0]),ys=c.hull.map(p=>p[1]);const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 chk(c.k+': casco centrado en el origen (±0,3")',Math.abs(cx)<.3&&Math.abs(cy)<.3);
 if(c.type==='area')chk(c.k+': el terreno de área no bloquea LOS (h pequeña ≤3")',c.h<=3);
 if(c.mv==='impassable')chk(c.k+': impasable es obstáculo',c.type==='obstacle');
 sumMax+=c.max;
 if(!c.model){U.push(c.k+': sin modelo 3D (pieza de mapa fijo o de dibujo propio)');continue}
 const f=R+'/models3d/g/'+c.model+'.glb';
 if(!fs.existsSync(f)){U.push(c.k+': '+c.model+'.glb no está en models3d/g (el modelo se dibuja con el casco)');continue}
 const j=glb(f);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 for(const me of j.meshes)for(const pr of me.primitives){const a=j.accessors[pr.attributes.POSITION];mn=mn.map((v,i)=>Math.min(v,a.min[i]));mx=mx.map((v,i)=>Math.max(v,a.max[i]))}
 const ex=mx.map((v,i)=>v-mn[i]);
 chk(c.k+': ancho del casco = ancho X del modelo ('+(Math.max(...xs)-Math.min(...xs)).toFixed(2)+' vs '+ex[0].toFixed(2)+')',Math.abs((Math.max(...xs)-Math.min(...xs))-ex[0])<.1);
 chk(c.k+': fondo del casco = ancho Z del modelo ('+(Math.max(...ys)-Math.min(...ys)).toFixed(2)+' vs '+ex[2].toFixed(2)+')',Math.abs((Math.max(...ys)-Math.min(...ys))-ex[2])<.4);
 chk(c.k+': altura h = extensión Y del modelo ('+c.h+' vs '+ex[1].toFixed(2)+')',Math.abs(c.h-ex[1])<.02);
 if(mn[1]<-.05)U.push(c.k+': el modelo tiene '+(-mn[1]).toFixed(2)+'" por debajo de y=0: h usa la extensión total del modelo ('+ex[1].toFixed(2)+'"), la parte visible sobre la mesa sería '+mx[1].toFixed(2)+'" si el modelo se apoya en y=0')}
chk('Suma de unidades máximas del catálogo ≥ MAX_PIECES ('+T.MAX_PIECES+') para poder llenar el mapa',sumMax>=T.MAX_PIECES);
chk('BESPIN: todas las claves existen en CAT_BY',T.BESPIN.every(b=>!!T.CAT_BY[b[0]]));
console.log('ORÁCULO 336 (catálogo de terreno vs modelos 3D): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  - '+u));
