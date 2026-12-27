// ORÁCULO 446: CRITICAL X (FAQ): «al Convertir Surges puede convertir hasta X resultados de Surge en Críticos». Metamórfico con el mismo RNG (mismos dados): base sin keyword vs Critical X.
//  C1 mismas caras en la tirada; C2 con S surges en la tirada: críticos(a) − críticos(b) = min(X,S) si la tabla de surge del ataque NO es «crítico» (hit o nada), y 0 si ya convertía a crítico;
//  C3 impactos(a) = impactos(b) − (cambio de críticos) si la tabla es «hit» (el surge ya era impacto), y = impactos(b) si no convertía; C4 sin surges en la tirada no cambia nada.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%47===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const _seen={};const ATT=D.units.filter(u=>u.img&&!u.dup_of&&(u.nmini||1)===1&&/^(REBEL|EMPIRE)$/i.test(u.faction)&&!_seen[u.name]&&(_seen[u.name]=1)).map(u=>{const r=String(u.faction).toUpperCase()==='REBEL';return [u.name,r?'Rebel':'Empire',r?'Empire':'Rebel',r?'Stormtroopers':'Rebel Troopers']}).slice(0,24);
let tested=0,conv=0;const CH={};
const run=(att,kw,sd)=>{const S=E.newGame(D,[{faction:att[1],units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[2],units:[{id:ui(att[3],att[2])}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});if(X.minis.length!==1)return null;if(kw)X.wkRound=[kw];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const ro=(r.events||[]).find(e=>e.t==='roll'),af=(r.events||[]).find(e=>e.t==='afterSurge');return ro&&af?{f:ro.dice.slice(),h:af.hits,c:af.crits}:null};
for(const att of ATT)for(let sd=1;sd<=25;sd++){const b=run(att,null,sd);if(!b)continue;const S_=b.f.filter(f=>f==='surge').length,H=b.f.filter(f=>f==='hit').length,C=b.f.filter(f=>f==='crit').length;
 const chart=S_===0?'-':(b.c>=C+S_?'crit':(b.h>=H+S_?'hit':'none'));
 CH[att[0]+':'+chart]=(CH[att[0]+':'+chart]||0)+1;for(const X of [1,2,3]){const a=run(att,'Critical '+X,sd);if(!a)continue;tested++;const T=att[0]+' Critical '+X+' s'+sd+' ('+S_+' surges, tabla '+chart+')';
  chk(T+': mismas caras',JSON.stringify(a.f)===JSON.stringify(b.f));const d=a.c-b.c;const kk=Math.min(X,S_);
  if(chart==='-'||chart==='crit')chk(T+': sin cambio (críticos '+d+')',d===0&&a.h===b.h);else{chk(T+': críticos +'+d+' (esperado +'+kk+')',d===kk);chk(T+': impactos '+a.h+' (esperado '+(chart==='hit'?b.h-kk:b.h)+')',a.h===(chart==='hit'?b.h-kk:b.h));if(kk>0)conv++}}}
chk('cobertura ('+tested+' casos, '+conv+' con conversión)',tested>=100&&conv>=40);
console.log('ORÁCULO 446 (Critical X) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (solo atacantes de 1 miniatura (el keyword inyectado se suma por miniatura); Critical con Surge Tokens del atacante no probado; tabla de surge deducida de los resultados; la elección «hasta X» la hace el motor siempre al máximo)');
