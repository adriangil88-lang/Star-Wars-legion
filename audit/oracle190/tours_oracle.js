// ORÁCULO 190: coherencia interna de Tours of Duty (D.tours): tablas de dado negro (hit/blank/surge/crit), commendations y requisitos de High Commendation, arcos ↔ turning points ↔ mapas tp:, agendas ↔ arcos, imágenes tod_pNN, Register inicial 600/5 (reglamento).
const path=require('path'),fs=require('fs');const R=path.join(__dirname,'../../');const D=JSON.parse(fs.readFileSync(R+'data/data.json'));const T=D.tours;
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
chk('Register inicial 600 CP / 5 SP',T.register_start.combat_potential===600&&T.register_start.sp===5);
for(const k of ['setback_chart_black_die','defining_trait_chart_black_die']){const rolls=T[k].map(x=>x.roll).sort().join(',');chk(k+' 4 resultados distintos hit,blank,surge,crit',rolls==='blank,crit,hit,surge')}
chk('Active Recruiting +150 CP 1 SP',/150/.test(T.aid_requests.find(a=>a.id==='active_recruiting').effect)&&T.aid_requests.find(a=>a.id==='active_recruiting').cost==='1 SP');
const cn=new Set(T.commendations.map(c=>c.name));
for(const h of T.high_commendations){const req=String(h.req||'').split(',').map(s=>s.trim()).filter(s=>s&&!/^VR\d/.test(s)&&!/ only$/i.test(s));chk('High Commendation '+h.name+' requiere commendation existente',req.every(r=>cn.has(r)||T.high_commendations.some(x=>x.name===r)));chk(h.name+' exige VR',/VR\d/.test(h.req))}
const tpn=new Set(T.turning_points.map(t=>t.name));
for(const a of T.arcs){chk('arco '+a.name+' tiene turning point',tpn.has(a.turning_point));chk('arco '+a.name+' tiene mapa tp:',!!D.maps['tp:'+a.turning_point.toUpperCase()])}
for(const t of T.turning_points){chk('TP '+t.name+' tiene arco',T.arcs.some(a=>a.name===t.arc&&a.turning_point===t.name));chk('TP '+t.name+' tiene mapa',!!D.maps['tp:'+t.name.toUpperCase()]);chk('TP '+t.name+' con victoria y derrota',!!t.vic&&!!t.loss)}
const an=new Set(T.arcs.map(a=>a.name));for(const g of T.agendas)chk('agenda '+g.name+' pertenece a un arco',an.has(g.arc)&&g.need>0&&Array.isArray(g.th));
for(const f of fs.readdirSync(R+'img').filter(f=>/^tod_p\d+\.webp$/.test(f)));
for(const p of T.paragon_command_pages)chk('imagen tod_p'+p,fs.existsSync(R+'img/tod_p'+String(p).padStart(2,'0')+'.webp')||fs.existsSync(R+'img/tod_p'+p+'.webp'));
for(const a of T.arcs)for(const p of a.pages)chk('imagen página '+p+' de '+a.name,['tod_p'+p,'tod_p'+String(p).padStart(2,'0')].some(n=>fs.existsSync(R+'img/'+n+'.webp')));
unv.push('dice_icon_mapping marcado «DEDUCIDO» en data (iconos de dado no confirmados)');unv.push('agenda_note: mapeo icono→rango deducido de las cartas');
unv.push('texto de efectos (setbacks, traits, commendations, agendas) no se compara frase a frase con el PDF de Tours');
console.log('ORÁCULO 190 (Tours of Duty, coherencia): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
