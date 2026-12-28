// ORÁCULO 664: Annul con noSupp: una unidad que «no puede ser Suprimida» no puede pagar el coste de Annul (ganar Supresión), no es candidata; Inquisitorius Training (sin coste) sigue pudiendo. // (plantilla 653) Annul (254) e Inquisitorius Training (400): candidatos que pueden cancelar una mejora de Fuerza (Attack.annulCands). Annul: unidad enemiga a Range 2 (12") del que usa la mejora de Fuerza (no Annul) y NO Suppressed (fichas < Coraje propio+Tours+cbonus). Inquisitorius Training: enemigo a Range 1 (6"), sin condición de Supresión.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const AN=D.upgrades.findIndex(u=>u.name==='Annul'),IT=D.upgrades.findIndex(u=>u.name==='Inquisitorius Training');
function run(o){const e={id:92,upgrades:o.ups};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:9,upgrades:[]}],hand:[]},{faction:'Empire',units:[e],hand:[]}],777);
 const ks=Object.keys(S.units);const u=ks[0],h=ks[1];[u,h].forEach(i=>S.units[i].deployed=true);S.units[u].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[h].minis.forEach((m,i)=>{m.x=30+(o.d||8);m.y=30+i*2;m.ang=0});
 S.units[h].tokens.suppression=o.t||0;if(o.cb)S.units[h].cbonus=o.cb;if(o.dead)S.units[h].defeated=true;if(o.same){S.units[h].owner=0}if(o.cr){S.cmdRound=o.cr;S.units[h].order={rank:'Corps',faceup:true}}S.round=1;
 return At.annulCands(D,S,u,o.up||'Burst Of Speed').includes(h)}
const A=[AN],I=[IT];
const cases=[
 ['Control: Annul a ~8 sin Supresión y sin noSupp: puede cancelar',{ups:A,d:8},true],
 ['Annul con noSupp (Rebellions Are Built on Hope, Orden boca arriba): no puede pagar la Supresión → NO',{ups:A,d:8,cr:[{p:1,noSupp:true}]},false],
 ['noSupp del otro jugador (p:0): no afecta',{ups:A,d:8,cr:[{p:0,noSupp:true}]},true],
 ['Inquisitorius Training con noSupp (sin coste de Supresión): sigue pudiendo',{ups:I,d:4,cr:[{p:1,noSupp:true}]},true]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===4);
console.log('ORÁCULO 664 (variante 653) (Annul / Inquisitorius Training: candidatos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: texto de Inquisitorius Training distinto del Annul (rango y dado), Annul con Courage «-», alcance medido entre peanas (~12"), efecto completo de cancelar la mejora (annulCheck).');
