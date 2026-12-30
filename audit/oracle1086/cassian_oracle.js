/* ORÁCULO 1086: Cassian Andor (Sniper Config / Black Ops): la carta impresa dice «[icono Rebel] [icono rango Corps ▲] Unit Only» (icono ▲ sólido = Corps, Rulebook p.16 «Ranks and Rank Requirements»). Debe ser legal en toda unidad Rebel de rango Corps (no Mercenary, fuera de Fuerzas mercenarias) y NO en otras (Rebel Commandos = Special Forces/Support, Stormtroopers…). Bug #232: el dato decía «Rebel Troopers o Rebel Commandos». */
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const ups=D.upgrades.map((u,i)=>[u,i]).filter(([u])=>u&&!u.retired&&/^Cassian Andor \(/.test(u.name));chk('hay 2 caras de Cassian',ups.length===2);
const un=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const unitBad=(h,f)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[]}]}).errors||[]).some(z=>/no permitida/i.test(z));
for(const [u,i] of ups)for(const [x,h] of un){if(!facN[x.faction]||x.faction==='MERCENARY')continue;if(unitBad(h,facN[x.faction]))continue; /* unidad solo de una Battle Force (p. ej. Ewok Skirmishers): se omite */const merc=x.faction==='REBEL'&&(!!x.aff||x.name==='Weequay Pirates');
 const exp=x.faction==='REBEL'&&x.rank==='Corps'&&!merc;if(x.faction==='REBEL'&&x.rank==='Corps'&&merc)continue;
 chk(u.name+' '+(exp?'legal':'NO permitida')+' en '+x.name+' ('+x.faction+' '+x.rank+')',bad(h,facN[x.faction],i)===!exp)}
/* Yoda (Dev Update nov-2026, imagen de la carta): «Clone Trooper Infantry or [icono Republic] Wookiee Trooper Only» => unidad Clone Trooper Infantry, o Wookiee Trooper de facción Republic. Bug #233: el dato permitía cualquier tipo Clone Trooper (Marksmen, Phase I/II) y Wookiee de cualquier facción. */
{const yi=D.upgrades.findIndex(u=>u.name==='Yoda'&&!u.retired);for(const [x,h] of un){if(!facN[x.faction]||x.faction==='MERCENARY')continue;if(unitBad(h,facN[x.faction]))continue;
 const exp=x.name==='Clone Trooper Infantry'||(x.faction==='REPUBLIC'&&/Wookiee Trooper/.test(x.type));chk('Yoda '+(exp?'legal':'NO permitida')+' en '+x.name+' ('+x.faction+' '+x.type+')',bad(h,facN[x.faction],yi)===!exp)}}
console.log('ORÁCULO 1086 (Cassian Andor Rebel Corps y Yoda): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,15).join('\n'):'SIN VIOLACIONES');
