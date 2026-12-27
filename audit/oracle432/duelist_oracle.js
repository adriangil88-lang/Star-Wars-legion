// ORÁCULO 432: DUELIST (FAQ: «cuando hace un ataque Melee, si gasta 1 o más Aim DURANTE EL PASO DE RELANZAR dados de ataque, la reserva gana Pierce 1»; «se suma a los efectos normales de gastar Aim»).
//  Marksman gasta el Aim al convertir surges «en lugar de relanzar» y Lethal en Modificar dados: ninguno de los dos activa Duelist. Metamórfico con el mismo RNG, ataque MELEE de Wookiee Warriors / Wookiee Chieftain /
//  Mandalorian Warriors contra Stormtroopers (Pierce 1 solo cambia las salvaciones del defensor): resultado con Duelist == resultado de la MISMA unidad sin Duelist (kwLost) cuando el Aim se gastó solo con Marksman (no relanzar);
//  y cuando el Aim se gasta relanzando, el defensor nunca sufre MENOS heridas con Duelist que sin él (Pierce 1 solo quita bloqueos). También: sin Aim, Duelist no cambia nada.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||50;const cov={mk:0,rr:0,zero:0};
const run=(ia,F,aim,mk,duel,sd,def)=>{const S=E.newGame(D,[{faction:F,units:[{id:ia}],hand:[]},{faction:F==='Empire'?'Rebel':'Empire',units:[{id:def}],hand:[]}],sd*23,{mission:true});
 const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=20.9+i*.3;m.y=18;m.dead=false});X.tokens.aim=aim;
 if(mk)X.kwAdd=(X.kwAdd||[]).concat(['Marksman']);if(!duel)X.kwLost=(X.kwLost||[]).concat(['Duelist']);
 const po=At.poolOptions(D,S,x,y);if(!po.ok||!po.melee)return null;if(!At.ukw(D,S.units[x]).includes('Duelist')===duel)return null;
 const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));let r;try{r=At.resolve(D,S,rndf(sd*5+3),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 return {w:r.wounds,aim:S.units[x].tokens.aim,ev:r.events||[],spent:aim-S.units[x].tokens.aim}};
for(const [nm,f] of [['Wookiee Warriors','Rebel'],['Wookiee Chieftain','Republic'],['Mandalorian Warriors','Mercenary']]){const ia=ui(nm,f);if(ia<0)continue;const F=f;const def=ui('Stormtroopers','Empire');
 for(const aim of [0,1,2])for(const mk of [false,true])for(let sd=1;sd<=SEEDS;sd++){
  const a=run(ia,F,aim,mk,true,sd,def),b=run(ia,F,aim,mk,false,sd,def);if(!a||!b)continue;
  const tag=nm+' Aim '+aim+(mk?' +Marksman':'')+' s'+sd;
  if(aim===0){cov.zero++;chk(tag+': sin Aim Duelist no cambia las heridas ('+a.w+' vs '+b.w+')',a.w===b.w)}
  else if(mk){cov.mk++;chk(tag+': el Aim gastado solo por Marksman no activa Duelist (heridas '+a.w+' vs '+b.w+')',a.w===b.w&&a.spent===b.spent)}
  else{cov.rr++;chk(tag+': Duelist (Aim al relanzar) nunca reduce las heridas ('+a.w+' vs '+b.w+')',a.w>=b.w)}}}
chk('cobertura '+JSON.stringify(cov),cov.zero>=10&&cov.mk>=10&&cov.rr>=10);
console.log('ORÁCULO 432 (Duelist: Aim al relanzar vs Marksman) : '+N+' comprobaciones '+JSON.stringify(cov));console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (solo 3 unidades Duelist y defensor Stormtroopers; el efecto defensivo de Duelist —Dodge → Immune: Pierce— no se prueba aquí; Lethal+Duelist no probado)');
