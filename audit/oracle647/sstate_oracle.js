// ORÁCULO 647: estado Suppressed/Panicked (CardCmd.sState, Mission.panicked). Reglamento: Suppressed = fichas ≥ Coraje PROPIO (+bonos); el Coraje de un Commander aliado a Range 3 solo se usa al comprobar el Pánico (Panicked = fichas ≥ 2× Coraje; con Commander de Coraje mayor se usa ese; Commander con Coraje nulo → nunca Panic).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),M=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const S=E.newGame(D,[{faction:'Empire',units:[{id:92,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]}].concat(o.cmd?[{id:o.cmd,upgrades:[]}]:[]),hand:[]}],777);
 const ks=Object.keys(S.units);const b=ks[1],c=o.cmd?ks[2]:null;[ks[0],b].forEach(i=>S.units[i].deployed=true);S.units[ks[0]].minis.forEach((m,i)=>{m.x=60;m.y=30+i*2;m.ang=0});S.units[b].minis.forEach((m,i)=>{m.x=32;m.y=30+i*2;m.ang=0});
 if(c){S.units[c].deployed=true;S.units[c].minis.forEach((m,i)=>{m.x=o.cx||40;m.y=30+i*2;m.ang=0});if(o.cdead)S.units[c].defeated=true}
 S.units[b].tokens.suppression=o.t;if(o.cb)S.units[b].cbonus=o.cb;S.round=1;const st=CC.sState(D,S,b);return{sup:st.sup,pan:st.pan,mp:M.panicked(D,S.units[b],S)}}
const L=9;
const cases=[
 ['Rebel Troopers (Coraje 1), 0 fichas: ni Suppressed ni Panicked',{t:0},{sup:false,pan:false}],
 ['1 ficha = Coraje: Suppressed',{t:1},{sup:true,pan:false}],
 ['2 fichas = 2×Coraje: Panicked',{t:2},{sup:true,pan:true}],
 ['cbonus 1 (Coraje 2): 1 ficha no Suppressed',{t:1,cb:1},{sup:false,pan:false}],
 ['cbonus 1: 2 fichas Suppressed no Panicked',{t:2,cb:1},{sup:true,pan:false}],
 ['cbonus 1: 4 fichas Panicked',{t:4,cb:1},{sup:true,pan:true}],
 ['Luke (Commander, Coraje 2) a ~9: 1 ficha → Suppressed (Coraje propio 1), no Panicked',{t:1,cmd:L},{sup:true,pan:false}],
 ['Luke a ~9: 3 ficha (< 2×2) → Suppressed, no Panicked (ejemplo del reglamento)',{t:3,cmd:L},{sup:true,pan:false}],
 ['Luke a ~9: 4 fichas = 2×2 → Panicked',{t:4,cmd:L},{sup:true,pan:true}],
 ['Luke a >Range 3 (~58): vale Coraje propio: 2 fichas Panicked',{t:2,cmd:L,cx:90},{sup:true,pan:true}],
 ['Luke derrotado: Coraje propio: 2 fichas Panicked',{t:2,cmd:L,cdead:1},{sup:true,pan:true}],
 ['Commander con Coraje nulo (Darth Vader 74) a ~9: nunca Panic, pero 1 ficha Suppressed',{t:5,cmd:74},{sup:true,pan:false}]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;if(x.mp!==x.pan)ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),ok)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===12);
console.log('ORÁCULO 647 (sState Suppressed/Panicked con Commander y cbonus): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Daring Rescue (+1 Coraje: ¿cuenta para Suppressed?), Command Vehicle X/Field Commander con Suppressed, Self-Preservation, Enraged/courDash en sState, Disgraced/Inspiring Presence alcances.');
