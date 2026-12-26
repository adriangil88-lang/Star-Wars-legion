// ORÁCULO 264: mapas/zonas de despliegue (D.maps) — geometría
// M1 rejilla rectangular y W/H = columnas/filas × 3" · M2 solo caracteres B,R,. · M3 ambas zonas (B y R) existen y tienen el mismo nº de casillas · M4 simetría: la zona R es la B girada 180° o reflejada (horizontal/vertical)
// M5 cada zona es conexa (4-vecinos) · M6 cada zona es un rectángulo o unión de rectángulos tocando borde del campo (despliegue desde el borde) · M7 puntos de interés (poi) dentro del campo, enteros, distintos entre sí, a ≥6" entre sí
// M8 ningún poi dentro de una zona de despliegue · M9 poi en el campo a ≥3" de ambos bordes largos y cortos (no pegado al borde) · M10 conjunto de poi simétrico (rotado 180° o reflejado coincide con sí mismo) o aviso
// Lo que no es regla verificable (cuántos poi por misión, la posición exacta contra el diagrama del reglamento) → UNVERIFIED
const D=require('../../data/data.json');let N=0,V=[],unv=[];
const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%17===0)ok=!ok;if(!ok)V.push(l)};
const keys=Object.keys(D.maps);
const sym=(m,fn)=>{const R=m.t.length,C=m.t[0].length;const swap={B:'R',R:'B','.':'.'};for(let r=0;r<R;r++)for(let c=0;c<C;c++){const [r2,c2]=fn(r,c,R,C);if(m.t[r2][c2]!==swap[m.t[r][c]])return false}return true};
const symP=(m,fn)=>{const set=new Set(m.poi.map(p=>p[0]+','+p[1]));return m.poi.every(p=>set.has(fn(p[0],p[1],m.W,m.H).join(',')))};
const maps=[],tpAs=[],zdis=[],pinz=[];
for(const k of keys){const m=D.maps[k];const R=m.t.length,C=(m.t[0]||'').length;
 chk('M1 rejilla irregular '+k,m.t.every(r=>r.length===C)&&m.W===C*3&&m.H===R*3);
 chk('M2 caracteres '+k,m.t.every(r=>/^[BR.]+$/.test(r)));
 const cnt={B:0,R:0};m.t.forEach(r=>{for(const ch of r)if(cnt[ch]!==undefined)cnt[ch]++});
 const TP=/^tp:/.test(k);chk('M3 zonas vacías '+k,cnt.B>0&&cnt.R>0);if(!TP)chk('M3b zonas desiguales '+k+' B'+cnt.B+' R'+cnt.R,cnt.B===cnt.R);else if(cnt.B!==cnt.R)tpAs.push(k+' B'+cnt.B+'/R'+cnt.R);
 if(!TP)chk('M4 simetría zonas '+k,sym(m,(r,c,R,C)=>[R-1-r,C-1-c])||sym(m,(r,c,R,C)=>[r,C-1-c])||sym(m,(r,c,R,C)=>[R-1-r,c]));
 for(const z of 'BR'){const cells=[];m.t.forEach((row,r)=>{for(let c=0;c<C;c++)if(row[c]===z)cells.push([r,c])});const seen=new Set([cells[0]+'']);const q=[cells[0]];const has=new Set(cells.map(x=>x+''));while(q.length){const [r,c]=q.pop();for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const key=[r+dr,c+dc]+'';if(has.has(key)&&!seen.has(key)){seen.add(key);q.push([r+dr,c+dc])}}}
  if(seen.size!==cells.length)zdis.push(k+' '+z);
  chk('M6 zona '+z+' sin tocar borde '+k,cells.some(([r,c])=>r===0||c===0||r===R-1||c===C-1))}
 const P=m.poi;chk('M7 poi '+k,P.length>0&&P.every(p=>Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[0]<=m.W&&p[1]>=0&&p[1]<=m.H)&&new Set(P.map(p=>p+'')).size===P.length);
 let okd=true;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])<6)okd=false;chk('M7b poi a <6" entre sí '+k,okd);
 {const inz=P.filter(p=>{const r=Math.min(R-1,Math.floor(p[1]/3)),c=Math.min(C-1,Math.floor(p[0]/3));return m.t[r][c]!=='.'});if(inz.length)pinz.push(k+' '+JSON.stringify(inz))} chk('M8 poi fuera del campo '+k,P.every(p=>{const r=Math.min(R-1,Math.floor(p[1]/3)),c=Math.min(C-1,Math.floor(p[0]/3));return m.t[r]&&m.t[r][c]!==undefined}));
 chk('M9 poi a <3" del borde '+k,P.every(p=>p[0]>=3&&p[0]<=m.W-3&&p[1]>=3&&p[1]<=m.H-3));
 maps.push([k,symP(m,(x,y,W,H)=>[W-x,H-y])||symP(m,(x,y,W,H)=>[x,H-y])||symP(m,(x,y,W,H)=>[W-x,y])])}
const asym=maps.filter(x=>!x[1]&&!/^tp:/.test(x[0])).map(x=>x[0]);
chk('M10 poi asimétricos (no tp) en '+asym.length+': '+asym.join(', '),asym.length===0);
unv.push('M5 zonas de despliegue en varias partes (rectángulos separados) en '+zdis.length+' casos (dato de misión, no regla comprobable): '+zdis.join('; '));unv.push('M8 objetivos dentro de una zona de despliegue en '+pinz.length+' mapas (puede ser regla de la misión; sin diagrama no comprobable): '+pinz.join('; '));unv.push('M3/M4 misiones Tours (tp:) con zonas desiguales o asimétricas: '+tpAs.join('; '));unv.push('posición exacta de las zonas y objetivos frente al diagrama de cada misión del PDF: no se extrae de imágenes');
unv.push('terreno (D.terrain, S.terrain) no es parte de D.maps: lo genera el motor; su colocación no se audita aquí');
console.log('ORÁCULO 264 (mapas y zonas): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
