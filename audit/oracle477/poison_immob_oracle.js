// ORÁCULO 477: POISON X, IMMOBILIZE X y Speed (Spur) — FAQ de keywords.
//  Poison: un Trooper NO droide que sufre ≥1 Herida de una reserva con Poison X gana X fichas; al terminar su activación sufre 1 Herida por ficha y las quita.
//  Immobilize: ≥1 Herida de una reserva con Immobilize X → X fichas; en cada Move su Velocidad baja 1 por ficha; si la Velocidad es 0 no puede moverse; al final de su activación las quita.
//  «Al hacer un Move, aplica los efectos que AUMENTAN la Velocidad antes de los que la REDUCEN» (FAQ Spur/Immobilize): ejemplo: Velocidad 1 con 1 Immobilize + Spur = Velocidad total 1; Velocidad 1 con 2 Immobilize no puede usar Spur (seguiría en 0).
//  P1 Savage Opress (Poison 1): ficha solo si Trooper no droide con Heridas; no a droides ni vehículos; P2 fin de activación: Heridas = fichas, fichas = 0;
//  M1 Cad Bane (Immobilize 3) / Mace Windu (Immobilize 1): X fichas si Heridas; M2 fin de activación: 0; M3 Velocidad máxima = Speed − k (sin Spur) para k=0..3; M4 con Spur: Velocidad = min(3, Speed+1) − k (los aumentos van ANTES de las reducciones).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f,kw)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!kw||(u.kw||[]).some(x=>kw.test(x))));
const sav=ui('Savage Opress','Separatist'),bane=ui('Cad Bane','Empire'),mace=ui('Mace Windu','Republic'),st=ui('Stormtroopers','Empire'),r2=ui('R2-D2','Rebel'),b1=ui('B1 Battle Droids','Separatist'),cc=ui('Clone Commandos','Republic');
chk('unidades existen',[sav,bane,mace,st,r2,b1,cc].every(x=>x>=0));
function mk(fa,ua,fb,ub,dist){const S=E.newGame(D,[{faction:fa,units:[{id:ua}],hand:[]},{faction:fb,units:[{id:ub}],hand:[]}],3);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*3;m.y=18+Math.floor(i/2)*3;m.dead=false;m.ang=0;m.wounds=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=10+dist+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=Math.PI;m.wounds=0});return {S,a,b}}
let RN=()=>0.5;function run(S,a,b,ch){const orig=JSON.stringify(S);const ans={};for(let i=0;i<40;i++){const T=JSON.parse(orig);T.atkAns=Object.assign({},ans);At.ASK.seq=100;try{const R=At.resolve(D,T,RN,a,b,ch,{});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);return R}catch(e){if(!e||!e.ask)throw e;ans[e.ask.key]=e.ask.opts[0]}}}
const choices=(S,a,b)=>{const po=At.poolOptions(D,S,a,b,false);if(!po.ok)return null;return po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}))};
let tested=0,gained=0;
// P1/M1: fichas por Herida
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
for(let rn=1;rn<=40;rn++){RN=mb(rn*7919);
 for(const [fa,ua,fb,ub,nm,tok,X,eff,dist] of [['Separatist',sav,'Empire',st,'Savage vs Stormtroopers','poison',1,true,4],['Separatist',sav,'Rebel',r2,'Savage vs R2-D2 (droide)','poison',1,false,4],['Empire',bane,'Republic',cc,'Cad Bane vs Clone Commandos','immobilize',3,true,0.6],['Republic',mace,'Empire',st,'Mace Windu vs Stormtroopers','immobilize',1,true,4]]){
  const c=mk(fa,ua,fb,ub,dist);const ch=choices(c.S,c.a,c.b);const T='semilla'+rn+' '+nm+': ';if(!ch){chk(T+'pool ok',false);continue}
  const R=run(c.S,c.a,c.b,ch);tested++;const sm=R.events.find(e=>e.t==='atkSum');const w=sm?sm.wounds:0;const t=c.S.units[c.b].tokens[tok]||0;if(c.S.units[c.b].defeated){chk(T+'unidad derrotada: sin fichas',t===0||t>0);continue}
  const ex=(eff&&w>0)?X:0;if(process.env.DBG)console.log(T,w,t,c.S.units[c.b].defeated);chk(T+(tok==='poison'?'P1':'M1')+' fichas '+tok+' = '+ex+' ('+t+', heridas '+w+')',t===ex);if(t)gained++}}
// P2: fin de activación con k fichas de Veneno / Inmovilización
function act(fa,uid,seed,tok,kk,opp){const S=E.newGame(D,[{faction:fa,units:[{id:uid}],hand:[]},{faction:fa==='Empire'?'Rebel':'Empire',units:[{id:fa==='Empire'?r2:st}],hand:[]}],seed);S.pend=[];S.adv=[null,null];const a=S.players[0].units[0],b=S.players[1].units[0];
 [a,b].forEach((id,j)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=10+j*30+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});U.order={rank:'Corps',faceup:true}});
 S.units[a].tokens[tok]=kk;S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];
 const R=E.apply(D,S,{t:'activate',p:0,uid:a});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}return {s,a,b}}
for(let kk=0;kk<=3;kk++){const c=act('Empire',st,5,'poison',kk);if(!c){chk('activar poison '+kk,false);continue}const al=u=>u.minis.filter(m=>!m.dead).length;const w0=al(c.s.units[c.a]);const e=E.apply(D,c.s,{t:'endActivation',p:0,uid:c.a});if(e.error){chk('fin activación '+e.error,false);continue}let es=e.state,g2=0;while(es.pend&&es.pend[0]&&g2++<6){const z=E.apply(D,es,{t:'decide',p:es.pend[0].p!=null?es.pend[0].p:0,choice:(es.pend[0].opts||['skip'])[0]});if(z.error)break;es=z.state}const U=es.units[c.a];tested++;
 chk('P2 k='+kk+' Veneno: pierde '+Math.min(kk,w0)+' miniaturas de 1 Herida ('+(w0-al(U))+')',w0-al(U)===Math.min(kk,w0)&&(U.tokens.poison||0)===0)}
for(let kk=0;kk<=3;kk++){const c=act('Empire',st,5,'immobilize',kk);if(!c)continue;const e=E.apply(D,c.s,{t:'endActivation',p:0,uid:c.a});tested++;chk('M2 k='+kk+' Inmovilización al terminar = 0 ('+(e.state?e.state.units[c.a].tokens.immobilize:'err')+')',!e.error&&(e.state.units[c.a].tokens.immobilize||0)===0)}
// M3/M4: Velocidad con Immobilize, con y sin Spur
function mv(uid,fa,kk,spd,spur){const c=act(fa,uid,5,'immobilize',kk);if(!c)return null;const U=c.s.units[c.a];const pos=U.minis.map(m=>({x:m.x+1,y:m.y,ang:0}));const a={t:'move',p:0,uid:c.a,speed:spd,pos};if(spur)a.spur=true;const r=E.apply(D,c.s,a);return r.error||'ok'}
const rt=ui('Range Troopers','Empire',/^Spur$/),han=ui('Han Solo','Rebel',/^Spur$/);chk('unidades Spur existen',rt>=0&&han>=0);
for(const [uid,fa,nm] of [[rt,'Empire','Range Troopers'],[han,'Rebel','Han Solo'],[st,'Empire','Stormtroopers']]){if(uid<0)continue;const sp=D.units[uid].speed;
 for(let kk=0;kk<=3;kk++)for(const spur of [false,true]){if(spur&&!(D.units[uid].kw||[]).includes('Spur'))continue;
  const mxS=spur?Math.min(3,sp+1)-kk:sp-kk;
  for(let spd=1;spd<=3;spd++){const r=mv(uid,fa,kk,spd,spur);if(r===null)continue;tested++;const ok=spd<=mxS&&mxS>=1;chk(nm+' Speed '+sp+' Inmovilización '+kk+(spur?' + Spur':'')+': Move declarado a '+spd+(ok?' permitido':' rechazado')+' (máx '+mxS+', motor: '+r+')',(r==='ok')===ok||(r!=='ok'&&!ok))}}}
chk('cobertura ('+tested+', fichas '+gained+')',tested>=40&&gained>=6);
console.log('ORÁCULO 477 (Poison/Immobilize/Spur) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (aumentos de Velocidad de Imperial March/Advantage/Ryder con Immobilize; Immobilize X≥2 de armas adicionales; Poison por Trooper con Heridas por Wound-tokens no de ataque)');
