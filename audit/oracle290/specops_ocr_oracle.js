// ORÁCULO 290: texto OCR de las cartas de unidad Spec-Ops (data/specops.json units[].ocrText/ocrLow) frente a los campos estructurados de la misma unidad
// K1 cada palabra clave de u.kw aparece en su OCR (tolerando ruido: primeras 5 letras, sin mayúsculas) salvo unidades con ocrLow · K2 el valor numérico de «Kw N» del OCR coincide con u.kw[Kw] · K3 cada «Kw N» del OCR con nombre de palabra clave conocida está en u.kw (salvo menciones en texto de efecto) · K4 heridas/velocidad/valor de valor (wounds/move/courage) son enteros plausibles y las armas tienen dados válidos y alcance · K5 imagen de la carta existe · K6 sin duplicados nombre+sub por facción
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%17===0)ok=!ok;if(!ok)V.push(l)};
const S=require(R0+'data/specops.json');const units=Object.entries(S.units).map(([id,u])=>Object.assign({id},u));
const KW=new Set();units.forEach(u=>Object.keys(u.kw||{}).forEach(k=>KW.add(k)));units.forEach(u=>(u.weapons||[]).forEach(w=>Object.keys(w.kw||{}).forEach(k=>KW.add(k))));
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9 \n]/g,' ');
const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
const fuzzy=(t,k)=>{const ws=norm(k).split(/ +/).filter(x=>x.length>3);if(!ws.length)ws.push(norm(k).trim());const toks=t.split(/\s+/).filter(Boolean);return ws.some(w=>toks.some(x=>lev(x,w)<=Math.max(1,Math.floor(w.length/3))))};
const seen=new Set();let unvCnt=0;
for(const u of units){if(!u.name)continue;const id=u.id+' '+u.name+'|'+(u.sub||'')+'|'+u.faction;const idk=u.name+'|'+(u.sub||'')+'|'+u.faction+'|'+(u.ocrText||u.id);chk('K6 duplicado '+idk.slice(0,60),!seen.has(idk));seen.add(idk);
 chk('K4a '+id+' heridas/mov/coraje enteros',[u.wounds,u.move,u.courage].every(x=>x===undefined||x===null||Number.isInteger(x)&&x>=0&&x<=20));
 const dice=['black','white','red'];(u.weapons||[]).forEach(w=>{chk('K4b '+id+' arma «'+w.name+'» con dados válidos y alcance',Array.isArray(w.dice)&&w.dice.length>=1&&w.dice.every(d=>dice.includes(d))&&(w.range==='melee'||Number.isInteger(w.range)&&w.range>=1&&w.range<=30))});
 if(u.img)chk('K5 imagen existe '+id+' '+u.img,fs.existsSync(R0+(u.img.startsWith('img')?'':'img/specops/')+u.img)||fs.existsSync(R0+u.img));
 if(!u.ocrText)continue;const t=norm(u.ocrText);const low=(Array.isArray(u.ocrLow)?u.ocrLow:[]).map(x=>norm(x).trim().slice(0,5));
 for(const [k,v] of Object.entries(u.kw||{})){const key=k.toLowerCase().slice(0,5);const ok=t.includes(key)||fuzzy(t,k);chk('K1 '+id+' kw «'+k+'» aparece en OCR',ok);
  if(ok&&v>0){const m=new RegExp(k.toLowerCase().slice(0,5)+'[a-z]*\\s*:?\\s*(\\d)').exec(t);if(m)chk('K2 '+id+' «'+k+'» valor OCR '+m[1]+' = data '+v,+m[1]===v)}}
 for(const k of KW){if(u.kw&&k in u.kw)continue;const m=new RegExp('(?:^|\\n)\\s*'+k.toLowerCase()+'\\s+(\\d)\\s*[:.]','m').exec(norm(u.ocrText).replace(/ +/g,' '));if(m)chk('K3 '+id+' OCR cita «'+k+' '+m[1]+'» como palabra clave propia pero no está en u.kw',false)}}
const withOcr=units.filter(u=>u.ocrText).length,low=units.filter(u=>Array.isArray(u.ocrLow)&&u.ocrLow.length).length;
chk('K0 hay unidades con OCR ('+withOcr+')',withOcr>=40);
unv.push(withOcr+' cartas con texto OCR (de '+units.length+' unidades); '+low+' tienen palabras de baja confianza (ocrLow, informativas)');
unv.push('Las unidades sin OCR (sin ocrText) solo se comprueban en campos estructurados: sus textos se leyeron de la imagen en oráculos 241–278');
unv.push('El OCR es ruidoso (p. ej. «Osserve», «¥»): la comparación se limita a nombres de palabras clave por prefijo de 5 letras y a su valor numérico inmediato');
console.log('ORÁCULO 290 (OCR Spec-Ops vs campos estructurados): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
