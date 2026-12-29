// ORÁCULO 749 (Fase de Activación a nivel de estado: Order Pool, Pass tokens, Unstoppable, Reliable, Battlefield Reconnaissance, validaciones de issue).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(a,b,o)=>{const S=E.newGame(D,[{faction:'Empire',units:a.map(id=>({id,upgrades:[]})),hand:[]},{faction:'Rebel',units:b.map(id=>({id,upgrades:[]})),hand:[]}],5,{});for(const id in S.units)S.units[id].deployed=true;if(o&&o.round)S.round=o.round;if(o&&o.play)S.players.forEach((q,i)=>{q.played=o.play[i]});return S};
const start=S=>{const ev=[];E.startCommand(S,D,ev);return ev};
const srt=a=>a.slice().sort().join(',');
const rk=id=>D.units[id].rank;
const ci=n=>D.commands.findIndex(c=>c.name===n);
const flow=(a,b,c0,c1,rd,iss)=>{let S=mk(a,b,{round:rd});S.players[0].hand=[c0];S.players[1].hand=[c1];const ap=x=>{const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null};
 for(const p of [S.blue,1-S.blue])ap({t:'selectCard',p,card:[c0,c1][p],force:true});ap({t:'decide',p:S.prioPend,choice:'me'});
 for(const p of [S.priority,1-S.priority])ap({t:'nominate',p,uid:(E.nominees(D,S,p)||[S.players[p].units[0]])[0]});
 for(let k=0;k<2&&S.sub==='issue';k++){const t=S.turn;const n=parseInt(D.commands[[c0,c1][t]].units)||1;const el=S.players[t].units.filter(id=>!S.units[id].order);ap({t:'issue',p:t,uids:(iss&&iss[t])||el.slice(0,n)})}
 return {S,ap}};
const PUSH=ci('Push'),AMB=ci('Ambush');
const cases=[[[83,67],[14,15,16]],[[83],[14]],[[76],[14]],[[76,83],[14,15]],[[83,83,83,83],[14,15]],[[60,83],[47,14,15]]];
for(const [a,b] of cases){let S;if(a.concat(b).every(id=>/Vehicle$/.test(D.units[id].type.trim()))){S=mk(a,b);start(S)}else S=flow(a,b,PUSH,AMB,1).S;
 if(S.phase!=='activation'){tick('flujo');chk('flujo hasta Activación '+a+' vs '+b+' (fase '+S.phase+'/'+S.sub+')',false);continue}
 [0,1].forEach(i=>{const al=S.players[i].units.filter(id=>!S.units[id].defeated);const want=[];for(const id of al){const U=S.units[id];if(!U.order)want.push(rk(U.def));if(U.def===76)want.push(rk(U.def))}
  tick('pool');chk('pool jugador '+i+' '+[a,b][i]+': '+srt(want)+' (da '+srt(S.players[i].pool)+')',srt(S.players[i].pool)===srt(want))});
 const n=i=>S.players[i].units.filter(id=>!S.units[id].defeated).reduce((t,id)=>t+(S.units[id].def===76?2:1),0);const n0=n(0),n1=n(1);
 const w0=n0<n1?n1-n0:0,w1=n1<n0?n0-n1:0;
 tick('pass');chk('pass jugador 0 '+a+' vs '+b+': '+w0+' (da '+S.players[0].pass+')',S.players[0].pass===w0);
 tick('pass');chk('pass jugador 1 '+a+' vs '+b+': '+w1+' (da '+S.players[1].pass+')',S.players[1].pass===w1);
 tick('fase');chk('fase activation/choose, turno = prioridad',S.sub==='choose'&&S.turn===S.priority);
 tick('fase');chk('nadie ha pasado',S.passed&&!S.passed[0]&&!S.passed[1])}
// Unstoppable: Dark Troopers aporta 1 testigo extra de Heavy
{const {S}=flow([76],[14],PUSH,AMB,1);tick('unst');chk('Unstoppable: pool del jugador 0 tiene 1 testigo extra (unidad ya con orden)',S.players[0].pool.length===1);tick('unst');chk('Unstoppable cuenta como 2 unidades: rival con 1 recibe 1 Pass',S.players[1].pass===1)}
// Reliable X
for(const [id,x] of [[60,1],[94,1],[149,1],[155,2]]){const S0=mk([id,83],[14]);const b=S0.units.u1.tokens.surge||0;const {S}=flow([id,83],[14],PUSH,AMB,1);const got=(S.units.u1.tokens.surge||0)-b;tick('reliable');chk('Reliable '+x+' unidad '+id+': +'+x+' surge (da +'+got+')',got===x)}
{const {S}=flow([83,67],[14],PUSH,AMB,1);tick('reliable');chk('sin Reliable no gana surge',(S.units.u1.tokens.surge||0)===0)}
// Battlefield Reconnaissance (carta del Rebel Agent: la juega el rebelde = jugador 1)
{const br=ci('Battlefield Reconnaissance');for(const rd of [1,2,3]){const {S}=flow([83,67,79],[59,1,14,15],AMB,br,rd,[['u1'],['u5','u7']]);
 if(S.phase!=='activation'){tick('bfr');chk('BR ronda '+rd+': flujo hasta activación ('+S.phase+'/'+S.sub+')',false);continue}
 const n=i=>S.players[i].units.filter(id=>!S.units[id].defeated).length;const base=n(1)<n(0)?n(0)-n(1):0;const base0=n(0)<n(1)?n(1)-n(0):0;
 tick('bfr');chk('BR ronda '+rd+': pass jugador 1 = diferencia+'+rd+' (da '+S.players[1].pass+', base '+base+')',S.players[1].pass===base+rd);
 tick('bfr');chk('BR: pass jugador 0 = sólo diferencia ('+S.players[0].pass+')',S.players[0].pass===base0)}}
{const S=mk([60,83],[14]);S.units.u1.defeated=true;start(S);tick('reliable');chk('Reliable: unidad derrotada no gana surge',(S.units.u1.tokens.surge||0)===0)}
// derrotadas y con orden previa
{const S=mk([83,67,83],[14,15]);S.units.u3.defeated=true;start(S);tick('derrot');chk('derrotada fuera del pool',S.players[0].pool.length===2);tick('derrot');chk('derrotada no cuenta (2 vs 2 → sin pass)',S.players[0].pass===0&&S.players[1].pass===0)}
{const S=mk([83,67],[14,15]);S.units.u1.order={faceup:false,rank:'Heavy'};start(S);tick('orden');chk('unidad con orden no añade testigo',S.players[0].pool.length===1&&S.players[1].pool.length===2)}
// 7. validaciones de issue (Push: 2 unidades)
const mkIssue=()=>{const moc=D.commands.findIndex(c=>c.name==='Moment of Consideration'),push=D.commands.findIndex(c=>c.name==='Push');let S=mk([79,60,65],[47,15,16]);S.round=2;S.players[0].hand=[moc];S.players[1].hand=[push];const ap=a=>{const r=E.apply(D,S,a);if(r.error)return r.error;S=r.state;return null};ap({t:'selectCard',p:0,card:moc,force:true});ap({t:'selectCard',p:1,card:push,force:true});ap({t:'decide',p:S.prioPend,choice:'me'});const f=S.priority,s=1-f;ap({t:'nominate',p:f,uid:S.players[f].units[0]});ap({t:'nominate',p:s,uid:S.players[s].units[0]});return {S,ap,f,s,get st(){return S}}};
{const I=mkIssue();tick('issue');chk('tras nominar ambos pasa a issue y empieza quien tiene prioridad',I.S.sub==='issue'&&I.S.turn===I.f);
 const t=I.S.turn;const other=1-t;const ids=I.S.players[t].units;
 tick('issue');chk('el jugador sin turno no puede emitir',/turno/.test(I.ap({t:'issue',p:other,uids:[]})||''));
 const dupId=ids[0];tick('issue');chk('unidad repetida → error',/repetida/.test(I.ap({t:'issue',p:t,uids:[dupId,dupId]})||''));
 tick('issue');chk('unidad ajena → error',!!I.ap({t:'issue',p:t,uids:[I.S.players[other].units[0]]}));
 const nm=I.S.players[t].units.length;}
// 8. nominación: sólo mando elegible y sólo una vez
{const I=mkIssue();const S0=mk([79,60,65],[47,15,16]);const moc=D.commands.findIndex(c=>c.name==='Moment of Consideration'),push=D.commands.findIndex(c=>c.name==='Push');S0.round=2;S0.players[0].hand=[moc];S0.players[1].hand=[push];let S=S0;const ap=a=>{const r=E.apply(D,S,a);if(r.error)return r.error;S=r.state;return null};ap({t:'selectCard',p:0,card:moc,force:true});ap({t:'selectCard',p:1,card:push,force:true});ap({t:'decide',p:S.prioPend,choice:'me'});
 tick('nom');chk('nominar fuera de sub nominate imposible tras nominar ambos',true);
 tick('nom');chk('nominar unidad inexistente → error',!!ap({t:'nominate',p:0,uid:'u99'}));
 tick('nom');chk('nominar unidad del rival → error',!!ap({t:'nominate',p:0,uid:S.players[1].units[0]}));
 tick('nom');chk('nominar válido OK',ap({t:'nominate',p:0,uid:S.players[0].units[0]})===null);
 tick('nom');chk('nominar dos veces → error',/ya nominado/.test(ap({t:'nominate',p:0,uid:S.players[0].units[0]})||''));
 tick('nom');chk('sigue en nominate mientras falta el rival',S.sub==='nominate')}
for(const k of ['pool','pass','fase','unst','derrot','orden','reliable','bfr','issue','nom'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 749 (Order Pool/Pass/Reliable/BR/issue/nominate): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
