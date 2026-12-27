// ORÁCULO 466: FIELD COMMANDER — ficha de Commander al inicio de la Fase de Mando (FAQ).
//  «Al inicio de cada Fase de Mando, si un jugador no tiene unidades Commander sin derrotar y ninguna unidad aliada tiene ficha de Commander, esta unidad gana una ficha de Commander.»
//  C1 sin Commander vivo ni ficha → la unidad FC gana la ficha; C2 con Commander vivo → no; C3 Commander derrotado → sí; C4 ya hay ficha en otra unidad aliada → no;
//  C5 FC derrotada → no; C6 dos FC → decisión fcTok con ambas como opciones (no se asigna sola); C7 se evalúa por jugador (el rival con Commander no afecta); C8 Field Commander perdido (kwLost) → no.
global.window=global;const R0=require('path').join(__dirname,'../../');const fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
fs.writeFileSync(R0+'js/_t466.js',fs.readFileSync(R0+'js/state.js','utf8').replace('const API={','const API={startCommand,'));
const D=require(R0+'data/data.json'),E=require(R0+'js/_t466.js');fs.unlinkSync(R0+'js/_t466.js');
const ui=(n,f,rank)=>{const c=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());const p=(rank&&c.find(([u])=>u.rank===rank&&u.type==='Trooper'))||c.find(([u])=>u.type==='Trooper')||c[0];return p?p[1]:-1};
const FC=n=>{const i=D.units.findIndex(u=>u.name===n&&(u.kw||[]).includes('Field Commander')&&u.img&&!u.dup_of);return i};
const sc=(a,b)=>{const S=E.newGame(D,[{faction:'Rebel',units:a.map(x=>({id:x})),hand:[]},{faction:'Empire',units:b.map(x=>({id:x})),hand:[]}],4);S.pend=[];S.units&&Object.values(S.units).forEach(u=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=10+i*2;m.y=10;m.dead=false})});return S};
const go=S=>{const ev=[];E.startCommand(S,D,ev);return ev};
const cas=FC('Cassian Andor'),paz=FC('Paz Vizsla'),luke=ui('Luke Skywalker','Rebel','Commander'),rt=ui('Rebel Troopers','Rebel'),vader=ui('Darth Vader','Empire','Commander'),st=ui('Stormtroopers','Empire');
chk('unidades existen',[cas,paz,luke,rt,vader,st].every(x=>x>=0));
const pend=S=>(S.pend||[]).filter(p=>p.eff==='fcTok');
for(const pl of [0,1]){/* se repite con el FC en cada bando no es posible (Cassian rebelde); se evalúa por jugador abajo */}
{let S=sc([cas,rt],[vader,st]);const ids=S.players[0].units;go(S);chk('C1 sin Commander: Cassian gana ficha',S.units[ids[0]].cmdTok===1);chk('C1 Troopers sin ficha',!S.units[ids[1]].cmdTok);chk('C7 el rival (con Vader) no gana ficha',!S.units[S.players[1].units[0]].cmdTok&&!S.units[S.players[1].units[1]].cmdTok)}
{let S=sc([cas,luke],[vader]);const ids=S.players[0].units;go(S);chk('C2 con Luke vivo: Cassian sin ficha',!S.units[ids[0]].cmdTok)}
{let S=sc([cas,luke],[vader]);const ids=S.players[0].units;S.units[ids[1]].defeated=true;go(S);chk('C3 Luke derrotado: Cassian gana ficha',S.units[ids[0]].cmdTok===1)}
{let S=sc([cas,rt],[vader]);const ids=S.players[0].units;S.units[ids[1]].cmdTok=1;go(S);chk('C4 ya hay ficha en Troopers: Cassian no',!S.units[ids[0]].cmdTok)}
{let S=sc([cas,rt],[vader]);const ids=S.players[0].units;S.units[ids[0]].defeated=true;go(S);chk('C5 Cassian derrotado: nadie gana ficha',!S.units[ids[1]].cmdTok&&!S.units[ids[0]].cmdTok)}
{let S=sc([cas,paz,rt],[vader]);const ids=S.players[0].units;const ev=go(S);const q=pend(S);chk('C6 dos FC: decisión fcTok',q.length===1&&q[0].p===0);chk('C6 opciones = ambas FC',q.length===1&&q[0].opts.length===2&&q[0].opts.includes(ids[0])&&q[0].opts.includes(ids[1]));chk('C6 no se asigna sola',!S.units[ids[0]].cmdTok&&!S.units[ids[1]].cmdTok);
 if(q.length===1){const R=E.apply(D,S,{t:'decide',p:0,choice:ids[1]});chk('C6 elegir Paz → solo Paz con ficha ('+(R.error||'')+')',!R.error&&R.state.units[ids[1]].cmdTok===1&&!R.state.units[ids[0]].cmdTok)}}
{let S=sc([cas,rt],[vader]);const ids=S.players[0].units;S.units[ids[0]].kwLost=['Field Commander'];go(S);chk('C8 Field Commander perdido: sin ficha',!S.units[ids[0]].cmdTok)}
{let S=sc([cas,rt],[vader]);const ids=S.players[0].units;S.units[ids[0]].cmdTok=1;const ev=go(S);chk('C9 ya con ficha: no se duplica ni hay decisión',S.units[ids[0]].cmdTok===1&&!pend(S).length)}
// C10 efecto de la ficha: unidades aliadas de su Facción/Afiliación a Range 3 usan Coraje 2 (Commander)
const Mi=require(R0+'js/mission.js');
{const rtd=D.units[rt];const base=(()=>{let S=sc([rt],[vader]);return Mi.panicCourage(D,S.units[S.players[0].units[0]],S)})();chk('C10 base: Rebel Troopers coraje <2 ('+base+')',base===null||base<2);
 const cases=[[cas,16,true,'Cassian (REBEL) cerca con ficha'],[cas,16,false,'Cassian cerca sin ficha'],[cas,40,true,'Cassian lejos (>18") con ficha'],[paz,16,true,'Paz (Mercenary) cerca con ficha']];
 for(const [fcu,x,tok,lab] of cases){let S=sc([rt,fcu],[vader]);const ids=S.players[0].units;S.units[ids[0]].minis.forEach((m,i)=>{m.x=10;m.y=10+i});S.units[ids[1]].minis.forEach((m,i)=>{m.x=x;m.y=10+i*2});if(tok)S.units[ids[1]].cmdTok=1;const c=Mi.panicCourage(D,S.units[ids[0]],S);
  const same=D.units[rt].faction===D.units[fcu].faction||((D.units[rt].aff||null)&&D.units[rt].aff===D.units[fcu].aff);const exp=(tok&&x<=16&&same)?2:base;chk('C10 '+lab+': coraje '+exp+' ('+c+')',c===exp)}}
console.log('ORÁCULO 466 (Field Commander: ficha de Commander) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (Field Commander de Empire (Marquand vehículo) no probado; ficha que se pierde al ser derrotada la unidad)');
