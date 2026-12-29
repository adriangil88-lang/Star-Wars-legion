// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Mejoras con «[exhaust][free action] This unit gains X until the end of its Activation/the Round»: efecto, agotamiento y caducidad.
const AT=require(J+'attack.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const CASES=[{up:78,nm:'Force Reflexes',unit:u=>u.name==='Luke Skywalker'||(u.rank==='Commander'&&u.faction==='REBEL'),tok:'dodge',supp:0},
 {up:201,nm:'Call to Arms',unit:u=>u.name==='Wicket',kw:'Charge',scope:'round',supp:1},
 {up:235,nm:'Ascension Cables',unit:u=>u.faction==='REBEL'&&u.type.trim()==='Trooper'&&u.rank==='Corps',kw:'Scale',scope:'act',supp:0},
 {up:338,nm:'Plo Koon',unit:u=>u.name==='Saber-Class Tank',kw:'Agile 2',scope:'act',supp:0}];
const find=(f)=>D.units.findIndex(f);
const mk=(c)=>{const id=find(c.unit);if(id<0)return null;const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[c.up]},{id:find(u=>u.faction===fac&&u.type.trim()==='Trooper'&&u.rank==='Corps'&&D.units.indexOf(u)!==id),upgrades:[]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=1;S.adv=[null,null];
 const [uid]=S.players[0].units,en=S.players[1].units[0];for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=10+i*1.4;m.y=18})}S.units[en].minis.forEach((m,i)=>{m.x=60+i;m.y=40});
 const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Corps',faceup:true};return {S,uid,id,en}};
for(const c of CASES){const m=mk(c);if(!m){chk('unidad para '+c.nm,false);continue}let {S,uid}=m;
 const has=st=>AT.ukw(D,st.units[uid]).some(k=>k===c.kw);
 const t0=S.units[uid].tokens[c.tok]||0;
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name:c.nm});if(r.error){chk(c.nm+' acción '+r.error,false);continue}tick(c.nm);let st=r.state;let g=0;while(st.pend&&st.pend.length&&g++<5){const p=st.pend[0];const rr=E.apply(D,st,p.k==='units'?{t:'decide',p:p.p,uids:[p.cand[0]]}:{t:'decide',p:p.p,choice:p.opts[0]});if(rr.error)break;st=rr.state}
 const U=st.units[uid];
 if(c.tok)chk(c.nm+': gana 1 '+c.tok+' ('+t0+'→'+(U.tokens[c.tok]||0)+')',(U.tokens[c.tok]||0)===t0+1);
 if(c.kw)chk(c.nm+': caducidad registrada como '+c.scope+' (kwAct '+JSON.stringify(U.kwAct||[])+', kwRound '+JSON.stringify(U.kwRound||[])+')',c.scope==='act'?((U.kwAct||[]).includes(c.kw)&&!(U.kwRound||[]).includes(c.kw)):((U.kwRound||[]).includes(c.kw)&&!(U.kwAct||[]).includes(c.kw)));
 if(c.kw)chk(c.nm+': gana «'+c.kw+'» ('+AT.ukw(D,U).join('|')+')',has(st));
 chk(c.nm+': suprimida +'+c.supp+' ('+(U.tokens.suppression||0)+')',(U.tokens.suppression||0)===c.supp);
 const r2=E.apply(D,st,{t:'ucard',p:0,uid,name:c.nm});chk(c.nm+': no se puede repetir (carta agotada)',!!r2.error);tick('rep');
 if(c.kw){ // caducidad
  st.phase='activation';st.sub='acting';st.turn=0;st.cur=Object.assign(st.cur||{},{uid,actions:st.cur?st.cur.actions:0});
  if(c.scope==='act'){const e=E.apply(D,st,{t:'endActivation',p:0,uid});if(e.error){chk(c.nm+' endAct '+e.error,false)}else{chk(c.nm+': «'+c.kw+'» caduca al fin de la activación',!AT.ukw(D,e.state.units[uid]).includes(c.kw));tick('exp')}}
  if(c.scope==='round'){const a2=E.apply(D,st,{t:'aim',p:0,uid});chk(c.nm+': «'+c.kw+'» persiste tras otra acción (hasta fin de Ronda)',!a2.error&&AT.ukw(D,a2.state.units[uid]).includes(c.kw));tick('exp');
   const e=E.apply(D,st,{t:'endActivation',p:0,uid});if(e.error)chk(c.nm+' endAct '+e.error,false);else{const rnd_=e.state.round>st.round;if(rnd_){chk(c.nm+': «'+c.kw+'» caduca al terminar la Ronda',!AT.ukw(D,e.state.units[uid]).includes(c.kw));tick('exp')}}}}}
for(const k of ['Force Reflexes','Call to Arms','Ascension Cables','Plo Koon','rep','exp'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 807 (mejoras de acción temporales):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(v=>console.log(v))
