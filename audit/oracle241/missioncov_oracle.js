// ORÁCULO 241: cobertura de misiones. M1 cada misión estándar de despliegue (10, la que puntúa) tiene función de puntuación `sel` en js/mission.js (clave exacta) · M2 cada clave `sel` normal corresponde a una misión estándar de data.battle y cada `tp:` a un turning_point de tours · M3 cada turning_point (10) tiene clave `tp:NOMBRE` y mapa (maps con 'tp:'+NOMBRE) · M4 cada misión estándar tiene texto "Scoring"/"Puntúa" y mapa en data.maps · M5 cada misión estándar/skirmish tiene texto y nombres únicos dentro de su modo y tipo (Blitz sin texto → UNVERIFIED) · M6 el nº de claves sel = 20.
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(R+'data/data.json'));const src=fs.readFileSync(R+'js/mission.js','utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
const i0=src.indexOf('const sel={'),i1=src.indexOf('const S_W=');const blk=src.slice(i0,i1);const keys=[];for(const line of blk.split('\n')){const m=line.match(/^\s*'((?:tp:)?[^']+)':\(c,p\)/);if(m)keys.push(m[1])}
chk('M6 claves sel = '+keys.length+' (esperado 20)',keys.length===20);
const std=D.battle.filter(b=>b.mode==='standard'&&b.kind==='deployment');chk('M0 misiones estándar de despliegue = 10',std.length===10);
const tps=D.tours.turning_points.map(t=>t.name.toUpperCase());
const mapKeys=Array.isArray(D.maps)?D.maps.map(m=>m.name||m.n||m.key):Object.keys(D.maps);
for(const b of std){chk('M1 «'+b.name+'» sin función sel',keys.includes(b.name));chk('M4 «'+b.name+'» sin texto de puntuación',/scor/i.test(b.txt||''));chk('M4 «'+b.name+'» sin mapa en data.maps',mapKeys.some(k=>String(k).toUpperCase()===b.name))}
for(const k of keys){if(k.startsWith('tp:'))chk('M2 '+k+' sin turning_point',tps.includes(k.slice(3)));else chk('M2 '+k+' sin misión estándar',std.some(b=>b.name===k))}
for(const t of tps){chk('M3 turning_point «'+t+'» sin clave sel',keys.includes('tp:'+t));chk('M3 turning_point «'+t+'» sin mapa tp:',mapKeys.some(k=>String(k).toUpperCase()==='TP:'+t))}
const blz=[];for(const mode of ['standard','blitz','skirmish'])for(const kind of ['deployment','objective','condition']){const L=D.battle.filter(b=>b.mode===mode&&b.kind===kind);const nm=L.map(b=>b.name);chk('M5 '+mode+'/'+kind+' nombres únicos',new Set(nm).size===nm.length);for(const b of L){if(mode==='blitz'){if(!b.txt)blz.push(b.name);continue}chk('M5 '+b.name+' sin texto',(b.txt||'').length>20)}}
unv.push('M8 '+blz.length+' misiones/condiciones Blitz sin texto de reglas en data.json (no existen en los PDFs AMG disponibles; solo la rejilla de despliegue): '+blz.join(', '));
unv.push('M7 solo se verifica la cobertura (existencia y mapeo) de la puntuación; los valores de VP ya los audita main_audit.js frase a frase; mapas: '+mapKeys.length+' entradas');
console.log('ORÁCULO 241 (cobertura de misiones): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
