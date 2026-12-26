// ORÁCULO 380: Blizzard Force (DOC61 p.5, imagen): «Imperial Probe Droid units in this army do not have the Detachment keyword» — sin requisito de anfitrión ni ranura extra de Special Forces; fuera de Blizzard Force el Detachment sí exige anfitrión y suma ranura.
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%7===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&u.dup_of==null&&!u.retired&&u.img).map(([,i])=>i)[0];
const P=idx('Imperial Probe Droid'),V=idx('Darth Vader'),SN=idx('Snowtroopers'),ST=idx('Stormtroopers'),ATST=idx('AT-ST');
const val=(bf,ids)=>(A.validate(D,{faction:'Empire',battleForce:bf,format:'standard',limit:2000,units:ids.map(id=>({id,upgrades:[]}))}).errors||[]).join('|');
const det=s=>/Detachment requiere/.test(s),sf=s=>/Rango Special Forces: \d+>\d+/.test(s);
for(let np=1;np<=4;np++){
 for(const hosts of [0,1,2,4]){const base=hosts?[V].concat(Array(hosts-1).fill(ST)):[];const ids=base.concat(Array(np).fill(P));
  const eb=val('blizzard',ids),es=val(undefined,ids);
  ok(!det(eb),`Blizzard: ${np} Probe sin Detachment (hosts ${hosts})`);
  ok(sf(eb)===(np>3),`Blizzard: SF ${np}>3 esp ${np>3} :: ${eb.slice(0,100)}`);
  // fuera de Blizzard: cada Probe pide un anfitrión distinto sin Detachment
  const others=ids.length-np;ok(det(es)===(np>others),`Estándar: ${np} Probe, ${others} anfitriones, Detachment err=${det(es)}`)}}
console.log(`ORÁCULO 380 (Blizzard Probe Droid sin Detachment) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
