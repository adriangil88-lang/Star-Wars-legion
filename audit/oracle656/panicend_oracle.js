// ORÁCULO 656: unidad Panicked que no hizo acciones por Pánico: al final de su Activation quita fichas de Supresión iguales a SU Coraje efectivo (carta + Tours + cbonus; el Coraje de Commander solo cuenta para comprobar el Pánico).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const e={id:103};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Empire',units:[e],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],3);
 const[u]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[u].minis.forEach((x,k)=>{x.x=10;x.y=10+k*1.4;x.ang=0});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=10+k*1.4;x.ang=0});
 S.units[u].tokens.suppression=o.t;if(o.cb)S.units[u].cbonus=o.cb;
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:u,actions:0,done:[],panicked:!!o.pan};
 const r=E.apply(D,S,{t:'endActivation',p:0});if(r.error)return 'ERR '+r.error;return r.state.units[u].tokens.suppression}
// Stormtroopers: Coraje 1. Se compara con la misma situación sin Pánico (el fin de Ronda puede quitar fichas por otras vías): la diferencia = fichas quitadas por Pánico.
const cases=[
 ['Coraje 1, 5 fichas: Pánico quita 1',{t:5},1],
 ['Coraje 1+Tours 1 = 2, 5 fichas: quita 2',{t:5,cour:1},2],
 ['Coraje 1+cbonus 2 = 3, 7 fichas: quita 3',{t:7,cb:2},3],
 ['Coraje 1+cbonus 1+Tours 1 = 3, 7 fichas: quita 3',{t:7,cb:1,cour:1},3],
 ['Coraje 1+cbonus 5 = 6, 7 fichas: quita 6',{t:7,cb:5},6]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{const a=run(Object.assign({pan:0},o)),b=run(Object.assign({pan:1},o));x=a-b;}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 656 (Panicked: fichas quitadas = Coraje efectivo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Battle-Shaken (Tours) tras Rally con Coraje efectivo (doRally, corregido por lectura), Panic por Commander cercano, unidad con Coraje «-».');
