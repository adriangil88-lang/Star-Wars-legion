// ORÁCULO 1035: mejoras «<Battle Force> Only.» (nombre tomado de data.battleforces, no de BFONLY): sin esa Battle Force → «no permitida (restricción)»; con su Battle Force (army.battleForce=id) → no hay error de restricción en la unidad indicada; con OTRA Battle Force → no permitida.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const bad=(h,f,i,bf)=>(A.validate(D,{format:'standard',limit:3000,faction:f,battleForce:bf||undefined,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';const b=D.battleforces.find(z=>new RegExp('(^|\\. )'+z.name.replace(/[()]/g,'\\$&')+' Only\\.').test(t));if(!b)return;
 const m=/^(.+?) Only\./.exec(t);const toks=m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map(s=>s.trim());const hs=good.filter(([x])=>toks.includes(x.name));if(!hs.length)return;n++;
 const [x,h]=hs[0];const other=D.battleforces.find(z=>z.id!==b.id&&z.id!=='irreg');
 chk('«'+u.name+'» sin Battle Force: no permitida en '+x.name,bad(h,facOf(x),i,null));
 chk('«'+u.name+'» con '+b.name+': sin error de restricción en '+x.name,!bad(h,facOf(x),i,b.id));
 chk('«'+u.name+'» con otra Battle Force ('+other.name+'): no permitida',bad(h,facOf(x),i,other.id))});
console.log('ORÁCULO 1035 (mejoras exclusivas de Battle Force): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
