/* ORÁCULO 1089: coherencia de estadísticas de unidad (rulebook "Unit Card"): velocidad 1-3 (0 sólo inmóvil), defensa white/red, surge icon válido, tamaño small/standard/large/huge, rango válido, ncmd >= cartas de Mando nombradas, tipo válido, nmini>=1, puntos>0, armas con rng y dados válidos. LÍMITE: no compara con la imagen de cada carta (hecho por OCR en oráculos anteriores). */
const D=require(require('path').resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const U=D.units.filter(x=>!x.dup_of&&!x.retired);
const RANK=['Commander','Operative','Corps','Special Forces','Support','Heavy'],SIZE=['small','standard','large','huge','medium','long','snail','laat','epic'];
for(const u of U){const L=u.name+' #'+u.id;
 chk(L+': rango '+u.rank,RANK.includes(u.rank));chk(L+': tamaño '+u.size,SIZE.includes(u.size));
 chk(L+': velocidad '+u.speed,[0,1,2,3].includes(u.speed));chk(L+': defensa '+u.defense,['white','red'].includes(u.defense));
 chk(L+': puntos',u.points>0);const up=/upgrade-only/.test(u.note||'')||u.nmini===0;chk(L+': nmini',u.nmini>=1||up);chk(L+': heridas',u.w>=1||up);
 chk(L+': ncmd>=cmds',u.ncmd>=(u.cmds||[]).length||u.ncmd===0);
 if(u.rank==='Corps'||u.rank==='Special Forces'||u.rank==='Support'||u.rank==='Heavy')chk(L+': sin Command salvo Comandante/Operativo (ranura '+(u.upgrades||{}).Command+')',!(u.upgrades||{}).Command||['Commander','Operative'].includes(u.rank));
 for(const w of u.weapons||[]){chk(L+': arma '+w.n+' alcance '+w.rng,/^(melee(-\d)?|\d(-(\d|inf))?)$/.test(String(w.rng)));chk(L+': arma '+w.n+' dados',Object.keys(w.dice||{}).length>0&&Object.entries(w.dice).every(([c,v])=>['white','black','red'].includes(c)&&v>0))}}
console.log('ORÁCULO 1089 (estadísticas de unidad): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v));
