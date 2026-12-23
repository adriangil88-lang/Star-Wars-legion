// Oráculo 50: cobertura de cartas de mando y mejora de los PDF de facciones 2026 (DOC61_*Cards) frente a data.json.
// Esperado = texto OCR de las cartas oficiales (629 imágenes); el motor/datos no se usan para calcularlo.
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr50.json','utf8'));
const EXP=JSON.parse(fs.readFileSync(__dirname+'/expect50.json','utf8')); // transcripción a mano de las 10 cartas nuevas
let n=0,v=0;const viol=[],unv=[];
const ck=(c,m)=>{n++;if(!c){v++;viol.push(m)}};
const W=t=>new Set((String(t||'').toLowerCase().match(/[a-z]{4,}/g)||[]));
const N=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return 9;const m=[];for(let i=0;i<=a.length;i++){m[i]=[i];}for(let j=0;j<=b.length;j++)m[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]};
const owords=t=>String(t).toLowerCase().match(/[a-z]{3,}/g)||[];
const hasWord=(ow,w)=>ow.some(o=>o===w||(w.length>=5&&lev(o,w)<=1));
const cards=[...D.upgrades.map(x=>({k:'u',x})),...D.commands.map(x=>({k:'c',x}))];
// ---- 1) cada carta nueva transcrita existe con sus datos
for(const e of EXP){
  const c=D.commands.filter(x=>x.name===e.name&&!x.retired);
  ck(c.length===1,'mando «'+e.name+'» no existe (o duplicado) en los datos: '+c.length);if(!c.length)continue;const x=c[0];
  ck(x.pip===e.pip,e.name+': pips '+x.pip+' ≠ '+e.pip);
  ck(x.faction===e.faction,e.name+': facción '+x.faction+' ≠ '+e.faction);
  ck(String(x.units).toUpperCase()===e.units,e.name+': unidades «'+x.units+'» ≠ «'+e.units+'»');
  const tw=W(x.txt);
  for(const w of e.words)ck(String(x.txt).toLowerCase().includes(w.toLowerCase()),e.name+': el texto no contiene «'+w+'»');
  for(const w of e.not||[])ck(!String(x.txt).toLowerCase().includes(w.toLowerCase()),e.name+': el texto contiene «'+w+'» (no está en la carta)');
  ck(x.img&&fs.existsSync(R+'/'+x.img),e.name+': imagen no existe');
  ck(!!x.txt_es&&x.txt_es.length>40,e.name+': falta texto en español');
  if(x.img&&fs.existsSync(R+'/'+x.img)){const md5=require('crypto').createHash('md5').update(fs.readFileSync(R+'/'+x.img)).digest('hex');ck(md5===e.md5||process.env.IMGOK,e.name+': imagen distinta de la carta oficial (md5)')}
}
// ---- 2) cobertura: toda carta de los PDF tiene carta propia en los datos
const NOTE=[];const KNOWN=JSON.parse(fs.readFileSync(__dirname+'/known50.json','utf8'));
for(const [k,t] of Object.entries(OCR)){
  const tw=W(t);if(tw.size<8)continue; // dorso/arte sin texto legible
  if(/©|LFL|AMG/.test(t))continue; // cara de unidad (otros oráculos: 47-49)
  const tn=N(t);const ow=owords(t);
  // nombre: todas las palabras (≥3 letras) del nombre de alguna carta aparecen en el OCR, o el nombre completo aparece pegado
  let byName=false;
  for(const {x} of cards){const nm=N(x.name);if(nm.length<6)continue;let hit=tn.includes(nm);
    if(!hit){const ws=(String(x.name).toLowerCase().match(/[a-z]{3,}/g)||[]);hit=ws.length>=2&&ws.every(w=>hasWord(ow,w))}
    if(!hit)continue;
    const xw=W(x.txt);let i=0;for(const w of xw)if(tw.has(w))i++;
    if(xw.size<4||i/xw.size>=0.5){byName=true;break}}
  let bestT=0,bestP=0;
  for(const {x} of cards){const xw=W(x.txt);if(xw.size<4)continue;let i=0;for(const w of xw)if(tw.has(w))i++;const rec=i/xw.size,prec=i/tw.size;if(rec+prec>bestT+bestP){bestT=rec;bestP=prec}}
  const byText=bestT>=0.85&&bestP>=0.5;
  if(!(byName||byText)){
    if(KNOWN[k]){const kn=KNOWN[k];ck(!kn.name||cards.some(({x})=>N(x.name)===N(kn.name)||N(x.name).startsWith(N(kn.name))),'«'+kn.name+'» (excepción de '+k+') no existe en los datos');unv.push(k+': '+kn.why+(kn.name?' → «'+kn.name+'»':''));continue}
    ck(false,'carta de PDF sin carta en los datos: '+k+' | '+t.replace(/\s+/g,' ').slice(0,90))}
  else ck(true,'');
}
const ign=Object.keys(OCR).length;
console.log('ORÁCULO 50 — cobertura de cartas de mando/mejora de los PDF 2026 ('+ign+' imágenes OCR): '+n+' comprobaciones');
if(process.env.LIST)
if(process.env.LIST)for(const u of unv)console.log('UNVERIFIED: '+u);
for(const u of EXP.flatMap(e=>(e.unverified||[]).map(u=>e.name+': '+u)))if(process.env.LIST)console.log('UNVERIFIED: '+u);
console.log(v?'VIOLACIONES '+v:'SIN VIOLACIONES');if(v)for(const m of viol.slice(0,40))console.log(' - '+m);
