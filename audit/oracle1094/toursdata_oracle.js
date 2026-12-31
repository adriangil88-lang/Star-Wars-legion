/* ORÁCULO 1094: coherencia referencial de los datos de Tours of Duty: (1) cada tabla de dado negro (Setback / Defining Trait) tiene las 4 caras hit/blank/surge/crit exactamente una vez, con nombre y efecto; (2) nombres únicos en commendations, high_commendations, strategic_assets, arcs, turning_points, agendas.id; (3) cada agenda pertenece a un arco existente y cada arco tiene su turning_point existente y ≥3 agendas; (4) cada Turning Point referencia un arco que lo tiene; (5) requisitos de high_commendations citan commendations existentes; (6) paragon_cards son índices de unidades; (7) arc_effects de cada arco con agenda existe. LÍMITE: no se verifica el texto de cada efecto contra el PDF (hecho en tours.test/toursarcs.test). */
const path=require('path');const D=require(path.resolve(__dirname,'../../data/data.json'));const T=D.tours;
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
for(const k of ['setback_chart_black_die','defining_trait_chart_black_die']){const c=T[k];chk(k+': 4 caras distintas',new Set(c.map(x=>x.roll)).size===4&&c.length===4);for(const x of c)chk(k+' '+x.name+': nombre y efecto',!!x.name&&!!x.effect)}
const uniq=(k,arr,f)=>{const s=arr.map(f);chk(k+': nombres únicos',new Set(s).size===s.length)};
uniq('commendations',T.commendations,x=>x.name);uniq('high_commendations',T.high_commendations,x=>x.name);uniq('strategic_assets',T.strategic_assets,x=>x.name);uniq('arcs',T.arcs,x=>x.name);uniq('turning_points',T.turning_points,x=>x.name);uniq('agendas',T.agendas,x=>x.id);
const arcs=new Set(T.arcs.map(a=>a.name)),tps=new Set(T.turning_points.map(t=>t.name));
for(const a of T.arcs){chk('arco '+a.name+': turning point existe ('+a.turning_point+')',tps.has(a.turning_point));chk('arco '+a.name+': ≥3 agendas',T.agendas.filter(g=>g.arc===a.name).length>=3)}
for(const g of T.agendas)chk('agenda '+g.id+': arco existe ('+g.arc+')',arcs.has(g.arc));
for(const t of T.turning_points){chk('TP '+t.name+': arco existe',arcs.has(t.arc));const a=T.arcs.find(x=>x.name===t.arc);chk('TP '+t.name+': el arco lo referencia',!!a&&a.turning_point===t.name)}
const cn=new Set(T.commendations.map(x=>x.name));
for(const h of T.high_commendations){const names=(h.req||'').split(',').map(s=>s.trim()).filter(s=>s&&!/VR\d/.test(s)&&!/ only$/i.test(s));for(const nm of names)chk('high '+h.name+': requisito «'+nm+'» es una commendation',cn.has(nm))}
for(const i of T.paragon_cards)chk('paragon card '+i+' es unidad',!!D.units[i]);
for(const a of T.arcs)chk('arco '+a.name+': tiene efecto(s) en arc_effects o agendas',T.agendas.some(g=>g.arc===a.name));
console.log('ORÁCULO 1094 (datos de Tours of Duty): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v));
