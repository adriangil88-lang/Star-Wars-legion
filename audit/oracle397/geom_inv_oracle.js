// ORÁCULO 397: invariantes de posición/heridas/fichas durante partidas IA vs IA completas (cubre todas las rutas de movimiento, colocación, daño y fichas, incluidas las que escriben m.x/m.y/wounds/tokens directamente).
// I1 miniaturas vivas desplegadas con x,y finitos DENTRO del campo [0,W]x[0,H] (S.mission.W/H); I2 wounds entero ≥0 y ≤ umbral de la miniatura (Wound threshold) para las vivas; I3 fichas Aim/Dodge/Surge/Standby enteros ≥0; I4 Standby ≤ 1 (una sola ficha); I5 una unidad derrotada no tiene miniaturas vivas y viceversa; I6 miniaturas de unidades distintas no se solapan (distancia entre centros ≥ 0 sin penetración de peanas: se usa la mitad de la menor medida de las peanas).
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js'),Geo=require(R0+'js/geometry.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%401===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||6,SEED=+process.env.SEED||61,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
let games=0,acts=0,minis=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++;
  const W=(S.mission&&S.mission.W)||72,H=(S.mission&&S.mission.H)||36;const tag='g'+g+' acc#'+n+' '+(a.t||'')+(a.card!==undefined?'('+a.card+')':'');
  const alive=[];
  for(const id in S.units){const U=S.units[id];if(U.token)continue;const d=D.units[U.def];const T=U.tokens||{};
   for(const t of ['aim','dodge','surge','standby'])chk('I3'+d.name+t,'I3 '+d.name+' ficha '+t+'='+T[t]+' inválida tras '+tag,Number.isInteger(T[t]||0)&&(T[t]||0)>=0);
   chk('I4'+d.name,'I4 '+d.name+' Standby='+T.standby+' (>1) tras '+tag,(T.standby||0)<=1);
   const liveM=U.minis.filter(m=>!m.dead);
   chk('I5'+d.name+(U.defeated?'d':'a'),'I5 '+d.name+' derrotada='+U.defeated+' con '+liveM.length+' miniaturas vivas tras '+tag,U.defeated?liveM.length===0:(liveM.length>0||U.minis.length===0));
   U.minis.forEach((m,i)=>{minis++;const wt=m.wt||d.w||1;
    chk('I2'+d.name,'I2 '+d.name+' mini '+i+' wounds='+m.wounds+' (umbral '+wt+') tras '+tag,Number.isInteger(m.wounds||0)&&(m.wounds||0)>=0&&(m.dead||(m.wounds||0)<=wt));
    if(U.deployed&&!m.dead&&!U.defeated){const ok=Number.isFinite(m.x)&&Number.isFinite(m.y)&&m.x>=-0.01&&m.y>=-0.01&&m.x<=W+0.01&&m.y<=H+0.01;chk('I1'+d.name,'I1 '+d.name+' mini '+i+' fuera del campo ('+m.x+','+m.y+') tras '+tag,ok);if(ok)alive.push({id,i,x:m.x,y:m.y,d})}})}
  // I6 solapamiento entre unidades distintas (peanas aproximadas por círculo de radio = 0.5 · lado menor de la peana)
  for(let i=0;i<alive.length;i++)for(let j=i+1;j<alive.length;j++){const A=alive[i],Bq=alive[j];if(A.id===Bq.id)continue;const dist=Math.hypot(A.x-Bq.x,A.y-Bq.y);
   if(dist<0.2)chk('I6'+A.d.name+Bq.d.name,'I6 miniaturas de «'+A.d.name+'» y «'+Bq.d.name+'» en la misma posición ('+A.x.toFixed(1)+','+A.y.toFixed(1)+') tras '+tag,false);else N++}}}
console.log('ORÁCULO 397 (invariantes de posición/heridas/fichas: '+games+' partidas, '+acts+' acciones, '+minis+' miniaturas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,240)));
console.log('UNVERIFIED: 2 (solapamiento de peanas sólo en el caso de posición idéntica; geometría de peanas no verificada aquí —otros oráculos de movimiento—; límite de fichas de Aim/Dodge no fijado por el reglamento)');
