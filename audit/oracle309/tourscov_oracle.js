// Oráculo 309: cobertura de implementación de Tours of Duty — cada nombre/id de data.tours (efectos de arco, comendaciones, activos, setbacks, rasgos, ayudas, agendas, puntos de giro, cartas Paragon) debe tener manejo en el código (js/*.js no-test) o quedar listado como UNVERIFIED.
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%17===0)ok=!ok;if(!ok)V.push(m)}
const T=JSON.parse(fs.readFileSync(R+'data/data.json','utf8')).tours;
const files=fs.readdirSync(R+'js').filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)&&!/^(selfplay|train|trainworker)\.js$/.test(f));
const src=files.map(f=>fs.readFileSync(R+'js/'+f,'utf8')).join('\n');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'');
const nsrc=norm(src);
const lit=s=>src.includes(s)||nsrc.includes(norm(s));
const groups=[
 ['arc_effects',Object.keys(T.arc_effects)],
 ['commendations',T.commendations.map(c=>c.name)],
 ['high_commendations',T.high_commendations.map(c=>c.name)],
 ['strategic_assets',T.strategic_assets.map(c=>c.name)],
 ['setback',T.setback_chart_black_die.map(c=>c.name.replace(/ \d+$/,''))],
 ['defining_trait',T.defining_trait_chart_black_die.map(c=>c.name)],
 ['aid_requests',T.aid_requests.map(c=>c.name)],
 ['turning_points',T.turning_points.map(c=>c.name)],
 ['arcs',T.arcs.map(c=>c.name)],
 ['agendas',T.agendas.map(c=>c.name)]];
const miss={};let tot=0;
for(const [g,names] of groups){chk('G0 '+g+' no vacío',names.length>0);for(const n of names){tot++;const ok=lit(n);if(!ok)(miss[g]=miss[g]||[]).push(n)}}
// agendas: cada tipo de recompensa rw.k y cada id tiene tratamiento genérico en el código
const rks=[...new Set(T.agendas.map(a=>a.rw.k))];for(const k of rks)chk('H1 recompensa de agenda «'+k+'» tratada en el código',src.includes("'"+k+"'")||src.includes('"'+k+'"')||src.includes('.'+k+'==='));
chk('H2 ids de agenda únicos',new Set(T.agendas.map(a=>a.id)).size===T.agendas.length);
for(const a of T.agendas){chk('H3 agenda '+a.id+': need>0 y umbrales válidos',a.need>0&&Array.isArray(a.th)&&a.th.every(x=>x>0)&&T.arcs.some(r=>r.name===a.arc));chk('H4 agenda '+a.id+' tiene página',a.page>0)}
// reglas duras: estas SÍ deben estar nombradas explícitamente en el motor
const MUST=['Unsure','Battle-Fatigue','Battle-Shaken','Downtrodden','Captious Command','Tunnel Vision','Request Assistance','Combat Drop'];
for(const n of MUST)chk('M1 «'+n+'» manejado por nombre en el motor',lit(n));
// cada carta Paragon (ids) existe como imagen
for(const id of T.paragon_cards){const f=fs.readdirSync(R+'img').filter(x=>x.includes(String(id)));chk('P1 carta Paragon '+id+' tiene imagen',f.length>0)}
chk('P2 hay 4 cartas Paragon',T.paragon_cards.length===4);
chk('Z1 totales de datos: 33 efectos, 22 comendaciones, 6 altas, 8 activos, 7 ayudas, 10 puntos de giro, 10 arcos, 30 agendas',T.arc_effects&&Object.keys(T.arc_effects).length===33&&T.commendations.length===22&&T.high_commendations.length===6&&T.strategic_assets.length===8&&T.aid_requests.length===7&&T.turning_points.length===10&&T.arcs.length===10&&T.agendas.length===30);
const nm=Object.values(miss).reduce((s,a)=>s+a.length,0);
U.push('Nombres de data.tours revisados: '+tot+'; sin mención literal en js/ (pueden tratarse de forma genérica por datos): '+nm);
for(const g in miss)U.push(g+' ('+miss[g].length+'): '+miss[g].join('; '));
U.push('Que el nombre aparezca en el código no prueba que el efecto sea exacto: eso lo cubren tests ctfx/ctraits/ctgame y el oráculo 295 para los datos');
const out=['ORÁCULO 309 (cobertura de Tours of Duty en el código): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,600)));console.log(out.join('\n'));
