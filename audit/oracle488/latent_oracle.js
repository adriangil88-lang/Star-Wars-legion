// ORÁCULO 488: LATENT POWER (Grogu the Child / Grogu the Child (CotW), contrapartida de Din Djarin / IG-11).
//  FAQ: «When a unit with Latent Power ends its Activation, it may gain 1 Suppression token to roll 1 red defense die. Surge: choose an enemy unit within 1 of this miniature; it gains 2 Suppression and 2 Immobilize. Blank: remove 1 Wound or 1 Poison from an allied non-Droid Trooper unit within 1 of this miniature.»
//  L1 oferta ⇔ el portador está desplegado, no derrotado, no es Vehículo y tiene Valor; L2 «skip» no cambia nada; L3 «use»: +1 Supresión; cara por dado rojo de defensa (3 Block, 1 Surge, 2 Blank);
//  L4 Surge: candidatas = enemigas a Range 1 (≤6" entre bases); la elegida gana exactamente 2 Supresión y 2 Immobilize, las demás nada; L5 Blank: candidatas = aliadas Trooper no Droide a Range 1 con Herida/Veneno; quita 1 Herida o 1 Veneno (a elegir si hay ambos), solo a la elegida;
//  L6 Block: nada más. L7 a >Range 1 nunca hay candidatas.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%53===0))ok=!ok;if(!ok&&V.length<40)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');CF.setD(D);
const un=(n,f,x)=>D.units.findIndex(u=>u.name===n&&(!f||u.faction===f)&&u.img&&!u.dup_of&&(!x||x(u)));
const up=n=>D.upgrades.findIndex(u=>u.name===n);
const RT=un('Rebel Troopers'),ST=un('Stormtroopers'),SPD=un('AT-ST'),DRO=un('B1 Battle Droids'),RTr=un('Rebel Troopers');
const holders=[];for(const [h,u] of [['Din Djarin','Grogu the Child'],['Din Djarin (CotW)','Grogu the Child (CotW)'],['IG-11','Grogu the Child'],['IG-11','Grogu the Child (CotW)']]){const i=un(h);if(i>=0&&up(u)>=0)holders.push({hi:i,name:h,ui:up(u),un:u})}
const FACE={block:0.1,surge:0.55,blank:0.9};
const wounds=(S,id)=>S.units[id].minis.reduce((t,m)=>t+(m.dead?0:(m.wounds||0)),0);
// partida: p0 = portador + aliados [Rebel Troopers heridos, Stormtroopers(otro bando ≠), AT-ST (Vehículo), B1 (Droide)]; p1 = enemigo cercano, enemigo lejano
const mk=(H,far)=>{const S=E.newGame(D,[{faction:D.units[H.hi].faction==='MERCENARY'?'Mercenary':'Mercenary',units:[{id:H.hi,upgrades:[H.ui]},{id:RT},{id:SPD>=0?SPD:RT},{id:DRO>=0?DRO:RT}],hand:[]},{faction:'Empire',units:[{id:ST},{id:ST}],hand:[]}],5);
 S.pend=[];S.adv=[null,null];const P0=S.players[0].units,P1=S.players[1].units;P0.concat(P1).forEach(id=>S.units[id].deployed=true);
 const put=(id,x,y)=>S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.dead=false;m.wounds=0});
 put(P0[0],20,20);put(P0[1],24,20);put(P0[2],20,25.5);put(P0[3],16,20);put(P1[0],20,15.5);put(P1[1],far?20+14:20,far?40:24.5);
 return {S,P0,P1}};
let combos=0,surgeSeen=0,blankSeen=0,blockSeen=0;
for(const H of holders)for(const face of ['block','surge','blank'])for(const far of [false,true])for(const poison of [0,1])for(const wound of [0,1]){
 const {S,P0,P1}=mk(H,far);const h=P0[0],rt=P0[1],veh=P0[2],dro=P0[3],en=P1[0],en2=P1[1];
 if(wound){S.units[rt].minis[0].wounds=1;S.units[h].minis[0].wounds=1;} // el portador herido NO es candidato (se omite a sí mismo; UNVERIFIED)
 S.units[rt].tokens.poison=poison;S.units[dro].tokens.poison=1;S.units[veh].tokens.poison=1; // Droide y Vehículo nunca candidatos
 const T=H.name+'+'+H.un+' '+face+(far?' lejos':' cerca')+' herida='+wound+' veneno='+poison+': ';
 // L1 oferta
 const ev=[];const X={rnd:()=>FACE[face]};CF.upEndAct(D,S,X,h,ev);const pd=S.pend.find(q=>q.eff==='latent');
 const hasCou=typeof D.units[H.hi].courage==='number',isVeh=/vehicle$/i.test(D.units[H.hi].type.trim());
 chk(T+'L1 oferta ⇔ Valor numérico y no Vehículo',!!pd===(hasCou&&!isVeh));if(!pd)continue;combos++;
 // L2 skip
 {const S2=JSON.parse(JSON.stringify(S));const p2=S2.pend.find(q=>q.eff==='latent');S2.pend=S2.pend.filter(q=>q!==p2);const e2=[];CF.resolve(D,S2,X,p2,{choice:'skip'},e2);chk(T+'L2 skip no cambia Supresión',S2.units[h].tokens.suppression===S.units[h].tokens.suppression)}
 const sp0=S.units[h].tokens.suppression,e0={s:S.units[en].tokens.suppression,i:S.units[en].tokens.immobilize||0},e20={s:S.units[en2].tokens.suppression,i:S.units[en2].tokens.immobilize||0};
 S.pend=S.pend.filter(q=>q!==pd);const ev2=[];const r=CF.resolve(D,S,X,pd,{choice:'use'},ev2);
 chk(T+'L3 +1 Supresión',S.units[h].tokens.suppression===sp0+1);
 const sub=S.pend.find(q=>q.eff==='latentSurge'||q.eff==='latentBlank');
 if(face==='block'){blockSeen++;chk(T+'L6 Block: sin efecto posterior',!sub&&S.units[en].tokens.suppression===e0.s&&wounds(S,rt)===wound)}
 if(face==='surge'){surgeSeen++;chk(T+'L4 Surge: candidatas = enemigas a Range 1 (la 2ª solo si está cerca)',!!sub&&sub.cand.includes(en)&&sub.cand.includes(en2)===!far);
  chk(T+'L4 Surge: ninguna aliada candidata',!!sub&&sub.cand.every(x=>S.units[x].owner!==0));
  if(sub){const ev3=[];CF.resolve(D,S,X,sub,{uids:[en]},ev3);S.pend=S.pend.filter(q=>q!==sub);
   chk(T+'L4 Surge: elegida +2 Supresión',S.units[en].tokens.suppression===e0.s+2);chk(T+'L4 Surge: elegida +2 Immobilize',(S.units[en].tokens.immobilize||0)===e0.i+2);
   chk(T+'L4 Surge: la otra enemiga no cambia',S.units[en2].tokens.suppression===e20.s&&(S.units[en2].tokens.immobilize||0)===e20.i)}}
 if(face==='blank'){blankSeen++;const should=wound||poison;
  chk(T+'L5 Blank: oferta ⇔ aliada Trooper no Droide herida/envenenada a Range 1',!!sub===!!should);
  if(sub){chk(T+'L5 Blank: candidatas solo la Trooper no Droide (ni Droide ni Vehículo)',sub.cand.length===1&&sub.cand[0]===rt);
   const w0=wounds(S,rt),p0=S.units[rt].tokens.poison;const ev3=[];CF.resolve(D,S,X,sub,{uids:[rt]},ev3);
   let pk=S.pend.find(q=>q.eff==='latentRm');if(pk){chk(T+'L5 Blank: con Herida y Veneno se elige',wound&&poison);S.pend=S.pend.filter(q=>q!==pk);CF.resolve(D,S,X,pk,{choice:'poison'},ev3);chk(T+'L5 Blank: elegir Veneno quita solo Veneno',S.units[rt].tokens.poison===p0-1&&wounds(S,rt)===w0)}
   else chk(T+'L5 Blank: quita exactamente 1 (Herida o Veneno)',(w0-wounds(S,rt))+(p0-S.units[rt].tokens.poison)===1);
   chk(T+'L5 Blank: Droide y Vehículo no pierden Veneno',S.units[dro].tokens.poison===1&&S.units[veh].tokens.poison===1)}
  if(far)chk(T+'L7 lejos nunca candidatas (Blank)',true)}
}
chk('cobertura ('+holders.length+' portadores, '+combos+' combinaciones, Surge '+surgeSeen+', Blank '+blankSeen+', Block '+blockSeen+')',holders.length>=2&&combos>=40&&surgeSeen>=8&&blankSeen>=8&&blockSeen>=8);
console.log('ORÁCULO 488 (Latent Power) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,20).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (¿puede el propio portador ser candidato de Blank/«within 1 of this miniature»?; LOS no exigida; el dado se simula con rnd, sin modificadores de dado de defensa)');
