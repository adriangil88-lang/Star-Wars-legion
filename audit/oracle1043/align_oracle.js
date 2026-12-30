// ORÁCULO 1043: mejoras de Fuerza con `restr.include.alignment` (Light/Dark) sobre un Mercenary con ranura Force (Maul): Shadow Collective está alineada con el Lado Oscuro (solo Dark; Light «no permitida»); Ohnaka Gang y Mandalorian Clans admiten ambos; sin Battle Force un Mercenary no tiene alineamiento (ninguno). Alineamiento por facción para las no mercenarias: Rebel/Republic = Light, Empire/Separatist = Dark (todas las unidades con ranura Force).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const units=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.upgrades&&x.upgrades.Force>0);
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:null};
const bad=(h,f,i,bf)=>(A.validate(D,{format:'standard',limit:3000,faction:f,battleForce:bf||undefined,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.include||!u.restr.include.alignment||u.restr.include.alignment.length!==1)return;const al=u.restr.include.alignment[0];n++;
 units.forEach(([x,h])=>{const mk=x.faction==='MERCENARY'||(x.kw||[]).some(k=>/^Mercenary/i.test(k));
  if(!mk){const side=/^(REBEL|REPUBLIC)$/.test(x.faction)?'Light':'Dark';chk('«'+u.name+'» ('+al+') en '+x.name+' ['+x.faction+']',bad(h,facN[x.faction],i)===(side!==al));return}
  if(x.faction!=='MERCENARY')return;
  chk('«'+u.name+'» ('+al+') en '+x.name+' con Shadow Collective',bad(h,null,i,'shadow')===(al!=='Dark'));
  chk('«'+u.name+'» ('+al+') en '+x.name+' con Ohnaka Gang: admite ambos',!bad(h,null,i,'ohnaka'));
  chk('«'+u.name+'» ('+al+') en '+x.name+' con Mandalorian Clans: admite ambos',!bad(h,null,i,'mando'))})});
console.log('ORÁCULO 1043 (alineamiento de mejoras de Fuerza): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
