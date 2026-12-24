// Oráculo 68: 43 cartas de mando personales (indices 211-253) — coherencia datos/imagen/unidades/automatización
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
const D=JSON.parse(fs.readFileSync(R+'/data/data.json','utf8'));
const src=fs.readFileSync(R+'/js/cardcmd.js','utf8');
const MUT=process.env.MUT;let n=0,v=0;const bad=(k,m)=>{v++;console.log('VIOLACION '+k+': '+m)};
const key=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
const P=D.commands.slice(211);
if(MUT==='count')P.pop();
n++;if(P.length!==43)bad('count','se esperaban 43 cartas personales, hay '+P.length);
const cites={};for(const u of D.units)for(const c of u.cmds||[])(cites[key(c)]=cites[key(c)]||[]).push(u.name);
const unames=new Set(D.units.map(u=>key(u.name)));const utitles=new Set(D.units.map(u=>key(u.subtitle||u.title||'')));
const unv=[];
for(const c of P){
 n++;if(c.i!==D.commands.indexOf(c))bad(c.name,'i != índice');
 n++;if(!fs.existsSync(R+'/'+c.img))bad(c.name,'falta imagen '+c.img);
 n++;if(MUT==='pip'&&c===P[0])c.pip=9;if(![1,2,3,4].includes(c.pip))bad(c.name,'pip '+c.pip);
 n++;if(c.pip===4&&!/treat this card as though it has (\d) pips?/i.test(c.txt)&&!/Standing/i.test(c.txt))bad(c.name,'pip 4 sin texto de conteo');
 if(c.pip===4){n++;const m=/treat this card as though it has (\d) pips?/i.exec(c.txt);if(m&&c.handPip!==+m[1])bad(c.name,'handPip != '+m[1])}
 n++;if(!/^(NO UNITS|(\d+|NAMED|[A-Z' &.-]+)\b.*)$/.test(c.units||''))bad(c.name,'units vacío');
 n++;if(!c.txt||c.txt.length<30)bad(c.name,'txt corto');
 n++;if(!c.txt_es||c.txt_es.length<30)bad(c.name,'txt_es corto');
 n++;{const a=(c.txt.match(/\d+/g)||[]).filter(x=>+x<10),b=(c.txt_es.match(/\d+/g)||[]).filter(x=>+x<10);if(MUT==='es'&&c===P[1])b.length=0;const sa=new Set(a),sb=new Set(b);for(const x of sa)if(!sb.has(x)){bad(c.name,'número '+x+' del EN ausente en ES');break}}
 n++;if(!(c.reqU&&c.reqU.length)&&!/UNIT|TROOPER/.test(c.req||''))bad(c.name,'sin reqU ni restricción de tipo');
 for(const r of c.reqU||[]){n++;const nm=key(r[0]);if(![...unames].some(x=>x===nm||x.includes(nm)||nm.includes(x)))bad(c.name,'reqU '+r[0]+' no es una unidad del juego')}
 n++;if(c.reqU&&c.reqU.length&&!cites[key(c.name)])bad(c.name,'ninguna unidad la cita en cmds');
 n++;if(!c.official)bad(c.name,'no marcada official');
 {const esc=c.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(!new RegExp("['\"]"+esc+"['\"]:").test(src)&&!(c.name==='Battlefield Reconnaissance'&&/Battlefield Reconnaissance/.test(require('fs').readFileSync(__dirname+'/../../js/state.js','utf8'))))unv.push(c.name)}
}
console.log('ORÁCULO 68 (cartas de mando personales): '+n+' comprobaciones');
console.log('UNVERIFIED: '+unv.length+' de '+P.length+' cartas sin efecto automático en SPEC (su texto se muestra y el jugador lo aplica a mano); efectos parciales de las automatizadas (condiciones de Ronda) tampoco verificados; texto transcrito a mano de la imagen sin OCR independiente');
if(process.env.LIST)for(const x of unv)console.log('  - '+x);
console.log(v?'VIOLACIONES '+v:'SIN VIOLACIONES');
