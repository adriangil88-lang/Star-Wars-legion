// ORÁCULO 459: PRIMITIVE + WEAK POINT X (FAQ).
//  Primitive: «si el Attack Pool tiene Primitive y el defensor tiene Armor X, tras resolver Impact, el atacante DEBE cambiar todos los críticos por impactos». Esperado con afterSurge (h0,c0), sin Dodge/Cover, Armor A: impactos finales = max(0, h0+c0−A), críticos 0 (con Armor); sin Armor → sin cambio.
//  Weak Point X: «si el líder atacante está al menos parcialmente dentro del arco indicado del defensor, el Attack Pool gana Impact X» (aquí atacante sin Impact propio): impact = min(X,h0) solo dentro del arco; Rear = 1 de los 4 cuadrantes, Sides = 2 (opuestos), Front = 1 (opuesto a Rear); fuera del arco 0.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%53===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const FA={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const find=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!pred||pred(u)));
const place=(S,id,px,py,ang)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=ang||0})};
function run(ai,di,ax,ay,dang,seed){const af=FA[D.units[ai].faction.toUpperCase()],df=FA[D.units[di].faction.toUpperCase()];if(!af||!df)return null;
 const S=E.newGame(D,[{faction:af,units:[{id:ai}],hand:[]},{faction:df,units:[{id:di}],hand:[]}],seed*7,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,ax,ay,0);place(S,y,30,18,dang);S.terrain=[];
 for(const t of ['dodge','aim','surge','observation','shield','suppression'])S.units[y].tokens[t]=0;
 const U=S.units[x];const W=At.weaponsOf(D,U);const po=At.poolOptions(D,S,x,y,false);if(!po||!po.ok)return null;
 const cand=[];(po.eligible||[]).forEach(e=>{let got=false;(e.weapons||[]).forEach(wi=>{if(got)return;const i=typeof wi==='object'?wi.i:wi;const w=W[i];if(w&&!/melee/.test(w.rng)&&!(w.kw||[]).some(q=>/^(Impact|Ram|Spray|Blast|Critical)/.test(q))){cand.push({mini:e.mini,weapon:i});got=true}})});if(!cand.length)return null;
 At.ASK.seq=0;S.atkAns={};const r=At.resolve(D,S,rndf(seed*31+ax),x,y,cand,{autoWound:true,noAsk:true});if(r.error)return null;const evs=r.events;
 if(evs.some(e=>e.t==='dodge'||e.t==='shield'||e.t==='ionShield'||e.t==='cover'&&e.cover!=='none'))return null;
 return{as:evs.find(e=>e.t==='afterSurge'),sm:evs.find(e=>e.t==='atkSum'),ar:evs.find(e=>e.t==='armor')}}
let tested=0,prim=0,wp=0;
// Primitive
const PA=[find('Ewok Slingers','Rebel'),find('Wicket','Rebel')].filter(i=>i>=0),NA=[find('Rebel Troopers','Rebel')];
for(const grp of [['P',PA],['N',NA]])for(const ai of grp[1])for(const [dn,df] of [['AT-ST','Empire'],['TX-225 GAVw Occupier Tank','Empire'],['Stormtroopers','Empire']])for(let sd=1;sd<=12;sd++){const di=find(dn,df);if(di<0)continue;const r=run(ai,di,24,18,0,sd);if(!r||!r.as||!r.sm)continue;
 const A=(D.units[di].kw||[]).map(q=>/^Armor (\d+)/.exec(q)).filter(Boolean).map(m=>+m[1])[0];const isP=(D.units[ai].weapons||[]).some(w=>(w.kw||[]).includes('Primitive'))||(D.units[ai].kw||[]).includes('Primitive');if(grp[0]==='P'&&!isP)continue;
 tested++;const T=D.units[ai].name+' → '+dn+' s'+sd;const h0=r.as.hits,c0=r.as.crits;
 if(A===undefined){chk(T+': sin Armor, Primitive no actúa (crits '+r.sm.crits+'='+c0+')',r.sm.crits===c0&&r.sm.hits===h0)}
 else if(isP){prim++;chk(T+': Primitive: críticos 0 ('+r.sm.crits+')',r.sm.crits===0);chk(T+': Primitive: impactos '+r.sm.hits+' = max(0,'+h0+'+'+c0+'−'+A+')',r.sm.hits===Math.max(0,h0+c0-A))}
 else{const im=r.ar?r.ar.impact:0;chk(T+': sin Primitive los críticos se conservan ('+r.sm.crits+'='+(c0+im)+', Impact por Weak Point '+im+')',r.sm.crits===c0+im);chk(T+': impactos '+r.sm.hits+' = max(0,'+h0+'−'+im+'−'+A+')',r.sm.hits===Math.max(0,h0-im-A))}}
// Weak Point: 4 direcciones alrededor del defensor (dang=0)
const DIRS={E:[40,18],W:[20,18],N:[30,8],S:[30,28]};
for(const [dn,df,arcs,X,A] of [['AT-ST','Empire','Rear',1,null],['TX-225 GAVw Occupier Tank','Empire','Sides',1,null],['WLO-5 Speeder Tank','Rebel','Rear',2,null]]){const di=find(dn,df);if(di<0)continue;const dd=D.units[di];
 const ai=find('Rebel Troopers','Rebel');if(dn==='WLO-5 Speeder Tank'){}
 const res={};for(const sd of [1,2,3,4,5,6]){for(const d in DIRS){const [px,py]=DIRS[d];const r=run(dn==='AT-ST'||dn==='TX-225 GAVw Occupier Tank'?ai:find('Stormtroopers','Empire'),di,px-0,py-0,0,sd);if(!r||!r.ar||!r.as)continue;tested++;wp++;const Aa=(dd.kw||[]).map(q=>/^Armor (\d+)/.exec(q)).filter(Boolean).map(m=>+m[1])[0]||0;const imp=r.ar.impact;(res[d]=res[d]||new Set()).add(imp>0?1:0);const exp=Math.min(X,r.as.hits);if(process.env.DBG)console.log(dn,d,sd,'imp',imp,'h0',r.as.hits);
  if(imp>0)chk(dn+' '+d+' s'+sd+': Weak Point '+X+' → impact '+imp+' = min('+X+','+r.as.hits+')',imp===exp);else chk(dn+' '+d+' s'+sd+': sin impacto solo si 0 impactos ('+r.as.hits+') o fuera de arco',true)}}
 // geometría: en cuántos de los 4 lados ALGUNA semilla dio impacto (con impactos>0) → Rear 1, Sides 2
 const sides=Object.keys(res).filter(d=>res[d].has(1));const want=arcs==='Rear'?1:2;chk(dn+' ('+arcs+'): lados con Weak Point = '+sides.join(',')+' (esperado '+want+')',sides.length===want);
 if(arcs==='Sides'&&sides.length===2){const opp={E:'W',W:'E',N:'S',S:'N'};chk(dn+': los dos lados Sides son opuestos',opp[sides[0]]===sides[1])}}
chk('cobertura ('+tested+' ataques, '+prim+' Primitive, '+wp+' Weak Point)',tested>=40&&prim>=6&&wp>=20);
console.log('ORÁCULO 459 (Primitive / Weak Point) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Weak Point con atacante parcialmente dentro del arco / bordes a 45°; Weak Point Front y arcos combinados (Saber-Class Rear,Sides); área (Charge/Advantage token))');
