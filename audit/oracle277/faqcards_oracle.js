// ORÁCULO 277: data.faq.cards (189 cartas de mando de la FAQ/mod, en crudo, con «?» donde el OCR dudó) frente a data.commands (datos curados)
// C1 cada carta FAQ tiene una carta de mando (mismo nombre y facción compatible: «Generic/Mercenary» ↔ Generic, «Mercenary/Separatist» ↔ Mercenary o Separatist) · C2 mismos pips · C3 misma imagen · C4 sin duplicados en FAQ (nombre+facción)
// C5 el texto de datos NO contiene marcas de duda del OCR («?» pegado a una palabra: «Corps?», «Support?») · C6 el requisito `units` de datos no contiene «?» · C7 similitud de palabras (Jaccard) texto FAQ vs datos ≥ 0,5 (si no, se lista: puede ser una corrección legítima del texto o un error de datos) · C8 `fx` (efecto implementado) coherente con cardcmd: toda carta con fx=true tiene entrada en el motor por nombre
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const F=require(R0+'data/faq.json').cards,D=require(R0+'data/data.json');const cc=fs.readFileSync(R0+'js/cardcmd.js','utf8')+fs.readFileSync(R0+'js/cardfx.js','utf8')+fs.readFileSync(R0+'js/state.js','utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%47===0)ok=!ok;if(!ok)V.push(l)};
const n=s=>String(s||'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();const lc=s=>n(s).toLowerCase();
const words=s=>new Set(lc(s).replace(/[^a-z0-9áéíóúñ' ]/g,' ').split(' ').filter(w=>w.length>2));
const jac=(a,b)=>{const A=words(a),B=words(b);let i=0;for(const w of A)if(B.has(w))i++;const u=A.size+B.size-i;return u?i/u:1};
const by={};D.commands.forEach(c=>{(by[lc(c.name)]=by[lc(c.name)]||[]).push(c)});
const facOk=(ff,cf)=>{const fs2=lc(ff).split('/'),c=lc(cf);return fs2.includes(c)||lc(ff)===c||(D.commands&&true&&fs2.some(x=>c.includes(x)))};
const EXC={'We Need Reinforcements':'texto FAQ en bruto desactualizado («units that have a faceup order token gain Disengage»); la imagen de la carta (img/cc_Empire_04_7.webp, revisada) dice «When a unit is issued an Order with this card, it gains Disengage this Round» = datos y motor (cardcmd.js issued:[{kw:[Disengage]}])'};const excUsed=[];
const seen=new Set(),low=[],fxMiss=[];let nOcr=0;
for(const f of F){const key=lc(f.n)+'|'+lc(f.f);chk('C4 duplicada '+key,!seen.has(key));seen.add(key);const cs=by[lc(f.n)]||[];chk('C1 sin carta de mando «'+f.n+'»',cs.length>0);if(!cs.length)continue;
 const c=cs.find(x=>facOk(f.f,x.faction))||null;chk('C1b «'+f.n+'» facción FAQ «'+f.f+'» sin equivalente (hay: '+cs.map(x=>x.faction)+')',!!c);if(!c)continue;
 chk('C2 «'+f.n+'» pips FAQ '+f.p+' ≠ '+c.pip,f.p===c.pip);chk('C3 «'+f.n+'» imagen',n(f.img)===n(c.img));
 const ocr=/\w\?(\s|$|,|\.)/.test(c.txt||'');if(ocr)nOcr++;chk('C5 «'+f.n+'» texto de datos con «?» de OCR',!ocr);chk('C6 «'+f.n+'» units con «?»: '+c.units,!/\?/.test(c.units||''));
 if(n(f.t)!==n(c.txt)){const j=jac(f.t,c.txt);if(j<0.5){if(EXC[f.n])excUsed.push(f.n+': '+EXC[f.n]);else low.push(f.n+' '+j.toFixed(2))}}
 if(f.fx&&!new RegExp(f.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]")).test(cc))fxMiss.push(f.n)}
chk('C8 cartas con fx=true sin entrada por nombre en el motor ('+fxMiss.length+'): '+fxMiss.slice(0,8).join(', '),fxMiss.length===0);
chk('C7 similitud < 0,5 en '+low.length+': '+low.slice(0,8).join(', '),low.length===0);
const diff=F.filter(f=>{const cs=by[lc(f.n)]||[];const c=cs.find(x=>facOk(f.f,x.faction));return c&&n(f.t)!==n(c.txt)}).length;
if(excUsed.length)unv.push('Excepciones revisadas contra la imagen de la carta: '+excUsed.join(' | '));
unv.push(diff+' de '+F.length+' textos FAQ difieren de los datos en detalle (la FAQ es un volcado en bruto con «?» de OCR; los datos están curados): la fidelidad de cada texto de datos frente al impreso de la carta se verificó en oráculos anteriores (cartas de mando 148/213), no aquí');
unv.push('cartas de mando de datos que no están en la FAQ: '+(D.commands.length-F.length)+' (retiradas, de Spec-Ops, Tours o del mod): sin contraste FAQ');
console.log('ORÁCULO 277 (FAQ de cartas vs datos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
