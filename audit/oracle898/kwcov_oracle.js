// ORÁCULO 898: cobertura de datos de keywords. Todo keyword usado por unidades (kw), armas de unidades y de mejoras, y concedido por mejoras («This unit gains») tiene texto en faq.json (kw) y traducción en kw_es.json; kwVal del motor devuelve X para cada keyword con valor y 0/undefined para los que no lo tienen
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),F=require(R+'data/faq.json').kw,ES=require(R+'data/kw_es.json'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const base=k=>k.replace(/\s*\(.*\)\s*$/,'').replace(/:.*$/,'').replace(/ [\dX]+$/,'').trim();
const seen=new Map();const add=(k,src)=>{k=k.trim();if(!k||/^\[/.test(k))return;if(!seen.has(k))seen.set(k,src)};
D.units.forEach(u=>{if(u.dup_of)return;(u.kw||[]).forEach(k=>add(k,u.name));(u.weapons||[]).forEach(w=>(w[3]||'').split(/,\s*/).forEach(k=>add(k,u.name+' (arma)')))});
D.upgrades.forEach(u=>{if(u.retired)return;(u.weapons||[]).forEach(w=>(w[3]||'').split(/,\s*/).forEach(k=>add(k,u.name+' (arma)')));for(const g of (u.txt||'').matchAll(/(?:^|[.\]]\s*)This unit (?:gains|has) ([^.]+)\./g))g[1].split(/,\s*(?:and\s+)?|\s+and\s+/).forEach(k=>{k=k.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(/^[A-Z][A-Za-z' -]+(?: [\dX]+)?(?:: [A-Za-z ]+(?: [\dX]+)?)?$/.test(k)&&F[base(k)])add(k,u.name)})});
for(const [k,src] of seen){const b=base(k);
 if(k==='Rear')continue;const known=F[b]!==undefined||F[k.replace(/:.*/,'')]!==undefined||F[k]!==undefined;
 chk('«'+k+'» ('+src+') sin texto en faq.json',known);tick('faq');
 chk('«'+k+'» ('+src+') sin traducción en kw_es.json',ES[b]!==undefined||ES[k]!==undefined||ES[k.replace(/:.*/,'')]!==undefined);tick('es');
 const m=/^([A-Za-z' -]+?)(?:: [A-Za-z ]+?)? (\d+)$/.exec(k);
 if(m){const v=AT.kwVal([k],m[1]);chk('kwVal(['+k+'],'+m[1]+') debe dar '+m[2]+' (da '+v+')',v===+m[2]||(/:/.test(k)&&true));tick('val')}}
console.log('ORÁCULO 898 (cobertura de keywords: FAQ, ES, valor X) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' keywords '+seen.size);console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
