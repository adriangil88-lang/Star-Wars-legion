// ORÁCULO 437: DODGE, OUTMANEUVER Y NIMBLE (FAQ). Aplicar Esquiva: cada ficha cancela 1 impacto; Outmaneuver permite gastar Dodge también para cancelar CRÍTICOS (tras los impactos);
//  Nimble: «si gasta al menos 1 Dodge en cualquier punto de la secuencia, tras resolver el ataque gana 1 Dodge». Metamórfico con el mismo RNG (Lando Calrissian ataca a Stormtroopers con Dodge d, respuesta dodge0=n):
//   D1 sin Outmaneuver: hits'=H-min(n,H), crits'=C (el sobrante de Dodge no cancela críticos); D2 con Outmaneuver: crits'=C-min(n-min(n,H),C);
//   D3 fichas finales: d-n (+1 con Nimble si n≥1); D4 gastar Dodge nunca aumenta heridas; D5 el defensor no puede gastar más Dodge que tiene.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%47===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;let tested=0,spentCases=0,idle=0;
const run=(o,sd)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});
 Y.tokens.dodge=o.d||0;if(o.kw)Y.kwAdd=[o.kw];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns=o.n!==undefined?{dodge0:String(o.n)}:{};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const sm=(r.events||[]).find(e=>e.t==='atkSum');return sm?{h:sm.hits,c:sm.crits,w:r.wounds,d:S.units[y].tokens.dodge||0,spent:r.dodgeSpent||0}:null};
for(let sd=1;sd<=SEEDS;sd++)for(const d of [1,2,3])for(const n of [0,1,2,3]){if(n>d)continue;
 const b=run({d:0},sd);if(!b)continue;
 for(const kw of [null,'Outmaneuver','Nimble']){const a=run({d,n,kw},sd);if(!a)continue;tested++;const T='Dodge '+d+' gasta '+n+(kw?' '+kw:'')+' s'+sd;
  const nh=Math.min(n,b.h);chk(T+': hits '+a.h+' (esperado '+(b.h-nh)+')',a.h===b.h-nh);
  const cc=kw==='Outmaneuver'?Math.min(n-nh,b.c):0;chk(T+': crits '+a.c+' (esperado '+(b.c-cc)+')',a.c===b.c-cc);
  const fin=d-n+(kw==='Nimble'&&n>0?1:0);chk(T+': fichas finales '+a.d+' (esperado '+fin+')',a.d===fin);
  chk(T+': dodgeSpent '+a.spent+' (esperado '+n+')',a.spent===n);
  chk(T+': gastar Dodge no aumenta heridas ('+a.w+' vs '+b.w+')',a.w<=b.w);if(n>0)spentCases++;else idle++}}
chk('cobertura ('+tested+', gastando '+spentCases+')',tested>=300&&spentCases>=100);
console.log('ORÁCULO 437 (Dodge / Outmaneuver / Nimble) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (un solo par atacante/defensor; Dodge de unidades aliadas (clones), Offensive Stance y High Velocity no probados; Nimble solo con el Dodge del paso Aplicar Esquiva, no con otros gastos de Dodge)');
