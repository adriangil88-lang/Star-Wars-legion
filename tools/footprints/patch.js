const fs=require('fs');const F='/home/claude/x/app/js/maps.js';let s=fs.readFileSync(F,'utf8');
const i0=s.indexOf('const MAPS=')+11,i1=s.indexOf(';\nconst API=');const MAPS=JSON.parse(s.slice(i0,i1));
let tot={ex:0,kept:0,parts:0,verts:0,pieces:0};const log=[];
for(const k of Object.keys(MAPS)){const f='/tmp/fp/out_'+k+'.json';if(!fs.existsSync(f)){log.push('SIN '+k);continue}
 const d=JSON.parse(fs.readFileSync(f));const rep={};d.rep.forEach(r=>rep[r[0]]=r);const np=[];
 MAPS[k].p.forEach((p,i)=>{const r=d.res[i],rp=rep[i];tot.pieces++;
  if(r&&r.length&&rp[2]>=0.3){tot.ex++;for(const ring of r){const q=p.slice();q[7]=ring;np.push(q);tot.parts++;tot.verts+=ring.length}}
  else{tot.kept++;np.push(p);log.push(k+' conserva '+p[0]+' '+(rp?rp[2]:'-'))}});
 MAPS[k].p=np;MAPS[k].exact=true}
s=s.slice(0,i0)+JSON.stringify(MAPS)+s.slice(i1);
s=s.replace('p=[nombre,tipo,mov,cobertura,x,y,ang,hull_rel,h]','p=[nombre,tipo,mov,cobertura,x,y,ang,hull_rel,h]; hull_rel = huella EXACTA (malla del mod proyectada al suelo; una pieza con huecos u otras partes se reparte en varias entradas)');
fs.writeFileSync(F,s);console.log(JSON.stringify(tot));console.log(log.length,log.slice(0,40).join('\n'));
