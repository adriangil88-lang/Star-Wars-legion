// ORÁCULO 449: SPRAY (FAQ): «el arma añade sus dados tantas veces como miniaturas de la unidad defensora estén en LOS de la miniatura que dispara» (ej.: 2 dados negros × 3 miniaturas = 6).
//  Atacantes de 1 miniatura con wkRound=['Spray'] (keyword de arma); defensor con 1..N miniaturas vivas (se marcan muertas el resto), campo abierto (todas en LOS).
//  Y1 nº de dados = dados base × nº de miniaturas defensoras vivas; Y2 los colores son la lista base repetida n veces (mismo multiconjunto ×n); Y3 sin Spray no cambia con el nº de miniaturas.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%37===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const _seen={};const ATT=D.units.filter(u=>u.img&&!u.dup_of&&/^(REBEL|EMPIRE)$/i.test(u.faction)&&!_seen[u.name]&&(_seen[u.name]=1)).map(u=>{const r=String(u.faction).toUpperCase()==='REBEL';return [u.name,r?'Rebel':'Empire',r?'Empire':'Rebel',r?'Stormtroopers':'Rebel Troopers']}).slice(0,30);
let tested=0,multi=0;
const run=(att,spray,alive,sd)=>{const S=E.newGame(D,[{faction:att[1],units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[2],units:[{id:ui(att[3],att[2])}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const U=S.units[x],Y=S.units[y];
 if(U.minis.length!==1||Y.minis.length<alive)return null;U.deployed=true;U.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=30+(i%3)*1.2;m.y=17+Math.floor(i/3)*1.2;m.dead=i>=alive});if(spray)U.wkRound=['Spray'];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const ro=(r.events||[]).find(e=>e.t==='roll');return ro&&ro.col?ro.col.slice():null};
for(const att of ATT)for(let sd=1;sd<=3;sd++){const b1=run(att,false,1,sd);if(!b1)continue;
 for(const n of [1,2,3,4]){const b=run(att,false,n,sd),a=run(att,true,n,sd);if(!b||!a)continue;tested++;const T=att[0]+' Spray con '+n+' miniatura(s) s'+sd;
  chk(T+': sin Spray el nº de dados no depende de las miniaturas ('+b.length+' vs '+b1.length+')',b.length===b1.length);
  chk(T+': dados '+a.length+' == '+b.length+' × '+n,a.length===b.length*n);
  const cnt=(arr,c)=>arr.filter(x=>x===c).length;chk(T+': colores ×'+n,['white','black','red'].every(c=>cnt(a,c)===cnt(b,c)*n));if(n>1)multi++}}
chk('cobertura ('+tested+' casos, '+multi+' con n>1)',tested>=120&&multi>=80);
console.log('ORÁCULO 449 (Spray) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (LOS parcial: miniaturas defensoras sin línea de visión no probadas (necesita terreno); Spray de la miniatura que dispara en unidades multi-miniatura; Spray + Arsenal/Cumbersome)');
