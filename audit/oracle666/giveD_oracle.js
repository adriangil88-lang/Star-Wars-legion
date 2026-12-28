// ORÁCULO 666: ganancia de Supresión de cartas de mando tras un ataque (afterAttack: Fear, Surprise, Intimidation de Count Dooku) sin que give.D se haya fijado antes (primera acción de la partida / otra ruta). Esperado calculado fuera: el enemigo atacado gana exactamente 2 Supresión (si no es Vehículo/Coraje «-»/noSupp) y no hay excepción.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FSI=D.commands.findIndex(c=>c.name==='Fear, Surprise, Intimidation');
function run(o){const S=E.newGame(D,[{faction:'Separatist',units:[{id:165}],hand:[FSI]},{faction:'Rebel',units:[{id:o.tid||47}],hand:[]}],5);
 const[a]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=FSI;S.units[a].order={rank:'Commander',faceup:true};
 S.units[t].cbonus=0;if(o.cr){S.cmdRound=o.cr}
 CX.setD(D);const ev=[];let err=null;try{CC.afterAttack(D,S,{rnd:()=>0.5},0,a,t,{ranged:false,wounds:1,hits:1},ev)}catch(e){err=e.message}
 return{sup:S.units[t].tokens.suppression||0,err}}
const cases=[['Dooku ataca: el enemigo gana 2 Supresión sin give.D previo',{},2],['Objetivo Vehículo (Chewbacca 14... AT-RT 67): no gana Supresión',{tid:67},0]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);chk(nm+': esperado '+ex+' motor '+x.sup+(x.err?' ERR '+x.err:''),!x.err&&x.sup===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===2);
console.log('ORÁCULO 666 (give.D): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: condiciones de Dooku (qué ataque), otras rutas de give sin give.D (Out of the Shadows).');
