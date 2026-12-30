// ORÁCULO 1034: «<Unidad(es)> Only.» de mejoras (army.validate): si TODOS los términos son nombres exactos de unidad, la mejora es legal (sin error de restricción) en cada unidad con ese nombre y de su facción, y NO permitida en una unidad que no figure (Rebel Troopers / Stormtroopers).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const names=new Set(good.map(([x])=>x.name));
const neg=[['Rebel Troopers','Rebel'],['Stormtroopers','Galactic Empire']].map(([n,f])=>[good.find(([x])=>x.name===n),f]).filter(z=>z[0]);
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/^(.+?) Only\./.exec(u.txt||'');if(!m)return;if(/^[^.]*\. [^.]+ Only\./.test(u.txt||''))return;const toks=m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map(s=>s.trim());if(!toks.every(t=>names.has(t)))return;n++;
 good.filter(([x])=>toks.includes(x.name)).slice(0,3).forEach(([x,h])=>chk('«'+u.name+'» legal en '+x.name,!bad(h,facOf(x),i)));
 neg.forEach(([[x,h],f])=>{if(!toks.includes(x.name))chk('«'+u.name+'» NO permitida en '+x.name,bad(h,f,i))})});
console.log('ORÁCULO 1034 («Only» por nombre de unidad): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
