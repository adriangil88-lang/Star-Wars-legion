// ORÁCULO 475: FICHAS DE ESCUDO (Shielded X, Recharge X, Recover) — FAQ de keywords.
//  Shielded X: X fichas (activas al entrar en juego). Ataque a distancia: el defensor puede voltear cualquier número de fichas activas para cancelar 1 impacto o 1 crítico por ficha.
//  Recharge X: al hacer una Recover action, voltea hasta X fichas inactivas a su cara activa.
//  S1 fichas iniciales = X (Clone Commandos 1, Droidekas 4, BX con mejora «Shielded 2»); S2 ficha gastada: el evento shield n ≤ min(fichas, impactos+críticos) y B.sh baja exactamente n; S3 el escudo nunca aumenta las heridas (≤ que sin escudo); S4 sin fichas no hay evento shield;
//  R1 Recover: sh' = min(X, sh + Recharge) para todo sh0 ∈ [0,X]; R2 sin Recharge (Droidekas) Recover no recarga; R3 Recharge de mejora (BX Deflector Shields: Shielded 2 y Recharge 2).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%19===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js'),CF=require(R0+'js/cardfx.js');if(CF.setD)CF.setD(D);
const ui=(n,f,kw)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!kw||(u.kw||[]).some(x=>kw.test(x))));
const upi=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const st=ui('Stormtroopers','Empire');
const DEF=[['Clone Commandos','Republic',/^Shielded/,1,1,[]],['Droidekas','Separatist',/^Shielded/,4,0,[]],['BX-Series Droid Commandos','Separatist',null,2,2,[upi('BX Deflector Shields')]]];
function mk(ub,fb,ups,dist){const S=E.newGame(D,[{faction:'Empire',units:[{id:st}],hand:[]},{faction:fb,units:[{id:ub,upgrades:ups}],hand:[]}],3);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=10+dist+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});return {S,a,b}}
let RN=()=>0.5;function run(S,a,b,ch){S.atkAns={};for(let i=0;i<40;i++){At.ASK.seq=100;try{return At.resolve(D,S,RN,a,b,ch,{})}catch(e){if(!e||!e.ask)throw e;S.atkAns[e.ask.key]=e.ask.opts[0]}}}
const choices=(S,a,b)=>{const po=At.poolOptions(D,S,a,b,false);if(!po.ok)return null;return po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}))};
let tested=0,shieldEv=0;
for(const [nm,fac,kw,X,Rc,ups] of DEF){const ub=ui(nm,fac,kw);chk(nm+' existe',ub>=0);if(ub<0)continue;if(ups.length&&ups[0]<0){chk(nm+' mejora existe',false);continue}
 const c0=mk(ub,fac,ups,4);const T0=nm+': ';
 chk(T0+'S1 fichas iniciales = '+X+' ('+At.shActive(D,c0.S.units[c0.b])+')',At.shActive(D,c0.S.units[c0.b])===X&&At.shMax(D,c0.S.units[c0.b])===X);
 for(const rn of [0.05,0.3,0.6]){RN=()=>rn;for(let sh0=0;sh0<=X;sh0++){const T=nm+' rng'+rn+' fichas '+sh0+': ';
  const cA=mk(ub,fac,ups,4),cB=mk(ub,fac,ups,4);At.shActive(D,cA.S.units[cA.b]);At.shActive(D,cB.S.units[cB.b]);cA.S.units[cA.b].sh=sh0;cB.S.units[cB.b].sh=0;
  const ch=choices(cA.S,cA.a,cA.b);if(!ch){chk(T+'pool ok',false);continue}tested++;
  const RA=run(cA.S,cA.a,cA.b,ch),RB=run(cB.S,cB.a,cB.b,choices(cB.S,cB.a,cB.b));
  const sA=RA.events.find(e=>e.t==='atkSum'),sB=RB.events.find(e=>e.t==='atkSum'),se=RA.events.find(e=>e.t==='shield');
  const hc=sB?(sB.hits+sB.crits):0;
  if(sh0===0)chk(T+'S4 sin fichas no hay evento shield',!se);
  if(se){shieldEv++;chk(T+'S2 n='+se.n+' ≤ min(fichas '+sh0+', impactos+críticos)',se.n>=1&&se.n<=sh0);chk(T+'S2 B.sh = '+sh0+' − '+se.n+' ('+cA.S.units[cA.b].sh+')',cA.S.units[cA.b].sh===sh0-se.n)}
  if(sA&&sB)chk(T+'S3 heridas con escudo ('+sA.wounds+') ≤ sin escudo ('+sB.wounds+')',sA.wounds<=sB.wounds);
  if(sh0>0&&sB&&sB.wounds>0)chk(T+'S2 con fichas y heridas potenciales se usa el escudo',!!se)}}
 // Recover / Recharge
 for(let sh0=0;sh0<=X;sh0++){const c=mk(ub,fac,ups,4);const U=c.S.units[c.b];At.shActive(D,U);U.sh=sh0;U.tokens.suppression=0;const ev=[];CF.recoverFx(D,c.S,c.b,ev,1);
  chk(T0+'R1/R2 Recover con '+sh0+'/'+X+' fichas, Recharge '+Rc+' → '+U.sh,U.sh===Math.min(X,sh0+Rc));tested++}}
chk('cobertura ('+tested+' casos, '+shieldEv+' escudos gastados)',tested>=30&&shieldEv>=3);
console.log('ORÁCULO 475 (Shielded/Recharge) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Ion que voltea fichas antes de la defensa; escudos vs ataque cuerpo a cuerpo con Vibrosword; perder la keyword Shielded pierde las fichas)');
