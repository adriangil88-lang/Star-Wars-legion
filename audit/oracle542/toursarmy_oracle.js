// ORÁCULO 542: Tours of Duty en Army.validate (entradas con `tours`). Fuente: data.tours.commendations (texto): Advanced Drill «ranura Training», Forward Patrol «ranura Grenades», Extra Equipment «ranuras Comms y Gear», Flexible Response «1 ranura Personnel y Flexible Response X (X = nº de ranuras Personnel)», y AEU (tours.aeu: no cuenta para el máximo de su Rango). Valores esperados calculados aquí desde data (ranuras impresas de cada unidad + ranuras extra), sin reutilizar army.js.
// S1 por cada ranura-tipo: con N=impresas+extra mejoras de ese tipo NO hay error «ranuras»; con N+1 SÍ (y sin tours.slots la N_extra ya da error); S2 Flexible Response X: error si hay <X mejoras, no si hay ≥X; S3 AEU: 1 unidad Corps extra sobre el máximo (6) con aeu → sin error de máximo; sin aeu → error.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const byType={};D.upgrades.forEach((u,i)=>{if(u&&!u.retired&&u.type)(byType[u.type]=byType[u.type]||[]).push(i)});
const slotErr=(v,t)=>v.errors.filter(e=>e.includes('ranuras '+t+' '));
const SL={'Advanced Drill':{Training:1},'Forward Patrol':{Grenades:1},'Extra Equipment':{Gear:1,Comms:1},'Flexible Response':{Personnel:1}};
// validación de que las comendaciones del data dicen eso (texto)
const cm=n=>D.tours.commendations.find(c=>c.name===n);
chk('datos: Advanced Drill = Training',/Training/.test(cm('Advanced Drill').effect));chk('datos: Forward Patrol = Grenades',/Grenades/.test(cm('Forward Patrol').effect));chk('datos: Extra Equipment = Comms+Gear',/Comms/.test(cm('Extra Equipment').effect)&&/Gear/.test(cm('Extra Equipment').effect));chk('datos: Flexible Response = Personnel',/Personnel/.test(cm('Flexible Response').effect));
const fac1=u=>FAC[String(u.faction).toUpperCase()];
const cands=D.units.map((u,i)=>({u,i})).filter(x=>x.u.rank==='Corps'&&!x.u.retired&&fac1(x.u)&&!(x.u.kw||[]).some(k=>/Detachment|Mercenary/.test(k))&&/Trooper$/.test(String(x.u.type).trim()));
const V=(F,i,ups,tours)=>Army.validate(D,{faction:F,format:'standard',units:[{id:i,upgrades:ups,tours}]});
for(const [cn,sl] of Object.entries(SL)){for(const [t,add] of Object.entries(sl)){const pool=byType[t]||[];
 let n=0;for(const x of cands){if(n>=6)break;const F=fac1(x.u);const pr=(x.u.upgrades||{})[t]||0;const need=pr+add+1;if(need>pool.length)continue;n++;cnt[cn+':'+t]=(cnt[cn+':'+t]||0)+1;
  const mk=k=>pool.slice(0,k);
  const withSl=Object.assign({},sl);
  chk(cn+' '+t+' '+x.u.name+': '+(pr+add)+' mejoras con tours.slots → sin error',slotErr(V(F,x.i,mk(pr+add),{slots:withSl}),t).length===0);
  chk(cn+' '+t+' '+x.u.name+': '+(pr+add+1)+' con tours.slots → error',slotErr(V(F,x.i,mk(pr+add+1),{slots:withSl}),t).length>0);
  chk(cn+' '+t+' '+x.u.name+': '+(pr+add)+' SIN tours.slots → error',slotErr(V(F,x.i,mk(pr+add),undefined),t).length>0);
  chk(cn+' '+t+' '+x.u.name+': '+pr+' impresas sin tours → sin error',slotErr(V(F,x.i,mk(pr),undefined),t).length===0)}}}
// S2 Flexible Response (tours.kw)
{let n=0;for(const x of cands){if(n>=6)break;const F=fac1(x.u);const pr=(x.u.upgrades||{}).Personnel||0;const X=pr+1;if(X>byType.Personnel.length||(x.u.kw||[]).some(k=>/^Flexible Response/.test(k)))continue;n++;cnt.S2=(cnt.S2||0)+1;
 const fr=e=>e.filter(s=>/Flexible Response/.test(s));
 const kw=['Flexible Response '+X];const A=x.i;
 chk('S2 '+x.u.name+': FR '+X+' con '+X+' mejoras → sin error',fr(V(F,A,byType.Personnel.slice(0,X),{kw,slots:{Personnel:1}}).errors).length===0);
 chk('S2 '+x.u.name+': FR '+X+' con '+(X-1)+' mejoras → error',fr(V(F,A,byType.Personnel.slice(0,X-1),{kw,slots:{Personnel:1}}).errors).length>0);
 chk('S2 '+x.u.name+': FR '+X+' sin ninguna mejora → error',fr(V(F,A,[],{kw,slots:{Personnel:1}}).errors).length>0)}}
// S3 AEU
{const rk=r=>D.units.map((u,i)=>({u,i})).filter(x=>x.u.rank==='Corps'&&!x.u.retired&&x.u.faction.toUpperCase()==='REBEL'&&x.u.img&&!(x.u.kw||[]).some(k=>/Detachment|Mercenary/.test(k))).sort((a,b)=>a.u.points-b.u.points||a.i-b.i);
 const cor=rk();const cmd=D.units.findIndex(u=>u.rank==='Commander'&&u.faction.toUpperCase()==='REBEL'&&!u.retired&&u.img&&!(u.kw||[]).some(k=>/Detachment|Mercenary/.test(k)));
 const maxMsg=e=>e.filter(s=>/Rango Corps: \d+>\d+/.test(s));
 const mkU=(n,aeu)=>[{id:cmd},...Array.from({length:n},(_,k)=>({id:cor[k%cor.length].i,tours:aeu&&k===n-1?{aeu:1}:undefined}))];
 const v6=Army.validate(D,{faction:'Rebel',format:'standard',limit:1000,units:mkU(6,false)});cnt.S3=1;
 chk('S3 base: 6 Corps sin error de máximo ['+maxMsg(v6.errors).join('|')+']',maxMsg(v6.errors).length===0);
 const v7=Army.validate(D,{faction:'Rebel',format:'standard',limit:1000,units:mkU(7,false)});chk('S3 7 Corps sin aeu → error de máximo',maxMsg(v7.errors).length>0);
 const v7a=Army.validate(D,{faction:'Rebel',format:'standard',limit:1000,units:mkU(7,true)});chk('S3 7 Corps con 1 aeu → sin error de máximo ['+maxMsg(v7a.errors).join('|')+']',maxMsg(v7a.errors).length===0);
 const v8a=Army.validate(D,{faction:'Rebel',format:'standard',limit:1000,units:mkU(8,true)});chk('S3 8 Corps con 1 aeu → error de máximo',maxMsg(v8a.errors).length>0)}
for(const k of Object.keys(cnt))chk('cobertura '+k+'='+cnt[k],cnt[k]>=1);
console.log('ORÁCULO 542 (Tours of Duty en Army.validate: ranuras de comendación, Flexible Response, AEU): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: ranuras de High Commendations; Hopeful/Feats of Valor/Field Modifications (stats en juego, no en validate); requisitos VR/Trooper-only de las comendaciones (los valida Tours.canAdd, no Army.validate); tours.slots del invitado en red no validados (decisión pendiente del usuario)');
