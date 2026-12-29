// ORÁCULO 763 (Fase Final: excepciones al retirar Supresión: Endurance, Tempest Force, Bright Tree/Ewoks, Cache/keepTok/keepSupp)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const end=S=>{E.endPhase3(S,D,[])};
// Empire: u1 (103 Stormtroopers), u2 (Imperial Officer rank Commander) ; Rebel: u3, u4
const offc=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&/Officer/.test(u.name));
const mk=(o)=>{o=o||{};const S=E.newGame(D,[{faction:'Empire',units:[{id:o.u1||103,upgrades:o.up||[]},{id:offc,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:o.r1||47,upgrades:[]},{id:47,upgrades:[]}],hand:[]}],5,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=20+i*0.5;m.y=18;m.ang=0});S.units.u2.minis.forEach((m,i)=>{m.x=20+(o.dist||5)+i;m.y=18;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=60+i;m.y=30;m.ang=0});S.units.u4.minis.forEach((m,i)=>{m.x=60+i;m.y=5;m.ang=0});
 if(o.bf)S.players[o.bfp===undefined?0:o.bfp].bf=o.bf;for(const k in S.units)S.units[k].tokens.suppression=3;if(o.mod)o.mod(S);return S};
const sup=(S,k)=>S.units[k||'u1'].tokens.suppression;
// 0. base: -1 a todas
{const S=mk();end(S);tick('base');chk('base: 3 → 2 en todas ('+Object.keys(S.units).map(k=>sup(S,k))+')',Object.keys(S.units).every(k=>sup(S,k)===2))}
// 1. Endurance: -1 adicional (mín. 0)
for(const s0 of [0,1,3]){const S=mk({up:[399],mod:S=>{S.units.u1.tokens.suppression=s0}});end(S);const want=Math.max(0,s0-2);tick('end');chk('Endurance con '+s0+' fichas → '+want+' (da '+sup(S)+')',sup(S)===want);tick('end');chk('Endurance no afecta a otras unidades',sup(S,'u2')===2)}
// 2. Tempest Force (Empire jugador 0): sin Comms y sin Commander aliado a Range 3 → no retira; con Commander cerca, sí; con Comms, sí
for(const [dist,up,want,nm] of [[40,[],3,'sin Commander cerca ni Comms'],[10,[],2,'Commander a ~10 in'],[40,[383],2,'con Comms Relay'],[17,[],2,'Commander a 15 in (Range 3)'],[22,[],3,'Commander a >18 in']]){const S=mk({bf:'tempest',dist,up});end(S);tick('tmp');chk('Tempest: '+nm+' → '+want+' (da '+sup(S)+')',sup(S)===want)}
{const S=mk({bf:'tempest',dist:40});end(S);tick('tmp');chk('Tempest no afecta a las unidades del rival',sup(S,'u3')===2&&sup(S,'u4')===2)}
// 3. Bright Tree (Rebel): Ewoks (41 Skirmishers, 12 Slingers, 56 Wicket, 32 Logray) retiran 1 menos (0); el resto 1
for(const [id,want] of [[41,3],[12,3],[56,3],[32,3],[47,2]]){const S=E.newGame(D,[{faction:'Rebel',units:[{id,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],5,{});for(const k in S.units){S.units[k].deployed=true;S.units[k].tokens.suppression=3}S.players[0].bf='brighttree';end(S);tick('bt');chk('Bright Tree: '+D.units[id].name+' → '+want+' (da '+sup(S)+')',sup(S)===want)}
// 4. Cache / keepTok / keepSupp (conservan fichas / supresión)
{const S=mk({mod:S=>{S.units.u1.tokens.aim=2;S.units.u1.cache={aim:1}}});end(S);tick('cache');chk('Cache conserva 1 Aim ('+S.units.u1.tokens.aim+')',S.units.u1.tokens.aim===1)}
{const S=mk({mod:S=>{S.units.u1.tokens.dodge=2;S.units.u1.keepTok={dodge:1}}});end(S);tick('cache');chk('keepTok conserva 1 Dodge ('+S.units.u1.tokens.dodge+')',S.units.u1.tokens.dodge===1&&!S.units.u1.keepTok)}
{const S=mk({mod:S=>{S.units.u1.keepSupp=true}});end(S);tick('cache');chk('keepSupp: no retira Supresión ('+sup(S)+')',sup(S)===3&&S.units.u1.keepSupp===undefined)}
for(const k of ['base','end','tmp','bt','cache'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 763 (Fase Final: excepciones): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
