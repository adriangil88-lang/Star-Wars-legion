// ORÁCULO 441: FICHAS DE OBSERVATION al atacar (FAQ Observe): «en el paso de relanzar dados de ataque el atacante PUEDE gastar CUALQUIER NÚMERO de fichas de Observation del defensor; relanza 1 dado por ficha; se gastan de 1 en 1».
//  Metamórfico con el mismo RNG (Lando Calrissian ataca a Stormtroopers con N fichas de Observation en el defensor):
//   O1 respuesta «no» a la primera: no se gasta ninguna (fichas = N) y el resultado == ataque sin fichas; O2 «use» luego «no»: se gasta exactamente 1 (N-1) como máximo y nunca más;
//   O3 «use» siempre: gasta ≤ N y las fichas finales = N − gastadas, sin negativos; O4 gastar nunca reduce el nº de dados no blancos... (no se exige) — solo se exige que el atacante nunca gaste más de las que hay.
//   O5 la libertad: con N≥1 y dados relanzables el motor PREGUNTA (no gasta solo): se ve con noAsk=false que lanza {ask} de tipo obs.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;let tested=0,asked=0,spent1=0;
const run=(n,ans,sd,noAsk)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});Y.tokens.observation=n;
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns=ans||{};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:noAsk!==false})}catch(e){return e&&e.ask?{ask:e.ask}:null}if(!r||r.error)return null;
 const sm=(r.events||[]).find(e=>e.t==='atkSum');const obs=(r.events||[]).filter(e=>e.t==='observation').length;return sm?{h:sm.hits,c:sm.crits,w:r.wounds,t:S.units[y].tokens.observation||0,obs}:null};
for(let sd=1;sd<=SEEDS;sd++)for(const n of [1,2,3]){
 const b=run(0,null,sd);if(!b)continue;const no=run(n,{obs0_0:'no'},sd);const one=run(n,{obs0_0:'use',obs1_0:'no'},sd);const all=run(n,null,sd);if(!no||!one||!all)continue;tested++;const T='Obs '+n+' s'+sd;
 chk(T+': «no» no gasta ('+no.t+')',no.t===n&&no.obs===0);chk(T+': «no» == sin fichas (h'+no.h+'/'+b.h+' c'+no.c+'/'+b.c+')',no.h===b.h&&no.c===b.c&&no.w===b.w);
 chk(T+': «use,no» gasta ≤1 ('+one.obs+')',one.obs<=1&&one.t===n-one.obs);if(one.obs===1)spent1++;
 chk(T+': «use» siempre gasta ≤N ('+all.obs+')',all.obs<=n&&all.t===n-all.obs&&all.t>=0);
 const q=run(n,null,sd,false);if(q&&q.ask){asked++;chk(T+': pregunta de tipo obs ('+q.ask.kind+')',/^obs/.test(q.ask.kind))}}
chk('cobertura ('+tested+' casos, '+spent1+' con 1 gastada, '+asked+' preguntas)',tested>=100&&spent1>=20&&asked>=20);
console.log('ORÁCULO 441 (fichas de Observation) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (orden entre Aim y Observation no probado; un solo par atacante/defensor; elección de qué dado relanzar la fija el motor (blanco antes que surge))');
