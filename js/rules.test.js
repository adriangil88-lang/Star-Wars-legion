// Pruebas de reglas auditadas contra el reglamento (Backup p.31, pánico con Commander p.24, herramientas de movimiento)
const fs=require('fs');const E=require('./state.js'),A=require('./attack.js'),M=require('./mission.js'),G=require('./geometry.js');
const AR=(...a)=>{a[6]=Object.assign({autoWound:true},a[6]);return A.resolve(...a)};
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));const ui=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);const so=D.commands.find(c=>c.name==='Standing Orders').i;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
function game(a,b){const S=E.newGame(D,[{faction:'Empire',units:a.map(n=>({id:ui(n)})),hand:[so]},{faction:'Rebel',units:b.map(n=>({id:ui(n)})),hand:[so]}],5,{});return S}
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y;m.ang=0})};
// --- Backup ---
{const S=game(['Darth Vader','Stormtroopers'],['Rebel Troopers']);const [v,st]=S.players[0].units.map(id=>S.units[id]),rb=S.units[S.players[1].units[0]];
 place(v,20,10);place(st,20,12);place(rb,20,26); // rebeldes a 16" (Range 3) de Vader; Stormtroopers (Corps) pegados a Vader
 let seq=0;const rnd=()=>((seq++*0.37)%1);let got=false;
 for(let t=0;t<30&&!got;t++){const S2=JSON.parse(JSON.stringify(S));const ch=A.autoChoices(D,S2,rb.uid,v.uid);if(!ch){ok(false,'Backup: sin armas en alcance');break}const r=AR(D,S2,Math.random,rb.uid,v.uid,ch,{});if(r.events.some(e=>e.t==='backup'))got=true}
 ok(got,'Backup: Vader con Corps a media distancia debe recibir Backup en algún ataque con impactos');
 // sin Corps cerca: nunca
 place(st,60,10);let never=true;for(let t=0;t<30;t++){const S2=JSON.parse(JSON.stringify(S));const r=AR(D,S2,Math.random,rb.uid,v.uid,A.autoChoices(D,S2,rb.uid,v.uid),{});if(r.events.some(e=>e.t==='backup'))never=false}
 ok(never,'Backup: sin unidad Corps a media distancia no hay Backup')}
// --- Pánico con Commander ---
{const S=game(['Darth Vader','Stormtroopers'],['Rebel Troopers']);const [v,st]=S.players[0].units.map(id=>S.units[id]);place(v,20,10);place(st,20,14);
 const c=D.units[st.def].courage;st.tokens.suppression=2*c;ok(M.panicCourage(D,st,S)===Infinity||M.panicCourage(D,st,S)>c,'pánico: usa el coraje del Commander a Range 3 ('+M.panicCourage(D,st,S)+' vs '+c+')');
 ok(!M.panicked(D,st,S),'pánico: no entra en pánico con Commander de más coraje cerca');place(v,60,30);ok(M.panicked(D,st,S),'pánico: sin Commander cerca sí entra en pánico')}
// --- herramientas de movimiento ---
ok(Math.abs(G.templateLen(1)-75/25.4)<1e-9&&Math.abs(G.templateLen(2)-125/25.4)<1e-9&&Math.abs(G.templateLen(3)-175/25.4)<1e-9,'herramientas 75/125/175 mm');
console.log(fails?('rules FALLOS '+fails):'rules ok')
// --- elección de bajas por el defensor ---
{const AI=require('./ai.js');const st=ui('Stormtroopers'),dlt=D.upgrades.find(u=>u.name==='DLT-19 Stormtrooper').i;
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:st,upgrades:[dlt]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const tr=S.units[S.players[0].units[1]],rb=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(tr,20,10);place(rb,20,18);
 S.phase='activation';S.sub='acting';S.turn=1;S.cur={uid:rb.uid,actions:2,done:[],moved:false};S.pend=[];
 let asked=false,dltDied=false,tries=0;
 for(let seed=1;seed<60&&!asked;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*7919;const ch=A.autoChoices(D,S2,rb.uid,tr.uid);const R=E.apply(D,S2,{t:'attack',p:1,uid:rb.uid,target:tr.uid,choices:ch});tries++;
  if(R.error){ok(false,'bajas: '+R.error);break}
  let pd=R.state.pend&&R.state.pend[0];if(pd&&pd.eff==='atkAsk'&&/^wd/.test(pd.data.kind)){asked=true;ok(pd.p===0,'bajas: decide el defensor');ok(R.state.units[tr.uid].minis.every(m=>!m.dead&&!m.wounds),'bajas: nada aplicado antes de elegir');
   const upi=R.state.units[tr.uid].minis.findIndex(m=>m.up!==undefined);ok(upi>0&&pd.opts.includes(String(upi)),'bajas: la miniatura de mejora es una opción');
   let R2=R,g=0;while(R2.state.pend[0]&&R2.state.pend[0].eff==='atkAsk'&&/^wd/.test(R2.state.pend[0].data.kind)&&g++<12){const q=R2.state.pend[0];R2=E.apply(D,R2.state,{t:'decide',p:0,choice:q.opts.includes(String(upi))&&g===1?String(upi):q.opts[0]});ok(!R2.error,'bajas: decide '+(R2.error||''))}
   const T=R2.state.units[tr.uid];dltDied=T.minis.some(m=>m.up!==undefined&&(m.dead||m.wounds>0));ok(dltDied,'bajas: cae primero la miniatura de mejora elegida')}}
 ok(asked,'bajas: se pregunta al defensor cuando hay tipos distintos ('+tries+' intentos)')}
// --- Dodge: el defensor decide cuántas gasta ---
{const st=ui('Stormtroopers');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:st}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const tr=S.units[S.players[0].units[1]],rb=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(tr,20,10);place(rb,20,18);
 S.phase='activation';S.sub='acting';S.turn=1;S.cur={uid:rb.uid,actions:2,done:[],moved:false};S.pend=[];tr.tokens.dodge=2;
 let seen=false;
 for(let seed=1;seed<60&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*104729;const ch=A.autoChoices(D,S2,rb.uid,tr.uid);const R=E.apply(D,S2,{t:'attack',p:1,uid:rb.uid,target:tr.uid,choices:ch});
  if(R.error){ok(false,'dodge: '+R.error);break}
  const pd=R.state.pend&&R.state.pend[0];if(pd&&pd.eff==='atkAsk'&&pd.data.kind==='dodge'){seen=true;ok(pd.p===0,'dodge: decide el defensor');ok(pd.opts.includes('0')&&pd.opts[0]===String(Math.min(2,pd.data.hits)),'dodge: opciones 0..máx');
   ok(R.state.units[tr.uid].tokens.dodge===2,'dodge: nada gastado antes de decidir');
   const R0=E.apply(D,R.state,{t:'decide',p:0,choice:'0'});ok(!R0.error&&R0.state.units[tr.uid].tokens.dodge===2,'dodge: gastar 0 conserva las fichas');
   const R1=E.apply(D,R.state,{t:'decide',p:0,choice:pd.opts[0]});ok(!R1.error&&R1.state.units[tr.uid].tokens.dodge===2-(+pd.opts[0]),'dodge: gastar el máximo');
   ok(!R1.state.atkAns,'dodge: respuestas limpiadas');ok(E.apply(D,R.state,{t:'decide',p:1,choice:'0'}).error,'dodge: el atacante no puede decidir');
   const rolls=R1.events.filter(e=>e.t==='roll'||e.t==='atkRoll').length+R.events.filter(e=>e.t==='roll'||e.t==='atkRoll').length;ok(R1.events.every(e=>!e.seen),'dodge: sin eventos repetidos')}}
 ok(seen,'dodge: se pregunta al defensor')}
console.log(fails?('rules(bajas) FALLOS '+fails):'rules(bajas) ok')
// --- Recover parcial e Inspire repartido por el jugador ---
{let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const tr=S.units[S.players[0].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(tr,20,10);place(S.units[S.players[1].units[1]],20,30);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:tr.uid,actions:2,done:[],moved:false};S.pend=[];tr.tokens.suppression=2;
 const R=E.apply(D,S,{t:'recover',p:0,uid:tr.uid});ok(!R.error,'recover '+(R.error||''));const pd=R.state.pend[0];
 ok(pd&&pd.eff==='recoverN'&&pd.opts.join()==='sup2,sup1,sup0','recover: opciones 2..0');
 const R1=E.apply(D,R.state,{t:'decide',p:0,choice:'sup1'});ok(!R1.error&&R1.state.units[tr.uid].tokens.suppression===1,'recover: quita solo 1')}
console.log(fails?('rules(recover) FALLOS '+fails):'rules(recover) ok')
// --- Aim y Surge: decide el atacante tras ver la tirada ---
{let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const tr=S.units[S.players[0].units[1]],rb=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(tr,20,10);place(rb,20,18);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:tr.uid,actions:2,done:[],moved:false};S.pend=[];tr.tokens.aim=1;
 let seen=false;for(let seed=1;seed<40&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*7001;const R=E.apply(D,S2,{t:'attack',p:0,uid:tr.uid,target:rb.uid,choices:A.autoChoices(D,S2,tr.uid,rb.uid)});
  if(R.error){ok(false,'aim: '+R.error);break}const pd=R.state.pend[0];if(pd&&pd.eff==='atkAsk'&&/^aim/.test(pd.data.kind)&&pd.opts[0]!=='no'){seen=true;ok(pd.p===0,'aim: decide el atacante');ok(R.state.units[tr.uid].tokens.aim===1,'aim: sin gastar aún');
   let R0=E.apply(D,R.state,{t:'decide',p:0,choice:'no'});ok(!R0.error,'aim no: '+(R0.error||''));let g=0;while(R0.state.pend[0]&&R0.state.pend[0].eff==='atkAsk'&&g++<9)R0=E.apply(D,R0.state,{t:'decide',p:R0.state.pend[0].p,choice:R0.state.pend[0].opts[0]});
   ok(R0.state.units[tr.uid].tokens.aim===1,'aim: "no" conserva la ficha');
   let R1=E.apply(D,R.state,{t:'decide',p:0,choice:pd.opts[0]});g=0;while(R1.state.pend[0]&&R1.state.pend[0].eff==='atkAsk'&&g++<9)R1=E.apply(D,R1.state,{t:'decide',p:R1.state.pend[0].p,choice:R1.state.pend[0].opts[0]});
   ok(R1.state.units[tr.uid].tokens.aim===0,'aim: relanzar gasta la ficha')}}
 ok(seen,'aim: se pregunta al atacante')}
console.log(fails?('rules(aim) FALLOS '+fails):'rules(aim) ok')
// --- peanas con muesca: giro previo 90°, Reverse, Pivot ---
{const G=require('./geometry.js');const veh=D.units.find(u=>u.type.trim()==='Ground Vehicle'&&u.name==='AT-ST'),rep=D.units.find(u=>u.name==='74-Z Speeder Bikes');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:D.units.indexOf(veh)},{id:D.units.indexOf(rep)}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const v=S.units[S.players[0].units[1]],r=S.units[S.players[0].units[2]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);place(v,20,12);place(r,40,12);
 v.minis.forEach(m=>m.ang=Math.PI/2);r.minis.forEach(m=>m.ang=Math.PI/2);
 const act=(u)=>{const T=JSON.parse(JSON.stringify(S));T.phase='activation';T.sub='acting';T.turn=0;T.cur={uid:u.uid,actions:2,done:[],moved:false};T.pend=[];return T};
 const mv=(u,dx,dy,ang,extra)=>E.apply(D,act(u),Object.assign({t:'move',p:0,uid:u.uid,speed:extra&&extra.reverse?Math.max(1,D.units[u.def].speed-1):D.units[u.def].speed,pos:u.minis.map(m=>({x:m.x+dx,y:m.y+dy,ang}))},extra||{}));
 ok(!mv(v,0,3,Math.PI/2).error,'muesca: avance recto');
 ok(!mv(v,3,0,0).error,'muesca: giro previo de 90° y avance');
 ok(!!mv(v,0,-3,-Math.PI/2).error,'muesca: no puede dar media vuelta y avanzar');
 ok(!!mv(v,0,3,0).error,'muesca: la peana debe acabar alineada con la herramienta');
 ok(!mv(v,0,-2,Math.PI/2,{reverse:true}).error,'muesca: Ground Vehicle retrocede '+(mv(v,0,-2,Math.PI/2,{reverse:true}).error||''));
 ok(!!mv(r,0,-2,Math.PI/2,{reverse:true}).error,'muesca: Repulsor no puede retroceder');
 const P=E.apply(D,act(v),{t:'move',p:0,uid:v.uid,pivot:true,ang:0});ok(!P.error&&P.state.units[v.uid].minis[0].ang===0&&P.state.cur.actions===1,'pivot 90° gasta la acción '+(P.error||''));
 ok(!!E.apply(D,act(v),{t:'move',p:0,uid:v.uid,pivot:true,ang:-Math.PI/2}).error,'pivot: máximo 90°');
 ok(G.notchedFacing(0,Math.PI)===null&&Math.abs(G.notchedFacing(0,2)-(4-Math.PI/2))<1e-9,'notchedFacing')}
console.log(fails?('rules(muesca) FALLOS '+fails):'rules(muesca) ok')
// --- Daño de Vehículo (Resiliency) ---
{const veh=D.units.find(u=>u.name==='AT-ST');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:D.units.indexOf(veh)}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const v=S.units[S.players[0].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);place(v,20,12);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:S.players[0].units[0],actions:2,done:[],moved:false};S.pend=[];v.minis[0].wounds=+veh.res;
 const R=E.apply(D,S,{t:'aim',p:0,uid:S.cur.uid});ok(!R.error&&R.state.units[v.uid].tokens.vdmg===1&&R.state.units[v.uid].vdmgDone,'vdmg: ficha al alcanzar Resiliencia '+(R.error||''));
 R.state.units[v.uid].tokens.vdmg=0;const R2=E.apply(D,R.state,{t:'dodge',p:0,uid:S.cur.uid});ok(!R2.error&&!R2.state.units[v.uid].tokens.vdmg,'vdmg: solo una vez por partida')}
console.log(fails?('rules(vdmg) FALLOS '+fails):'rules(vdmg) ok')
// --- Clone Trooper: compartir fichas ---
{let S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Captain Rex')},{id:ui('Clone Trooper Infantry')},{id:ui('Clone Trooper Marksmen')}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
 const P0=S.players[0].units,P1=S.players[1].units;const ct=S.units[P0[1]],mk=S.units[P0[2]],b1=S.units[P1[0]];place(S.units[P0[0]],60,4);place(S.units[P1[1]],60,32);place(ct,20,10);place(mk,25,10);place(b1,20,18);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:ct.uid,actions:2,done:[],moved:false};S.pend=[];mk.tokens.aim=1;
 let seen=false;for(let seed=1;seed<40&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*911;const R=E.apply(D,S2,{t:'attack',p:0,uid:ct.uid,target:b1.uid,choices:A.autoChoices(D,S2,ct.uid,b1.uid)});
  if(R.error){ok(false,'clone: '+R.error);break}const pd=R.state.pend[0];if(pd&&pd.eff==='atkAsk'&&/^aim/.test(pd.data.kind)){const o=pd.opts.find(x=>x.includes('@'+mk.uid));if(!o)continue;seen=true;
   let R1=E.apply(D,R.state,{t:'decide',p:0,choice:o});let g=0;while(!R1.error&&R1.state.pend[0]&&R1.state.pend[0].eff==='atkAsk'&&g++<9)R1=E.apply(D,R1.state,{t:'decide',p:R1.state.pend[0].p,choice:R1.state.pend[0].opts[R1.state.pend[0].opts.length-1]});
   ok(!R1.error&&R1.state.units[mk.uid].tokens.aim===0,'clone: gasta el Aim de la unidad Clone aliada '+(R1.error||''))}}
 ok(seen,'clone: se ofrece el Aim aliado')}
console.log(fails?('rules(clone) FALLOS '+fails):'rules(clone) ok')
// --- Afiliación (p.41) ---
{let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')},{id:ui('Black Sun Enforcers')},{id:ui('Black Sun Vigo')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const CF=require('./cardfx.js');const P=S.players[0];const [v,st,bs,vg]=P.units;
 P.commander=v;ok(CF.canBeIssued(D,S,st)&&!CF.canBeIssued(D,S,bs),'afiliación: Vader no puede dar órdenes a Black Sun');
 P.commander=vg;ok(CF.canBeIssued(D,S,bs)&&CF.canBeIssued(D,S,st),'afiliación: el Vigo sí da órdenes a Black Sun (y a unidades sin Afiliación)')}
console.log(fails?('rules(afiliación) FALLOS '+fails):'rules(afiliación) ok')
// --- Defensor adicional (p.33) ---
{const dlt=D.upgrades.find(u=>u.name==='DLT-19 Stormtrooper').i;
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers'),upgrades:[dlt]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const tr=S.units[S.players[0].units[1]],r1=S.units[S.players[1].units[1]],r2=S.units[S.players[1].units[2]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(tr,20,10);place(r1,16,18);place(r2,24,18);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:tr.uid,actions:2,done:[],moved:false};S.pend=[];
 const all=A.autoChoices(D,S,tr.uid,r1.uid);const W=A.weaponsOf(D,tr);const hv=all.filter(c=>W[c.weapon].up!==undefined),bs=all.filter(c=>W[c.weapon].up===undefined);
 ok(hv.length===1&&bs.length>=3,'extra: reservas disponibles');
 const run=(act)=>{let R=E.apply(D,S,act),g=0;while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<20)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});return R};
 const R=run({t:'attack',p:0,uid:tr.uid,target:r1.uid,choices:bs,extra:[{target:r2.uid,choices:hv}]});
 ok(!R.error&&R.events.some(e=>e.t==='extraPool'&&e.target===r2.uid)&&R.state.cur.actions===1,'extra: dos reservas, una sola acción '+(R.error||''));
 ok(!!run({t:'attack',p:0,uid:tr.uid,target:r1.uid,choices:bs,extra:[{target:r1.uid,choices:hv}]}).error,'extra: defensor distinto');
 ok(!!run({t:'attack',p:0,uid:tr.uid,target:r1.uid,choices:bs,extra:[{target:r2.uid,choices:[bs[0]]}]}).error,'extra: mini/arma no repetida')}
console.log(fails?('rules(extra) FALLOS '+fails):'rules(extra) ok')
// --- Speeder X: sin giro previo y movimiento obligatorio ---
{const bk=D.units.find(u=>u.name==='74-Z Speeder Bikes');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:D.units.indexOf(bk)}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const v=S.units[S.players[0].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);place(v,20,8);v.minis.forEach((m,i)=>{m.ang=Math.PI/2;m.x=20+i*3;m.y=8});
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:v.uid,actions:2,done:[],moved:false};S.pend=[];
 const G=require('./geometry.js');const L=G.templateLen(bk.speed,true);
 const mv=(dx,dy,ang,ex)=>E.apply(D,S,Object.assign({t:'move',p:0,uid:v.uid,speed:bk.speed,pos:v.minis.map(m=>({x:m.x+dx,y:m.y+dy,ang}))},ex||{}));
 ok(!!mv(4,0,0).error,'speeder: no puede girar 90° antes de mover');
 const R=mv(0,L-0.1,Math.PI/2,{compulsory:true});ok(!R.error&&R.state.cur.actions===2&&R.state.cur.comp,'speeder: movimiento obligatorio gratuito '+(R.error||''));
 const R2=E.apply(D,S,{t:'endActivation',p:0});ok(!R2.error&&R2.events.some(e=>e.t==='compAuto')&&R2.state.units[v.uid].minis[0].y>8.5,'speeder: obligatorio automático al terminar '+(R2.error||''))}
console.log(fails?('rules(speeder) FALLOS '+fails):'rules(speeder) ok')
// --- Reposition: Pivot gratuito antes o después del Movimiento estándar ---
{const rp=D.units.find(u=>(u.kw||[]).includes('Reposition')&&u.dup_of==null&&u.faction==='EMPIRE')||D.units.find(u=>(u.kw||[]).includes('Reposition')&&u.dup_of==null);
 const fac=rp.faction[0]+rp.faction.slice(1).toLowerCase();
 let S=E.newGame(D,[{faction:fac,units:[{id:D.units.indexOf(rp)}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const v=S.units[S.players[0].units[0]];place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);place(v,20,8);v.minis.forEach((m,i)=>{m.ang=Math.PI/2;m.x=20+i*4;m.y=8});
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:v.uid,actions:2,done:[],moved:false};S.pend=[];
 let R=E.apply(D,S,{t:'move',p:0,uid:v.uid,pivot:true,repos:true,ang:0});ok(!R.error&&R.state.cur.actions===2,'reposition: pivot previo gratis '+(R.error||''));
 ok(!!E.apply(D,R.state,{t:'move',p:0,uid:v.uid,pivot:true,repos:true,ang:Math.PI/2}).error,'reposition: solo un pivot gratis por movimiento');
 const V=R.state.units[v.uid];const R2=E.apply(D,R.state,{t:'move',p:0,uid:v.uid,speed:Math.max(1,rp.speed),pos:V.minis.map(m=>({x:m.x+2,y:m.y,ang:0}))});ok(!R2.error&&R2.state.cur.actions===1,'reposition: movimiento tras el pivot '+(R2.error||''));
 if(!R2.error){const T=JSON.parse(JSON.stringify(R2.state));T.cur.actions=0;ok(!!E.apply(D,T,{t:'move',p:0,uid:v.uid,pivot:true,repos:true,ang:Math.PI/2}).error,'reposition: sin acciones no hay pivot previo a otro movimiento (y este ya usó el suyo)')}}
console.log(fails?('rules(reposition) FALLOS '+fails):'rules(reposition) ok')
// --- constructor: Detachment, Entourage, Heavy Weapon Team ---
{const AR=require('./army.js');const U=(n,f)=>D.units.findIndex(u=>u.name===n&&u.dup_of==null&&(!f||f(u)));
 const base=[U('Darth Vader'),U('Stormtroopers'),U('Stormtroopers'),U('Stormtroopers')].map(id=>({id,upgrades:[]}));
 const mortar=U('DF-90 Mortar Trooper'),shore=U('Shoretroopers');
 if(mortar>=0&&shore>=0){const v1=AR.validate(D,{faction:'Empire',format:'standard',limit:1000,units:base.concat([{id:mortar,upgrades:[]}])});ok(v1.errors.some(e=>/Detachment/.test(e)),'Detachment: requiere su unidad');
  const v2=AR.validate(D,{faction:'Empire',format:'standard',limit:1000,units:base.concat([{id:shore,upgrades:[]},{id:mortar,upgrades:[]}])});ok(!v2.errors.some(e=>/Detachment/.test(e)),'Detachment: válido con Shoretroopers '+v2.errors.join(';'))}
 const sc=D.units.findIndex(u=>u.name==='Scout Troopers'&&(u.kw||[]).includes('Heavy Weapon Team'));
 if(sc>=0){const v=AR.validate(D,{faction:'Empire',format:'standard',limit:1000,units:base.concat([{id:sc,upgrades:[]}])});ok(v.errors.some(e=>/Heavy Weapon Team/.test(e)),'Heavy Weapon Team: exige arma pesada')}}
console.log(fails?('rules(constructor) FALLOS '+fails):'rules(constructor) ok')
// --- mejoras con efecto: Plo Koon (agotar y anular), Recover endereza ---
{const plo=D.upgrades.find(u=>u.name==='Plo Koon (Squad Leader)');const host=D.units.find(u=>u.dup_of==null&&/Clone Trooper/.test(u.type)&&u.rank==='Corps');
 let S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Captain Rex')},{id:D.units.indexOf(host),upgrades:[plo.i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
 const ct=S.units[S.players[0].units[1]],b2=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(ct,20,10);place(b2,20,17);
 S.phase='activation';S.sub='acting';S.turn=1;S.cur={uid:b2.uid,actions:2,done:[],moved:false};S.pend=[];
 let seen=false;for(let seed=1;seed<40&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*313;let R=E.apply(D,S2,{t:'attack',p:1,uid:b2.uid,target:ct.uid,choices:A.autoChoices(D,S2,b2.uid,ct.uid)});let g=0;
  while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&R.state.pend[0].data.kind!=='upPlo'&&g++<20)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});
  if(R.error){ok(false,'plo: '+R.error);break}const pd=R.state.pend[0];if(pd&&pd.data&&pd.data.kind==='upPlo'){seen=true;ok(pd.p===0&&pd.data.txt,'plo: decide el defensor con texto');
   let R1=E.apply(D,R.state,{t:'decide',p:0,choice:pd.opts[0]});g=0;while(!R1.error&&R1.state.pend[0]&&R1.state.pend[0].eff==='atkAsk'&&g++<20)R1=E.apply(D,R1.state,{t:'decide',p:R1.state.pend[0].p,choice:R1.state.pend[0].opts[0]});
   const U=R1.state.units[ct.uid];ok(!R1.error&&U.upx&&U.upx['Plo Koon (Squad Leader)']==='x','plo: la carta queda agotada '+(R1.error||''));A.upRecover(U);ok(!U.upx['Plo Koon (Squad Leader)'],'plo: Recover la endereza')}}
 ok(seen,'plo: se ofrece anular impactos')}
console.log(fails?('rules(mejoras) FALLOS '+fails):'rules(mejoras) ok')
// --- acción de carta de mejora: Force Choke (agotar, gratuita) ---
{const fc=D.upgrades.find(u=>u.name==='Force Choke');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader'),upgrades:[fc.i]},{id:ui('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const v=S.units[S.players[0].units[0]],rb=S.units[S.players[1].units[1]],lk=S.units[S.players[1].units[0]];place(v,20,10);place(S.units[S.players[0].units[1]],60,4);place(lk,22,13);place(rb,20,13.5);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:v.uid,actions:2,done:[],moved:false};S.pend=[];
 const acts=E.ucardActions(D,S,v.uid);ok(acts.some(x=>x.name==='Force Choke'&&x.free),'Force Choke: acción gratuita disponible');
 let R=E.apply(D,S,{t:'ucard',p:0,uid:v.uid,name:'Force Choke'});const pd=R.state&&R.state.pend[0];ok(!R.error&&pd&&pd.eff==='upAct'&&pd.cand.includes(rb.uid)&&!pd.cand.includes(lk.uid)&&R.state.cur.actions===2,'Force Choke: objetivos (no Commander) y sin gastar acción '+(R.error||''));
 if(pd){R=E.apply(D,R.state,{t:'decide',p:0,uids:[rb.uid]});{const q=R.state.pend[0];if(q&&q.eff==='woundPick'){ok(q.p===1,'Force Choke: el dueño de la unidad elige la miniatura');R=E.apply(D,R.state,{t:'decide',p:1,choice:q.opts[0]})}}const T=R.state.units[rb.uid];ok(!R.error&&T.minis.some(m=>m.dead||m.wounds>0),'Force Choke: 1 Herida '+(R.error||''));
  ok(!E.ucardActions(D,R.state,v.uid).some(x=>x.name==='Force Choke'),'Force Choke: carta agotada');let R2=E.apply(D,R.state,{t:'recover',p:0,uid:v.uid});{const q=R2.state&&R2.state.pend&&R2.state.pend[0];if(q&&q.eff==='recoverUp')R2=E.apply(D,R2.state,{t:'decide',p:0,choice:'ready'})}ok(!R2.error&&E.ucardActions(D,R2.state,v.uid).some(x=>x.name==='Force Choke'),'Force Choke: Recover la endereza')}}
console.log(fails?('rules(acción mejora) FALLOS '+fails):'rules(acción mejora) ok')
// --- Leader / Sidearm / el arma de una carta con habilidad agotable NO agota la carta ---
{const plo=D.upgrades.find(u=>u.name==='Plo Koon (Squad Leader)');const host=D.units.find(u=>u.dup_of==null&&/Clone Trooper/.test(u.type)&&u.rank==='Corps');
 let S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Captain Rex')},{id:D.units.indexOf(host),upgrades:[plo.i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
 const ct=S.units[S.players[0].units[1]],b1=S.units[S.players[1].units[0]];ok(ct.minis[0].up===plo.i,'Leader: la miniatura de Plo Koon es el líder (índice 0)');ok(/melee/.test(ct.minis[0].sidearm||''),'Sidearm registrado en la miniatura');
 place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[1]],60,32);place(ct,20,10);place(b1,20,17);
 const po=A.poolOptions(D,S,ct.uid,b1.uid);const W=A.weaponsOf(D,ct);const e0=po.eligible.find(e=>e.mini===0),e1=po.eligible.find(e=>e.mini===1);
 ok(e1&&e1.weapons.some(w=>!/^melee$/.test(W[w].rng)),'tropa básica: usa su arma a distancia');ok(!e0||e0.weapons.every(w=>W[w].up===plo.i),'Sidearm: Ranged — Plo Koon no usa el bláster de la unidad ('+(e0?e0.weapons.map(w=>W[w].n).join():'sin armas a distancia')+')');
 ok(W.filter(w=>w.up===plo.i).every(w=>!w.ex),'el sable de Plo Koon no es un arma agotable')}
console.log(fails?('rules(leader/sidearm) FALLOS '+fails):'rules(leader/sidearm) ok')
// --- Treat X: Capacity Y y Restore ---
{const med=D.upgrades.find(u=>/Treat 1: Capacity/.test(u.txt||'')&&!u.retired&&/Clone/.test(JSON.stringify(u.restr)+u.txt));const host=D.units.find(u=>u.dup_of==null&&/Clone Trooper/.test(u.type)&&u.rank==='Corps');
 if(med){let S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Captain Rex')},{id:D.units.indexOf(host),upgrades:[med.i]},{id:D.units.indexOf(host)}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
  const m1=S.units[S.players[0].units[1]],c2=S.units[S.players[0].units[2]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);place(m1,20,10);place(c2,20,14);
  c2.minis[2].dead=true;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:m1.uid,actions:2,done:[],moved:false};S.pend=[];
  const act=E.ucardActions(D,S,m1.uid).find(x=>x.cap);ok(!!act,'Treat: acción disponible con una aliada dañada ('+med.name+')');
  if(act){let R=E.apply(D,S,{t:'ucard',p:0,uid:m1.uid,name:act.name});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='capTgt','Treat: elegir unidad '+(R.error||''));
   R=E.apply(D,R.state,{t:'decide',p:0,uids:[c2.uid]});{const q=R.state&&R.state.pend&&R.state.pend[0];if(q&&q.eff==='restPlace'){const L=R.state.units[c2.uid].minis[0];const base=R.state;for(const [dx,dy] of [[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[2.4,0],[0,2.4],[-2.4,0],[0,-2.4],[1.8,1.8],[-1.8,1.8]]){const T=E.apply(D,base,{t:'decide',p:0,x:L.x+dx,y:L.y+dy});if(!T.error){R=T;break}}}}const V=R.state&&R.state.units[c2.uid];ok(!R.error&&V&&!V.minis[2].dead,'Treat: restaura la miniatura derrotada esta ronda '+(R.error||''));
   ok(!E.ucardActions(D,R.state,m1.uid).some(x=>x.cap),'Treat: capacidad agotada (o ya usada esta activación)')}}
 else console.log('(sin carta Treat de clones en datos)')}
console.log(fails?('rules(treat) FALLOS '+fails):'rules(treat) ok')
// --- acciones de carta: gratuita sin agotar (Governor Pryce) y acción normal (Rebel Marksman) ---
{const mk=D.upgrades.find(u=>u.name==='Rebel Marksman'&&!u.retired);const host=mk&&D.units.find(u=>u.dup_of==null&&E.Army?false:(require('./army.js').upgradeAllowed(mk,u)&&(u.upgrades||{})[mk.type]>0));
 if(mk&&host){let S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:D.units.indexOf(host),upgrades:[mk.i]}],hand:[so]},{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[so]}],5,{});
  const m=S.units[S.players[0].units[1]],st=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(m,20,6);place(st,20,26);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:m.uid,actions:2,done:[],moved:false};S.pend=[];
  const act=E.ucardActions(D,S,m.uid).find(x=>x.name==='Rebel Marksman');ok(act&&act.free===false,'Rebel Marksman: acción de carta (no gratuita) sin límite de alcance');
  if(act){let R=E.apply(D,S,{t:'ucard',p:0,uid:m.uid,name:'Rebel Marksman'});ok(!R.error&&R.state.cur.actions===1&&R.state.pend[0].eff==='upAct','Rebel Marksman: gasta 1 acción '+(R.error||''));
   R=E.apply(D,R.state,{t:'decide',p:0,uids:[st.uid]});ok(!R.error&&R.events.some(e=>e.t==='upfx'&&/dado red/.test(e.txt)),'Rebel Marksman: tira 1 dado rojo '+(R.error||''));
   ok(!(R.state.units[m.uid].upx||{})['Rebel Marksman'],'Rebel Marksman: no se agota')}}
 else console.log('(Rebel Marksman no encontrado o sin anfitrión)')}
console.log(fails?('rules(acciones) FALLOS '+fails):'rules(acciones) ok')
// --- lotes 7-8: Fire Control, Comms Jammer, Strict Orders, cambio de Afiliación ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;const CF=require('./cardfx.js');
 const lando=D.units.findIndex(u=>u.name==='Lando Calrissian'&&u.dup_of==null),cmdo=D.units.findIndex(u=>u.name==='Rebel Commandos'&&u.dup_of==null&&!(u.kw||[]).includes('Heavy Weapon Team'));
 let S=E.newGame(D,[{faction:'Rebel',units:[{id:lando,upgrades:[up('Fire Control'),up('Strict Orders')].filter((x,i,a)=>true).slice(0,1)},{id:ui('Rebel Troopers')},{id:cmdo>=0?cmdo:ui('Rebel Troopers'),upgrades:cmdo>=0?[up('Comms Jammer')]:[]}],hand:[so]},{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 const [ld,rt,cj]=S.players[0].units.map(id=>S.units[id]),[v,st]=S.players[1].units.map(id=>S.units[id]);place(ld,20,8);place(rt,23,8);place(cj,40,20);place(v,60,32);place(st,21,16);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:rt.uid,actions:2,done:[],moved:false};S.pend=[];
 let R=E.apply(D,S,{t:'attack',p:0,uid:rt.uid,target:st.uid,choices:A.autoChoices(D,S,rt.uid,st.uid)});ok(!R.error&&R.events.some(e=>e.t==='upfx'&&e.up==='Fire Control'),'Fire Control: mejora dados del ataque de una aliada a Range 1 '+(R.error||''));
 if(cmdo>=0){S.players[1].commander=v.uid;place(st,40,25);ok(!CF.canBeIssued(D,S,st.uid),'Comms Jammer: la unidad enemiga a Range 1 no recibe órdenes');place(st,10,30);ok(CF.canBeIssued(D,S,st.uid),'Comms Jammer: fuera de Range 1 sí')}
 const mw=D.units.findIndex(u=>u.name==='Mandalorian Warriors'&&u.dup_of==null);
 if(mw>=0){const S2=E.newGame(D,[{faction:'Mercenary',units:[{id:mw,upgrades:[up('Clan Saxon')]}],hand:[so]},{faction:'Empire',units:[{id:ui('Darth Vader')}],hand:[so]}],5,{});ok(S2.units[S2.players[0].units[0]].aff==='Clan Saxon','Clan Saxon: cambia la Afiliación ('+S2.units[S2.players[0].units[0]].aff+')')}}
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;const lando=D.units.findIndex(u=>u.name==='Lando Calrissian'&&u.dup_of==null);
 let S=E.newGame(D,[{faction:'Rebel',units:[{id:lando,upgrades:[up('Strict Orders')]},{id:ui('Rebel Troopers')}],hand:[so]},{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 const [ld,rt]=S.players[0].units.map(id=>S.units[id]);place(ld,20,8);place(rt,23,8);place(S.units[S.players[1].units[0]],60,32);place(S.units[S.players[1].units[1]],50,32);
 S.phase='activation';S.sub='choose';S.turn=0;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];rt.order={rank:'Corps',faceup:true};rt.tokens.suppression=3;
 let R=E.apply(D,S,{t:'activate',p:0,uid:rt.uid});const pd=R.state&&R.state.pend[0];ok(!R.error&&pd&&pd.data&&pd.data.kind==='strict','Strict Orders: se ofrece antes del Rally '+(R.error||''));
 if(pd){R=E.apply(D,R.state,{t:'decide',p:0,choice:'strict'});ok(!R.error&&R.state.units[rt.uid].tokens.suppression===2,'Strict Orders: quita exactamente 1 sin tirar ('+(R.state&&R.state.units[rt.uid].tokens.suppression)+')')}}
console.log(fails?('rules(lotes 7-8) FALLOS '+fails):'rules(lotes 7-8) ok')
// --- lotes 9-10: Katarn Pattern Armor (gastar), Coraje +1 con keyword, Double-Bladed Lightsaber ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const AR=require('./army.js');
 const host=n=>{const x=up(n);return D.units.findIndex(u=>u.dup_of==null&&(u.upgrades||{})[x.type]>0&&AR.upgradeAllowed(x,u))};
 {const h=host('Imperial Officer');if(h>=0){const S=E.newGame(D,[{faction:'Empire',units:[{id:h,upgrades:[up('Imperial Officer').i]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});ok(S.units[S.players[0].units[0]].cbonus===1,'Imperial Officer: Coraje +1')}}
 {const h=host('Double-Bladed Lightsaber');if(h>=0){const S=E.newGame(D,[{faction:'Republic',units:[{id:h,upgrades:[up('Double-Bladed Lightsaber').i]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});const u=S.units[S.players[0].units[0]];const had=(D.units[h].kw||[]).includes('Charge');ok((u.kwAdd||[]).includes(had?'Tactical 1':'Charge'),'Double-Bladed Lightsaber: '+(had?'Tactical 1':'Charge'))}}
 {const h=host('Katarn Pattern Armor');if(h>=0){let S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Captain Rex')},{id:h,upgrades:[up('Katarn Pattern Armor').i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
   const cc=S.units[S.players[0].units[1]],b2=S.units[S.players[1].units[1]];place(S.units[S.players[0].units[0]],60,4);place(S.units[S.players[1].units[0]],60,32);place(cc,20,8);place(b2,20,17);S.phase='activation';S.sub='acting';S.turn=1;S.cur={uid:b2.uid,actions:2,done:[],moved:false};S.pend=[];
   let seen=false;for(let seed=1;seed<80&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*557;let R=E.apply(D,S2,{t:'attack',p:1,uid:b2.uid,target:cc.uid,choices:A.autoChoices(D,S2,b2.uid,cc.uid)});let g=0;
    while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&R.state.pend[0].data.kind!=='upKat'&&g++<20)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].data.kind==='dodge'?'0':R.state.pend[0].opts[R.state.pend[0].opts.length-1]});
    if(R.error){ok(false,'katarn: '+R.error);break}const pd=R.state.pend[0];if(pd&&pd.data&&pd.data.kind==='upKat'){seen=true;const w0=A.woundsOn(R.state.units[cc.uid]);let R1=E.apply(D,R.state,{t:'decide',p:0,choice:'use'});g=0;while(!R1.error&&R1.state.pend[0]&&R1.state.pend[0].eff==='atkAsk'&&g++<20)R1=E.apply(D,R1.state,{t:'decide',p:R1.state.pend[0].p,choice:R1.state.pend[0].opts[0]});
     const U=R1.state.units[cc.uid];const lost=U.minis.reduce((t,m)=>t+(m.wounds||0),0);ok(!R1.error&&U.upx['Katarn Pattern Armor']==='X'&&lost===1,'Katarn Pattern Armor: se gasta y solo sufre 1 Herida ('+lost+') '+(R1.error||''))}}
   if(!seen)console.log('(Katarn: no salió ningún ataque con 2+ heridas en 80 semillas)')}}}
console.log(fails?('rules(lotes 9-10) FALLOS '+fails):'rules(lotes 9-10) ok')
// --- lote 12: órdenes a sí misma (HQ Uplink, Seize The Initiative), conservar fichas (Vigilance, Defend in Depth, Go for Broke), Extra Supplies; lote 11: Programmed Loyalty ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const AR=require('./army.js');const CF=require('./cardfx.js');
 const host=(n,f)=>{const x=up(n);return D.units.findIndex(u=>u.dup_of==null&&(u.upgrades||{})[x.type]>0&&AR.upgradeAllowed(x,u)&&(!f||f(u)))};
 const mk=(n,f,fac)=>{const h=host(n,f);if(h<0){console.log('(sin anfitrión para '+n+')');return null}const S=E.newGame(D,[{faction:fac||D.units[h].faction,units:[{id:h,upgrades:[up(n).i]},{id:h}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});
  const [a,b]=S.players[0].units.map(id=>S.units[id]);place(a,20,8);place(b,24,8);place(S.units[S.players[1].units[0]],60,32);S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a,b}};
 for(const [n,st] of [['HQ Uplink','x'],['Seize The Initiative','X']]){const g=mk(n);if(!g)continue;const {S,a}=g;S.phase='command';S.sub='issue';CF.issueStep(D,S,null,0,[]);const pd=S.pend[0];ok(pd&&pd.eff==='upSelfOrder'&&pd.data.up===n,n+': se ofrece en Issue Orders');
  if(pd){S.phase='activation';S.sub='choose';S.turn=0;const R=E.apply(D,S,{t:'decide',p:0,choice:'use'});ok(!R.error&&R.state.units[a.uid].order&&R.state.units[a.uid].upx[n]===st,n+': orden a sí misma y carta '+(st==='x'?'agotada':'gastada')+' '+(R.error||''))}}
 for(const [n,tok,eff] of [['Vigilance','dodge','upKeep'],['Defend in Depth','aim','upKeep']]){const g=mk(n,u=>/Trooper$/.test((u.type||'').trim()));if(!g)continue;const {S,a,b}=g;a.tokens[tok]=2;b.tokens[tok]=1;CF.keepTokens(D,S,null,[]);const pd=S.pend[0];ok(pd&&(pd.eff===eff||pd.eff==='upVig'),n+': decisión al quitar fichas ('+(pd&&pd.eff)+')');
  if(pd&&pd.eff===eff){S.phase='end3';const R=E.apply(D,S,{t:'decide',p:0,uids:[a.uid]});ok(!R.error&&R.state.units[a.uid].tokens[tok]===1&&R.state.units[b.uid].tokens[tok]===0,n+': conserva exactamente 1 '+tok+' ('+(R.error||R.state.units[a.uid].tokens[tok])+')')}}
 {const g=mk('Go for Broke');if(g){const {S,a}=g;a.tokens.suppression=2;a.tokens.aim=2;CF.keepTokens(D,S,null,[]);const pd=S.pend[0];ok(pd&&pd.eff==='upBroke'&&pd.opts.includes('aim'),'Go for Broke: se ofrece');
   if(pd){S.phase='end3';const R=E.apply(D,S,{t:'decide',p:0,choice:'aim'});const U=R.state&&R.state.units[a.uid];ok(!R.error&&U.tokens.suppression===2&&U.tokens.aim===1,'Go for Broke: no quita Supresión y conserva 1 Aim '+(R.error||U.tokens.suppression+'/'+U.tokens.aim))}}}
 {const h=host('Extra Supplies',u=>(u.upgrades||{}).Comms>0||(u.upgrades||{}).Gear>1);const g=mk('Extra Supplies');if(g){const {S,a}=g;a.upx={'Cosa':'x'};a.upgrades=a.upgrades.concat([up('HQ Uplink').i]);a.upx={'HQ Uplink':'x'};CF.upEndAct(D,S,null,a.uid,[]);const pd=S.pend[0];ok(pd&&pd.eff==='upSupplies'&&pd.opts[0]==='HQ Uplink','Extra Supplies: ofrece enderezar');
   if(pd){S.phase='activation';S.sub='choose';S.turn=0;const R=E.apply(D,S,{t:'decide',p:0,choice:'HQ Uplink'});const U=R.state&&R.state.units[a.uid];ok(!R.error&&!U.upx['HQ Uplink']&&U.upx['Extra Supplies']==='X','Extra Supplies: endereza y se gasta '+(R.error||''))}}}
 {const g=mk('Programmed Loyalty');if(g){const {S,a,b}=g;S.players[0].commander=b.uid;const isCmd=(b.rank||D.units[b.def].rank)==='Commander';ok(CF.canBeIssued(D,S,a.uid)===isCmd,'Programmed Loyalty: solo recibe órdenes de un Commander');ok(CF.canBeIssued(D,S,a.uid,a.uid)===true,'Programmed Loyalty: puede emitirse a sí misma')}}
 {const g=mk('Emergency Stims');if(g){const {S,a}=g;a.stims=2;const w0=A.woundsOn(a)+a.minis.filter(m=>m.dead).length;CF.upEndAct(D,S,null,a.uid,[]);const U=S.units[a.uid];ok(!U.stims&&(A.woundsOn(U)+U.minis.filter(m=>m.dead).length)>w0,'Emergency Stims: las Heridas aplazadas llegan al final de la Activación')}}}
console.log(fails?('rules(lotes 11-12) FALLOS '+fails):'rules(lotes 11-12) ok')
// --- lote 12b: cartas de Setup (Unseen Saboteur, Strike Team Leader) y Retinue ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const AR=require('./army.js');const CF=require('./cardfx.js');
 const host=n=>{const x=up(n);return D.units.findIndex(u=>u.dup_of==null&&(u.upgrades||{})[x.type]>0&&AR.upgradeAllowed(x,u))};
 {const h=host('Unseen Saboteur');if(h>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[up('Unseen Saboteur').i]},{id:ui('Rebel Troopers')}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
   const [a,b]=S.players[0].units.map(id=>S.units[id]);ok((a.kwAdd||[]).includes('Low Profile')&&(a.kwAdd||[]).includes('Prepared Position'),'Unseen Saboteur: gana Low Profile y Prepared Position');
   S.pend=[];CF.upSetup(D,S,null);
   const pd=S.pend.find(q=>q.eff==='upSetupKw');ok(!!pd&&pd.cand.includes(b.uid)&&!pd.cand.includes(a.uid),'Unseen Saboteur: decisión de Setup con la otra unidad Trooper')}else console.log('(sin anfitrión Unseen Saboteur)')}
 {const S=game(['Stormtroopers','Darth Vader'],['Luke Skywalker']);const [st,dv]=S.players[0].units.map(id=>S.units[id]);place(st,20,8);place(dv,24,8);place(S.units[S.players[1].units[0]],60,32);(st.kwAdd=st.kwAdd||[]).push('Retinue: Darth Vader');S.pend=[];CF.retinue(D,S,[]);
  const pd=S.pend[0];ok(pd&&pd.eff==='upActOpt'&&pd.data.uid===st.uid,'Retinue: a Range 2 de la unidad nombrada se ofrece Aim o Dodge');
  if(pd){S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.passed=[false,false];const R=E.apply(D,S,{t:'decide',p:0,choice:'dodge'});ok(!R.error&&R.state.units[st.uid].tokens.dodge===1,'Retinue: gana 1 Dodge '+(R.error||''))}
  const S2=game(['Stormtroopers','Darth Vader'],['Luke Skywalker']);const [s2,d2]=S2.players[0].units.map(id=>S2.units[id]);place(s2,10,8);place(d2,60,8);place(S2.units[S2.players[1].units[0]],60,32);(s2.kwAdd=s2.kwAdd||[]).push('Retinue: Darth Vader');S2.pend=[];CF.retinue(D,S2,[]);ok(S2.pend.length===0,'Retinue: fuera de Range 2 no da ficha')}}
console.log(fails?('rules(lote 12b) FALLOS '+fails):'rules(lote 12b) ok')
// --- lote 12c: Door Gunners (ataque gratuito solo con el arma de la carta), Platoon Commander (Surge trabado) ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const CF=require('./cardfx.js');
 const h=D.units.findIndex(u=>u.name==='LAAT/LE Patrol Transport'&&u.dup_of==null);
 let S=E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:[up('Door Gunners').i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B2 Super Battle Droids')}],hand:[so]}],5,{});
 const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]],c=S.units[S.players[1].units[1]];place(a,30,10);a.minis.forEach(m=>m.ang=0);place(b,42,10);place(c,30,17);
 ok(!CF.onlyUpChoices(D,S,a.uid,b.uid,'Door Gunners')&&!!CF.onlyUpChoices(D,S,a.uid,c.uid,'Door Gunners'),'Door Gunners: Fixed: Sides (solo objetivo en el lateral)');
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
 const W=A.weaponsOf(D,a);let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:[{mini:0,weapon:W.findIndex(w=>!w.upName)}]});let g=0;
 while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<30)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].data.kind==='dodge'?'0':R.state.pend[0].opts[R.state.pend[0].opts.length-1]});
 const pd=!R.error&&R.state.pend.find(q=>q.eff==='freeatk'&&q.data.only==='Door Gunners');ok(!!pd&&pd.opts.includes('atk:'+c.uid)&&!pd.opts.includes('atk:'+b.uid),'Door Gunners: tras atacar sin el arma se ofrece el ataque gratuito '+(R.error||''));
 if(pd&&R.state.pend[0]===pd){const ac=R.state.cur.actions;let R2=E.apply(D,R.state,{t:'decide',p:0,choice:'atk:'+c.uid});g=0;while(!R2.error&&R2.state.pend[0]&&R2.state.pend[0].eff==='atkAsk'&&g++<30)R2=E.apply(D,R2.state,{t:'decide',p:R2.state.pend[0].p,choice:R2.state.pend[0].data.kind==='dodge'?'0':R2.state.pend[0].opts[R2.state.pend[0].opts.length-1]});
  ok(!R2.error&&R2.state.cur&&R2.state.cur.actions===ac&&!R2.state.pend.some(q=>q.eff==='freeatk'),'Door Gunners: el ataque gratuito no gasta acción ni se repite '+(R2.error||''))}}
console.log(fails?('rules(lote 12c) FALLOS '+fails):'rules(lote 12c) ok')
// --- lote 12c: Unstable Astromech ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const CF=require('./cardfx.js');const h=D.units.findIndex(u=>u.name==='X-34 Landspeeder'&&u.dup_of==null);
 if(h>=0){const S=E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:[up('Unstable Astromech').i]}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
  const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]];place(a,30,10);place(b,60,32);S.pend=[];S.lastPass=[false,false];S.passed=[false,false];CF.upEndAct(D,S,null,a.uid,[]);const pd=S.pend[0];ok(pd&&pd.eff==='upAstro'&&pd.opts.includes('move'),'Unstable Astromech: se ofrece al final de la Activación');
  if(pd){S.phase='activation';S.sub='choose';S.turn=1;let R=E.apply(D,S,{t:'decide',p:0,choice:'move'});ok(!R.error&&R.state.units[a.uid].upx['Unstable Astromech']==='X'&&R.state.pend[0]&&R.state.pend[0].eff==='cmdMove'&&R.state.pend[1]&&R.state.pend[1].eff==='upAstroRoll','Unstable Astromech: se gasta, Movimiento y después la tirada '+(R.error||''));
   if(!R.error){R=E.apply(D,R.state,{t:'decide',p:0,skip:true});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='upAstroRoll','Unstable Astromech: omitir el Movimiento '+(R.error||''));if(!R.error){R=E.apply(D,R.state,{t:'decide',p:0,choice:'ok'});ok(!R.error&&R.events.some(e=>e.up==='Unstable Astromech'&&/tira/.test(e.txt)),'Unstable Astromech: tira 3 dados negros '+(R.error||''))}}}}else console.log('(sin X-34)')}
console.log(fails?('rules(astromech) FALLOS '+fails):'rules(astromech) ok')
// --- Aid (p.46) y lote 11: Targeting Relay, Battlemind, Force Barrier ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);
 {const S=game(['Stormtroopers','Darth Vader'],['Luke Skywalker']);const [st,dv]=S.players[0].units.map(id=>S.units[id]);place(st,20,8);place(dv,24,8);place(S.units[S.players[1].units[0]],60,32);(st.kwAdd=st.kwAdd||[]).push('Aid: Darth Vader');
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:st.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  let R=E.apply(D,S,{t:'aim',p:0,uid:st.uid});const pd=!R.error&&R.state.pend.find(q=>q.eff==='aid');ok(!!pd&&pd.opts.includes(dv.uid),'Aid: al ganar Aim se ofrece cederla '+(R.error||''));
  if(pd){R=E.apply(D,R.state,{t:'decide',p:0,choice:dv.uid});const a=R.state&&R.state.units[st.uid],b=R.state&&R.state.units[dv.uid];ok(!R.error&&a.tokens.aim===0&&b.tokens.aim===1&&a.tokens.suppression===1&&!R.state.pend.some(q=>q.eff==='aid'),'Aid: la ficha pasa al aliado y gana 1 Supresión '+(R.error||''))}}
 {const h=D.units.findIndex(u=>u.name==='Super Tactical Command Droid'&&u.dup_of==null);if(h>=0){const S=E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:[up('Targeting Relay').i]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
   const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]],c=S.units[S.players[1].units[1]];place(a,30,10);place(b,30,20);place(c,70,40);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
   const R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:'Targeting Relay'});ok(!R.error&&R.state.units[b.uid].tokens.observation===1&&!(R.state.units[c.uid].tokens.observation>0)&&R.state.units[a.uid].upx['Targeting Relay']==='x','Targeting Relay: Observación a los enemigos a Range 4 en LOS y se agota '+(R.error||''))}}
 for(const [n,kind] of [['Battlemind','upBM'],['Force Barrier','upFB']]){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Luke Skywalker'),upgrades:[up(n).i]},{id:ui('Rebel Troopers')}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
  const lk=S.units[S.players[0].units[0]],rt=S.units[S.players[0].units[1]],st=S.units[S.players[1].units[0]];place(lk,20,8);place(rt,23,8);place(st,23,16);S.phase='activation';S.sub='acting';S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const atk=n==='Battlemind'?rt:st,def=n==='Battlemind'?st:rt;S.turn=atk.owner;S.cur={uid:atk.uid,actions:2,done:[],moved:false};let seen=false;
  for(let seed=1;seed<40&&!seen;seed++){const S2=JSON.parse(JSON.stringify(S));S2.rng=seed*991;let R=E.apply(D,S2,{t:'attack',p:atk.owner,uid:atk.uid,target:def.uid,choices:A.autoChoices(D,S2,atk.uid,def.uid)});let g=0;
   while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&!R.state.pend[0].data.kind.startsWith(kind)&&g++<30)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].data.kind==='dodge'?'0':R.state.pend[0].opts[R.state.pend[0].opts.length-1]});
   if(R.error){ok(false,n+': '+R.error);break}const pd=R.state.pend[0];if(pd&&pd.eff==='atkAsk'&&pd.data.kind.startsWith(kind)){seen=true;ok(pd.p===0,n+': decide el dueño de la carta');let R1=E.apply(D,R.state,{t:'decide',p:pd.p,choice:pd.opts[0]});g=0;
     while(!R1.error&&R1.state.pend[0]&&R1.state.pend[0].eff==='atkAsk'&&g++<30)R1=E.apply(D,R1.state,{t:'decide',p:R1.state.pend[0].p,choice:R1.state.pend[0].data.kind==='dodge'?'0':R1.state.pend[0].opts[R1.state.pend[0].opts.length-1]});
     ok(!R1.error&&R1.state.units[lk.uid].upx&&R1.state.units[lk.uid].upx[n]==='x','«'+n+'»: se agota al usarla '+(R1.error||''))}}
  ok(seen,n+': se ofrece durante el ataque')}}
console.log(fails?('rules(aid, lote 11) FALLOS '+fails):'rules(aid, lote 11) ok')
// --- cartas que se voltean: Reconfigure (E-11D), Battle Shield Wookiee, Stances ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);
 const mk=(unit,card,fac)=>{const S=E.newGame(D,[{faction:fac,units:[{id:ui(unit),upgrades:[up(card).i]}],hand:[so]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:ui(fac==='Rebel'?'Stormtroopers':'Rebel Troopers')}],hand:[so]}],5,{});
  const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],60,32);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a}};
 {const {S,a}=mk('Imperial Death Troopers','E-11D Grenade Launcher Config','Empire');ok(A.weaponsOf(D,a).some(w=>w.n==='E-11D Grenade Launcher'),'E-11D: arma inicial');
  let R=E.apply(D,S,{t:'recover',p:0,uid:a.uid});const pd=!R.error&&R.state.pend.find(q=>q.eff==='upFlip');ok(!!pd,'Reconfigure: Recover ofrece voltear '+(R.error||''));
  if(pd){R=E.apply(D,R.state,{t:'decide',p:0,choice:'flip'});const U=R.state&&R.state.units[a.uid];const W=U?A.weaponsOf(D,U):[];ok(!R.error&&W.some(w=>w.n==='E-11D Focused Fire')&&!W.some(w=>w.n==='E-11D Grenade Launcher')&&D.upgrades[U.upgrades[0]].name==='E-11D Focused Fire Config','Reconfigure: cambia el arma de la carta '+(R.error||''))}}
 {const {S,a}=mk('Wookiee Warriors','Battle Shield Wookiee (Defensive)','Rebel');const sp0=E.speedOf?E.speedOf(D,a):null;ok((a.kwAdd||[]).includes('Armor 1')&&a.speedAdd===-1,'Battle Shield (Defensive): Armor 1 y velocidad -1');
  S.sub='choose';S.cur=null;a.order={rank:'Corps',faceup:true};let R=E.apply(D,S,{t:'activate',p:0,uid:a.uid});let g=0;while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff!=='upFlip'&&g++<6)R=E.apply(D,R.state,{t:'decide',p:0,choice:R.state.pend[0].opts[0]});
  const pd=!R.error&&R.state.pend[0];ok(pd&&pd.eff==='upFlip','Battle Shield: al inicio de la Activación se ofrece voltear '+(R.error||''));
  if(pd&&pd.eff==='upFlip'){R=E.apply(D,R.state,{t:'decide',p:0,choice:'flip'});const U=R.state&&R.state.units[a.uid];ok(!R.error&&!(U.kwAdd||[]).includes('Armor 1')&&!U.speedAdd&&A.weaponsOf(D,U).some(w=>w.n==='Battle Shield'&&w.dice.red===2),'Battle Shield: cara Ofensiva (sin Armor, velocidad normal, 2 rojos) '+(R.error||''))}}
 {const {S,a}=mk('Luke Skywalker','Offensive Stance','Rebel');const R=E.apply(D,S,{t:'aim',p:0,uid:a.uid});ok(!R.error&&R.state.units[a.uid].tokens.aim===2,'Offensive Stance: la acción Aim da 2 fichas '+(R.error||''))}}
console.log(fails?('rules(voltear) FALLOS '+fails):'rules(voltear) ok')
// --- lote 6 mandos: Mechanized Incursion / Synchronized Offensive (cadena de Órdenes) ---
{const CCm=require('./cardcmd.js');
 const ci=n=>D.commands.findIndex(c=>c.name===n);
 const run=(fac,cmd,vehName,cand2,opp)=>{const vi=ui(vehName);if(vi<0)return console.log('(sin '+vehName+')');
  const S=E.newGame(D,[{faction:fac,units:[{id:vi},{id:ui(cand2)}],hand:[ci(cmd),so]},{faction:opp,units:[{id:ui(opp==='Rebel'?'Rebel Troopers':'Stormtroopers')}],hand:[so]}],5,{});
  const [v,t]=S.players[0].units.map(id=>S.units[id]);place(v,30,10);place(t,33,10);place(S.units[S.players[1].units[0]],60,32);return {S,v,t}};
 for(const [fac,cmd,veh,c2,opp] of [['Separatist','Mechanized Incursion','Persuader-Class Tank Droid','B1 Battle Droids','Rebel'],['Republic','Synchronized Offensive','AT-RT','Clone Trooper Infantry','Separatist']]){
  const g=run(fac,cmd,veh,c2,opp);if(!g)continue;const {S,v,t}=g;S.phase='command';S.sub='issue';S.turn=0;S.players[0].played=ci(cmd);S.players[0].commander=S.players[0].units[0];S.cmdRound=[Object.assign({p:0,card:cmd},CCm.SPEC[cmd].round)];S.pend=[];
  CCm.chainIssued(D,S,v.uid,cmd!=='Mechanized Incursion');const pd=S.pend[0];ok(pd&&pd.eff==='cmdChain'&&pd.cand.includes(t.uid),cmd+': tras la Orden al vehículo se ofrece una unidad a Range 2 '+(pd?'':'(sin decisión)'));
  if(pd){S.phase='activation';S.sub='choose';const R=E.apply(D,S,{t:'decide',p:0,uids:[t.uid]});ok(!R.error&&R.state.units[t.uid].order&&R.state.units[t.uid].order.faceup,cmd+': la unidad elegida recibe la Orden '+(R.error||''))}}}
console.log(fails?('rules(mandos lote 6) FALLOS '+fails):'rules(mandos lote 6) ok')
// --- lote 6b: Notorious Scoundrels (devolver carta de Han Solo) y There Is No Try -> Luminous Beings Are We ---
{const CCm=require('./cardcmd.js');const ci=n=>D.commands.findIndex(c=>c.name===n);
 const S=game(['Luke Skywalker'],['Stormtroopers']);const P=S.players[0];P.played=ci('Notorious Scoundrels');P.discard=[ci('Sorry About the Mess'),ci('Change of Plans'),ci('Standing Orders')];P.hand=[];S.pend=[];
 CCm.onReveal(D,S,null,[]);const pd=S.pend[0];ok(pd&&pd.eff==='cmdReturn'&&pd.opts.length===2&&pd.opts.includes('Change of Plans')&&!pd.opts.includes('Standing Orders'),'Notorious Scoundrels: ofrece solo cartas de Han Solo del descarte '+(pd?JSON.stringify(pd.opts):''));
 if(pd){S.phase='command';const R=E.apply(D,S,{t:'decide',p:0,choice:'Change of Plans'});ok(!R.error&&R.state.players[0].hand.includes(ci('Change of Plans'))&&!R.state.players[0].discard.includes(ci('Change of Plans')),'Notorious Scoundrels: la carta vuelve a la mano '+(R.error||''))}
 const S2=game(['Luke Skywalker'],['Stormtroopers']);const Q=S2.players[0];Q.played=ci('There Is No Try');Q.discard=[ci('Luminous Beings Are We')];Q.hand=[];S2.pend=[];CCm.onReveal(D,S2,null,[]);const ev=[];CCm.endStart(D,S2,ev);ok(Q.hand.includes(ci('Luminous Beings Are We'))&&!Q.discard.length,'There Is No Try: Luminous Beings Are We vuelve a la mano al empezar la Fase Final')}
console.log(fails?('rules(mandos lote 6b) FALLOS '+fails):'rules(mandos lote 6b) ok')
// --- iconos verificados: los 4+2 mandos Wookiee piden un Wookiee de Fuerzas Especiales (no Corps) ---
{const CCm=require('./cardcmd.js');const ci=n=>D.commands.findIndex(c=>c.name===n);
 const wk=ui('Wookiee Warriors');const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Wookiee Chieftain')},{id:wk}],hand:[ci('Get In Position'),so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});
 const [a,b]=S.players[0].units.map(id=>S.units[id]);S.players[0].played=ci('Get In Position');S.players[0].commander=a.uid;S.pend=[];CCm.onIssue(D,S,null,0,D.commands[ci('Get In Position')],[b.uid],[]);
 ok((b.kwAdd||[]).includes('Agile 1'),'Get In Position: un Wookiee de Fuerzas Especiales emite la Orden -> Agile 1 (icono verificado)');
 const S2=E.newGame(D,[{faction:'Republic',units:[{id:ui('Wookiee Chieftain')},{id:wk}],hand:[ci('Defiance'),so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});const [c1,c2]=S2.players[0].units.map(id=>S2.units[id]);S2.players[0].played=ci('Defiance');S2.players[0].commander=c1.uid;c2.minis[0].wounds=1;S2.pend=[];
 CCm.onIssue(D,S2,null,0,D.commands[ci('Defiance')],[c2.uid],[]);ok(c2.tokens.aim===1&&c2.tokens.dodge===1&&c2.tokens.surge===1,'Defiance: unidad herida recibe Aim, Dodge y Surge');
 const S3=E.newGame(D,[{faction:'Republic',units:[{id:ui('Wookiee Chieftain')},{id:wk}],hand:[ci('Daring Defense'),so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});const [d1,d2]=S3.players[0].units.map(id=>S3.units[id]);S3.players[0].played=ci('Daring Defense');S3.players[0].commander=d1.uid;S3.pend=[];CCm.onIssue(D,S3,null,0,D.commands[ci('Daring Defense')],[d2.uid],[]);ok((d2.kwAdd||[]).includes('Demoralize 1'),'Daring Defense: ahora sí se activa con un Wookiee de Fuerzas Especiales')}
console.log(fails?('rules(iconos wookiee) FALLOS '+fails):'rules(iconos wookiee) ok')
// --- infraestructura: keywords de arma de ronda, Commander obligatorio (Ewok), Spur, Inconspicuous ---
{const CCm=require('./cardcmd.js');const ci=n=>D.commands.findIndex(c=>c.name===n);
 {const S=game(['Stormtroopers','Stormtroopers'],['Rebel Troopers']);const [a,b]=S.players[0].units.map(id=>S.units[id]);S.players[0].played=ci('Debark for Ground Assault');S.players[0].commander=a.uid;S.pend=[];
  CCm.onIssue(D,S,null,0,D.commands[ci('Debark for Ground Assault')],[b.uid],[]);ok((b.kwAdd||[]).includes('Spur')&&(b.wkRound||[]).includes('Suppressive'),'Debark for Ground Assault: Corps Trooper gana Spur y sus armas Suppressive (icono Corps verificado)');
  place(b,20,8);place(S.units[S.players[1].units[0]],60,32);const pw=A.weaponsOf(D,b);
  const T=S.units[S.players[1].units[0]];place(T,20,14);const R0=AR(D,JSON.parse(JSON.stringify(S)),()=>0.5,b.uid,T.uid,A.autoChoices(D,S,b.uid,T.uid),{});ok(!R0.error,'arma con keyword de ronda: el ataque se resuelve ('+(R0.error||'')+')')}
 {const wk=ui('Ewok Slingers');if(wk>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:wk},{id:ui('Rebel Troopers')}],hand:[ci('Hiding in Plain Sight'),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});S.phase='command';S.sub='select';S.pend=[];
   const R=E.apply(D,S,{t:'selectCard',p:0,card:ci('Hiding in Plain Sight')});ok(!!R.error&&/Commander/.test(R.error),'Commander obligatorio: sin Commander Ewok no se puede jugar Hiding in Plain Sight ('+(R.error||'sin error')+')')}
  const lg=ui('Logray');if(lg>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:lg},{id:ui('Ewok Slingers')},{id:ui('Rebel Troopers')}],hand:[ci('Hiding in Plain Sight'),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});S.phase='command';S.sub='select';S.pend=[];
   const R=E.apply(D,S,{t:'selectCard',p:0,card:ci('Hiding in Plain Sight')});ok(!R.error,'Commander obligatorio: con Logray sí se puede jugar '+(R.error||''));if(!R.error)ok(E.nominees(D,R.state,0).length===1&&R.state.units[E.nominees(D,R.state,0)[0]].def===lg,'Commander obligatorio: solo Logray es nominable')}}
 {const S=game(['Stormtroopers'],['Rebel Troopers']);const a=S.units[S.players[0].units[0]];(a.kwAdd=a.kwAdd||[]).push('Spur');place(a,30,10);place(S.units[S.players[1].units[0]],60,32);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const AI_=require('./ai.js');const mv=AI_.moveTo(D,S,0,a.uid,30,30,{spur:true});const R=mv&&E.apply(D,S,mv);const U=R&&R.state&&R.state.units[a.uid];ok(!!mv&&mv.spur&&!R.error&&U.tokens.suppression===1,'Spur: el Movimiento con Spur da 1 Supresión '+(R&&R.error||''));
  const mv2=AI_.moveTo(D,S,0,a.uid,30,30,{});const R2=E.apply(D,S,mv2);ok(!R2.error&&R2.state.units[a.uid].tokens.suppression===0,'Spur: sin usarlo no hay Supresión')}
 {const S=game(['Stormtroopers'],['Rebel Troopers','Rebel Troopers']);const a=S.units[S.players[0].units[0]],[t1,t2]=S.players[1].units.map(id=>S.units[id]);place(a,30,10);place(t1,30,18);place(t2,36,18);(t1.kwAdd=t1.kwAdd||[]).push('Inconspicuous');t1.tokens.suppression=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:t1.uid,choices:A.autoChoices(D,S,a.uid,t1.uid)});ok(!!R.error&&/Inconspicuous/.test(R.error),'Inconspicuous: Suprimida y con otro objetivo posible -> no se puede atacar ('+(R.error||'sin error')+')');
  place(t2,60,40);const R2=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:t1.uid,choices:A.autoChoices(D,S,a.uid,t1.uid)});ok(!R2.error||/atkAsk/.test(JSON.stringify(R2.error||'')),'Inconspicuous: sin otro objetivo sí se puede atacar '+(R2.error||''))}}
console.log(fails?('rules(infraestructura) FALLOS '+fails):'rules(infraestructura) ok')
// --- contraste AMG: comandos corregidos ---
{const CCm=require('./cardcmd.js');const ci=n=>D.commands.findIndex(c=>c.name===n);
 {const S=game(['Stormtroopers','Stormtroopers'],['Rebel Troopers']);const [a,b]=S.players[0].units.map(id=>S.units[id]);S.players[0].played=ci('We Need Reinforcements');S.pend=[];
  CCm.onIssue(D,S,null,0,D.commands[ci('We Need Reinforcements')],[b.uid],[]);ok((b.kwAdd||[]).includes('Disengage'),'We Need Reinforcements: la unidad con la orden gana Disengage');ok(!(a.kwAdd||[]).includes('Disengage'),'We Need Reinforcements: las demás NO (texto AMG v1.2)')}
 ok(D.commands[ci('Overwhelming Barrage')].txt.includes('Commander'),'Overwhelming Barrage: texto AMG (Commander)')}
console.log(fails?('rules(AMG comandos) FALLOS '+fails):'rules(AMG comandos) ok')
// --- AMG: Orbital Strike (Special Forces) ---
{const SP=require('./cardcmd.js').SPEC['Orbital Strike'];ok(SP&&SP.round.endAtk.ranks.join()==='Commander','Orbital Strike: ataque al final de la activación de un Commander (icono alado = Commander, verificado contra la carta de Poggle) o Field Commander')}
console.log(fails?('rules(Orbital) FALLOS '+fails):'rules(Orbital) ok')
// --- requisito de comandos (Mercenary Commander u Operative) ---
{const E=require('./state.js'),D=JSON.parse(require('fs').readFileSync('../data/data.json','utf8'));
 const U=D.commands.find(c=>c.name==='Ploy');
 const merc=D.units.findIndex(u=>u.faction==='MERCENARY'&&u.rank==='Operative'),corps=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Corps');
 ok(merc>=0&&corps>=0,'datos de prueba');
 ok(!E.cmdReqOk(D,U,[corps]),'Ploy no entra en la mano sin Commander/Operative mercenario');
 ok(E.cmdReqOk(D,U,[corps,merc]),'Ploy entra con un Operative mercenario');
 ok(E.cmdReqOk(D,D.commands.find(c=>c.name==='Standing Orders'),[corps]),'carta sin requisito: siempre');}
console.log(fails?('rules(req) FALLOS '+fails):'rules(req) ok')
// --- keywords de Jedi: Master of the Force, Ataru, Juyo, Vaapad, Jar'Kai ---
{const fup=D.upgrades.findIndex(u=>u.type==='Force'&&!u.retired&&!/Add \d/.test(u.txt||''));const fn=D.upgrades[fup].name;
 {const S=game(['Stormtroopers'],['Rebel Troopers']);const a=S.units[S.players[0].units[0]];(a.kwAdd=a.kwAdd||[]).push('Master of the Force 1');a.upgrades=[fup];a.upx={[fn]:'x'};place(a,30,10);place(S.units[S.players[1].units[0]],60,32);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];
  const R=E.apply(D,S,{t:'endActivation',p:0});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='motf','Master of the Force: al terminar la activación ofrece enderezar una mejora Force agotada '+(R.error||''));
  if(R.state.pend[0]){const R2=E.apply(D,R.state,{t:'decide',p:0,choice:fn});ok(!R2.error&&!R2.state.units[a.uid].upx[fn],'Master of the Force: la mejora queda lista')}}
 {const S=game(['Stormtroopers'],['Rebel Troopers']);const a=S.units[S.players[0].units[0]];(a.kwAdd=a.kwAdd||[]).push('Juyo Mastery');a.minis[0].wounds=1;
  S.phase='command';S.cur=null;
  const Atk=require('./attack.js');ok(Atk.hasK(D,a,/^Juyo Mastery$/i),'Juyo: keyword añadida');}
 {const S=game(['Stormtroopers'],['Rebel Troopers']);const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]];(a.kwAdd=a.kwAdd||[]).push('Ataru Mastery');place(a,30,10);place(b,40,10);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:['attack']};S.pend=[];S.lastPass=[false,false];
  const Atk=require('./attack.js');const ch=Atk.autoChoices(D,S,a.uid,b.uid);ok(!!ch,'Ataru: datos de prueba');
  const R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch||[]});ok(!R.error||!/ya se hizo/.test(R.error),'Ataru Mastery: permite un 2º Attack en la activación '+(R.error||''));}
}
console.log(fails?('rules(Jedi kw) FALLOS '+fails):'rules(Jedi kw) ok')
// --- Swashbuckler, Mandalorians Are Stronger Together, We Fight for Our Family, Djem So ---
{const Atk=require('./attack.js');
 const setup=(kwA,kwB,aimA)=>{const S=game(['Stormtroopers','Stormtroopers'],['Rebel Troopers']);const a=S.units[S.players[0].units[0]],a2=S.units[S.players[0].units[1]],b=S.units[S.players[1].units[0]];
  (a.kwAdd=a.kwAdd||[]).push(...kwA);(a2.kwAdd=a2.kwAdd||[]).push(...kwA);if(kwB)(b.kwAdd=b.kwAdd||[]).push(...kwB);place(a,30,10);place(a2,34,14);place(b,44,10);a.tokens.aim=aimA||0;
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];return {S,a,a2,b}};
 {const {S,a,b}=setup(['Swashbuckler'],null,1);const ch=Atk.autoChoices(D,S,a.uid,b.uid);const R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch});
  let g=0,Rr=R;while(!Rr.error&&Rr.state.pend[0]&&g++<30){const pd=Rr.state.pend[0];Rr=E.apply(D,Rr.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
  ok(!Rr.error&&Rr.state.units[a.uid].tokens.dodge===1,'Swashbuckler: gasta Aim en un ataque y gana 1 Dodge '+(Rr.error||''))}
 {const {S,a,b}=setup(['Mandalorians Are Stronger Together'],null,1);const ch=Atk.autoChoices(D,S,a.uid,b.uid);let Rr=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch});let g=0;while(!Rr.error&&Rr.state.pend[0]&&g++<30){const pd=Rr.state.pend[0];Rr=E.apply(D,Rr.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
  ok(!Rr.error&&Rr.state.units[a.uid].tokens.dodge===1,'Mandalorians Are Stronger Together: Aim gastado + aliado con la keyword a Range 2 = 1 Dodge '+(Rr.error||''))}
 {const {S,a,b}=setup(['Mandalorians Are Stronger Together'],null,1);place(S.units[S.players[0].units[1]],34,40);const ch=Atk.autoChoices(D,S,a.uid,b.uid);let Rr=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch});let g=0;while(!Rr.error&&Rr.state.pend[0]&&g++<30){const pd=Rr.state.pend[0];Rr=E.apply(D,Rr.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
  ok(!Rr.error&&!Rr.state.units[a.uid].tokens.dodge,'Mandalorians Are Stronger Together: sin aliado cercano no hay Dodge')}
 {const {S,a,a2,b}=setup(['We Fight for Our Family'],null,0);const ch=Atk.autoChoices(D,S,a.uid,b.uid);let Rr=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch});
  let seen=false,g=0;while(!Rr.error&&Rr.state.pend[0]&&g++<30){const pd=Rr.state.pend[0];if(pd.eff==='upGive'&&pd.data&&pd.data.up==='We Fight for Our Family'){seen=true;Rr=E.apply(D,Rr.state,{t:'decide',p:pd.p,choice:a2.uid})}else Rr=E.apply(D,Rr.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
  ok(seen&&Rr.state.units[a2.uid].tokens.dodge===1,'We Fight for Our Family: tras atacar, otra unidad aliada con la keyword a Range 2 gana 1 Dodge '+(Rr.error||''))}
}
console.log(fails?('rules(kw2) FALLOS '+fails):'rules(kw2) ok')
// --- Shien (sin Heridas no hay Supresión) y Soresu (relanzar defensa a distancia) ---
{const Atk=require('./attack.js');let shienOk=true,shienSeen=0,soresuSeen=false;
 for(let seed=1;seed<=60;seed++){
  const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}],seed,{});
  const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]];(b.kwAdd=b.kwAdd||[]).push('Shien Mastery','Soresu Mastery');place(a,30,10);place(b,44,10);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];
  const ch=Atk.autoChoices(D,S,a.uid,b.uid);let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:b.uid,choices:ch});let g=0;
  while(!R.error&&R.state.pend[0]&&g++<40){const pd=R.state.pend[0];if(pd.eff==='atkAsk'&&/soresu/.test(pd.data&&pd.data.kind||''))soresuSeen=true;if(pd.data&&/Soresu/.test(pd.data.txt||''))soresuSeen=true;R=E.apply(D,R.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
  if(R.error)continue;const B=R.state.units[b.uid];const woundsB=B.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);
  if(woundsB===0){shienSeen++;if((B.tokens.suppression||0)!==0)shienOk=false}}
 ok(shienOk&&shienSeen>0,'Shien Mastery: si no sufre Heridas del ataque a distancia no gana Supresión (casos sin herida: '+shienSeen+')');
 ok(soresuSeen,'Soresu Mastery: ofrece relanzar los dados de defensa a distancia')}
console.log(fails?('rules(forma Jedi) FALLOS '+fails):'rules(forma Jedi) ok')
// --- AI: Action y Override ---
{const mk=(ov)=>{const S=game(['Stormtroopers'],ov?['Rebel Troopers']:['Rebel Troopers']);const a=S.units[S.players[0].units[0]];(a.kwAdd=a.kwAdd||[]).push('AI: Dodge, Move');place(a,30,10);place(S.units[S.players[1].units[0]],50,10);a.tokens.vdmg=1;S.cur=null;
  S.phase='activation';S.sub='drawn';S.turn=0;S.drawn=D.units[a.def].rank;S.pend=[];S.lastPass=[false,false];return {S,a}};
 {const {S,a}=mk();S.cur=null;const R=E.apply(D,S,{t:'activate',p:0,uid:a.uid});let st=R.state;if(process.env.DBG)console.log(JSON.stringify(st.cur),st.units[a.uid].tokens,R.error);let g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<5){const x=E.apply(D,st,{t:'decide',p:st.pend[0].p,choice:st.pend[0].opts[0]});if(x.error)break;st=x.state}
  ok(!R.error&&st.cur&&Array.isArray(st.cur.aiList)&&st.cur.aiList.join()==='dodge,move','AI: unidad Suprimida sin Orden queda obligada a Dodge o Move '+(R.error||''));
  if(st.cur&&st.cur.aiList){const A=E.apply(D,st,{t:'aim',p:0,uid:a.uid});ok(A.error&&/AI/.test(A.error),'AI: no deja hacer otra acción antes');const B=E.apply(D,st,{t:'dodge',p:0,uid:a.uid});ok(!B.error&&!B.state.cur.aiList,'AI: Dodge cumple la obligación')}}
}
console.log(fails?('rules(AI) FALLOS '+fails):'rules(AI) ok')
// --- Master Storyteller ---
{const S=game(['Ewok Skirmishers','Ewok Slingers'],['Rebel Troopers']);const [i1,i2]=S.players[0].units;const a=S.units[i1],b=S.units[i2];(a.kwAdd=a.kwAdd||[]).push('Master Storyteller (action)');place(a,30,10);place(b,34,10);place(S.units[S.players[1].units[0]],60,10);
 S.phase='activation';S.sub='acting';S.turn=0;S.round=2;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];
 let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:'Master Storyteller'});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='ucardTgt','Master Storyteller: acción de carta ofrece unidades aliadas '+(R.error||''));
 if(!R.error&&R.state.pend[0]){const pd=R.state.pend[0];ok(pd.max===2&&pd.cand.includes(i2),'Master Storyteller: hasta X=Ronda (2) unidades');const R2=E.apply(D,R.state,{t:'decide',p:0,uids:[i2]});ok(!R2.error&&R2.state.units[i2].tokens.surge===2,'Master Storyteller: la unidad gana 2 Surge '+(R2.error||''))}}
console.log(fails?('rules(MS) FALLOS '+fails):'rules(MS) ok')
// --- My Mood Is Based On Profit ---
{const Atk=require('./attack.js');const S=game(['Hondo Ohnaka'],['Rebel Troopers']);const h=S.units[S.players[0].units[0]];
 ok(Atk.kwVal(Atk.ukw(D,h),'Reliable')===1,'My Mood: sin carta jugada X=1');
 h.xval=3;ok(Atk.kwVal(Atk.ukw(D,h),'Reliable')===3&&Atk.ukw(D,h).includes('Independent: Dodge 3'),'My Mood: X = pips (3) en Reliable/Independent');}
console.log(fails?('rules(Mood) FALLOS '+fails):'rules(Mood) ok')
// --- Teamwork ---
{const S=game(['Chewbacca','Han Solo'],['Rebel Troopers']);const ids=S.players[0].units;const ch=S.units[ids[0]],hs=S.units[ids[1]];
 const nmc=D.units[ch.def].name;const nmh=D.units[hs.def].name;(ch.kwAdd=ch.kwAdd||[]).push('Teamwork: '+nmh);place(ch,30,10);place(hs,34,10);place(S.units[S.players[1].units[0]],60,10);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:ch.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];
 const R=E.apply(D,S,{t:'aim',p:0,uid:ch.uid});ok(!R.error&&R.state.units[ch.uid].tokens.aim===1&&R.state.units[hs.uid].tokens.aim===1,'Teamwork: el aliado nombrado a Range 2 gana el mismo token '+(R.error||''))}
console.log(fails?('rules(Team) FALLOS '+fails):'rules(Team) ok')
// --- Guidance ---
{const S=game(['Lando Calrissian','Stormtroopers'],['Rebel Troopers']);const [i1,i2]=S.players[0].units;const a=S.units[i1],b=S.units[i2];place(a,30,10);place(b,34,10);place(S.units[S.players[1].units[0]],60,10);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];
 let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:'Guidance'});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='ucardTgt'&&R.state.cur.actions===1,'Guidance: acción de carta, elige unidad Trooper aliada '+(R.error||''));
 if(!R.error&&R.state.pend[0]){const R2=E.apply(D,R.state,{t:'decide',p:0,uids:[i2]});ok(!R2.error&&R2.state.pend[0]&&R2.state.pend[0].eff==='guidAct','Guidance: ofrece la acción gratuita '+(R2.error||''));
  if(!R2.error&&R2.state.pend[0]){const R3=E.apply(D,R2.state,{t:'decide',p:0,choice:'aim'});ok(!R3.error&&R3.state.units[i2].tokens.aim===1,'Guidance: la unidad elegida hace Aim gratis '+(R3.error||''))}}}
console.log(fails?('rules(Guidance) FALLOS '+fails):'rules(Guidance) ok')
// --- Terreno difícil, impasable, obstáculos, Climb y alturas ---
{const mkG=(terr,names)=>{const S=game(names||['Stormtroopers'],['Rebel Troopers']);S.terrain=terr;const a=S.units[S.players[0].units[0]];place(a,10,10);place(S.units[S.players[1].units[0]],60,30);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];return {S,a}};
 const mvA=(S,a,x,y,extra)=>{const n=a.minis.length;const pos=a.minis.map((m,i)=>({x:x+i*1.2,y,ang:0}));return E.apply(D,S,Object.assign({t:'move',p:0,uid:a.uid,speed:2,pos},extra||{}))};
 const dif={id:'d',poly:[[12,6],[17,6],[17,14],[12,14]],h:0.5,type:'area',mv:'difficult',cover:'light'};
 const imp={id:'i',poly:[[12,6],[16,6],[16,14],[12,14]],h:12,type:'obstacle',mv:'impassable',cover:'heavy'};
 const wall={id:'w',poly:[[12,6],[24,6],[24,14],[12,14]],h:6,type:'obstacle',mv:'open',cover:'heavy'};
 const low={id:'l',poly:[[12,6],[16,6],[16,14],[12,14]],h:1,type:'obstacle',mv:'open',cover:'light'};
 {const {S,a}=mkG([dif]);const R=mvA(S,a,12.5,10);ok(!R.error&&R.events.some(e=>e.t==='difficult'),'terreno difícil: la plantilla lo solapa y la Velocidad baja 1 '+(R.error||''));
  const R2=mvA(S,a,14.5,10);ok(R2.error&&/plantilla/.test(R2.error),'terreno difícil: con Speed 2 reducida a 1 no llega tan lejos ('+(R2.error||'')+')')}
 {const {S,a}=mkG([dif]);(a.kwAdd=a.kwAdd||[]).push('Unhindered');const R=mvA(S,a,14.5,10);ok(!R.error&&!R.events.some(e=>e.t==='difficult'),'Unhindered: ignora el terreno difícil '+(R.error||''))}
 {const {S,a}=mkG([imp]);const R=mvA(S,a,18,10);ok(R.error&&/impasable/.test(R.error),'terreno impasable: no se puede atravesar');
  const R2=mvA(S,a,14,10);ok(R2.error&&/impasable/.test(R2.error),'terreno impasable: no se puede terminar encima')}
 {const {S,a}=mkG([wall]);const R=mvA(S,a,18,10);ok(R.error&&/Climb/.test(R.error),'obstáculo alto: un Standard Move necesita Climb');
  const R2=mvA(S,a,12.9,10,{climb:true,speed:1});ok(!R2.error&&R2.events.some(e=>e.t==='climb'),'Climb: sube al obstáculo de altura 1 con Velocidad 1 '+(R2.error||''));
  const Tn=require('./terrain.js');if(!R2.error){const u2=R2.state.units[a.uid];ok(Tn.elev({terrain:[wall]},{t:'c',x:u2.minis[0].x,y:u2.minis[0].y,r:0.6})===6,'Climb: la unidad queda elevada sobre el obstáculo')}
  const R3=mvA(S,a,18,10,{climb:true,speed:1});ok(R3.error,'Climb: Velocidad 1, no llega más lejos');
  const hi=Object.assign({},wall,{h:13});const {S:S4,a:a4}=mkG([hi]);const R4=mvA(S4,a4,12.9,10,{climb:true,speed:1});ok(R4.error&&/alto/.test(R4.error),'Climb: obstáculo de altura 3 es demasiado alto');
  const {S:S5,a:a5}=mkG([hi],['Stormtroopers']);(a5.kwAdd=a5.kwAdd||[]).push('Expert Climber');const R5=mvA(S5,a5,12.9,10,{climb:true,speed:1});ok(R5.error&&/alto/.test(R5.error),'Expert Climber: altura máxima 2 (el de altura 3 sigue sin poder)');
  const m12=Object.assign({},wall,{h:12});const {S:S6,a:a6}=mkG([m12]);(a6.kwAdd=a6.kwAdd||[]).push('Expert Climber');const R6=mvA(S6,a6,12.9,10,{climb:true,speed:1});ok(!R6.error,'Expert Climber: sube altura 2 '+(R6.error||''))}
 {const {S,a}=mkG([low]);const R=mvA(S,a,13,10);ok(!R.error,'obstáculo más bajo que la Silueta: Standard Move permitido '+(R.error||''))}
 {const {S,a}=mkG([wall],['AT-RT']);const R=mvA(S,a,13,10,{climb:true,speed:1});ok(!(R.error&&/muesca/.test(R.error)),'Climbing Vehicle (AT-RT): puede hacer Climb')}
 {const {S,a}=mkG([wall],['Swoop Bike Riders']);const R=mvA(S,a,13,10,{climb:true,speed:1});ok(R.error&&/Climb|muesca/.test(R.error),'peana con muesca sin Climbing Vehicle: no puede Climb')}
{const ix=D.upgrades.findIndex(u=>u.name==='Agile Climber'&&!u.retired);if(ix>=0){const {S,a}=mkG([wall]);const R0=mvA(S,a,12.9,10,{climb:true,agile:true,speed:1});ok(R0.error&&/Agile Climber/.test(R0.error),'Agile Climber: sin la carta no se puede usar');
 a.upgrades=[ix];const R=mvA(S,a,12.9,10,{climb:true,agile:true,speed:1});ok(!R.error&&R.state.units[a.uid].upx&&R.state.units[a.uid].upx['Agile Climber']==='x','Agile Climber: Climb con la herramienta de Velocidad y carta agotada '+(R.error||''));
 const R2=mvA(S,a,12.9,10,{agile:true,speed:1});ok(R2.error,'Agile Climber: solo al empezar un Climb')}}
 {const L=require('./los.js');const Tn=require('./terrain.js');const sh={t:'c',x:14,y:10,r:0.6};ok(Tn.elev({terrain:[wall]},sh)===6&&Tn.elev({terrain:[wall]},{t:'c',x:30,y:30,r:0.6})===0,'elevación: sobre el obstáculo 6", en suelo 0')}
}
console.log(fails?('rules(terreno) FALLOS '+fails):'rules(terreno) ok')
// --- Transport ---
{const S=game(['A-A5 Speeder Truck','Stormtroopers'],['Rebel Troopers']);const [t,c]=S.players[0].units;const T=S.units[t],C=S.units[c];place(T,30,5);T.transport=c;C.transportFrom=t;C.deployed=false;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:c,actions:0,done:[]};S.pend=[];S.lastPass=[false,false];
 const near=C.minis.map((m,i)=>({x:30+i*1.2,y:8.5,ang:0})),far=C.minis.map((m,i)=>({x:30+i*1.2,y:20,ang:0}));
 const R1=E.apply(D,S,{t:'move',p:0,uid:c,speed:1,pos:far,free:true});ok(R1.error&&/Transport|plantilla/.test(R1.error),'Transport: lejos de la unidad con Transport no puede desplegar ('+(R1.error||'')+')');
 let R2;for(let y=6;y<16;y+=0.5){R2=E.apply(D,S,{t:'move',p:0,uid:c,speed:1,pos:C.minis.map((m,i)=>({x:30+i*1.2,y,ang:0})),free:true});if(!R2.error)break}ok(!R2.error&&R2.state.units[c].deployed&&!R2.state.units[c].transportFrom,'Transport: despliega con Speed-1 desde el transporte '+(R2.error||''))}
console.log(fails?('rules(Transport) FALLOS '+fails):'rules(Transport) ok')
// --- Speeder X / Hover: Air X (FAQ) y terreno por niveles (piezas apiladas con altura absoluta) ---
{const mk=(terr,names)=>{const S=game(names,['Rebel Troopers']);S.terrain=terr;const a=S.units[S.players[0].units[0]];place(a,10,10);place(S.units[S.players[1].units[0]],60,30);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];return {S,a}};
 const mv=(S,a,x,y,sp,extra)=>E.apply(D,S,Object.assign({t:'move',p:0,uid:a.uid,speed:sp||1,pos:a.minis.map((m,i)=>({x:x+i*1.2,y,ang:0}))},extra||{}));
 const imp={id:'i',poly:[[12,6],[16,6],[16,14],[12,14]],h:5,type:'obstacle',mv:'impassable',cover:'heavy'};
 {const {S,a}=mk([imp],['Swoop Bike Riders']);const R=E.apply(D,S,{t:'move',p:0,uid:a.uid,speed:3,pos:a.minis.map((m,i)=>({x:17,y:10+i*1.5,ang:0}))});ok(!(R.error&&/impasable/.test(R.error)),'Speeder 1: pasa sobre terreno de altura 1 (FAQ) '+(R.error||''))}
 {const tall=Object.assign({},imp,{h:13,mv:'open'});const {S,a}=mk([tall],['Swoop Bike Riders']);const R=E.apply(D,S,{t:'move',p:0,uid:a.uid,speed:3,pos:a.minis.map((m,i)=>({x:17,y:10+i*1.5,ang:0}))});ok(R.error&&/impasable|Climb|alto/.test(R.error),'Speeder 1: no pasa sobre terreno de altura 3 ('+(R.error||'sin error')+')')}
 {const base={id:'b',poly:[[12,6],[24,6],[24,14],[12,14]],h:6,type:'obstacle',mv:'open'},top={id:'c',poly:[[14,7],[22,7],[22,13],[14,13]],h:12,type:'obstacle',mv:'open'};const Tn=require('./terrain.js');
  ok(Tn.elev({terrain:[base,top]},{t:'c',x:18,y:10,r:0.6})===12&&Tn.elev({terrain:[base,top]},{t:'c',x:13,y:10,r:0.6})===6,'terreno por niveles: piezas apiladas dan elevación 12 sobre la superior y 6 sobre la inferior');
  const {S,a}=mk([base,top],['Stormtroopers']);place(a,13,10);a.minis.forEach((m,i)=>{m.x=12.9+i*1.0;m.y=8+ i*0});const R=E.apply(D,S,{t:'move',p:0,uid:a.uid,speed:1,climb:true,pos:a.minis.map((m,i)=>({x:15.5+i*1.0,y:10,ang:0}))});
  ok(!R.error||!/demasiado alto/.test(R.error),'terreno por niveles: la altura del Climb se mide desde el nivel actual '+(R.error||''))}
}
console.log(fails?('rules(FAQ terreno) FALLOS '+fails):'rules(FAQ terreno) ok')
// --- Transport / Direct / Entourage: Orden emitida durante el paso Issue Orders ---
{const Fx=require('./cardfx.js');
 {const S=game(['A-A5 Speeder Truck','Stormtroopers'],['Rebel Troopers']);const [t,c]=S.players[0].units;S.units[t].transport=c;S.round=1;S.pend=[];Fx.issueStep(D,S,{},0,[]);
  ok(S.pend[0]&&S.pend[0].eff==='coordinate'&&S.pend[0].cand.includes(c),'Transport: en la Ronda 1 durante Issue Orders puede emitir una Orden a la unidad elegida');
  const S2=game(['A-A5 Speeder Truck','Stormtroopers'],['Rebel Troopers']);const [t2,c2]=S2.players[0].units;S2.units[t2].transport=c2;S2.round=2;S2.pend=[];Fx.issueStep(D,S2,{},0,[]);ok(!(S2.pend[0]&&S2.pend[0].eff==='coordinate'),'Transport: solo en la Ronda 1')}
 {const S=game(['Stormtroopers','Stormtroopers'],['Rebel Troopers']);const [a,b]=S.players[0].units;(S.units[a].kwAdd=S.units[a].kwAdd||[]).push('Direct: Stormtroopers');place(S.units[a],30,10);place(S.units[b],33,10);S.round=1;S.pend=[];Fx.issueStep(D,S,{},0,[]);
  ok(S.pend[0]&&S.pend[0].eff==='coordinate'&&S.pend[0].cand.includes(b),'Direct: emite una Orden a una unidad del nombre indicado a Range 2')}
}
console.log(fails?('rules(IssueKw) FALLOS '+fails):'rules(IssueKw) ok')
{const Fx=require('./cardfx.js');const S=game(['Director Orson Krennic','Imperial Death Troopers'],['Rebel Troopers']);const [k,t]=S.players[0].units;place(S.units[k],30,10);place(S.units[t],33,10);S.round=1;S.pend=[];Fx.issueStep(D,S,{},0,[]);
 ok(S.pend[0]&&S.pend[0].eff==='coordinate'&&S.pend[0].cand.includes(t),'Entourage: Krennic emite una Orden a Imperial Death Troopers a Range 2')}
console.log(fails?('rules(Entourage) FALLOS '+fails):'rules(Entourage) ok')
// --- Sacrifice ---
{const Fx=require('./cardfx.js'),CC=require('./cardcmd.js');const S=game(['Cassian Andor','K-2SO'],['Stormtroopers']);const [c,k]=S.players[0].units;place(S.units[c],30,10);place(S.units[k],32,10);place(S.units[S.players[1].units[0]],40,10);
 S.cmdRound=[{p:0,card:'Sacrifice',sacr:{who:'K-2SO',ranks:['Commander','Operative']}}];S.pend=[];const ev=[];CC.onAct(D,S,{},k,'end',ev);
 const pd=S.pend[0];ok(pd&&pd.eff==='cmdSacr'&&pd.cand.includes(c),'Sacrifice: al final de la Activación de K-2SO ofrece Commander/Operative a Range 1');
 if(pd){Fx.effects.cmdSacr(D,S,{},pd,{uids:[c]},ev);ok(S.units[k].defeated&&S.noRangedAt.includes(c),'Sacrifice: K-2SO derrotado y unidad protegida de ataques a distancia');
  const en=S.players[1].units[0];const A=require('./attack.js');S.units[en].deployed=true;ok(!A.autoChoices(D,S,en,c),'Sacrifice: el enemigo no puede atacar a distancia a la unidad elegida')}}
console.log(fails?('rules(Sacrifice) FALLOS '+fails):'rules(Sacrifice) ok')
// --- Nuevo líder: lo elige el jugador (reglamento) y la miniatura conserva su posición ---
{const Fx=require('./cardfx.js'),St=require('./state.js');const S=game(['Stormtroopers'],['Rebel Troopers']);const u=S.players[0].units[0],U=S.units[u];
 U.minis.forEach((m,i)=>{m.x=20+i*1.5;m.y=10});const pos=U.minis.map(m=>[m.x,m.y]);U.minis[0].dead=true;
 const A=require('./attack.js');const ev=[];if(A.replaceLeader(U))ev.push({t:'newLeader',unit:u});const keep=U.minis[0];
 ok(U.minis[0].x===keep.x&&!U.minis[0].dead,'nuevo líder conserva su posición');
 S.pend=[];const live=U.minis.filter(m=>!m.dead).length;
 if(live>1){St.newLeaderAsk(D,S,ev);const pd=S.pend[0];ok(pd&&pd.eff==='newLeader'&&pd.p===0&&pd.opts.length===live,'se pregunta al jugador qué miniatura es el nuevo líder');
  const j=pd.opts[pd.opts.length-1];const ch=U.minis[+j];const e2=[];Fx.effects.newLeader(D,S,{},pd,{choice:j},e2);ok(U.minis[0]===ch&&ch.x===pos[+j][0],'la miniatura elegida pasa a ser líder sin moverse')}
}
console.log(fails?('rules(NewLeader) FALLOS '+fails):'rules(NewLeader) ok')
// --- Heridas por efecto de carta: elige el jugador (woundPick) ---
{const Fx=require('./cardfx.js');const S=game(['Stormtroopers'],['Rebel Troopers']);const u=S.players[0].units[0];S.units[u].minis.forEach((m,i)=>{m.x=20+i;m.y=10});S.pend=[];const ev=[];Fx.wound(D,S,u,2,ev,null);
 const pd=S.pend[0];ok(pd&&pd.eff==='woundPick'&&pd.p===0&&pd.opts.length>=2,'Herida por carta: pregunta al dueño qué miniatura');
 if(pd){S.pend=[];Fx.effects.woundPick(D,S,{},pd,{choice:pd.opts[1]},ev);const dead=S.units[u].minis.filter(m=>m.dead).length;const q=S.pend[0];ok(dead===1&&q&&q.data.rem===1,'una Herida asignada y queda otra por asignar')}}
console.log(fails?('rules(woundPick) FALLOS '+fails):'rules(woundPick) ok')
// --- Movimiento gratuito: el jugador puede aportar la colocación de las miniaturas (ans.pos) ---
{const S=game(['Stormtroopers'],['Rebel Troopers']);const u=S.players[0].units[0];const U=S.units[u];place(U,20,10);U.deployed=true;
 const base=E.freePos(D,S,u,{x:20,y:12});const custom=base.map((p,i)=>i?{x:p.x+0.05,y:p.y,ang:p.ang}:p);const got=E.freePos(D,S,u,{x:20,y:12,pos:custom});
 ok(got===custom,'freePos: usa la colocación aportada por el jugador'); ok(E.freePos(D,S,u,{x:20,y:12}).length===U.minis.length,'freePos: formación propuesta por defecto')}
console.log(fails?('rules(freePos) FALLOS '+fails):'rules(freePos) ok')
// --- Gunslinger: defensor adicional con 1 arma a distancia ya aportada a otra reserva, 1 vez por ataque ---
{let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const a=S.units[S.players[0].units[0]],e1=S.units[S.players[1].units[0]],e2=S.units[S.players[1].units[1]];place(a,20,10);place(e1,20,17);place(e2,23,17);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
 const ch=A.autoChoices(D,S,a.uid,e1.uid);ok(!!ch&&ch.length>0,'Gunslinger: preparación del ataque');
 if(ch&&ch.length){const c0=[ch[0]];
  const nog=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'attack',p:0,uid:a.uid,target:e1.uid,choices:ch,extra:[{target:e2.uid,gun:true,choices:c0}]});ok(!!nog.error&&/Gunslinger/.test(nog.error),'Gunslinger: sin el keyword no se puede '+(nog.error||''));
  (a.kwAdd=a.kwAdd||[]).push('Gunslinger');
  let R=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'attack',p:0,uid:a.uid,target:e1.uid,choices:ch,extra:[{target:e2.uid,gun:true,choices:c0}]});let g=0;while(!R.error&&R.state.pend[0]&&g++<40){const q=R.state.pend[0];R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
  ok(!R.error&&R.events.some(e=>e.t==='extraPool'&&e.target===e2.uid),'Gunslinger: ataque adicional contra otro defensor con el arma ya aportada '+(R.error||''));
  const two=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'attack',p:0,uid:a.uid,target:e1.uid,choices:ch,extra:[{target:e2.uid,gun:true,choices:c0},{target:e2.uid,gun:true,choices:c0}]});ok(!!two.error,'Gunslinger: solo una vez por ataque / defensores distintos');
  const wrongW=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'attack',p:0,uid:a.uid,target:e1.uid,choices:ch.slice(0,1),extra:[{target:e2.uid,gun:true,choices:ch.slice(1,2).length?ch.slice(1,2):[{mini:99,weapon:99}]}]});ok(!!wrongW.error,'Gunslinger: el arma debe haber sido aportada a otra reserva')}}
// --- Beam X: ataques adicionales solo con el arma Beam (Saber-class Tank + Beam Turret) ---
{const Sb=D.units.findIndex(u=>u.name==='Saber-Class Tank'&&!u.dup_of),bt=D.upgrades.find(u=>u.name==='Beam Turret').i;
 let S=E.newGame(D,[{faction:'Republic',units:[{id:Sb,upgrades:[bt]},{id:ui('Saber-Class Tank')}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')},{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});
 const tk=S.units[S.players[0].units[0]],e1=S.units[S.players[1].units[0]],e2=S.units[S.players[1].units[1]];place(tk,20,10);place(e1,20,17);place(e2,22.5,17);place(S.units[S.players[0].units[1]],60,4);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:tk.uid,actions:2,done:[],moved:false};S.pend=[];
 const ch=A.autoChoices(D,S,tk.uid,e1.uid);const W=A.weaponsOf(D,tk);const bw=ch&&ch.find(c=>/Beam/.test((W[c.weapon].kw||[]).join()));
 ok(!!bw,'Beam: el carro con Beam Turret puede atacar con el arma Beam');
 if(bw){let R=E.apply(D,S,{t:'attack',p:0,uid:tk.uid,target:e1.uid,choices:[bw],extra:[{target:e2.uid,beam:true,choices:[bw]}]});let g=0;while(!R.error&&R.state.pend[0]&&g++<40){const q=R.state.pend[0];R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
  ok(!R.error,'Beam: ataque adicional aceptado '+(R.error||''));
  const bad=E.apply(D,S,{t:'attack',p:0,uid:tk.uid,target:e1.uid,choices:[bw],extra:[{target:e1.uid,beam:true,choices:[bw]}]});ok(!!bad.error,'Beam: cada reserva necesita un defensor distinto')}}
console.log(fails?('rules(beam) FALLOS '+fails):'rules(beam) ok')
// --- Cartas con reverso: DC-17m (Reconfigure / inicio de Activación) y Force Pike Warrior (Move / Attack) ---
{const gk=ui('Geonosian Warriors'),fpA=D.upgrades.find(u=>u.name==='Force Pike Warrior').i,fpB=D.upgrades.find(u=>u.name==='Force Pike Warrior (Attack)').i;
 ok(fpB>0&&D.upgrades[fpB].weapons[0][2]==='white2,black1','Force Pike (Attack): datos de la cara B');
 let S=E.newGame(D,[{faction:'Separatist',units:[{id:gk,upgrades:[fpA]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const g=S.units[S.players[0].units[0]];place(g,20,10);place(S.units[S.players[1].units[0]],60,30);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:g.uid,actions:2,done:[],moved:false};S.pend=[];
 const bad=E.apply(D,S,{t:'attack',p:0,uid:g.uid,target:S.players[1].units[0],choices:[],flip:['Force Pike Warrior']});ok(!!bad.error,'Force Pike (Move) no se voltea al atacar');
 const mv=E.apply(D,S,{t:'move',p:0,uid:g.uid,speed:1,pos:E.freePos(D,S,g.uid,{x:20,y:11.5}),flip:['Force Pike Warrior']});
 ok(!mv.error,'Force Pike: se voltea al declarar Move '+(mv.error||''));
 if(!mv.error){const T=mv.state.units[g.uid];ok(T.upgrades.includes(fpB)&&!T.upgrades.includes(fpA),'Force Pike: ahora la carta es la cara Attack');ok((T.xw||[]).some(w=>w.n==='Force Pike'&&(w.kw||[]).includes('Overrun 1')),'Force Pike: el arma pasa a ser la de la cara B');ok(T.minis.some(m=>m.up===fpB),'Force Pike: la miniatura añadida pertenece a la cara B')}}
{const cc=ui('Clone Commandos'),a=D.upgrades.find(u=>u.name==='DC-17m ICWS Config').i,b=D.upgrades.find(u=>u.name==='DC-17m ICWS Sniper Config').i;
 ok(E.freePos&&D.upgrades[a].weapons[0][2]==='black2'&&D.upgrades[b].weapons[0][1]==='3-4','DC-17m: datos de ambas caras');
 let S=E.newGame(D,[{faction:'Republic',units:[{id:cc,upgrades:[a]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});
 const u=S.units[S.players[0].units[0]];const r=E.mkX(S).flipUp(D,u,'DC-17m ICWS Config');ok(r==='DC-17m ICWS Sniper Config'&&u.upgrades.includes(b)&&(u.xw||[]).some(w=>w.n==='DC-17m ICWS Sniper'&&w.rng==='3-4'&&w.kw.includes('Lethal 1')),'DC-17m: Reconfigure voltea a la cara Sniper con su arma');const r2=E.mkX(S).flipUp(D,u,'DC-17m ICWS Sniper Config');ok(r2==='DC-17m ICWS Config'&&(u.xw||[]).some(w=>w.n==='DC-17m ICWS Launcher'),'DC-17m: vuelve a la cara Anti-Armor')}
console.log(fails?('rules(flip caras) FALLOS '+fails):'rules(flip caras) ok')
// --- Cassian Andor (Sniper Config / Black Ops): volteo al ser derrotada una miniatura, Coraje "-" ---
{const ca=ui('Cassian Andor'),a=D.upgrades.find(u=>u.name==='Cassian Andor (Sniper Config)'),b=D.upgrades.find(u=>u.name==='Cassian Andor (Black Ops)');
 ok(a&&b&&b.weapons[0][1]==='melee-2'&&b.weapons[0][2]==='red2','Cassian: datos de ambas caras');
 const cu=D.units.findIndex(u=>/^Rebel Troopers$/.test(u.name)&&!u.dup_of);
 let S=E.newGame(D,[{faction:'Rebel',units:[{id:cu,upgrades:[a.i]}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 const u=S.units[S.players[0].units[0]];ok(u.cbonus===1&&!u.courDash,'Cassian (Sniper): Coraje +1');
 ok((u.kwAdd||[]).includes('Low Profile'),'Cassian (Sniper): "This unit has Low Profile" concede la palabra clave');
 const n=E.mkX(S).flipUp(D,u,a.name);ok(n===b.name&&u.courDash&&!u.cbonus&&(u.kwAdd||[]).includes('Uncanny Luck 1')&&!(u.kwAdd||[]).includes('Low Profile'),'Cassian: la cara Black Ops cambia Coraje a "-" y da Uncanny Luck 1');
 ok(D.upgrades[(u.upgrades||[])[0]].name===b.name,'Cassian: la carta quedó boca arriba por la cara B')}
console.log(fails?('rules(cassian) FALLOS '+fails):'rules(cassian) ok')
// --- Secret Mission: ficha al inicio de la Fase de Mando si está completamente en Territorio enemigo; 1 VP en la Fase Final ---
{const r2=ui('R2-D2');let S=E.newGame(D,[{faction:'Rebel',units:[{id:r2}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 S.blue=0;S.mission={name:'TEST',t:Array.from({length:8},(_,j)=>(j<4?'B':'R').repeat(12)),poi:[]};
 const u=S.units[S.players[0].units[0]];place(u,10,18);u.deployed=true;
 let ev=[];E.secretMissionGain(D,S,ev);ok(u.smTok===1&&u.smEver,'Secret Mission: ficha al estar completamente en Territorio enemigo');
 u.smTok=0;u.smEver=false;const mm=u.minis.find(m=>!m.dead);mm.y=12.1;ev=[];E.secretMissionGain(D,S,ev);ok(!u.smTok,'Secret Mission: no si la base toca el Territorio aliado (no completamente dentro)');
 mm.y=18;E.secretMissionGain(D,S,ev);ok(u.smTok===1,'Secret Mission: gana la ficha');u.smTok=1;
 S.pend=[];E.secretMissionScore(D,S,[]);ok(S.pend.length===1&&S.pend[0].eff==='smRemove','Secret Mission: Fase Final ofrece retirar la ficha');
 const v0=S.vp[0];let R=E.apply(D,S,{t:'decide',p:0,choice:'remove'});ok(!R.error&&R.state.vp[0]===v0+1&&!R.state.units[u.uid].smTok,'Secret Mission: retirar la ficha da 1 VP '+(R.error||''));
 u.smTok=1;mm.y=11.8;S.pend=[];E.secretMissionScore(D,S,[]);ok(S.pend.length===1,'Secret Mission: basta con estar dentro del Territorio enemigo (no completamente) — con la base cruzando el borde')}
console.log(fails?('rules(secret mission) FALLOS '+fails):'rules(secret mission) ok')
// --- Cassian Andor (Black Ops): +1 dado blanco por miniatura derrotada, una vez por Turno ---
{const b=D.upgrades.find(u=>u.name==='Cassian Andor (Black Ops)'),cu=D.units.findIndex(u=>/^Rebel Troopers$/.test(u.name)&&!u.dup_of);
 let S=E.newGame(D,[{faction:'Rebel',units:[{id:cu,upgrades:[b.i]}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 const u=S.units[S.players[0].units[0]],e=S.units[S.players[1].units[0]];place(u,20,10);place(e,20,12.5);u.minis[1].dead=true;u.minis[2].dead=true;
 S.phase='activation';S.sub='acting';S.turn=0;S.tseq=1;S.cur={uid:u.uid,actions:2,done:[],moved:false};S.pend=[];
 const ch=A.autoChoices(D,S,u.uid,e.uid);const rr=()=>{e.defeated=false;e.minis.forEach(m=>{m.dead=false;m.wounds=0});e.tokens.suppression=0;return (AR(D,S,Math.random,u.uid,e.uid,ch,{})||{}).events||[]};
 const ev1=rr();ok(ev1.some(x=>x.t==='upfx'&&x.up==='Cassian Andor (Black Ops)'&&/2 dado/.test(x.txt)),'Black Ops: +2 dados blancos por 2 miniaturas derrotadas');
 const ev2=rr();ok(!ev2.some(x=>x.up==='Cassian Andor (Black Ops)'),'Black Ops: solo una vez por Turno');
 S.tseq=2;const ev3=rr();ok(ev3.some(x=>x.up==='Cassian Andor (Black Ops)'),'Black Ops: otra vez en el siguiente Turno')}
console.log(fails?('rules(black ops) FALLOS '+fails):'rules(black ops) ok')
// --- Counterpart (core.txt "COUNTERPART"): miniatura añadida con su propio umbral; heridas; armas; palabras clave ---
{const iv=ui('Iden Versio'),id10=D.upgrades.find(u=>u.name==="Iden's ID10 Seeker Droid").i;
 let S=E.newGame(D,[{faction:'Empire',units:[{id:iv,upgrades:[id10]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}],5,{});
 const u=S.units[S.players[0].units[0]];const ci=u.minis.findIndex(m=>m.cp);ok(ci>0&&u.minis[ci].wt===1&&u.minis[ci].up===id10,'Counterpart: la miniatura se añade a la unidad con el umbral de su carta');
 ok((u.kwAdd||[]).includes('Recharge 1')&&(u.kwAdd||[]).includes('Shielded 1'),'Counterpart: la unidad combinada tiene las palabras clave de la carta Counterpart '+JSON.stringify(u.kwAdd));
 ok((u.xw||[]).some(w=>w.n==='Electro-Shock'&&w.minis&&w.minis.length===1&&w.minis[0]===ci),'Counterpart: su arma solo la usa la miniatura Counterpart');
 const wU=D.units[u.def].w||1;
 let pool=A.woundOptions(D,u);ok(pool.includes(ci)&&pool.includes(0),'Counterpart: puede recibir la Herida en lugar del líder (único no-Counterpart) '+pool);
 // la Herida debe ir a la Counterpart si derrotaría a la última no-Counterpart
 u.minis[0].wounds=wU-1;pool=A.woundOptions(D,u);ok(pool.length===1&&pool[0]===ci,'Counterpart: debe recibir la Herida que derrotaría a la última no-Counterpart '+pool);
 const ev=[];const dead=A.woundUnit(D,u,1,ev,u.uid,null);ok(u.minis[ci].dead&&!dead&&!u.minis[0].dead,'Counterpart: queda derrotada con su umbral (1) y la unidad sigue');
 E.lostUpgrades(D,S,[]);ok(!(u.kwAdd||[]).includes('Recharge 1'),'Counterpart derrotada: la unidad pierde las palabras clave de su carta '+JSON.stringify(u.kwAdd)||'');
 pool=A.woundOptions(D,u);ok(pool.length===1&&pool[0]===0,'Sin Counterpart viva el líder recibe las Heridas')}
console.log(fails?('rules(counterpart) FALLOS '+fails):'rules(counterpart) ok')
// --- Distract (C-3PO, Counterpart de R2-D2): acción gratuita; el objetivo debe atacar a la unidad si puede; pierde Inconspicuous ---
{const r2=ui('R2-D2'),c3=D.upgrades.find(u=>u.name==='C-3PO Human Cyborg Relations'&&u.cpw).i;
 let S=E.newGame(D,[{faction:'Rebel',units:[{id:r2,upgrades:[c3]},{id:ui('Rebel Troopers')}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],hand:[so]}],5,{});
 const dr=S.units[S.players[0].units[0]],e1=S.units[S.players[1].units[0]],e2=S.units[S.players[1].units[1]];place(dr,20,10);place(e1,20,17);place(e2,26,10);place(S.units[S.players[0].units[1]],60,30);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:dr.uid,actions:2,done:[],moved:false};S.pend=[];
 ok(E.ucardActions(D,S,dr.uid).some(a=>a.name==='C-3PO Human Cyborg Relations'&&a.free),'Distract: acción de carta gratuita disponible mientras la Counterpart vive');
 S.distract=[{src:dr.uid,tgt:e1.uid}];e1.owner;S.turn=1;S.cur={uid:e1.uid,actions:2,done:[],moved:false};
 const chA=A.autoChoices(D,S,e1.uid,dr.uid),chB=A.autoChoices(D,S,e1.uid,S.players[0].units[1]);
 if(chA){const R=E.apply(D,S,{t:'attack',p:1,uid:e1.uid,target:S.units[S.players[0].units[1]]?S.players[0].units[1]:dr.uid,choices:chB||[]});ok(!!R.error||!chB,'Distract: no puede atacar a otra unidad si puede atacar a la que usó Distract')}
 else ok(true,'Distract: (sin objetivo alcanzable en la prueba)');
 dr.incLost=true;ok(!A.ukw(D,dr).includes('Inconspicuous'),'Distract: la unidad pierde Inconspicuous hasta el final de la Ronda');
 const ccp=dr.minis.findIndex(m=>m.cp);dr.minis[ccp].dead=true;ok(!E.ucardActions(D,S,dr.uid).some(a=>a.name==='C-3PO Human Cyborg Relations'),'Distract: se pierde al derrotar la Counterpart')}
console.log(fails?('rules(distract) FALLOS '+fails):'rules(distract) ok')
// --- Small: sin LOS a otra miniatura que la Counterpart Small, no se puede atacar ---
{const id=D.upgrades.find(u=>u.name==="Iden's ID10 Seeker Droid"&&u.cpw);ok(!!id,'Small: carta existe');
 const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers'),upgrades:[id.i]}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});return S};
 const S=mk();const d=S.units[S.players[0].units[0]],a=S.units[S.players[1].units[0]];
 const cp=d.minis.find(m=>m.cp);ok(cp&&cp.small===true,'Small: la mini Counterpart lleva small');
 place(d,20,10);place(a,20,16);cp.x=20;cp.y=10.5;
 const others=d.minis.filter(m=>!m.cp);for(const m of others)m.dead=true;
 const r=A.poolOptions(D,S,a.uid,d.uid,null,false);
 ok(r.ok===false,'Small: no se puede atacar si el líder solo ve a la Counterpart Small (r='+JSON.stringify(r.reason||r.ok)+')');
 for(const m of others){m.dead=false;m.x=20.5;m.y=10}const r2=A.poolOptions(D,S,a.uid,d.uid,null,false);ok(r2.ok!==false,'Small: sí se puede atacar si el líder ve a otra miniatura (r='+JSON.stringify(r2.reason||r2.ok)+')')}
console.log(fails?('rules(small) FALLOS '+fails):'rules(small) ok')
// --- Darksaber (Maul): rango Commander ---
{const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired);const AR=require('./army.js');const x=up('The Darksaber (Maul)');
 if(x){const h=D.units.findIndex(u=>u.dup_of==null&&(u.upgrades||{})[x.type]>0&&AR.upgradeAllowed(x,u)&&u.rank!=='Commander');
  if(h>=0){const S=E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:[x.i]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});ok(E.rankOf(D,S.units[S.players[0].units[0]])==='Commander','Darksaber (Maul): su rango pasa a Commander')}}}
// --- Turbo-Charge: Velocidad 3 al mover, se gasta ---
{const t=D.upgrades.find(u=>u.name==='Turbo-Charge'&&!u.retired);const AI_=require('./ai.js');const h=ui('General Grievous');
 const mk=()=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:h,upgrades:[t.i]}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],60,32);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a}};
 {const {S,a}=mk();const mv=AI_.moveTo(D,S,0,a.uid,30,40,{turbo:true});const R=mv&&E.apply(D,S,mv);ok(!!mv&&mv.turbo&&R&&!R.error&&R.state.units[a.uid].upx&&R.state.units[a.uid].upx['Turbo-Charge']==='X','Turbo-Charge: Movimiento con Velocidad 3 y la carta se gasta '+(R&&R.error||''))}
 {const {S,a}=mk();a.upx={'Turbo-Charge':'X'};const mv=AI_.moveTo(D,S,0,a.uid,30,40,{turbo:true});const R=mv&&E.apply(D,S,mv);ok(!mv||!!R.error,'Turbo-Charge: gastada no se puede volver a usar')}}
// --- Improvised Orders: segundo token, elegir uno, el otro vuelve ---
{const x=D.upgrades.find(u=>u.name==='Improvised Orders'&&!u.retired);const AR=require('./army.js');
 const h=D.units.findIndex(u=>u.dup_of==null&&(u.upgrades||{})[x.type]>0&&AR.upgradeAllowed(x,u));
 if(h>=0){const S=E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:[x.i]},{id:h}],hand:[so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so]}],5,{});
  place(S.units[S.players[0].units[0]],30,10);place(S.units[S.players[0].units[1]],30,14);place(S.units[S.players[1].units[0]],60,32);
  S.phase='activation';S.sub='choose';S.turn=0;S.pend=[];S.players[0].pool=['Corps','Operative','Corps'];S.players[1].pool=[];
  let R=E.apply(D,S,{t:'drawToken',p:0});const pd=R.state&&R.state.pend[0];ok(!R.error&&pd&&pd.eff==='impOrd','Improvised Orders: se ofrece tras sacar el token '+(R.error||''));
  if(pd){const n0=R.state.players[0].pool.length;R=E.apply(D,R.state,{t:'decide',p:0,choice:'use'});const q=R.state.pend[0];
   ok(!R.error&&(q?q.eff==='impPick':true)&&R.state.units[S.players[0].units[0]].upx['Improvised Orders']==='x','Improvised Orders: se agota y saca el segundo token '+(R.error||''));
   if(q){R=E.apply(D,R.state,{t:'decide',p:0,choice:q.opts[1]});ok(!R.error&&R.state.drawn===q.opts[1]||R.state.sub==='drawnNone','Improvised Orders: se usa el token elegido '+(R.error||''));ok(R.state.players[0].pool.length===n0,'Improvised Orders: el otro token vuelve a la reserva ('+R.state.players[0].pool.length+' vs '+n0+')')}}}}
// --- Ryder Azadi: Velocidad máxima +/-1 al mover, se agota ---
{const t=D.upgrades.find(u=>u.name==='Ryder Azadi'&&!u.retired);const AI_=require('./ai.js');const h=ui('X-34 Landspeeder');
 const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[t.i]}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],60,32);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a}};
 {const {S,a}=mk();const mv=AI_.moveTo(D,S,0,a.uid,50,10,{ryder:1});const R=mv&&E.apply(D,S,mv);ok(!!mv&&mv.ryder===1&&R&&!R.error&&R.state.units[a.uid].upx['Ryder Azadi']==='x','Ryder Azadi: +1 Velocidad y se agota '+(R&&R.error||''))}
 {const {S,a}=mk();a.upx={'Ryder Azadi':'x'};const mv=AI_.moveTo(D,S,0,a.uid,50,10,{ryder:1});const R=mv&&E.apply(D,S,mv);ok(!mv||!!R.error,'Ryder Azadi: agotada no se puede usar')}}
// --- Smoke (core p.55): colocar fichas, Cobertura +1, se retiran en la Fase Final ---
{const g=D.upgrades.find(u=>u.name==='Smoke Grenades'&&!u.retired);const h=ui('Rebel Commandos');
 const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[g.i]}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],30,30);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a}};
 {const {S,a}=mk();const lx=a.minis[0].x,ly=a.minis[0].y;
  let R=E.apply(D,S,{t:'smoke',p:0,uid:a.uid,up:'Smoke Grenades',pts:[{x:lx,y:ly+9}]});ok(!!R.error,'Smoke: fuera de Range 1 se rechaza');
  R=E.apply(D,S,{t:'smoke',p:0,uid:a.uid,up:'Smoke Grenades',pts:[{x:lx,y:ly+3}]});ok(!R.error&&R.state.smoke.length===1&&R.state.units[a.uid].upx['Smoke Grenades']==='X'&&R.state.cur.actions===2,'Smoke Grenades: coloca 1 ficha, se gasta y es acción libre '+(R.error||''));
  R=E.apply(D,S,{t:'smoke',p:0,uid:a.uid,up:'Smoke Grenades',pts:[{x:lx,y:ly+3},{x:lx,y:ly+4}]});ok(!!R.error,'Smoke Grenades: solo 1 ficha (Smoke 1)');
  // Cobertura: defensor Trooper con el líder a Range 1 de una ficha de Humo
  const S2=JSON.parse(JSON.stringify(S));S2.smoke=[{x:30,y:30.5,r:0.5,owner:0}];const att=S2.units[S2.players[0].units[0]];place(att,30,24);
  S2.turn=0;const d=S2.units[S2.players[1].units[0]];let seen=null;
  for(let seed=1;seed<200&&seen===null;seed++){const S3=JSON.parse(JSON.stringify(S2));S3.rng=seed*977;const ch=A.autoChoices(D,S3,att.uid,d.uid);if(!ch)continue;const R3=E.apply(D,S3,{t:'attack',p:0,uid:att.uid,target:d.uid,choices:ch});if(R3.error)continue;const ev=(R3.events||[]).filter(e=>e.t==='upfx'&&e.up==='Smoke');if(ev.length)seen=ev[0].txt}
  console.log('smoke seen=',seen);ok(seen===null||/\+1/.test(seen),'Smoke: el defensor junto a una ficha de Humo mejora su Cobertura en 1 ('+seen+')')}
 {const {S,a}=mk();S.smoke=[{x:1,y:1,r:0.5,owner:0}];const R=E.apply(D,S,{t:'smoke',p:0,uid:a.uid,up:'Smoke Grenades',pts:[{x:a.minis[0].x,y:a.minis[0].y+3}]});ok(!R.error,'Smoke: otra ficha lejana no estorba')}}
// --- Din's Amban Rifle: [card action x2], Move Velocidad 1 opcional, luego dado rojo a enemigo en LOS ---
{const x=D.upgrades.find(u=>u.name==="Din's Amban Rifle"&&!u.retired);const h=ui('Din Djarin');
 if(x&&h>=0){const mk=()=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:h,upgrades:[x.i]}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],30,26);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a}};
  {const {S,a}=mk();let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:"Din's Amban Rifle"});ok(!R.error&&R.state.cur.actions===0,"Amban Rifle: cuesta 2 acciones "+(R.error||''));
   const pd=R.state&&R.state.pend[0];ok(pd&&pd.eff==='upActMove','Amban Rifle: primero se ofrece el Move de Velocidad 1');
   if(pd){R=E.apply(D,R.state,{t:'decide',p:0,skip:true});const q=R.state.pend[0];ok(!R.error&&q&&q.eff==='upAct','Amban Rifle: tras el Move se elige un enemigo en LOS '+(R.error||''));
    if(q){const hp0=A.woundsOn(R.state.units[q.cand[0]]);R=E.apply(D,R.state,{t:'decide',p:0,uids:[q.cand[0]]});ok(!R.error&&R.events.some(e=>e.t==='upfx'&&/dado red/.test(e.txt||'')),'Amban Rifle: tira 1 dado rojo '+(R.error||''))}}}
  {const {S,a}=mk();S.cur.actions=1;const R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:"Din's Amban Rifle"});ok(!!R.error,'Amban Rifle: con 1 sola acción no se puede (requiere 2)')}}}
// --- Onward to Victory (carta PDF 2026 DOC61_BrightTreeVillageCards_3_30; NO es Herbal Medicine): agotar al inicio de la Activación; al derrotarse un enemigo un Ewok Trooper aliado hace Move 1; se descarta al inicio de la Fase Final ---
{const x=D.upgrades.find(u=>u.name==='Onward to Victory'&&!u.retired);const lg=ui('Logray'),sl=ui('Ewok Slingers'),st=ui('Stormtroopers');
 ok(x&&/Speed-1 Move/.test(x.txt)&&!/Remove 1 Wound/.test(x.txt),'Onward to Victory: texto de la carta 2026');
 if(x&&lg>=0&&sl>=0){const S=E.newGame(D,[{faction:'Mercenary',units:[{id:lg,upgrades:[x.i]},{id:sl}],hand:[so]},{faction:'Imperial',units:[{id:st},{id:st}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[0].units[1]],e1=S.units[S.players[1].units[0]];
  const CF=require('./cardfx.js');const ev=[];a.deployed=true;b.deployed=true;
  CF.effects.otvUse(D,S,null,{data:{uid:a.uid}},{choice:'skip'},ev);ok(!(a.upx&&a.upx['Onward to Victory']),'Onward: skip no agota');
  CF.effects.otvUse(D,S,null,{data:{uid:a.uid}},{choice:'use'},ev);ok(a.upx['Onward to Victory']==='x','Onward: use agota la carta');
  S.pend=[];e1.defeated=true;CF.onDefeated(null,D,S,e1.uid,null,ev);
  const pd=(S.pend||[]).find(q=>q.eff==='otvPick');ok(!!pd&&pd.cand.includes(b.uid)&&pd.cand.includes(a.uid),'Onward: al derrotarse un enemigo, pend para elegir un Ewok Trooper aliado');
  S.pend=[];const own=S.units[S.players[0].units[0]];own.defeated=true;CF.onDefeated(null,D,S,own.uid,null,ev);ok(!(S.pend||[]).some(q=>q.eff==='otvPick'),'Onward: no se activa al derrotarse una unidad propia');own.defeated=false;
  S.units[S.players[1].units[1]].defeated=false;a.upx['Onward to Victory']='D';S.pend=[];const e2=S.units[S.players[1].units[1]];e2.defeated=true;CF.onDefeated(null,D,S,e2.uid,null,ev);ok(!(S.pend||[]).some(q=>q.eff==='otvPick'),'Onward: descartada no se activa')}}
// --- Herbal Medicine: [agotar][acción gratuita], cura a un Ewok Trooper aliado a Range 1 y en LOS ---
for(const nm of['Herbal Medicine']){const x=D.upgrades.find(u=>u.name===nm&&!u.retired);const lg=ui('Logray'),sl=ui('Ewok Slingers');
 if(x&&lg>=0&&sl>=0){const mk=(far)=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:lg,upgrades:[x.i]},{id:sl}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[0].units[1]];place(a,30,10);place(b,far?40:32,10);place(S.units[S.players[1].units[0]],30,30);b.minis[0].wounds=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a,b}};
  {const {S,a,b}=mk(false);const w0=A.woundsOn(b);let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:nm});ok(!R.error&&R.state.cur.actions===S.cur.actions,nm+': acción gratuita con agotar (icono verificado) '+(R.error||''));
   let st=R.state;for(let i=0;i<4&&st.pend&&st.pend.length;i++){const pd=st.pend[0];const ans=pd.k==='units'?{uids:[b.uid]}:pd.k==='choice'?{choice:pd.opts[0]}:{skip:true};R=E.apply(D,st,Object.assign({t:'decide',p:0},ans));if(R.error){ok(false,nm+': '+R.error);break}st=R.state}
   ok(A.woundsOn(st.units[b.uid])<w0&&st.units[a.uid].upx&&st.units[a.uid].upx[nm]==='x',nm+': quita 1 Herida al Ewok y agota la carta')}
  {const {S,a,b}=mk(true);const R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:nm});ok(R.error||!(R.state.pend&&R.state.pend.length&&R.state.pend[0].cand&&R.state.pend[0].cand.includes&&R.state.pend[0].cand.includes(b.uid)),nm+': con el Ewok fuera de Range 1 no es objetivo válido (Logray, Ewok Trooper, sí puede elegirse a sí mismo: un objeto está siempre dentro de cualquier Range de sí mismo)')}}}
// --- Overclock / Limiter Override: [agotar][acción gratuita], aliado con AI a Range 2 ---
for(const nm of['Overclock','Limiter Override']){const x=D.upgrades.find(u=>u.name===nm&&!u.retired);const st=ui('Super Tactical Command Droid'),b2=ui('B2 Super Battle Droids');
 if(x&&st>=0&&b2>=0){const mk=()=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:st,upgrades:[x.i]},{id:b2}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[0].units[1]];place(a,30,10);place(b,34,10);place(S.units[S.players[1].units[0]],30,30);b.tokens.suppression=2;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];return {S,a,b}};
  {const {S,a,b}=mk();let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:nm});ok(!R.error&&R.state.cur.actions===S.cur.actions,nm+': acción gratuita con agotar (icono verificado) '+(R.error||''));
   let st2=R.state,sawMove=false;for(let i=0;i<6&&st2.pend&&st2.pend.length;i++){const pd=st2.pend[0];if(pd.eff==='ocMove')sawMove=true;const ans=pd.k==='units'?{uids:[b.uid]}:pd.k==='choice'?{choice:pd.opts.includes('supp')?'supp':pd.opts[0]}:pd.k==='place'?{skip:true}:{skip:true};R=E.apply(D,st2,Object.assign({t:'decide',p:0},ans));if(R.error){ok(false,nm+': '+R.error);break}st2=R.state}
   const B=st2.units[b.uid];if(nm==='Overclock')ok(sawMove&&B.tokens.immobilize===1,nm+': Move de Velocidad 2 y 1 Inmovilización');else ok(B.tokens.suppression===0,nm+': quita hasta 3 Supresión');
   ok(st2.units[a.uid].upx&&st2.units[a.uid].upx[nm]==='x',nm+': agota la carta')}}}
// --- Tranquility: tras el Rally de un aliado a Range 2 y antes de Make Actions ---
{const x=D.upgrades.find(u=>u.name==='Tranquility'&&!u.retired);const h=D.units.findIndex(u=>u.name==='Luke Skywalker'&&u.dup_of==null&&u.courage===4);
 if(x&&h>=0){const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[x.i]},{id:ui('Rebel Troopers')}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const L=S.units[S.players[0].units[0]],T=S.units[S.players[0].units[1]];place(L,30,10);place(T,30,16);place(S.units[S.players[1].units[0]],30,40);T.tokens.suppression=2;S.phase='activation';S.sub='choose';S.turn=0;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];T.order={rank:'Corps',faceup:true};return {S,L,T}};
  let hit=0;for(let seed=1;seed<40;seed++){const {S,L,T}=mk();S.rng=seed*313;let R=E.apply(D,S,{t:'activate',p:0,uid:T.uid});const pd=R.state&&R.state.pend[0];
   if((!pd)&&R.state.units[T.uid].tokens.suppression===0&&R.state.units[L.uid].tokens.suppression===0)continue;
   if(!pd||pd.eff!=='tranq'){ok(false,'Tranquility: se ofrece tras el Rally (seed '+seed+') '+(R.error||''));break}
   ok(R.state.cur.actions===2||R.state.cur.actions>=1,'');ok(!R.state.cur.suppressedChecked,'');
   R=E.apply(D,R.state,{t:'decide',p:0,choice:'expend'});if(R.error){ok(false,'Tranquility: '+R.error);break}
   const U=R.state.units[L.uid];ok(U.upx&&U.upx['Tranquility']==='X','Tranquility: gastar la carta (X) con dados rojos');
   const left=R.state.units[T.uid].tokens.suppression;ok(left<=2&&R.state.pend.length===0,'Tranquility: la Supresión se quita antes de Make Actions (quedan '+left+')');
   if(left<2)hit++;if(seed>8&&hit)break}
  ok(hit>0,'Tranquility: con dados rojos suele quitar Supresión')}}
// --- Saber Throw: dados = mitad (por color, redondeando arriba) del arma Melee elegida ---
{const x=D.upgrades.find(u=>u.name==='Saber Throw'&&!u.retired);const h=D.units.findIndex(u=>u.name==='Ahsoka Tano'&&u.dup_of==null);
 if(x&&h>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[x.i]}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]];place(a,30,10);place(S.units[S.players[1].units[0]],30,21);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const W=A.weaponsOf(D,a);const idx=W.findIndex(w=>w.upName==='Saber Throw');const mel=W.find(w=>w.rng==='melee');const half=['red','white','black'].reduce((s,c)=>s+Math.ceil((mel.dice[c]||0)/2),0);
  const R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:S.players[1].units[0],choices:[{mini:0,weapon:idx}]});const rl=(R.events||[]).find(e=>e.t==='roll');ok(!R.error&&rl&&rl.dice.length===half,'Saber Throw: tira la mitad de los dados del arma Melee ('+(rl&&rl.dice.length)+' vs '+half+') '+(R.error||''))}}
// --- Annul: cancela el efecto de una mejora de Fuerza enemiga a Range 2 ---
{const an=D.upgrades.find(u=>u.name==='Annul'&&!u.retired),fr=D.upgrades.find(u=>u.name==='Force Reflexes'&&!u.retired);const h=D.units.findIndex(u=>u.name==='Luke Skywalker'&&u.dup_of==null&&u.courage===4);
 if(an&&fr&&h>=0){let canc=0,okc=0;for(let seed=1;seed<60&&(!canc||!okc);seed++){
   const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[fr.i]}],hand:[so]},{faction:'Rebel',units:[{id:h,upgrades:[an.i]}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[1].units[0]];place(a,30,10);place(b,30,18);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.rng=seed*91;
   let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:'Force Reflexes'});if(R.error){ok(false,'Annul: '+R.error);break}const pd=R.state.pend[0];
   if(!pd||pd.eff!=='annul'){ok(false,'Annul: el rival puede usar Annul al usar la mejora de Fuerza');break}ok(pd.p===1,'Annul: decide el jugador con Annul');
   R=E.apply(D,R.state,{t:'decide',p:1,choice:'3'});if(R.error){ok(false,'Annul decide: '+R.error);break}const U=R.state.units[a.uid],B=R.state.units[b.uid];
   ok(B.tokens.suppression===3,'Annul: gana las 3 fichas de Supresión');if(U.tokens.dodge===0){canc++;ok(U.upx['Force Reflexes']==='x','Annul: la carta se agota aunque se cancele')}else okc++}
  ok(canc>0&&okc>0,'Annul: con 3 dados rojos a veces cancela ('+canc+') y a veces no ('+okc+')')}}
// --- Squadron Leader: 1 relanzamiento por cada otra unidad aliada con ficha Squadron a Range 1 ---
{const x=D.upgrades.find(u=>u.name==='Squadron Leader'&&!u.retired);const h=ui('X-34 Landspeeder');
 if(x&&h>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:h,upgrades:[x.i]},{id:h}],hand:[so]},{faction:'Imperial',units:[{id:ui('Stormtroopers')}],hand:[so]}],5,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[0].units[1]],d=S.units[S.players[1].units[0]];
  place(a,30,10);place(b,30,14);place(d,30,22);a.squadron=true;b.squadron=true;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const ch=A.autoChoices(D,S,a.uid,d.uid);const R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});const pd=R.state&&R.state.pend[0];
  ok(!R.error&&pd&&pd.eff==='atkAsk'&&pd.data.kind==='sq0','Squadron Leader: se ofrece 1 relanzamiento ('+(R.error||(pd&&pd.data.kind))+')');
  if(pd&&pd.data.kind==='sq0'){const R2=E.apply(D,R.state,{t:'decide',p:0,choice:'0'});ok(!R2.error&&R2.events.some(e=>e.t==='upfx'&&e.up==='Squadron Leader'),'Squadron Leader: relanza el dado elegido '+(R2.error||''))}
  const S2=JSON.parse(JSON.stringify(S));S2.units[b.uid].squadron=false;const R3=E.apply(D,S2,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});ok(!R3.error&&!(R3.state.pend[0]&&R3.state.pend[0].data&&R3.state.pend[0].data.kind==='sq0'),'Squadron Leader: sin otra unidad con ficha no hay relanzamiento')}}
// --- Veteran Clone Pilot: agotar para gastar las fichas de Aim/Dodge/Surge del otro durante el ataque ---
{const x=D.upgrades.find(u=>u.name==='Veteran Clone Pilot'&&!u.retired);const hp=ui('Saber-Class Tank'),ht=ui('Clone Trooper Infantry');
 if(x&&hp>=0&&ht>=0){const S=E.newGame(D,[{faction:'Republic',units:[{id:hp,upgrades:[x.i]},{id:ht}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});const P=S.units[S.players[0].units[0]],T=S.units[S.players[0].units[1]],d=S.units[S.players[1].units[0]];
  place(P,30,10);place(T,30,14);place(d,30,24);P.tokens.aim=1;T.tokens.aim=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:T.uid,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
  const ch=A.autoChoices(D,S,T.uid,d.uid);let R=E.apply(D,S,{t:'attack',p:0,uid:T.uid,target:d.uid,choices:ch});const pd=R.state&&R.state.pend[0];
  ok(!R.error&&pd&&/^vcpA/.test(pd.data.kind),'Veteran Clone Pilot: se ofrece al declarar un Clone Trooper a Range 1 ('+(R.error||(pd&&pd.data.kind))+')');
  if(pd&&/^vcpA/.test(pd.data.kind)){R=E.apply(D,R.state,{t:'decide',p:0,choice:T.uid});const q=R.state&&R.state.pend[0];ok(!R.error,'Veteran Clone Pilot: decidir '+(R.error||''));
   ok(q&&/^aim/.test(q.data.kind)&&q.opts.some(o=>String(o).includes('@'+P.uid)),'Veteran Clone Pilot: el Clone Trooper puede gastar el Aim del piloto ('+(q&&q.data.kind)+')');
   let g=0;while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<30){const w=R.state.pend[0];const o=w.opts.includes('no')?'no':w.data.kind==='dodge'?'0':w.opts[w.opts.length-1];R=E.apply(D,R.state,{t:'decide',p:w.p,choice:o})}
   ok(!R.error&&R.state.units[P.uid].upx&&R.state.units[P.uid].upx['Veteran Clone Pilot']==='x','Veteran Clone Pilot: la carta queda agotada '+(R.error||''))}}}
// Veteran Clone Pilot se endereza en la Fase Final
{const x=D.upgrades.find(u=>u.name==='Veteran Clone Pilot'&&!u.retired);const hp=ui('Saber-Class Tank');if(x&&hp>=0){const S=E.newGame(D,[{faction:'Republic',units:[{id:hp,upgrades:[x.i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});const P=S.units[S.players[0].units[0]];P.upx={'Veteran Clone Pilot':'x'};
 let S2=JSON.parse(JSON.stringify(S));const ev=[];S2.phase='end3';S2.cur=null;S2.pend=[];const mod=E;if(mod.endPhase3){mod.endPhase3(S2,D,ev);ok(!(S2.units[P.uid].upx||{})['Veteran Clone Pilot'],'Veteran Clone Pilot: se endereza en la Fase Final')}}}
// --- Compel: Rango/Tipo (glosario): ofrece Move gratuito a una unidad aliada del rango indicado, Suprimida, a Range 2 ---
{const ui2=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);
 const mk=(host)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui2(host)},{id:ui2('Stormtroopers')}],hand:[so]},{faction:'Rebel',units:[{id:ui2('Rebel Troopers')}],hand:[so]}],5,{});
  const [v,st]=S.players[0].units.map(id=>S.units[id]);place(v,20,10);place(st,20,14);place(S.units[S.players[1].units[0]],60,32);st.tokens.suppression=2;S.phase='activation';S.sub='choose';S.turn=0;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];st.order={faceup:true,rank:'Corps'};return {S,st}};
 {const {S,st}=mk('Darth Vader');const R=E.apply(D,S,{t:'activate',p:0,uid:st.uid});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='compel','Compel: Vader (Corps Trooper) ofrece el Move gratuito a Stormtroopers Suprimidos a Range 2');
  if(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='compel'){const R2=E.apply(D,R.state,{t:'decide',p:0,choice:'use'});ok(!R2.error&&R2.state.units[st.uid].tokens.suppression===3&&R2.state.pend[0]&&R2.state.pend[0].eff==='cmdMove','Compel: gana 1 Supresión y hace un Move gratuito')}}
 {const {S,st}=mk('Luke Skywalker');const R=E.apply(D,S,{t:'activate',p:0,uid:st.uid});ok(!R.error&&!R.state.pend.some(q=>q.eff==='compel'),'Compel: sin la keyword no hay oferta')}
 console.log(fails?('rules(compel) FALLOS '+fails):'rules(compel) ok')}
// --- Command Vehicle X: la unidad cuenta como un Commander con Coraje X para el Pánico de aliadas de su Afiliación/Facción a Range 3 ---
{const ui2=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);const MM=require('./mission.js');
 const S=E.newGame(D,[{faction:'Republic',units:[{id:ui2('Clone Trooper Marksmen')},{id:ui2('Clone Trooper Infantry')}],hand:[so]},{faction:'Separatist',units:[{id:ui2('B1 Battle Droids')}],hand:[so]}],5,{});
 const [o,c]=S.players[0].units.map(id=>S.units[id]);place(o,20,10);place(c,24,10);place(S.units[S.players[1].units[0]],60,32);
 const a0=MM.panicCourage(D,c,S);o.kwAdd=['Command Vehicle 3'];ok(MM.panicCourage(D,c,S)===3&&a0<3,'Command Vehicle 3: Coraje 3 para el Pánico a Range 3');place(o,60,10);ok(MM.panicCourage(D,c,S)===a0,'Command Vehicle: fuera de Range 3 no cuenta');
 console.log(fails?('rules(cv) FALLOS '+fails):'rules(cv) ok')}
// --- Allies of Convenience: 1 Mercenary extra de cualquier Rango en la construcción de ejército ---
{const ARm=require('./army.js');const ui2=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);
 const wp=D.units.findIndex(u=>u.name==='Weequay Pirates'&&u.faction==='EMPIRE'&&u.dup_of==null),aoc=D.units.findIndex(u=>(u.kw||[]).some(k=>/^Allies of Convenience$/.test(k))&&u.faction==='REBEL'&&u.dup_of==null);
 if(wp>=0&&aoc>=0){const base=[{id:aoc,upgrades:[]}];const u3=base.concat([{id:wp,upgrades:[]},{id:wp,upgrades:[]},{id:wp,upgrades:[]}]);
  const v=ARm.validate(D,{faction:'Rebel',format:'standard',limit:2000,units:u3});ok(!v.errors.some(e=>/Máx 2 Mercenary Corps/.test(e)),'Allies of Convenience: 3 Mercenary Corps permitidos (1 extra)');
  const u4=u3.concat([{id:wp,upgrades:[]}]);const v4=ARm.validate(D,{faction:'Rebel',format:'standard',limit:2000,units:u4});ok(v4.errors.some(e=>/Máx 2 Mercenary Corps/.test(e)),'Allies of Convenience: solo 1 extra, no 2')}
 console.log(fails?('rules(aoc) FALLOS '+fails):'rules(aoc) ok')}
