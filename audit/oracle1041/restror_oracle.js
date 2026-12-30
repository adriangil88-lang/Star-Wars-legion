// ORÁCULO 1041: `restr` con ramas `or` y/o `include.kw` (Yoda, Turbo-Charge, Dug In, Lying in Wait…): legal en una unidad (sin mejoras) sii cumple alguna rama; cada rama = AND de type/rank/title/unit y kw (alguno de la lista en los kw del dato de la unidad). Sin aff/alignment/faction. Todas las unidades legales.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired);
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const tin=(l,ty)=>l.some(t=>t===ty||(t==='Droid Trooper'&&ty==='Heavy Droid Trooper')||(t==='Vehicle'&&/Vehicle$/.test(ty))||(t==='Trooper'&&/Trooper$/.test(ty)));
const kwOf=x=>(x.kw||[]).map(k=>String(k).replace(/\s*\d+$/,'').trim());
const br=(b,x)=>{const ty=(x.type||'').trim();return (!b.type||tin(b.type,ty))&&(!b.rank||b.rank.includes(x.rank))&&(!b.title||b.title.includes(x.title))&&(!b.unit||b.unit.some(z=>z.toLowerCase()===x.name.toLowerCase()))&&(!b.kw||b.kw.some(k=>kwOf(x).includes(k)))};
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr)return;const r=u.restr;const branches=r.or?r.or:(r.include&&r.include.kw?[r.include]:null);if(!branches||r.aff||(r.include&&(r.include.aff||r.include.alignment||r.include.faction)))return;if(branches.some(b=>Object.keys(b).some(k=>!/^(type|rank|title|unit|kw)$/.test(k))))return;n++;
 good.forEach(([x,h])=>{const exp=branches.some(b=>br(b,x));const f=facOf(x);if(f===null&&!exp)return;chk('«'+u.name+'» en '+x.name+' ['+(x.type||'').trim()+' '+x.rank+' kw:'+kwOf(x).join('/')+']',bad(h,f,i)===!exp)})});
console.log('ORÁCULO 1041 (restr or / kw): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
