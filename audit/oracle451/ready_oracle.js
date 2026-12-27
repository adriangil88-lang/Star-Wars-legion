// ORÁCULO 451: ACCIONES BÁSICAS con fichas (Aim, Dodge, Standby) y READY X (FAQ: «tras hacer una acción Standby gana X Aim»). Unidad Lando con kwAdd opcional; se activa y se hace la acción {t:'aim'|'dodge'|'standby'}.
//  R1 Aim: +1 Aim, 1 acción; Dodge: +1 Dodge, 1 acción; Standby: ficha de Standby=1 (+X Aim con Ready X, nada sin Ready); R2 nada más cambia (otros tokens, otras unidades); R3 las acciones cuestan exactamente 1 (S.cur.actions −1);
//  R4 con 0 acciones restantes no se puede hacer otra; R5 Ready X da X Aim SOLO con Standby (no con Aim/Dodge).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const mk=(kw,seed)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,al]=S.players[0].units,en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};place(x,10,18);place(al,14,18);place(en,40,18);
 if(kw)S.units[x].kwAdd=[kw];S.units[x].tokens.suppression=0;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,al,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,al,en}};
const snap=(S,id)=>JSON.stringify(S.units[id].tokens);
let tested=0;
for(const kw of [null,'Ready 1','Ready 2'])for(const act of ['aim','dodge','standby'])for(let sd=1;sd<=5;sd++){const c=mk(kw,sd*11);if(!c)continue;const T=(kw||'sin Ready')+' '+act+' s'+sd;const U=c.S.units[c.x];const a0=U.tokens.aim||0,d0=U.tokens.dodge||0,ac=c.S.cur.actions;const oth0=snap(c.S,c.al)+snap(c.S,c.en);
 const R=E.apply(D,c.S,{t:act,p:0,uid:c.x});if(R.error){chk(T+': '+R.error,false);continue}tested++;const S2=R.state,U2=S2.units[c.x];const X=kw?+kw.split(' ')[1]:0;
 const expAim=a0+(act==='aim'?1:0)+(act==='standby'?X:0),expD=d0+(act==='dodge'?1:0);
 chk(T+': Aim '+(U2.tokens.aim||0)+' (esperado '+expAim+')',(U2.tokens.aim||0)===expAim);chk(T+': Dodge '+(U2.tokens.dodge||0)+' (esperado '+expD+')',(U2.tokens.dodge||0)===expD);
 if(act==='standby')chk(T+': ficha Standby',U2.tokens.standby===1);else chk(T+': sin ficha Standby',!U2.tokens.standby);
 chk(T+': coste 1 acción ('+ac+'→'+S2.cur.actions+')',S2.cur.actions===ac-1);chk(T+': otras unidades intactas',oth0===snap(S2,c.al)+snap(S2,c.en));
 // R4: agotar acciones
 let st=S2;for(let i=0;i<3&&st.cur&&st.cur.actions>0;i++){const q=E.apply(D,st,{t:'aim',p:0,uid:c.x});if(q.error)break;st=q.state}
 if(st.cur&&st.cur.uid===c.x&&st.cur.actions===0){const q=E.apply(D,st,{t:'aim',p:0,uid:c.x});chk(T+': sin acciones no se puede actuar',!!q.error)}}
chk('cobertura ('+tested+')',tested>=40);
console.log('ORÁCULO 451 (acciones básicas / Ready X) : '+N+' comprobaciones, '+tested+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Standby: disparo de la reacción no probado aquí; Recover no probado (necesita Panic/Heridas); Ready solo con kwAdd, no de carta de mejora)');
