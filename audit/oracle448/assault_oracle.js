// ORÁCULO 448: ASSAULT X (FAQ): «al añadir el arma a la Reserva, si la unidad defensora está a Range 1 del LÍDER de la unidad atacante, puedes mejorar X dados de ataque de esa arma».
//  Atacantes de 1 miniatura (el keyword de arma inyectado con wkRound se suma por miniatura). Mismo RNG; base sin keyword vs Assault X con el defensor a ~3" (dentro de Range 1) y a ~9" (fuera).
//  A1 dentro: colores = base con min(X, dados no rojos) mejoras (blancos antes que negros), ningún dado más de 1 paso; A2 fuera: colores idénticos a la base; A3 mismo nº de dados.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%53===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const _seen={};const ATT=D.units.filter(u=>u.img&&!u.dup_of&&/^(REBEL|EMPIRE)$/i.test(u.faction)&&!_seen[u.name]&&(_seen[u.name]=1)).map(u=>{const r=String(u.faction).toUpperCase()==='REBEL';return [u.name,r?'Rebel':'Empire',r?'Empire':'Rebel',r?'Stormtroopers':'Rebel Troopers']}).slice(0,28);
const rank={white:0,black:1,red:2};let tested=0,upg=0;
const run=(att,X,dist,sd)=>{const S=E.newGame(D,[{faction:att[1],units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[2],units:[{id:ui(att[3],att[2])}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const U=S.units[x],Y=S.units[y];
 if(U.minis.length!==1)return null;U.deployed=true;U.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=20+dist+i*.3;m.y=18;m.dead=false});if(X>0)U.wkRound=['Assault '+X];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const ro=(r.events||[]).find(e=>e.t==='roll');return ro&&ro.col?Object.assign(ro.col.slice(),{gap:po.gapLeader}):null};
for(const att of ATT)for(let sd=1;sd<=5;sd++)for(const X of [1,2,3])for(const dist of [3,4,6,10,14]){
 const b=run(att,0,dist,sd),a=run(att,X,dist,sd);if(!b||!a)continue;if(typeof b.gap!=='number'||Math.abs(b.gap-6)<1.5)continue;const inside=b.gap<=6;tested++;const T=att[0]+' Assault '+X+' a '+dist+'" s'+sd;
 chk(T+': mismo nº de dados',a.length===b.length);if(a.length!==b.length)continue;
 const bs=b.slice().sort((p,q)=>rank[p]-rank[q]),as=a.slice().sort((p,q)=>rank[p]-rank[q]);
 if(!inside){chk(T+': fuera de Range 1 no cambia',JSON.stringify(as)===JSON.stringify(bs));continue}
 const cand=b.filter(c=>c!=='red').length;const n=Math.min(cand,X);const ex=bs.slice();let left=n;for(let i=0;i<ex.length&&left>0;i++)if(ex[i]==='white'){ex[i]='black';left--}for(let i=0;i<ex.length&&left>0;i++)if(ex[i]==='black'&&bs[i]==='black'){ex[i]='red';left--}ex.sort((p,q)=>rank[p]-rank[q]);
 chk(T+': dentro: '+as.join(',')+' == '+ex.join(','),JSON.stringify(as)===JSON.stringify(ex));if(JSON.stringify(as)!==JSON.stringify(bs))upg++}
chk('cobertura ('+tested+' casos, '+upg+' con mejora)',tested>=150&&upg>=40);
console.log('ORÁCULO 448 (Assault X) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (el límite exacto de Range 1 (6") no probado; el «puede» lo aplica siempre el motor; Assault en armas de unidades multi-miniatura (mini no líder) no probado)');
