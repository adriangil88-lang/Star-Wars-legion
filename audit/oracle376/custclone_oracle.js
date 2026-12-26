// ORÁCULO 376: Custom Clone Battalion en partida (DOC61 p.6-7, leídas como imagen): At the Ready con Ambush/Push/Assault; Rasgo Assault (Charge a Corps At the Ready, Surge en Melee al final de la activación de un Trooper); Garrison (1 unidad: non-Corps Trooper, o cualquiera si At the Ready, + Standby); Scout (Observe 1 al final de SF/Operative; vehículos solo At the Ready).
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let seed=+(process.env.SEED||376)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%23===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const cmd=nm=>D.commands.find(x=>x.name===nm).i;
const idxRank=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i)[0];
const LIST=[['Clone Trooper Infantry'],['Clone Trooper Marksmen'],['Arc Troopers','Special Forces'],['BARC Speeder'],['Clone Captain Rex'],['Padme Amidala'],['AT-RT']].filter(a=>idxRank(...a)!=null);
const isTr=u=>/Trooper$/.test(String(D.units[u.def].type).trim());
for(const bat of ['Assault','Garrison','Scout']){for(const played of ['Ambush','Push','Assault','Standing Orders','Aggression']){for(let it=0;it<6;it++){
 const S=E.newGame(D,[{faction:'Republic',bf:'custclone',traits:{bat,jedi:'Decisive',vet:'Hand Picked'},units:LIST.map(a=>({id:idxRank(...a)})),hand:[SO]},{faction:'Separatist',units:[{id:idxRank('B1 Battle Droids')}],hand:[SO]}],5,{format:'standard'});
 S.players[0].traits={bat,jedi:'Decisive',vet:'Hand Picked'};
 const ids=S.players[0].units.slice();ids.forEach((id,i)=>{const u=S.units[id];u.deployed=true;u.defeated=false;u.minis.forEach((m,j)=>{m.dead=false;m.x=10+i*5+j*1.2;m.y=10;m.ang=0})});S.pend=[];
 const foe=S.players[1].units[0];S.units[foe].deployed=true;S.units[foe].minis.forEach((m,j)=>{m.dead=false;m.x=100;m.y=100;m.ang=0});
 S.players[0].played=cmd(played);S.players[1].played=SO;S.blue=0;S.round=1;
 CF.bfRevealed(D,S,[D.commands[cmd(played)].pip,D.commands[SO].pip]);
 const atr=/^(Ambush|Push|Assault)$/.test(played);
 ok(CF.atReady(S,0)===atr,`At the Ready con ${played}: esp ${atr}`);
 // inicio de la Fase de Activación
 const evs=[];S.pend=[];CF.ctActStart(D,S,evs);
 for(const id of ids){const u=S.units[id],rk=D.units[u.def].rank;const ch=(u.kwAdd||[]).includes('Charge')&&(u.kwRound||[]).includes('Charge');
  ok(ch===(bat==='Assault'&&atr&&rk==='Corps'),`Charge ${D.units[u.def].name} ${rk} bat ${bat} atr ${atr} got ${ch}`)}
 const g=S.pend.find(p=>p.eff==='ctGarrison');
 if(bat==='Garrison'){const exp=ids.filter(id=>atr||(isTr(S.units[id])&&D.units[S.units[id].def].rank!=='Corps'));ok(!!g&&g.min===1&&g.max===1&&g.cand.length===exp.length&&g.cand.every(c=>exp.includes(c)),`Garrison candidatas ${g&&g.cand.length} esp ${exp.length} (atr ${atr})`)}else ok(!g,'sin Garrison: sin elección');
 // fin de activación
 S.pend=[];for(const id of ids){const u=S.units[id];u.tokens.surge=0;S.pend=[];CF.ctActEnd(D,S,id,[]);const sg=u.tokens.surge||0;
  ok(sg===0,`Surge sin Melee ${D.units[u.def].name}`);
  const rk=D.units[u.def].rank;const cls=['Special Forces','Operative'].includes(rk)||(atr&&/Vehicle$/.test(String(D.units[u.def].type).trim()));
  const ob=S.pend.find(p=>p.eff==='ctObs');ok(!ob||(bat==='Scout'&&cls),`Scout: Observe solo SF/Operative o Vehículo At the Ready (${D.units[u.def].name} ${rk} ${bat})`)}
 // Melee: enemigo pegado
 const tid=ids.find(id=>isTr(S.units[id]));if(tid){const u=S.units[tid];const m0=u.minis.find(m=>!m.dead);S.units[foe].minis.forEach((m,j)=>{m.x=m0.x+2.2+j*1.2;m.y=m0.y});
  u.tokens.surge=0;S.pend=[];CF.ctActEnd(D,S,tid,[]);const eng=require(J+'attack.js').isEngaged?require(J+'attack.js').isEngaged(D,S,u):null;
  if(eng!==null)ok((u.tokens.surge||0)===(bat==='Assault'&&eng?1:0),`Surge en Melee (eng ${eng}) bat ${bat} got ${u.tokens.surge||0}`)}
}}}
console.log(`ORÁCULO 376 (Custom Clone Battalion) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 3');
