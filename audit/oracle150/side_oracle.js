// Oráculo 150 (independiente): LIGHT SIDE / DARK SIDE (reglamento p.16: «Rebel Alliance y Galactic Republic son el Light Side; Galactic Empire y Separatist Alliance el Dark Side»).
//  ELEG: las mejoras «Light Side Only» / «Dark Side Only» (12) × todas las unidades con ranura Force: Army.upgradeAllowed debe permitirlas exactamente cuando el bando de la
//        facción de la unidad coincide; las unidades Mercenary quedan fuera (el reglamento dice que lo declara cada ejército: UNVERIFIED).
//  EFEC: Hope (Inspire 1), Fear (Demoralize 1), Thirst for Power (Vicious 2) con Luke Skywalker (Light) / Darth Vader (Dark): palabra clave activa con la mejora y ausente sin ella.
// Mutaciones: MUT=elig (invierte la elegibilidad esperada), eff (exige un keyword ajeno).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),Army=require(J+'army.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<20)V[id].ej.push(m.slice(0,220))};
const SIDE={REBEL:'Light',REPUBLIC:'Light',EMPIRE:'Dark',SEPARATIST:'Dark'};
const ups=D.upgrades.filter(x=>!x.retired&&/^(Light|Dark) Side Only\./.test(x.txt||''));
const forceUnits=D.units.filter(u=>!u.dup_of&&u.upgrades&&u.upgrades.Force>0);
let N=0;const unv=new Set();
for(const up of ups){const side=/^Light/.test(up.txt)?'Light':'Dark';
 for(const u of forceUnits){const f=String(u.faction).toUpperCase();if(!SIDE[f]){unv.add(u.name+' ('+u.faction+'): sin bando por facción (lo declara el ejército)');continue}
  let want=SIDE[f]===side;if(process.env.MUT==='elig'&&u.name==='Luke Skywalker')want=!want;
  let got;try{got=!!Army.upgradeAllowed(up,u,false,[],null,null)}catch(e){viol('CRASH',up.name+' '+u.name+': '+e.message);continue}
  N++;if(got!==want)viol('ELEG',up.name+' ('+side+') con '+u.name+' ('+f+'): motor '+got+' esperado '+want)}}
// efectos
const so=D.commands.find(c=>c.name==='Standing Orders').i;const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const EFF=[['Hope','Luke Skywalker','Rebel',/^Inspire 1$/],['Fear','Darth Vader','Empire',/^Demoralize 1$/],['Thirst for Power','Darth Vader','Empire',/^Vicious 2$/]];
for(const [un,who,fac,re] of EFF){const upI=D.upgrades.findIndex(x=>x.name===un&&!x.retired);if(upI<0){viol('DATA','falta mejora '+un);continue}
 const mk=w=>E.newGame(D,[{faction:fac,units:[Object.assign({id:nm(who)},w?{upgrades:[upI]}:{})],hand:[so]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:nm(fac==='Rebel'?'Darth Vader':'Luke Skywalker')}],hand:[so]}],3,{});
 const S0=mk(false),S1=mk(true);const k0=At.ukw(D,S0.units[S0.players[0].units[0]]),k1=At.ukw(D,S1.units[S1.players[0].units[0]]);N++;
 const rx=process.env.MUT==='eff'&&un==='Hope'?/^Zzyzx$/:re;
 if(!k1.some(k=>rx.test(k)))viol('EFEC',un+' con '+who+': falta palabra clave del texto; tiene '+JSON.stringify(k1.slice(-6)));
 if(k0.some(k=>re.test(k))&&un!=='Thirst for Power')unv.add(un+': '+who+' ya tenía la palabra clave sin la mejora')}
const ks=Object.keys(V);
console.log('ORÁCULO 150 (Light/Dark Side): '+ups.length+' mejoras × '+forceUnits.length+' unidades con ranura Force, '+N+' comprobaciones');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: '+unv.size);if(process.env.LIST)[...unv].forEach(x=>console.log('  - '+x));
