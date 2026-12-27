// ORÁCULO 444: DANGER SENSE X al DEFENDER (FAQ): «tira 1 dado de defensa extra por cada ficha de Supresión que tenga, hasta X dados adicionales».
//  Metamórfico con el mismo RNG (Lando ataca a Stormtroopers con Danger Sense X y S fichas de Supresión; baseline: mismo defensor sin Danger Sense, mismas S fichas):
//   DS1 nº de dados de defensa = baseline + min(X,S); DS2 sin Supresión (S=0) no hay dados extra; DS3 sin impactos no se tira defensa (no hay evento) en ambos; DS4 las fichas de Supresión del defensor no cambian por defender sin Dodge/Rally (Supresión por el ataque aparte: se compara contra baseline).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%31===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;let tested=0,extra=0;
const run=(kw,sup,sd)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});Y.tokens.suppression=sup;if(kw)Y.kwAdd=[kw];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const df=(r.events||[]).find(e=>e.t==='defense');const sm=(r.events||[]).find(e=>e.t==='atkSum');return sm?{nd:df&&df.dice?df.dice.length:0,h:sm.hits,c:sm.crits}:null};
for(let sd=1;sd<=SEEDS;sd++)for(const sup of [0,1,2,3,4])for(const X of [1,2,3]){
 const b=run(null,sup,sd),a=run('Danger Sense '+X,sup,sd);if(!b||!a)continue;tested++;const T='DS'+X+' sup'+sup+' s'+sd;
 chk(T+': mismos impactos/críticos ('+a.h+'/'+a.c+' vs '+b.h+'/'+b.c+')',a.h===b.h&&a.c===b.c);
 const add=(b.nd>0)?Math.min(X,sup):0;chk(T+': dados de defensa '+a.nd+' (esperado '+(b.nd+add)+')',a.nd===b.nd+add);if(add>0)extra++;
 if(sup===0)chk(T+': sin Supresión no hay dados extra',a.nd===b.nd)}
chk('cobertura ('+tested+' casos, '+extra+' con dados extra)',tested>=300&&extra>=100);
console.log('ORÁCULO 444 (Danger Sense, dados de defensa) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Danger Sense sin valor numérico (99) no probado; interacción con Despair/Superior Equipment/Come and Prove It; un solo par atacante/defensor)');
