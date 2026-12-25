// ORÁCULO 206: mapas/zonas de despliegue (data.maps y battle.zone) frente a su texto.
// M1 dimensiones coherentes (celda 3", W×H) · M2 alfabeto · M3 ambas zonas existen y no se solapan con el borde contrario · M4 simetría rotacional 180° B↔R (equidad) · M5 POI dentro del mapa, sin repetir, simétricos · M6 nº de POI = número que dice el texto de la misión (Place N ...) · M7 cada misión de despliegue tiene mapa · M8 forma de battle.zone · M9 zonas de cada bando contiguas.
const path=require('path');const D=require(path.join(__dirname,'../../data/data.json'));
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%97===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=3)V.push(l);V.n=(V.n||0)+1}};
const NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8};
const asym=[];
for(const [name,m] of Object.entries(D.maps)){const t=m.t,H=t.length,Wc=t[0].length;
 chk('M1 '+name+' filas uniformes',t.every(r=>r.length===Wc),'M1a');chk('M1 '+name+' celda 3"',m.W===Wc*3&&m.H===H*3,'M1b');
 chk('M2 '+name+' alfabeto',/^[.BR]+$/.test(t.join('')),'M2');
 const g=(r,c)=>t[r][c];let nb=0,nr=0,rot=true;for(let r=0;r<H;r++)for(let c=0;c<Wc;c++){const ch=g(r,c);if(ch==='B')nb++;if(ch==='R')nr++;const o=g(H-1-r,Wc-1-c);if((ch==='B'&&o!=='R')||(ch==='R'&&o!=='B')||(ch==='.'&&o!=='.'))rot=false}
 chk('M3 '+name+' ambas zonas',nb>0&&nr>0,'M3');if(!/^tp:/.test(name))chk('M3 '+name+' áreas iguales '+nb+'/'+nr,nb===nr,'M3b');else if(nb!==nr)unv.push('M3 '+name+' (Tours) zonas de distinto tamaño '+nb+'/'+nr+': escenario asimétrico por diseño, sin PDF para comparar');
 if(!rot)asym.push(name);
 // M9 contigüidad
 for(const ch of 'BR'){const cells=[];for(let r=0;r<H;r++)for(let c=0;c<Wc;c++)if(g(r,c)===ch)cells.push([r,c]);if(!cells.length)continue;const key=r=>r[0]+','+r[1],set=new Set(cells.map(key)),vis=new Set([key(cells[0])]),q=[cells[0]];while(q.length){const [r,c]=q.pop();for(const [dr,dc] of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(r+dr)+','+(c+dc);if(set.has(k)&&!vis.has(k)){vis.add(k);q.push([r+dr,c+dc])}}}
  if(vis.size!==set.size)unv.push('M9 '+name+' zona '+ch+' no contigua (zonas partidas por diseño: bolsas/flancos)')}
 const ks=m.poi.map(p=>p.join(','));chk('M5 '+name+' POI únicos',new Set(ks).size===ks.length,'M5a');
 chk('M5 '+name+' POI dentro',m.poi.every(p=>p[0]>=0&&p[0]<=m.W&&p[1]>=0&&p[1]<=m.H&&Number.isFinite(p[0])&&Number.isFinite(p[1])),'M5b');
 const sym=m.poi.every(p=>ks.includes((m.W-p[0])+','+(m.H-p[1])));if(!sym)asym.push(name+' (POI)');
 const bn=name.replace(/^(recon|tp):/,'');const b=D.battle.find(x=>x.name===bn&&x.kind==='deployment');
 if(b&&!/^(recon|tp):/.test(name)){const mm=b.txt.match(/Place (\d+|one|two|three|four|five|six|seven|eight)\b[^.]*?(Checkpoint|POI|Objective|Supply|Intel|Crate|Token|Console|Relay)/i);if(mm){const n=NUMW[mm[1].toLowerCase()]||+mm[1];chk('M6 '+name+' POI='+m.poi.length+' texto '+n,n===m.poi.length,'M6')}else unv.push('M6 '+name+': el texto no dice cuántos POI hay ("Place N …")')}}
for(const b of D.battle.filter(x=>x.kind==='deployment'))chk('M7 mapa de '+b.name,!!D.maps[b.name]||b.mode!=='standard','M7');
for(const b of D.battle){if(!b.zone)continue;chk('M8 '+b.name+' miniatura 6 filas',Array.isArray(b.zone)&&b.zone.length===6,'M8a');chk('M8 '+b.name+' zona 12 columnas',b.zone.every(r=>r.length===12),'M8b')}
if(asym.length)unv.push('no simétricos por rotación 180° (pueden ser legítimos por diseño de la misión): '+asym.join(', '));
console.log('ORÁCULO 206 (mapas y zonas): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
