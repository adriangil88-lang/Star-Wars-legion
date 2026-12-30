// ORÁCULO 1040: `restr.include` con claves type / rank / title / unit (sin aff, kw, alignment, faction): legal en una unidad sii cumple TODAS las claves presentes (cada clave: el dato de la unidad ∈ lista; «Heavy Droid Trooper» cuenta como «Droid Trooper»; «Vehicle» = tipos …Vehicle). Cubre Personal Combat Shield / Whipcord / Champion (Mandalorian Trooper + Commander/Operative), Combat Shields (Corps/SF/Support) y los Sniper de Strike Team (unidad + título). Todas las unidades legales del juego (mercenarios incl.).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const tin=(l,ty)=>l.some(t=>t===ty||(t==='Droid Trooper'&&ty==='Heavy Droid Trooper')||(t==='Vehicle'&&/Vehicle$/.test(ty))||(t==='Trooper'&&/Trooper$/.test(ty)));
let n=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.include||u.restr.aff||u.restr.or)return;const inc=u.restr.include;const ks=Object.keys(inc);if(!ks.length||ks.some(k=>!/^(type|rank|title|unit)$/.test(k)))return;if(!(inc.type||inc.rank||inc.title))return;if(/^[^.]+\. [^.]+ Only\./.test(u.txt||''))return;n++;
 good.forEach(([x,h])=>{const ty=(x.type||'').trim();const exp=(!inc.type||tin(inc.type,ty))&&(!inc.rank||inc.rank.includes(x.rank))&&(!inc.title||inc.title.includes(x.title))&&(!inc.unit||inc.unit.some(z=>z.toLowerCase()===x.name.toLowerCase()));
  const f=facOf(x);if(f===null&&!exp)return;chk('«'+u.name+'» en '+x.name+(x.title?' ('+x.title+')':'')+' ['+ty+' '+x.rank+']',bad(h,f,i)===!exp)})});
console.log('ORÁCULO 1040 (restr type/rank/title): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
