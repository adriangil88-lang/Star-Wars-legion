// ORÁCULO 433: DUELIST DEFENSIVO (FAQ: «mientras un Duelist defiende contra un ataque Melee, si GASTA al menos 1 ficha de Dodge durante el paso Aplicar Esquiva y Cobertura, gana Immune: Pierce»).
//  La condición es GASTAR la ficha, no que la esquiva cancele impactos. Defensor Duelist (Wookiee Warriors / Mandalorian Warriors, Dodge 1..2) contra Luke Skywalker (arma melee con Pierce 2). Se responde 'dodge' = n (fijo) y se
//  compara con el mismo RNG la MISMA unidad defensora con y sin Duelist (kwLost):  D1 sin gastar Dodge: heridas iguales; D2 gastando ≥1 Dodge: con Duelist nunca sufre MÁS heridas que sin él;
//  D3 gastando Dodge cuando NO hay impactos que cancelar (solo críticos o nada) con Pierce en la reserva: Duelist debe ganar Immune: Pierce → en alguna semilla estrictamente menos heridas (cobertura mínima).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%31===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||80;const cov={noDodge:0,dodge:0,idle:0,strict:0};
const luke=ui('Luke Skywalker','Rebel');
const run=(idef,F,dg,nd,duel,sd,tag)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:luke}],hand:[]},{faction:F,units:[{id:idef}],hand:[]}],sd*29,{mission:true});
 const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=20.9+i*.3;m.y=18;m.dead=false});
 Y.tokens.dodge=dg;if(!duel)Y.kwLost=(Y.kwLost||[]).concat(['Duelist']);
 const po=At.poolOptions(D,S,x,y);if(!po.ok||!po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find((w,j)=>true)}));
 const ans={};let r=null;for(let it=0;it<12;it++){At.ASK.seq=0;const S2=JSON.parse(JSON.stringify(S));S2.atkAns=Object.assign({},ans);try{r=At.resolve(D,S2,rndf(sd*7+5),x,y,ch,{});r.S=S2;break}catch(e){if(!e||!e.ask)throw e;const q=e.ask;
   ans[q.key]=q.kind==='dodge'?String(Math.min(nd,q.opts.map(Number).reduce((a,b)=>Math.max(a,b),0))):q.opts.includes('no')?'no':q.opts[0]}}
 if(!r||r.error)return null;const left=r.S.units[y].tokens.dodge;const dEv=(r.events||[]).filter(e=>e.t==='dodge').reduce((t,e)=>t+e.n,0);return {w:r.wounds,spent:dg-left,cancel:dEv}};
let any=0;for(const [nm,f] of [['Wookiee Warriors','Rebel'],['Mandalorian Warriors','Mercenary']]){const id=ui(nm,f);if(id<0)continue;
 for(const dg of [1,2])for(const nd of [0,1,2])for(let sd=1;sd<=SEEDS;sd++){
  const a=run(id,f,dg,nd,true,sd),b=run(id,f,dg,nd,false,sd);if(!a||!b)continue;any++;const tag=nm+' Dodge '+dg+' gasta '+nd+' s'+sd;
  if(a.spent===0){cov.noDodge++;chk(tag+': sin gastar Dodge Duelist no cambia las heridas ('+a.w+' vs '+b.w+')',a.w===b.w)}
  else{cov.dodge++;chk(tag+': gastando Dodge, Duelist nunca causa más heridas ('+a.w+' vs '+b.w+')',a.w<=b.w);
   if(a.cancel===0){cov.idle++;if(a.w<b.w)cov.strict++}}}}
chk('hubo ejecuciones ('+any+')',any>50);chk('D3: gastar Dodge sin impactos que cancelar activa Immune: Pierce (casos '+cov.idle+', estrictos '+cov.strict+')',cov.idle>=5&&cov.strict>=1);
console.log('ORÁCULO 433 (Duelist defensivo: gastar Dodge ⇒ Immune: Pierce) : '+N+' comprobaciones '+JSON.stringify(cov));console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo 2 unidades Duelist y atacante Luke; Makashi Mastery/Jar\'Kai Mastery no probados aquí; Dodge de unidades aliadas (Mandalorian clones) no probado)');
