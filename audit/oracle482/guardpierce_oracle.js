// ORÁCULO 482: GUARDIAN X + PIERCE X (FAQ de keywords).
//  Guardian: «cancela hasta X resultados de impacto (Modificar dados de ataque); por cada impacto cancelado el Guardian tira 1 dado de defensa de su carta; tras convertir surges, gana 1 Supresión y sufre 1 Herida por cada Blank. El defensor gana Supresión como normal.»
//  Pierce: «cancela hasta X resultados d (bloqueos) en Modificar dados de defensa; puede cancelar d del Guardian (se tratan como Blank). Tras usarlo así, el Pierce no usado sigue disponible contra el defensor. Ej.: Pierce 3 con Guardian 2: cancela 2 d del Guardian (2 Heridas al Guardian); luego puede cancelar 1 d más del defensor.»
//  G1 n_guardian ≤ X(2) y ≤ impactos; G2 dados del Guardian = n; Heridas del evento = Blanks de sus dados tras Pierce; G3 el Guardian gana exactamente 1 Supresión; G4 Pierce usado en el Guardian ≤ min(X_pierce, bloqueos del Guardian); con política «máximo» no queda ningún bloqueo si sobró Pierce;
//  G5 Pierce restante contra el defensor = Pierce − usado (atkSum.pierce); G6 bloqueos finales = max(0, bloqueos defensor − Pierce restante); G7 impactos finales = impactos tirados − n_guardian (acotado); G8 Heridas finales = max(0, impactos+críticos − bloqueos finales).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const un=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const CF=[{af:'Rebel',an:'Han Solo',df:'Empire',dn:'Stormtroopers',gn:'Imperial Royal Guards',X:2},{af:'Separatist',an:'Count Dooku',df:'Rebel',dn:'Rebel Troopers',gn:'Chewbacca',X:3}];
for(const c of CF){c.a=un(c.an,c.af);c.d=un(c.dn,c.df);c.g=D.units.findIndex(u=>u.name===c.gn&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===c.df.toUpperCase()&&(u.kw||[]).some(x=>/^Guardian/.test(x)));chk('unidades existen '+c.an,c.a>=0&&c.d>=0&&c.g>=0)}
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function run(S,a,b,ch,rn,pol){const orig=JSON.stringify(S);const ans={};for(let i=0;i<60;i++){const T=JSON.parse(orig);T.atkAns=Object.assign({},ans);At.ASK.seq=100;try{const R=At.resolve(D,T,rn,a,b,ch,{});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);return R}catch(e){if(!e||!e.ask)throw e;ans[e.ask.key]=pol(e.ask)}}return null}
let tested=0,withG=0,withP=0,both=0,leftover=0;
const pols={max:q=>q.opts[0],gmax_p0:q=>/^gpierce/.test(q.key)?q.opts[q.opts.length-1]:q.opts[0],gmin:q=>/^guard/.test(q.key)?q.opts[q.opts.length-1]:q.opts[0]};
for(const cf of CF)for(const [pn,pol] of Object.entries(pols))for(let sd=1;sd<=140;sd++){const han=cf.a,st=cf.d,rg=cf.g;
 const S=E.newGame(D,[{faction:cf.af,units:[{id:han}],hand:[]},{faction:cf.df,units:[{id:st},{id:rg}],hand:[]}],sd);S.pend=[];S.adv=[null,null];
 const a=S.players[0].units[0],[b,g]=S.players[1].units,A=S.units[a],B=S.units[b],G=S.units[g];[A,B,G].forEach(U=>U.deployed=true);
 A.minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false;m.ang=0;m.wounds=0});B.minis.forEach((m,i)=>{m.x=19+(i%3)*1.2;m.y=17+Math.floor(i/3)*1.2;m.dead=false;m.ang=Math.PI;m.wounds=0});G.minis.forEach((m,i)=>{m.x=19+i*1.2;m.y=22;m.dead=false;m.ang=Math.PI;m.wounds=0;m.def=undefined});
 const po=At.poolOptions(D,S,a,b,false);if(!po.ok){chk('pool',false);continue}const W=At.weaponsOf(D,A);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>/Pierce/.test((W[w].kw||[]).join(','))&&!/^melee/.test(W[w].rng))})).filter(x=>x.weapon!==undefined).slice(0,1);if(!ch.length){chk('arma con Pierce',false);continue}
 const px=+(((W[ch[0].weapon].kw||[]).find(x=>/^Pierce/.test(x))||'Pierce 0').split(' ')[1]);const supp0=G.tokens.suppression||0,gMinis0=G.minis.filter(m=>!m.dead).length;
 const R=run(S,a,b,ch,mul(sd*977+pn.length),pol);if(!R){chk('resolve s'+sd,false);continue}tested++;
 const ev=R.events,ro=ev.find(e=>e.t==='roll'),ge=ev.find(e=>e.t==='guardian'),gp=ev.find(e=>e.t==='gpierce'),sm=ev.find(e=>e.t==='atkSum'),df=ev.find(e=>e.t==='defense');const T=cf.an+' '+pn+' s'+sd+': ';
 if(process.env.DBG)console.log('DBG',cf.an,'H'+ro.dice.filter(x=>x==='hit').length,'n'+(ge?ge.n:'-'));const hitF=ro.dice.filter(x=>x==='hit').length,surF=ro.dice.filter(x=>x==='surge').length;
 if(!sm){continue}
 if(ge){withG++;chk(T+'G1 n='+ge.n+' ≤ '+cf.X+' y ≤ impactos posibles '+(hitF+surF),ge.n>=1&&ge.n<=cf.X&&ge.n<=hitF+surF);chk(T+'G2 dados guardian = n ('+ge.dice.length+')',ge.dice.length===ge.n);
  chk(T+'G2 Heridas del evento = Blank de sus dados ('+ge.wounds+')',ge.wounds===ge.dice.filter(x=>x==='blank').length);
  chk(T+'G3 el Guardian gana exactamente 1 Supresión ('+((S.units[g].tokens.suppression||0)-supp0)+')',S.units[g].defeated||(S.units[g].tokens.suppression||0)-supp0===1);
  chk(T+'G7 impactos finales '+sm.hits+' = tirados−n (±surge convertidos)',sm.hits+ge.n>=hitF&&sm.hits+ge.n<=hitF+surF);
  const nbAfter=ge.dice.filter(x=>x==='block').length,used=gp?gp.n:0;if(gp)withP++;
  chk(T+'G4 Pierce usado en Guardian '+used+' ≤ min('+px+', bloqueos '+(nbAfter+used)+')',used<=Math.min(px,nbAfter+used));
  if(pn!=='gmax_p0'){chk(T+'G4 política máxima: usado = min(Pierce, bloqueos)',used===Math.min(px,nbAfter+used));if(used===px&&px>0)both++}
  else chk(T+'G4 política 0: no se usa Pierce en el Guardian',used===0);
  chk(T+'G5 Pierce restante contra defensor = '+px+'−'+used+' ('+sm.pierce+')',sm.pierce===px-used);if(px-used>0&&used>0)leftover++;
  if(df){const bl0=df.dice.filter(x=>x==='block').length;chk(T+'G6 bloqueos finales = max(0,'+bl0+'−'+(px-used)+') ('+sm.blocks+')',sm.blocks===Math.max(0,bl0-(px-used)))}}
 else{chk(T+'sin Guardian: Pierce completo contra defensor ('+sm.pierce+')',sm.pierce===px);if(df){const bl0=df.dice.filter(x=>x==='block').length;chk(T+'sin Guardian: bloqueos finales = max(0,'+bl0+'−'+px+')',sm.blocks===Math.max(0,bl0-px))}}
 chk(T+'G8 Heridas = max(0, impactos+críticos−bloqueos) ('+sm.wounds+')',sm.wounds===Math.max(0,sm.hits+sm.crits-sm.blocks))}
chk('cobertura (ataques '+tested+', con Guardian '+withG+', Pierce en Guardian '+withP+', Pierce agotado '+both+', sobrante '+leftover+')',tested>=600&&withG>=120&&withP>=20);
console.log('ORÁCULO 482 (Guardian X + Pierce X) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Pierce 3 del ejemplo FAQ: ningún arma a distancia con Pierce 3, solo se prueba Pierce 2; varios Guardians a la vez; Protector/Divine Influence con Pierce)');
