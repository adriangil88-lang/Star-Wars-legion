// ORÁCULO 1039: mejoras cuyo texto «Only» no es clasificable (iconos, abreviaturas): se comprueba que el motor cumple su `restr` estructurado de unidades (include.unit): legal en cada unidad nombrada y NO permitida en el resto de unidades de su misma facción (muestra). Discrepancias texto↔restr conocidas se listan como UNVERIFIED dentro de la propia salida (sin fuente oficial).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY');
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const UNV={'Cassian Andor (Sniper Config)':'texto «[Rebel, Corps] Unit» vs restr Rebel Troopers/Rebel Commandos','Tristan Wren':'texto con iconos de Clan Wren/Phoenix vs restr de 4 unidades','Jyn Erso':'texto «Guerrilla» vs nombre de dato «Guerilla Troopers»'};
let n=0;const unv=[];
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.include)return;const inc=u.restr.include;if(u.restr.aff||inc.faction||!inc.unit||inc.title||inc.aff||inc.type||inc.rank||inc.kw||inc.alignment)return;if(!/ Only\./.test(u.txt||''))return;if(/^[^.]+\. [^.]+ Only\./.test(u.txt||''))return;
 const hs=good.filter(([x])=>inc.unit.includes(x.name));if(!hs.length)return;n++;if(UNV[u.name])unv.push(u.name+': '+UNV[u.name]);
 hs.slice(0,3).forEach(([x,h])=>chk('«'+u.name+'» legal en '+x.name,!bad(h,facN[x.faction],i)));
 const fac=hs[0][0].faction;good.filter(([x])=>x.faction===fac&&!inc.unit.includes(x.name)).slice(0,6).forEach(([x,h])=>chk('«'+u.name+'» NO permitida en '+x.name,bad(h,facN[x.faction],i)))});
console.log('ORÁCULO 1039 (restr include.unit): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');unv.forEach(z=>console.log('UNVERIFIED '+z));
