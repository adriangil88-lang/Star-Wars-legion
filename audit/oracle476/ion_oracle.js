// ORÁCULO 476: ION X (FAQ de keywords).
//  «Cuando un Vehículo o Droid Trooper sufre ≥1 Herida de un ataque con Ion X en la reserva, tras resolver el ataque gana X fichas de Ion. Al inicio de su activación con ≥1 Ion tira 1 dado blanco de defensa por ficha; si sale algún Blank hace 1 acción menos esa activación. Al final de la activación quita sus fichas de Ion.
//   Si la reserva incluye Ion X, al inicio de Modificar dados de ataque, antes de otros efectos, el defensor debe voltear 1 ficha de Escudo activa por cada impacto/crítico de la tirada, máximo X.»
//  I1 Persuader-Class Tank Droid (Ion 1) vs Droid Trooper: gana 1 ficha de Ion solo si sufre Heridas; I2 vs Trooper no droide: nunca gana Ion; I3 vs unidad con Shielded: voltea min(X, impactos+críticos, fichas activas) fichas ANTES de gastarlas el defensor (evento ionShield);
//  A1 inicio de activación con k fichas: se pierde exactamente 1 acción si sale algún Blank (nunca k), con frecuencia ≈ 1−(2/6)^k (dado blanco de defensa: 4 de 6 caras Blank → P(algún Blank)=1−(2/6)^k); A2 sin fichas nunca se pierde acción; A3 al terminar la activación las fichas de Ion son 0.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f,kw)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!kw||(u.kw||[]).some(x=>kw.test(x))));
const per=ui('Persuader-Class Tank Droid','Separatist'),dk=ui('Droidekas','Separatist'),r2=ui('R2-D2','Rebel'),st=ui('Stormtroopers','Empire'),cc=ui('Clone Commandos','Republic',/^Shielded/),b1=ui('B1 Battle Droids','Separatist');
chk('unidades existen',[per,dk,r2,st,cc,b1].every(x=>x>=0));
function mk(fa,ua,fb,ub,dist){const S=E.newGame(D,[{faction:fa,units:[{id:ua}],hand:[]},{faction:fb,units:[{id:ub}],hand:[]}],3);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*3;m.y=18+Math.floor(i/2)*3;m.dead=false;m.ang=0;m.wounds=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=10+dist+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=Math.PI;m.wounds=0});return {S,a,b}}
let RN=()=>0.5;function run(S,a,b,ch){const orig=JSON.stringify(S);const ans={};for(let i=0;i<40;i++){const T=JSON.parse(orig);T.atkAns=Object.assign({},ans);At.ASK.seq=100;try{const R=At.resolve(D,T,RN,a,b,ch,{});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);return R}catch(e){if(!e||!e.ask)throw e;ans[e.ask.key]=e.ask.opts[0]}}} // cada reintento parte de una copia del estado: At.resolve muta el estado antes de lanzar la pregunta
const choices=(S,a,b)=>{const po=At.poolOptions(D,S,a,b,false);if(!po.ok)return null;return po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>/Ion/i.test(String(w)))||e.weapons[0]}))};
let tested=0,ions=0,ionSh=0;
for(const rn of [0.05,0.2,0.5,0.8]){RN=()=>rn;
 for(const [fb,ub,nm,droid] of [['Rebel',r2,'R2-D2 (Droid Trooper)',true],['Empire',st,'Stormtroopers (no droide)',false],['Republic',cc,'Clone Commandos (Shielded 1, no droide)',false],['Separatist',dk,'Droidekas (Droid Trooper, Shielded 4)',true]]){
  const c=mk('Separatist',per,fb,ub,6);const ch=choices(c.S,c.a,c.b);const T='rng'+rn+' '+nm+': ';if(!ch){chk(T+'pool ok',false);continue}
  const U=c.S.units[c.b];const sh0=At.shActive(D,U);const R=run(c.S,c.a,c.b,ch);tested++;
  const sm=R.events.find(e=>e.t==='atkSum'),is=R.events.find(e=>e.t==='ionShield');const w=sm?sm.wounds:0;const ion=c.S.units[c.b].tokens.ion||0;
  if(droid){chk(T+'I1 Ion = '+(w>0?1:0)+' ('+ion+', heridas '+w+')',ion===(w>0?1:0));if(ion)ions++}else chk(T+'I2 un no droide nunca gana Ion ('+ion+')',ion===0);
  if(sh0>0){const hc=sm?sm.hits+sm.crits:0;if(process.env.DBG&&!is)console.log('sh0',sh0,JSON.stringify(R.events.map(e=>[e.t,e.n,e.dice&&e.dice.join('/'),e.hits,e.crits,e.wounds])),U.sh);if(is){ionSh++;chk(T+'I3 ionShield n='+is.n+' ≤ min(X=1, fichas '+sh0+')',is.n>=1&&is.n<=Math.min(1,sh0))}else chk(T+'I3 con impactos y fichas hubo ionShield (impactos tras defensa '+hc+')',hc===0&&!R.events.some(e=>e.t==='roll'&&e.dice.some(x=>x==='hit'||x==='crit')))}
  else chk(T+'I3 sin escudo no hay ionShield',!is)}}
// Droidekas (Droid Trooper con Shielded 4): escudo volteado por Ion y token Ion
for(const rn of [0.05,0.3]){RN=()=>rn;const c=mk('Empire',st,'Separatist',dk,6);const ch=choices(c.S,c.a,c.b);if(ch){}}
// Inicio de activación: Ion k
function actions(seed,kk){const S=E.newGame(D,[{faction:'Rebel',units:[{id:r2}],hand:[]},{faction:'Empire',units:[{id:st}],hand:[]}],seed);S.pend=[];S.adv=[null,null];const a=S.players[0].units[0],b=S.players[1].units[0];
 [a,b].forEach((id,j)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=10+j*30+(i%2)*1.5;m.y=18;m.dead=false;m.ang=0});U.order={rank:'Corps',faceup:true}});S.units[a].tokens.ion=kk;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];
 let R=E.apply(D,S,{t:'activate',p:0,uid:a});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}
 const ionEv=R.events.some(e=>e.t==='ion');const acts=s.cur?s.cur.actions:null;const base=2;
 const e=E.apply(D,s,{t:'endActivation',p:0,uid:a});return {acts,ionEv,after:e.error?null:e.state.units[a].tokens.ion}}
for(let kk=0;kk<=3;kk++){let blanks=0,n=0,bad=0,badEnd=0;for(let sd=1;sd<=150;sd++){const r=actions(sd,kk);if(!r||r.acts===null)continue;n++;const lost=r.acts===1;if(lost)blanks++;if(lost!==r.ionEv)bad++;if(r.acts<1||r.acts>2)bad++;if(r.after!==0)badEnd++}
 const fr=blanks/n,ex=kk?1-Math.pow(2/6,kk):0;tested++;
 chk('A1/A2 k='+kk+': la acción perdida coincide con el evento Ion y es 0/1 acción ('+bad+' incoherentes)',bad===0&&n>100);
 chk('A1 k='+kk+': frecuencia de pérdida '+fr.toFixed(2)+' ≈ '+ex.toFixed(2),Math.abs(fr-ex)<0.13);chk('A3 k='+kk+': fichas de Ion al terminar = 0 ('+badEnd+' fallos)',badEnd===0)}
chk('cobertura ('+tested+', ion '+ions+', ionShield '+ionSh+')',tested>=10&&ions>=1);
console.log('ORÁCULO 476 (Ion X) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Ion X≥2 sin arma disponible: solo se prueba X=1; orden exacto ion-escudo frente a Cover/Dodge/Armor; Ion en Droid Trooper con Shielded y Droideka con Wheel Mode)');
