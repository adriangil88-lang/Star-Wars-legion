// ORÁCULO 434: PIERCE X vs Impervious / Immune: Pierce / Immune: Melee Pierce (FAQ). Metamórfico con el mismo RNG (Pierce solo cambia cuántos bloqueos cuentan en Modificar dados de defensa):
//  P1 resultado con «Pierce n» sin defensas especiales == resultado con la reserva sin Pierce cuando n=0; heridas(Pierce n) ≥ heridas(Pierce n-1) (monótono);
//  P2 Impervious: heridas(Pierce n + Impervious) == heridas(Pierce n-1) sin Impervious (n≥1; reduce 1, mínimo 0);
//  P3 Immune: Pierce: heridas(Pierce n + Immune: Pierce) == heridas(sin Pierce);
//  P4 Immune: Melee Pierce: en ataque MELEE igual que P3; en ataque A DISTANCIA no cambia nada (== Pierce n sin inmunidad).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%37===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;let tested=0;
const run=(melee,n,kwB,sd)=>{const ia=ui('Lando Calrissian','Rebel'),ib=ui('Stormtroopers','Empire');
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ia}],hand:[]},{faction:'Empire',units:[{id:ib}],hand:[]}],sd*31,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=(melee?20.9:26)+i*.3;m.y=18;m.dead=false});
 if(n>0)X.wkRound=['Pierce '+n];if(kwB)Y.kwAdd=(Y.kwAdd||[]).concat([kwB]);
 const po=At.poolOptions(D,S,x,y);if(!po.ok||!!po.melee!==melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 try{At.ASK.seq=0;const r=At.resolve(D,S,rndf(sd*11+7),x,y,ch,{autoWound:true,noAsk:true});return r&&!r.error?r.wounds:null}catch(e){return null}};
for(const melee of [false,true])for(let sd=1;sd<=SEEDS;sd++)for(const n of [1,2,3]){
 const w0=run(melee,0,null,sd),wn=run(melee,n,null,sd),wm=run(melee,n-1,null,sd);if(w0===null||wn===null||wm===null)continue;tested++;const T=(melee?'melee':'dist.')+' Pierce '+n+' s'+sd;
 chk(T+': monótono heridas(Pierce n)≥heridas(Pierce n-1) ('+wn+' vs '+wm+')',wn>=wm);
 const wi=run(melee,n,'Impervious',sd);chk(T+': Impervious = Pierce n-1 ('+wi+' vs '+wm+')',wi===wm);
 const wp=run(melee,n,'Immune: Pierce',sd);chk(T+': Immune: Pierce = sin Pierce ('+wp+' vs '+w0+')',wp===w0);
 const wmp=run(melee,n,'Immune: Melee Pierce',sd);chk(T+': Immune: Melee Pierce '+(melee?'= sin Pierce':'no afecta a distancia')+' ('+wmp+')',melee?wmp===w0:wmp===wn)}
chk('hubo ejecuciones ('+tested+')',tested>=100);
console.log('ORÁCULO 434 (Pierce vs Impervious/Immune) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (un solo par de unidades por modo; Makashi Mastery (ignora Impervious/Immune) y Guardian+Immune: Pierce no probados)');
