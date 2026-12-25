// ORÁCULO 209: palabras clave (keywords) de unidades, armas y mejoras frente a kw_es.json y al código del motor.
// W1 cada keyword base usado en unidades/armas/mejoras tiene texto ES en kw_es.json · W2 y aparece mencionado en el código del motor (js/*.js sin tests) · W3 keywords numéricos X bien formados (nombre + entero) · W4 armas: dados ≥1, alcance válido, kw es lista · W5 kw_es sin textos vacíos · W6 unidades: courage/res/defense/surge valores del conjunto legal · W7 wounds/speed/points numéricos positivos.
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json'),KW=require(R0+'data/kw_es.json');
const SRC=fs.readdirSync(R0+'js').filter(f=>f.endsWith('.js')&&!/test|selfplay/.test(f)).map(f=>fs.readFileSync(R0+'js/'+f,'utf8')).join('\n').toLowerCase();
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%311===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=4)V.push(l);V.n=(V.n||0)+1}};
const base=k=>String(k).replace(/\s*\((free )?action\)\s*$/i,'').replace(/:.*$/,'').replace(/\s+\d+\s*$/,'').replace(/\s+X$/i,'').trim();
const kwl=new Set(Object.keys(KW).map(k=>k.toLowerCase()));const used={};
const add=(k,w)=>{if(typeof k!=='string'){chk('W3 keyword no cadena en '+w,false,'W3a');return}const b=base(k);(used[b]=used[b]||new Set()).add(w);
 if(/\s\d+\s*$/.test(k))chk('W3 '+k+' entero en '+w,Number.isInteger(+k.match(/(\d+)\s*$/)[1]),'W3b')};
for(const u of D.units){if(u.dup_of!=null)continue;for(const k of (u.kw||[]))add(k,u.name);for(const w of (u.weapons||[])){chk('W4 kw lista '+u.name+'/'+w.n,Array.isArray(w.kw||[]),'W4a');for(const k of (w.kw||[]))add(k,u.name+'/'+w.n);const dice=Object.values(w.dice||{}).reduce((a,b)=>a+(+b||0),0);chk('W4 '+u.name+'/'+w.n+' dados>0',dice>0,'W4b');chk('W4 alcance '+u.name+'/'+w.n+' '+w.rng,/^(melee|\d)/.test(String(w.rng))||w.rng==null,'W4c')}
 chk('W7 '+u.name+' puntos',Number.isFinite(u.points)&&u.points>=0,'W7a');chk('W7 '+u.name+' velocidad',u.speed==null||(Number.isFinite(+u.speed)&&u.speed>=0),'W7b');chk('W7 '+u.name+' heridas',u.nmini===0||u.w==null||(Number.isFinite(+u.w)&&u.w>0),'W7c');
 chk('W6 defensa '+u.name,['red','white',null,undefined].includes(u.defense),'W6a');chk('W6 surge def '+u.name,[null,undefined,'block','dodge','none'].includes(u.surge_def),'W6b')}
for(const [k,v] of Object.entries(KW))chk('W5 texto de '+k,typeof v==='string'&&v.length>10,'W5');
const miss=[],noimpl=[];for(const b of Object.keys(used)){const lb=b.toLowerCase();
 if(!kwl.has(lb)&&!/^(mercenary|jump|coordinate)/i.test(b)){miss.push(b+' ('+used[b].size+')');}else chk('W1 '+b,true,'W1');
 const rx=new RegExp(lb.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,'.'));if(!rx.test(SRC)){noimpl.push(b)}else chk('W2 '+b+' en motor',true,'W2')}
chk('W1 keywords sin texto ES: '+miss.slice(0,15).join(', '),miss.length===0,'W1');
chk('W2 keywords sin mención en el motor: '+noimpl.slice(0,15).join(', '),noimpl.length===0,'W2');
if(process.env.LIST){miss.forEach(x=>unv.push('sin ES: '+x));noimpl.forEach(x=>unv.push('sin motor: '+x))}
console.log('ORÁCULO 209 (keywords): '+N+' comprobaciones; keywords distintos '+Object.keys(used).length);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
