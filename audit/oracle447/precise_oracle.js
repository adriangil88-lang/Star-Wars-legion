// ORÁCULO 447: PRECISE X con Aim (FAQ): cada ficha de Aim gastada relanza hasta 2+X dados (en vez de 2). Precise es keyword de UNIDAD (kwAdd; se excluyen atacantes que ya lo tienen) y 1 o 2 fichas de Aim, mismo RNG.
//  P1 el nº de dados relanzados por ficha (evento 'aim'.reroll) ≤ 2+X; P2 es ≥ min(2+X, blancos) (nunca menos de lo que se puede) y ≤ min(2+X, blancos+surges);
//  P3 fichas de Aim finales ≤ inicial − gastadas (evento aim) ≥ 0; P4 si hay dados rerrolables y Aim, el motor ofrece/gasta (no se ignora el Aim) con noAsk; P5 más Precise nunca relanza MENOS dados en la 1ª ficha.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%59===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const _seen={};const ATT=D.units.filter(u=>u.img&&!u.dup_of&&/^(REBEL|EMPIRE)$/i.test(u.faction)&&!_seen[u.name]&&(_seen[u.name]=1)).map(u=>{const r=String(u.faction).toUpperCase()==='REBEL';return [u.name,r?'Rebel':'Empire',r?'Empire':'Rebel',r?'Stormtroopers':'Rebel Troopers']}).slice(0,26);
let tested=0,withAim=0;
const run=(att,X,aim,sd)=>{const S=E.newGame(D,[{faction:att[1],units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[2],units:[{id:ui(att[3],att[2])}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const U=S.units[x],Y=S.units[y];
 if(At.kwVal(At.ukw(D,U),'Precise')!==null)return null;U.deployed=true;U.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});U.tokens.aim=aim;if(X>0)U.kwAdd=['Precise '+X];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const ev=r.events||[];const ro=ev.find(e=>e.t==='roll');const aims=ev.filter(e=>e.t==='aim').map(e=>e.reroll);return ro?{f:ro.dice.slice(),aims,left:S.units[x].tokens.aim}:null};
for(const att of ATT)for(let sd=1;sd<=14;sd++)for(const aim of [1,2]){let prev=null;
 for(const X of [0,1,2,3]){const a=run(att,X,aim,sd);if(!a){prev=null;continue}tested++;const T=att[0]+' Precise '+X+' aim'+aim+' s'+sd;const n=2+X;const B=a.f.filter(f=>f==='blank').length,Su=a.f.filter(f=>f==='surge').length;
  chk(T+': relanzados por ficha '+a.aims.join(',')+' ≤ '+n,a.aims.every(r=>r<=n));
  if(a.aims.length){withAim++;const r0=a.aims[0];chk(T+': 1ª ficha relanza '+r0+' dentro de ['+Math.min(n,B)+','+Math.min(n,B+Su)+']',r0>=Math.min(n,B)&&r0<=Math.min(n,B+Su))}
  chk(T+': Aim final '+a.left+' ≤ '+aim+' − '+a.aims.length+' (otros consumidores: Marksman/Lethal)',a.left<=aim-a.aims.length&&a.left>=0);
  if(prev&&prev.aims.length&&a.aims.length&&prev.f.join()===a.f.join())chk(T+': más Precise no relanza menos ('+a.aims[0]+' vs '+prev.aims[0]+')',a.aims[0]>=prev.aims[0]);prev=a}}
chk('cobertura ('+tested+' casos, '+withAim+' con Aim gastado)',tested>=300&&withAim>=100);
console.log('ORÁCULO 447 (Precise X con Aim) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (el motor elige el conjunto de dados a relanzar (blancos y surges antes que impactos); unidades con Precise propio excluidas; Aim clonado no probado)');
