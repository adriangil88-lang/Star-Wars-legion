// ORÁCULO 764 (Fase Final: In the Trenches, Recon Division (Observation y LOS), Veteran Clone Pilot/Protector)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const end=S=>{E.endPhase3(S,D,[])};
const TRENCH=D.commands.findIndex(c=>c.name==='In the Trenches');
const mk=(o)=>{o=o||{};const S=E.newGame(D,[{faction:'Empire',units:[{id:o.u1||60,upgrades:o.up||[]},{id:o.u2||60,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:47,upgrades:[]}],hand:[]}],5,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=20+i*0.3;m.y=18;m.ang=0});S.units.u2.minis.forEach((m,i)=>{m.x=20+i*0.3;m.y=26;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=40+i*.5;m.y=18;m.ang=0});S.units.u4.minis.forEach((m,i)=>{m.x=40+i*.5;m.y=26;m.ang=0});if(o.mod)o.mod(S);return S};
const sup=(S,k)=>S.units[k||'u1'].tokens.suppression;
// 1. In the Trenches (carta jugada en la ronda): Troopers aliados que Contestan un POI quitan 1 Supresión adicional
const poi=S=>{S.mission={name:'tp:TEST',poi:[{id:'p1',type:'Objective',x:20,y:18}]}};
for(const [nm,played,x,s0,want] of [['Contesta POI y carta jugada',TRENCH,20,3,1],['no Contesta (lejos)',TRENCH,40,3,2],['sin la carta',null,20,3,2],['Contesta con 1 ficha: no baja de 0',TRENCH,20,1,0]]){
 const S=mk({mod:S=>{poi(S);S.players[0].played=played;S.units.u1.minis.forEach((m,i)=>{m.x=x+i*0.3;m.y=18});S.units.u1.tokens.suppression=s0}});end(S);tick('tr');chk('In the Trenches: '+nm+' ('+s0+' fichas) → '+want+' (da '+sup(S)+')',sup(S)===want)}
{const S=mk({mod:S=>{poi(S);S.players[0].played=TRENCH;S.units.u2.tokens.suppression=3}});end(S);tick('tr');chk('In the Trenches: unidad aliada que no Contesta pierde sólo 1 ('+sup(S,'u2')+')',sup(S,'u2')===2)}
{const S=mk({mod:S=>{poi(S);S.players[0].played=TRENCH;S.units.u3.minis.forEach((m,i)=>{m.x=20+i*0.3;m.y=18});S.units.u3.tokens.suppression=3}});end(S);tick('tr');chk('In the Trenches no beneficia a las unidades del rival ('+sup(S,'u3')+')',sup(S,'u3')===2)}
{const S=mk({u1:83,mod:S=>{poi(S);S.players[0].played=TRENCH;S.units.u1.tokens.suppression=3}});end(S);tick('tr');chk('In the Trenches: un Vehículo que Contesta NO es Trooper → sólo 1 ('+sup(S)+')',sup(S)===2)}
// 2. Recon Division: el enemigo con Observation y LOS a una unidad del jugador de la carta no retira sus fichas de Observation
const recon=(o)=>mk(Object.assign({mod:S=>{S.cmdRound=[{recon:true,p:0}];S.units.u3.tokens.observation=2;S.units.u1.tokens.observation=2;S.units.u4.tokens.observation=0;if(o&&o.wall)S.terrain=[{id:'W',poi:undefined,poly:[[29,5],[31,5],[31,30],[29,30]],h:12,type:'area',mv:'impassable',cover:'heavy'}];if(o&&o.mod)o.mod(S)}},{}));
{let S=recon();end(S);tick('rc');chk('Recon Division: enemigo con LOS conserva Observation ('+S.units.u3.tokens.observation+')',S.units.u3.tokens.observation===2);tick('rc');chk('Recon Division: las propias fichas de Observation se retiran',S.units.u1.tokens.observation===0)
 S=recon({wall:true});end(S);tick('rc');chk('Recon Division: sin LOS (muro) pierde Observation ('+S.units.u3.tokens.observation+')',S.units.u3.tokens.observation===0)
 S=recon({mod:S=>{S.cmdRound=[]}});end(S);tick('rc');chk('sin Recon Division se retira normalmente',S.units.u3.tokens.observation===0)
 S=recon({mod:S=>{S.units.u3.tokens.observation=0;S.units.u3.tokens.aim=2}});end(S);tick('rc');chk('Recon Division: sólo retiene Observation, no Aim',S.units.u3.tokens.aim===0)
 S=recon({mod:S=>{S.cmdRound=[{recon:true,p:1}]}});end(S);tick('rc');chk('Recon Division del rival: Observation propia (jugador 0) se conserva si el rival tiene LOS ('+S.units.u1.tokens.observation+')',S.units.u1.tokens.observation===2&&S.units.u3.tokens.observation===0)}
// 3. Veteran Clone Pilot / Protector: se enderezan (upx 'x' → se borra) en la Fase Final
for(const nm of ['Veteran Clone Pilot','Protector']){const id=D.upgrades.findIndex(u=>u.name===nm);if(id<0)continue;const S=mk({mod:S=>{S.units.u1.upgrades=[id];S.units.u1.upx={[nm]:'x'}}});end(S);tick('vp');chk(nm+': se endereza en la Fase Final ('+JSON.stringify(S.units.u1.upx)+')',!(S.units.u1.upx&&S.units.u1.upx[nm]==='x'))}
for(const k of ['tr','rc','vp'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 764 (Fase Final: Trenches/Recon/enderezar): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
