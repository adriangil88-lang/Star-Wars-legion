// ORÁCULO 456: STANDBY (reglamento p.15/25/38/42): solo Trooper y Ground Vehicle pueden hacer Standby (Repulsor Vehicle no); una unidad solo puede tener 1 ficha de Standby; no se puede Attack + Standby en la misma activación (ninguno de los dos órdenes);
//  la reacción (ficha de Standby) se ofrece tras una acción ENEMIGA si la unidad con ficha está a ≤ Range 2 (12", Sentinel 18") y con LOS; sin ficha no hay reacción; 'skip' conserva la ficha; atacar/mover consume la ficha; cualquier otra acción propia (no Standby) retira la ficha.
//  S1 legalidad por tipo de unidad; S2 ficha=1 tras Standby y Standby repetido no pasa de 1; S3 Attack→Standby y Standby→Attack rechazados; S4 reacción por distancia (8" sí / 14" no / 18" solo Sentinel) y sin ficha no; S5 skip conserva, ataque consume; S6 acción propia posterior retira la ficha.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%31===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const FA={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
function mk(idx,enName,enF,edx,seed){const f=D.units[idx].faction.toUpperCase();const ef=enF||'Empire';const S=E.newGame(D,[{faction:FA[f],units:[{id:idx}],hand:[]},{faction:ef,units:[{id:ui(enName||'Stormtroopers',ef)}],hand:[]}],seed,{mission:true});
 const x=S.players[0].units[0],en=S.players[1].units[0];place(S,x,10,18);place(S,en,10+(edx||30),18);S.terrain=[];S.units[x].tokens.suppression=0;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,en}}
// S1: legalidad por tipo
const seen={};let tested=0;
for(let i=0;i<D.units.length;i++){const u=D.units[i];if(!u.img||u.dup_of||!FA[String(u.faction).toUpperCase()])continue;const t=u.type.trim();seen[t]=(seen[t]||0)+1;if(seen[t]>6)continue;
 const c=mk(i,null,null,30,5);if(!c)continue;const R=E.apply(D,c.S,{t:'standby',p:0,uid:c.x});tested++;const hov=(u.kw||[]).some(x=>/^Hover: (Ground|Air)/i.test(x));const exp=/Trooper$|Ground Vehicle$/.test(t)||hov; // FAQ Hover: Ground/Air X puede hacer Standby
 const T='Standby '+u.name+' ('+t+')';chk(T+': '+(exp?'permitido':'prohibido')+' ('+(R.error||'ok')+')',exp?!R.error:!!R.error);
 if(!R.error){chk(T+': ficha Standby = 1 ('+R.state.units[c.x].tokens.standby+')',R.state.units[c.x].tokens.standby===1);
  // S2 repetir
  const R2=E.apply(D,R.state,{t:'standby',p:0,uid:c.x});if(!R2.error)chk(T+': 2º Standby no pasa de 1 ficha ('+R2.state.units[c.x].tokens.standby+')',R2.state.units[c.x].tokens.standby===1);
  // S3 Standby → Attack
  const c3=mk(i,null,null,8,5);const A=E.apply(D,c3.S,{t:'standby',p:0,uid:c3.x});if(!A.error){const B=E.apply(D,A.state,{t:'attack',p:0,uid:c3.x,target:c3.en,choices:[]});chk(T+': Standby→Attack rechazado',!!B.error)}}}
// S3 Attack → Standby con Rebel Troopers
{const c=mk(ui('Rebel Troopers','Rebel'),null,null,8,9);const At=require(R0+'js/attack.js');const ch=At.autoChoices(D,c.S,c.x,c.en);if(!ch)chk('autoChoices disponible',false);const A=E.apply(D,c.S,{t:'attack',p:0,uid:c.x,target:c.en,choices:ch});let st=A.state,g=0;while(st&&!A.error&&st.pend&&st.pend.length&&g++<8){const q=E.apply(D,st,{t:'decide',p:st.pend[0].p||0,choice:(st.pend[0].opts||['1'])[0]});if(q.error)break;st=q.state}
 if(!A.error&&st&&st.cur&&st.cur.actions>0){const B=E.apply(D,st,{t:'standby',p:0,uid:c.x});chk('Attack→Standby rechazado ('+(B.error||'ok')+')',!!B.error)}else chk('Attack de preparación ('+A.error+')',!A.error)}
// S4/S5/S6: reacción enemiga. El que reacciona = jugador 1 (Stormtroopers) con ficha; el que actúa = jugador 0 (Rebel Troopers hace Aim)
const react=(edx,tok,name,seed)=>{const c=mk(ui('Rebel Troopers','Rebel'),name||'Stormtroopers','Empire',edx,seed);if(!c)return null;c.S.units[c.en].tokens.standby=tok;const R=E.apply(D,c.S,{t:'aim',p:0,uid:c.x});return R.error?{err:R.error}:{R,c,pend:(R.state.pend||[]).filter(q=>q.eff==='standby')}};
for(let sd=1;sd<=5;sd++){for(const [edx,tok,exp,lab] of [[10,1,true,'a ~8"'],[16,1,false,'a ~14"'],[10,0,false,'sin ficha']]){const r=react(edx,tok,null,sd*3);if(!r||r.err){chk('reacción '+lab+': '+(r&&r.err),false);continue}tested++;chk('reacción '+lab+' s'+sd+': '+(exp?'sí':'no')+' ('+r.pend.length+')',(r.pend.length>0)===exp);
  if(exp&&r.pend.length){const p=r.pend[0];chk('reacción s'+sd+': ofrece move y skip',p.opts.includes('skip')&&p.opts.includes('move'));chk('reacción: la decide el dueño de la ficha (jugador 1) ('+p.p+')',p.p===1);
   const sk=E.apply(D,r.R.state,{t:'decide',p:1,choice:'skip'});chk('skip s'+sd+' sin error ('+sk.error+')',!sk.error);if(!sk.error)chk('skip conserva la ficha ('+sk.state.units[r.c.en].tokens.standby+')',sk.state.units[r.c.en].tokens.standby===1);
   const r2=react(edx,tok,null,sd*3);if(r2&&!r2.err&&r2.pend.length&&r2.pend[0].opts.includes('attack')){const at=E.apply(D,r2.R.state,{t:'decide',p:1,choice:'attack'});chk('reacción atacar s'+sd+' ('+at.error+')',!at.error);if(!at.error){let st=at.state,g=0;while(st.pend&&st.pend.length&&g++<10){const q=E.apply(D,st,{t:'decide',p:st.pend[0].p===undefined?1:st.pend[0].p,choice:(st.pend[0].opts||['1'])[0]});if(q.error)break;st=q.state}chk('atacar consume la ficha ('+st.units[r2.c.en].tokens.standby+')',!st.units[r2.c.en].tokens.standby)}}}}}
// Sentinel 18"
{const sn=D.units.find(u=>u.img&&!u.dup_of&&(u.kw||[]).includes('Sentinel')&&String(u.faction).toUpperCase()==='EMPIRE');if(sn)for(const [edx,exp] of [[16,true],[24,false]]){const r=react(edx,1,sn.name,4);if(r&&!r.err){tested++;chk('Sentinel (FAQ: hasta Range 3) '+sn.name+' edx '+edx+': '+(exp?'sí':'no')+' ('+r.pend.length+')',(r.pend.length>0)===exp)}}}
// S6: acción propia posterior retira ficha (el de ficha es jugador 0: Standby y luego, en la siguiente acción, Aim)
{const c=mk(ui('Rebel Troopers','Rebel'),null,null,30,2);const A=E.apply(D,c.S,{t:'standby',p:0,uid:c.x});const B=E.apply(D,A.state,{t:'aim',p:0,uid:c.x});if(!B.error)chk('otra acción propia retira la ficha ('+B.state.units[c.x].tokens.standby+')',!B.state.units[c.x].tokens.standby);else chk('aim tras standby: '+B.error,false)}
chk('cobertura ('+tested+')',tested>=40);
console.log('ORÁCULO 456 (Standby) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 4 (reacción Move de Standby no probada (colocación libre); LOS bloqueada por terreno/vehículos; Standby con Withdraw y Hover; fichas Standby concedidas por cartas)');
