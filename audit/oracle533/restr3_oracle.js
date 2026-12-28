// ORÁCULO 533: restricciones de MÚLTIPLES claves (conjunción AND) y claves no cubiertas en 531/532: faction, title, kw, def, exclude.type, además de unit/type/rank/slot. Esperado desde data: cada clave se evalúa por separado (faction: faccion de la unidad; title: u.title; kw: la unidad tiene una keyword que empieza por el nombre (Speeder X, Infiltrate…), def: u.defense; exclude.type: tipo exacto; unit: nombre; type: igual o subtipo «X Trooper»/«X Vehicle»; rank; slot: ranura >0). Unidad válida = cumple TODAS; mala = incumple exactamente UNA clave (causa única) → «no permitida». Mejoras sin bullet ni excepción de texto («even if», «may equip»); unidades no Mercenary.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const units=D.units.map((u,i)=>({u,i})).filter(x=>FM[x.u.faction]&&!x.u.retired&&x.u.img&&!(x.u.kw||[]).some(k=>/^Mercenary/.test(k)));
const V=(F,list)=>Army.validate(D,{faction:F,format:'standard',units:list});const np=r=>r.errors.filter(e=>/no permitida/.test(e));
const typeOk=(u,l)=>{const t=String(u.type).trim();return l.some(x=>t===x||t.endsWith(' '+x))};
const K={faction:(u,l)=>l.includes(FM[u.faction]),title:(u,l)=>l.includes(u.title),kw:(u,l)=>l.some(n=>(u.kw||[]).some(k=>k===n||k.startsWith(n+' ')||k.startsWith(n+':'))),def:(u,l)=>l.includes(u.defense),type:typeOk,rank:(u,l)=>l.includes(u.rank),slot:(u,l)=>l.some(s=>(u.upgrades||{})[s]>0),unit:(u,l)=>l.includes(u.name)};
const keysOf=up=>{const out=[];const r=up.restr;for(const a of Object.keys(r)){if(a!=='include'&&a!=='exclude')return null;for(const k of Object.keys(r[a])){if(a==='include'&&!K[k])return null;if(a==='exclude'&&k!=='type')return null;out.push([a,k,r[a][k]])}}return out};
const fails=(u,keys)=>keys.filter(([a,k,l])=>a==='include'?!K[k](u,l):typeOk(u,l));
let cap=+process.env.CAP||60,n=0;const per={};
for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(!up||up.retired||up.bul||!up.restr||/even (?:if|though)|may equip|can equip|instead/i.test(up.txt||''))continue;const keys=keysOf(up);if(!keys||!keys.length)continue;const only=keys.every(([a,k])=>!(a==='include'&&(k==='unit'&&keys.length===1)));if(keys.length===1&&keys[0][1]==='unit')continue;
 const T=up.type;const has=x=>x.u.upgrades&&x.u.upgrades[T]>0;
 const ok=units.filter(x=>has(x)&&fails(x.u,keys).length===0),bad=units.filter(x=>has(x)&&fails(x.u,keys).length===1);
 const sig=keys.map(x=>x[0]+'.'+x[1]).join('+');if((per[sig]=(per[sig]||0)+1)>cap)continue;
 if(ok.length){const x=ok[(i*5)%ok.length];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt.A1=(cnt.A1||0)+1;chk('A1 «'+up.name+'» '+JSON.stringify(up.restr)+' en '+x.u.name+' no debe dar «no permitida»: '+JSON.stringify(np(r)).slice(0,80),np(r).length===0)}
 if(bad.length){const x=bad[(i*3)%bad.length];const f=fails(x.u,keys)[0];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt.A2=(cnt.A2||0)+1;cnt['A2:'+f[0]+'.'+f[1]]=(cnt['A2:'+f[0]+'.'+f[1]]||0)+1;chk('A2 «'+up.name+'» '+JSON.stringify(up.restr)+' en '+x.u.name+' ('+x.u.type+'/'+x.u.rank+'/'+x.u.faction+') incumple '+f[0]+'.'+f[1]+' → debe dar «no permitida»',np(r).length>0)}}
chk('cobertura A1 '+(cnt.A1||0)+' A2 '+(cnt.A2||0),(cnt.A1||0)>=20&&(cnt.A2||0)>=20);
console.log('ORÁCULO 533 (restricciones de varias claves AND: faction/title/kw/def/exclude.type…): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,340)));
console.log('UNVERIFIED: or/aff/override; mejoras con bullet (Shaak Ti, Fox, Wedge…) y excepciones «even if» (Imperial March); unidades Mercenary y Battle Forces; kw por prefijo');
