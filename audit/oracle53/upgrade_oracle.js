// Oráculo 53: tarjetas de MEJORA (escuadrones Indomitable) vs tarjetas PDF 2026 (OCR + píxeles)
const fs=require('fs'),cp=require('child_process');
const P=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||P+'data/data.json','utf8'));
const O=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr50.json','utf8'));
const K=JSON.parse(fs.readFileSync(__dirname+'/squads53.json','utf8'));
let n=0,v=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const W=t=>new Set((t.toLowerCase().match(/[a-z]{3,}/g)||[]));
const sents=t=>t.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(s=>s.split(' ').length>=7);
const U={};for(const u of D.upgrades)U[u.i]=u;
// frases obligatorias de las cartas 2026 (leídas en la carta PDF)
const REQ=['This unit has this keyword even if these miniatures are defeated.','This unit has this rule even if these miniatures are defeated.','within Range 1 of the unit leader instead of within Range 1/2','cannot be Deployed or issued Orders using the Transport keyword'];
const REQES=['aunque estas miniaturas sean derrotadas','a alcance 1 del líder de la unidad en lugar de a alcance 1/2'];
let py={};try{py=JSON.parse(cp.execFileSync('python3',['-I',__dirname+'/sq_img.py'],{env:process.env,encoding:'utf8',maxBuffer:1e7}))}catch(e){v.push('python '+e.message.slice(0,80))}
for(const [i,k] of Object.entries(K)){
  const u=U[i];chk(u&&!u.retired,`#${i} no existe`);if(!u)continue;
  const t=u.txt||'',pw=W(O['DOC61_'+k]||'');
  chk(!!O['DOC61_'+k],`#${i} sin OCR`);
  for(const r of REQ)chk(t.includes(r),`#${i} ${u.name}: falta «${r}»`);
  chk((t.match(/even if these miniatures are defeated/g)||[]).length===2,`#${i} ${u.name}: frases 'even if' ≠2`);
  chk(!/ at Range 1\b/.test(t)&&!/deployed or issued orders/.test(t),`#${i} ${u.name}: texto antiguo`);
  for(const s of sents(t)){const w=W(s);if(i!=='11'||!/Affiliation/.test(s)){let h=0;for(const x of w)if(pw.has(x))h++;chk(h/Math.max(1,w.size)>=0.8,`#${i} ${u.name}: frase no está en la carta PDF: ${s.slice(0,60)}`)}}
  const e=u.txt_es||'';
  chk((e.match(/aunque estas miniaturas sean derrotadas/g)||[]).length===2,`#${i} ${u.name}: txt_es sin 2 frases 'aunque'`);
  for(const r of REQES)chk(e.includes(r),`#${i} ${u.name}: txt_es falta «${r}»`);
  const c=py[i];
  if(c==null)chk(false,`#${i} sin imagen PDF para comparar`);else chk(c>=0.97,`#${i} ${u.name}: imagen no coincide con la carta PDF 2026 (corr ${c.toFixed(3)})`);
}
// todos los escuadrones Indomitable (no retirados) comparten el texto 2026
for(const u of D.upgrades){if(u.retired||!/Squad$/.test(u.name)||!/Indomitable/.test(u.txt||'')||/these rules even if/.test(u.txt))continue; // #386 Pyke: carta distinta ('these rules'), verificada
  chk((u.txt.match(/even if these miniatures are defeated/g)||[]).length===2,`#${u.i} ${u.name}: escuadrón Indomitable sin las 2 frases 'even if' (texto antiguo)`);
  chk(!/ at Range 1\b/.test(u.txt),`#${u.i} ${u.name}: 'at Range 1' antiguo`);}
console.log(`ORÁCULO 53 mejoras-escuadrón vs PDF 2026: ${n} comprobaciones`);
if(process.env.LIST)console.log('UNVERIFIED: 252 mejoras sin carta PDF 2026 equivalente (no comparadas); #3 y #11 llevan además la cláusula de Afiliación (Weequay/Snowtrooper) que el OCR de #211 no muestra; el resto de mejoras (armas/personal) se cubre por oráculos 8-20 y 49');
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,15).join('\n'):'SIN VIOLACIONES');
