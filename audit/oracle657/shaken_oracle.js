// ORÁCULO 657: Battle-Shaken (Tours): tras el Rally, si la unidad tiene MÁS fichas de Supresión que su Coraje (carta+Tours+cbonus), sufre 1 Herida.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const e={id:103,tours:{shaken:o.shaken===0?0:1,kw:[],comm:[],res:0,wt:0,cour:o.cour||0}};
 const S=E.newGame(D,[{faction:'Empire',units:[e,{id:103}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],11);
 const[u]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[u].minis.forEach((x,k)=>{x.x=10;x.y=10+k*1.4;x.ang=0});S.units[S.players[0].units[1]].minis.forEach((x,k)=>{x.x=20;x.y=10+k*1.4;x.ang=0});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=10+k*1.4;x.ang=0});
 S.units[u].tokens.suppression=o.t;if(o.cb)S.units[u].cbonus=o.cb;S.units[u].order={rank:'Corps',faceup:true};
 S.phase='activation';S.turn=0;S.sub='choose';S.round=2;S.lastPass=[false,false];
 const w0=S.units[u].minis.reduce((a,m)=>a+(m.wounds||0)+(m.dead?9:0),0);
 const r=E.apply(D,S,{t:'activate',p:0,uid:u});if(r.error)return 'ERR '+r.error;
 const sh=r.events.some(x=>x.up==='Battle-Shaken');return sh}
// Stormtroopers: Coraje 1, 4 minis. Con 12 fichas el Rally (12 dados) no baja a ≤ Coraje salvo cbonus alto
const cases=[
 ['12 fichas, Coraje 1: tras Rally > Coraje → Shaken',{t:12},true],
 ['Sin Battle-Shaken en Tours: no sufre',{t:12,shaken:0},false],
 ['12 fichas con Coraje 1+cbonus 20: nunca > Coraje → no sufre',{t:12,cb:20},false],
 ['12 fichas con Tours Coraje +20: no sufre',{t:12,cour:20},false],
 ['0 fichas: no sufre',{t:0},false]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message;if(process.env.DBG)console.log(er.stack)}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 657 (Battle-Shaken con Coraje efectivo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Battle-Shaken para Vehicle/unidad de 1 miniatura (herida al inicio de la 1ª Activation Phase), dados exactos del Rally.');
