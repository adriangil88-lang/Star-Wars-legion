// ORÁCULO 468: SUPRESIÓN y PÁNICO en la activación (reglamento p.23-24, p.39-40).
//  Tras el Rally (dados blancos, 1 por ficha; eliminadas = evento rally.removed): s' = s − removed.
//  P1 Suprimida (s' ≥ Coraje) y no Pánico → 1 acción menos (Droid Trooper no pierde acción, p.40); P2 Pánico (s' ≥ 2×Coraje) → 0 acciones, ninguna acción ni gratuita;
//  P3 al terminar la activación en Pánico sin acciones: quita fichas de Supresión iguales al Coraje (no baja de 0); P4 sin Pánico: no quita fichas extra; P5 s'<Coraje → 2 acciones.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const pick=(fac,cour,droid)=>D.units.findIndex(u=>u.faction===fac&&u.img&&!u.dup_of&&/Trooper$/.test(u.type.trim())&&!/Vehicle|Emplacement/.test(u.type)&&(!!/Droid/.test(u.type))===droid&&u.courage===cour&&u.nmini>=1&&!(u.kw||[]).some(x=>/^(Unconcerned|Indomitable|Fearless|AI:)/.test(x)));
const UNITS=[['REBEL',1,false],['EMPIRE',1,false],['REBEL',2,false],['REPUBLIC',2,false],['EMPIRE',3,false],['SEPARATIST',1,true],['SEPARATIST',2,true]].map(([f,c,d])=>({f,c,d,id:pick(f,c,d)}));
let tested=0,pan=0,sup=0,none=0;
for(const U of UNITS){if(U.id<0){continue}const T=D.units[U.id].name+' (c'+U.c+(U.d?', Droid':'')+')';
 for(let s=0;s<=2*U.c+2;s++)for(let sd=1;sd<=3;sd++){
  const fm={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'}[U.f];const en=fm==='Empire'?'Rebel':'Empire';
  const S=E.newGame(D,[{faction:fm,units:[{id:U.id}],hand:[]},{faction:en,units:[{id:D.units.findIndex(u=>u.name===(en==='Empire'?'Stormtroopers':'Rebel Troopers')&&u.img&&!u.dup_of)}],hand:[]}],sd*5+s);S.pend=[];
  const uid=S.players[0].units[0],X=S.units[uid];X.deployed=true;X.minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});const eid=S.players[1].units[0];S.units[eid].deployed=true;S.units[eid].minis.forEach((m,i)=>{m.x=40;m.y=18+i;m.dead=false});
  S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];X.order={rank:'Corps',faceup:true};S.units[eid].order={rank:'Corps',faceup:true};X.tokens.suppression=s;
  let R=E.apply(D,S,{t:'activate',p:0,uid});if(R.error){chk(T+' s'+s+': activar '+R.error,false);continue}let st=R.state,evs=R.events||[],g=0;
  while(st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['skip'])[0]});if(q.error)break;st=q.state;evs=evs.concat(q.events||[])}
  const rem=evs.filter(e=>e.t==='rally').reduce((a,e)=>a+e.removed,0);const s2=st.units[uid].tokens.suppression;tested++;const L=T+' s'+s+'→'+s2;
  chk(L+': Rally quitó '+rem+' (s−removed)',s2===s-rem&&rem<=s);
  if(!st.cur){continue}const act=st.cur.actions;
  const exp=s2>=2*U.c?0:(s2>=U.c&&!U.d?1:2);if(exp===0)pan++;else if(exp===1)sup++;else none++;
  chk(L+': acciones '+exp+' ('+act+')',act===exp);
  if(exp===0){const A=E.apply(D,st,{t:'aim',p:0,uid});chk(L+': Pánico no puede hacer acciones',!!A.error);
   const F=E.apply(D,st,{t:'endActivation',p:0,uid});if(!F.error){chk(L+': fin en Pánico: Supresión '+Math.max(0,s2-U.c)+' ('+F.state.units[uid].tokens.suppression+')',F.state.units[uid].tokens.suppression===Math.max(0,s2-U.c))}else chk(L+': endActivation '+F.error,false)}
  else{const F=E.apply(D,st,{t:'endActivation',p:0,uid});if(!F.error)chk(L+': fin sin Pánico: Supresión intacta '+s2+' ('+F.state.units[uid].tokens.suppression+')',F.state.units[uid].tokens.suppression===s2);else chk(L+': endActivation '+F.error,false)}}}
chk('cobertura (pánico '+pan+', suprimida '+sup+', normal '+none+')',pan>=10&&sup>=10&&none>=10);
console.log('ORÁCULO 468 (Supresión / Pánico en la activación) : '+N+' comprobaciones, '+tested+' activaciones, '+UNITS.filter(u=>u.id>=0).length+' unidades');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (cbonus de Coraje (Disgraced/Inspiring Presence/mejoras) en Pánico; Indomitable (Rally con dados rojos); Panic por Commander aliado con Coraje mayor en activación)');
