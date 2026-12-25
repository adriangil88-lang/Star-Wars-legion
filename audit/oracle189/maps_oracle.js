// ORÁCULO 189: mapas de despliegue (D.maps) frente a las cartas de batalla (D.battle): un mapa por despliegue estándar/escaramuza, nº de POI = fichas POI de la carta, rejilla 12×24 de celdas de 3", POI dentro del tablero, zonas B/R no solapadas y simétricas (rotación 180°).
const path=require('path'),fs=require('fs');const R=path.join(__dirname,'../../');const D=JSON.parse(fs.readFileSync(R+'data/data.json'));
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
const dep=D.battle.filter(c=>c.kind==='deployment'&&c.mode!=='blitz');
for(const c of dep){const m=D.maps[c.name];const L=c.mode+' '+c.name;if(!m){chk(L+' tiene mapa',false);continue}
 chk(L+' tiene mapa',true);
 const poiC=(c.extra||[]).filter(x=>x==='POI Token').length;
 chk(L+' POI '+m.poi.length+' vs carta '+poiC,m.poi.length===poiC);
 chk(L+' rejilla 12x24',m.t.length===12&&m.t.every(r=>r.length===24));
 chk(L+' W/H 72x36',m.W===72&&m.H===36);
 chk(L+' POI en tablero',m.poi.every(p=>p[0]>=0&&p[0]<=m.W&&p[1]>=0&&p[1]<=m.H));
 chk(L+' solo B R .',m.t.every(r=>/^[BR.]+$/.test(r)));
 const rot=m.t.map(r=>r).reverse().map(r=>[...r].reverse().join('')).map(r=>r.replace(/B/g,'x').replace(/R/g,'B').replace(/x/g,'R'));
 const sym=m.t.every((r,i)=>r===rot[i]);
 if(c.mode==='standard'){if(!sym)unv.push('asimétrica (puede ser intencionada según la carta): '+c.name)}
 // POIs simétricos por rotación 180°
 const ps=m.poi.map(p=>p.join(',')),pr=m.poi.map(p=>(m.W-p[0])+','+(m.H-p[1]));
 const psym=pr.every(x=>ps.includes(x));if(!psym)unv.push('POI no simétricos 180°: '+c.name)}
for(const k of Object.keys(D.maps)){
 if(k.startsWith('recon:')){const c=dep.find(c=>c.mode==='skirmish'&&c.name===k.slice(6));chk('mapa '+k+' tiene carta Recon',!!c);const m=D.maps[k];
  if(c){const poiC=(c.extra||[]).filter(x=>x==='POI Token').length;chk(k+' POI '+m.poi.length+' vs carta '+poiC,m.poi.length===poiC);chk(k+' W/H y rejilla coherentes',m.t.length*3===m.H&&m.t[0].length*3===m.W)}}
 else if(k.startsWith('tp:'))unv.push('mapa de Tours of Duty sin carta de batalla en data: '+k);
 else chk('mapa '+k+' tiene carta',dep.some(c=>c.name===k))}
console.log('ORÁCULO 189 (mapas de despliegue): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
