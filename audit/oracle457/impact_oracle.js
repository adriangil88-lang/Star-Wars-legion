// ORÁCULO 457: IMPACT X + ARMOR X (FAQ: «si el Attack Pool tiene Impact X y el defensor tiene Armor X, el atacante puede cambiar hasta X Impactos por Críticos en Modify Attack Dice»; Armor X cancela hasta X Impactos).
//  Sin terreno, sin Dodge/Cover, defensor sin tokens: hits0/crits0 = afterSurge. Esperado (independiente del motor): impact=min(I,hits0) SOLO si el defensor tiene Armor; cut=min(A,hits0−impact); impactos finales = hits0−impact−cut; críticos finales = crits0+impact.
//  I1 evento armor {impact,cut} coincide; I2 sin Armor no hay evento armor ni conversión; I3 críticos finales (atkSum.crits) = crits0+impact; I4 impactos finales (atkSum.hits) = hits0−impact−cut.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const ATK=[['IG-11','Rebel'],['WLO-5 Speeder Tank','Rebel'],['Iden Versio','Empire'],['Chewbacca','Rebel']];
const DEF=[['Stormtroopers','Empire'],['AT-RT','Rebel'],['X-34 Landspeeder','Rebel'],['TX-225 GAVw Occupier Tank','Empire'],['IG-88','Empire'],['K-2SO','Rebel']];
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
let tested=0,withArmor=0,imped=0;
for(const [an,af] of ATK)for(const [dn,df] of DEF)for(const dist of [8,11])for(let sd=1;sd<=8;sd++){
 const ai=ui(an,af),di=ui(dn,df);if(ai<0||di<0)continue;const dD=D.units[di];
 const S=E.newGame(D,[{faction:af,units:[{id:ai}],hand:[]},{faction:df,units:[{id:di}],hand:[]}],sd*17,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,10,18);place(S,y,10+dist,18);S.terrain=[];
 for(const t of ['dodge','aim','surge','observation','shield','suppression'])S.units[y].tokens[t]=0;
 const U=S.units[x];if(U.minis.length!==1)continue;const W=At.weaponsOf(D,U);const po=At.poolOptions(D,S,x,y,false);if(!po||!po.ok)continue;
 const cand=[];(po.eligible||[]).forEach(e=>(e.weapons||[]).forEach(wi=>{const w=W[typeof wi==='object'?wi.i:wi];if(w&&(w.kw||[]).some(q=>/^Impact/.test(q)))cand.push({mini:e.mini,weapon:typeof wi==='object'?wi.i:wi})}));
 if(!cand.length)continue;const c=cand[0];const I=Math.max(...(W[c.weapon].kw||[]).map(q=>{const m=/^Impact (\d+)/.exec(q);return m?+m[1]:0}));
 At.ASK.seq=0;S.atkAns={};const r=At.resolve(D,S,rndf(sd*31+dist),x,y,[c],{autoWound:true,noAsk:true});if(r.error)continue;tested++;
 const evs=r.events,as=evs.find(e=>e.t==='afterSurge'),sm=evs.find(e=>e.t==='atkSum'),ar=evs.find(e=>e.t==='armor');if(!as||!sm)continue;
 const A=(dD.kw||[]).map(q=>/^Armor (\d+)/.exec(q)).filter(Boolean).map(m=>+m[1])[0];const T=an+'→'+dn+' d'+dist+' s'+sd;
 const noOther=!evs.some(e=>e.t==='dodge'||e.t==='shield'||e.t==='ionShield'||e.t==='cover'&&e.cover!=='none');if(!noOther)continue;
 if(A===undefined){chk(T+': sin Armor no hay evento armor',!ar);chk(T+': sin Armor críticos finales = originales',sm.crits===as.crits)}
 else{withArmor++;const imp=Math.min(I,as.hits),cut=Math.min(A,as.hits-imp);if(imp>0)imped++;chk(T+': evento armor presente',!!ar);if(ar){chk(T+': impact '+ar.impact+' = min('+I+','+as.hits+')='+imp,ar.impact===imp);chk(T+': cut '+ar.cut+' = '+cut,ar.cut===cut)}
  chk(T+': críticos finales '+sm.crits+' = '+(as.crits+imp),sm.crits===as.crits+imp);chk(T+': impactos finales '+sm.hits+' = '+(as.hits-imp-cut),sm.hits===as.hits-imp-cut)}}
chk('cobertura ('+tested+' ataques, '+withArmor+' con Armor, '+imped+' con Impact aplicado)',tested>=40&&withArmor>=20&&imped>=10);
console.log('ORÁCULO 457 (Impact X / Armor X) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Impact desde mejoras/cartas (Tank Hunting Munitions, Special Munitions) no probado; Weak Point + Impact y Primitive/Ram excluidos; Dodge/Cover/Shield excluidos (ataques con ellos se descartan))');
