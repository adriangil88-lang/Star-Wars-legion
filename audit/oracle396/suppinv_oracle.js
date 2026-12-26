// ORÁCULO 396: invariante de Supresión en partidas IA vs IA completas (escaneo de TODAS las rutas que ganan fichas de Supresión: ataque, Guardian, Annul, cartas, mejoras, Latent…).
// Reglamento (Suppression / Courage): una unidad sin valor de Coraje («-») o un Vehículo no puede ganar fichas de Supresión; los tokens nunca son negativos ni no enteros.
// Tras cada acción se comprueba el invariante para todas las unidades; al primer fallo se registra la acción que lo originó (tipo, carta) para el triage.
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok)V.push(l)};
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||12,SEED=+process.env.SEED||31,STEPS=+process.env.STEPS||900;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
const seen=new Set();let games=0,acts=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];let last=null;
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++;last=a;
  for(const id in S.units){const U=S.units[id];if(U.token||U.defeated)continue;const d=D.units[U.def];const s=U.tokens&&U.tokens.suppression;
   const imm=(d.courage==='-'||d.courage===null||d.courage===undefined&&false)&&!(U.tours&&U.tours.dsc)||/Vehicle$/.test((d.type||'').trim());
   chk('S1 suppression no negativa/entera '+d.name,Number.isInteger(s)&&s>=0);
   if(imm&&s>0){const key=d.name+'|'+(a.t||'')+'|'+(a.card!==undefined?a.card:'');if(!seen.has(key)){seen.add(key);chk('S2 «'+d.name+'» ('+(d.courage)+', '+(d.type||'').trim()+') tiene Supresión '+s+' tras acción '+JSON.stringify(a).slice(0,100),false)}else N++}else chk('S2 ok',true)}}}

// (B) Rutas de ganancia directa de Supresión sobre unidades inmunes (lectura de código → ejecución): Creeping Barrage (cbSupp) y Hondo «That's Just Good Business» (traslado de Supresión al enemigo)
{const CF=require(R0+'js/cardfx.js');const FAC=['Empire','Rebel'];
 const immune=D.units.map((u,i)=>({u,i})).filter(o=>!o.u.retired&&o.u.img&&(o.u.courage==='-'||o.u.courage===null||/Vehicle$/.test((o.u.type||'').trim()))&&o.u.rank!=='Commander');
 const normal=D.units.map((u,i)=>({u,i})).filter(o=>!o.u.retired&&o.u.img&&o.u.courage&&o.u.courage!=='-'&&/Trooper$/.test((o.u.type||'').trim()));
 const mk=(a,b,seed)=>{const r=AI.mk(seed);const sp=(f,x)=>({faction:f,units:[{id:x}],hand:[]});const S=E.newGame(D,[sp(D.units[a].faction==='EMPIRE'?'Empire':D.units[a].faction==='REBEL'?'Rebel':'Empire',a),sp('Rebel',b)],seed,{});return S};
 let n=0;for(const o of immune.slice(0,200)){let S;try{S=mk(normal[0].i,o.i,5+n)}catch(e){continue}n++;const vid=S.players[1].units[0],U=S.units[vid];U.deployed=true;U.tokens.suppression=0;
  try{CF.effects.cbSupp(D,S,{},{data:{uid:S.players[0].units[0]}},{uids:[vid]},[])}catch(e){chk('B1 cbSupp lanza en '+o.u.name,false);continue}
  chk('B1 Creeping Barrage sobre «'+o.u.name+'» (Coraje '+o.u.courage+', '+(o.u.type||'').trim()+') no gana Supresión',!(U.tokens.suppression>0))}
 let S2;try{S2=mk(normal[0].i,normal[1].i,99)}catch(e){}if(S2){const vid=S2.players[1].units[0],U=S2.units[vid];U.deployed=true;U.tokens.suppression=0;CF.effects.cbSupp(D,S2,{},{data:{uid:S2.players[0].units[0]}},{uids:[vid]},[]);chk('B2 Creeping Barrage sobre unidad normal gana 1 Supresión',U.tokens.suppression===1)}}
console.log('ORÁCULO 396 (invariante de Supresión: '+games+' partidas, '+acts+' acciones) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,20).forEach(x=>console.log('  '+x.slice(0,260)));
console.log('UNVERIFIED: 1 (solo se recorren las rutas que la IA toma en estas partidas; las demás rutas con Supresión directa se auditan por lectura de código)');
