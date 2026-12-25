// ORÁCULO 202: coste y límites de ejército (Army.validate) contra un recálculo independiente sobre ejércitos aleatorios (sin Fuerza de Batalla ni credos).
//  P1 points == Σ puntos de unidades + Σ puntos de mejoras (salvo casos especiales conocidos: Jyn's SE-14); P2 ok ⇒ points ≤ límite y cada rango dentro de [min,max] del formato (recuento independiente);
//  P3 points > límite ⇒ ok=false y error «Puntos»; P4 límite por defecto 800/500/600 y límites máximos 1000/500/600 (un límite mayor que el máximo del formato no puede dar ok);
//  P5 rango por encima del máximo ⇒ error; Comandante 0 ⇒ error; P6 una carta única (•) repetida ⇒ error; P7 validate no muta el ejército y es determinista; P8 ok ⇒ sin errores y errors vacío (consistencia).
const path=require('path');const R=path.join(__dirname,'../../');const D=require(R+'data/data.json'),A=require(R+'js/army.js');
const G=+process.env.G||600;let V=[],N=0,unv=[],seen={},st={ok:0,bad:0,over:0,gen:0};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%401===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=3&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
let seed=987654;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)];
const FM={standard:{def:800,max:1000,ranks:{Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2]}},skirmish:{def:500,max:500,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}},recon:{def:600,max:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}}};
const facs=['Empire','Rebel','Republic','Separatist'];const U=f=>D.units.map((u,i)=>({u,i})).filter(x=>x.u.img&&x.u.dup_of==null&&!x.u.retired&&String(x.u.faction).toLowerCase()===f.toLowerCase());
const UP=D.upgrades.map((u,i)=>({u,i})).filter(x=>x.u.img&&!x.u.retired&&Number.isInteger(x.u.points));
for(let g=0;g<G;g++){const f=pick(facs),fmt=pick(['standard','skirmish','recon']),pool=U(f);if(pool.length<5)continue;const n=2+Math.floor(rnd()*8);const units=[];for(let k=0;k<n;k++){const x=pick(pool);const ups=[];const m=Math.floor(rnd()*3);for(let j=0;j<m;j++)ups.push(pick(UP).i);units.push({id:x.i,upgrades:ups})}
 const army={format:fmt,faction:f,units},snap=JSON.stringify(army);const r=A.validate(D,army),r2=A.validate(D,army);
 chk('P7 validate no muta el ejército',JSON.stringify(army)===snap,'P7');chk('P7 determinista',JSON.stringify(r)===JSON.stringify(r2),'P7b');
 const special=units.some(x=>x.upgrades.some(i=>D.upgrades[i].name==="Jyn's SE-14 Blaster"));
 let pts=0;const rk={};for(const e of units){pts+=D.units[e.id].points;rk[D.units[e.id].rank]=(rk[D.units[e.id].rank]||0)+1;for(const i of e.upgrades)pts+=D.upgrades[i].points}
 if(!special)chk('P1 puntos '+r.points+' ≠ recálculo '+pts+' ('+fmt+')',r.points===pts,'P1');
 chk('P4 límite por defecto '+fmt+' = '+r.limit,r.limit===FM[fmt].def,'P4');
 if(r.ok){st.ok++;chk('P2 ok ⇒ puntos ≤ límite ('+r.points+'/'+r.limit+')',r.points<=r.limit,'P2a');for(const [k,[lo,hi]] of Object.entries(FM[fmt].ranks)){const c=rk[k]||0;chk('P2 ok ⇒ rango '+k+' en ['+lo+','+hi+'] (hay '+c+', '+fmt+')',c>=lo&&c<=hi,'P2b')}}else st.bad++;
 chk('P8 ok ⇔ sin errores',r.ok===(r.errors.length===0),'P8');
 if(pts>r.limit&&!special){st.over++;chk('P3 puntos>límite ⇒ no ok',!r.ok&&r.errors.some(e=>/Puntos/.test(e)),'P3')}
 for(const [k,[lo,hi]] of Object.entries(FM[fmt].ranks)){const c=rk[k]||0;if(c>hi)chk('P5 rango '+k+' '+c+'>'+hi+' ⇒ error ('+fmt+')',!r.ok,'P5a');if(k==='Commander'&&c===0)chk('P5 sin Comandante ⇒ error',!r.ok,'P5b')}}
// Segundo generador: listas sin mejoras con la estructura mínima legal (distintas, rangos dentro del formato) → deben salir legales cuando no pasan del límite
for(let g=0;g<G;g++){const f=pick(facs),fmt=pick(['standard','skirmish','recon']),pool=U(f);const by=r=>pool.filter(x=>x.u.rank===r&&x.u.bul===undefined||pool.filter(y=>y.u.rank===r).includes(x));const SPEC=/Equip|Heavy Weapon Team|Special Issue|Detachment|Mercenary|Entourage|Associate|Counterpart|Allies of Convenience|Flexible Response|Complete the Mission/;const R_=r=>pool.filter(x=>x.u.rank===r&&!(x.u.kw||[]).some(k=>SPEC.test(k)));
 const cm=R_('Commander'),co=R_('Corps');if(!cm.length||co.length<4)continue;const used=new Set(),units=[];const add=x=>{if(!x||used.has(x.u.name))return false;used.add(x.u.name);units.push({id:x.i,upgrades:[]});return true};
 add(pick(cm));const nco=FM[fmt].ranks.Corps[0]+Math.floor(rnd()*(FM[fmt].ranks.Corps[1]-FM[fmt].ranks.Corps[0]+1));let t=0;while(units.filter(e=>D.units[e.id].rank==='Corps').length<nco&&t++<30)add(pick(co));
 for(const rk of['Special Forces','Support','Heavy'])if(rnd()<.5){const a=R_(rk);if(a.length)add(pick(a))}
 const army={format:fmt,faction:f,units};const r=A.validate(D,army);let pts=0;const rk={};for(const e of units){pts+=D.units[e.id].points;rk[D.units[e.id].rank]=(rk[D.units[e.id].rank]||0)+1}
 chk('P1b puntos '+r.points+' = '+pts,r.points===pts,'P1b');st.gen++;
 if(pts<=r.limit&&!r.errors.length){st.ok++;for(const [k,[lo,hi]] of Object.entries(FM[fmt].ranks)){const c=rk[k]||0;chk('P2 ok ⇒ rango '+k+' en ['+lo+','+hi+'] ('+c+')',c>=lo&&c<=hi,'P2c')}}
 chk('P9 lista legal por estructura y puntos ('+fmt+', '+pts+'/'+r.limit+', '+f+') debería ser ok: '+r.errors.slice(0,2).join(' | ').slice(0,120),pts>r.limit||r.ok,'P9')}
// P4: límite superior al máximo del formato nunca da ok; límite explícito respetado
{const f='Empire',pool=U(f);const cmd=pool.find(x=>x.u.rank==='Commander'),co=pool.filter(x=>x.u.rank==='Corps').slice(0,3);const units=[cmd,...co].map(x=>({id:x.i,upgrades:[]}));const r=A.validate(D,{format:'standard',faction:f,units,limit:5});chk('P3 límite explícito 5 respetado',!r.ok&&r.limit===5,'P3b');
 const big=A.validate(D,{format:'skirmish',faction:f,units,limit:2000});chk('P4 límite 2000 en escaramuza (máx 500): no ok o límite recortado',!big.ok||big.limit<=500,'P4b')}
// P6 única repetida
{const un=D.units.find(u=>u.img&&u.dup_of==null&&u.bul>=1&&u.rank==='Commander'&&!u.retired);if(un){const r=A.validate(D,{format:'standard',faction:{EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'}[String(un.faction).toUpperCase()]||un.faction,units:[{id:un.id,upgrades:[]},{id:un.id,upgrades:[]}]});chk('P6 carta única repetida ('+un.name+') ⇒ error',!r.ok&&r.errors.length>0,'P6')}else unv.push('P6: no hay unidad con bul≥1 detectable en los datos')}
chk('cobertura: ejércitos ok/no ok/excedidos ('+st.ok+'/'+st.bad+'/'+st.over+') estructurados '+st.gen,st.over>20&&st.bad>100&&st.ok>50,'cov');
unv.push('ejércitos aleatorios sin Fuerza de Batalla ni credos: los descuentos especiales (Tools of the Trade, Veterans, Tenacity) y la validación de BF no se contrastan aquí (otros oráculos de Fuerzas de Batalla)');
unv.push('la legalidad de restricciones de mejoras por unidad se cubre en oráculos de mejoras');
console.log('ORÁCULO 202 (coste y límites de ejército): '+N+' comprobaciones, ok '+st.ok+', no ok '+st.bad+', excedidos '+st.over);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
