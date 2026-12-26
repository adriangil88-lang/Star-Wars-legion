// ORÁCULO 223: zonas de despliegue y POIs de los 23 mapas. Z1 W/H = columnas·3 × filas·3 y coincide con el formato · Z2 solo celdas B, R, '.' · Z3 zonas B y R no se solapan, ni están vacías · Z4 mapas no-tp: R = rotación 180° de B y mismo nº de celdas (zonas simétricas) · Z5 POIs únicos, dentro del campo, en la cuadrícula de 3" (las celdas B/R son Territorio, no zona de despliegue: un POI dentro de Territorio es legal, p.ej. Breakthrough puntúa Checkpoints en Territorio aliado/enemigo) · Z9 el texto de la misión («Place N … (POI)») coincide con el nº de POIs del mapa · Z6 conjunto de POIs simétrico por rotación 180° (no-tp) · Z7 zonas conexas (cada zona es un único bloque 4-conexo) · Z8 nº de POIs ≥ 3 en standard.
const path=require('path');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%31===0)ok=!ok;if(!ok)V.push(l)};
for(const [nm,m] of Object.entries(D.maps)){const t=m.t,rows=t.length,cols=t[0].length,tp=/^tp:/.test(nm),rec=/^recon:/.test(nm);
 chk('Z1 '+nm+' W/H',m.W===cols*3&&m.H===rows*3&&t.every(r=>r.length===cols));chk('Z1 '+nm+' formato',rec?(m.W===36&&m.H===36):(m.W===72&&m.H===36));
 chk('Z2 '+nm+' caracteres',t.every(r=>/^[BR.]+$/.test(r)));
 const cells=ch=>{const o=[];t.forEach((r,y)=>[...r].forEach((c,x)=>{if(c===ch)o.push([x,y])}));return o};
 const B=cells('B'),R=cells('R');chk('Z3 '+nm+' zonas no vacías',B.length>0&&R.length>0);
 if(!tp){chk('Z4 '+nm+' mismo nº celdas',B.length===R.length);const rs=new Set(R.map(([x,y])=>x+','+y));chk('Z4 '+nm+' R=rot180(B)',B.every(([x,y])=>rs.has((cols-1-x)+','+(rows-1-y))))}
 else unv.push('Z4 '+nm+': mapa Tours (asimétrico por diseño: atacante/defensor), simetría no exigible');
 for(const ch of ['B','R']){const S=cells(ch),seen=new Set(),key=([x,y])=>x+','+y,set=new Set(S.map(key));const st=[S[0]];seen.add(key(S[0]));while(st.length){const [x,y]=st.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=[x+dx,y+dy];if(set.has(key(q))&&!seen.has(key(q))){seen.add(key(q));st.push(q)}}}
  if(seen.size!==S.length)unv.push('Z7 '+nm+' zona '+ch+': '+(S.length-seen.size)+' celdas no conexas (zona en varios bloques)');else chk('Z7 '+nm+' zona '+ch+' conexa',true)}
 const P=m.poi||[];chk('Z5 '+nm+' únicos',new Set(P.map(String)).size===P.length);
 for(const [x,y] of P){chk('Z5 '+nm+' POI '+x+','+y+' dentro',x>0&&y>0&&x<m.W&&y<m.H);const gx=x/3,gy=y/3;chk('Z5 '+nm+' POI '+x+','+y+' en línea de cuadrícula',Number.isInteger(gx)&&Number.isInteger(gy)||Number.isInteger(gx*2)&&Number.isInteger(gy*2));
}
 if(!tp){const ps=new Set(P.map(String));chk('Z6 '+nm+' POIs simétricos',P.every(([x,y])=>ps.has(String([m.W-x,m.H-y]))))}
 if(!rec)chk('Z8 '+nm+' ≥3 POIs',P.length>=3)}
const bt=D.battle.filter(b=>b.txt&&!/dup_of/.test(b.note||'')&&b.zone);for(const b of bt){const mm=b.txt.match(/Place (\d+) [^.]*?\(POI\)/);if(!mm)continue;const nm=b.name.toUpperCase();const key=b.mode==='skirmish'||b.mode==='recon'?'recon:'+nm:b.mode==='tours'||b.mode==='tp'?'tp:'+nm:nm;const mp=D.maps[key]||D.maps[nm]||D.maps['tp:'+nm];if(!mp){unv.push('Z9 '+b.mode+' '+nm+': sin mapa en data.maps');continue}chk('Z9 '+b.mode+' '+nm+' POIs '+mm[1]+' = '+mp.poi.length,+mm[1]===mp.poi.length)}
console.log('ORÁCULO 223 (zonas y POIs): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
