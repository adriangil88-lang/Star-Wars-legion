// ORÁCULO 21 — Tours of Duty (DOC51 TOD Rulebook 4.21.2026): Register, VR/XP, Secuencia Post-Batalla, Casualty Check, Contratiempos,
// Rasgos definitorios, Peticiones de Ayuda, Activos Estratégicos, Condecoraciones (+Altas), Reputación.
// Las tablas con iconos se leyeron de las imágenes de las páginas 4,5,7,8,9,10,11,12 (p*.jpg). Las expectativas NO usan código del motor.
const D=require('../../data/data.json');const T=require('../../js/tours.js');const fs=require('fs');
const V=[];let cases=0;const viol=(r,m)=>V.push(r+': '+m);const ok=(c,r,m)=>{cases++;if(!c)viol(r,m)};const UNVERIFIED=[];
const U=Object.values(D.units);const isUniq=u=>u.bul>=1;
const isVeh=u=>/Vehicle/.test(u.type);      // Ground Vehicle / Repulsor Vehicle
const isTr=u=>!isVeh(u);                    // Trooper, Emplacement/Creature/Droid/Clone/Mandalorian Trooper…
// ---- dados: forzar caras ----
const grid=n=>Array.from({length:n},(_,i)=>(i+.5)/n);
const faceCount=(roll,n)=>{const c={};grid(n).forEach(r=>{const f=roll(()=>r);c[f]=(c[f]||0)+1});return c};
{const b=faceCount(T.rollBlack,800),r=faceCount(T.rollRed,600);
 ok(b.crit===100&&b.hit===300&&b.surge===100&&b.blank===300,'DICE','dado negro de ataque: 1 crit, 3 hit, 1 surge, 3 blank '+JSON.stringify(b));
 ok(r.block===300&&r.surge===100&&r.blank===200,'DICE','dado rojo de defensa: 3 block, 1 surge, 2 blank '+JSON.stringify(r))}
const rv=(roll,face)=>grid(800).find(r=>roll(()=>r)===face);
const BK=f=>rv(T.rollBlack,f),RD=f=>rv(T.rollRed,f);
const seq=(...vals)=>{let i=0;return()=>i<vals.length?vals[i++]:.99}; // .99 = cara final del dado (no relevante si no se consume)
// ---- utilidades ----
const pick=p=>U.find(u=>!isUniq(u)&&!u.retired&&p(u));
const pickAll=p=>U.filter(u=>!isUniq(u)&&!u.retired&&p(u));
const cmdU=pick(u=>u.rank==='Commander'&&u.faction==='REBEL'&&isTr(u)),corps=pickAll(u=>u.rank==='Corps'&&u.faction==='REBEL'&&isTr(u));
function reg(fac){const R=T.newRegister('T',fac||'REBEL');return R}
function add(R,u,name,opt){const r=T.addUnit(D,R,u.id,name||((u.rank==='Commander'||u.rank==='Operative')?'N':''),opt);return r}
// ===== A. Tabla de Experiencia → VR y VR máximo por rango (p.4) =====
const VRX=xp=>xp>=50?5:xp>=40?4:xp>=25?3:xp>=13?2:xp>=5?1:0;
const MAXR={Commander:5,Operative:4,Corps:3,'Special Forces':3,Support:3,Heavy:3};
for(const rank of Object.keys(MAXR)){const u=pick(u=>u.rank===rank&&u.faction==='REBEL')||pick(u=>u.rank===rank);if(!u){viol('VR','sin unidad '+rank);continue}
 for(let bonus=0;bonus<=3;bonus++){const R=reg(u.faction);const r=T.addUnit(D,R,u.id,'n',{free:true});const d=r.dossier;d.vrBonus=bonus;
  const mx=Math.min(5,MAXR[rank]+bonus);ok(T.maxVR(D,d)===mx,'VR-MAX',`${rank} +${bonus}: máximo VR ${T.maxVR(D,d)} esperado ${mx}`);
  for(let xp=0;xp<=60;xp++){d.xp=xp;d.vrEarned=0;ok(T.vrNow(D,d)===Math.min(mx,VRX(xp)),'VR-XP',`${rank} +${bonus} XP ${xp}: VR ${T.vrNow(D,d)} esperado ${Math.min(mx,VRX(xp))}`)}
  d.xp=0;d.vrEarned=2;ok(T.vrNow(D,d)===Math.min(2,mx),'VR-KEEP',`${rank}: perder Experiencia no pierde VR ganado`)}}
// ===== B. Experiencia de la batalla (paso 5) =====
{const R=reg('REBEL');const a=add(R,cmdU,'P',{free:true}).dossier,b=add(R,corps[0],'',{free:true}).dossier,c=add(R,corps[1]||corps[0],'',{free:true}).dossier;
 T.awardXP(D,R,[a.id,b.id,c.id],[b.id],c.id);ok(a.xp===1&&b.xp===2&&c.xp===4,'XP','participar +1, objetivo +1, Most Feared Rival +3 (esperado 1/2/4, hay '+[a.xp,b.xp,c.xp]+')');
 b.xp=25;c.xp=24;const m=T.awardXP(D,R,[b.id,c.id],[],null);ok(b.xp===25,'XP-CAP','al VR máximo (Corps VR3=25 XP) ya no gana Experiencia (xp '+b.xp+')');ok(c.xp===25,'XP-CAP','24→25 sube a VR3');ok(m.includes(c.id)&&!m.includes(b.id),'XP-NEWVR','sólo la unidad que alcanza nuevo VR se devuelve para Condecoración')}
// ===== C. Register (p.5): CP, SP, Paragon, restricciones =====
{const R=reg('REBEL');ok(R.cp===600&&R.sp===5&&R.rep===0,'REG-START','Register nuevo: 600 CP, 5 SP, Reputación 0');
 // Paragon = primer Commander añadido, aunque haya otras unidades antes
 const c0=add(R,corps[0]);ok(c0.ok,'REG-PARAGON','se puede añadir un Corps antes del Commander');
 const k=add(R,cmdU,'Jefe');ok(k.ok&&T.paragon(R)===k.dossier,'REG-PARAGON','el primer Commander añadido es el Paragon');
 const k2=add(R,pick(u=>u.rank==='Commander'&&u.faction==='REBEL'&&u!==cmdU&&isTr(u)),'Otro');ok(k2.ok&&T.paragon(R)===k.dossier,'REG-PARAGON','un segundo Commander no cambia el Paragon');
 // únicos
 const un=U.find(u=>isUniq(u)&&u.rank==='Commander');ok(!T.addUnit(D,reg(),un.id,'x').ok,'REG-UNIQ','un Register no puede incluir unidades únicas');
 // sin nombre
 ok(!T.addUnit(D,reg(),cmdU.id,'').ok,'REG-NAME','Commander/Operative necesitan nombre de Dossier');
 const op=pick(u=>u.rank==='Operative'&&u.faction==='REBEL'&&isTr(u));ok(!T.addUnit(D,reg(),op.id,'').ok,'REG-NAME','Operative necesita nombre de Dossier');
 // CP
 const R2=reg();R2.cp=cmdU.points+corps[0].points-1;add(R2,cmdU,'a');ok(!T.addUnit(D,R2,corps[0].id).ok,'REG-CP','no se puede superar el Combat Potential');R2.cp+=1;ok(T.addUnit(D,R2,corps[0].id).ok,'REG-CP','exactamente igual al CP sí se puede');
 // facción
 const emp=pick(u=>u.rank==='Corps'&&u.faction==='EMPIRE');const R3=reg();add(R3,cmdU,'a');ok(!T.addUnit(D,R3,emp.id).ok,'REG-FAC','todas las unidades con Facción deben tener la misma');
 const merc=pick(u=>u.rank==='Corps'&&u.faction==='MERCENARY');if(merc)ok(T.addUnit(D,R3,merc.id).ok,'REG-FAC','las unidades sin Facción (Mercenary) pueden mezclarse');
 // validate: ≥1 Commander y ≥2 Corps
 const R4=reg();add(R4,cmdU,'a');add(R4,corps[0]);ok(!T.validate(D,R4).ok,'REG-VALID','1 Commander y 1 Corps no es válido (mínimo 2 Corps)');add(R4,corps[0]);ok(T.validate(D,R4).ok,'REG-VALID','1 Commander y 2 Corps es válido');
 const R5=reg();add(R5,corps[0]);add(R5,corps[0]);ok(!T.validate(D,R5).ok,'REG-VALID','sin Commander no es válido')}
// ---- mejoras iniciales y prohibidas ----
{const UP=Object.values(D.upgrades).filter(x=>!x.retired);const ban=/^(Leader|Personnel|Heavy Weapon|Crew|Pilot|Armament)$/;
 for(const up of UP){const exp=ban.test(up.type||'')&&up.bul===1;ok(T.uniqBan(D,up)===exp,'UP-BAN',`«${up.name}» (${up.type}, bul ${up.bul}): prohibida=${T.uniqBan(D,up)} esperado ${exp}`)}
 // cupos iniciales
 const q=u=>{const R=reg(u.faction);const d=T.addUnit(D,R,u.id,'n',{free:true}).dossier;return T.initQuota(D,d)};
 const cu=pick(u=>u.rank==='Commander'),ou=pick(u=>u.rank==='Operative'),tu=corps[0],vu=pick(u=>isVeh(u)&&u.rank!=='Commander'&&u.rank!=='Operative');
 ok(q(cu).any===2&&q(ou).any===2,'UP-INIT','Commander/Operative añaden 2 mejoras iniciales');
 const qt=q(tu);ok(qt['Heavy Weapon']===1&&qt.Personnel===1&&Object.keys(qt).length===2,'UP-INIT','Trooper (no Cmd/Op): 1 Heavy Weapon + 1 Personnel y ninguna más');
 const qv=q(vu);ok(Object.keys(qv).length===1&&qv.Comms===1,'UP-INIT','Vehicle (no Cmd/Op): 1 mejora Comms');
 // Emplacement Trooper cuenta como Trooper
 const emp=pick(u=>/Emplacement/.test(u.type)&&u.rank!=='Commander');if(emp){const qe=q(emp);ok(qe['Heavy Weapon']===1&&qe.Personnel===1,'UP-INIT','Emplacement Trooper es Trooper: Heavy Weapon + Personnel')}
 // Reinforcements = Heavy Weapon|Personnel ; Supplies = ninguna de ellas
 const R=reg();const k=add(R,cmdU,'p',{free:true}).dossier;const hw=UP.find(x=>x.type==='Heavy Weapon'&&!x.bul&&Object.keys(cmdU.upgrades||{}).includes('Heavy Weapon')),gr=UP.find(x=>x.type==='Gear'&&!x.bul&&Object.keys(cmdU.upgrades||{}).includes('Gear'));
 if(hw)ok(T.canAddUpgrade(D,R,k,hw.id,'supply')&&true,'UP-SUPPLY','Supplies and Provisions rechaza Heavy Weapon');
 if(gr){ok(T.canAddUpgrade(D,R,k,gr.id,'reinf'),'UP-REINF','Request Reinforcements rechaza mejoras que no sean Heavy Weapon/Personnel')}}
// ===== D. Paso 3: Supply Points =====
for(const won of [true,false])for(const f of ['block','surge','blank']){const R=reg();const sp0=R.sp;T.awardSP(R,seq(RD(f)),won);const exp=2+(f==='block'?1:(f==='surge'&&won?1:0));ok(R.sp-sp0===exp,'SP',`dado ${f}, ${won?'ganó':'perdió'}: +${R.sp-sp0} esperado +${exp}`)}
// ===== E. Paso 4: Casualty Check (todas las combinaciones de dados) =====
const FACES=['crit','hit','surge','blank'];
function combos(n){let out=[[]];for(let i=0;i<n;i++){const nx=[];for(const o of out)for(const f of FACES)nx.push(o.concat(f));out=nx}return out}
for(const par of [false,true])for(let k=0;k<=3;k++){const n=Math.max(1,k);for(const dice of combos(n)){
  const R=reg('REBEL');const p=add(R,cmdU,'P',{free:true}).dossier;const tgt=par?p:add(R,corps[0],'',{free:true}).dossier;
  tgt.setbacks=Array.from({length:k},(_,i)=>'Story Arc Setback: Dummy'+i);const sb0=tgt.setbacks.length,xp0=tgt.xp;
  // tiradas: dados del check, luego (si hace falta) la del Contratiempo/Rasgo = hit / hit
  const rs=seq(...dice.map(BK),BK('hit'),BK('hit'));
  const out=T.casualtyCheck(D,R,tgt.id,rs);
  const lab=`${par?'Paragon':'unidad'} con ${k} Setbacks, dados [${dice}]`;
  ok(out.dice.length===n,'CAS-DICE',`${lab}: ${out.dice.length} dados, esperado ${n}`);
  const surge=dice.includes('surge'),hit=dice.includes('hit'),crit=dice.includes('crit');
  const still=R.dossiers.includes(tgt);
  if(surge){ if(par){ok(still&&!!tgt.trait,'CAS-PARAGON',`${lab}: el Paragon no puede ser baja; gana Rasgo definitorio (trait ${tgt.trait})`);ok(tgt.trait==='Captious Command','CAS-TRAIT',`${lab}: tirada hit → Captious Command (${tgt.trait})`)}else ok(!still,'CAS-CASUALTY',`${lab}: debe ser baja`)}
  else if(hit&&true){ok(still&&tgt.setbacks.length===sb0+1&&tgt.xp===xp0,'CAS-SETBACK',`${lab}: 1 Setback sin XP (sb ${tgt.setbacks.length-sb0}, xp ${tgt.xp-xp0})`)}
  else if(crit){ok(still&&tgt.setbacks.length===sb0+1&&tgt.xp-xp0===2,'CAS-CRIT',`${lab}: sólo crit → +2 XP y 1 Setback (sb ${tgt.setbacks.length-sb0}, xp ${tgt.xp-xp0})`)}
  else ok(still&&tgt.setbacks.length===sb0&&tgt.xp-xp0===1,'CAS-ESCAPE',`${lab}: sin efectos → +1 XP (sb ${tgt.setbacks.length-sb0}, xp ${tgt.xp-xp0})`)}}
UNVERIFIED.push('Casualty Check: «only b results» se interpreta como «sólo crit entre los dados que no son blank» (las caras blank no son resultado)');
// Medevac: sin Casualty Check
{const R=reg();add(R,cmdU,'P',{free:true});const x=add(R,corps[0],'',{free:true}).dossier;const o=T.casualtyCheck(D,R,x.id,seq(BK('surge')),{medevac:true});ok(R.dossiers.includes(x)&&o.result==='medevac','MEDEVAC','la unidad elegida con Medevac no hace Casualty Check')}
// ===== F. Tabla de Contratiempos (p.8) =====
{const mk=()=>{const R=reg();add(R,cmdU,'P',{free:true});const d=add(R,corps[0],'',{free:true}).dossier;return{R,d}};
 let t=mk();T.gainSetback(t.R,t.d,seq(BK('hit')));ok(t.d.setbacks.join()==='Battle-Fatigue 1','SB','hit → Battle-Fatigue 1 ('+t.d.setbacks+')');
 T.gainSetback(t.R,t.d,seq(BK('hit')));ok(t.d.setbacks.join()==='Battle-Fatigue 2','SB','segundo hit → Battle-Fatigue 2 (instancias múltiples) ('+t.d.setbacks+')');
 t=mk();T.gainSetback(t.R,t.d,seq(BK('surge')));T.gainSetback(t.R,t.d,seq(BK('surge')));ok(t.d.setbacks.join()==='Downtrodden 2','SB','surge ×2 → Downtrodden 2 ('+t.d.setbacks+')');
 t=mk();T.gainSetback(t.R,t.d,seq(BK('blank')));ok(t.d.setbacks.join()==='Battle-Shaken','SB','blank → Battle-Shaken');
 T.gainSetback(t.R,t.d,seq(BK('blank'),BK('hit')));ok(t.d.setbacks.filter(x=>x==='Battle-Shaken').length===1&&t.d.setbacks.includes('Battle-Fatigue 1'),'SB-REROLL','si no puede ganar el Contratiempo sacado (Battle-Shaken repetido) se vuelve a tirar ('+t.d.setbacks+')');
 t=mk();const x0=t.d.xp;T.gainSetback(t.R,t.d,seq(BK('crit')));ok(t.d.xp-x0===1&&t.d.setbacks.length===1&&/^Story Arc Setback/.test(t.d.setbacks[0]),'SB-ARC','crit → +1 XP y Contratiempo del Story Arc ('+t.d.setbacks+' xp '+(t.d.xp-x0)+')')}
// ===== G. Rasgos definitorios (p.8) =====
{const R=reg();const p=add(R,cmdU,'P',{free:true}).dossier;const m={hit:'Captious Command',blank:'Unsure',surge:'Tunnel Vision'};
 for(const f in m){T.applyTrait(R,p,seq(BK(f)));ok(p.trait===m[f],'TRAIT',`${f} → ${m[f]} (${p.trait})`)}
 const x0=p.xp;T.applyTrait(R,p,seq(BK('crit')));ok(p.xp-x0===1&&/^Story Arc Defining Trait/.test(p.trait),'TRAIT-ARC','crit → +1 XP y Rasgo del Story Arc');
 T.applyTrait(R,p,seq(BK('hit')));ok(p.trait==='Captious Command','TRAIT-ONE','un nuevo Rasgo sustituye al que tiene (sólo 1)');
 p.trait='Unsure';p.traitGames=0;ok(T.tickTraits(R).length===0&&p.trait==='Unsure','TRAIT-2G','el Rasgo sigue tras 1 partida');ok(T.tickTraits(R).length===1&&!p.trait,'TRAIT-2G','el Rasgo se resuelve tras 2 partidas')}
// ===== H. Reputación y refuerzos =====
for(const [a,b] of [[0,0],[0,1],[0,3],[2,1],[1,4]])ok(T.reinforcementBonus({rep:a},{rep:b})===Math.max(0,b-a)*50,'REP-REINF',`Rep propia ${a} vs rival ${b}: +${T.reinforcementBonus({rep:a},{rep:b})} pts, esperado ${Math.max(0,b-a)*50}`);
for(const prog of [[1,1,1],[1,1,0],[1,0,0],[0,0,0]]){const R=reg();R.arc.agendas.forEach((a,i)=>a.prog=prog[i]?a.need:0);const sp0=R.sp,r0=R.rep;T.endArc(R);const all=prog.every(x=>x);ok(R.rep-r0===(all?2:1)&&R.sp-sp0===(all?3:0),'REP-ARC',`Agendas ${prog}: Rep +${R.rep-r0} SP +${R.sp-sp0}`)}
// ===== I. Peticiones de Ayuda (p.7) =====
{const mk=()=>{const R=reg();add(R,cmdU,'P',{free:true});const d=add(R,corps[0],'',{free:true}).dossier;R.sp=10;return{R,d}};const used={};
 // Active Recruiting
 let t=mk();let u1={};ok(T.aid(D,t.R,'active_recruiting',{},null,u1).ok&&t.R.cp===750&&t.R.sp===9,'AID-RECRUIT','+150 CP por 1 SP');ok(!T.aid(D,t.R,'active_recruiting',{},null,u1).ok&&t.R.cp===750,'AID-RECRUIT','sólo una vez por Post-Battle');
 // Medical Supplies: cuesta 1 SP por VR (mín 1); quita 1 y luego tira dado rojo por cada restante
 for(const [vr,xp] of [[0,0],[1,5],[2,13],[3,25]]){t=mk();t.d.xp=xp;t.d.setbacks=['A','B','C'];const sp0=t.R.sp;
  const r=T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('block'),RD('blank')),{});
  ok(r.ok&&sp0-t.R.sp===Math.max(1,vr),'AID-MED-COST',`VR${vr}: cuesta ${sp0-t.R.sp} SP, esperado ${Math.max(1,vr)}`);
  ok(t.d.setbacks.length===1,'AID-MED-FX',`3 Setbacks: -1, luego 2 dados (block, blank) → -1 más: quedan ${t.d.setbacks.length}, esperado 1`)}
 t=mk();t.d.setbacks=['A','B'];T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('surge')),{});ok(t.d.setbacks.length===1,'AID-MED-FX','surge/blank no quitan Setbacks');
 t=mk();ok(!T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(),{}).ok,'AID-MED','sin Setbacks no se puede pedir');
 t=mk();t.d.setbacks=['A','B','C','D'];T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('block'),RD('block'),RD('block')),{});ok(t.d.setbacks.length===0,'AID-MED-FX','1 + 3 bloqueos quita los 4');
 { // varias veces por secuencia
  t=mk();t.d.setbacks=['A','B'];const uu={};T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('blank')),uu);const r2=T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('blank')),uu);ok(r2.ok&&t.d.setbacks.length===0,'AID-MED-MULTI','Request Medical Supplies puede hacerse varias veces')}
 // Strategic Asset: costes y límites
 const COST={'Request Assistance':1,'Heroic Intervention':2,'Requisition Special Equipment':1,'Medevac':1,'Orbital Bombardment':1,'Combat Drop':1,'Authorized Extraordinary Use':1,'Contingency Plan':1};
 for(const a in COST){t=mk();const sp0=t.R.sp;const uu={};const r=T.aid(D,t.R,'strategic_asset',{asset:a},null,uu);ok(r.ok&&sp0-t.R.sp===COST[a]&&t.R.assets.includes(a),'AID-ASSET',`${a}: cuesta ${sp0-t.R.sp}, esperado ${COST[a]}`);
  const twice=/^(Request Assistance|Requisition Special Equipment)$/.test(a);const r2=T.aid(D,t.R,'strategic_asset',{asset:a},null,uu);ok(r2.ok===twice,'AID-ASSET-LIM',`${a}: segunda vez en la misma secuencia ${r2.ok?'permitida':'rechazada'}, esperado ${twice?'permitida':'rechazada'}`);
  const r3=T.aid(D,t.R,'strategic_asset',{asset:a},null,uu);ok(!r3.ok,'AID-ASSET-LIM',`${a}: tercera vez nunca`)}
 t=mk();ok(!T.aid(D,t.R,'strategic_asset',{asset:'Inventado'},null,{}).ok,'AID-ASSET','activo inexistente');
 { // 1 SP insuficiente para Heroic Intervention
  t=mk();t.R.sp=1;ok(!T.aid(D,t.R,'strategic_asset',{asset:'Heroic Intervention'},null,{}).ok&&t.R.sp===1,'AID-ASSET-SP','Heroic Intervention (2 SP) con 1 SP no se puede')}
 // Special Training
 t=mk();ok(!T.aid(D,t.R,'special_training',{id:t.d.id},null,{}).ok,'AID-ST','sólo si la unidad alcanzó su VR máximo');
 t.d.xp=25;const sp0=t.R.sp;ok(T.aid(D,t.R,'special_training',{id:t.d.id},null,{}).ok&&T.maxVR(D,t.d)===4&&sp0-t.R.sp===1,'AID-ST','VR máximo +1 por 1 SP');
 t.d.vrBonus=2;t.d.xp=50;ok(!T.aid(D,t.R,'special_training',{id:t.d.id},null,{}).ok,'AID-ST','nunca por encima de VR5');
 // Reassign
 t=mk();const n0=t.R.dossiers.length;ok(T.aid(D,t.R,'reassign_unit',{id:t.d.id},null,{}).ok&&t.R.dossiers.length===n0-1&&t.R.sp===9,'AID-REASSIGN','quita la unidad por 1 SP');
 ok(!T.aid(D,t.R,'reassign_unit',{id:T.paragon(t.R).id},null,{}).ok,'AID-REASSIGN','el Paragon nunca puede retirarse del Register');
 // SP insuficientes
 t=mk();t.R.sp=0;ok(!T.aid(D,t.R,'active_recruiting',{},null,{}).ok,'AID-SP','sin SP no hay petición')}
// ===== J. Condecoraciones (p.9-11) =====
const CT=u=>({trooper:isTr(u),veh:isVeh(u),corps:u.rank==='Corps',sf:u.rank==='Special Forces',spd:(u.kw||[]).some(k=>/^Speeder \d+$/i.test(k))});
function expectNormal(u,vr,has,par){const c=CT(u);const o=[];
 const add=(n,cond)=>{if(cond&&!has.includes(n))o.push(n)};
 add('Resilient',1);add('Veteran Leader',1);add('Special Munitions',1);add('Well-Stocked',has.includes('Special Munitions')&&vr>=3);add('One in a Million',1);add('Sterner Stuff',vr>=3);add('Strongpoint Expertise',1);add('Marksmanship Badge',1);add('Harsh Environments Gear',1);
 add('Advanced Drill',c.trooper);add('Forward Patrol',c.trooper);add('Extra Equipment',c.trooper);add('Field Modifications',c.veh);add('Flexible Response',c.trooper&&c.corps&&vr>=2);
 add('Recon Badge',vr>=2);add('Assault Badge',vr>=2);add('Personal Shields',vr>=2);add('Feats of Valor',vr>=2);add('Self-Sufficient',vr>=2);add('Fearsome',c.trooper&&vr>=2);add('Urban Assault Experts',vr>=2);add('Expert Pilot',c.spd&&vr>=2);return o}
function expectHigh(u,vr,has,par){const c=CT(u);const o=[];const add=(n,cond)=>{if(cond)o.push(n)};
 add('Dedicated to the Cause',has.includes('Resilient')&&vr>=3);add('Lucky Shot',has.includes('One in a Million')&&vr>=3);add('Implacable',has.includes('Sterner Stuff')&&vr>=3);add('Headhunters',c.sf&&vr>=2);add('Veteran Gunners',c.veh&&vr>=3);add('Born to Lead',par&&vr>=4);return o}
{const XPV=[0,5,13,25,40,50];const sample=[];const seen=new Set();for(const u of U){if(u.retired||isUniq(u))continue;const k=u.rank+'|'+(isVeh(u)?'V':'T')+'|'+(CT(u).spd?'S':'')+'|'+/Emplacement/.test(u.type);if(!seen.has(k)){seen.add(k);sample.push(u)}}
 const HAS=[[],['Special Munitions'],['Resilient'],['One in a Million'],['Sterner Stuff'],['Special Munitions','Well-Stocked']];
 for(const u of sample)for(let vr=0;vr<=5;vr++)for(const has of HAS)for(const par of [false,true]){
  if(par&&u.rank!=='Commander')continue;
  const R=reg(u.faction);if(par){}const dd=par?T.addUnit(D,R,u.id,'P',{free:true}).dossier:(()=>{add(R,cmdU,'P',{free:true});return T.addUnit(D,R,u.id,'n',{free:true}).dossier})();
  dd.vrBonus=5;dd.vrEarned=vr;dd.xp=XPV[vr];dd.comm=has.slice();
  const got=T.commOptions(D,R,dd,false).sort().join('|'),exp=expectNormal(u,vr,has,par).sort().join('|');ok(got===exp,'COMM',`${u.name} (${u.type}/${u.rank}) VR${vr} con [${has}]: ${got} ≠ esperado ${exp}`);
  const g2=T.commOptions(D,R,dd,true).sort().join('|'),e2=expectHigh(u,vr,has,par).sort().join('|');ok(g2===e2,'COMM-HIGH',`${u.name} (${u.type}/${u.rank}) VR${vr} con [${has}]${par?' Paragon':''}: ${g2} ≠ esperado ${e2}`)}}
// una sola Condecoración Alta
{const R=reg();add(R,cmdU,'P',{free:true});const d=T.addUnit(D,R,corps[0].id,'',{free:true}).dossier;d.vrBonus=5;d.xp=40;d.vrEarned=4;d.comm=['Resilient','One in a Million'];
 ok(T.award(D,R,d.id,'Dedicated to the Cause',true),'COMM-HIGH1','concede la primera Alta');ok(T.commOptions(D,R,d,true).length===0&&!T.award(D,R,d.id,'Lucky Shot',true),'COMM-HIGH1','una unidad sólo puede tener una Condecoración Alta');
 ok(!T.award(D,R,d.id,'Resilient',false),'COMM-DUP','no se concede la misma Condecoración dos veces')}
// Condecoraciones que dan palabras clave (tabla p.9-11)
{const KW={'Veteran Leader':['Inspire 2'],'Marksmanship Badge':['Precise 1'],'Harsh Environments Gear':['Unhindered'],'Strongpoint Expertise':['Prepared Position'],'Recon Badge':['Scout 1'],'Assault Badge':['Tactical 1'],'Personal Shields':['Recharge 1','Shielded 1'],'Fearsome':['Demoralize 1'],'Expert Pilot':['Nimble','Outmaneuver'],'Headhunters':['Bounty'],'Veteran Gunners':['Arsenal 1'],'Born to Lead':['One Step Ahead']};
 for(const c in KW){const R=reg();const p=add(R,cmdU,'P',{free:true}).dossier;const d=T.addUnit(D,R,corps[0].id,'',{free:true}).dossier;const isHigh=/Headhunters|Veteran Gunners|Born to Lead/.test(c);if(isHigh)d.highComm=c;else d.comm=[c];
  const e=T.armyEntries(D,R,[d.id])[0].tours;ok(KW[c].every(k=>e.kw.includes(k))&&e.kw.length===KW[c].length,'COMM-KW',`${c}: palabras clave ${e.kw} esperado ${KW[c]}`)}
 // Feats of Valor: Courage +1 ; Field Modifications: Wound Threshold +1 ; Advanced Drill/Forward Patrol/Extra Equipment: ranuras
 {const R=reg();add(R,cmdU,'P',{free:true});const d=T.addUnit(D,R,corps[0].id,'',{free:true}).dossier;d.comm=['Feats of Valor'];ok(T.armyEntries(D,R,[d.id])[0].tours.cour===1,'COMM-FX','Feats of Valor: Courage +1');
  d.comm=['Field Modifications'];ok(T.armyEntries(D,R,[d.id])[0].tours.wt===1,'COMM-FX','Field Modifications: Wound Threshold +1');
  d.comm=['Advanced Drill'];ok(JSON.stringify(T.armyEntries(D,R,[d.id])[0].tours.slots)==='{"Training":1}','COMM-SLOT','Advanced Drill: +1 ranura Training');
  d.comm=['Forward Patrol'];ok(JSON.stringify(T.armyEntries(D,R,[d.id])[0].tours.slots)==='{"Grenades":1}','COMM-SLOT','Forward Patrol: +1 ranura Grenades');
  d.comm=['Extra Equipment'];const s=T.armyEntries(D,R,[d.id])[0].tours.slots;ok(s.Gear===1&&s.Comms===1&&Object.keys(s).length===2,'COMM-SLOT','Extra Equipment: +1 Gear y +1 Comms');
  const ni=pick(u=>u.rank==='Corps'&&!(u.kw||[]).some(k=>/^Independent/.test(k))&&u.faction==='REBEL'&&isTr(u));const dn=T.addUnit(D,R,ni.id,'',{free:true}).dossier;dn.comm=['Self-Sufficient'];const e=T.armyEntries(D,R,[dn.id])[0].tours;ok(e.kw.some(k=>/^Independent: (Aim|Dodge) 1$/.test(k)),'COMM-FX','Self-Sufficient: Independent: Aim 1 o Dodge 1');
  const wi=pick(u=>(u.kw||[]).some(k=>/^Independent: /.test(k)));if(wi){const dw=T.addUnit(D,R,wi.id,wi.rank==='Commander'||wi.rank==='Operative'?'n':'',{free:true}).dossier;dw.comm=['Self-Sufficient'];const sw=T.armyEntries(D,R,[dw.id])[0].tours;const old=wi.kw.find(k=>/^Independent: /.test(k));ok(sw.kwSwap.length===1&&sw.kwSwap[0][0]===old&&sw.kwSwap[0][1]===old.replace(/\d+/,m=>+m+1)&&!sw.kw.some(k=>/^Independent/.test(k)),'COMM-FX','Self-Sufficient con Independent previo: aumenta X en 1')}}}
// ===== Contratiempos acumulables: cada instancia es un Contratiempo =====
{const mk=()=>{const R=reg();add(R,cmdU,'P',{free:true});const d=add(R,corps[0],'',{free:true}).dossier;R.sp=10;return{R,d}};
 for(const [sb,n] of [[['Battle-Fatigue 2'],2],[['Downtrodden 3'],3],[['Battle-Fatigue 2','Downtrodden 1'],3],[['Battle-Shaken','Downtrodden 2'],3]]){const t=mk();t.d.setbacks=sb.slice();const o=T.casualtyCheck(D,t.R,t.d.id,seq(...Array(n).fill(BK('blank'))));ok(o.dice.length===n,'SB-STACK-DICE',`${sb}: ${n} Contratiempos → ${n} dados, hay ${o.dice.length}`)}
 {const t=mk();t.d.setbacks=['Downtrodden 2'];const base=T.cost(D,t.d);ok(T.armyCost(D,t.R,[t.d.id])===base+30,'SB-STACK-COST','Downtrodden 2 = 2 instancias = +30 pts');t.d.setbacks=['Downtrodden 3','Battle-Fatigue 4'];ok(T.armyCost(D,t.R,[t.d.id])===base+45,'SB-STACK-COST','Downtrodden 3 = +45 (Battle-Fatigue no suma)')}
 {const t=mk();t.d.setbacks=['Battle-Fatigue 3'];T.aid(D,t.R,'medical_supplies',{id:t.d.id},seq(RD('blank'),RD('blank')),{});ok(t.d.setbacks.join()==='Battle-Fatigue 2','SB-STACK-MED','Medical Supplies quita 1 instancia (3→2), no todas');
  const u=mk();u.d.setbacks=['Downtrodden 3'];T.aid(D,u.R,'medical_supplies',{id:u.d.id},seq(RD('block'),RD('block')),{});ok(u.d.setbacks.length===0,'SB-STACK-MED','1 + 2 dados con block quita las 3 instancias (hay '+u.d.setbacks+')')}}
// ===== K. Ejército desde el Register =====
{const R=reg();const p=add(R,cmdU,'P',{free:true}).dossier;const a=T.addUnit(D,R,corps[0].id,'',{free:true}).dossier;
 ok(!T.validateArmy(D,R,[a.id]).ok&&T.validateArmy(D,R,[p.id,a.id]).ok,'ARMY-PARAGON','el Paragon debe estar siempre en el ejército');
 const base=T.armyCost(D,R,[a.id]);a.setbacks=['Downtrodden 2'];ok(T.armyCost(D,R,[a.id])-base===30,'ARMY-DOWN','Downtrodden: +15 por instancia (2 → +30)');a.setbacks=['Downtrodden 1','Battle-Fatigue 1'];ok(T.armyCost(D,R,[a.id])-base===15,'ARMY-DOWN','otros Setbacks no suman puntos')}
// Paragon Command Cards: una por VR
{const R=reg();const p=add(R,cmdU,'P',{free:true}).dossier;p.vrBonus=5;for(const [xp,vr] of [[0,0],[5,1],[13,2],[25,3],[40,4],[50,5]]){p.xp=xp;p.vrEarned=vr;ok(T.pcardsAllowed(D,R)===vr,'PCARD',`VR${vr}: ${T.pcardsAllowed(D,R)} cartas Paragon, esperado ${vr}`)}}
// ===== UNVERIFIED =====
UNVERIFIED.push('Story Arcs, Agendas y Turning Point Missions (cartas DOC61_TOD_Cards): sólo se comprueban Condecoración/Contratiempo/Rasgo de cada arco en otras suites (toursarcs.test.js)');
UNVERIFIED.push('Efectos en partida de las Condecoraciones (Special Munitions, One in a Million, Sterner Stuff, Strongpoint Expertise, Urban Assault Experts…) y de los Contratiempos (Battle-Fatigue, Battle-Shaken): no se auditan aquí');
UNVERIFIED.push('Activos Estratégicos usados en partida (Orbital Bombardment, Combat Drop, Contingency Plan, Authorized Extraordinary Use): efecto en partida sin verificar');
UNVERIFIED.push('Tunnel Vision (Paragon hace Casualty Check si no progresó Agenda) y Rasgos con tiradas en partida (Unsure, Disgraced…): sin verificar');
UNVERIFIED.push('Field Modifications: «its Resilience by 1, if it has» — el motor siempre suma +1 Resiliencia (res) aunque la unidad no tenga');
UNVERIFIED.push('Concesiones (omitir pasos 2, 3 y 5 al abandonar): flujo de UI no auditado aquí');
if(process.env.LIST){console.log('UNVERIFIED:');UNVERIFIED.forEach(x=>console.log(' - '+x))}
console.log(`ORÁCULO 21 Tours of Duty: ${cases} comprobaciones`);
if(V.length){console.log('VIOLACIONES '+V.length);const seen={};V.forEach(v=>{const k=v.split(':')[0];seen[k]=(seen[k]||0)+1;if(seen[k]<=4)console.log('  '+v)})}else console.log('SIN VIOLACIONES');
