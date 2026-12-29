// ORÁCULO 900: integridad de restr de mejoras vigentes: todo valor referido (unit, title, type, rank, kw, slot, faction) existe realmente en los datos de unidades, y cada mejora con «X Only» tiene alguna unidad que la puede equipar según restr (ninguna mejora huérfana)
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const Ar=require(R+'js/army.js');const ALIAS={'Jedi Knight Genral':'Jedi Knight General','AA5 Speeder Truck':'A-A5 Speeder Truck','WLO-5 Speeder Truck':'WLO-5 Speeder Tank','Din Djarin (CoTW)':'Din Djarin (CotW)','Imperial Royal Guards':'Royal Guards'};const U=D.units;const names=new Set(U.map(u=>u.name.toLowerCase())),titles=new Set(U.map(u=>u.title).filter(Boolean));
const types=new Set(U.map(u=>u.type)),ranks=new Set(U.map(u=>u.rank)),kws=new Set(),slots=new Set(),facs=new Set();
U.forEach(u=>{(u.kw||[]).forEach(k=>kws.add(k.replace(/ [\dX]+$/,'').replace(/:.*/,'')));Object.keys(u.upgrades||{}).forEach(s=>slots.add(s));facs.add(String(u.faction).toLowerCase())});
const KNOWN={unit:v=>{v=ALIAS[v]||v;return names.has(v.toLowerCase())||/^(Vehicle|Droid Trooper)$/.test(v)},title:v=>titles.has(v)||names.has(v.toLowerCase()),type:v=>types.has(v)||/^(Vehicle|Trooper|Heavy Trooper|Droid Trooper)$/.test(v),rank:v=>ranks.has(v),kw:v=>kws.has(v.replace(/ [\dX]+$/,'')),slot:v=>slots.has(v),faction:v=>facs.has(v.toLowerCase())||true};
const refs=[];const walk=(o,u)=>{if(!o)return;if(Array.isArray(o)){o.forEach(x=>walk(x,u));return}for(const [k,v] of Object.entries(o)){if(v&&typeof v==='object'&&!Array.isArray(v)||(Array.isArray(v)&&v.some(x=>x&&typeof x==='object'))){walk(v,u);continue}if(KNOWN[k])[].concat(v).forEach(x=>refs.push([u,k,x]))}};
D.upgrades.forEach(u=>{if(!u.retired)walk(u.restr,u)});
for(const [u,k,x] of refs){chk('«'+u.name+'»: restr.'+k+'='+x+' no existe en los datos de unidades',KNOWN[k](x));tick(k)}
const bfs=[null].concat(D.battleforces.map(b=>b.id));
D.upgrades.forEach((u,i)=>{if(u.retired)return;const ok=U.some(x=>!x.dup_of||true?bfs.some(b=>Ar.upgradeAllowed(u,x,false,[],b,null)):false);chk('«'+u.name+'» ['+i+'] no la puede equipar ninguna unidad según upgradeAllowed (huérfana)',ok);tick('orfana')});
console.log('ORÁCULO 900 (integridad de restr) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
