// ORÁCULO 450: LONG SHOT (FAQ): «puede gastar 1 Aim ANTES de elegir defensor para aumentar en 1 el alcance máximo de cada arma con Long Shot hasta el fin del ataque; no puede relanzar dados con ese Aim; solo 1 Aim por ataque».
//  Atacantes con arma Long Shot de alcance 1-2 (Lando, Luke, Din Djarin, Jyn Erso) y 1-3 (Shoretroopers…) contra Stormtroopers a distancias que caen en banda max+1 y max+2 (se usa la banda real po.band).
//  L1 banda max+1: sin longShot no hay ataque con esa arma; con longShot y Aim≥1 sí, y gasta EXACTAMENTE 1 Aim aunque haya más; sin Aim no hay ataque; L2 banda max+2: no hay ataque aunque longShot;
//  L3 el Aim gastado no relanza dados: con Aim=1 + longShot no hay eventos 'aim'; con Aim=n+1 se relanzan como mucho n veces (≤ n fichas libres); L4 evento longShot presente.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const ATT=[['Lando Calrissian','Rebel','Empire','Stormtroopers'],['Luke Skywalker','Rebel','Empire','Stormtroopers'],['Din Djarin','Rebel','Empire','Stormtroopers'],['Jyn Erso','Rebel','Empire','Stormtroopers'],['Shoretroopers','Empire','Rebel','Rebel Troopers']].filter(a=>ui(a[0],a[1])>=0);
let tested=0,hit=0;
const setup=(att,dist,aim,sd)=>{const S=E.newGame(D,[{faction:att[1],units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[2],units:[{id:ui(att[3],att[2])}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const U=S.units[x],Y=S.units[y];
 U.deployed=true;U.minis.forEach((m,i)=>{m.x=10+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=10+dist+i*.3;m.y=18;m.dead=false});U.tokens.aim=aim;return {S,x,y,U,Y}};
for(const att of ATT){const w=(()=>{const u=D.units[ui(att[0],att[1])];const i=(u.weapons||[]).findIndex(w=>(w.kw||[]).includes('Long Shot'));return i<0?null:{i,max:+String(u.weapons[i].rng).split('-')[1]}})();if(!w||!w.max)continue;
 for(const band of [w.max+1,w.max+2])for(let sd=1;sd<=6;sd++)for(const aim of [0,1,2,3]){
  const dist=band*6-2.5; // centro de la banda (gap ~ dist-base)
  const c0=setup(att,dist,aim,sd);const pb=At.poolOptions(D,c0.S,c0.x,c0.y,false);const bandReal=pb.band;if(bandReal!==band)continue;
  const okNo=!!(pb.ok&&pb.eligible.some(e=>e.weapons.includes(w.i)));
  const c1=setup(att,dist,aim,sd);const pl=At.poolOptions(D,c1.S,c1.x,c1.y,true);const okLs=!!(pl.ok&&pl.eligible.some(e=>e.weapons.includes(w.i)));
  const T=att[0]+' banda '+band+' (máx '+w.max+') aim'+aim+' s'+sd;tested++;
  chk(T+': sin Long Shot no puede usar el arma',!okNo);
  if(band===w.max+1){if(aim>=1)chk(T+': con Long Shot (poolOptions) '+(okLs?'sí':'no'),okLs===true);
   if(aim>=1){const c=setup(att,dist,aim,sd);const po=At.poolOptions(D,c.S,c.x,c.y,true);const ch=po.eligible.filter(e=>e.weapons.includes(w.i)).map(e=>({mini:e.mini,weapon:w.i}));S_run:{c.S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,c.S,rndf(sd*19+11),c.x,c.y,ch,{autoWound:true,noAsk:true,longShot:true})}catch(e){chk(T+': resolve lanza '+(e&&e.message||'ask'),false);break S_run}
     if(!r||r.error){chk(T+': resolve error '+(r&&r.error),false);break S_run}hit++;const ev=r.events||[];const aims=ev.filter(e=>e.t==='aim').length;
     chk(T+': evento longShot',ev.some(e=>e.t==='longShot'));{const mk=At.hasK(D,c.U,/^Marksman$/i)||(D.units[c.U.def].weapons||[]).some(q=>(q.kw||[]).some(z=>/^(Lethal|Marksman)/.test(z)));chk(T+': Aim restante '+c.U.tokens.aim+(mk?' ≤ ':' == ')+aim+' − 1 (Long Shot) − '+aims+' (relanzados)',mk?(c.U.tokens.aim<=aim-1-aims&&c.U.tokens.aim>=0):c.U.tokens.aim===aim-1-aims)}
     chk(T+': el Aim de Long Shot no relanza (reroll aim='+aims+' ≤ '+(aim-1)+')',aims<=aim-1)}}else{const c=setup(att,dist,0,sd);const po=At.poolOptions(D,c.S,c.x,c.y,true);const ch=po.eligible.filter(e=>e.weapons.includes(w.i)).map(e=>({mini:e.mini,weapon:w.i}));c.S.atkAns={};At.ASK.seq=0;let r=null;try{r=At.resolve(D,c.S,rndf(sd*19+11),c.x,c.y,ch,{autoWound:true,noAsk:true,longShot:true})}catch(e){}chk(T+': sin Aim, Long Shot no da alcance (resolve '+(r&&r.error?'error':'ok')+')',!r||!!r.error)}}
  else chk(T+': banda máx+2 no alcanzable aunque Long Shot',!okLs)}}
chk('cobertura ('+tested+' casos, '+hit+' ataques)',tested>=100&&hit>=30);
console.log('ORÁCULO 450 (Long Shot) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (el Aim lo gasta el motor con opts.longShot (decisión del jugador en la UI); armas Long Shot de cartas de mejora no probadas; Range 5+ no probado)');
