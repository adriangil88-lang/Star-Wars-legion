// ORÁCULO 653: Annul (254) e Inquisitorius Training (400): candidatos que pueden cancelar una mejora de Fuerza (Attack.annulCands). Annul: unidad enemiga a Range 2 (12") del que usa la mejora de Fuerza (no Annul) y NO Suppressed (fichas < Coraje propio+Tours+cbonus). Inquisitorius Training: enemigo a Range 1 (6"), sin condición de Supresión.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const AN=D.upgrades.findIndex(u=>u.name==='Annul'),IT=D.upgrades.findIndex(u=>u.name==='Inquisitorius Training');
function run(o){const e={id:92,upgrades:o.ups};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:9,upgrades:[]}],hand:[]},{faction:'Empire',units:[e],hand:[]}],777);
 const ks=Object.keys(S.units);const u=ks[0],h=ks[1];[u,h].forEach(i=>S.units[i].deployed=true);S.units[u].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[h].minis.forEach((m,i)=>{m.x=30+(o.d||8);m.y=30+i*2;m.ang=0});
 S.units[h].tokens.suppression=o.t||0;if(o.cb)S.units[h].cbonus=o.cb;if(o.dead)S.units[h].defeated=true;if(o.same){S.units[h].owner=0}S.round=1;
 return At.annulCands(D,S,u,o.up||'Burst Of Speed').includes(h)}
const A=[AN],I=[IT];
const cases=[
 ['Annul, Seventh Sister (Coraje 3) a ~8 sin Supresión: puede cancelar Burst Of Speed',{ups:A,d:8},true],
 ['Annul con 2 fichas (< Coraje 3): no Suppressed → puede',{ups:A,d:8,t:2},true],
 ['Annul con 3 fichas = Coraje: Suppressed → NO puede',{ups:A,d:8,t:3},false],
 ['Annul con 3 fichas y Tours Coraje +1 (Coraje 4): no Suppressed → puede',{ups:A,d:8,t:3,cour:1},true],
 ['Annul con 3 fichas y cbonus +1: no Suppressed → puede',{ups:A,d:8,t:3,cb:1},true],
 ['Annul con 4 fichas y cbonus +1 (Coraje 4): Suppressed → NO',{ups:A,d:8,t:4,cb:1},false],
 ['Annul a ~20 (> Range 2): NO',{ups:A,d:20},false],
 ['Annul con peanas a ~11 de centro a centro (hueco < 12): puede',{ups:A,d:11},true],
 ['Annul a ~15 de centro a centro (hueco > 12 = Range 2): NO',{ups:A,d:15},false],
 ['Annul pero la mejora usada es Annul: no se puede cancelar Annul',{ups:A,d:8,up:'Annul'},false],
 ['Mejora usada no es de Fuerza (Armor Piercing…): no hay Annul',{ups:A,d:8,up:'Imperial Probe Droid'},false],
 ['Misma facción (aliada): no puede cancelar',{ups:A,d:8,same:1},false],
 ['Unidad derrotada: no puede',{ups:A,d:8,dead:1},false],
 ['Inquisitorius Training a ~4 (Range 1): puede aunque tenga 3 fichas (Suppressed)',{ups:I,d:4,t:3},true],
 ['Inquisitorius Training a ~8 (> Range 1): NO',{ups:I,d:8},false],
 ['Sin Annul ni Inquisitorius Training: NO',{ups:[],d:4},false]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===16);
console.log('ORÁCULO 653 (Annul / Inquisitorius Training: candidatos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: texto de Inquisitorius Training distinto del Annul (rango y dado), Annul con Courage «-», alcance medido entre peanas (~12"), efecto completo de cancelar la mejora (annulCheck).');
