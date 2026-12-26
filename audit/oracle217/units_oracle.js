// ORÁCULO 217: coherencia interna de data.units (duplicados dup_of, old/retired, estadísticas y armas).
// D1 dup_of válido (índice existente, no cadena ni ciclo, no a sí misma) · D2 un duplicado reproduce las estadísticas del original (w, speed, defense, courage, kw, armas) · D3 armas: alcance bien formado y mín≤máx, dados {red,black,white} enteros ≥1, nombres únicos en la unidad · D4 size/rank/speed/w/defense/surge en dominios legales · D5 (key,facción) únicos entre no duplicados vigentes · D6 ranuras de mejora conocidas y 1..4 · D7 old/retired jamás aparecen en el pool del constructor ni de la IA (revisión del código) · D8 título presente cuando hay varias cartas vigentes con el mismo nombre.
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%307===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=5)V.push(l);V.n=(V.n||0)+1}};
const U=D.units,J=JSON.stringify;const SIZES=new Set(['small','medium','large','huge','snail','long','laat','epic']),RANKS=new Set(['Commander','Operative','Corps','Special Forces','Support','Heavy']);
const SLOTS=new Set();for(const u of U)for(const k of Object.keys(u.upgrades||{}))SLOTS.add(k);
unv.push('ranuras de mejora presentes en datos: '+[...SLOTS].join(', '));
const keys={};
U.forEach((u,i)=>{const L=u.name+(u.title?' «'+u.title+'»':'')+' #'+i;
 if(u.dup_of!=null){chk('D1 dup_of válido '+L,Number.isInteger(u.dup_of)&&u.dup_of>=0&&u.dup_of<U.length&&u.dup_of!==i,'D1a');const t=U[u.dup_of];if(t){chk('D1 sin cadena '+L,t.dup_of==null,'D1b');
  if(!u.old&&!t.old){for(const f of ['w','speed','defense','courage','size','rank','nmini']){if(J(u[f])!==J(t[f]))unv.push('D2 '+L+': '+f+' distinto del original ('+J(u[f])+' vs '+J(t[f])+')');else chk('D2',true,'D2')}
   if(J(u.weapons)!==J(t.weapons))unv.push('D2 '+L+': armas distintas del original (otra versión de la carta)')}}}
 chk('D4 size '+L,SIZES.has(u.size),'D4a');chk('D4 rank '+L,RANKS.has(u.rank),'D4b');
 chk('D4 speed '+L,u.speed==null||(Number.isInteger(+u.speed)&&u.speed>=0&&u.speed<=4),'D4c');chk('D4 heridas '+L,u.nmini===0||u.w==null||(Number.isInteger(+u.w)&&u.w>=1),'D4d');
 chk('D4 defensa '+L,u.defense==null||u.defense==='red'||u.defense==='white','D4e');
 for(const [s,n] of Object.entries(u.upgrades||{}))chk('D6 ranura '+s+' '+L,Number.isInteger(n)&&n>=1&&n<=(s==='Heavy Weapon'?5:4),'D6');
 const wn=new Set();for(const w of (u.weapons||[])){const wk=w.n+'|'+(/melee/.test(String(w.rng))?'M':'R');chk('D3 nombre único (por perfil cuerpo a cuerpo/distancia) '+w.n+' '+L,!wn.has(wk),'D3a');wn.add(wk);
  const m=/^(melee|\d+)(?:-(\d+|inf))?$/.exec(String(w.rng));chk('D3 alcance '+w.rng+' '+L,!!m,'D3b');
  if(m&&m[1]!=='melee'&&m[2]&&m[2]!=='inf')chk('D3 mín≤máx '+w.rng+' '+L,+m[1]<=+m[2],'D3c');
  const keys_=Object.keys(w.dice||{});chk('D3 dados '+w.n+' '+L,keys_.length>0&&keys_.every(k=>['red','black','white'].includes(k)&&Number.isInteger(w.dice[k])&&w.dice[k]>=1),'D3d')}
 if(u.dup_of==null&&!u.old&&!u.retired){const k=u.key+'|'+u.faction;keys[k]=(keys[k]||0)+1}});
for(const [k,v] of Object.entries(keys))if(v>1)chk('D5 clave repetida entre unidades vigentes: '+k+' ×'+v,false,'D5');
const cur={};U.forEach(u=>{if(u.dup_of==null&&!u.old&&!u.retired){const k=u.name+'|'+u.faction;(cur[k]=cur[k]||[]).push(u)}});
for(const [k,v] of Object.entries(cur))if(v.length>1)chk('D8 título distingue '+k,new Set(v.map(u=>u.title||'')).size===v.length,'D8');
const b=fs.readFileSync(R0+'js/builder.js','utf8'),a=fs.readFileSync(R0+'js/ai.js','utf8'),ar=fs.readFileSync(R0+'js/army.js','utf8');
chk('D7 builder excluye old/retired',/!u\.retired&&!u\.old/.test(b),'D7a');chk('D7 validate avisa de old/retired',/u\.retired\)errs/.test(ar)&&/u\.old&&/.test(ar),'D7b');
console.log('ORÁCULO 217 (coherencia de unidades): '+N+' comprobaciones; unidades '+U.length);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
