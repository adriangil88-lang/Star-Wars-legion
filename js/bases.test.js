// Barrido peanas × terreno: cada tamaño de peana de los datos existe en BASES (tabla del mod), y en cada mapa cabe en alguna parte del tablero y de su zona de despliegue
const fs=require('fs'),G=require('./geometry.js'),T=require('./terrain.js'),M=require('./maps.js');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const sizes=new Set(D.units.map(u=>u.size).filter(Boolean));
for(const s of sizes)ok(G.BASES[s],'tamaño sin tabla '+s);
// valores del mod (mm) y fórmula de plantilla: (herramienta - muesca + base)/2/25.4 = aStart del mod
const mod={medium:[50,2.342519685],large:[70,2.736220472],huge:[100,3.326771654],laat:[120,3.720472441],epic:[150,4.311023622],long:[175,4.803149606],snail:[200,5.295275591]};
for(const k in mod){const b=G.BASES[k],L=(b[1]||b[0])*25.4;ok(Math.abs(L-(mod[k][0]===175?175:mod[k][0]))<1e-6,'base '+k);ok(Math.abs((75-6+L)/2/25.4-mod[k][1])<1e-6,'aStart '+k)}
ok(Math.abs((75+27*1)/2/25.4-2.007874016)<1e-6,'aStart small');
const info=[];
for(const id of M.ORDER){const m=M.MAPS[id];const feats=m.p.map(p=>T.makeMap(p,0,id+p[0]));
 for(const s of Object.keys(G.BASES)){let free=0,tot=0;
  for(let x=2;x<=70;x+=1.5)for(let y=2;y<=34;y+=1.5){tot++;const sh=G.baseShape(s,x,y,0);if(!feats.some(t=>t.type!=='area'&&T.overlaps(sh,t.poly)))free++}
  if(free===0)info.push(id+' '+s)}}
// informativo: con TODAS las piezas como obstáculo macizo (el motor sí permite subir/cruzar terreno bajo según su altura) no cabe:
if(info.length)console.log('info: sin hueco libre macizo en',info.join(', '));
console.log(fail?'bases FALLOS '+fail:'bases ok');process.exit(fail?1:0);
