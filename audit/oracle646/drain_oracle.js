// ORÁCULO 646: Force Drain (464): tras tirar 3 dados negros, el enemigo Panicked gana 1 Veneno y el usuario quita 1 Herida; Suppressed pero no Panicked gana 1 Inmovilización. Suppressed = Coraje propio+cbonus; Panicked = 2× Coraje incl. Commander a Range 3 (reglamento: el Commander solo vale al comprobar el Pánico).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js'),CC=require(J+'cardcmd.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=D.upgrades.findIndex(u=>u.name==='Force Drain');
function run(o){const S=E.newGame(D,[{faction:'Empire',units:[{id:92,upgrades:[UP]}],hand:[]},{faction:'Rebel',units:[{id:o.def||47,upgrades:[]}].concat(o.cmd?[{id:9,upgrades:[]}]:[]),hand:[]}],777);
 const ks=Object.keys(S.units);const a=ks[0],b=ks[1],c=o.cmd?ks[2]:null;[a,b].forEach(i=>S.units[i].deployed=true);S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[b].minis.forEach((m,i)=>{m.x=32;m.y=30+i*2;m.ang=0});
 if(c){S.units[c].deployed=true;S.units[c].minis.forEach((m,i)=>{m.x=o.cx||40;m.y=30+i*2;m.ang=0})}
 S.units[b].tokens.suppression=o.s0||0;if(o.cb)S.units[b].cbonus=o.cb;if(o.wound){const m=S.units[a].minis.find(x=>!x.dead);m.wounds=1}
 S.round=1;const ev=[];const X={rnd:()=>o.r};const pd={p:0,data:{uid:a,name:'Force Drain',ef:'drain'}};
 CF.effects.upAct(D,S,X,pd,{uids:[b]},ev);
 return{sup:S.units[b].tokens.suppression||0,pois:S.units[b].tokens.poison||0,imm:S.units[b].tokens.immobilize||0,wd:S.units[a].minis.find(x=>!x.dead).wounds||0}}
const cases=[
 ['Rebel Troopers (Coraje 1), 0 fichas y 3 dados fallan: 0 fichas → ni Suppressed ni Panicked',{r:0.9,s0:0},{sup:0,pois:0,imm:0}],
 ['1 ficha final = Coraje 1: Suppressed (no Panicked) → +1 Inmovilización',{r:0.9,s0:1},{sup:1,pois:0,imm:1}],
 ['2 fichas = 2×Coraje: Panicked → +1 Veneno y el usuario quita 1 Herida',{r:0.9,s0:2,wound:1},{sup:2,pois:1,imm:0,wd:0}],
 ['3 impactos (0.1) con 0 fichas: gana 3 → Panicked → Veneno y Herida quitada',{r:0.1,s0:0,wound:1},{sup:3,pois:1,imm:0,wd:0}],
 ['1 impacto (rnd 0.3 = r=2 hit... 3 dados = 3 hits): 3 dados con rnd 0.2 → 3 impactos',{r:0.2,s0:0},{sup:3}],
 ['Críticos no cuentan (rnd 0.4 → r=3 crit): 0 fichas',{r:0.4,s0:0},{sup:0}],
 ['Coraje 1 + cbonus 1 (Coraje efectivo 2): 1 ficha NO es Suppressed → sin Inmovilización',{r:0.9,s0:1,cb:1},{sup:1,pois:0,imm:0}],
 ['Coraje 1 + cbonus 1: 2 fichas = Coraje efectivo → Suppressed → Inmovilización',{r:0.9,s0:2,cb:1},{sup:2,pois:0,imm:1}],
 ['Coraje 1 + cbonus 1: 4 fichas = 2×2 → Panicked → Veneno',{r:0.9,s0:4,cb:1},{sup:4,pois:1,imm:0}],
 ['Commander Luke (Coraje 2) a ~9: el Coraje del Commander solo vale para el Pánico; 1 ficha = Coraje propio 1 → Suppressed → Inmovilización',{r:0.9,s0:1,cmd:1},{sup:1,pois:0,imm:1}],
 ['Commander Luke a ~9: 2 fichas (< 2×Coraje de Luke = 4, no Panicked) → Suppressed → Inmovilización',{r:0.9,s0:2,cmd:1},{sup:2,pois:0,imm:1}],
 ['Commander Luke a ~9: 3 fichas (< 4) tampoco Panicked: Coraje 1 propio pero Luke lo evita → Inmovilización, sin Veneno',{r:0.9,s0:3,cmd:1},{sup:3,pois:0,imm:1}],
 ['Commander Luke a ~9: 4 fichas = 2×2 → Panicked → Veneno',{r:0.9,s0:4,cmd:1},{sup:4,pois:1,imm:0}],
 ['Commander Luke a >Range 3 (~50): vale el Coraje propio 1 → 1 ficha Suppressed → Inmovilización',{r:0.9,s0:1,cmd:1,cx:90},{sup:1,pois:0,imm:1}]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),ok)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===14);
console.log('ORÁCULO 646 (Force Drain: Suppressed/Panicked): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: dados cíclicos X.rnd (r<3 impacto), Force Drain sobre unidad sin Coraje, efecto Annul, Veneno vs Inmovilización con Immune, coste de agotar la carta.');
