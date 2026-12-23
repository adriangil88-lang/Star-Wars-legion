// ORÁCULO 42 — Tours of Duty: datos (D.tours) y motor (js/tours.js) contra el reglamento oficial «Tours of Duty» (efectivo 21.4.2026, DOC51; texto copiado en DOC51_TOD_Rulebook.txt).
// Las expectativas están escritas a mano desde las páginas 3-13 del reglamento (no del código). Env: TOURS (ruta de tours.js), DATA (data.json).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R0+'/data/data.json','utf8'));
const T=require(process.env.TOURS||R0+'/js/tours.js');const TD=D.tours;
let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const BOOK=fs.readFileSync(__dirname+'/DOC51_TOD_Rulebook.txt','utf8');
// ---- p.4 Experiencia y VR; VR máximo por rango
ok(/0 – 4[\s\S]*5 – 12[\s\S]*13 – 24[\s\S]*25 – 39[\s\S]*40 – 49[\s\S]*\n50\n/.test(BOOK),'(fuente) tabla de Experiencia no encontrada en el reglamento copiado');
const vrExp=x=>x>=50?5:x>=40?4:x>=25?3:x>=13?2:x>=5?1:0;
for(let x=0;x<=70;x++)ok(T.vrOf(x)===vrExp(x),'vrOf('+x+')='+T.vrOf(x)+' debe ser '+vrExp(x));
ok(same(T.MAXVR,{Commander:5,Operative:4,Corps:3,'Special Forces':3,Support:3,Heavy:3}),'VR máximo por rango (p.4): '+JSON.stringify(T.MAXVR));
// ---- Dados (iconos del reglamento): negro de ataque 3 hit/1 crit/1 surge/3 blank; rojo de defensa 3 block/1 surge/2 blank
const hist=(f,N)=>{const h={};for(let k=0;k<N;k++){const r=f(()=>(k+0.5)/N);h[r]=(h[r]||0)+1}return h};
ok(same(hist(T.rollBlack,8),{crit:1,hit:3,surge:1,blank:3}),'dado negro: '+JSON.stringify(hist(T.rollBlack,8)));
ok(same(hist(T.rollRed,6),{block:3,surge:1,blank:2}),'dado rojo: '+JSON.stringify(hist(T.rollRed,6)));
const BL={crit:.05,hit:.25,surge:.55,blank:.8},RD={block:.1,surge:.55,blank:.8};
const script=(faces,tab)=>{const q=faces.slice();return()=>q.length?tab[q.shift()]:0.8};
// ---- Registro
const R=T.newRegister('x','EMPIRE');ok(R.cp===600&&R.sp===5&&R.rep===0,'Register inicial: 600 CP / 5 SP / Reputación 0');
ok(same(TD.register_start,{combat_potential:600,sp:5}),'D.tours.register_start');
ok(T.reinforcementBonus({rep:0},{rep:3})===150&&T.reinforcementBonus({rep:2},{rep:2})===0&&T.reinforcementBonus({rep:3},{rep:1})===0&&T.reinforcementBonus({rep:1},{rep:2})===50,'bonus por Reputación: 50 pts por punto de ventaja del rival, nunca negativo');
const pick=(rank,fac,cond)=>D.units.findIndex(u=>u.rank===rank&&u.faction===fac&&u.img&&!u.dup_of&&!(u.bul>=1)&&!u.retired&&(!cond||cond(u)));
const cmd=pick('Commander','EMPIRE',u=>!/Vehicle/.test(u.type||''));const cor1=pick('Corps','EMPIRE',u=>/Trooper/.test(u.type));const cor2=D.units.findIndex((u,i)=>i!==cor1&&u.rank==='Corps'&&u.faction==='EMPIRE'&&u.img&&!u.dup_of&&!(u.bul>=1)&&/Trooper/.test(u.type));
const uniq=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.bul>=1&&u.img&&!u.dup_of);const rebel=pick('Corps','REBEL');
const mk=()=>{const r=T.newRegister('t','EMPIRE');r.cp=2000;T.addUnit(D,r,cmd,'Paragon');T.addUnit(D,r,cor1,'a');T.addUnit(D,r,cor2,'b');return r};
{const r=mk();ok(r.dossiers.length===3&&r.dossiers[0].unit===cmd,'el primer Commander añadido es el Paragon');ok(T.validate(D,r).ok,'Register válido (1 Commander + 2 Corps): '+JSON.stringify(T.validate(D,r)));
 const r2=T.newRegister('t','EMPIRE');T.addUnit(D,r2,cor1,'a');ok(!T.validate(D,r2).ok,'Register sin Commander válido');
 const r3=T.newRegister('t','EMPIRE');r3.cp=2000;T.addUnit(D,r3,cmd,'p');T.addUnit(D,r3,cor1,'a');ok(!T.validate(D,r3).ok,'Register con solo 1 Corps válido (debe ser ≥2)');
 ok(!T.addUnit(D,mk(),uniq,'u').ok,'Register acepta unidad única');
 ok(!T.addUnit(D,mk(),rebel,'r').ok,'Register mezcla Facciones');
 const r4=T.newRegister('t','EMPIRE');ok(!T.addUnit(D,r4,cmd,'').ok,'Commander sin nombre de Dossier (p.5: debe nombrarse)');
 const r5=T.newRegister('t','EMPIRE');r5.cp=10;ok(!T.addUnit(D,r5,cor1,'a').ok,'excede Combat Potential')}
// ---- p.6 SP tras la partida: 2 SP; dado rojo: block +1; surge +1 solo si ganó
for(const [f,won,g] of [['block',true,3],['block',false,3],['surge',true,3],['surge',false,2],['blank',true,2],['blank',false,2]]){const r=mk();const s0=r.sp;T.awardSP(r,script([f],RD),won);ok(r.sp-s0===g,'SP con dado '+f+(won?' ganando':' perdiendo')+': +'+(r.sp-s0)+' (debe ser +'+g+')')}
// ---- p.6 Casualty Check
const casu=(setbacks,faces,opts,para)=>{const r=mk();const id=(para?r.dossiers[0]:r.dossiers[1]).id;const d=T.dossier(r,id);d.setbacks=setbacks.slice();const xp0=d.xp;const o=T.casualtyCheck(D,r,id,script(faces,BL),opts);return{r,d,o,xp:d.xp-xp0,gone:!r.dossiers.includes(d)}};
for(const [sb,want] of [[[],1],[['Battle-Shaken'],1],[['Battle-Shaken','Battle-Fatigue 1'],2],[['Battle-Shaken','Battle-Fatigue 1','Downtrodden 1'],3],[['Battle-Fatigue 3'],3],[['Battle-Fatigue 1','Downtrodden 1','Battle-Shaken','Story Arc Setback'],4]]){const c=casu(sb,['blank','blank','blank','blank','blank']);ok(c.o.dice.length===want,'Casualty Check con '+sb.length+' Setbacks ('+sb.join('+')+'): '+c.o.dice.length+' dados (debe ser '+want+')')}
{const c=casu([],['surge']);ok(c.gone&&c.o.result==='casualty','1 surge: la unidad es baja (reglamento paso 1)');
 const c1=casu([],['surge'],null,true);ok(!c1.gone&&c1.d.trait&&c1.o.result==='trait','Paragon con surge: no es baja, gana un Defining Trait');
 const c2=casu(['Battle-Shaken','Battle-Fatigue 1'],['surge','hit'],null,false);ok(c2.gone,'surge + hit: la unidad es baja (surge manda)');
 const c3=casu([],['crit','blank'],null);ok(!c3.gone&&c3.xp>=2&&c3.d.setbacks.length===1&&c3.o.result==='setback+2xp','solo crit: +2 Exp y 1 Setback');
 const c4=casu(['Downtrodden 1','Battle-Shaken'],['crit','blank','blank'],null);ok(c4.xp>=2&&sbT(c4.d)===3,'solo crit con 2 Setbacks: +2 Exp y 1 Setback más');
 const c5=casu([],['hit']);ok(c5.o.result==='setback'&&c5.xp===0&&c5.d.setbacks.length===1,'hit: 1 Setback sin Experiencia');
 const c6=casu(['Battle-Shaken','Downtrodden 1'],['crit','hit'],null);ok(c6.o.result==='setback'&&c6.xp===0,'crit + hit (hay a): solo 1 Setback, sin los +2 Exp');
 const c7=casu([],['blank']);ok(c7.o.result==='escaped'&&c7.xp===1&&c7.d.setbacks.length===0,'sin resultados: +1 Exp y nada más');
 const c8=casu([],['surge'],{medevac:true});ok(!c8.gone&&c8.o.result==='medevac','Medevac: la unidad derrotada elegida no hace Casualty Check')}
function sbT(d){return d.setbacks.reduce((a,x)=>{const m=/(\d+)$/.exec(x);return a+(/^(Battle-Fatigue|Downtrodden)/.test(x)&&m?+m[1]:1)},0)}
// ---- p.8 Setbacks y Defining Traits según el dado negro
{const r=mk();const d=r.dossiers[1];
 T.gainSetback(r,d,script(['hit'],BL));ok(same(d.setbacks,['Battle-Fatigue 1']),'hit → Battle-Fatigue 1: '+d.setbacks);T.gainSetback(r,d,script(['hit'],BL));ok(same(d.setbacks,['Battle-Fatigue 2']),'segundo hit → Battle-Fatigue acumula (X=2): '+d.setbacks);
 T.gainSetback(r,d,script(['blank'],BL));ok(d.setbacks.includes('Battle-Shaken'),'blank → Battle-Shaken');
 const n0=d.setbacks.length;T.gainSetback(r,d,script(['blank','surge'],BL));ok(d.setbacks.filter(x=>x==='Battle-Shaken').length===1&&d.setbacks.includes('Downtrodden 1'),'Battle-Shaken no se repite: se vuelve a tirar (rulebook 21.4.2026): '+d.setbacks);
 T.gainSetback(r,d,script(['surge'],BL));ok(d.setbacks.includes('Downtrodden 2'),'surge → Downtrodden acumulable');
 ok(T.armyCost(D,r,[d.id])===T.cost(D,d)+30,'Downtrodden: +15 pts por instancia al formar el ejército');
 const d2=r.dossiers[2];const x0=d2.xp;T.gainSetback(r,d2,script(['crit'],BL));ok(d2.xp===x0+1&&d2.setbacks.length===1&&/^Story Arc Setback/.test(d2.setbacks[0]),'crit → +1 Exp y Setback de la Theater of War');
 const p=r.dossiers[0];for(const [f,t] of [['hit','Captious Command'],['blank','Unsure'],['surge','Tunnel Vision']]){p.trait=null;T.applyTrait(r,p,script([f],BL));ok(p.trait===t,'Defining Trait '+f+' → '+t+' (obtenido '+p.trait+')')}
 p.trait=null;const px=p.xp;T.applyTrait(r,p,script(['crit'],BL));ok(p.xp===px+1&&/^Story Arc Defining Trait/.test(p.trait),'crit → +1 Exp y Defining Trait del arco');
 p.trait='Unsure';T.applyTrait(r,p,script(['hit'],BL));ok(p.trait==='Captious Command','un nuevo Defining Trait sustituye al anterior (p.8)');
 p.trait='Unsure';p.traitGames=0;ok(T.tickTraits(r).length===0&&p.trait==='Unsure','el Trait sigue tras 1 partida');ok(T.tickTraits(r).length===1&&!p.trait,'el Trait se resuelve tras 2 partidas')}
// ---- p.6 Experiencia: +1 participar, +1 objetivo, +3 Most Feared Rival; VR sube con Experiencia
{const r=mk();const [a,b,c]=r.dossiers;T.awardXP(D,r,[a.id,b.id],[b.id],c.id);ok(a.xp===1&&b.xp===2&&c.xp===3,'Experiencia: participar +1, Objetivo +1, Rival más temido +3 ('+[a.xp,b.xp,c.xp]+')');
 b.xp=4;const up=T.awardXP(D,r,[b.id],[],null);ok(b.xp===5&&T.vrNow(D,b)===1&&up.includes(b.id),'al llegar a 5 Exp la unidad sube a VR1 y se informa');
 const k=r.dossiers[1];k.xp=200;ok(T.vrNow(D,k)===3,'un Corps nunca pasa de VR3 sin Special Training');}
// ---- p.7 Peticiones de ayuda
{const r=mk();r.sp=10;const used={};ok(T.aid(D,r,'active_recruiting',{},null,used).ok&&r.cp===2150&&r.sp===9,'Active Recruiting: +150 CP por 1 SP');ok(!T.aid(D,r,'active_recruiting',{},null,used).ok,'Active Recruiting solo 1 vez por secuencia')
 const p=r.dossiers[1];p.vrBonus=0;p.xp=13;const u2={};ok(T.vrNow(D,p)===2,'vr2');
 p.xp=25;ok(T.aid(D,r,'special_training',{id:p.id},null,u2).ok&&T.maxVR(D,p)===4&&r.sp===8,'Special Training: +1 VR máximo si ya alcanzó su máximo (1 SP)');
 const q=r.dossiers[2];q.xp=13;ok(!T.aid(D,r,'special_training',{id:q.id},null,{}).ok,'Special Training exige haber alcanzado el VR máximo');
 const cost=(vr)=>{const rr=mk();rr.sp=9;const dd=rr.dossiers[1];dd.xp=[0,5,13,25][vr];dd.setbacks=['Battle-Shaken'];const s0=rr.sp;T.aid(D,rr,'medical_supplies',{id:dd.id},script(['blank','blank'],RD),{});return s0-rr.sp};
 ok(cost(0)===1&&cost(1)===1&&cost(2)===2&&cost(3)===3,'Request Medical Supplies cuesta 1 SP por VR (mínimo 1): '+[cost(0),cost(1),cost(2),cost(3)]);
 {const rr=mk();rr.sp=9;const dd=rr.dossiers[1];dd.setbacks=['Battle-Shaken','Downtrodden 1','Battle-Fatigue 1'];T.aid(D,rr,'medical_supplies',{id:dd.id},script(['block','block','blank','blank'],RD),{});ok(dd.setbacks.length===0,'Medical Supplies: quita 1 Setback y luego 1 más por cada block (2 blocks de 2 dados): quedan '+dd.setbacks.length)}
 {const rr=mk();rr.sp=9;const dd=rr.dossiers[1];dd.setbacks=['Battle-Shaken','Downtrodden 1'];T.aid(D,rr,'medical_supplies',{id:dd.id},script(['blank'],RD),{});ok(dd.setbacks.length===1,'Medical Supplies sin blocks: solo se quita 1 Setback')}
 const rr=mk();rr.sp=20;ok(T.aid(D,rr,'reassign_unit',{id:rr.dossiers[2].id},null,{}).ok&&rr.dossiers.length===2&&rr.sp===19,'Reassign Unit: quita la unidad por 1 SP');ok(!T.aid(D,rr,'reassign_unit',{id:rr.dossiers[0].id},null,{}).ok,'el Paragon nunca puede quitarse del Register');
 const SA={'Request Assistance':1,'Heroic Intervention':2,'Requisition Special Equipment':1,'Medevac':1,'Orbital Bombardment':1,'Combat Drop':1,'Authorized Extraordinary Use':1,'Contingency Plan':1};
 for(const a in SA){const r2=mk();r2.sp=1;const had=T.aid(D,r2,'strategic_asset',{asset:a},null,{}).ok;ok(had===(SA[a]===1)&&(!had||r2.sp===0),'Strategic Asset '+a+' con 1 SP: '+(had?'comprado':'rechazado')+' (cuesta '+SA[a]+')');const r3=mk();r3.sp=9;const u3={};const one=T.aid(D,r3,'strategic_asset',{asset:a},null,u3).ok;const two=T.aid(D,r3,'strategic_asset',{asset:a},null,u3).ok;const three=T.aid(D,r3,'strategic_asset',{asset:a},null,u3).ok;const dbl=/^(Request Assistance|Requisition Special Equipment)$/.test(a);ok(one&&two===dbl&&!three,a+': copias permitidas por secuencia '+(1+(two?1:0)+(three?1:0))+' (esperado '+(dbl?2:1)+')')}}
// ---- p.7 fin del Story Arc: +1 Reputación; si completó las 3 Agendas, +1 más y 3 SP
{const r=mk();r.arc.agendas.forEach(a=>{a.need=2;a.prog=1});const s=r.sp;T.endArc(r);ok(r.rep===1&&r.sp===s,'fin de arco sin las 3 Agendas: +1 Reputación, sin SP');const r2=mk();r2.arc.agendas.forEach(a=>{a.need=2;a.prog=2});const s2=r2.sp;T.endArc(r2);ok(r2.rep===2&&r2.sp===s2+3,'fin de arco con las 3 Agendas: +2 Reputación y +3 SP')}
// ---- p.9-11 Condecoraciones
const BOOKC={'Resilient':[null],'Veteran Leader':[null],'Special Munitions':[null],'Well-Stocked':['Special Munitions','VR3'],'One in a Million':[null],'Sterner Stuff':['VR3'],'Strongpoint Expertise':[null],'Marksmanship Badge':[null],'Harsh Environments Gear':[null],'Advanced Drill':['Trooper only'],'Forward Patrol':['Trooper only'],'Extra Equipment':['Trooper only'],'Field Modifications':['Vehicle only'],'Flexible Response':['Corps Trooper only','VR2'],'Recon Badge':['VR2'],'Assault Badge':['VR2'],'Personal Shields':['VR2'],'Feats of Valor':['VR2'],'Self-Sufficient':['VR2'],'Fearsome':['Trooper only','VR2'],'Urban Assault Experts':['VR2'],'Expert Pilot':['Speeder X','VR2']};
ok(same(TD.commendations.map(c=>c.name),Object.keys(BOOKC)),'lista/orden de Condecoraciones distinta del reglamento');ok(same(T.COMM,Object.keys(BOOKC)),'T.COMM distinta del reglamento');
for(const c of TD.commendations){const w=BOOKC[c.name];if(!w)continue;const req=(c.req||'').toLowerCase();for(const k of w)if(k)ok(req.includes(k.toLowerCase().replace('corps trooper only','corps')),'Condecoración '+c.name+': requisito «'+c.req+'» no contiene «'+k+'»');if(w[0]===null)ok(!c.req,c.name+' no debería tener requisito: '+c.req)}
const BOOKH={'Dedicated to the Cause':['Resilient','VR3'],'Lucky Shot':['One in a Million','VR3'],'Implacable':['Sterner Stuff','VR3'],'Headhunters':['Special Forces','VR2'],'Veteran Gunners':['Vehicle','VR3'],'Born to Lead':['Paragon','VR4']};
ok(same(TD.high_commendations.map(c=>c.name),Object.keys(BOOKH)),'lista de High Commendations distinta del reglamento');
for(const c of TD.high_commendations){const w=BOOKH[c.name];if(w)for(const k of w)ok((c.req||'').includes(k),'High Commendation '+c.name+': requisito «'+c.req+'» sin «'+k+'»')}
// elegibilidad en el motor (req del reglamento) para un Corps Trooper, un Commander y un vehículo
{const veh=D.units.findIndex(u=>/Vehicle/.test(u.type||'')&&u.faction==='EMPIRE'&&u.img&&!u.dup_of&&!(u.bul>=1)&&u.rank==='Heavy');const sf=D.units.findIndex(u=>u.rank==='Special Forces'&&u.faction==='EMPIRE'&&u.img&&!u.dup_of&&!(u.bul>=1));
 const opts=(unit,xp,high,pre,para)=>{const r=T.newRegister('t','EMPIRE');r.cp=3000;const par=T.addUnit(D,r,cmd,'P').dossier;const dd=para?par:T.addUnit(D,r,unit,'z',{free:true}).dossier;dd.xp=xp;(pre||[]).forEach(x=>dd.comm.push(x));return T.commOptions(D,r,dd,high)};
 const c0=opts(cor1,0,false),c2=opts(cor1,13,false),c3=opts(cor1,25,false);
 ok(!c0.includes('Recon Badge')&&c2.includes('Recon Badge')&&c2.includes('Flexible Response')&&!c2.includes('Sterner Stuff')&&c3.includes('Sterner Stuff')&&!c2.includes('Field Modifications')&&c2.includes('Advanced Drill'),'condecoraciones de un Corps VR0/2/3 mal filtradas');
 ok(!c0.includes('Well-Stocked')&&!c3.includes('Well-Stocked')&&opts(cor1,25,false,['Special Munitions']).includes('Well-Stocked'),'Well-Stocked exige Special Munitions y VR3');
 ok(!opts(cor1,25,false,['Resilient','Resilient']).includes('Resilient'),'una Condecoración no se otorga dos veces');
 if(veh>=0){const cv=opts(veh,13,false);ok(cv.includes('Field Modifications')&&!cv.includes('Advanced Drill')&&!cv.includes('Fearsome')&&!cv.includes('Flexible Response'),'Vehicle: Field Modifications sí; Advanced Drill/Fearsome/Flexible Response no ('+cv+')');
  ok(!opts(veh,13,true).includes('Veteran Gunners')&&opts(veh,25,true).includes('Veteran Gunners'),'Veteran Gunners: Vehicle, VR3')}
 ok(opts(cor1,25,true,['Resilient']).includes('Dedicated to the Cause')&&!opts(cor1,13,true,['Resilient']).includes('Dedicated to the Cause')&&!opts(cor1,25,true).includes('Dedicated to the Cause'),'Dedicated to the Cause: Resilient y VR3');
 ok(!opts(cor1,50,true).includes('Born to Lead')&&opts(cmd,40,true,[],true).includes('Born to Lead')&&!opts(cmd,25,true,[],true).includes('Born to Lead'),'Born to Lead: solo Paragon con VR4');
 if(sf>=0)ok(opts(sf,13,true).includes('Headhunters')&&!opts(cor1,13,true).includes('Headhunters'),'Headhunters: solo Special Forces VR2')}
// palabras clave que otorgan las Condecoraciones (texto del reglamento)
const KW={'Veteran Leader':['Inspire 2'],'Marksmanship Badge':['Precise 1'],'Harsh Environments Gear':['Unhindered'],'Recon Badge':['Scout 1'],'Assault Badge':['Tactical 1'],'Personal Shields':['Recharge 1','Shielded 1'],'Fearsome':['Demoralize 1'],'Strongpoint Expertise':['Prepared Position'],'Expert Pilot':['Nimble','Outmaneuver'],'Headhunters':['Bounty'],'Veteran Gunners':['Arsenal 1'],'Born to Lead':['One Step Ahead']};
for(const k in KW)ok(same(T.COMM_KW[k],KW[k]),'palabras clave de '+k+': '+JSON.stringify(T.COMM_KW[k]));
// ---- p.7 tabla de peticiones de ayuda
const AIDS=[['active_recruiting','Active Recruiting',/1 SP/,/150/],['medical_supplies','Request Medical Supplies',/1 SP por VR/,/quitar 1 Setback/],['strategic_asset','Request Strategic Asset',/X SP/,/Strategic Asset/],['reinforcements','Request Reinforcements',/1 SP por VR/,/mejora/],['special_training','Special Training',/1 SP/,/VR5/],['supplies_provisions','Supplies and Provisions',/1 SP/,/mejora/],['reassign_unit','Reassign Unit',/1 SP/,/Register/]];
ok(same(TD.aid_requests.map(a=>a.id),AIDS.map(a=>a[0])),'lista de Peticiones de ayuda');
for(const [id,nm,cr,er] of AIDS){const a=TD.aid_requests.find(x=>x.id===id);if(!a)continue;ok(a.name===nm,id+' nombre '+a.name);ok(cr.test(a.cost),id+' coste «'+a.cost+'»');ok(er.test(a.effect),id+' efecto «'+a.effect+'»')}
const REPEAT={active_recruiting:false,medical_supplies:true,strategic_asset:true,reinforcements:true,special_training:false,supplies_provisions:true,reassign_unit:true};
for(const a of TD.aid_requests)ok(a.repeat===REPEAT[a.id],a.id+': repetible '+a.repeat+' (el reglamento dice '+REPEAT[a.id]+')');
// ---- p.12 Activos Estratégicos: nombre, coste y a quién afectan
const SAS=[['Request Assistance',1,/únic[oa]/i,/Commander/],['Heroic Intervention',2,/únic[oa]/i,/Commander/],['Requisition Special Equipment',1,/mejora única/i,null],['Medevac',1,/Casualty Check/,null],['Orbital Bombardment',1,/5 dados negros/,/HIT o CRIT/],['Combat Drop',1,/Infiltrate/,null],['Authorized Extraordinary Use',1,/no cuenta para el máximo/,null],['Contingency Plan',1,/Agenda/,null]];
ok(same(TD.strategic_assets.map(a=>a.name),SAS.map(a=>a[0])),'lista de Activos Estratégicos');
for(const [nm,c,re] of SAS){const a=TD.strategic_assets.find(x=>x.name===nm);if(!a)continue;ok(a.cost===c,nm+' coste '+a.cost+' (reglamento '+c+')');ok(re.test(a.effect),nm+': efecto «'+a.effect+'»')}
// p.12: Request Assistance = unidad única que NO es Commander (icono p); Heroic Intervention = Commander único (icono p)
{const ra=TD.strategic_assets.find(a=>a.name==='Request Assistance').effect,hi=TD.strategic_assets.find(a=>a.name==='Heroic Intervention').effect;
 ok(/no (sea )?Commander|que no es Commander|non-Commander|sin ser Commander|no Commander/i.test(ra)&&!/^Incluir 1 Commander/.test(ra),'Request Assistance debe decir «unidad única que no sea Commander» (p.12): «'+ra+'»');
 ok(/Commander/.test(hi)&&!/Operative/.test(hi),'Heroic Intervention debe decir «1 Commander único» (p.12): «'+hi+'»')}
// ---- tablas de dado
const SB=[['hit','Battle-Fatigue 1'],['blank','Battle-Shaken'],['surge','Downtrodden 1'],['crit','Story Arc Setback']],DT=[['hit','Captious Command'],['blank','Unsure'],['surge','Tunnel Vision'],['crit','Story Arc Defining Trait']];
for(const [chart,exp] of [[TD.setback_chart_black_die,SB],[TD.defining_trait_chart_black_die,DT]]){ok(chart.length===4,'tabla de dado: 4 filas');for(const [r,nm] of exp){const row=chart.find(x=>x.roll===r);ok(row&&row.name===nm,'tabla de dado '+r+' → '+nm+' (datos: '+(row&&row.name)+')')}}
{const f=TD.setback_chart_black_die[0].effect,s=TD.setback_chart_black_die[1].effect,dn=TD.setback_chart_black_die[2].effect;ok(/HIT/.test(f)&&/Acumulable/.test(f),'Battle-Fatigue quita dados HIT, acumulable');ok(/Supresión/.test(s)&&/Courage/.test(s)&&/1 herida/.test(s),'Battle-Shaken');ok(/15/.test(dn)&&/Acumulable/.test(dn),'Downtrodden +15 pts acumulable')}
{const e=TD.defining_trait_chart_black_die;ok(/2 partidas/.test(e[0].effect+e[1].effect+e[2].effect)&&e.slice(0,3).every(x=>/2 partidas/.test(x.effect)),'los 3 Defining Traits fijos se resuelven tras 2 partidas')}
// las "correcciones" guardadas en data no pueden contradecir las tablas
{const c=TD.corrections_to_rules_spec.join('\n');ok(!/CRIT=Battle-Fatigue/i.test(c),'corrections_to_rules_spec dice CRIT=Battle-Fatigue (el reglamento: hit)');ok(!/Orbital Bombardment daña con CRIT o SURGE/i.test(c),'corrections_to_rules_spec: Orbital Bombardment daña con HIT o CRIT (a/b), no SURGE');
 ok(!/crit=Captious Command|blank=Unsure, hit=Tunnel/i.test(c),'corrections_to_rules_spec: tabla de Defining Trait contradice el reglamento');ok(/Setback: dado negro HIT=Battle-Fatigue/i.test(c)||!/Setback: dado negro/i.test(c),'corrections_to_rules_spec: línea de Setback')}
// Orden de fuentes: nada en la tabla de resultado (casualty_check)
{const cc=TD.post_battle_rolls.casualty_check;ok(/SURGE => baja/.test(cc)&&/SOLO hay CRIT/.test(cc)&&/HIT => 1 Setback/.test(cc)&&/\+1 Exp/.test(cc),'texto del Casualty Check');ok(/BLOCK => \+1 SP/.test(TD.post_battle_rolls.sp)&&/SURGE => \+1 SP solo si ganó/.test(TD.post_battle_rolls.sp),'texto de SP');ok(/\+3 Exp/.test(TD.post_battle_rolls.experience),'texto Most Feared Rival +3')}
U.push('Agendas, arcos y Turning Points (D.tours.agendas/arcs/turning_points): vienen de DOC61_TOD_Cards (imágenes de cartas), no del reglamento DOC51; no se verifican aquí');
U.push('iconos de ranura de Reinforcements/Supplies and Provisions (iconos de tipo de mejora ausentes del texto extraído): coincidencia Heavy Weapon/Personnel deducida');
U.push('Paragon Command Cards (p.13) e inventario de Contratiempos/Condecoraciones/Rasgos de cada Theater of War: sin texto en el reglamento extraído');
U.push('mapeo de iconos de dados a=hit, b=crit, c=surge, d=block, e=surge(rojo): deducido por frecuencias (Battle-Fatigue 3/8, Downtrodden 1/8) y coherente con todo el texto');
console.log('ORÁCULO 42 (Tours of Duty: datos y motor vs reglamento 21.4.2026): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,50).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
