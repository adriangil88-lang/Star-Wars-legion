// Prueba: el jugador azul elige borde largo (keep/swap) y el Territorio aliado cambia; AI lo decide
const Engine=require('./state.js'),fs=require('fs');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const mk=(fac)=>{const us=D.units.filter(u=>(u.faction||'').toUpperCase()===fac&&u.img&&!u.dup_of&&!/Vehicle/.test(u.type||''));const cmd=us.find(u=>u.rank==='Commander'),co=us.filter(u=>u.rank==='Corps');return {faction:fac,units:[cmd,co[0],co[1]].map(x=>({id:D.units.indexOf(x)})),hand:Object.keys(D.commands).filter(k=>D.commands[k].faction===undefined||true).slice(0,7)}};
for(const nm of ['BREAKTHROUGH','CONTACT, CONTACT!','OUTFLANK','CAULDRON']){
 const sp=[mk('EMPIRE'),mk('REBEL')];
 const A=Engine.newGame(D,sp,12345,{format:'standard',mission:nm,blue:0,cards:false});
 const B=Engine.newGame(D,sp,12345,{format:'standard',mission:nm,blue:0,edgeChoice:true});
 ok(B.pend&&B.pend[0]&&B.pend[0].eff==='edge'&&B.pend[0].p===0,nm+' pend edge');
 const keep=Engine.apply(D,JSON.parse(JSON.stringify(B)),{t:'decide',p:0,choice:'keep'});ok(!keep.error,nm+' keep '+keep.error);
 ok(JSON.stringify(keep.state.mission.t)===JSON.stringify(A.mission.t),nm+' keep = orientación actual');
 const sw=Engine.apply(D,JSON.parse(JSON.stringify(B)),{t:'decide',p:0,choice:'swap'});ok(!sw.error,nm+' swap');
 const flip=A.mission.t.map(r=>r.replace(/[BR]/g,c=>c==='B'?'R':'B'));
 // tras swap el territorio azul (B) es el que antes era rojo, orientado con el azul en su lado (arriba para p0)
 const cyB=t=>{let s=0,n=0;t.forEach((r,j)=>{for(const c of r.matchAll(/B/g)){s+=j;n++}});return s/n};
 ok(cyB(sw.state.mission.t)<A.mission.t.length/2,nm+' azul arriba tras swap');
 const pj=m=>JSON.stringify(m.poi.map(p=>[p.x,p.y]));const rot=m=>JSON.stringify(m.poi.map(p=>[72-p.x,36-p.y]));ok(pj(sw.state.mission)===rot(A.mission),nm+' swap = mapa girado 180 (POI)');
 console.log(nm,'keep=orig',JSON.stringify(keep.state.mission.t)===JSON.stringify(A.mission.t),'swap POI distinto',JSON.stringify(sw.state.mission.poi.map(p=>[p.x,p.y]))!==JSON.stringify(A.mission.poi.map(p=>[p.x,p.y])));
}
console.log(fail?'fallos '+fail:'edge OK');
// La IA (azul) resuelve el pend de borde para los 3 niveles
{const AI=require('./ai.js');const sp=[mk('EMPIRE'),mk('REBEL')];
 for(const lv of ['easy','medium','hard']){
  const S=Engine.newGame(D,sp,777,{format:'standard',mission:'CONTACT, CONTACT!',blue:1,edgeChoice:true});
  const r=AI.mk(5);const a=AI.choose?AI.choose(D,S,1,lv,r):null;
  console.log(lv,'acción IA',JSON.stringify(a)&&JSON.stringify(a).slice(0,90));
  if(!a||a.t!=='decide'||!['keep','swap'].includes(a.choice)){console.log('FALLO IA no decide borde',lv);process.exitCode=1}
 }}
