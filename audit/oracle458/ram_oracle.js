// ORÁCULO 458: RAM X (FAQ): «durante Modify Attack Dice puede cambiar X Impactos por Críticos si: base con muesca (vehículo) y el líder hizo ≥1 Standard Move COMPLETO a su Speed en la misma Activación; base sin muesca y hizo ≥1 Move en la misma Activación».
//  Atacantes con arma Ram: Fifth Brother (Trooper, sin muesca, Ram 2), Luke Skywalker (Creature, sin muesca, Ram 1), General Grievous (con muesca: NO probado, ver UNVERIFIED). Defensor Rebel Troopers (sin Armor), sin terreno/tokens.
//  R1 sin Move: ninguna conversión; R2 sin muesca: cualquier Move (completo o parcial) → min(X,impactos); R3 (con muesca, no cubierto aquí); R4 impactos finales = hits0−ram, críticos = crits0+ram (atkSum), con hits0/crits0 = afterSurge.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const ATK=[['Fifth Brother','Empire',false],['Luke Skywalker','Rebel',false]];
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
function setup(ai,af,seed,ax){const S=E.newGame(D,[{faction:af,units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers','Rebel')}],hand:[]}],seed,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,ax,18);place(S,y,30,18);S.terrain=[];if(S.mission&&S.mission.poi)S.mission.poi=[];S.units[y].tokens.suppression=0;S.units[x].tokens.suppression=0;
 for(const t of ['dodge','aim','surge','observation','shield'])S.units[y].tokens[t]=0;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,y])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,y}}
const rd=(st,id)=>{const U=st.units[id];return U.minis.map(m=>({x:m.x,y:m.y}))};
let tested=0,rammed=0;
for(const [an,af,notched] of ATK){const ai=D.units.findIndex(u=>u.name===an&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===af.toUpperCase()&&(u.weapons||[]).some(w=>(w.kw||[]).some(q=>/^Ram/.test(q))));if(ai<0)continue;const def=D.units[ai];const spd=def.speed;let cx=null;for(let q=0;q<400&&cx===null;q++){const c0=setup(ai,af,1,12+q*0.05);if(!c0)continue;const p0=At.poolOptions(D,c0.S,c0.x,c0.y,false);if(p0&&p0.ok&&p0.melee)cx=12+q*0.05}if(cx===null)continue;
 for(const mode of ['none','full','partial'])for(let sd=1;sd<=10;sd++){
  if(mode==='partial'&&spd<2)continue;
  // buscar una posición de contacto: sin Move empezamos ya en contacto; con Move empezamos a ~2" y avanzamos hasta contacto
  let found=null;const starts=mode==='none'?[]:[cx-0.7,cx-1,cx-1.3,cx-1.6,cx-2,cx-2.4,cx-2.8];
  for(let ax=mode==='none'?0:0;ax<(mode==='none'?60:starts.length);ax++){const axp=mode==='none'?(cx-0.1+ax*0.05):starts[ax];const c=setup(ai,af,sd*19,axp);if(!c)continue;
   if(mode==='none'){const po=At.poolOptions(D,c.S,c.x,c.y,false);if(po&&po.ok&&po.melee){found={c};break}}
   else{for(let dx=0.5;dx<=(mode==="partial"?2.9:6);dx+=0.05){const c2=setup(ai,af,sd*19,axp);const U=c2.S.units[c2.x];const R=E.apply(D,c2.S,{t:'move',p:0,uid:c2.x,speed:mode==='full'?spd:spd-1,pos:U.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))});if(R.error)continue;const po=At.poolOptions(D,R.state,c2.x,c2.y,false);if(po&&po.ok&&po.melee){found={c:{S:R.state,x:c2.x,y:c2.y}};break}}if(found)break}}
  if(!found)continue;const c=found.c;const po=At.poolOptions(D,c.S,c.x,c.y,false);const W=At.weaponsOf(D,c.S.units[c.x]);const cand=[];(po.eligible||[]).forEach(e=>(e.weapons||[]).forEach(wi=>{const i=typeof wi==='object'?wi.i:wi;const w=W[i];if(w&&(w.kw||[]).some(q=>/^Ram/.test(q)))cand.push({mini:e.mini,weapon:i,X:Math.max(...(w.kw||[]).map(q=>{const m=/^Ram (\d+)/.exec(q);return m?+m[1]:0}))})}));
  if(!cand.length)continue;const X=cand[0].X;let c0=c.S,gg=0;while(c0.pend&&c0.pend.length&&gg++<6){const t0=c0.pend[0],o=t0.opts||['ok'];const q=E.apply(D,c0,{t:'decide',p:t0.p===undefined?0:t0.p,choice:o.includes('skip')?'skip':o[o.length-1]});if(q.error)break;c0=q.state}const R=E.apply(D,c0,{t:'attack',p:0,uid:c.x,target:c.y,choices:[{mini:cand[0].mini,weapon:cand[0].weapon}]});if(R.error)continue;let st=R.state,evs=(R.events||[]).slice(),g=0;
  while(!evs.some(e=>e.t==='atkSum')&&st.pend&&st.pend.length&&g++<10){const top=st.pend[0];const q=E.apply(D,st,{t:'decide',p:top.p===undefined?0:top.p,choice:(top.opts||['1'])[0]});if(q.error)break;st=q.state;evs=evs.concat(q.events||[])}
  const as=evs.find(e=>e.t==='afterSurge'),sm=evs.find(e=>e.t==='atkSum');if(!as||!sm)continue;if(evs.some(e=>e.t==='dodge'||e.t==='shield'||e.t==='ionShield'||e.t==='armor'))continue;
  tested++;if(process.env.DBG)console.log(an,mode,sd,'hits0',as.hits,'X',X,'sm',sm.hits,sm.crits);const T=an+' '+mode+' s'+sd;const cond=notched?mode==='full':mode!=='none';const exp=cond?Math.min(X,as.hits):0;if(exp>0)rammed++;
  chk(T+': impactos finales '+sm.hits+' = '+(as.hits-exp)+' (hits0 '+as.hits+', Ram '+X+', '+(cond?'cumple':'no cumple')+')',sm.hits===as.hits-exp);chk(T+': críticos finales '+sm.crits+' = '+(as.crits+exp),sm.crits===as.crits+exp)}}
chk('cobertura ('+tested+' ataques, '+rammed+' con Ram aplicado)',tested>=30&&rammed>=8);
console.log('ORÁCULO 458 (Ram X) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (base CON muesca (General Grievous, Ground Vehicle, Ram 1; exige Move completo a su Speed): no probada porque el contacto de base melee del vehículo grande no se logra reproducir en el banco; Ram de mejoras/cartas; dos Moves en la activación)');
