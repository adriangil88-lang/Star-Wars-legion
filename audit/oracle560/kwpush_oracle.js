// ORÁCULO 560 (estático sobre js/attack.js): ORDEN de las palabras clave añadidas a la reserva de ataque. Una palabra clave que se añade a `kws` DESPUÉS de construir la reserva (buildPool) solo funciona si su efecto se calcula DESPUÉS (con `kwVal(kws,…)`/`kws.includes(…)`) o si quien la añade aplica el efecto a mano; las que solo actúan dentro de buildPool sobre las armas (`wk`: Anti-Materiel X, Anti-Personnel X, Assault X, Sniper Team, Suppressive de arma, Versatile…) no hacen nada si se añaden después (bug #117: Special Munitions). Para cada `kws.push('Nombre …')` de resolve(): (1) existe un consumidor de ese nombre sobre `kws` en una línea POSTERIOR; (2) si el nombre es de los que buildPool consume sobre `wk`, la misma línea (o la siguiente) aplica `upgrade(colors,…)`. Env FILE=ruta alternativa de attack.js (mutaciones).
const fs=require('fs');const FILE=process.env.FILE||'/home/claude/star-wars-legion/js/attack.js';
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||4)===0)ok=!ok;if(!ok)viol.push(m)};
const L=fs.readFileSync(FILE,'utf8').split('\n');
const bpStart=L.findIndex(l=>/^function buildPool\(/.test(l)),rsStart=L.findIndex(l=>/^function resolve\(/.test(l));
chk('buildPool y resolve localizadas',bpStart>=0&&rsStart>bpStart);
const bpEnd=rsStart;const bp=L.slice(bpStart,bpEnd);
// palabras clave que buildPool consume sobre las armas (wk) o (kwVal(wk,'X')/wk.includes('X'))
const BP=new Set();for(const l of bp){for(const m of l.matchAll(/kwVal\(wk,'([A-Za-z\- ]+)'\)/g))BP.add(m[1]);for(const m of l.matchAll(/wk\.includes\('([A-Za-z\- ]+)'\)/g))BP.add(m[1])}
chk('buildPool consume sobre wk al menos Anti-Materiel, Anti-Personnel y Assault',['Anti-Materiel','Anti-Personnel','Assault'].every(k=>BP.has(k)));
const rs=L.slice(rsStart);const pushes=[];
rs.forEach((l,i)=>{for(const m of l.matchAll(/kws\.push\(((?:'[^']+'(?:,\s*)?)+)\)/g)){const names=[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);for(const n of names)pushes.push({line:rsStart+i+1,i,name:n,base:n.replace(/ [\dX]+$/,'')})}});
chk('hay empujes a kws en resolve',pushes.length>=12);
const consumed=(base,from)=>{const re=new RegExp("(kwVal\\(kws,'"+base+"'\\)|kws\\.includes\\('"+base+"'\\)|kws\\.(?:some|find|filter)\\([^)]*"+base+")");for(let j=from;j<rs.length;j++)if(re.test(rs[j]))return rsStart+j+1;return 0};
for(const p of pushes){tick('P');const c=consumed(p.base,p.i+1)||consumed(p.base,p.i);
 const man=BP.has(p.base)&&/upgrade\(colors,/.test(rs.slice(Math.max(0,p.i-1),p.i+3).join('\n'));chk('línea '+p.line+': «'+p.name+'» se añade a kws y tiene consumidor posterior sobre kws (línea '+c+') o aplica la mejora a mano',(c>0&&c>=p.line)||man);
 if(BP.has(p.base)){tick('B');const ctx=rs.slice(Math.max(0,p.i-1),p.i+3).join('\n');chk('línea '+p.line+': «'+p.name+'» lo consume buildPool sobre wk; el empuje posterior debe aplicar upgrade(colors,…) a mano',/upgrade\(colors,/.test(ctx))}}
// 3) los empujes de Special Munitions / Tank Hunting / Overcharged Blaster Packs aplican su mejora de dados a mano
const sm=rs.findIndex(l=>/Special Munitions/.test(l)&&/Anti-Materiel 2/.test(l));tick('S');chk('Special Munitions: Anti-Materiel 2 + upgrade(colors,2,1) contra Vehicle',sm>=0&&/Vehicle\$\/\.test\(dB\.type\.trim\(\)\)\)upgrade\(colors,2,1\)/.test(rs[sm]));
const th=rs.findIndex(l=>/Tank Hunting Munitions/.test(l)&&/Anti-Materiel 2/.test(l));tick('S');chk('Tank Hunting Munitions: Anti-Materiel 2 + upgrade vs Vehicle',th>=0&&/nm\[0\]==='T'&&\/Vehicle\$\/\.test\(dB\.type\.trim\(\)\)\)upgrade\(colors,2,1\)/.test(rs.slice(th,th+3).join('\n')));
const ob=rs.findIndex(l=>/Overcharged Blaster Packs/.test(l)&&/Anti-Personnel 2/.test(l));tick('S');chk('Overcharged Blaster Packs: Anti-Personnel 2 + upgrade vs Trooper',ob>=0&&/nm\[0\]==='O'&&\/Trooper\$\/\.test\(dB\.type\.trim\(\)\)\)upgrade\(colors,2,1\)/.test(rs.slice(ob,ob+3).join('\n')));
for(const k of ['P','B','S'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='B'?1:3));
console.log('ORÁCULO 560 (estático attack.js: orden de las palabras clave añadidas a la reserva respecto a buildPool): '+nchk+' comprobaciones '+JSON.stringify(cnt)+' wk='+JSON.stringify([...BP]));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: el efecto numérico de cada palabra clave añadida (oráculos de combate propios); empujes con nombres dinámicos (kws.push(k), kws.push(kw), kws.push(...m.kws)) no se analizan estáticamente; palabras clave que buildPool consume desde otras fuentes que wk');
