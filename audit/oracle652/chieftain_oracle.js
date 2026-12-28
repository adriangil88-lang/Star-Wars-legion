// ORÁCULO 652: War Grove Wookiee Chieftain (499): «al inicio de la Fase de Mando, si esta unidad está Suppressed, gana 1 Aim y 1 Dodge». Suppressed = fichas ≥ Coraje propio (+Tours +cbonus); el Coraje de un Commander no cuenta.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=D.upgrades.findIndex(u=>u.name==='War Grove Wookiee Chieftain');
function run(o){const e={id:40,upgrades:o.noup?[]:[UP]};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[e].concat(o.cmd?[{id:9,upgrades:[]}]:[]),hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]}],hand:[]}],777);
 const ks=Object.keys(S.units);const a=ks[0];S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=30+i;m.y=30;m.ang=0});
 if(o.cmd){const c=ks[1];S.units[c].deployed=true;S.units[c].minis.forEach((m,i)=>{m.x=38;m.y=30+i*2;m.ang=0})}
 S.units[a].tokens.suppression=o.t;if(o.cb)S.units[a].cbonus=o.cb;S.round=1;S.phase='activation';const ev=[];
 E.startCommand(S,D,ev);return{aim:S.units[a].tokens.aim||0,dodge:S.units[a].tokens.dodge||0}}
const cases=[
 ['Wookiee Warriors (Coraje 2) con 2 fichas: Suppressed → +1 Aim y +1 Dodge',{t:2},{aim:1,dodge:1}],
 ['1 ficha (< Coraje 2): no Suppressed → nada',{t:1},{aim:0,dodge:0}],
 ['0 fichas: nada',{t:0},{aim:0,dodge:0}],
 ['Sin la mejora: 2 fichas no dan nada',{t:2,noup:1},{aim:0,dodge:0}],
 ['Tours Coraje +1 (Coraje 3): 2 fichas no Suppressed → nada',{t:2,cour:1},{aim:0,dodge:0}],
 ['Tours Coraje +1: 3 fichas → Suppressed → +1/+1',{t:3,cour:1},{aim:1,dodge:1}],
 ['cbonus +1 (Coraje 3): 2 fichas → nada',{t:2,cb:1},{aim:0,dodge:0}],
 ['Luke (Commander Coraje 2) cerca no cambia Suppressed (Coraje propio 2): 2 fichas → +1/+1',{t:2,cmd:1},{aim:1,dodge:1}],
 ['Mucha Supresión (5, Panicked): también Suppressed → +1/+1 (una vez)',{t:5},{aim:1,dodge:1}]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x={err:er.message}}chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),x.aim===ex.aim&&x.dodge===ex.dodge)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 652 (War Grove Wookiee Chieftain: Suppressed al inicio de la Fase de Mando): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: restricción Wookiee War Grove (solo base Wookiee Warriors), Coraje «-», efecto con Enraged, si startCommand se invoca también en la Ronda 1.');
