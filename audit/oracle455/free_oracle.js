// ORÁCULO 455: ATAQUE GRATUITO TRAS MOVE: Relentless / Steady / Charge (FAQ keywords).
//  Relentless: tras una acción Move de su Activación, puede hacer un ataque gratuito. Steady: igual pero SOLO armas a distancia. Charge: tras un Move que deja una mini en contacto de base con una mini enemiga, ataque gratuito SOLO cuerpo a cuerpo contra esa unidad.
//  F1 sin keyword → ningún ataque gratuito tras Move; F2 Relentless/Steady ofrecen 'atk:enemigo' si hay objetivo atacable (a ≤18" y LOS) y NO si está fuera de alcance; F3 Steady lo marca steady=true y Relentless no; F4 la elección es gratuita (acciones restantes no cambian por el ataque gratuito: tras skip siguen 1);
//  F5 cada Move concede su propio ataque gratuito (2º Move → otra oferta); F6 Aim/Dodge/Standby NO conceden ataque gratuito; F7 Charge solo se ofrece si hay contacto de base tras el Move (no a distancia) y nunca ofrece 'atk:' (eff charge); F8 tras atacar con el gratuito no queda oferta pendiente (no se repite).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
function mk(kw,ex,ey,seed,name){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(name||'Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,al]=S.players[0].units,en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};place(x,10,18);place(al,10,30);place(en,ex,ey);
 if(kw)S.units[x].kwAdd=[kw];S.units[x].tokens.suppression=0;S.terrain=[];
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,al,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,al,en}}
const mv=(c,dx)=>{const U=c.S.units[c.x];return E.apply(D,c.S,{t:'move',p:0,uid:c.x,speed:2,pos:U.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))})};
const fa=st=>(st.pend||[]).filter(q=>q.eff==='freeatk');const ch=st=>(st.pend||[]).filter(q=>q.eff==='charge');
let tested=0,offers=0;
for(const kw of [null,'Relentless','Steady'])for(const [ex,lab,expect] of [[30,'a ~14" (Range 3)',true],[70,'a >18" (fuera de alcance)',false]])for(let sd=1;sd<=6;sd++){
 const c=mk(kw,ex,18,sd*13);if(!c)continue;const T=(kw||'sin keyword')+' enemigo '+lab+' s'+sd;const R=mv(c,4);if(R.error){chk(T+': '+R.error,false);continue}tested++;const st=R.state,f=fa(st);
 chk(T+': Move cuesta 1 acción ('+st.cur.actions+')',st.cur.actions===1);
 const exp=!!kw&&expect;chk(T+': oferta de ataque gratuito '+(exp?'sí':'no')+' (hay '+f.length+')',(f.length>0)===exp);
 if(f.length){offers++;const en=c.en;chk(T+': ofrece atk:'+en,f[0].opts.includes('atk:'+en)&&f[0].opts.includes('skip'));chk(T+': steady='+f[0].data.steady+' coincide con keyword',!!f[0].data.steady===(kw==='Steady'));chk(T+': no hay oferta Charge',ch(st).length===0);
  const q=E.apply(D,st,{t:'decide',p:0,choice:'skip'});chk(T+': skip sin error ('+q.error+')',!q.error);if(!q.error){chk(T+': skip no gasta acción ('+q.state.cur.actions+')',q.state.cur.actions===1);chk(T+': sin oferta pendiente tras skip',fa(q.state).length===0);
   // F5 segundo Move
   const U2=q.state.units[c.x];const c2={S:q.state,x:c.x};const R2=E.apply(D,q.state,{t:'move',p:0,uid:c.x,speed:2,pos:U2.minis.map(m=>({x:m.x-1,y:m.y,ang:0}))});if(!R2.error)chk(T+': 2º Move vuelve a ofrecer el ataque ('+fa(R2.state).length+')',fa(R2.state).length>0)}
  // F8: aceptar el ataque (estado nuevo: E.apply puede mutar)
  const c4=mk(kw,ex,18,sd*13);const R4=mv(c4,4);const q2=E.apply(D,R4.state,{t:'decide',p:0,choice:'atk:'+c4.en});chk(T+': aceptar ataque gratuito sin error ('+q2.error+')',!q2.error);if(!q2.error){let st3=q2.state,evs=(q2.events||[]).slice(),g=0,er=null;while(st3.pend&&st3.pend.length&&g++<10){const top=st3.pend[0];const q=E.apply(D,st3,{t:'decide',p:top.p===undefined?0:top.p,choice:(top.opts||['1'])[0]});if(q.error){er=q.error;break}st3=q.state;evs=evs.concat(q.events||[])}
  chk(T+': preguntas del ataque resueltas sin error ('+er+')',!er);chk(T+': el ataque gratuito se resuelve (evento roll/atkSum)',evs.some(e=>e.t==='atkSum'));chk(T+': no queda oferta de ataque gratuito tras atacar ('+fa(st3).length+')',fa(st3).length===0);chk(T+': el ataque gratuito no gasta acción ('+st3.cur.actions+')',st3.cur.actions===1)}}
 // F6: Aim no concede
 const c3=mk(kw,ex,18,sd*13);const A=E.apply(D,c3.S,{t:'aim',p:0,uid:c3.x});if(!A.error)chk(T+': Aim no concede ataque gratuito',fa(A.state).length===0)}
// Charge: contacto de base tras el Move (Wookiee Warriors/Axe Woves…), enemigo al lado vs lejos
const chargeU=D.units.find(u=>u.img&&!u.dup_of&&(u.kw||[]).some(x=>x==='Charge')&&String(u.faction).toUpperCase()==='REBEL');let cn=0;
for(const kw of [null,'Charge'])for(const [ex,contact] of [[16.0,true],[40,false]])for(let sd=1;sd<=4;sd++){
 const c=mk(kw,ex,18,sd*7,'Rebel Troopers');if(!c)continue;const U=c.S.units[c.x];const en=c.S.units[c.en];
 // el enemigo se coloca pegado: tras +4 en x la mini de punta del atacante (x=15.5) toca al enemigo en ex=17.2 aprox → calculamos contacto real por geometría del motor
 const R=mv(c,4);if(R.error){continue}cn++;const T='Charge '+(kw||'sin')+' ex='+ex+' s'+sd;const hasCh=ch(R.state).length>0;
 if(!kw)chk(T+': sin keyword Charge no hay oferta',!hasCh);if(!contact&&kw)chk(T+': sin contacto no hay oferta Charge',!hasCh);if(R.state.cur)chk(T+': Charge no gasta acción extra ('+R.state.cur.actions+')',R.state.cur.actions===1)}
chk('cobertura ('+tested+' Moves, '+offers+' ofertas, '+cn+' Charge)',tested>=30&&offers>=10);
console.log('ORÁCULO 455 (ataque gratuito tras Move) : '+N+' comprobaciones, '+tested+' Moves');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 4 (Charge con contacto real y solo-melee no verificado: unidades de prueba sin arma melee; Steady con arma melee+distancia mezclada; ataque gratuito desde mejoras/cartas; obstáculos/LOS parcial y cobertura excluidos)');
