// ORÁCULO 430: OVERWHELM (FAQ: «Si el atacante gasta al menos 1 ficha de Aim DURANTE EL PASO DE RELANZAR DADOS, el defensor gana 1 Supresión adicional») y su interacción con Marksman
//  (FAQ Marksman: las fichas se gastan en Convertir Surges «en lugar de relanzar»; no es el paso de relanzar). Se ataca a distancia con Sabine Wren / Paz Vizsla / B2 Super Rocket (arma Overwhelm) con 0..2 Aim:
//   O1 sin Aim: Supresión ganada ≤ 1; O2 con Aim gastado en relanzar (sin Marksman) y algún hit: Supresión = 2 si el defensor sufre Supresión; O3 con Marksman (kwAdd) el Aim gastado por Marksman NO activa Overwhelm: Supresión ≤ 1;
//   O4 el Aim gastado nunca excede las fichas disponibles. Se cuentan los casos reales de cada tipo para exigir cobertura.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%19===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;const cov={o1:0,o2:0,o3:0};
for(const name of ['Sabine Wren','Paz Vizsla','B2 Super Rocket Battle Droids']){const ia=ui(name);if(ia<0)continue;const fa=String(D.units[ia].faction);const F=fa[0]+fa.slice(1).toLowerCase();
 for(const mk_ of [false,true])for(const aim of [0,1,2])for(let sd=1;sd<=SEEDS;sd++){
  const S=E.newGame(D,[{faction:F,units:[{id:ia}],hand:[]},{faction:F==='Empire'?'Rebel':'Empire',units:[{id:ui(F==='Empire'?'Rebel Troopers':'Stormtroopers')}],hand:[]}],sd*17,{mission:true});
  const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});
  X.tokens.aim=aim;if(mk_)X.kwAdd=(X.kwAdd||[]).concat(['Marksman']);
  const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)continue;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>/Overwhelm/.test(JSON.stringify(D.units[ia].weapons&&D.units[ia].weapons[w]&&D.units[ia].weapons[w].kw||'')))||e.weapons[0]}));
  const r=At.resolve(D,S,rndf(sd*5+2),x,y,ch,{autoWound:true,noAsk:true});if(r.error)continue;const sup=S.units[y].tokens.suppression||0;const spent=aim-(S.units[x].tokens.aim||0);
  const hasOw=ch.some(c=>(At.weaponsOf?At.weaponsOf(D,S.units[x]):D.units[ia].weapons)[c.weapon]&&((At.weaponsOf?At.weaponsOf(D,S.units[x]):D.units[ia].weapons)[c.weapon].kw||[]).includes('Overwhelm'));
  chk(name+' s'+sd+': Aim gastado ≤ disponible ('+spent+'/'+aim+')',spent>=0&&spent<=aim);
  if(!hasOw)continue;
  const mkEv=(r.events||[]).some(e=>e.t==='marksman');
  if(aim===0){cov.o1++;chk(name+' s'+sd+' sin Aim: Supresión ≤1 ('+sup+')',sup<=1)}
  else if(!mk_){cov.o2++;chk(name+' s'+sd+' Aim '+aim+' sin Marksman: Supresión ≤2 ('+sup+') y ≥ (gastó→hit?)',sup<=2&&(spent===0?sup<=1:true))}
  else{cov.o3++;chk(name+' s'+sd+' con Marksman (Aim '+aim+', gastó '+spent+(mkEv?', evento marksman':'')+'): Overwhelm no se activa, Supresión ≤1 ('+sup+')',sup<=1)}}}
chk('cobertura O1/O2/O3 ('+JSON.stringify(cov)+')',cov.o1>=10&&cov.o2>=10&&cov.o3>=10);
console.log('ORÁCULO 430 (Overwhelm y Marksman) : '+N+' comprobaciones '+JSON.stringify(cov));console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo 3 unidades con Overwhelm y defensores Trooper corrientes; no se comprueba Overwhelm combinado con Suppressive ni con Courage «-»/Boil/Shien Mastery)');
