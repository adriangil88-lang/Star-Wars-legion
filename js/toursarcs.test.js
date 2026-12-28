// Efectos de Story Arc (Theater of War), Rasgos y Activos de Tours of Duty en el motor
const D=require('../data/data.json'),E=require('./state.js'),At=require('./attack.js'),T=require('./tours.js'),TF=require('./tfx.js'),M=require('./mission.js'),assert=require('assert');
{const _r=At.resolve;At.resolve=(D_,S_,r_,a_,d_,c_,o_)=>_r(D_,S_,r_,a_,d_,c_,Object.assign({autoWound:true},o_))}
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const CMD=fa=>D.units.findIndex(u=>u.rank==='Commander'&&!u.title&&u.faction===fa),CORPS=fa=>D.units.findIndex(u=>u.rank==='Corps'&&u.faction===fa);
const seq=(vals,rest)=>{let i=0;return()=>i<vals.length?vals[i++]:rest};
const clone=S=>JSON.parse(JSON.stringify(S));
function game(units0,units1,fac0,fac1){const S=E.newGame(D,[{faction:fac0||'Empire',units:units0,hand:[]},{faction:fac1||'Rebel',units:units1,hand:[]}],777);
 for(const id in S.units){const u=S.units[id];u.deployed=true}S.terrain=[];
 let x=6;for(const id in S.units){const u=S.units[id];u.minis.forEach((m,i)=>{m.x=x;m.y=6+i*1.2});x+=(S.units[id].owner===0?5:5)}return S}
const ids=(S,p)=>S.players[p].units;
// ---- datos: Register / Story Arc ----
{const R=T.newRegister('R','EMPIRE');R.arc.name='Root Out the Corruption';
 const par=T.addUnit(D,R,CMD('EMPIRE'),'Paragon');ok(par.ok,'Paragon añadido');const c1=T.addUnit(D,R,CORPS('EMPIRE'));ok(c1.ok,'Corps añadido');
 const d=c1.dossier;d.xp=13;const o=T.commOptions(D,R,d,false);ok(o.includes('Well Supplied'),'Condecoración de arco ofrecida (Well Supplied)');
 ok(T.award(D,R,d.id,'Well Supplied',false),'Well Supplied concedida');
 let e=T.armyEntries(D,R,[d.id])[0];ok(e.tours.kw.includes('Reliable 1'),'Well Supplied: Reliable 1');
 // Contratiempo de arco: segunda vez = baja
 let g=0;const mk=()=>{R.dossiers.push(d)};d.setbacks=['Story Arc Setback: Scrambled'];
 const out={};const sb=T.gainSetback(R,d,seq([0.99]));// blank/b? forzamos rama b: índice 0 = crit
 const r2=T.gainSetback(R,d,seq([0.0]));ok(d._second==='Scrambled','Scrambled por 2ª vez → pendiente de baja');
 T.__x=null;delete d._second;
 {const R4=T.newRegister('t','EMPIRE');R4.cp=9999;R4.arc.name='Root Out the Corruption';T.addUnit(D,R4,CMD('EMPIRE'),'P');const c4=T.addUnit(D,R4,CORPS('EMPIRE')).dossier;c4.setbacks=['Story Arc Setback: Scrambled'];const o4=T.casualtyCheck(D,R4,c4.id,seq([0.2,0.0]),{});ok(o4.result==='casualty'&&!R4.dossiers.includes(c4),'fallo #116: Contratiempo de arco por 2ª vez vía casualtyCheck → baja (retirada del Register)')}
 // Traits del arco
 const p=R.dossiers[0];const t=T.applyTrait(R,p,seq([0.0]));ok(p.trait==='Story Arc Defining Trait: Embittered','Rasgo del arco: Embittered ('+p.trait+')');
 const pe=T.armyEntries(D,R,[p.id])[0];ok(pe.tours.atrait==='Embittered','armyEntries lleva atrait');
 const tk=T.tickTraits(R);p.traitGames=1;ok(T.tickTraits(R).length===1&&!p.trait,'El rasgo de arco se resuelve tras 2 partidas')}
// Spread Thin, Selfless Warden, Played Out, War Weary
{const R=T.newRegister('R','EMPIRE');R.arc.name='Rescue Mission';T.addUnit(D,R,CMD('EMPIRE'),'P');const p=R.dossiers[0];p.trait='Story Arc Defining Trait: Spread Thin';R.sp=0;const q=T.awardSP(R,seq([0.9]),false);ok(q.gain===1,'Spread Thin: -1 SP (ganó '+q.gain+')');
 p.trait='Story Arc Defining Trait: Selfless Warden';R.sp=3;const sw=T.selflessWarden(R,seq([0,0,0]));ok(sw&&sw.lost===3&&R.sp===0,'Selfless Warden: 3 dados blancos de bloqueo → -3 SP (perdió '+(sw&&sw.lost)+')');
 const c=T.addUnit(D,R,CORPS('EMPIRE')).dossier;c.setbacks=['Story Arc Setback: Played Out'];c.xp=5;const po=T.playedOut(R,c.id,3,seq([0.9,0.9,0.0]));ok(po&&po.lose===2&&c.xp===3,'Played Out: -1 XP por cada blanco ('+(po&&po.lose)+')');
 c.setbacks=['Story Arc Setback: War Weary'];const w1=T.casualtyCheck(D,R,c.id,seq([0.99,0.99,0.99,0.99,0.99]),{ww:'add'});ok(w1,'War Weary: casualty check ok')}
// Hopeful / Rapid Response / Go Where / Self-Sufficient / slots
{const R=T.newRegister('R','REBEL');R.arc.name='Liberate the System';T.addUnit(D,R,CMD('REBEL'),'P');const d=T.addUnit(D,R,CORPS('REBEL')).dossier;d.xp=13;d.comm=['Hopeful','Advanced Drill','Extra Equipment'];
 const e=T.armyEntries(D,R,[d.id])[0];ok(e.tours.cour>=1,'Hopeful: Coraje +1');ok(e.tours.slots.Training===1&&e.tours.slots.Gear===1&&e.tours.slots.Comms===1,'Ranuras extra: Training, Gear, Comms');
 d.comm=['Self-Sufficient'];d.opt={'Self-Sufficient':'Dodge'};const e2=T.armyEntries(D,R,[d.id])[0];ok(e2.tours.kw.includes('Independent: Dodge 1')||e2.tours.kwSwap.length>0,'Self-Sufficient');
 d.comm=['Flexible Response'];const e3=T.armyEntries(D,R,[d.id])[0];ok(e3.tours.kw.some(k=>/^Flexible Response \d+$/.test(k))&&e3.tours.slots.Personnel===1,'Flexible Response X + ranura Personnel')}
// ---- motor ----
const TR=f('Stormtroopers'),RT=f('Rebel Troopers');
// Depleted (Wound 1) al entrar en juego
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{sb:['Depleted'],wound:1,kw:[]}}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const a=ids(S,0)[0];S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=8;m.y=6+i});const ev=[];TF.settleFx(D,S,ev);ok(S.units[a].minis.some(m=>m.wounds>0)||S.units[a].minis.some(m=>m.dead),'Depleted: sufre 1 Herida al entrar en juego');const w0=S.units[a].minis.filter(m=>m.wounds>0).length;TF.settleFx(D,S,[]);ok(S.units[a].minis.filter(m=>m.wounds>0).length===w0,'Depleted: solo una vez')}
// Unity y Feared Not Respected (dinámicos)
{const CT=f('Clone Troopers (Phase I)')>=0?f('Clone Troopers (Phase I)'):D.units.findIndex(u=>/Clone Trooper/.test(u.type||'')&&u.rank==='Corps'&&u.img&&!u.dup_of);
 const S=E.newGame(D,[{faction:'Republic',units:[{id:CT,tours:{comm:['Unity'],kw:[],cour:0}},{id:CT}],hand:[]},{faction:'Separatist',units:[{id:D.units.findIndex(u=>u.faction==='SEPARATIST'&&u.rank==='Corps'&&u.img&&!u.dup_of)}],hand:[]}],5);
 const [a,b]=ids(S,0);for(const id in S.units)S.units[id].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=8;m.y=6+i});S.units[b].minis.forEach((m,i)=>{m.x=9;m.y=8+i});S.terrain=[];
 TF.refresh(D,S);const base=D.units[S.units[a].def].courage;ok(At.courOf(D,S.units[a])===base+1,'Unity: Coraje +1 con otra unidad Clon a Range 1 ('+At.courOf(D,S.units[a])+')');
 S.units[b].minis.forEach((m,i)=>{m.x=40;m.y=30+i});TF.refresh(D,S);ok(At.courOf(D,S.units[a])===base,'Unity: sin unidad cerca vuelve al Coraje base')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{atrait:'Feared Not Respected',kw:[]}},{id:TR}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const [a,b]=ids(S,0);for(const id in S.units)S.units[id].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=8;m.y=6+i});S.units[b].minis.forEach((m,i)=>{m.x=9.5;m.y=8+i});TF.refresh(D,S);ok(At.hasK(D,S.units[b],/^Indomitable$/),'Feared Not Respected: aliadas a Range 1 tienen Indomitable');S.units[b].minis.forEach((m,i)=>{m.x=40;m.y=30+i});TF.refresh(D,S);ok(!At.hasK(D,S.units[b],/^Indomitable$/),'Feared Not Respected: pierde Indomitable al alejarse')}
// Embittered: +2 Supresión cuando una aliada a Range 3 es derrotada; dados blancos = Supresión
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{atrait:'Embittered',kw:[]}},{id:TR}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const [a,b]=ids(S,0);for(const id in S.units)S.units[id].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=8;m.y=6+i});S.units[b].minis.forEach((m,i)=>{m.x=12;m.y=8+i});
 S.units[b].minis.forEach(m=>m.dead=true);S.units[b].defeated=true;const ev=[];TF.settleFx(D,S,ev);ok(S.units[a].tokens.suppression===2,'Embittered: +2 Supresión ('+S.units[a].tokens.suppression+')');
 const S2=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{atrait:'Embittered',kw:[]}}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const [x,y]=Object.keys(S2.units);S2.units[x].deployed=S2.units[y].deployed=true;S2.units[x].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S2.units[y].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});
 const po=At.poolOptions(D,S2,x,y);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>D.units[S2.units[x].def].weapons[w].rng==='1-3')})).filter(c=>c.weapon!==undefined);
 const n0=At.resolve(D,clone(S2),seq([],0),x,y,ch,{noAsk:true}).events.find(e=>e.t==='roll').dice.length;S2.units[x].tokens.suppression=2;const n1=At.resolve(D,clone(S2),seq([],0),x,y,ch,{noAsk:true}).events.find(e=>e.t==='roll').dice.length;ok(n1===n0+2,'Embittered: +2 dados blancos con 2 Supresión ('+n0+'→'+n1+')')}
// Down on Their Luck: relanza 1 bloqueo
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR}],hand:[]},{faction:'Rebel',units:[{id:RT,tours:{atrait:'Down on Their Luck',kw:[]}}],hand:[]}],5);const [x,y]=Object.keys(S.units);S.units[x].deployed=S.units[y].deployed=true;S.units[x].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[y].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});
 const po=At.poolOptions(D,S,x,y);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>D.units[S.units[x].def].weapons[w].rng==='1-3')})).filter(c=>c.weapon!==undefined);
 const r=At.resolve(D,clone(S),seq([],0.0),x,y,ch,{noAsk:true});ok(r.events.some(e=>e.up==='Down on Their Luck'),'Down on Their Luck: relanza 1 bloqueo')}
// Behind Schedule / Flat Footed
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{sb:['Behind Schedule','Flat Footed'],kw:[]}}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);for(const id in S.units)S.units[id].deployed=true;const c1=D.commands.findIndex(c=>c.pip===1&&c.faction==='Generic'),c3=D.commands.findIndex(c=>c.pip===3&&c.faction==='Generic');
 S.players[0].played=c1;S.players[1].played=c3;const a=ids(S,0)[0];const ev=[];TF.onReveal(D,S,ev);ok(S.units[a].tokens.suppression===2&&S.units[a].tokens.observation===2,'Behind Schedule: +2 Supresión y +2 Observation con menos pips');
 S.units[a].tokens.suppression=0;S.players[0].played=c3;S.players[1].played=c1;TF.actPhase(D,S,ev);ok(S.units[a].tokens.suppression===1,'Flat Footed: +1 Supresión si el rival jugó menos pips')}
// Legendary / Brothers / Greedy: peticiones de decisión
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{comm:['Legendary','Brothers in Arms'],kw:[]}},{id:TR}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const [a,b]=ids(S,0);for(const id in S.units)S.units[id].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=8;m.y=6+i});S.units[b].minis.forEach((m,i)=>{m.x=11;m.y=8+i});
 TF.actStart(D,S,a,[]);ok(S.pend&&S.pend.some(p=>p.eff==='tfxLegend'),'Legendary: decisión al inicio de la activación');
 const pd=S.pend.find(p=>p.eff==='tfxLegend');S.units[b].tokens.suppression=2;const CFX=require('./cardfx.js');S.pend=S.pend.filter(x=>x!==pd);TF.H.tfxLegend(D,S,null,pd,{choice:'aim'},[]);ok(S.units[a].tokens.aim===1,'Legendary: gana 1 Aim');ok(S.pend.some(p=>p.eff==='tfxLegend2'),'Legendary: elige aliada a Range 2');
 const p2=S.pend.find(p=>p.eff==='tfxLegend2');TF.H.tfxLegend2(D,S,null,p2,{uids:[b]},[]);ok(S.units[b].tokens.suppression===1,'Legendary: quita 1 Supresión');
 S.pend=[];S.units[a].tokens.dodge=1;TF.actEnd(D,S,a,[]);ok(S.pend.some(p=>p.eff==='tfxBros'),'Brothers in Arms: decisión al final de la activación')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR,tours:{atrait:'Greedy',kw:[]}}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const a=ids(S,0)[0];for(const id in S.units)S.units[id].deployed=true;S.units[a].tokens.suppression=0;TF.actEnd(D,S,a,[]);ok(S.units[a].tokens.suppression===3,'Greedy: sin fichas verdes ni POI → +3 Supresión ('+S.units[a].tokens.suppression+')')}
// Pánico: Self-Serving / Faltering Loyalty / Feared Not Respected
{const S=E.newGame(D,[{faction:'Empire',units:[{id:f('Director Orson Krennic')},{id:TR,tours:{sb:['Self-Serving'],kw:[]}}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const [k,t]=ids(S,0);for(const id in S.units)S.units[id].deployed=true;S.units[k].minis.forEach((m,i)=>{m.x=8;m.y=6});S.units[t].minis.forEach((m,i)=>{m.x=9;m.y=8+i});
 const withCmd=M.panicCourage(D,{...S.units[t],tours:null},S);const own=M.panicCourage(D,S.units[t],S);ok(own===D.units[S.units[t].def].courage,'Self-Serving: solo usa su propio Coraje ('+own+')');ok(withCmd>=own,'Sin Self-Serving usa el Coraje del Comandante cercano')}
// Combat Drop / Orbital Bombardment
{const S=E.newGame(D,[{faction:'Empire',units:[{id:TR}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);S.players[0].assets=['Combat Drop'];for(const id in S.units)S.units[id].deployed=true;S.round=1;TF.actPhase(D,S,[]);ok(S.pend&&S.pend.some(p=>p.eff==='tfxDrop'),'Combat Drop: elige unidad al inicio de la 1ª Fase de Activación');const pd=S.pend.find(p=>p.eff==='tfxDrop');TF.H.tfxDrop(D,S,null,pd,{uids:[pd.cand[0]]},[]);ok(S.units[pd.cand[0]].kwAdd.includes('Infiltrate'),'Combat Drop: Infiltrate')}
// Faulty Equipment / Insecure
{const S=game([{id:TR},{id:f('Darth Vader')}],[{id:RT}]);const A=ids(S,0);S.units[A[0]].kwAdd=['Faulty Equipment'];S.units[A[1]].kwAdd=['Insecure'];
 S.phase='command';S.sub='select';S.round=1;S.feDone=false;TF.settleFx(D,S,[]);ok(S.feDone,'Faulty: se resuelve al inicio de la 1ª Fase de Mando');ok((S.pend||[]).some(q=>q.eff==='tfxFaulty'),'Faulty: decisión de ficha');
 const CF=require('./cardfx.js');S.units[A[0]].faulty=true;ok(!CF.canBeIssued(D,S,A[0],A[0]),'Faulty: no puede auto-emitirse con mejoras');ok(CF.canBeIssued(D,S,A[0]),'Faulty: sí con Carta de Mando');
 S.sub='issue';S.turn=0;S.players[0].commander=A[1];const c=S.units[A[1]];c.insRound=S.round;c.insBlock=true;ok(!CF.canBeIssued(D,S,A[1]),'Insecure: bloqueo → no se emite a sí mismo');c.insBlock=false;ok(CF.canBeIssued(D,S,A[1]),'Insecure: sin bloqueo sí')}
console.log(fails?'toursarcs FALLOS '+fails:'toursarcs ok');process.exit(fails?1:0);
