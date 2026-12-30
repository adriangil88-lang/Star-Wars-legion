// ORÁCULO 1038: «A, B or C Only.» con varios términos: cada término es nombre exacto de unidad, tipo, rango o bando (Light/Dark Side); la mejora es legal en una unidad sii cumple ALGUNO (unión). Solo mejoras cuyos términos son todos clasificables; unidades no mercenarias; primera cláusula únicamente.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY');
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const names=new Set(good.map(([x])=>x.name)),ranks=new Set(good.map(([x])=>x.rank)),types=new Set(good.map(([x])=>(x.type||'').trim()));
const kind=t=>names.has(t)?'n':ranks.has(t)?'r':types.has(t)?'t':/^(Light|Dark) Side$/.test(t)?'s':/^(Vehicle|Trooper)$/.test(t)?'g':null;
const hit=(t,x)=>{const k=kind(t),ty=(x.type||'').trim();return k==='n'?x.name===t:k==='r'?x.rank===t:k==='t'?(ty===t||(t==='Droid Trooper'&&ty==='Heavy Droid Trooper')):k==='s'?(t==='Light Side'?/^(REBEL|REPUBLIC)$/:/^(EMPIRE|SEPARATIST)$/).test(x.faction):t==='Vehicle'?/Vehicle$/.test(ty):/Trooper$/.test(ty)};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0,skip=0,yoda=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/^(.+?) Only\./.exec(u.txt||'');if(!m)return;if(/^[^.]+\. [^.]+ Only\./.test(u.txt||''))return;
 const toks=m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map(s=>s.trim());if(toks.length<2)return;if(u.name==='Yoda'){yoda++;return}if(!toks.every(kind)){skip++;return}n++;
 good.forEach(([x,h])=>chk('«'+u.name+'» ('+m[1]+') en '+x.name,bad(h,facN[x.faction],i)===!toks.some(t=>hit(t,x))))});
console.log('ORÁCULO 1038 («Only» con varios términos): '+nchk+' comprobaciones ('+n+' mejoras, '+skip+' no clasificables, '+yoda+' Yoda sin verificar: texto «Clone Trooper Infantry or Wookiee Trooper» vs restr por tipo Clone Trooper; sin fuente oficial)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
