/* ORÁCULO 1093: cobertura de palabras clave y FAQ: (1) toda palabra clave de una unidad no retirada (nombre sin valor X/N ni «: objetivo») tiene explicación en data/kw_es.json; (2) kw_es no contiene entradas vacías; (3) todas las claves de faq.kw del reglamento FAQ y errata de faq.errata son textos no vacíos; (4) cada carta citada en faq.cards existe por nombre en unidades, mejoras o mandos. LÍMITE: no juzga la exactitud del texto de la FAQ (viene de la fuente oficial). */
const path=require('path');const R=p=>require(path.resolve(__dirname,'../../data/'+p));const D=R('data.json'),FAQ=R('faq.json'),KS=R('kw_es.json');
const MUT=process.env.MUT==='a';let n=0;const viol=[],lim=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const base=k=>k.replace(/:.*$/,'').replace(/\s+(X|\d+)(\s.*)?$/,'').trim();
const have=new Set(Object.keys(KS).map(k=>k.toLowerCase()));
const seen=new Set();
for(const u of D.units.filter(x=>!x.dup_of&&!x.retired))for(const k of u.kw||[]){const b=base(k);if(/\((free )?action\)$/i.test(b)||seen.has(b))continue;seen.add(b);chk('palabra clave «'+b+'» ('+u.name+') con texto en kw_es',have.has(b.toLowerCase()))}
for(const [k,v] of Object.entries(KS))chk('kw_es «'+k+'» no vacío',typeof v==='string'&&v.trim().length>10);
for(const sec of ['kw','errata'])for(const [k,v] of Object.entries(FAQ[sec]||{}))chk('faq.'+sec+' «'+k+'» texto',typeof v==='string'&&v.trim().length>5);
const names=new Set([...D.units.map(x=>x.name),...D.upgrades.map(x=>x.name),...D.commands.map(x=>x.name)].map(s=>s.toLowerCase()));
const cards=FAQ.cards;const cn=Array.isArray(cards)?cards.map(c=>c.n):Object.keys(cards||{});
for(const c of cn)chk('faq.cards «'+c+'» existe en datos',names.has(String(c).toLowerCase())||[...names].some(x=>x.includes(String(c).toLowerCase())||String(c).toLowerCase().includes(x)));
console.log('ORÁCULO 1093 (cobertura kw_es y FAQ): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,40).forEach(v=>console.log(v));
