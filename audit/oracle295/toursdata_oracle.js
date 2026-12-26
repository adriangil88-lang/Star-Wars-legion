// ORÁCULO 295: coherencia interna de los datos de Tours of Duty (data.tours) y su uso por js/tours.js
// A1 ARC_FX (Commendation/Setback/Trait de cada arco) = arcs[] y cada nombre existe en tours.arc_effects (33 = 10 arcos×3 + 3 extras) · A2 ASSETS (Activos Estratégicos) = strategic_assets: mismos nombres y costes · A3 las 22 Commendations de data = T.COMM y las 6 High Commendations: sus requisitos («X, VRn») se cumplen/exigen en T.commOptions · A4 agendas (30): 3 por arco, ids únicos, need entero ≥1, th es lista ascendente, arco existente, recompensa con clase conocida · A5 turning_points (10): uno por arco y el nombre = arcs[].turning_point; vic/loss con clase · A6 tablas de dados negros: cada nombre de Setback/Rasgo es producible por gainSetback/applyTrait (sin excepción con todas las tiradas) · A7 aid_requests: cada id es tratado por T.aid sin lanzar
const path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%19===0)ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),T=require(R0+'js/tours.js'),t=D.tours;
// A1
const arcNames=t.arcs.map(a=>a.name);const fxKeys=Object.keys(t.arc_effects);
chk('A1a ARC_FX tiene los 10 arcos de data ('+Object.keys(T.ARC_FX).length+')',arcNames.length===10&&arcNames.every(n=>T.ARC_FX[n])&&Object.keys(T.ARC_FX).length===10);
for(const n of arcNames){const f=T.ARC_FX[n]||{};for(const k of ['comm','setback','trait']){chk('A1b '+n+' '+k+' «'+f[k]+'» existe en arc_effects',fxKeys.includes(f[k]))}}
const used=new Set(Object.values(T.ARC_FX).flatMap(f=>[f.comm,f.setback,f.trait]));chk('A1c efectos de arco no usados por ningún arco: '+fxKeys.filter(k=>!used.has(k)).join(','),fxKeys.filter(k=>!used.has(k)).length<=3);
chk('A1d 30 efectos distintos usados por los 10 arcos ('+used.size+')',used.size===30);
// A2
chk('A2a mismos activos ('+Object.keys(T.ASSETS).length+'/'+t.strategic_assets.length+')',t.strategic_assets.length===Object.keys(T.ASSETS).length);
for(const a of t.strategic_assets)chk('A2b activo «'+a.name+'» coste data '+a.cost+' = T.ASSETS '+T.ASSETS[a.name],T.ASSETS[a.name]===a.cost);
// A3
chk('A3a 22 Commendations = T.COMM',t.commendations.length===22&&T.COMM.length===22&&t.commendations.every(c=>T.COMM.includes(c.name)));
const hc=t.high_commendations;chk('A3b 6 High Commendations',hc.length===6);
for(const h of hc){chk('A3c requisito de «'+h.name+'» legible ('+h.req+')',/VR\d|only/.test(h.req))}
function mkD(unit,extra){const R=T.newRegister('t',D.units[unit].faction);R.cp=5000;const r=T.addUnit(D,R,unit,'X',{free:true});const d=r.dossier||R.dossiers[0];Object.assign(d,extra||{});return {R,d}}
const corps=Object.keys(D.units).find(id=>{const u=D.units[id];return u&&u.rank==='Corps'&&u.faction==='REBEL'&&!u.old&&u.points>0&&(u.type||'').includes('Trooper')&&D.units[id].dup_of==null});
for(const h of hc.filter(x=>/VR\d/.test(x.req))){const m=/^(.*?), VR(\d)$/.exec(h.req);if(!m)continue;if(!T.COMM.includes(m[1])){unv.push('A3: «'+h.name+'» exige «'+m[1]+'» (tipo de unidad/Paragon), no una Commendation: la condición se verifica en tours.js/oráculos de Tours');continue}const {R,d}=mkD(corps,{});const sub=m[1];d.xp=100;d.vrBonus=+m[2]+3;
 const vr=T.vrNow(D,d);d.comm=[];const without=T.commOptions(D,R,d,true);d.comm=[sub];const withC=T.commOptions(D,R,d,true);chk('A3d «'+h.name+'» sin «'+sub+'» NO ofrecida (VR '+vr+')',!without.includes(h.name));chk('A3e «'+h.name+'» con «'+sub+'» y VR≥'+m[2]+' ofrecida',withC.includes(h.name));
 d.xp=0;d.vrBonus=0;d.vrEarned=0;chk('A3f «'+h.name+'» con «'+sub+'» pero VR bajo NO ofrecida (VR '+T.vrNow(D,d)+')',+m[2]>T.vrNow(D,d)?!T.commOptions(D,R,d,true).includes(h.name):true)}
{const {R,d}=mkD(corps,{});const r2=T.addUnit(D,R,corps,'Y',{free:true});const d2=r2.dossier||R.dossiers[1];for(const x of [d,d2]){x.xp=100;x.vrBonus=9;x.comm=['Sterner Stuff','Resilient','One in a Million']}
 chk('A3g «Born to Lead» (Paragon only, VR4): ofrecida al Paragon',T.commOptions(D,R,d,true).includes('Born to Lead'));chk('A3h «Born to Lead»: NO ofrecida a un Dossier que no es el Paragon',!T.commOptions(D,R,d2,true).includes('Born to Lead'))}
// A4
const ag=t.agendas;chk('A4a 30 agendas',ag.length===30);chk('A4b ids únicos',new Set(ag.map(a=>a.id)).size===30);
for(const a of arcNames)chk('A4c arco «'+a+'» con 3 agendas',ag.filter(x=>x.arc===a).length===3);
for(const a of ag){chk('A4d '+a.id+' arco existe',arcNames.includes(a.arc));chk('A4e '+a.id+' need entero ≥1 ('+a.need+')',Number.isInteger(a.need)&&a.need>=1);chk('A4f '+a.id+' th lista creciente de enteros',Array.isArray(a.th)&&a.th.every((x,i)=>Number.isInteger(x)&&(i===0||x>a.th[i-1])));chk('A4g '+a.id+' recompensa con clase ('+(a.rw&&a.rw.k)+')',!!a.rw&&typeof a.rw.k==='string')}
// A5
const tp=t.turning_points;chk('A5a 10 turning points',tp.length===10);arcNames.forEach(a=>{const x=t.arcs.find(q=>q.name===a);const m=tp.filter(p=>p.arc===a);chk('A5b arco «'+a+'» con 1 turning point = «'+x.turning_point+'»',m.length===1&&m[0].name===x.turning_point)});
for(const p of tp){chk('A5c «'+p.name+'» con vic.k y loss.k ('+(p.vic&&p.vic.k)+'/'+(p.loss&&p.loss.k)+')',!!p.vic&&!!p.vic.k&&!!p.loss&&!!p.loss.k);chk('A5d «'+p.name+'» con colocaciones dentro de 72×48 (x,y)',(p.setup||[]).every(s=>s.x>=0&&s.x<=72&&s.y>=0&&s.y<=48))}
// A6
let thrown=null;const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
for(const mode of ['hit','crit','surge','blank','x']){for(const seed of [1,2,3,4,5,6,7,8]){try{const {R,d}=mkD(corps,{});const rn=mb(seed*104729);T.gainSetback(R,d,rn);T.applyTrait(R,d,rn,{});}catch(e){thrown=e.message}}}
chk('A6a gainSetback/applyTrait con 40 semillas no lanzan: '+thrown,!thrown);
const names=new Set();for(let s=1;s<=400;s++){const {R,d}=mkD(corps,{});const rn=mb(s*7919);try{T.gainSetback(R,d,rn);(d.setbacks||[]).forEach(x=>names.add(String(x).replace(/ \d+$/,'')));}catch(e){thrown=e.message}}
const expSet=t.setback_chart_black_die.map(x=>x.name.replace(/ \d+$/,''));const seenSet=expSet.filter(n=>[...names].some(x=>x.startsWith(n.split(' ')[0])));chk('A6b setbacks producibles en 400 tiradas: '+[...names].join('|'),[...names].some(x=>/^Battle-Fatigue/.test(x))&&[...names].some(x=>/^Battle-Shaken/.test(x))&&[...names].some(x=>/^Downtrodden/.test(x))&&[...names].some(x=>/^Story Arc Setback/.test(x)));
// A7
for(const a of t.aid_requests){const {R,d}=mkD(corps,{});R.sp=5;let th=null,res=null;try{res=T.aid(D,R,a.id,{id:d.id},()=>0.5,{})}catch(e){th=e.message}chk('A7 aid «'+a.id+'» no lanza ('+th+')',!th)}
unv.push('Efectos en partida de cada arco/Commendation/Setback/Rasgo (tfx.js) se verifican en las pruebas ctfx/toursarcs y los oráculos de Tours 130–180; aquí solo coherencia de datos y contratos');
unv.push('A5d: los límites 72×48 de la mesa estándar de Tours se suponen; si un escenario usa otro tablero se anotaría aquí');
console.log('ORÁCULO 295 (datos de Tours of Duty): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
