// Oráculo 60: texto de cada carta de mando (data.json.commands) vs OCR de TODA su imagen + duplicados de texto
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const OC=JSON.parse(fs.readFileSync(__dirname+'/ocr60.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known60.json','utf8'));
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const STOP=new Set(['the','and','its','this','that','with','card','unit','may','has','for','each','then','are','you','your','from','into']);
const W=t=>new Set((String(t).toLowerCase().match(/[a-z]{3,}|\b\d\b/g)||[]).filter(x=>!STOP.has(x)));
const same=(a,b)=>a===b||(a.length>=5&&b.length>=5&&a.slice(0,5)===b.slice(0,5));
const has=(s,w)=>s.has(w)||[...s].some(y=>same(y,w));
const byI={};for(const r of OC)byI[r[1]]=r[2];
let ver=0;
for(const c of D.commands){
  if(c.retired||!c.img)continue;
  const o=byI[c.img];if(o===undefined){chk(false,`#${c.i} ${c.name}: sin OCR`);continue}
  const tw=W(c.txt||''),iw=W(o);const key='c'+c.i;
  if(tw.size<3)continue;
  let h=0;for(const w of tw)if(has(iw,w))h++;const rec=h/tw.size;
  // precisión: palabras de la imagen (≥6 letras) que existen en el léxico global de textos de mando y no están en este dato
  const LEX=D.commands.reduce((s,x)=>{for(const w of (String(x.txt).toLowerCase().match(/[a-z]{4,}/g)||[]))s.add(w);return s},new Set());
  const iw6=[...iw].filter(w=>w.length>=4&&LEX.has(w));const tn=W((c.txt||'')+' '+c.name+' '+JSON.stringify([c.units,c.req,c.faction,c.factions,c.weapons,c.note]));let g=0;for(const w of iw6)if(has(tn,w))g++;const pr=iw6.length?g/iw6.length:1;
  if(KN.includes(key)){unv.push(`${key} ${c.name}: verificado a ojo (OCR ruidoso)`);continue}
  ver++;chk(rec>=(tw.size<=14?0.8:0.6),`#${c.i} ${c.name}: el texto del dato no está en su imagen (recall ${rec.toFixed(2)}): «${(c.txt||'').slice(0,70)}»`);
  {const tw2=W(String(c.txt||'').replace(/(range|melee)[-\s]*[\d\/]+|(red|black|white)\s*\d/gi,' '));const dd=[...tw2].filter(x=>/^[2-9]$/.test(x));const bad=dd.filter(x=>!iw.has(x));chk(bad.length===0||dd.length<1,`#${c.i} ${c.name}: cifra(s) ${bad} del dato no están en la imagen`)}
  chk(pr>=0.7,`#${c.i} ${c.name}: la imagen muestra palabras que el dato no tiene (precisión ${pr.toFixed(2)})`)
}
const seen={};for(const c of D.commands){if(c.retired||!c.txt||c.txt.length<50)continue;const k=c.txt.replace(/\s+/g,' ').trim();(seen[k]=seen[k]||[]).push(c)}
for(const g of Object.values(seen)){const names=new Set(g.map(u=>u.name));if(names.size<=1)continue;const key='dup:'+g.map(u=>u.i).sort((a,b)=>a-b).join(',');
  if(KN.includes(key)){unv.push(`${key}: texto idéntico bajo ${[...names].join(' / ')} (verificado)`);continue}
  chk(false,`mandos ${key} (${[...names].join(' / ')}) mismo texto con nombres distintos`)}
console.log(`ORÁCULO 60 texto de mandos vs imagen (OCR): ${n} comprobaciones, ${ver} cartas verificadas`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,80).join('\n'):'SIN VIOLACIONES');
