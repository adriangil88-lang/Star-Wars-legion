/* Oráculo 1077: mejoras «This unit gains …» sin anfitriona automática en 1076 (Only por icono/lado/Vehicle): anfitrión elegido a mano por ranura. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const A=require(J+'/attack.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const up=(nm)=>D.upgrades.findIndex(u=>u.name===nm&&!u.retired);
const un=(nm,fac)=>D.units.findIndex(u=>u.name===nm&&(!fac||u.faction===fac)&&!u.dup_of);
const CASES=[['Hope','Luke Skywalker','REBEL',['Inspire 1']],['Fear','Darth Vader','EMPIRE',['Demoralize 1']],
 ['Engagement Protocols','AT-ST','EMPIRE',['AI: Attack, Move']],['Clan Saxon','Gar Saxon','MERCENARY',['Victory or Death']],
 ['Paz Vizsla','Bo-Katan Kryze','REBEL',['This Is the Way: Aim 1']],['Gar Saxon','Mandalorian Warriors','MERCENARY',['Compel']],['Viper Recon Droid','B1 Battle Droids','SEPARATIST',['Observe 2 (action)']],['Squadron Leader','T-47 Airspeeder','REBEL',null]];
for(const [u,h,f,ks] of CASES){const ui=up(u),hi=un(h,f);if(ui<0||hi<0){console.log('  (omitido: no existe',u,h,')');continue}
 const S=E.newGame(D,[{faction:f,units:[{id:hi,upgrades:[ui]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],4,{});
 const id=Object.keys(S.units).find(x=>S.units[x].owner===0);const kw=A.ukw(D,S.units[id]).map(x=>x.toLowerCase());
 chk(`${u}: la mejora queda equipada en ${h}`,(S.units[id].upgrades||[]).includes(ui));
 if(ks)for(const g of ks)chk(`${u} → ${h}: gana «${g}»`,kw.includes(g.toLowerCase()))}
console.log(`ORÁCULO 1077 (mejoras con anfitrión a mano): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
