// ORÁCULO 1044: `restr.aff` + `include.unit` (Raiders: Raiding Party Leader, Gang Boss, Frenzied Gunner; clanes mandalorianos): legal en una unidad sii está en la lista Y su afiliación de dato (`aff`) pertenece a la lista de afiliaciones; unidades de otra afiliación o sin ella → «no permitida». Las unidades sin dato `aff` pero de la lista (clan elegido al montar) se comprueban por separado en los oráculos de Mandalorian.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const units=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.aff||!u.restr.include||!u.restr.include.unit)return;const r=u.restr;n++;
 units.forEach(([x,h])=>{const inL=r.include.unit.some(z=>z.toLowerCase()===x.name.toLowerCase());if(inL&&!x.aff)return;const exp=inL&&r.aff.includes(x.aff);const f=facOf(x);if(f===null&&!exp)return;
  chk('«'+u.name+'» en '+x.name+' [aff '+(x.aff||'-')+']',!bad(h,f,i)===exp)})});
/* Afiliación elegida por mejora (Clan Kryze/Wren/Saxon, Children of the Watch) o por defecto Creedless en Mandalorian Warriors/Initiates (effAff) */
const AFF=['Clan Kryze','Clan Wren','Clan Saxon','Children of the Watch'].map(a=>[a,D.upgrades.findIndex(z=>z.name===a&&!z.retired)]).filter(z=>z[1]>=0);
const badN=(h,i,extra,name)=>(A.validate(D,{format:'standard',limit:3000,faction:null,units:[{id:h,upgrades:[i].concat(extra)}]}).errors||[]).some(z=>z.includes('«'+name+'» no permitida'));
let n2=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.aff||!u.restr.include||!u.restr.include.unit)return;
 units.forEach(([x,h])=>{if(x.aff||!/^Mandalorian (Warriors|Initiates)$/.test(x.name)||!u.restr.include.unit.some(z=>z.toLowerCase()===x.name.toLowerCase()))return;n2++;
  chk('«'+u.name+'» en '+x.name+' sin clan elegido = Creedless',badN(h,i,[],u.name)===!u.restr.aff.includes('Creedless'));
  AFF.forEach(([a,ai])=>{if(A.validate(D,{format:'standard',limit:3000,faction:null,units:[{id:h,upgrades:[ai]}]}).errors.some(z=>z.includes('«'+a+'» no permitida')))return;chk('«'+u.name+'» en '+x.name+' con «'+a+'»',badN(h,i,[ai],u.name)===!u.restr.aff.includes(a))})})});
console.log('ORÁCULO 1044 (restr aff + unidad): '+nchk+' comprobaciones ('+n+' mejoras, '+n2+' unidades con clan elegido)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
