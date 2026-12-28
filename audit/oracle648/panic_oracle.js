// ORÁCULO 647: estado Suppressed/Panicked (CardCmd.sState, Mission.panicked). Reglamento: Suppressed = fichas ≥ Coraje PROPIO (+bonos); el Coraje de un Commander aliado a Range 3 solo se usa al comprobar el Pánico (Panicked = fichas ≥ 2× Coraje; con Commander de Coraje mayor se usa ese; Commander con Coraje nulo → nunca Panic).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),M=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const fac=o.fac||'Republic',ef=fac==='Republic'?'Separatist':'Rebel';const S=E.newGame(D,[{faction:ef,units:[{id:ef==='Rebel'?9:186,upgrades:[]}],hand:[]},{faction:fac,units:[{id:o.def,upgrades:[]}].concat(o.cmd?[{id:o.cmd,upgrades:[]}]:[]),hand:[]}],777);
 const ks=Object.keys(S.units);const b=ks[1],c=o.cmd?ks[2]:null;[ks[0],b].forEach(i=>S.units[i].deployed=true);S.units[ks[0]].minis.forEach((m,i)=>{m.x=100;m.y=30+i*2;m.ang=0});S.units[b].minis.forEach((m,i)=>{m.x=32;m.y=30+i*2;m.ang=0});
 if(c){S.units[c].deployed=true;S.units[c].minis.forEach((m,i)=>{m.x=o.cx||40;m.y=30+i*2;m.ang=0});if(o.cdead)S.units[c].defeated=true;if(o.cmdTok)S.units[c].cmdTok=true}
 S.units[b].tokens.suppression=o.t;S.round=1;const st=CC.sState(D,S,b);return{sup:st.sup,pan:st.pan,mp:M.panicked(D,S.units[b],S)}}
const CL=244,JK=121,OB=126,PY=114,WP=118;
const cases=[
 ['Control sin Commander: Clone Troopers (Coraje 1), 2 fichas Panicked',{def:CL,t:2},{sup:true,pan:true}],
 ['Jedi Knight (Command Vehicle 2, Coraje nulo) a ~9: 3 fichas → no Panicked (Coraje 2)',{def:CL,cmd:JK,t:3},{sup:true,pan:false}],
 ['Jedi Knight a ~9: 4 fichas = 2×2 → Panicked',{def:CL,cmd:JK,t:4},{sup:true,pan:true}],
 ['Obi-Wan (Command Vehicle 3) a ~9: 5 fichas → no Panicked',{def:CL,cmd:OB,t:5},{sup:true,pan:false}],
 ['Obi-Wan a ~9: 6 fichas = 2×3 → Panicked',{def:CL,cmd:OB,t:6},{sup:true,pan:true}],
 ['Jedi Knight a >Range 3 (cx 90): 2 fichas Panicked',{def:CL,cmd:JK,cx:90,t:2},{sup:true,pan:true}],
 ['Jedi Knight a ~20 (>Range 3 = 18): 2 fichas Panicked',{def:CL,cmd:JK,cx:52,t:2},{sup:true,pan:true}],
 ['Jedi Knight a ~16 (<Range 3): 3 fichas no Panicked',{def:CL,cmd:JK,cx:48,t:3},{sup:true,pan:false}],
 ['Jedi Knight derrotado: 2 fichas Panicked',{def:CL,cmd:JK,cdead:1,t:2},{sup:true,pan:true}],
 ['Pyke 114 (Self-Preservation, Afiliación Pyke) con Jedi Knight (sin Afiliación): ignora su Coraje → 2 fichas Panicked',{def:PY,cmd:JK,t:2},{sup:true,pan:true}],
 ['Cassian Andor (Field Commander) CON token de Commander, Rebel Troopers 47, a ~9: Coraje 2 → 3 fichas no Panicked',{fac:'Rebel',def:47,cmd:44,cmdTok:1,t:3},{sup:true,pan:false}],
 ['Cassian con token: 4 fichas = 2×2 → Panicked',{fac:'Rebel',def:47,cmd:44,cmdTok:1,t:4},{sup:true,pan:true}],
 ['Cassian SIN token de Commander: no es Commander → 2 fichas Panicked',{fac:'Rebel',def:47,cmd:44,t:2},{sup:true,pan:true}]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;if(x.mp!==x.pan)ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),ok)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===13);
console.log('ORÁCULO 648 (Panic: Command Vehicle X, Field Commander, Self-Preservation): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Self-Preservation con Afiliaciones ambas nulas (Weequay 118 + Jedi Knight cuentan como misma Afiliación), Command Vehicle con distinta Facción/Afiliación (Commander de Coraje nulo = nunca Panic), Disgraced/Inspiring Presence/Imperial Remnant alcances, Daring Rescue, Ohnaka Gang.');
