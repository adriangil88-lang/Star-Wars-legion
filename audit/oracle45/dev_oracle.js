// ORÁCULO 45 — Developer Update (noviembre 2026): las 15 cartas del pack DOC61 1226_DevUpdateCards (img/dev_*.webp) frente a su ficha en data.json.upgrades
// (texto EN, restricción, armas, tipo, miniaturas, traducción ES, imagen asignada, estado de la nota «verify»). Env: DATA, OCR.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R0+'/data/data.json','utf8'));const O=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/dev_ocr.json','utf8'));
let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const words=s=>(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2);
const sq=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const IDS={0:'Ahsoka Tano, Jedi Padawan',9:'Boil',27:'Del Meeko',55:'Waxer',196:'Clone Captain Rex',285:'Echo, ARC Marksman',313:'Agent Kallus',379:'Fives',467:'Gideon Hask',504:'Yoda',505:'Frontal Assault',506:'Gas Grenades',507:'Eyes and Ears',508:'Veteran Operators',509:'Wookiee Battle Cries'};
ok(Object.keys(O).length===15&&fs.readdirSync(R0+'/img').filter(f=>/^dev_/.test(f)).length===15,'15 imágenes dev_* y 15 OCR');
for(const k of Object.keys(IDS)){const u=D.upgrades[+k];ok(u&&u.name===IDS[k],k+': mejora '+(u&&u.name)+' vs '+IDS[k]);if(!u)continue;
 ok(u.img==='img/dev_'+k+'.webp'||u.imgEn==='img/dev_'+k+'.webp','dev_'+k+' asignada a su mejora');
 ok(/1226_DevUpdateCards/.test(u.amgSrc||''),u.name+': amgSrc DevUpdate: '+u.amgSrc);
 const t=O[k].txt;const W=new Set(words(t));const E=words(u.txt);const rec=E.filter(x=>W.has(x)).length/Math.max(1,E.length);
 ok(rec>=0.8,u.name+': texto de datos vs carta (recall '+rec.toFixed(2)+'); faltan: '+E.filter(x=>!W.has(x)).join(' '));
 // palabras de la carta que no están en los datos (texto añadido/cambiado por la actualización)
 const Dw=new Set(E.concat(words(u.name),words(u.type),(u.weapons||[]).flatMap(w=>words(w.join(' '))),words(JSON.stringify(u.restr))));
 const extra=[...new Set(words(t))].filter(x=>!Dw.has(x)&&x.length>3);ok(extra.length<=8,u.name+': palabras de la carta ausentes en los datos: '+extra.join(' '));
 for(const num of (u.txt.match(/\b\d+\b/g)||[]))ok(/within Range \d/.test(u.txt)&&u.txt.indexOf('Range '+num)>=0&&!/Range/.test(t)||new RegExp('(^|[^0-9])'+num+'([^0-9]|$)').test(t)||(num==='1'&&/[|Il7]/.test(t)),u.name+': el número '+num+' del texto no aparece en la carta');
 ok(tri(t,u.name)>=0.8,u.name+': nombre no está en la carta');
 ok(!/(^|[^a-zé])(verify|sic)\b/i.test((u.note||'').replace(/verificad[oa]s?/gi,'')),u.name+': nota pendiente «'+u.note+'»');
 ok(u.txt_es&&u.txt_es.length>10,u.name+': traducción ES');
 if(O[k].pts)ok(+O[k].pts===u.points,u.name+': puntos '+u.points+' vs carta '+O[k].pts);else U.push(u.name+': puntos ('+u.points+') no legibles por OCR');
 for(const w of u.weapons||[]){const rm=/^(\d)-(\d)$/.exec(w[1]);if(rm&&!/[1-6]\s*[-–—]\s*[1-6]/.test(t.split('\n').slice(-12).join(' ')))U.push(u.name+': alcance '+w[1]+' no legible por OCR (revisado a ojo en Gideon y Del Meeko)');else if(rm)ok(new RegExp(rm[1]+'\\s*[-–—]\\s*'+rm[2]).test(t),u.name+': alcance '+w[1]+' del arma no aparece en la carta');else U.push(u.name+': alcance '+w[1]+' (icono)');const wn=sq(w[0]);ok(tri(t,w[0])>=0.7||(w[3]||'').split(/,\s*/).filter(Boolean).every(k=>tri(t,k.replace(/ \d+$/,''))>=0.8)&&(w[3]||w[1]),u.name+': arma «'+w[0]+'» no aparece en la carta (ni sus palabras clave)')}}
function tri(h,nd){const H=sq(h),N=sq(nd);if(N.length<4)return H.includes(N)?1:0;let c=0,t=0;for(let i=0;i+3<=N.length;i++){t++;if(H.includes(N.slice(i,i+3)))c++}return c/t}
U.push('dados de las armas (color y cantidad): iconos sin OCR; revisados a ojo en Ahsoka, Del Meeko y Gideon, no automatizados');U.push('rangos escritos como icono (Frontal Assault, Eyes and Ears, Rex): el OCR no lee el número del círculo');
console.log('ORÁCULO 45 (Developer Update nov-2026): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,60).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
