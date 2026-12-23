// Oráculo 59: texto del dato vs texto impreso en la imagen inglesa (OCR) de TODAS las mejoras + textos idénticos bajo nombres distintos
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const OC=JSON.parse(fs.readFileSync(process.env.OCR59||__dirname+'/up_ocr59.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known59.json','utf8'));
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const ICON=new Set(['action','free','exhaust','expend','icon','rank','range','surge','block','crit','hit','pips','card','only','this','that','unit','with','from','have','each','your','than','into','also','when','while']);
const W=t=>new Set((String(t).toLowerCase().match(/[a-z]{4,}/g)||[]).filter(x=>!ICON.has(x)));
const rec=(a,b)=>{let h=0;for(const x of a)if(b.has(x)||[...b].some(y=>y.length>=5&&x.length>=5&&(y.startsWith(x.slice(0,x.length-1))||x.startsWith(y.slice(0,y.length-1)))))h++;return h/Math.max(1,a.size)};
const W5=t=>new Set((String(t).toLowerCase().match(/[a-z]{5,}/g)||[]));
const LEX=new Set();for(const x of D.upgrades.concat(D.commands))for(const w of W5((x.txt||'')+' '+(x.name||'')))LEX.add(w);
const same=(a,b)=>a===b||a.slice(0,5)===b.slice(0,5);
const hasW=(set,w)=>set.has(w)||[...set].some(y=>same(y,w));
const byP={};for(const r of OC)byP[r[2]]=r[3];
let ver=0,low=[];
for(const u of D.upgrades){
  if(u.retired)continue;
  const paths=[u.img,u.imgEn].filter(p=>p&&!/\/s\d+\.webp$/.test(p));
  if(!paths.length){unv.push(`#${u.i} ${u.name}: solo imagen en español`);continue}
  const tw=W(u.txt||'');if(tw.size<5){continue}
  const key='u'+u.i;
  let best=0,miss=false;for(const p of paths){if(byP[p]===undefined){miss=true;continue}best=Math.max(best,rec(tw,W(byP[p])))}
  if(miss&&best===0){chk(false,`#${u.i} ${u.name}: imagen sin OCR en caché`);continue}
  if(KN.includes(key)){unv.push(`${key} ${u.name}: texto verificado a ojo (OCR ruidoso)`);continue}
  {let pr=0;for(const p of paths){if(byP[p]===undefined)continue;const iw=[...W5(byP[p])].filter(w=>LEX.has(w));const tw5=W5((u.txt||'')+' '+u.name+' '+JSON.stringify(u.weapons||''));let g=0;for(const w of iw)if(hasW(tw5,w))g++;pr=Math.max(pr,iw.length?g/iw.length:1)}
   chk(pr>=0.75,`#${u.i} ${u.name}: la imagen muestra palabras que el dato no tiene (precisión ${pr.toFixed(2)})`)}
  ver++;chk(best>=0.55,`#${u.i} ${u.name}: el texto del dato no está en su imagen (recall ${best.toFixed(2)}): «${(u.txt||'').slice(0,70)}»`)
}
// textos idénticos bajo nombres distintos (misma carta duplicada con otro nombre)
const seen={};for(const u of D.upgrades){if(u.retired||!u.txt||u.txt.length<60)continue;const k=u.txt.replace(/\s+/g,' ').trim();(seen[k]=seek(seen[k])).push(u)}
function seek(x){return x||[]}
for(const g of Object.values(seen)){const names=new Set(g.map(u=>u.name.replace(/\s*\(.*?\)\s*$/,'')));if(names.size<=1)continue;const key=g.map(u=>u.i).sort((a,b)=>a-b).join(',');
  if(KN.includes('dup:'+key)){unv.push(`dup ${key}: texto idéntico bajo ${[...names].join(' / ')} (comprobado: cartas oficiales con el mismo texto)`);continue}
  chk(false,`mejoras ${key} (${[...names].join(' / ')}) tienen el MISMO texto con nombres distintos`)}
console.log(`ORÁCULO 59 texto del dato vs imagen (OCR) en mejoras: ${n} comprobaciones, ${ver} mejoras verificadas contra su imagen inglesa`);
if(process.env.LIST)for(const m of unv.slice(0,300))console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,60).join('\n'):'SIN VIOLACIONES');
