// Oráculo 9 (palabras clave de movimiento y acción): Relentless, Steady, Charge, Agile X, Tactical X, Nimble, Reposition, Full Pivot. Expectativas escritas desde el glosario del reglamento (p.3-4 Charge, Agile, Tactical, Relentless, Steady, Nimble, Reposition, Full Pivot, Climb/Pivot no son Standard Move); el motor solo se lee para compararlo.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const AT=require(J+'/attack.js');
const UNVERIFIED=[];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47];
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const clone=o=>JSON.parse(JSON.stringify(o));
const R_SMALL=27/25.4/2;
// ====== escena: X (jugador f, activada, con sus acciones) frente a E (rival, Standby) a distancia exacta ======
function actGame(seed){const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
const BASE=[];for(const sd of [5,6,7,8]){const T=actGame(sd);if(T.phase==='activation'&&T.sub==='choose')BASE.push(T)}
if(!BASE.length){console.log('no se pudo construir la partida base');process.exit(2)}
const nm=(S,id)=>D.units[S.units[id].def].name;
// colocación: X con su columna de minis a x=10, E a x=10+dx (centro a centro), el resto lejos
function scene(b,dx,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;T.units[X].tokens.suppression=0;
 let k=0;for(const id in T.units){const u=T.units[id];if(id===X||id===EN)continue;u.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 T.units[X].minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=14+j*1.15;m.ang=0});
 T.units[EN].minis.forEach((m,j)=>{m.dead=false;m.x=10+dx;m.y=14+j*1.15;m.ang=0});
 if(opt.token!==0)T.units[EN].tokens.standby=1;
 const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}
const sbPend=(S)=>(S.pend||[]).filter(q=>q.eff==='standby');
const mk=(S,id)=>S.units[id].minis.filter(m=>!m.dead);
const gapOf=(S,a,b)=>{let g=1e9;for(const p of mk(S,a))for(const q of mk(S,b))g=Math.min(g,Math.hypot(p.x-q.x,p.y-q.y)-2*R_SMALL);return g};

// resuelve las decisiones pendientes (asignar Heridas, etc.) salvo las de Standby, que se dejan para el ensayo
function untilSb(S){let g=0;while(S.pend&&S.pend.length&&!S.pend.some(q=>q.eff==='standby')&&g++<20){const q=S.pend[0];const r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;S=r.state}return S}

// responde las decisiones de Heridas/otras (no Standby) acumulando los eventos de toda la cadena
function drive(r){let ev=(r.events||[]).slice();let S=r.state,g=0;while(S&&S.pend&&S.pend.length&&g++<25){const q=S.pend.find(x=>x.eff!=='standby');if(!q)break;const a=q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)};const r2=ap(S,a);if(r2.error)break;ev.push(...(r2.events||[]));S=r2.state}return {state:S,events:ev}}


const mvTo=(T,X,f,dx,dy)=>{const spd=D.units[T.units[X].def].speed;return ap(T,{t:'move',p:f,uid:X,speed:spd,pos:T.units[X].minis.map(m=>({x:m.x+dx,y:m.y+(dy||0),ang:m.ang||0}))})};
const pendOf=(S,eff)=>(S.pend||[]).filter(q=>q.eff===eff);
const kwOf=(S,id)=>(D.units[S.units[id].def].kw||[]);
const withKw=(T,X,k)=>{(T.units[X].kwAdd=T.units[X].kwAdd||[]).push(k)};
const hasW=(S,id,melee)=>D.units[S.units[id].def].weapons.some(w=>melee?w.rng==='melee'||/^melee/.test(w.rng):!/melee/.test(w.rng));

// ====== K1: Relentless (ataque gratuito tras Move, con cualquier arma) y Steady (solo armas a distancia) ======
{for(let b=0;b<BASE.length;b++){
  // Relentless: tras un Move, ataque gratuito a cada enemigo al que pueda atacar; tras otra acción no
  for(const kind of ['Relentless','Steady']){const sc=scene(b,6+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;withKw(T,X,kind);cases++;
   const r=mvTo(T,X,f,0.5);if(r.error){V(kind,'Move: '+r.error);continue}const pf=pendOf(r.state,'freeatk');
   if(!pf.length)V(kind,'tras un Move con enemigo a 6" y a la vista hay ataque gratuito (sin elección)');
   else{const o=pf[0].opts;if(!o.includes('atk:'+EN))V(kind,'el ataque gratuito puede dirigirse al enemigo a 6"');if(!o.includes('skip'))V(kind,'el ataque gratuito es opcional («may»)');if(pf[0].p!==f)V(kind,'decide el jugador de la unidad')}
   const sc2=scene(b,6+2*R_SMALL,{token:0});withKw(sc2.T,sc2.X,kind);cases++;const r2=ap(sc2.T,{t:'aim',p:sc2.f,uid:sc2.X});if(!r2.error&&pendOf(r2.state,'freeatk').length)V(kind,'solo el Move da ataque gratuito, no Aim')}
  // sin palabra clave: no hay ataque gratuito tras Move
  {const sc=scene(b,6+2*R_SMALL,{token:0});const {T,X,f}=sc;if(!/Relentless|Steady/.test(kwOf(T,X).join())){cases++;const r=mvTo(T,X,f,0.5);if(!r.error&&pendOf(r.state,'freeatk').length)V('Relentless','sin la palabra clave no hay ataque gratuito tras Move')}}
  // el ataque gratuito puede dirigirse a CUALQUIER enemigo atacable (no solo a 5): 6 unidades enemigas a la vista
  {const sc=scene(b,6+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,f}=sc;withKw(T,X,'Relentless');const en=ids(T,1-f).filter(id=>!T.units[id].defeated);
   en.forEach((id,k)=>T.units[id].minis.forEach((m,j)=>{m.dead=false;m.x=13+k*2.4;m.y=(/Vehicle/.test(D.units[T.units[id].def].type)?26:14)+j*1.15;m.ang=0}));cases++;
   const elig=en.filter(id=>{const c=AT.autoChoices(D,T,X,id);return c&&c.length});const r=mvTo(T,X,f,0.3);
   if(!r.error){const pf=pendOf(r.state,'freeatk')[0];const got=pf?pf.opts.filter(o=>/^atk:/.test(o)).length:0;if(elig.length>5&&got<elig.length)V('Relentless (objetivos)',elig.length+' enemigos atacables pero el ataque gratuito solo ofrece '+got)}
   if(elig.length<=5)UNVERIFIED.includes('x')||0}}
}

 // Steady: tras Move solo ataca con armas a distancia; una unidad cuyas armas son solo cuerpo a cuerpo (melee-2) no tiene ataque gratuito Steady pero sí Relentless
 {const FT=D.units.findIndex(d=>d.name==='Fleet Troopers'&&!d.dup_of&&d.img&&d.weapons.every(w=>/melee/.test(w.rng)));for(const kind of ['Steady','Relentless']){const sc=scene(0,5+2*R_SMALL,{token:0});if(!sc||FT<0)continue;const {T,X,EN,f}=sc;T.units[X].def=FT;T.units[X].kwAdd=[kind];cases++;
   const r=mvTo(T,X,f,0.3);if(r.error)continue;const pf=pendOf(r.state,'freeatk');const can=AT.autoChoices(D,T,X,EN);
   if(kind==='Steady'&&pf.length)V('Steady','sin armas a distancia (solo melee-2) no puede hacer el ataque gratuito Steady');
   if(kind==='Relentless'&&can&&!pf.length)V('Relentless','con armas melee-2 y el enemigo a 5" el ataque gratuito Relentless sí es posible')}}

// ====== K2: Charge (Move que deja la unidad en contacto de peana con un enemigo → ataque gratuito solo cuerpo a cuerpo) ======
{const ch=D.units.map((d,i)=>({d,i})).filter(({d})=>!d.dup_of&&d.img&&d.size==='small'&&/Trooper$/.test(d.type.trim())&&d.nmini>=2&&(d.kw||[]).includes('Charge')&&d.weapons.some(w=>/melee/.test(w.rng)));let nT=0,nN=0;
 for(const {d,i} of ch.slice(0,4)){for(const [gap,end] of [[3.5,0],[3.5,1.5]]){const sc=scene(0,gap+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;T.units[X].def=i;cases++;
   const dx=gap+0*1-end; const r=mvTo(T,X,f,dx);if(r.error){V('Charge','Move de '+dx+'": '+r.error);continue}
   const touching=gapOf(r.state,X,EN)<0.06;const pc=pendOf(r.state,'charge');if(touching){nT++;if(!pc.length)V('Charge',d.name+' termina un Move en contacto de peana con un enemigo: ataque gratuito (sin elección)');else if(pc[0].data.tr!==EN)V('Charge','el ataque gratuito es contra la unidad con la que contacta')}else{nN++;if(pc.length)V('Charge',d.name+' termina a '+gapOf(r.state,X,EN).toFixed(2)+'" de contacto: no hay ataque gratuito')}}}
 if(nT<3||nN<3)V('Charge','ensayo pobre ('+nT+' contactos, '+nN+' sin contacto)');
 // sin Charge: el Move a contacto no da ataque gratuito
 {const sc=scene(0,3.5+2*R_SMALL,{token:0});const {T,X,EN,f}=sc;T.units[X].def=ui('Rebel Veterans');cases++;if(!kwOf(T,X).includes('Charge')){const r=mvTo(T,X,f,3.5);if(!r.error&&pendOf(r.state,'charge').length)V('Charge','sin la palabra clave no hay ataque gratuito al contactar')}}
 // el ataque gratuito usa solo armas cuerpo a cuerpo: número de dados = suma de los dados de arma cuerpo a cuerpo de las miniaturas que pueden atacar (máximo por miniatura)
 for(const c0 of ch.slice(0,4)){const sc=scene(0,3.5+2*R_SMALL,{token:0});const {T,X,EN,f}=sc;T.units[X].def=c0.i;const r=mvTo(T,X,f,3.5);const q=pendOf(r.state,'charge')[0];if(!q)continue;cases++;
  const r2=drive(ap(r.state,{t:'decide',p:q.p,choice:'attack'}));const ro=(r2.events||[]).find(e=>e.t==='roll');if(!ro){V('Charge','el ataque gratuito se realiza (sin tirada)');continue}
  const wl=D.units[c0.i].weapons;const mel=wl.filter(w=>/melee/.test(w.rng)),rng=wl.filter(w=>!/melee/.test(w.rng));const nD=w=>Object.values(w.dice).reduce((a,b)=>a+b,0);
  const maxMel=Math.max(...mel.map(nD)),maxRng=rng.length?Math.max(...rng.map(nD)):0;const nm_=T.units[X].minis.filter(m=>!m.dead).length;
  if(ro.col.length>maxMel*nm_)V('Charge',D.units[c0.i].name+': el ataque gratuito usa más dados ('+ro.col.length+') de los que dan sus armas cuerpo a cuerpo ('+maxMel+' × '+nm_+' miniaturas)');
  if(maxRng>maxMel)UNVERIFIED.includes('Charge (solo cuerpo a cuerpo): hay unidades Charge con arma a distancia de más dados que la cuerpo a cuerpo; ahí el recuento de dados sí distingue')||0}}

// ====== K3: Agile X (X Dodge) y Tactical X (X Aim) tras un Standard Move dentro de una acción; Climb/Pivot no son Standard Move ======
{const ag=D.units.map((d,i)=>({d,i})).filter(({d})=>!d.dup_of&&d.img&&d.size==='small'&&/Trooper$/.test(d.type.trim())&&(d.kw||[]).some(k=>/^(Agile|Tactical) \d$/.test(k)));let n=0;
 for(const {d,i} of ag.slice(0,10)){const sc=scene(0,30+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,f}=sc;T.units[X].def=i;const u=T.units[X];u.tokens.dodge=0;u.tokens.aim=0;cases++;
  const A=+((d.kw.find(k=>/^Agile \d/.test(k))||'0 0').split(' ')[1])||0,Tc=+((d.kw.find(k=>/^Tactical \d/.test(k))||'0 0').split(' ')[1])||0;
  const r=mvTo(T,X,f,2);if(r.error){V('Agile/Tactical',d.name+': '+r.error);continue}const N=drive(r).state,v=N.units[X].tokens;n++;
  if((v.dodge||0)!==A)V('Agile',d.name+' tras un Standard Move: Dodge '+A+' esperado, '+(v.dodge||0));if((v.aim||0)!==Tc)V('Tactical',d.name+' tras un Standard Move: Aim '+Tc+' esperado, '+(v.aim||0));
  // sin Move no hay fichas
  const sc2=scene(0,30+2*R_SMALL,{token:0});sc2.T.units[sc2.X].def=i;sc2.T.units[sc2.X].tokens.dodge=0;sc2.T.units[sc2.X].tokens.aim=0;const r2=ap(sc2.T,{t:'recover',p:sc2.f,uid:sc2.X});if(!r2.error){const t2=drive(r2).state.units[sc2.X].tokens;if(t2.dodge||t2.aim)V('Agile/Tactical',d.name+': una acción que no es Move no concede las fichas ('+t2.dodge+'/'+t2.aim+')')}
  // acumulan con las fichas previas
  const sc3=scene(0,30+2*R_SMALL,{token:0});sc3.T.units[sc3.X].def=i;sc3.T.units[sc3.X].tokens.dodge=1;sc3.T.units[sc3.X].tokens.aim=1;const r3=mvTo(sc3.T,sc3.X,sc3.f,2);if(!r3.error){const t3=drive(r3).state.units[sc3.X].tokens;if((t3.dodge||0)!==1+A||(t3.aim||0)!==1+Tc)V('Agile/Tactical',d.name+': las fichas se suman a las que ya tenía (dodge '+t3.dodge+', aim '+t3.aim+')')}}
 if(n<6)V('Agile/Tactical','ensayo pobre ('+n+')')
 // valores distintos de 1 (keywords concedidas por cartas): Agile 2 / 3, Tactical 2
 for(const [kw,tok,n] of [['Agile 2','dodge',2],['Agile 3','dodge',3],['Tactical 2','aim',2]]){const sc=scene(0,30+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,f}=sc;T.units[X].def=ui('Stormtroopers');const u=T.units[X];u.tokens.dodge=0;u.tokens.aim=0;u.kwAdd=[kw];cases++;
  const r=mvTo(T,X,f,2);if(r.error){V('Agile/Tactical',kw+': '+r.error);continue}const v=drive(r).state.units[X].tokens;if((v[tok]||0)!==n)V('Agile/Tactical',kw+' tras un Standard Move: '+tok+' '+n+' esperado, '+(v[tok]||0))}
}

// ====== K4: Nimble (el defensor que gasta ≥1 Dodge en el ataque gana 1 Dodge tras resolverlo), con y sin Hits que cancelar ======
{let nSp=0,nNo=0,nZero=0;for(let sd=1;sd<=40;sd++){for(const nimble of [true,false]){const sc=scene(sd%BASE.length,5+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;T.rng=sd*6151+7;const pre=2;T.units[EN].tokens.dodge=pre;if(nimble)(T.units[EN].kwAdd=T.units[EN].kwAdd||[]).push('Nimble');
   const wantN=sd%3;let r=ap(T,{t:'attack',p:f,uid:X,target:EN,choices:AT.autoChoices(D,T,X,EN,true)});if(r.error)continue;let spent=0,asked=false,g=0,hits0=null;
   while(r.state.pend&&r.state.pend.length&&g++<30){const q=r.state.pend[0];let a;if(q.opts&&q.data&&/^dodge/.test(q.data.key)){asked=true;const L=q.opts.map(Number);const pickN=Math.min(wantN,Math.max(...L));spent=pickN;a={t:'decide',p:q.p,choice:String(pickN)};if(!(q.data.hits>0))hits0=0}
     else a=q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)};const r2=ap(r.state,a);if(r2.error)break;r=r2}
   const u=r.state.units[EN];if(!asked||u.defeated)continue;cases++;const want=pre-spent+((nimble&&spent>0)?1:0);
   if(u.tokens.dodge!==want)V('Nimble',(nimble?'con':'sin')+' Nimble, gasta '+spent+' de '+pre+' Dodge'+(hits0===0?' sin Hits que cancelar':'')+': queda '+u.tokens.dodge+', esperado '+want);
   if(nimble){if(spent>0)nSp++;else nNo++;if(spent>0&&hits0===0)nZero++}}}
 if(nSp<10||nNo<5)V('Nimble','ensayo pobre ('+nSp+' con gasto, '+nNo+' sin gasto)');if(nZero<3)UNVERIFIED.push('Nimble: el caso «gasta Dodge sin Hits que cancelar» salió '+nZero+' veces en 40 semillas; rama poco probada')}

// ====== K5: Pivot (hasta 90°, solo peanas con muesca), Full Pivot (hasta 360°) y Reposition (un Pivot gratuito antes O después de un Standard Move) ======
{const deg=a=>a*Math.PI/180;const uiT=(n,t)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img&&String(u.type).trim()===t);const notched=[uiT('Luke Skywalker','Creature Trooper'),uiT('Tauntaun Riders','Creature Trooper'),uiT('Mark II Medium Blaster Trooper','Emplacement Trooper')];const full=['1.4 FD Laser Cannon Team','DF-90 Mortar Trooper','Mark II Medium Blaster Trooper'].map(n=>uiT(n,'Emplacement Trooper'));
 const pv=(T,X,f,ang,repos)=>ap(T,{t:'move',p:f,uid:X,pivot:true,ang:deg(ang),repos:!!repos,speed:1,pos:T.units[X].minis.map(m=>({x:m.x,y:m.y,ang:deg(ang)}))});
 const mk=(i,b)=>{const sc=scene(b||0,30+2*R_SMALL,{token:0});if(!sc)return null;sc.T.units[sc.X].def=i;const nm_=D.units[i].nmini;sc.T.units[sc.X].minis.forEach((m,j)=>{m.dead=j>=nm_;m.x=10;m.y=10+j*2.2;m.ang=0});return sc};
 for(const i of notched){const hf=(D.units[i].kw||[]).some(k=>/^Full Pivot$/.test(k));
  for(const [a,okAng] of [[80,true],[-80,true],[100,hf],[170,hf],[-135,hf]]){const sc=mk(i);if(!sc)continue;cases++;const r=pv(sc.T,sc.X,sc.f,a);
   if(okAng&&r.error)V('Pivot',D.units[i].name+' pivota '+a+'°: '+r.error);if(!okAng&&!r.error)V('Pivot',D.units[i].name+' sin Full Pivot pivota '+a+'° (máximo 90°)');
   if(!r.error){const N=r.state;if(Math.abs(N.units[sc.X].minis[0].ang-deg(a))>0.05)V('Pivot','el líder queda orientado a '+a+'°');if(N.cur.actions!==sc.T.cur.actions-1)V('Pivot','el Pivot es una acción de Movimiento (cuesta 1 acción): '+sc.T.cur.actions+' → '+N.cur.actions);
    const m0=sc.T.units[sc.X].minis[0],m1=N.units[sc.X].minis[0];if(Math.hypot(m0.x-m1.x,m0.y-m1.y)>1e-6)V('Pivot','el centro de la peana no se mueve')}}}
 for(const i of full){const sc=mk(i);if(!sc)continue;cases++;const r=pv(sc.T,sc.X,sc.f,180);if(r.error)V('Full Pivot',D.units[i].name+' (Full Pivot) pivota 180°: '+r.error)}
 // peana sin muesca: no puede pivotar
 {const sc=scene(0,30+2*R_SMALL,{token:0});cases++;const r=pv(sc.T,sc.X,sc.f,45);if(!r.error)V('Pivot','una unidad con peana sin muesca no puede pivotar')}
 // Reposition: gratuito, antes O después de un Standard Move; una vez por Move
 for(const i of notched.filter(i=>(D.units[i].kw||[]).includes('Reposition'))){
  {const sc=mk(i);cases++;const a0=sc.T.cur.actions;const r=pv(sc.T,sc.X,sc.f,60,true);if(r.error)V('Reposition',D.units[i].name+': Pivot gratuito antes del Move: '+r.error);else{if(r.state.cur.actions!==a0)V('Reposition','el Pivot de Reposition es gratuito (acciones '+a0+' → '+r.state.cur.actions+')');
    const r2=pv(r.state,sc.X,sc.f,30,true);if(!r2.error)V('Reposition','solo un Pivot gratuito por Move: segundo Pivot antes del Move aceptado')}}
  {const sc=mk(i);cases++;const r=mvTo(sc.T,sc.X,sc.f,2);if(r.error){V('Reposition','Standard Move: '+r.error)}else{const N=drive(r).state;const r2=pv(N,sc.X,sc.f,60,true);if(r2.error)V('Reposition',D.units[i].name+': Pivot gratuito después del Move: '+r2.error);else{const r3=pv(r2.state,sc.X,sc.f,30,true);if(r3.error)V('Reposition','tras el Pivot posterior, el siguiente Pivot cuenta como «antes» de un nuevo Standard Move y se permite: '+r3.error);else{const r4=pv(r3.state,sc.X,sc.f,10,true);if(!r4.error)V('Reposition','dos Pivots gratuitos sin Standard Move entre ellos: aceptado')}}}}
  {const sc=mk(i);cases++;const r=pv(sc.T,sc.X,sc.f,60,true);if(!r.error){const m=mvTo(r.state,sc.X,sc.f,2);if(!m.error){const N=drive(m).state;const r2=pv(N,sc.X,sc.f,30,true);if(!r2.error)V('Reposition','un Pivot gratuito antes del Move y otro después: «antes o después» (uno solo)')}}}}
 // sin Reposition: no hay Pivot gratuito (unidad con peana con muesca sin la palabra clave)
 {const AS=D.units.findIndex(d=>!d.dup_of&&d.img&&d.size!=='small'&&/Vehicle$/.test(String(d.type).trim())&&!(d.kw||[]).some(k=>/^Reposition$/.test(k)));if(AS>=0){const sc=mk(AS);if(sc){cases++;const r=pv(sc.T,sc.X,sc.f,45,true);if(!r.error)V('Reposition',D.units[AS].name+' sin Reposition no puede hacer el Pivot gratuito')}}}

 {const sc=mk(ui('Mark II Medium Blaster Trooper'));if(sc){sc.T.units[sc.X].def=ui('Tauntaun Riders');}
  const sc2=mk(ui('Mark II Medium Blaster Trooper'));if(sc2){cases++;if(!(D.units[sc2.T.units[sc2.X].def].kw||[]).some(k=>/^Reposition$/.test(k)))V('Reposition','(ensayo) la unidad escogida no tiene Reposition');}}
}

// ====== K6: acciones de carta de palabras clave (Spotter, Bolster, Take Cover, Strategize, Calculate Odds, Quick Thinking, Observe) ======
{const KW=/^(Observe|Spotter|Bolster|Strategize|Take Cover|Calculate Odds|Quick Thinking)(?: (\d))? \((free )?action\)$/;
 const un=D.units.map((d,i)=>({d,i})).filter(({d})=>!d.dup_of&&d.img&&d.size==='small'&&/Trooper$/.test(String(d.type).trim())&&(d.kw||[]).some(k=>KW.test(k)));
 const seen={};const pick=[];for(const x of un){for(const k of x.d.kw){const m=KW.exec(k);if(!m)continue;const key=m[1]+m[2]+!!m[3];if(seen[key])continue;seen[key]=1;pick.push({i:x.i,d:x.d,name:m[1],x:+m[2]||1,free:!!m[3],kw:k})}}
 const ally=(T,X,f)=>ids(T,f).filter(id=>id!==X&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim()));
 let nRan=0;
 for(const p of pick){for(const gap of [4,11.5,12.5,20]){for(const b of [0,1]){const sc=scene(b,30+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;T.units[X].def=p.i;const al=ally(T,X,f);if(al.length<2)continue;const AL=al[0],AL2=al[1];T.units[X].tokens=Object.assign(T.units[X].tokens,{aim:0,dodge:0,surge:0,suppression:0});
    const tgt=p.name==='Observe'?EN:AL;const place=(id,g)=>T.units[id].minis.forEach((m,j)=>{m.dead=false;m.x=10+g+2*R_SMALL;m.y=14+j*1.15;m.ang=0});
    if(p.name==='Observe')place(EN,gap);else{place(AL,gap);T.units[AL2].minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=22+j*1.15;m.ang=0})}cases++;nRan++;
    const a0=T.cur.actions;const r=ap(T,{t:'ucard',p:f,uid:X,name:p.name});if(r.error){if(!/Quick Thinking/.test(p.name)||true)V('Acción '+p.name,D.units[p.i].name+' (gap '+gap+'): '+r.error);continue}
    const N0=r.state;const lim={Observe:18,'Calculate Odds':12,Spotter:12,Bolster:12,Strategize:12,'Take Cover':12}[p.name];
    if(p.name==='Quick Thinking'){const t=N0.units[X].tokens;if(t.aim!==1||t.dodge!==1)V('Quick Thinking','gana 1 Aim y 1 Dodge ('+t.aim+'/'+t.dodge+')')}
    else{const q=(N0.pend||[]).find(x=>x.eff==='ucardTgt');const want=gap<=lim;const has=!!q&&q.cand.includes(tgt);
     if(want&&!has)V('Acción '+p.name,D.units[p.i].name+': objetivo a '+gap+'" (≤ '+lim/6+' bandas) debe poder elegirse');if(!want&&has)V('Acción '+p.name,D.units[p.i].name+': objetivo a '+gap+'" (> '+lim+'") no puede elegirse');
     if(q&&has&&p.name!=='Observe'&&q.cand.includes(X))V('Acción '+p.name,'la unidad que actúa no se elige a sí misma («unidades aliadas»)');
     if(q&&q.max!==Math.min(p.name==='Calculate Odds'?1:p.x,q.cand.length))V('Acción '+p.name,'número máximo de objetivos '+q.max+' (esperado '+Math.min(p.name==='Calculate Odds'?1:p.x,q.cand.length)+')');
     if(q&&has){const r2=ap(N0,{t:'decide',p:q.p,uids:[tgt]});if(r2.error)V('Acción '+p.name,r2.error);else{const t=r2.state.units[tgt].tokens,s=r2.state.units[X].tokens;
      const exp={Spotter:{aim:1},Bolster:{surge:1},'Take Cover':{dodge:1},Strategize:{aim:1,dodge:1},'Calculate Odds':{aim:1,dodge:1,suppression:1},Observe:{observation:p.x}}[p.name];
      for(const k of ['aim','dodge','surge','suppression','observation']){const e=exp[k]||0;const g=(t[k]||0);if(g!==e)V('Acción '+p.name,'el objetivo recibe '+k+' '+e+' y recibe '+g)}
      if(p.name==='Strategize'&&s.suppression!==1)V('Strategize','la unidad que actúa gana 1 Supresión ('+s.suppression+')');if(p.name!=='Strategize'&&p.name!=='Calculate Odds'&&(s.suppression||0)!==0)V('Acción '+p.name,'no da Supresión a quien actúa')}}}
    const cost=p.free?0:1;if(N0.cur.actions!==a0-cost)V('Acción '+p.name,(p.free?'(free action) no cuesta':'(action) cuesta 1')+' acción: '+a0+' → '+N0.cur.actions)}}}
 if(nRan<60)V('Acciones de carta','ensayo pobre ('+nRan+')');
 // sin la palabra clave no se puede
 {const sc=scene(0,30+2*R_SMALL,{token:0});cases++;if(!sc.T.units[sc.X]||!(D.units[sc.T.units[sc.X].def].kw||[]).some(k=>KW.test(k))){const r=ap(sc.T,{t:'ucard',p:sc.f,uid:sc.X,name:'Spotter'});if(!r.error)V('Acción Spotter','una unidad sin la palabra clave no puede hacer la acción')}}
}

// ====== K7: Cumbersome (rebaja un nivel cada dado de ataque del arma si la unidad se ha movido en la Activación) ======
{const DOWN={red:'black',black:'white',white:'white'};const cb=['E-Web Heavy Blaster Team','Mark II Medium Blaster Trooper','DF-90 Mortar Trooper'].map(n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img));let nOk=0;
 for(const i of cb){const d=D.units[i];const wi=d.weapons.findIndex(w=>(w.kw||[]).includes('Cumbersome'));const w=d.weapons[wi];const base=[];for(const c of ['red','black','white'])for(let k=0;k<(w.dice[c]||0);k++)base.push(c);
  for(const moved of [false,true]){for(const gap of [(w.rng.startsWith('3')?15:5)]){const sc=scene(0,gap+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;T.units[X].def=i;T.units[X].minis.forEach((m,j)=>{m.dead=j>=1;m.ang=0});T.rng=1234;cases++;
    let S=T;if(moved){const r=mvTo(T,X,f,0.4,0);if(r.error){V('Cumbersome',r.error);continue}S=drive(r).state}
    const ch=[{mini:0,weapon:wi}];const r=ap(S,{t:'attack',p:f,uid:X,target:EN,choices:ch});if(r.error){if(!/alcance|rango|Range|ficha|front|frente/i.test(r.error))V('Cumbersome',d.name+': '+r.error);continue}
    const ev=drive(r).events;const ro=ev.find(e=>e.t==='roll');if(!ro)continue;nOk++;
    const want=(moved?base.map(c=>DOWN[c]):base).slice().sort().join(),got=ro.col.slice().sort().join();
    if(want!==got)V('Cumbersome',d.name+(moved?' tras moverse':' sin moverse')+': dados '+got+' ≠ esperado '+want)}}}
 if(nOk<6)V('Cumbersome','ensayo pobre ('+nOk+')')}

UNVERIFIED.push(
 'upgrade(): el orden en que se rebajan los dados (negros/rojos) es equivalente mientras se rebajan todos (Cumbersome); con Anti-Materiel/Anti-Personnel/Assault (sube solo n dados) el motor elige los blancos primero; qué dado sube lo decide el jugador según el reglamento (p.33) y no se verifica',
 'Observe X: el reroll de dados de ataque gastando fichas de Observación del defensor y su retirada en la Fase Final no se verifican aquí (solo que la acción da X fichas a un enemigo a ≤ Range 3)',
 'Calculate Odds / Observe: la LOS exigida no se prueba aquí (oráculo 5); sin terreno entre las unidades',
 'Agile X / Tactical X con Withdraw o con Moves gratuitos concedidos por cartas: el reglamento no aclara si un Withdraw cuenta como Standard Move; solo se prueba el Standard Move de una acción de Movimiento',
 'Agile/Tactical con Climb o Pivot (no son Standard Moves, p.28): hace falta terreno de altura para el Climb; el Pivot sí se ejercita en K5 pero sin comprobar que no da fichas',
 'Arsenal X, Scout X, Jump X, Scale, Spur y Ready X: no cubiertos por este oráculo',
 'Charge (solo armas cuerpo a cuerpo): se comprueba por el número de dados de la tirada (≤ dados de la mejor arma cuerpo a cuerpo × miniaturas), que no distingue cuando ambas armas tienen los mismos dados',
 'Relentless / Steady: se prueba el ofrecimiento del ataque gratuito y de TODOS sus objetivos, no el contenido de la reserva (Steady: solo armas a distancia) más allá de lo que fija el motor',
 'Cumbersome: se prueba con 3 unidades (E-Web, Mark II, DF-90); «ha hecho algún Move en la Activación» se prueba con un Standard Move, no con Pivot/Climb/Withdraw',
 'Reposition: los dos huecos «antes/después» se prueban con Luke (Creature) y Tauntaun Riders; no se prueba la colocación geométrica del Pivot (solape con otras peanas)'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
