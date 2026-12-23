// ORÁCULO 41 — baraja de batalla (D.battle) y las 1400 combinaciones (data/combos.csv).
// Fuentes independientes: OCR de las imágenes de las cartas (img/bN.webp → cards_ocr.json, ocr_cards.py), mapas D.maps y el propio CSV.
// Entorno para mutaciones: DATA (data.json), COMBOS (csv), OCR (json).
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr.json','utf8'));
const CSV=fs.readFileSync(process.env.COMBOS||R+'/data/combos.csv','utf8');
const EXTRA=+(process.env.EXTRA||3);let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'');
const B=D.battle;
// 1. estructura
const EXP={standard:{deployment:10,objective:10,condition:14},skirmish:{deployment:3,objective:3,condition:3},blitz:{deployment:8,objective:8,condition:8}};
ok(B.length===67,'D.battle debe tener 67 cartas: '+B.length);
B.forEach((b,i)=>{ok(b.i===i,'carta '+i+' con i='+b.i);ok(['standard','skirmish','blitz'].includes(b.mode),i+' modo '+b.mode);ok(['deployment','objective','condition'].includes(b.kind),i+' tipo '+b.kind);
 ok(typeof b.name==='string'&&b.name===b.name.toUpperCase()&&b.name.trim()===b.name&&b.name.length>3,i+' nombre raro «'+b.name+'»')});
for(const m in EXP)for(const k in EXP[m]){const c=B.filter(b=>b.mode===m&&b.kind===k);ok(c.length===EXP[m][k],m+' '+k+': '+c.length+' cartas (esperadas '+EXP[m][k]+')');ok(new Set(c.map(x=>x.name)).size===c.length,m+' '+k+': nombres repetidos')}
// orden: standard, skirmish, blitz; dentro: deployment, objective, condition (contiguos)
{let prev='';for(const b of B){const k=b.mode+'|'+b.kind;if(k!==prev){ok(!B.slice(0,b.i).some(x=>x.mode+'|'+x.kind===k),'grupo '+k+' no contiguo');prev=k}}}
// 2. imágenes
for(const b of B){const f=R+'/'+(b.img||'');if(b.mode==='blitz'){ok(!b.img&&!b.amg,b.i+': blitz con imagen');continue}
 ok(b.img===`img/b${b.i}.webp`,b.i+' img '+b.img);ok(fs.existsSync(f),b.i+' falta '+b.img);ok(b.amg===true&&!!b.amgSrc,b.i+' amg/amgSrc')}
// 3. texto de cada carta contra el OCR de su imagen
const words=s=>(s||'').toLowerCase().replace(/\[[^\]]*\]/g,' ').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2);
const VOC=new Set(words(JSON.stringify(JSON.parse(fs.readFileSync(R+'/data/rules.json','utf8')))));
const nums=s=>(String(s||'').replace(/\[[^\]]*\]/g,' ').match(/\b\d+\b/g)||[]);
for(const b of B){if(b.mode==='blitz'){ok(b.txt==null,b.i+': blitz con texto');continue}
 const o=OCR[b.i];ok(typeof o==='string'&&o.length>20,b.i+' sin OCR');if(typeof o!=='string')continue;
 // título
 {const head=norm(o.split('\n').slice(0,3).join(' '));const nm=norm(b.name);let hit=0;for(let k=0;k+3<=nm.length;k++)if(head.includes(nm.slice(k,k+3)))hit++;if(hit/(nm.length-2)<0.5)U.push('carta '+b.i+' '+b.name+': título ilegible en el OCR (se confía en el nombre de data.json y el nombre de archivo b'+b.i+'.webp)')}
 const dupm=/dup_of=(\d+)/.exec(b.note||'');
 if(dupm){// escaramuza: texto = el de la carta estándar; la imagen de la escaramuza debe decir lo mismo
  const s=B[+dupm[1]];ok(s&&s.mode==='standard'&&s.kind===b.kind&&s.name===b.name,b.i+' dup_of apunta a '+(s&&s.i)+' que no es la misma carta');
  const w1=new Set(words(OCR[b.i])),w2=words(OCR[s.i]);const rc=w2.filter(x=>w1.has(x)).length/w2.length;
  if(s.i!==undefined&&b.i>=34&&b.i<=39)ok(rc>=0.9,b.i+' imagen de escaramuza distinta de la estándar (coincidencia '+rc.toFixed(2)+')');
  else if(rc<0.9)U.push('carta '+b.i+' '+b.name+' (escaramuza): OCR de la imagen ilegible o distinto ('+rc.toFixed(2)+'); se acepta el dup_of');
  continue}
 const A=words(b.txt),W=new Set(words(o));ok(A.length>=10,b.i+' texto demasiado corto');
 const rec=A.filter(x=>W.has(x)).length/A.length;ok(rec>=0.84,b.i+' '+b.name+': el texto de data.json no está en la imagen (recall '+rec.toFixed(2)+'); faltan: '+A.filter(x=>!W.has(x)).slice(0,8).join(' '));
 // cada número del texto está en el OCR y viceversa (números de PV, rangos, fichas)
 {const on=new Set(nums(o));const tn=nums(b.txt);const hit=tn.filter(x=>on.has(x)||(x==='1'&&/[lI|!]/.test(o))).length;ok(!tn.length||hit/tn.length>=0.7,b.i+' '+b.name+': números del texto ('+tn.join(',')+') ausentes en la imagen: '+hit+'/'+tn.length);for(const x of tn)if(+x>=3&&!new RegExp('Range '+x+'\\b').test(b.txt))ok(on.has(x),b.i+' '+b.name+': el número '+x+' del texto no aparece en la imagen')}
 // palabras de la imagen ausentes del texto (precisión): OCR ruidoso, solo palabras largas
 const T=new Set(words(b.txt)),extra=[...new Set(words(o))].filter(x=>x.length>=6&&!T.has(x)&&!words(b.name).includes(x)&&!/^(copyright|lucasfilm|atomic|permission|granted)$/.test(x));
 const real=extra.filter(x=>VOC.has(x));ok(real.length===0,b.i+' '+b.name+': palabra de la imagen que el texto no tiene: '+real.join(' '));ok(extra.length<=EXTRA,b.i+' '+b.name+': la imagen tiene palabras largas que faltan en el texto: '+extra.join(' '));
 ok(!/[|_~{}<>]|\s{2,}/.test(b.txt),b.i+' marcas de OCR en el texto');ok(/[.)]$/.test(b.txt.trim()),b.i+' sin punto final');
 const secs=(b.txt.match(/(Setup|Scoring|Special Rules):/g)||[]);ok(new Set(secs).size===secs.length,b.i+' sección repetida');
 if(b.kind==='deployment')ok(/Setup:/.test(b.txt)&&/Scoring:/.test(b.txt),b.i+' despliegue sin Setup/Scoring');
 if(b.kind==='condition')ok(/^(Special Rules|Setup):/.test(b.txt),b.i+' ventaja debe empezar por Special Rules/Setup')}
// 4. número de puntos de interés del texto = POI del mapa
const NW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8};
for(const b of B.filter(x=>x.kind==='deployment'&&x.mode!=='blitz')){const src=/dup_of=(\d+)/.test(b.note||'')?B[+/dup_of=(\d+)/.exec(b.note)[1]]:b;
 const m=/Place (\w+) [^.]*?\(POI\)/.exec(src.txt);ok(!!m,b.i+' sin «Place N … (POI)»');const nWant=m&&(NW[m[1].toLowerCase()]||+m[1]);
 const mp=D.maps[b.mode==='standard'?b.name:'recon:'+b.name];ok(!!mp,b.i+' sin mapa');if(mp&&nWant)ok(mp.poi.length===nWant,b.i+' '+b.name+': el texto dice '+nWant+' POI y el mapa tiene '+mp.poi.length)}
// 5. zonas de despliegue (arte de la carta) coherentes con el mapa de territorios: misma partición salvo cambio de color
for(const b of B.filter(x=>x.mode==='standard'&&x.kind==='deployment')){const m=D.maps[b.name];if(!m||!b.zone)continue;
 ok(b.zone.length===6&&b.zone.every(r=>r.length===12),b.i+' zona no es 6×12');const Hc=m.t.length,Wc=m.t[0].length;let ag=0,sw=0,nn=0,mix=0;
 for(let y=0;y<6;y++)for(let x=0;x<12;x++){const z=b.zone[y][x];if(z===' ')continue;ok(/^[rb](h|l|s|c|ss|cc)?$/.test(z),b.i+' símbolo de zona raro «'+z+'»');const cell=m.t[Math.floor(y*Hc/6)][Math.floor(x*Wc/12)];if(cell==='.'){mix++;continue}nn++;((cell==='B'?'b':'r')===z[0])?ag++:sw++}
 ok(nn>=20&&(ag===0||sw===0),b.i+' '+b.name+': zona y mapa no coinciden ('+ag+' iguales, '+sw+' invertidas, '+mix+' fuera de territorio)')}
// 6. combos.csv
const rows=CSV.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);ok(rows[0]==='ID;Principal;Mapa;Secundario;Ventaja;Faccion de la ventaja;Archivo JSON','cabecera del CSV: '+rows[0]);
const C=rows.slice(1).map(l=>l.split(';'));ok(C.length===1400,'combos: '+C.length+' filas');
const find=(k,nm)=>B.find(b=>b.mode==='standard'&&b.kind===k&&norm(b.name)===norm(nm));
const FAC={'Galactic Empire':'EMPIRE','Rebel Alliance':'REBEL','Republic':'GAR','Separatist Alliance':'CIS'};
const seen=new Set(),per={};
C.forEach((r,i)=>{ok(r.length===7,'fila '+(i+2)+' con '+r.length+' columnas');ok(+r[0]===i+1,'ID '+r[0]+' fuera de orden (esperado '+(i+1)+')');
 ok(r[1]===r[2],r[0]+': Principal≠Mapa ('+r[1]+'/'+r[2]+')');
 const d=find('deployment',r[1]),o=find('objective',r[3]),c=find('condition',r[4]);ok(!!d,r[0]+' despliegue inexistente '+r[1]);ok(!!o,r[0]+' objetivo inexistente '+r[3]);ok(!!c,r[0]+' ventaja inexistente '+r[4]);
 const key=[r[1],r[3],r[4]].join('|');ok(!seen.has(key),r[0]+' combinación repetida '+key);seen.add(key);
 ok(r[6]===String(r[0]).padStart(4,'0')+'_'+r[1].replace(/[^A-Za-z]+/g,'_')+'.json',r[0]+' nombre de archivo '+r[6]);
 if(c){const m=/\[(Galactic Empire|Rebel Alliance|Republic|Separatist Alliance)\] Only/.exec(c.txt||'');const want=m?FAC[m[1]]:'Generica';ok(r[5]===want,r[0]+' '+r[4]+': facción '+r[5]+' pero la carta dice '+want)}
 per[r[1]]=(per[r[1]]||0)+1});
// producto cartesiano completo: 10 despliegues × 10 objetivos × 14 ventajas
const dep=B.filter(b=>b.mode==='standard'&&b.kind==='deployment'),obj=B.filter(b=>b.mode==='standard'&&b.kind==='objective'),con=B.filter(b=>b.mode==='standard'&&b.kind==='condition');
{const ks=new Set(C.map(r=>[norm(r[1]),norm(r[3]),norm(r[4])].join('|')));for(const d of dep)for(const o of obj)for(const c of con)ok(ks.has([norm(d.name),norm(o.name),norm(c.name)].join('|')),'falta la combinación '+d.name+'/'+o.name+'/'+c.name)}
for(const d of dep)ok(C.filter(r=>norm(r[1])===norm(d.name)).length===140,'despliegue '+d.name+' no tiene 140 combinaciones');
ok(C.filter(r=>r[5]==='Generica').length===6*100,'combinaciones genéricas ≠ 600');
U.push('cartas Blitz (43–66): sin imagen ni texto en data.json (no hay fuente); solo se verifica nombre, modo y zonas');
U.push('D.battle[].zone (arte de zonas): la app no lo usa; solo se verifica su partición frente al mapa de territorios (estándar), la de Escaramuza gira 90° y no se compara');
U.push('texto de las cartas: OCR de baja calidad en iconos ([Hit], [Range]…), se compara solo por palabras ≥3 letras y números');
U.push('que cada una de las 1400 combinaciones juegue una partida completa: lo hace js/combos.test.js (no se repite aquí)');
console.log('ORÁCULO 41 (baraja de batalla y combos.csv): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,40).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
