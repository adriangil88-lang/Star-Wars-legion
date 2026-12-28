const T=require('./tours.js'),fs=require('fs');const D=JSON.parse(fs.readFileSync('../data/data.json'));
const assert=require('assert');
function seq(a){let i=0;return()=>a[i++%a.length]}
const U=n=>D.units.findIndex(u=>u.name===n&&!u.title);
const cmd=D.units.findIndex(u=>u.rank==='Commander'&&!u.title&&u.faction==='EMPIRE'),c1=D.units.findIndex(u=>u.rank==='Corps'&&u.faction==='EMPIRE');
const R=T.newRegister('Test','EMPIRE');assert.equal(R.cp,600);assert.equal(R.sp,5);
{const R0=T.newRegister('P0','EMPIRE');assert(T.addUnit(D,R0,c1).ok);const rc=T.addUnit(D,R0,cmd,'Jefe');assert(rc.ok&&T.paragon(R0)===rc.dossier,'el primer Commander añadido es el Paragon aunque haya otras unidades antes')}
assert(!T.addUnit(D,R,D.units.findIndex(u=>u.title),'x').ok,'unique forbidden');
assert(!T.addUnit(D,R,cmd).ok,'needs dossier name');
let r=T.addUnit(D,R,cmd,'Capitán');assert(r.ok);assert(T.addUnit(D,R,c1).ok);assert(T.addUnit(D,R,c1).ok);
assert(T.validate(D,R).ok,JSON.stringify(T.validate(D,R)));
// VR
assert.equal(T.vrOf(4),0);assert.equal(T.vrOf(5),1);assert.equal(T.vrOf(12),1);assert.equal(T.vrOf(13),2);assert.equal(T.vrOf(25),3);assert.equal(T.vrOf(40),4);assert.equal(T.vrOf(50),5);
// SP: dado rojo 0..: block (idx0 => rnd 0) ; surge ganador (rnd .55)
let q=T.awardSP(R,seq([0]),false);assert.equal(q.gain,3);assert.equal(R.sp,8);
q=T.awardSP(R,seq([0.55]),false);assert.equal(q.gain,2);q=T.awardSP(R,seq([0.55]),true);assert.equal(q.gain,3);
// Casualty: crit 0, hit .13, surge .63, blank .9
const c=R.dossiers[1].id;
let o=T.casualtyCheck(D,R,c,seq([0.55]));assert.equal(o.result,'casualty');assert(!T.dossier(R,c));
const c2=R.dossiers[1].id;o=T.casualtyCheck(D,R,c2,seq([0.9]));assert.equal(o.result,'escaped');assert.equal(T.dossier(R,c2).xp,1);
o=T.casualtyCheck(D,R,c2,seq([0.3]));assert.equal(o.result,'setback');assert(/Battle-Fatigue 1/.test(o.setback));
{const R3=T.newRegister('t','REBEL');R3.cp=9999;const u3=D.units.findIndex(x=>x.faction==='REBEL'&&x.rank==='Corps'&&!x.retired&&!(x.bul>=1));const d3=T.addUnit(D,R3,u3,'',{}).dossier;for(let i=0;i<4;i++)T.gainSetback(R3,d3,()=>0.2);for(let i=0;i<3;i++)T.gainSetback(R3,d3,()=>0.55);assert.deepEqual(d3.setbacks,['Battle-Fatigue 4','Downtrodden 3'])} // fallo #115: Battle-Fatigue/Downtrodden acumulan N instancias
o=T.casualtyCheck(D,R,c2,seq([0,0.9]));assert.equal(o.result,'setback+2xp');
// Paragon: surge -> rasgo
const p=R.dossiers[0].id;o=T.casualtyCheck(D,R,p,seq([0.55,0.9]));assert.equal(o.result,'trait');assert.equal(T.dossier(R,p).trait,'Unsure');assert(T.dossier(R,p));
T.tickTraits(R);const g=T.tickTraits(R);assert.equal(g.length,1);assert.equal(T.dossier(R,p).trait,null);
// Experiencia + VR
const d=T.dossier(R,c2);d.xp=4;const up=T.awardXP(D,R,[c2],[c2],null);assert(up.includes(c2));assert.equal(T.vrNow(D,d),1);
// Aid
R.sp=10;let used={};assert(T.aid(D,R,'active_recruiting',{},null,used).ok);assert.equal(R.cp,750);assert(!T.aid(D,R,'active_recruiting',{},null,used).ok);
d.setbacks=['Battle-Shaken','Downtrodden 1'];const sp0=R.sp;const m=T.aid(D,R,'medical_supplies',{id:c2},seq([0.9]),{});assert(m.ok);assert.equal(R.sp,sp0-T.vrNow(D,d));assert.equal(d.setbacks.length,1);
assert(T.aid(D,R,'strategic_asset',{asset:'Medevac'},null,used).ok);assert(!T.aid(D,R,'strategic_asset',{asset:'Medevac'},null,used).ok);
assert(!T.aid(D,R,'reassign_unit',{id:p},null,{}).ok,'Paragon no se retira');
// Condecoraciones
assert(T.commOptions(D,R,d,false).includes('Resilient'));assert(T.award(D,R,c2,'Resilient',false));assert(!T.commOptions(D,R,d,false).includes('Resilient'));
// reputación
assert.equal(T.reinforcementBonus({rep:0},{rep:2}),100);R.arc.agendas.forEach(a=>a.prog=a.need);const sp1=R.sp;T.endArc(R);assert.equal(R.rep,2);assert.equal(R.sp,sp1+3);
R.dossiers[1].comm=['Veteran Leader','Fearsome'];R.dossiers[1].setbacks=['Battle-Fatigue 2'];const ae=T.armyEntries(D,R,[R.dossiers[1].id])[0];assert.deepEqual(ae.tours.kw,['Inspire 2','Demoralize 1']);assert.equal(ae.tours.fatigue,2);
console.log('tours ok')
{ // auditoría 24-nov: mejoras iniciales, únicas prohibidas, Reinforcements/Supplies, activos x2, reroll de Contratiempo
 const assert=require('assert');const R2=T.newRegister('t','EMPIRE');
 const cmd=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&!u.title);const co=D.units.map((u,i)=>i).filter(i=>D.units[i].faction==='EMPIRE'&&D.units[i].rank==='Corps'&&!D.units[i].title&&!D.units[i].retired);
 if(cmd>=0){let x=T.addUnit(D,R2,cmd,'Cmd');assert(x.ok,x.err)}
 const c1=T.addUnit(D,R2,co[0],'');assert(c1.ok,c1.err);const d=c1.dossier;
 const hw=D.upgrades.findIndex(u=>u.type==='Heavy Weapon'&&!u.bul&&!u.retired&&Object.keys(D.units[d.unit].upgrades).includes('Heavy Weapon')&&(!T.canAddUpgrade(D,R2,d,D.upgrades.indexOf(u),'init')));
 if(hw>=0){assert(T.addUpgrade(D,R2,d.id,hw,'init').ok);const hw2=D.upgrades.findIndex((u,i)=>u.type==='Heavy Weapon'&&i!==hw&&!T.canAddUpgrade(D,R2,d,i,'init'));assert.equal(hw2,-1,'un Trooper solo 1 Heavy Weapon inicial')}
 const ub=D.upgrades.findIndex(u=>/^(Leader|Personnel|Heavy Weapon|Crew|Pilot|Armament)$/.test(u.type)&&u.bul===1);assert(T.uniqBan(D,D.upgrades[ub]));
 R2.sp=9;const hp=D.upgrades.findIndex((u,i)=>(u.type==='Personnel')&&!T.canAddUpgrade(D,R2,d,i,'reinf'));
 const sp0=R2.sp;if(hp>=0){assert(T.aid(D,R2,'reinforcements',{id:d.id,upgrade:hp},null,{}).ok);assert.equal(sp0-R2.sp,1,'VR0 cuesta mínimo 1 SP')}
 assert(!T.aid(D,R2,'supplies_provisions',{id:d.id,upgrade:hp},null,{}).ok,'Personnel no vale en Supplies');
 R2.sp=9;const u2={};assert(T.aid(D,R2,'strategic_asset',{asset:'Request Assistance'},null,u2).ok);assert(T.aid(D,R2,'strategic_asset',{asset:'Request Assistance'},null,u2).ok);assert(!T.aid(D,R2,'strategic_asset',{asset:'Request Assistance'},null,u2).ok);
 console.log('tours auditoría ok')}
{const D=require('../data/data.json');const T=require('./tours.js');const ok2=(c,m)=>{if(!c){console.log('FALLO agenda',m);process.exitCode=1}};
 const ag=D.tours.agendas;ok2(ag.length===30,'30 agendas');
 for(const a of D.tours.arcs){const l=T.agendaList(D,a.name);ok2(l.length===3,a.name+' 3 agendas');}
 const g=n=>ag.find(x=>x.name===n);
 ok2(T.agProg(g('Keep Them in Line'),{tokens:1})===0,'k0');ok2(T.agProg(g('Keep Them in Line'),{tokens:2})===1,'k1');ok2(T.agProg(g('Keep Them in Line'),{tokens:3})===2,'k2');ok2(T.agProg(g('Keep Them in Line'),{tokens:9},2)===1,'tope');
 ok2(T.agProg(g('Small Victories'),{tokens:3,ex:{lost:true}})===2,'sv');ok2(T.agProg(g('Small Victories'),{tokens:2,ex:{lost:true}})===0,'sv0');
 ok2(T.agProg(g('Concentrated Efforts'),{num:{sec:4,opp:2}})===2,'ce');ok2(T.agProg(g('Concentrated Efforts'),{num:{sec:2,opp:0}})===0,'ce0');
 ok2(T.agProg(g('Protect Your Allies'),{num:{undef:3}})===2,'pya');ok2(T.agProg(g('Protect Your Allies'),{num:{undef:2}})===1,'pya1');
 ok2(T.agProg(g('Martial Prowess'),{ex:{kill:true,killco:true}})===2,'mp');ok2(T.agProg(g('Survey Landscape'),{tokens:5})===2,'sl');ok2(T.agProg(g('Survey Landscape'),{tokens:5},1)===1,'sl cap');
 ok2(T.agProg(g('Against All Odds'),{tokens:3,ex:{won:true,fewer:true}})===2,'aao');
 console.log('agendas ok')}
{const D=require('../data/data.json');const T=require('./tours.js');const ok2=(c,m)=>{if(!c){console.log('FALLO tp',m);process.exitCode=1}};
 ok2(D.tours.turning_points.length===10,'10 TP');for(const a of D.tours.arcs)ok2(D.tours.turning_points.some(t=>t.name===a.turning_point&&t.arc===a.name),'tp '+a.name);
 const R=T.newRegister('t','EMPIRE');R.sp=5;const o=T.aid(D,R,'active_recruiting',{free:true},null,{});ok2(o.ok&&R.cp===750&&R.sp===5,'free recruiting');
 R.costPlus={active_recruiting:1};const o2=T.aid(D,R,'active_recruiting',{},null,{});ok2(o2.ok&&R.sp===3,'coste +1');
 console.log('turning points ok')}
