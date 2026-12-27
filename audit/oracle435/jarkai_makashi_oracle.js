// ORÁCULO 435: MAKASHI MASTERY y JAR'KAI MASTERY (FAQ). Metamórfico con el mismo RNG; atacante Lando Calrissian (1 miniatura) con la palabra clave añadida (kwAdd), ataque MELEE contra Stormtroopers.
//  Makashi: «reduce el Pierce X de la reserva en 1; el defensor no puede usar Immune: Melee Pierce, Immune: Pierce ni Impervious». Con Pierce n y respuesta 'yes':
//   M1 heridas(Makashi sí, Pierce n, defensor con Immune: Pierce / Impervious / Immune: Melee Pierce) == heridas(sin Makashi, Pierce n-1, defensor sin nada) [n≥1];
//   M2 con respuesta 'no' el comportamiento es el de la unidad sin Makashi; M3 sin Pierce en la reserva (n=0) Makashi no pregunta ni cambia nada.
//  Jar'Kai: «al final de Convertir Surges puede gastar cualquier nº de Dodge; por cada uno Blank→Hit o Hit→Crit (un dado puede elegirse varias veces)». Con k fichas (respuesta jarkai0=k):
//   J1 Dodge gastado == min(k, tope) donde tope = 2·blancos + impactos de la tirada (los surges ya son crítico por la Surge de Lando); J2 puntuación hits+2·crits sube exactamente en ese nº respecto al ataque sin gastar.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||50;let tested=0,mk=0,jk=0;
const run=(o,sd)=>{const ia=ui('Lando Calrissian','Rebel'),ib=ui('Stormtroopers','Empire');
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ia}],hand:[]},{faction:'Empire',units:[{id:ib}],hand:[]}],sd*37,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=20.9+i*.3;m.y=18;m.dead=false});
 if(o.n>0)X.wkRound=['Pierce '+o.n];if(o.kwA)X.kwAdd=[o.kwA];if(o.kwB)Y.kwAdd=[o.kwB];if(o.dodge)X.tokens.dodge=o.dodge;
 const po=At.poolOptions(D,S,x,y);if(!po.ok||!po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns=o.ans||{};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*13+9),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const sum=(r.events||[]).find(e=>e.t==='atkSum');const roll=(r.events||[]).find(e=>e.t==='roll');return {w:r.wounds,hits:sum&&sum.hits,crits:sum&&sum.crits,faces:roll?roll.dice:[],dodge:S.units[x].tokens.dodge||0,ev:r.events||[]}};
for(let sd=1;sd<=SEEDS;sd++){
 for(const n of [1,2,3]){const ref=run({n:n-1,kwA:'Makashi Mastery',ans:{}},sd);// Makashi 'no' (noAsk→'no') ≡ sin Makashi
  const plain=run({n},sd),plainM1=run({n:n-1},sd);if(!plain||!plainM1||!ref)continue;tested++;
  chk('Makashi no (n='+(n-1)+') == sin Makashi s'+sd,run({n,kwA:'Makashi Mastery',ans:{makashi0:'no'}},sd).w===plain.w);
  for(const kwB of ['Immune: Pierce','Impervious','Immune: Melee Pierce']){const a=run({n,kwA:'Makashi Mastery',kwB,ans:{makashi0:'yes'}},sd);if(!a)continue;mk++;chk('Makashi sí, Pierce '+n+' vs '+kwB+' s'+sd+' == Pierce '+(n-1)+' sin inmunidad ('+a.w+' vs '+plainM1.w+')',a.w===plainM1.w)}}
 {const a=run({n:0,kwA:'Makashi Mastery',ans:{makashi0:'yes'}},sd),b=run({n:0},sd);if(a&&b)chk('Makashi sin Pierce no cambia nada s'+sd,a.w===b.w&&!a.ev.some(e=>/Makashi/.test(e.up||'')))}
 for(const kk of [1,2,3]){const base=run({kwA:"Jar'Kai Mastery",dodge:kk,ans:{jarkai0:'0'}},sd),a=run({kwA:"Jar'Kai Mastery",dodge:kk,ans:{jarkai0:String(kk)}},sd);if(!base||!a)continue;jk++;
  const nb=a.faces.filter(f=>f==='blank').length,nh=a.faces.filter(f=>f==='hit').length;const cap=2*nb+nh;const exp=Math.min(kk,cap);const spent=kk-a.dodge;
  chk("Jar'Kai "+kk+' Dodge s'+sd+': gasta '+spent+' (esperado min('+kk+','+cap+')='+exp+')',spent===exp||a.dodge===kk-exp);
  const sA=a.hits+2*a.crits,sB=base.hits+2*base.crits;chk("Jar'Kai "+kk+' s'+sd+': puntuación sube '+(sA-sB)+' (esperado '+exp+')',sA-sB===exp)}}
chk('cobertura ('+tested+'/'+mk+'/'+jk+')',tested>=50&&mk>=100&&jk>=50);
console.log("ORÁCULO 435 (Makashi / Jar'Kai Mastery) : "+N+' comprobaciones, makashi '+mk+', jarkai '+jk);console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log("UNVERIFIED: 2 (un solo atacante/defensor; Jar'Kai+Marksman/Duelist y Makashi con Pierce de Duelist/Lethal no probados)");
