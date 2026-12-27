// ORÁCULO 498: REGEX DE TEXTO DE UNA SOLA VARIANTE — para cada regex literal de js/army.js y js/state.js aplicada a un texto de carta (.txt),
// se construye una versión «aflojada» (cada palabra literal de ≥3 letras puede ser cualquier otra palabra) y se buscan en TODOS los textos
// (mejoras, mandos, unidades, battle cards, FAQ de cartas) frases que la versión floja captura pero la original NO: redacciones hermanas no cubiertas.
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%5===0))ok=!ok;if(!ok&&V.length<80)V.push(l)};
const D=require(R0+'data/data.json');
const texts=[];for(const [col,arr] of [['upgrade',D.upgrades],['command',D.commands],['unit',D.units],['battle',D.battle||[]]])for(const c of arr||[]){if(c&&c.txt)texts.push([col+':'+c.name,String(c.txt)]);if(c&&Array.isArray(c.kwtxt))c.kwtxt.forEach(x=>texts.push([col+':'+c.name,String(x)]))}
const sents=[];for(const [n,t] of texts)for(const s of t.replace(/\n/g,' ').split(/(?<=[.!?])\s+/))if(s.length>12)sents.push([n,s]);
const files=['js/army.js','js/state.js'];const found=[];
for(const f of files){const src=fs.readFileSync(R0+f,'utf8');const re=/\/((?:\\\/|[^\/\n*])(?:\\\/|[^\/\n]){10,160})\/([gimsuy]*)(?=[.,;)\s])/g;let m;
 while((m=re.exec(src))){const body=m[1];if(!/[A-Za-z]{4,}\s/.test(body.replace(/\\s\+?/g,' ')))continue;const line=src.slice(Math.max(0,src.lastIndexOf('\n',m.index)),src.indexOf('\n',m.index));if(!/txt|text|T\b|\.test\(|\.exec\(|match/.test(line))continue;
  let r;try{r=new RegExp(body,m[2].replace('g',''))}catch(e){continue}found.push({f,body,flags:m[2].replace('g',''),r})}}
const seenB=new Set();let used=0,cand=[];
for(const x of found){if(seenB.has(x.body))continue;seenB.add(x.body);
 // palabras literales de ≥4 letras de la regex (fuera de clases/escapes)
 const words=[...new Set((x.body.replace(/\\[a-zA-Z]/g,' ').match(/[A-Za-z]{4,}/g)||[]))];if(words.length<3)continue;
 const hits=sents.filter(([n,s])=>x.r.test(s));if(!hits.length)continue;used++;
 // variantes: sustituir UNA palabra literal cada vez por \w+ y ver frases que casan la variante pero no la original
 for(const w of words){if(!/^[a-z]/.test(w))continue;let vb;try{vb=new RegExp(x.body.replace(new RegExp('\\b'+w+'\\b'),'[A-Za-z\\\']+'),x.flags)}catch(e){continue}
  for(const [n,s] of sents){if(vb.test(s)&&!x.r.test(s)){const mm=vb.exec(s);cand.push({f:x.f,rx:x.body.slice(0,70),w,n,s:s.slice(Math.max(0,mm.index-30),mm.index+mm[0].length+50)})}}}}
// clasificación: se descartan frases sin relación (misma palabra «aflojada» con sentido distinto) → se listan para triage
const uniq=new Map();for(const c of cand){const key=c.rx+'|'+c.w+'|'+c.s;if(!uniq.has(key))uniq.set(key,c)}
const list=[...uniq.values()];
chk('cobertura (regex localizadas '+found.length+', con aciertos '+used+')',found.length>=20&&used>=10);
console.log('ORÁCULO 498 (regex de una sola variante) : '+N+' comprobaciones; '+found.length+' regex de texto, '+used+' con aciertos, '+list.length+' variantes candidatas');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
const grp=new Map();for(const c of list){const g=c.rx+'|'+c.w;(grp.get(g)||grp.set(g,[]).get(g)).push(c)}
if(process.env.LIST)[...grp.values()].slice(0,+process.env.LIST||80).map(a=>a[0]).forEach(c=>console.log('  · '+c.f+' /'+c.rx+'/ «'+c.w+'» ×'+grp.get(c.rx+'|'+c.w).length+' ← '+c.n+' : '+c.s));
if(0)list.forEach(c=>console.log('  · '+c.f+' /'+c.rx+'/ «'+c.w+'» ← '+c.n+' : '+c.s));
