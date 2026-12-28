// ORÁCULO 688: enderezado de mejoras y Burst Of Speed. (1) Acción Recover: las cartas AGOTADAS ('x', exhaust) se enderezan, las GASTADAS ('X', expend) no. (2) Fase Final (E.endPhase3): Veteran Clone Pilot y Protector agotados se enderezan (gastados no); Burst Of Speed: la unidad gana EXACTAMENTE 1 Inmovilización y pierde speedRound/burst; sin burst (velocidad de otra fuente) no gana nada; una unidad derrotada tampoco.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function mk(ups,id){const S=E.newGame(D,[{faction:'Rebel',units:[{id:id||47,upgrades:ups.map(UP)},{id:22}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 const[a,b]=S.players[0].units;for(const k of Object.keys(S.units))S.units[k].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[b].minis.forEach((m,i)=>{m.x=40;m.y=30+i*2;m.ang=0});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=100+i*2;m.ang=0});
 S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];return{S,a,b}}
// (1) Recover
{tick('Q');const{S,a}=mk(['Force Agility','Beskad Duelist']);S.units[a].upx={'Force Agility':'X','Beskad Duelist':'x'};S.sub='acting';S.cur={uid:a,actions:2,done:[]};
 const r=E.apply(D,S,{t:'recover',p:0,uid:a});const u=(r.state||S).units[a];
 chk('Recover: agotada (x) se endereza, gastada (X) NO: '+JSON.stringify(u.upx)+(r.error?' ERR '+r.error:''),!r.error&&u.upx&&u.upx['Force Agility']==='X'&&u.upx['Beskad Duelist']===undefined)}
// (2) Fase Final
function endp(S){const ev=[];let err=null;try{E.endPhase3(S,D,ev)}catch(e){err=e.message}return err}
{tick('Q');const{S,a}=mk([]);S.units[a].speedRound=3;S.units[a].burst=true;const err=endp(S);const u=S.units[a];
 chk('Burst Of Speed: +1 Inmovilización exacta y se borra burst/speedRound: '+(u.tokens.immobilize||0)+' '+u.burst+' '+u.speedRound+(err?' ERR '+err:''),!err&&(u.tokens.immobilize||0)===1&&!u.burst&&u.speedRound===undefined)}
{tick('Q');const{S,a}=mk([]);S.units[a].speedRound=3;const err=endp(S);const u=S.units[a];
 chk('speedRound sin burst: 0 Inmovilización: '+(u.tokens.immobilize||0)+(err?' ERR '+err:''),!err&&(u.tokens.immobilize||0)===0)}
{tick('Q');const{S,a}=mk([]);S.units[a].speedRound=3;S.units[a].burst=true;S.units[a].defeated=true;const err=endp(S);const u=S.units[a];
 chk('Burst en unidad derrotada: 0 Inmovilización: '+(u.tokens.immobilize||0)+(err?' ERR '+err:''),!err&&(u.tokens.immobilize||0)===0)}
{tick('Q');const{S,a,b}=mk([]);S.units[a].speedRound=3;S.units[a].burst=true;const err=endp(S);
 chk('Burst solo afecta a su unidad (otras 0): '+(S.units[b].tokens.immobilize||0),!err&&(S.units[b].tokens.immobilize||0)===0)}
// Veteran Clone Pilot / Protector en Fase Final
for(const nm of ['Veteran Clone Pilot','Protector']){tick('Q');const{S,a}=mk([nm]);S.units[a].upx={[nm]:'x'};const err=endp(S);const u=S.units[a];
 chk(nm+' agotada: se endereza en la Fase Final: '+JSON.stringify(u.upx)+(err?' ERR '+err:''),!err&&(!u.upx||u.upx[nm]===undefined))
 tick('Q');const m2=mk([nm]);m2.S.units[m2.a].upx={[nm]:'X'};const e2=endp(m2.S);const u2=m2.S.units[m2.a];
 chk(nm+' gastada: NO se endereza: '+JSON.stringify(u2.upx)+(e2?' ERR '+e2:''),!e2&&u2.upx&&u2.upx[nm]==='X')}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 688 (Recover y Fase Final): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,400)));
console.log('UNVERIFIED: no hay enderezado genérico de cartas agotadas en la Fase Final (solo por Recover y excepciones: Veteran Clone Pilot/Protector); falta contrastarlo con el reglamento físico (no hay fuente en data/rules.json).');
