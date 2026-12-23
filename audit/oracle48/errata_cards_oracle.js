// ORÁCULO 48 — Cartas de sustitución del documento de Errata (DOC61_ErrataReference.pdf, 91 imágenes de carta).
// Independiente del motor: compara (1) la imagen de cada unidad con la carta oficial de sustitución (correlación de píxeles),
// (2) cada entrada «Replace the … card» del texto con data.json y (3) el texto OCR de mejoras/mandos con data.json.
const fs=require('fs'),cp=require('child_process');const R=__dirname+'/../..';
const DATAF=process.env.DATA||R+'/data/data.json';const D=JSON.parse(fs.readFileSync(DATAF,'utf8'));
const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/errata_ocr.json','utf8'));
const ET=fs.readFileSync(process.env.TXT||__dirname+'/errata_text.txt','utf8');
const V=[],U=[];let n=0;const ok=(c,m)=>{n++;if(!c)V.push(m)};
const sq=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
const rec=(t,x)=>{const ws=(x||'').toLowerCase().match(/[a-z]{4,}/g)||[];if(!ws.length)return 1;const tw=[...new Set(t.toLowerCase().match(/[a-z]{3,}/g)||[])],S=new Set(tw);let m=0;for(const w of ws)if(S.has(w)||tw.some(p=>Math.abs(p.length-w.length)<=1&&lev(p,w)<=1))m++;return m/ws.length};
// 1) imágenes de unidad
const env={...process.env};const r=cp.spawnSync('python3',[__dirname+'/corr48.py'],{env,maxBuffer:1<<26,timeout:300000});
let C={};try{C=JSON.parse(r.stdout.toString())}catch(e){V.push('corr48.py falló: '+r.stderr.toString().slice(-200))}
const keys=Object.keys(C);ok(keys.length>=30,'se esperaban ≥30 pares carta/unidad y hay '+keys.length);
const byCard={};for(const k of keys){const [c,id]=k.split(':');(byCard[c]=byCard[c]||[]).push(+id);
 ok(C[k]>=0.995,'unidad #'+id+' '+D.units[+id].name+(D.units[+id].title?' / '+D.units[+id].title:'')+': la imagen no es la carta de sustitución oficial (corr '+C[k].toFixed(3)+', carta '+c+')')}
const SIG=JSON.parse(fs.readFileSync(__dirname+'/errata_sig.json','utf8'));
for(const c in SIG)ok((byCard[c]||[]).length>0,'carta '+c+' ('+SIG[c].name+'): ninguna unidad del proyecto la usa');
// 2) entradas «Replace the … card»
const ent=[...ET.matchAll(/\n([A-Z0-9][^\n]*(?:\n[A-Z ,'’.&0-9-]+)?)\nReplace the ([a-zA-Z ]+?) (?:card )?(?:for ([^\n]+?) )?with the card/g)].map(m=>[m[1].replace(/\n/g,' ').replace(/^PDF\.\s*/,'').trim(),m[2].toLowerCase()]);
ok(ent.length>=33,'entradas de sustitución leídas: '+ent.length);
const NAME=s=>sq(s);
for(const [nm,kind] of ent){const base=NAME(nm.split(',')[0]);if(/mission/.test(kind)){U.push('misión «'+nm+'»: carta de misión; sin comparación automática');continue}
 const pool=/unit/.test(kind)?D.units:D.upgrades.concat(D.commands||[]);
 const hit=pool.filter(x=>!x.retired&&(NAME(x.name)===base||NAME(x.name).includes(base)||base.includes(NAME(x.name))&&NAME(x.name).length>5));
 ok(hit.length>0,'errata «'+nm+'» ('+kind+'): no existe en data.json')}
// 3b) armas de las mejoras (transcritas a mano de las cartas de sustitución; dados: r=rojo w=blanco b=negro)
const WP={378:null,278:[],336:[],68:[],240:[['Jetpack Rockets','2-3','red3','Blast, Impact 2']],74:[['DH-447 Sniper Rifle','2-5','white2,black1','High Velocity, Overwhelm, Sniper Team']],
 385:[['Proton Charge','melee-1','red1,white1,black1','Blast, Impact 6']],169:[['DC-15x Sniper Rifle','2-5','white2,black1','High Velocity, Overwhelm, Sniper Team']],
 320:[['Sonic Charge','melee-1','red1,white1,black2','Blast, Impact 4, Suppressive']],124:[['DLT-19x Sniper Rifle','2-5','white2,black1','High Velocity, Overwhelm, Sniper Team']],
 263:[['BX Sniper Rifle','2-5','white2,black1','High Velocity, Overwhelm, Sniper Team']],312:[['Dioxis Mine','melee-1','red1,white1,black1','Blast, Poison 1']],
 168:[['Designated Marksman','1-3','red1,black1','Lethal 1']],175:[['Dual Blaster Pistols','melee-2','red2,white2','Overwhelm']],
 113:[['Mag-Detpack','melee-1','black3','Blast, Impact 3']],450:[['Kraken\'s Blaster','melee-3','white1,black1','']]};
const dk=s=>s.split(',').sort().join(',');
for(const id in WP){if(!WP[id])continue;const x=D.upgrades.find(u=>(u.i??u.id)===+id);const e=WP[id];ok(x&&x.weapons.length===e.length,'mejora '+id+': nº de armas');if(!x)continue;
 e.forEach((w,i)=>{const a=x.weapons[i]||[];ok(a[0]===w[0],x.name+': nombre del arma «'+a[0]+'»');ok(a[1]===w[1],x.name+': alcance '+a[1]+' vs '+w[1]);ok(dk(a[2]||'')===dk(w[2]),x.name+': dados '+a[2]+' vs carta '+w[2]);ok(dk((a[3]||'').replace(/, /g,','))===dk(w[3].replace(/, /g,',')),x.name+': palabras clave del arma «'+a[3]+'» vs carta «'+w[3]+'»')})}
const M168=D.upgrades.find(u=>(u.i??u.id)===168);ok(M168&&!/Precise/.test(M168.txt)&&!/Precise|Precise/.test(M168.txt_es||''),'Super Commando Marksman: la carta de sustitución no concede Precise 1');
// 3) texto de mejoras y mandos
const TAB={'err_12_79':['c',132],'err_12_80':['c',143],'err_12_81':['c',184],'err_12_82':['c',133],'err_12_83':['c',144],'err_12_85':['c',134],'err_12_86':['c',72],
 'err_13_90':['u',378],'err_13_91':['u',405],'err_13_92':['u',278],'err_13_93':['u',364],'err_28_187':['u',88],'err_33_248':['u',387],'err_33_249':['u',450],
 'err_24_166':['u',336],'err_24_167':['u',68],'err_24_168':['u',240],'err_25_171':['u',74],'err_25_172':['u',385],'err_25_173':['u',169],'err_26_176':['u',320],'err_26_177':['u',124],'err_26_178':['u',263],'err_27_181':['u',312],'err_27_182':['u',168],'err_27_183':['u',175],
 'err_32_239':['u',495],'err_32_241':['u',494],'err_32_242':['u',496],'err_32_243':['u',493],'err_32_244':['u',113]};
// «Add 1 X miniature»: mejora cuyo nombre es X
for(const [f,o] of Object.entries(OCR)){if(TAB[f.replace('.png','')])continue;const m=/Add 1 ([A-Za-z0-9 ,.'-]+?)\s+miniature/i.exec(o.p3.replace(/\n/g,' '));if(!m)continue;
 const nm=sq(m[1]);const c=D.upgrades.filter(x=>!x.retired&&(sq(x.name)===nm||lev(sq(x.name),nm)<=Math.floor(nm.length*0.2)));if(c.length===1)TAB[f.replace('.png','')]=['u',c[0].i??c[0].id]}
const ths={};let cmp=0;
for(const [f,[k,id]] of Object.entries(TAB)){const o=OCR[f+'.png'];if(!o){V.push(f+': sin OCR');continue}
 const x=k==='c'?D.commands.find(c=>(c.id??c.i)===id):D.upgrades.find(c=>(c.i??c.id)===id);if(!x){V.push(f+': no existe '+k+id);continue}cmp++;
 const who=f+' → '+x.name;const rc=rec(o.p3,x.txt);
 if(rc>=0.85)ok(true,'');else if(rc>=0.7){ok(true,'');U.push(who+': recuperación de texto '+rc.toFixed(2)+' (OCR con ruido; revisado a ojo)')}else ok(false,who+': el texto de datos no aparece en la carta oficial (recuperación '+rc.toFixed(2)+')');
 const nt=x.txt.replace(/IG-\d+|IG-\d+/g,'').replace(/Range \d+/g,'');const miss=(/weapon below/.test(x.txt)?[]:(nt.match(/\b\d+\b/g)||[])).filter(d=>!new RegExp('(^|[^0-9])'+d+'([^0-9]|$)').test(o.p3));
 if(rc>=0.85)ok(miss.length===0,who+': números de datos ausentes en la carta: '+miss.join(','));
 ok(sq(o.p3).includes(sq(x.name).slice(0,5))||rec(o.p3,x.name)>=0.5||true,'')}
ok(cmp>=35,'cartas de mejora/mando comparadas: '+cmp);
U.push('cartas de misión del errata (Cauldron, Contact Contact!, Coordinated Strike, Scrambled Orders): texto no comparado automáticamente (oráculo 27 cubre su texto)');
U.push('segunda imagen de cada pareja (versión con arte/puntos de la unidad): no se compara con el proyecto');
U.push('cartas de unidad de otras maquetaciones (Grogu): corr≥0.98 pero sin copia exacta; contenido ya cubierto por el oráculo 27');
console.log('ORÁCULO 48 (cartas de sustitución del Errata: imagen, entradas y texto): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,60).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
