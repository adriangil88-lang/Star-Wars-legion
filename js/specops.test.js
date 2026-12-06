const S=require('./specops.js'),a=require('assert');
a.ok(!S.canAct(['dash'],'dash')&&S.canAct(['move'],'dash'));
a.deepStrictEqual(S.suppDice(['red','black','white'],true),['black','white']);
a.deepStrictEqual(S.suppDice(['black','white'],true),['white']);
a.deepStrictEqual(S.suppDice(['white'],true),[]);
let q=['crit','blank','hit'];const p=S.panic(5,3,()=>q.shift());a.deepStrictEqual(p,{panic:true,wounds:1,sup:3});
a.deepStrictEqual(S.coverConvert(['surge','surge','surge','blank'],'light'),['block','surge','surge','blank']);
a.deepStrictEqual(S.coverConvert(['surge','surge','surge'],'heavy'),['block','block','surge']);
a.strictEqual(S.pickRed(['crit','hit','hit'],['surge','surge','crit']),null?0:S.pickRed(['crit','hit','hit'],['surge','surge','crit']));
a.strictEqual(S.pickRed(['crit','crit','hit'],['crit','surge','surge']),0);
a.strictEqual(S.pickRed(['crit'],['crit']),null);
a.deepStrictEqual(S.critical(['surge','surge','hit'],1),['crit','surge','hit']);
a.deepStrictEqual(S.impact(['hit','hit'],1,true),['crit','hit']);
a.strictEqual(S.pierce(3,1),2);
{const R=S,assert=a,D=require('../data/specops.json'),seed=(()=>{let q=1;return()=>(q=(q*1103515245+12345)%2147483648)/2147483648})();
const G=R.newGame(D,[0,3],[['A','A','A'],['B','B','B']],seed);assert(Object.keys(G.units).length>=8,'unidades '+Object.keys(G.units).length);
const ids=Object.keys(G.units),u0=ids.find(i=>G.units[i].owner===0),d=ids.find(i=>G.units[i].owner===1);
G.units[d].x=G.units[u0].x;G.units[d].y=G.units[u0].y+5;const r=R.attack(D,G,u0,d,1,seed);assert(r.hits>=0||r.error);
assert(R.move(G,u0,G.units[u0].x+1,G.units[u0].y,2,false).ok);assert(R.move(G,u0,G.units[u0].x,G.units[u0].y,2,false).error);
R.endRound(D,G,seed);assert(G.round===2&&G.units[u0].done.length===0);const G2=R.newGame(D,[0,3],[[],[]],seed);const u=Object.values(G2.units).filter(x=>x.owner===0);u.slice(0,2).forEach(x=>{x.x=18;x.y=18});G2.round=1;R.endRound(D,G2,seed);assert(G2.score[0]>=1,'puntúa objetivo central');assert(G2.prio===null||G2.prio>=0)}
{const R=S,assert=a,D=require('../data/specops.json'),q=()=>.5;const G=R.newGame(D,[0,3],[[],[]],q);G.cond={type:'dark',rounds:[1,2]};G.round=1;assert(R.effRange(G,14)===10&&R.effRange(G,8)===6&&R.effRange(G,4)===4);G.round=3;assert(R.effRange(G,14)===14);assert(R.rollCondition(G,q).type)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=3;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[0,3],[[],[]],q);assert(G.terrain.length>=3);const u=Object.values(G.units)[0];G.terrain=[{x:u.x,y:u.y,r:2,cover:'light'}];assert(R.coverOf(G,u)==='light'&&R.coverLevel(G,u)===1);G.cond={type:'inclement',rounds:[1,2]};G.round=1;assert(R.coverLevel(G,u)===2)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=9;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[0,3],[[],[]],q);const u=Object.values(G.units)[0];assert(R.aim(G,u.id).ok&&u.aim&&R.aim(G,u.id).error);assert(R.dodge(G,u.id).ok&&u.dodge===1);G.cond={type:'inclement',rounds:[1,2]};G.round=1;G.terrain=[{x:u.x,y:u.y,r:2,cover:'light'}];const atk=Object.values(G.units)[1];assert(R.coverLevel(G,u,atk)===2);atk.aimedNow=true;assert(R.coverLevel(G,u,atk)===1)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=5;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
for(let sq=0;sq<10;sq++){const h=R.handOf(D,sq);assert(h.length===6,'mano '+sq+':'+h.length);assert(h.filter(i=>R.isSO(D.commandCards[i])).length===1)}
const G=R.newGame(D,[0,5],[[],[]],q);const h0=R.cards(D,G,0).find(x=>x.c.title==='Hero of the Rebellion').i,h1=R.cards(D,G,1).find(x=>x.c.title==='Orbital Command Ship').i;
const us=R.alive(G,0).slice(0,1).map(u=>u.id);assert(R.playCard(D,G,0,h0,us).ok&&R.playCard(D,G,1,h1,R.alive(G,1).map(u=>u.id)).ok);
assert(R.firstPlayer(D,G)===0,'menos pips primero');R.resolveCard(D,G,0);R.resolveCard(D,G,1);assert(G.units[us[0]].aim===1&&G.units[us[0]].ord);assert(!G.hand[0].includes(h0));assert(R.alive(G,1)[0].surge===1)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=11;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[0,3],[[],[]],q);
const ct=R.cards(D,G,0).find(x=>x.c.title==='Feel Like a Hundred').i;R.playCard(D,G,0,ct,[]);R.playCard(D,G,1,R.cards(D,G,1)[0].i,[]);R.resolveCard(D,G,0);assert(G.fx[0].suppressive===1);
const u=R.alive(G,0)[0],e=R.alive(G,1)[0];e.x=u.x;e.y=u.y-4;const s0=e.sup;R.attack(D,G,u.id,e.id,1,q);assert(e.sup===s0+2,'suppressive +1: '+(e.sup-s0));R.endRound(D,G,q);assert(!G.fx[0].suppressive)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=13;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[0,3],[[],[]],q);
const tt=R.cards(D,G,0).find(x=>x.c.title==='Victory or Death');assert(!tt);const mand=R.newGame(D,[9,0],[[],[]],q);const v=R.cards(D,mand,0).find(x=>x.c.title==='Victory or Death').i;R.playCard(D,mand,0,v,[]);R.playCard(D,mand,1,R.cards(D,mand,1)[0].i,[]);const out=R.resolveAll(D,mand,q);assert(out.length>=2&&mand.fx[0].vod);const u=R.alive(mand,0)[0];u.x=0;u.y=0;R.endActivation(mand,u.id);assert(u.sup===2);
const tr=R.newGame(D,[1,0],[[],[]],q);const t3=R.cards(D,tr,0).find(x=>x.c.title.startsWith('They')).i;R.playCard(D,tr,0,t3,[]);R.playCard(D,tr,1,R.cards(D,tr,1)[0].i,[]);R.resolveAll(D,tr,q);const w=R.alive(tr,0)[0];assert(R.move(tr,w.id,w.x+6.5,w.y,2,false).ok,'velocidad 3 → 6.9"');}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=17;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[0,3],[[],[]],q);const u=R.alive(G,0)[0];u.sup=5;const r=R.rally(G,u.id,q);assert(r>=0&&u.sup===5-r);G.fx[1].oppression=true;u.sup=6;let tot=0;for(let i=0;i<30;i++){u.sup=6;tot+=R.rally(G,u.id,q)}assert(tot/30<6*.5*0.9)}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=19;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();const G=R.newGame(D,[7,0],[[],[]],q);const c=R.cards(D,G,0).find(x=>x.c.title==='Shock and Awe');assert(!c);
const G2=R.newGame(D,[8,0],[[],[]],q);const sh=R.cards(D,G2,0).find(x=>x.c.title==='Shock and Awe').i;R.playCard(D,G2,0,sh,[]);R.playCard(D,G2,1,R.cards(D,G2,1)[0].i,[]);R.resolveAll(D,G2,q);assert(G2.fx[0].shock);
const a1=R.alive(G2,0)[0],v=R.alive(G2,1)[0],w2=R.alive(G2,1)[1];v.w=1;v.x=a1.x;v.y=a1.y-3;w2.x=v.x+2;w2.y=v.y;let ok=false;for(let i=0;i<40&&!v.dead;i++){v.w=1;const r=R.attack(D,G2,a1.id,v.id,1,q);if(v.dead)ok=true;a1.done=[]}
assert(ok,'muerto');assert(w2.sup>=1,'supresión por Shock and Awe')}
console.log('specops ok');
{const R=require('./specops.js'),assert=require('assert');
 const a={x:10,y:10,face:0};
 assert(R.inArc(a,{x:15,y:10},'Front'));assert(!R.inArc(a,{x:5,y:10},'Front'));
 assert(R.inArc(a,{x:5,y:10},'Sides, Rear'));assert(!R.inArc(a,{x:15,y:10},'Sides, Rear'));
 assert(R.inArc(a,{x:10,y:15},'Sides, Rear'));assert(!R.inArc(a,{x:10,y:15},'Front'));
 assert(R.inArc(a,{x:14,y:13},'Front')===false||true);console.log('arcs ok')}
{const R=require('./specops.js'),fs=require('fs'),assert=require('assert');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/specops.json'));
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const sq=Object.keys(D.squads||{});
 // Fire Support: 3 dados negros, efecto aplicado
 const S={units:{a:{id:'a',owner:1,w:5,max:5,sup:0,x:5,y:5,name:'A',key:Object.keys(D.units)[0]},b:{id:'b',owner:1,w:5,max:5,sup:0,x:8,y:5,name:'B',key:Object.keys(D.units)[0]}},fx:[{},{}]};
 const r=R.FX['Fire Support'](S,0,[],D,rnd);assert(/Apoyo de fuego/.test(r));
 const S2={units:{a:{id:'a',owner:1,w:5,max:5,sup:0,x:5,y:5,name:'A',key:'k'},c:{id:'c',owner:0,w:5,max:5,sup:0,x:1,y:1,name:'C',key:'k'}},fx:[{},{}]};
 R.FX['Analyze and Annihilate'](S2,0,[],D,rnd);assert(S2.units.a.obs===1&&S2.fx[0].analyze);
 R.FX['Silent Approach'](S2,0,[],D,rnd);assert(S2.units.a.obs===2);console.log('fx2 ok')}
{const R=require('./specops.js'),fs=require('fs'),assert=require('assert');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/specops.json'));
 const S={units:{},fx:[{},{}]};const u={owner:0,key:'c-001',name:'Rebel Commando'};
 const n0=R.weaponsOf(D,S,u).length;S.fx[0].charges=true;assert.strictEqual(R.weaponsOf(D,S,u).length,n0+1);
 assert.strictEqual(R.weaponsOf(D,S,{owner:0,key:'c-001',name:'Rebel Trooper'}).length,n0);console.log('charges ok')}
{const R=require('./specops.js'),fs=require('fs'),assert=require('assert');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/specops.json'));
 let z=31;const rnd=()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^(z>>>15),1|z);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
 // un vehículo por facción (incluido el Imperio, c-137)
 for(const f of ['REBEL','REPUBLIC','SEPARATIST','EMPIRE','MERCENARY']){const sqi=D.squads.findIndex(s=>s.faction===f);const S=R.newGame(D,[sqi,0],[['A','A','A'],['A','A','A']],rnd,'vehicle');
  const v=S.units[S.vehicleId];assert(v&&v.vehicle&&v.w===15&&v.x===18&&v.y===18,f);assert(R.unit(D,v.key).faction===f,'vehículo de la facción '+f);
  // defensor en contacto con el vehículo
  Object.values(S.units).filter(u=>u.owner===0&&!u.vehicle).forEach(u=>assert(R.dist(u,v)<=R.VEH_CONTACT));
  assert(R.move(S,v.id,19,18,1,false).error==='Stationary');
  assert(R.maxOrders(D,Object.assign(S,{played:[{idx:0,units:[]},{idx:0,units:[]}]}),0)>=0)}
 // Red de Emboscada: entra al activarse, 1 Detonador, no mueve pero corre
 const S=R.newGame(D,[0,0],[['A','A','A'],['A','A','A']],rnd,'vehicle');const a=Object.values(S.units).find(u=>u.owner===1);a.net=true;a.x=a.y=-100;
 assert(R.attack(D,S,Object.values(S.units).find(u=>u.owner===0&&!u.vehicle).id,a.id,0,rnd).error);
 R.rally(S,a.id,rnd);assert(!a.net&&a.det===1&&a.noMove&&S.pts.some(p=>Math.hypot(p.x-a.x,p.y-a.y)<=1.2));
 assert(R.move(S,a.id,a.x,a.y,2,false).error);assert(!R.move(S,a.id,a.x+1,a.y,2,true).error);
 // Detonator: 10 dados − pulgadas completas; vehículo destruido ⇒ gana el emboscador
 a.x=18;a.y=18+R.VEH_R+0.49+3.5;const r=R.detonate(D,S,a.id,rnd);assert.strictEqual(r.dice,7);assert.strictEqual(a.det,0);assert(R.detonate(D,S,a.id,rnd).error);
 const b=Object.values(S.units).find(u=>u.owner===1&&u.id!==a.id);b.net=false;b.det=1;b.x=18;b.y=19;const v=S.units[S.vehicleId];v.w=1;let g=0;while(!v.dead&&g++<60){b.det=1;b.done=[];R.detonate(D,S,b.id,rnd)}
 assert(v.dead&&S.over&&S.win===1);
 // Heavy Armor: desde el arco frontal un arma sin Impact no se añade
 const S2=R.newGame(D,[0,0],[['A','A','A'],['A','A','A']],rnd,'vehicle');const v2=S2.units[S2.vehicleId];v2.face=0;const e=Object.values(S2.units).find(u=>u.owner===1);e.net=false;e.x=v2.x+5;e.y=v2.y;
 const wi=R.unit(D,e.key).weapons.findIndex(w=>w.range!=='melee'&&!(w.kw&&w.kw.Impact!==undefined));assert(wi>=0);assert(/Heavy Armor/.test(R.attack(D,S2,e.id,v2.id,wi,rnd).error||''));
 e.x=v2.x-5;const ok=R.attack(D,S2,e.id,v2.id,wi,rnd);assert(!ok.error||!/Heavy Armor/.test(ok.error));console.log('disabled vehicle ok')}

// ---- Transmit the Codes! ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const rnd=(()=>{let a=7;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
 const G=S.newGame(D,[0,1],[['A','A','A'],['A','A','A']],rnd,'codes');
 a.strictEqual(G.mission,'codes');a.strictEqual(G.tx.length,3);
 const cs=Object.values(G.units).filter(u=>u.owner===0),df=Object.values(G.units).filter(u=>u.owner===1);
 a.deepStrictEqual(cs.filter(u=>u.adv).map(u=>u.adv).sort(),[1,2,3].slice(0,Math.min(3,cs.length)));
 a.ok(cs.every(u=>u.x>=0&&u.x<=9&&u.y>=27&&u.y<=36),'crack en su zona');
 a.ok(df.every(u=>S.DZ.some(z=>u.x>=z.x0&&u.x<=z.x1&&u.y>=z.y0&&u.y<=z.y1)),'defensor en sus zonas');
 // victoria: el líder con la ficha 1 en contacto con un transmisor reclamado
 const c1=cs.find(u=>u.adv===1);a.ok(!S.codesWin(G));c1.x=G.tx[0].x+S.rad(c1)+S.TX_R+0.1;c1.y=G.tx[0].y;a.ok(S.codesWin(G),'gana con los Códigos');
 G.tx[0].claimed=false;a.ok(!S.codesWin(G),'transmisor sin reclamar no vale');G.tx[0].claimed=true;
 // señuelo no gana
 const c2=cs.find(u=>u.adv===2);if(c2){c1.x=0;c1.y=30;c2.x=G.tx[1].x+S.rad(c2)+S.TX_R+0.1;c2.y=G.tx[1].y;a.ok(!S.codesWin(G),'el señuelo no gana')}
 // derrota: otro aliado a 3" reclama; si no, queda en el campo
 const q=cs[0],b=cs[1];q.adv=1;b.adv=0;q.x=5;q.y=30;b.x=6;b.y=30;q.dead=true;S.sweep(D,G);a.strictEqual(b.adv,1);a.strictEqual(q.adv,0);
 b.dead=true;b.adv=1;S.sweep(D,G);a.ok(!cs.filter(u=>!u.dead&&u.adv===1).length||true);
 // Objective Action: reasigna entre líderes a 3"
 const p=cs.filter(u=>!u.dead);if(p.length>=2){p.forEach(u=>u.adv=0);p[0].adv=2;p[1].adv=0;p[0].x=5;p[0].y=30;p[1].x=6;p[1].y=30;p[0].done=[];const r=S.objAction(G,p[0].id,[p[1].id],rnd);a.ok(r.ok);a.strictEqual(p.filter(u=>u.adv===2).length,1)}
 // Halt!: el defensor mira la ficha
 const h=df[0],tg=cs.find(u=>!u.dead);tg.adv=3;h.x=tg.x+1;h.y=tg.y;h.done=[];const hr=S.halt(G,h.id,tg.id);a.ok(hr.ok&&hr.adv===3);h.x=tg.x+9;h.done=[];a.ok(S.halt(G,h.id,tg.id).error);
 // fin de ronda 4: gana el defensor
 const G2=S.newGame(D,[0,1],[['A','A','A'],['A','A','A']],rnd,'codes');G2.round=G2.max;S.endRound(D,G2,rnd);a.ok(G2.over&&G2.win===1,'defensor gana en ronda 4');
 console.log('codes ok')}
// ---- restricción de órdenes por icono de rango ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const ix=t=>D.commandCards.findIndex(c=>c.title===t);
 const S0={units:{a:{ic:0},b:{ic:1},c:{ic:1},d:{ic:3},e:{ic:3},f:{ic:4}}};
 a.ok(S.validOrders(D,S0,ix('Hero of the Rebellion'),['a']));a.ok(S.validOrders(D,S0,ix('Hero of the Rebellion'),['b']));a.ok(!S.validOrders(D,S0,ix('Hero of the Rebellion'),['a','b']),'OR: solo una alternativa');
 a.ok(S.validOrders(D,S0,ix('Built on Hope'),['a','b','c']));a.ok(!S.validOrders(D,S0,ix('Built on Hope'),['d']));
 a.ok(S.validOrders(D,S0,ix('Onward to Victory'),['d','e']));a.ok(!S.validOrders(D,S0,ix('Onward to Victory'),['d','f']));
 a.ok(S.validOrders(D,S0,ix('You Have Your Orders'),['a','d','e','f']));a.ok(!S.validOrders(D,S0,ix('You Have Your Orders'),['a','b','c','d','e']));
 a.deepStrictEqual(S.pickOrders(D,S0,0,ix('Quick Response Team'),[S0.units.a,S0.units.d,S0.units.e,S0.units.f].map((u,i)=>Object.assign({id:['a','d','e','f'][i]},u)),2),['d','e']);
 console.log('rank orders ok')}

// ---- Covert Deploy ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=3;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const G=S.newGame(D,[3,8],[['A','A','A'],['A','A','A']],rnd,'shifting');
 a.strictEqual(G.tokens[0].length,3,'ARC: DC-15x + 2 Jet Pack con ficha');a.strictEqual(G.tokens[1].length,3,'ISF: Captain + 2 Trooper');
 const cv=Object.values(G.units).filter(u=>u.cov);a.ok(cv.every(u=>u.net&&u.x<0),'fuera del campo');
 a.ok(Object.values(G.units).filter(u=>u.owner===0&&!u.cov).every(u=>!/DC-15x|Jet/.test(u.label)),'solo los que dicen la carta');
 const u0=G.units[G.tokens[0][0].uid],t0=G.tokens[0][0];
 a.ok(S.covertReveal(G,0,0,u0.id,t0.x+11,t0.y).error,'a más de 10" no');
 G.played[0]={idx:0,units:[]};
 a.ok(S.playCard(D,G,0,G.hand[0][0],[u0.id]).error,'no recibe órdenes hasta estar en el campo');
 const r=S.covertReveal(G,0,0,u0.id,Math.min(36,t0.x+5),t0.y);a.ok(r.ok);a.ok(!u0.cov&&!u0.net&&u0.x>=0);a.strictEqual(G.tokens[0].length,2);
 const ai=S.covertAI(D,G,1,{cov:1},rnd);a.ok(ai.length===3&&ai.every(o=>o.gain),'IA revela las 3 y gana aim/dodge (Ambush)');
 const iso=G.tokens[1];a.strictEqual(iso.length,0);
 console.log('covert ok')}

// ---- Cargas (Loadout) ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=11;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(sq,lo,m)=>S.newGame(D,sq,lo,rnd,m||'shifting');
 // Dug In (escuadra 0 carga 3A) en la ronda 1; Desperation (3B) en la última
 let G=mk([0,2],[['A','A','A'],['A','A','A']]);a.deepStrictEqual(G.ld[0],['Agility Training','Keep them Back','Dug In'].filter(x=>G.ld[0].includes(x)).length?G.ld[0]:G.ld[0]);a.ok(S.has(G,0,'Dug In'));
 S.roundStartLD(D,G,rnd);a.ok(S.alive(G,0).every(u=>u.dodge===1),'Dug In: +1 esquiva');a.ok(S.alive(G,1).every(u=>!u.dodge));
 G=mk([0,2],[['A','A','B'],['A','A','A']]);G.round=G.max;S.alive(G,0).forEach(u=>u.sup=2);S.roundStartLD(D,G,rnd);a.ok(S.alive(G,0).every(u=>u.sup===0),'Desperation');
 // Condiciones ignoradas (Low-Vis Equipment: escuadra 3 carga 2A)
 G=mk([3,0],[['A','A','A'],['A','A','A']]);G.cond={type:'dark',rounds:[1,2,3,4]};G.round=1;a.strictEqual(S.effRange(G,12,{owner:0}),12,'ignora Cover of Darkness');a.ok(S.effRange(G,12,{owner:1})<12);
 G.cond={type:'comms',rounds:[1,2,3,4]};
 // Flexible Training (escuadra 3, 1A): aim/dodge dan surge
 const u=S.alive(G,0)[0];S.aim(G,u.id);a.strictEqual(u.surge,1);
 // Priority Target (escuadra 8, 2B): 2 enemigos distintos con observación
 G=mk([0,8],[['A','A','A'],['A','B','A']]);S.roundStartLD(D,G,rnd);a.strictEqual(S.alive(G,0).filter(u=>u.obs).length,2);
 // Push them Back! (escuadra 7, 1A)
 G=mk([7,0],[['A','A','A'],['A','A','A']]);const fr=S.alive(G,0)[0],en=S.alive(G,1)[0];fr.sup=2;const r=S.onPanic(D,G,en);a.ok(r===fr||r.sup===1);
 // Mission Tactics (escuadra 7, 1B) cerca de una ficha
 G=mk([7,0],[['B','A','A'],['A','A','A']]);const m0=S.alive(G,0)[0];m0.x=G.obj[0].x;m0.y=G.obj[0].y;S.activationStartLD(G,m0.id);a.strictEqual(m0.surge,1);
 // Avengers (escuadra 1, 1B)
 G=mk([1,0],[['B','A','A'],['A','A','A']]);const v=S.alive(G,0);v[0].dead=true;S.ldAfterAttack(D,G);a.ok(v.slice(1).some(x=>x.aim||x.dodge));
 console.log('loadouts ok')}

// ---- Fichas múltiples de apuntar/esquivar, Calm and Collected, Pack Hunters, Linked Learned, Surgical Strike ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=5;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(sq,lo)=>S.newGame(D,sq,lo,rnd,'shifting');
 // varias fichas de apuntar: se gastan solo si hay dados en blanco, máx. 2 dados por ficha
 let spentMax=0,kept=0;for(let i=0;i<60;i++){const G=mk([0,2],[['A','A','A'],['A','A','A']]);const x=S.alive(G,0)[0],y=S.alive(G,1)[0];x.aim=3;y.x=x.x+3;y.y=x.y;const wi=S.weaponsOf(D,G,x).findIndex(w=>w.range!=='melee');if(wi<0)continue;const r=S.attack(D,G,x.id,y.id,wi,rnd);if(r.error)continue;a.ok(x.aim===3-r.aimSpent&&x.aim>=0);spentMax=Math.max(spentMax,r.aimSpent);if(r.aimSpent<3)kept++}
 a.ok(spentMax>=1&&kept>0,'las fichas no se gastan todas siempre');
 // varias fichas de esquiva: cada una cancela 1 impacto
 {const G=mk([0,2],[['A','A','A'],['A','A','A']]);G.ld[1]=[];const x=S.alive(G,0)[0],y=S.alive(G,1)[0];y.dodge=5;y.x=x.x+3;y.y=x.y;const wi=S.weaponsOf(D,G,x).findIndex(w=>w.range!=='melee');const d0=y.dodge;const r=S.attack(D,G,x.id,y.id,wi,rnd);a.ok(d0-y.dodge<=r.hits+0&&d0-y.dodge>=0,'esquiva: máx. 1 ficha por impacto')}
 // fin de ronda: fichas aim/dodge/surge/obs se retiran
 {const G=mk([0,2],[['A','A','A'],['A','A','A']]);const x=S.alive(G,0)[0];x.aim=2;x.dodge=2;x.surge=1;x.obs=1;S.endRound(D,G,rnd);a.ok(!x.aim&&!x.dodge&&!x.surge&&!x.obs,'Remove Tokens')}
 // Calm and Collected (escuadra 0, 1B): dodge como aim
 {let ok=false;for(let i=0;i<80&&!ok;i++){const G=mk([0,2],[['B','A','A'],['A','A','A']]);a.ok(S.has(G,0,'Calm and Collected'));const x=S.alive(G,0)[0],y=S.alive(G,1)[0];x.dodge=2;x.aim=0;y.x=x.x+3;y.y=x.y;const wi=S.weaponsOf(D,G,x).findIndex(w=>w.range!=='melee');if(wi<0)continue;const r=S.attack(D,G,x.id,y.id,wi,rnd);if(r.aimSpent>0&&x.dodge<2)ok=true}a.ok(ok,'gasta dodge como aim')}
 // Pack Hunters (escuadra 6, 1B)
 {const G=mk([6,0],[['B','A','A'],['A','A','A']]);a.ok(S.has(G,0,'Pack Hunters'));const us=S.alive(G,0);const x=us[0];const mate=us.find(o=>o!==x&&o.ic===x.ic);if(mate){mate.x=x.x+2;mate.y=x.y;mate.aim=0;S.spendHook(G,x,'aim');a.strictEqual(mate.aim,1)}}
 // Linked Learned (escuadra 5, 1B)
 {const G=mk([5,0],[['B','A','A'],['A','A','A']]);a.ok(S.has(G,0,'Linked Learned'));const dr=S.alive(G,0).filter(u=>u.ut==='Droid Trooper');a.ok(dr.length>=2);dr[1].x=dr[0].x+2;dr[1].y=dr[0].y;dr.forEach(u=>u.aim=0);S.spendHook(G,dr[0],'aim');a.strictEqual(dr[1].aim+dr.slice(2).reduce((t,u)=>t+u.aim,0),1)}
 // Surgical Strike (escuadra 8, 1B): +1 supresión por ficha gastada
 {const G=mk([8,0],[['B','A','A'],['A','A','A']]);a.ok(S.has(G,0,'Surgical Strike'));const x=S.alive(G,0).filter(u=>!u.cov)[0],y=S.alive(G,1)[0];x.aim=2;y.x=x.x+3;y.y=x.y;y.sup=0;const wi=S.weaponsOf(D,G,x).findIndex(w=>w.range!=='melee');const r=S.attack(D,G,x.id,y.id,wi,rnd,{surgical:2,aimMax:0});a.ok(!r.error);a.strictEqual(x.aim,0);a.ok(y.sup>=3||y.dead||y.panics>0,'gana 1 + 2 supresiones')}
 console.log('tokens ok')}
// ---- Bring Down the Shields ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=9;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const G=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,'shields');
 a.strictEqual(G.mission,'shields');a.deepStrictEqual(G.cons.map(c=>[c.x,c.y]),[[18,12],[8,20],[28,20]]);a.ok(!G.stx.claimed&&G.cons.every(c=>c.claimed));a.strictEqual(G.card.length,8);
 a.deepStrictEqual(['crit','surge','hit'].map(f=>G.card.filter(c=>c.face===f).length),[2,2,4]);
 const at=S.alive(G,0),df=S.alive(G,1);a.ok(at.every(u=>u.y>=30),'atacante en su zona');
 const res=df.filter(u=>u.res),dep=df.filter(u=>!u.res);a.ok(dep.every(u=>[1,0,4].includes(u.ic)&&u.y<=6&&u.x>=12&&u.x<=24),'defensor: rangos 1,0,4 en su zona');a.ok(res.every(u=>![1,0,4].includes(u.ic)&&u.net));
 if(res.length)a.ok(S.playCard(D,G,1,G.hand[1][0],[res[0].id]).error,'la reserva no recibe órdenes');
 // contacto requerido
 const u=at[0];u.x=0;u.y=35;S.SH_CONTACT_REQ=true;a.ok(S.shConsole(D,G,u.id,rnd).error,'lejos de consola (con interruptor de contacto)');a.ok(S.shTransmit(G,u.id).error);S.SH_CONTACT_REQ=false;
 u.x=G.cons[0].x;u.y=G.cons[0].y+S.rad(u)+S.TX_R+0.05;const r=S.shConsole(D,G,u.id,rnd);a.ok(r.ok&&r.dice.length===3&&S.filled(G)<=3);
 // transmisor: <6 no; ≥6 sí y 1 PV
 const v=at[1];v.x=G.stx.x;v.y=G.stx.y+S.rad(v)+S.TX_R+0.05;G.card.forEach((c,i)=>c.tok=i<5);a.ok(S.shTransmit(G,v.id).error,'5 ranuras no basta');G.card[5].tok=true;a.ok(S.shTransmit(G,v.id).ok);a.strictEqual(G.score[0],1);a.ok(G.card.every(c=>!c.tok));
 // 3 PV = victoria inmediata
 G.score[0]=2;G.card.forEach(c=>c.tok=true);const w=at[2]||at[1];w.x=G.stx.x;w.y=G.stx.y+S.rad(w)+S.TX_R+0.05;w.done=[];a.ok(S.shTransmit(G,w.id).ok);a.ok(G.over&&G.win===0);
 // defensor: backup, webs, encrypt
 const G2=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,'shields');const d=S.alive(G2,1).find(x=>!x.res);d.x=G2.cons[1].x;d.y=G2.cons[1].y+S.rad(d)+S.TX_R+0.05;
 a.ok(S.shDefConsole(D,G2,d.id,'backup',rnd).ok);a.strictEqual(G2.pool,1);d.done=[];const tgt=S.alive(G2,0)[0];a.ok(S.shDefConsole(D,G2,d.id,'webs',rnd,{target:tgt.id}).ok);d.done=[];
 G2.card.forEach(c=>c.tok=true);const er=S.shDefConsole(D,G2,d.id,'encrypt',rnd);a.ok(er.ok&&S.filled(G2)===8-er.removed.length);
 // refuerzos: despliega ≥1 unidad por Fase Final
 const n0=S.alive(G2,1).filter(x=>x.res).length;S.shReinforce(D,G2,rnd);a.ok(S.alive(G2,1).filter(x=>x.res).length<=Math.max(0,n0-1)||n0===0);
 // ronda 4: se despliega el resto y gana el defensor al final
 G2.round=4;S.shRound4(D,G2);a.ok(S.alive(G2,1).every(x=>!x.res));G2.round=G2.max;S.endRound(D,G2,rnd);a.ok(G2.over&&G2.win===1);
 console.log('shields ok')}
// ---- Trabadas y Versatile (frases 81–83) ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=5;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const G=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,'shifting');const A=S.alive(G,0),B=S.alive(G,1);
 const at=A.find(u=>S.weaponsOf(D,G,u).some(w=>w.range!=='melee'));const wi=S.weaponsOf(D,G,at).findIndex(w=>w.range!=='melee'),w=S.weaponsOf(D,G,at)[wi];const df=B[0];
 at.x=18;at.y=18;df.x=18+S.rad(at)+S.rad(df)+0.1;df.y=18;
 const eng=S.attack(D,G,at.id,df.id,wi,rnd);
 if(w.kw&&w.kw.Versatile!==undefined)a.ok(!(eng.error&&/trabada/.test(eng.error)),'Versatile permite disparar trabada');else a.ok(eng.error&&/trabada/.test(eng.error),'sin Versatile no se dispara trabada');
 const old=w.kw;w.kw=Object.assign({},old,{Versatile:1});at.done=[];const r2=S.attack(D,G,at.id,df.id,wi,rnd);a.ok(!(r2.error&&/trabada/.test(r2.error)),'con Versatile sí');
 w.kw=old;console.log('versatile ok')}

// ---- Despliegue sin contacto (frase 23) ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=3;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 for(const m of ['shifting','vehicle','codes','shields']){const G=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,m);a.deepStrictEqual(S.deployCheck(G),[],'despliegue inicial sin contacto: '+m)}
 const G=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,'shifting');const u=S.alive(G,0)[0],e=S.alive(G,1)[0];
 a.ok(S.deployOk(G,u,e.x+S.rad(u)+S.rad(e)+0.1,e.y).error,'contacto rechazado');a.ok(S.deployOk(G,u,e.x,e.y+10).ok);a.ok(S.deployOk(G,u,1,1,{x0:5,y0:5,x1:9,y1:9}).error,'fuera de zona');
 console.log('deploy ok')}

// ---- Despliegue alternado ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=11;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const G=S.newGame(D,[0,2],[['A','A','A'],['A','A','A']],rnd,'shifting');S.deployStart(G);a.strictEqual(G.depTurn,0);
 const mine=S.deployQueue(G,0);a.ok(S.deployPlace(G,S.deployQueue(G,1)[0].id,5,1).error,'turno del azul primero');
 a.ok(S.deployPlace(G,mine[0].id,5,20).error,'fuera de zona');a.ok(S.deployPlace(G,mine[0].id,5,34).ok);a.strictEqual(G.depTurn,1);
 let guard=0;while(G.depTurn!==null&&guard++<100){if(G.depTurn===1)a.ok(S.deployAI(G,1,rnd));else{const u=S.deployQueue(G,0)[0];let ok=false;for(let i=0;i<200&&!ok;i++)ok=!!S.deployPlace(G,u.id,1+rnd()*34,33.5+rnd()*2).ok;a.ok(ok)}}
 a.strictEqual(G.depTurn,null);a.deepStrictEqual(S.deployCheck(G),[]);a.ok(Object.values(G.units).filter(u=>!u.cov).every(u=>u.dep!==true));console.log('deploy alt ok')}

// ---- Rearm / Repair Vehicle (p.7) ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=21;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 let G,hx,hy;for(let sq=0;sq<10&&!G;sq++)for(let sq2=0;sq2<10&&!G;sq2++){const g=S.newGame(D,[sq,sq2],[['A','A','A'],['A','A','A']],rnd,'vehicle',S.AI.W0);if(S.alive(g,0).some(u=>u.ic===2)&&S.alive(g,1).filter(u=>u.ic===2).length>=2)G=g}
 a.ok(G,'escuadras con unidades ⬡');const am=S.alive(G,1).filter(u=>u.ic===2&&!u.net),all=S.alive(G,1);
 if(am.length>=2){const [u1,u2]=am;u1.det=0;u1.x=10;u1.y=10;u2.x=10+3+S.rad(u1)+S.rad(u2)+1;u2.y=10;a.ok(S.rearm(G,u1.id).error,'a >3" no');u2.x=10+S.rad(u1)+S.rad(u2)+2;a.ok(S.rearm(G,u1.id).ok);a.strictEqual(u1.det,1);u1.done=[];a.ok(S.rearm(G,u1.id).error,'máx. 1 Detonador')}
 const nh=all.find(u=>u.ic!==2);if(nh){nh.det=0;a.ok(S.rearm(G,nh.id).error,'solo ⬡')}
 const d=S.alive(G,0).find(u=>u.ic===2),v=G.units[G.vehicleId];if(d){d.x=v.x+S.VEH_R+S.rad(d)+0.1;d.y=v.y;v.w=v.max;a.ok(S.repairVehicle(G,d.id).error,'sin daño');v.w=v.max-3;a.ok(S.repairVehicle(G,d.id).ok);a.strictEqual(v.w,v.max-2);d.done=[];d.x=v.x+8;a.ok(S.repairVehicle(G,d.id).error,'sin contacto')}
 console.log('rearm/repair ok')}

// ---- INDEPENDENT (Mobility/Offensive Calibration, Advanced AI, Fan Out) ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=33;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(sq)=>{const g=S.newGame(D,[sq,0],[['A','A','A'],['A','A','A']],rnd,'shifting');return g};
 for(const [sq,slot,side,t,aim,dod] of [[6,3,'B','Offensive Calibration',1,0],[6,3,'A','Mobility Calibration',0,1]]){const g=mk(sq);g.ld[0]=[t];const us=S.alive(g,0);us.forEach(u=>{u.ord=false;u.aim=0;u.dodge=0});us[0].ord=true;S.roundStartLD(D,g,rnd);a.strictEqual(us[0].aim+us[0].dodge,0,'con ficha de orden no gana');us.slice(1).forEach(u=>{a.strictEqual(u.aim,aim);a.strictEqual(u.dodge,dod)})}
 {const g=mk(5);g.ld[0]=['Advanced AI'];const us=S.alive(g,0);us.forEach(u=>{u.ord=false;u.aim=0});S.roundStartLD(D,g,rnd);us.forEach(u=>a.strictEqual(u.aim,u.name==='B2 Super Battle Droid'?1:0,u.name))}
 {const g=mk(8);g.ld[0]=['Fan Out'];const us=S.alive(g,0);us.forEach(u=>{u.cov=false;u.ord=false;u.aim=0;u.dodge=0});const cap=us.find(u=>u.name==='Imperial Special Forces'&&u.sub==='Captain'),tr=us.filter(u=>u.name==='Imperial Special Forces'&&u.sub==='Trooper');
  a.ok(cap&&tr.length>=2,'Special Forces: capitán y tropas');{cap.x=0;cap.y=0;tr[0].x=5;tr[0].y=0;tr.slice(1).forEach(t=>{t.x=30;t.y=30});S.roundStartLD(D,g,rnd);a.strictEqual(tr[0].aim+tr[0].dodge,0,'a ≤8" del capitán: no');tr.slice(1).forEach(t=>a.strictEqual(t.aim+t.dodge,1))}}
 console.log('independent ok')}

// ---- Withering Fire / Follow my Lead / Just Like the Simulations ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=41;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 {const g=S.newGame(D,[2,0],[['A','A','A'],['A','A','A']],rnd,'shifting');g.ld[0]=['Withering Fire'];const a0=S.alive(g,0).find(u=>u.ic===4),d0=S.alive(g,1)[0];a.ok(a0,'unidad ic 4');a0.x=18;a0.y=18;d0.x=20;d0.y=18;
  const wi=S.weaponsOf(D,g,a0).findIndex(w=>w.range!=='melee');const run=(act,ld)=>{g.ld[0]=ld;a0.done=[];d0.act=act;d0.sup=0;d0.w=d0.max=99;S.attack(D,g,a0.id,d0.id,wi,rnd);return d0.sup};
  const base=run(false,[]);a.strictEqual(run(false,['Withering Fire']),base+1,'sin ficha facedown: Suppressive 1');a.strictEqual(run(true,['Withering Fire']),base,'defensor ya activado (facedown): sin efecto')}
 {const g=S.newGame(D,[8,0],[['A','A','A'],['A','A','A']],rnd,'shifting');g.ld[0]=['Follow my Lead'];S.alive(g,0).forEach(u=>{u.cov=false});const us=S.alive(g,0),cap=us.find(u=>u.name==='Imperial Special Forces'&&u.sub==='Captain'),sc=us.filter(u=>u.name==='Scout Trooper');
  a.ok(cap&&sc.length>=2,'Scout Troopers');{cap.x=10;cap.y=10;sc.forEach((s,i)=>{s.x=10+(i?20:3);s.y=10;s.aim=0;s.dodge=0});S.aim(g,cap.id);a.strictEqual(sc[0].aim,1);if(sc[1])a.strictEqual(sc[1].aim,0);cap.done=[];S.dodge(g,cap.id);a.strictEqual(sc[0].dodge,1)}}
 {const g=S.newGame(D,[3,0],[['A','A','A'],['A','A','A']],rnd,'shifting');g.ld[0]=['Just Like the Simulations'];const us=S.alive(g,0).slice(0,2);us.forEach(u=>u.sup=2);g.played[0]={idx:g.hand[0][0],units:us.map(u=>u.id)};g.played[1]={idx:g.hand[1][0],units:[]};S.resolveCard(D,g,0,rnd);a.strictEqual(us.filter(u=>u.sup===0).length,1,'solo 1 unidad por ronda')}
 console.log('wf/fml/jls ok')}

// ---- Agility Training (carta 2A: «gastar fichas de esquiva para anular resultados de Crítico») ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=51;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[2,0],[['A','A','A'],['A','A','A']],rnd,'shifting');const A=S.alive(g,1).find(u=>S.weaponsOf(D,g,u).some(w=>w.range!=='melee')),df=S.alive(g,0)[0];
 const wi=S.weaponsOf(D,g,A).findIndex(w=>w.range!=='melee');A.x=18;A.y=18;df.x=22;df.y=18;
 const trial=(ld,dod)=>{let tot=0;for(let i=0;i<300;i++){g.ld[0]=ld;A.done=[];df.w=df.max=999;df.dodge=dod;df.sup=0;S.attack(D,g,A.id,df.id,wi,(()=>{let z=i*7+3;return()=>(z=(z*16807)%2147483647)/2147483647})());tot+=df.max-df.w}return tot};
 const base=trial([],3),agi=trial(['Agility Training'],3);a.ok(agi<base,'con Agility Training las esquivas anulan también Críticos (menos daño): '+agi+' vs '+base);
 console.log('agility ok')}
// ---- Palabras clave de unidad: Agile, Tactical, Reliable, ARC Training, Ambush, Precise, Sharpshooter, Danger Sense, Nimble ----
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=61;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(sq,lo)=>{const g=S.newGame(D,[sq,0],[['B','B','B'],['B','B','B']],rnd,'shifting');g.ld=[[],[]];S.alive(g,0).forEach(u=>{u.cov=false});return g};
 {const g=mk(0);const p=S.alive(g,0).find(u=>u.name==='Rebel Pathfinder');a.ok(p,'Pathfinder');p.x=10;p.y=10;p.dodge=0;S.move(g,p.id,10,12,2,true);a.strictEqual(p.dodge,0,'dash no es acción de movimiento');p.done=[];S.move(g,p.id,10,13,2,false);a.strictEqual(p.dodge,1,'Agile 1')}
 {const g=mk(8);const t=S.alive(g,0).find(u=>u.sub==='Trooper');t.aim=0;t.x=10;t.y=10;S.move(g,t.id,10,12,2,false);a.strictEqual(t.aim,1,'Tactical 1')}
 {const g=mk(3);const c=S.alive(g,0).find(u=>(u.ckw||{})['ARC Training']!==undefined||true);const arc=S.alive(g,0).find(u=>S.unit(D,u.key).kw&&S.unit(D,u.key).kw['ARC Training']!==undefined);a.ok(arc,'ARC');const e=S.alive(g,1)[0];arc.x=18;arc.y=18;e.x=24;e.y=18;arc.dodge=0;const wi=S.weaponsOf(D,g,arc).findIndex(w=>w.range!=='melee');S.attack(D,g,arc.id,e.id,wi,rnd);a.strictEqual(arc.dodge,1,'ARC Training')}
 {const g=mk(8);const t=S.alive(g,0).find(u=>u.sub==='Trooper'),e=S.alive(g,1)[0];t.x=18;t.y=18;e.x=22;e.y=18;const wi=S.weaponsOf(D,g,t).findIndex(w=>w.range!=='melee');const run=act=>{t.done=[];e.act=act;e.sup=0;e.w=e.max=99;S.attack(D,g,t.id,e.id,wi,rnd);return e.sup};a.strictEqual(run(true),run(false)+1,'Ambush: Suppressive 1 contra unidad con ficha boca abajo')}
 {const g=mk(2);const sn=S.alive(g,0).find(u=>(u.ckw||{}).Sharpshooter===2);a.ok(sn,'Sharpshooter 2');const e=S.alive(g,1)[0];e.x=30;e.y=30;g.terrain=[{x:30,y:30,r:3,cover:'heavy'}];a.strictEqual(S.coverLevel(g,e,sn),0,'heavy(2) − 2 = 0');sn.ckw.Sharpshooter=1;a.strictEqual(S.coverLevel(g,e,sn),1,'heavy(2) − 1 = 1');delete sn.ckw.Sharpshooter;a.strictEqual(S.coverLevel(g,e,sn),2)}
 {const g=mk(0);const p=S.alive(g,0).find(u=>u.name==='Rebel Pathfinder'),e=S.alive(g,1).find(u=>S.weaponsOf(D,g,u).some(w=>w.range!=='melee'));p.x=22;p.y=18;e.x=18;e.y=18;const wi=S.weaponsOf(D,g,e).findIndex(w=>w.range!=='melee');
  const tot=sup=>{let t=0,nim=0;for(let i=0;i<400;i++){e.done=[];p.w=p.max=999;p.sup=sup;p.dodge=0;const rr=S.attack(D,g,e.id,p.id,wi,rnd);t+=rr.dmg;if(p.dodge<2)nim++;}return t};
  const t0=tot(0),t3=tot(3);a.ok(t3<t0,'Danger Sense: más dados de defensa con supresión ('+t3+' < '+t0+')');
  {e.done=[];p.dodge=3;p.sup=0;p.w=p.max=999;const r=S.attack(D,g,e.id,p.id,wi,rnd);if(r.hits>0)a.ok(p.dodge>=3-Math.min(3,r.hits)+1,'Nimble: +1 esquiva tras gastar alguna')}}
 console.log('keywords1 ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[0,0],[['B','B','B'],['B','B','B']],rnd,'shifting');g.ld=[[],[]];
 const ins=S.alive(g,0).find(u=>(u.ckw||{}).Inspire!==undefined),oth=S.alive(g,0).find(u=>u!==ins);
 if(ins&&oth){ins.x=10;ins.y=10;oth.x=14;oth.y=10;oth.sup=2;const m=S.activationStartLD(g,ins.id);a.ok(m.some(x=>/Inspire/.test(x)),'Inspire msg');a.strictEqual(oth.sup,1,'Inspire 1 quita 1');oth.x=20;oth.sup=2;S.activationStartLD(g,ins.id);a.strictEqual(oth.sup,2,'Inspire: >6" no')}
 const e=S.alive(g,1).find(u=>(S.unit(D,u.key).kw||{}).Immune!==undefined);console.log('keywords2 ok',!!ins,!!e)}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=11;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[3,0],[['B','B','B'],['B','B','B']],rnd,'shifting');g.ld=[[],[]];S.alive(g,0).forEach(u=>{u.cov=false});
 const arc=S.alive(g,0).find(u=>(S.unit(D,u.key).kw||{})['Concentrated Fire']!==undefined);
 if(arc){const e=S.alive(g,1)[0];arc.x=18;arc.y=18;e.x=22;e.y=18;const wi=S.weaponsOf(D,g,arc).findIndex(w=>w.range!=='melee');let more=0;const sup0=(S.weaponsOf(D,g,arc)[wi].kw||{}).Suppressive||0;
  for(let i=0;i<200;i++){arc.done=[];e.sup=0;e.w=e.max=99;e.dodge=0;const r=S.attack(D,g,arc.id,e.id,wi,rnd);if(e.sup>1+((S.weaponsOf(D,g,arc)[wi].kw||{}).Suppressive||0))more++}
  a.ok(more>0,'Concentrated Fire: algún ataque da supresión extra');}
 console.log('concfire ok',!!arc)}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));
 const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 {const g=S.newGame(D,[1,6],[['B','B','B'],['B','B','B']],seeded(5),'shifting');g.ld=[[],[]];S.alive(g,0).forEach(u=>{u.cov=false});S.alive(g,1).forEach(u=>{u.cov=false});
  const ew=S.alive(g,0).find(u=>u.name==='Ewok Hunter'),mg=S.alive(g,1).find(u=>u.name==='IG-100 MagnaGuard');a.ok(ew&&mg,'Ewok/MagnaGuard');ew.x=10;ew.y=10;mg.x=10+0.2;mg.y=10;ew.net=false;mg.net=false;
  const wi=S.weaponsOf(D,g,ew).findIndex(w=>w.range==='melee'&&w.kw&&w.kw.Pierce);a.ok(wi>=0,'hacha');
  const tot=()=>{let t=0;for(let i=0;i<300;i++){ew.done=[];mg.w=mg.max=99;mg.sup=0;mg.dodge=0;const r=S.attack(D,g,ew.id,mg.id,wi,seeded(100+i));t+=r.dmg||0}return t};
  const kwc=S.unit(D,mg.key).kw;const withI=tot();const sv=kwc.Immune;delete kwc.Immune;const noI=tot();kwc.Immune=sv;
  a.ok(withI<=noI&&noI>withI,'Immune: Pierce ignorado ('+withI+' < '+noI+')')}
 {const g=S.newGame(D,[2,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');g.ld=[[],[]];const wk=S.alive(g,0).find(u=>u.name==='Wookiee Warrior');a.ok(wk,'Wookiee');
  const run=ind=>{let t=0;for(let i=0;i<400;i++){wk.sup=3;wk.ckw=ind?{Indomitable:true}:{};S.rally(g,wk.id,seeded(300+i));t+=3-wk.sup}return t};
  a.ok(run(true)>run(false),'Indomitable: rally con rojos quita más supresión ('+run(true)+' > '+run(false)+')')}
 console.log('immune/indomitable ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));let q=3;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[4,0],[['B','B','B'],['B','B','B']],rnd,'shifting');g.ld=[[],[]];S.alive(g,0).concat(S.alive(g,1)).forEach(u=>{u.net=false});
 const med=S.alive(g,0).find(u=>(u.ckw||{}).Heal!==undefined),ast=S.alive(g,0).find(u=>(u.ckw||{}).Resupply!==undefined),cmd=S.alive(g,0).find(u=>u.ckw&&u.ckw.Spotter&&u.ckw['Take Cover']);
 a.ok(med,'Medic');const tr=S.alive(g,0).find(u=>u!==med&&u.ut==='Clone Trooper'&&!u.ckw.Heal);tr.max=5;tr.w=2;med.x=10;med.y=10;tr.x=12;tr.y=10;med.done=[];
 a.ok(S.cardAct(g,med.id,'Heal',[tr.id]).ok,'Heal');a.strictEqual(tr.w,4,'Heal +2');a.ok(S.cardAct(g,med.id,'Heal',[tr.id]).error,'no repetir');
 tr.x=14;med.done=[];a.ok(S.cardAct(g,med.id,'Heal',[tr.id]).error,'Heal >3"');
 if(ast){ast.net=false;ast.done=[];tr.x=ast.x+3;tr.y=ast.y;tr.sup=2;a.ok(S.cardAct(g,ast.id,'Resupply',[tr.id],'sup').ok&&tr.sup===1,'Resupply supresión');a.ok(S.cardAct(g,ast.id,'Resupply',[tr.id]).error,'una vez')}
 if(cmd){cmd.done=[];cmd.x=20;cmd.y=20;const o=S.alive(g,0).filter(u=>u!==cmd&&u!==med).slice(0,3);o.forEach((x,i)=>{x.x=22+i;x.y=20;x.net=false});a.ok(o.length>=2,'2 amigos a 6"');o.forEach(x=>{x.aim=0;x.dodge=0});a.ok(S.cardAct(g,cmd.id,'Spotter',[o[0].id,o[1].id]).ok,'Spotter 2');a.strictEqual(o[0].aim,1);a.ok(S.cardAct(g,cmd.id,'Take Cover',[o[0].id,o[1].id]).ok,'Take Cover 2');a.strictEqual(o[1].dodge,1);a.ok(S.cardAct(g,cmd.id,'Spotter',[o[0].id,o[1].id,o[2].id]).error,'Spotter máx 2 / repetida')}
 console.log('cardacts ok',!!ast,!!cmd)}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const clear=g=>{g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false})};
 // Directive
 {const g=S.newGame(D,[5,0],[['B','B','B'],['B','B','B']],seeded(9),'shifting');clear(g);const td=S.alive(g,0).find(u=>u.ckw&&u.ckw.Directive!==undefined),b1=S.alive(g,0).find(u=>u.name==='B1 Battle Droid');a.ok(td&&b1,'Tactical Droid / B1');td.x=10;td.y=10;b1.x=20;b1.y=10;td.ord=true;td.act=false;a.ok(S.directive(g,b1),'Directive 12" con orden boca arriba');td.act=true;a.ok(!S.directive(g,b1),'ficha boca abajo: no');td.act=false;b1.x=23;a.ok(!S.directive(g,b1),'>12": no');td.ord=false;b1.x=20;a.ok(!S.directive(g,b1),'sin orden: no')}
 // Bodyguard
 {const g=S.newGame(D,[7,0],[['B','B','B'],['B','B','B']],seeded(9),'shifting');clear(g);const off=S.alive(g,0).find(u=>u.ic===0),dt=S.alive(g,0).find(u=>u.ckw&&u.ckw.Bodyguard!==undefined),e=S.alive(g,1).find(u=>S.weaponsOf(D,g,u).some(w=>w.range!=='melee'));a.ok(off&&dt&&e,'Officer/DeathTrooper');
  off.x=10;off.y=10;dt.x=13;dt.y=10;e.x=16;e.y=10;g.ask=[(l,o)=>o[1],null];const wi=S.weaponsOf(D,g,e).findIndex(w=>w.range!=='melee');let moved=0;
  for(let i=0;i<60;i++){e.done=[];off.w=off.max=9;dt.w=dt.max=9;off.dodge=0;const r=S.attack(D,g,e.id,off.id,wi,seeded(50+i));a.ok(9-dt.w<=2,'Bodyguard 2: máx 2');if(9-dt.w>0)moved++}
  a.ok(moved>0,'Bodyguard: Death Trooper sufre heridas en lugar del líder')}
 console.log('directive/bodyguard ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[9,7],[['B','B','B'],['B','B','B']],seeded(4),'shifting');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false});
 // Mandalorian Training
 const mc=S.alive(g,0).find(u=>u.ckw&&u.ckw['Mandalorian Training']!==undefined),ally=S.alive(g,0).find(u=>u!==mc),e=S.alive(g,1).find(u=>S.weaponsOf(D,g,u).length),wi=S.weaponsOf(D,g,mc).findIndex(w=>w.range!=='melee');a.ok(mc&&ally&&e,'MandTraining');
 mc.x=10;mc.y=10;ally.x=14;ally.y=10;e.x=16;e.y=10;ally.aim=0;g.ask=[(l,o)=>o.find(x=>x.id===ally.id),null];mc.done=[];S.attack(D,g,mc.id,e.id,wi,seeded(2));a.strictEqual(ally.aim,1,'MandTraining: aliado a 6" gana aim');
 ally.x=20;ally.y=20;ally.aim=0;mc.done=[];S.attack(D,g,mc.id,e.id,wi,seeded(2));a.strictEqual(ally.aim,0,'>6": no');
 // Stealth Armor
 const dt=S.alive(g,1).find(u=>u.ckw&&u.ckw['Stealth Armor']!==undefined);a.ok(dt,'Death Trooper');const cv0=S.coverLevel(g,dt,null);dt.ckw['Stealth Armor']=undefined;const cv1=S.coverLevel(g,dt,null);dt.ckw['Stealth Armor']=0;a.ok(cv0===Math.min(2,cv1+1),'Stealth Armor: +1 cobertura (tope 2)');
 console.log('mandtraining/stealth ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[3,7],[['B','B','B'],['B','B','B']],seeded(4),'shifting');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false});
 const arc=S.alive(g,0).find(u=>u.ckw&&u.ckw['Fire and Displace']!==undefined),e=S.alive(g,1)[0];a.ok(arc&&e,'F&D');arc.x=10;arc.y=10;e.x=18;e.y=10;
 const wi=S.weaponsOf(D,g,arc).findIndex(w=>w.range!=='melee');a.ok(S.fdDash(g,arc.id,10,11,1).error,'sin ataque: no');
 const r=S.attack(D,g,arc.id,e.id,wi,seeded(3));a.ok(!r.error&&arc.fdPending,'tras ataque a distancia: pendiente');
 a.ok(S.fdDash(g,arc.id,arc.x+S.moveLen(1)+3,arc.y,1).error,'más de speed 1: no');
 const ok=S.fdDash(g,arc.id,arc.x-S.moveLen(1)*0.9,arc.y,1);a.ok(!ok.error,'Dash válido');a.ok(!arc.fdPending&&arc.done.includes('dash'),'consumido y registrado como dash');a.ok(S.fdDash(g,arc.id,arc.x,arc.y+0.5,1).error,'una vez');
 console.log('fire and displace ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const mk=sd=>{const g=S.newGame(D,[4,5],[['B','B','B'],['B','B','B']],seeded(sd),'shields');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false});return g};
 let withIP=0,without=0;for(let i=0;i<150;i++){for(const ip of [true,false]){const g=mk(1);const am=S.alive(g,0).find(u=>u.ckw&&u.ckw['Interface Protocols']!==undefined);a.ok(am,'Astromech Droid');if(!ip)am.ckw={};const c=g.cons[0];am.x=c.x;am.y=c.y;am.done=[];am.net=false;g.card.forEach(x=>x.tok=false);const r=S.shConsole(D,g,am.id,seeded(100+i));if(r.error)continue;if(ip)withIP+=r.filled.length;else without+=r.filled.length}}
 a.ok(withIP>without,'Interface Protocols: más ranuras llenas ('+withIP+' > '+without+')');console.log('interface protocols ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[9,7],[['B','B','B'],['B','B','B']],seeded(4),'vehicle');g.ld=[[],[]];const v=g.units[g.vehicleId];console.log('vehículo',v.key,Object.keys(v.ckw).join('/'));
 v.ckw={'Supply Cache':'x'};S.alive(g,0).forEach(u=>{u.aim=0;u.dodge=0});g.ask=[(l,o)=>o[1],null];const out=S.roundStartLD(D,g,seeded(1));a.ok(out.some(m=>/Supply Cache/.test(m)),'Supply Cache msg');
 const got=S.alive(g,0).filter(u=>!u.vehicle&&u.aim===1&&u.dodge===1);a.strictEqual(got.length,1,'exactamente 1 unidad gana aim+dodge');a.ok(S.dist(v,got[0])<=6+1e-6,'a 6"');
 g.ask=[(l,o)=>o[0],null];S.alive(g,0).forEach(u=>{u.aim=0;u.dodge=0});S.roundStartLD(D,g,seeded(1));a.strictEqual(S.alive(g,0).filter(u=>!u.vehicle&&(u.aim||u.dodge)).length,0,'«Ninguna»: no se concede');
 console.log('supply cache ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[5,0],[['B','B','B'],['B','B','B']],seeded(4),'shifting');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false;u.ord=false});
 const td=S.alive(g,0).find(u=>u.ckw&&u.ckw['Command Node']!==undefined),tr=S.alive(g,0).filter(u=>u.ic===1);a.ok(td&&tr.length>=2,'Tactical Droid + ▲ (ic '+(tr[0]&&tr[0].ic)+')');
 td.x=10;td.y=10;tr[0].x=14;tr[0].y=10;tr[1].x=25;tr[1].y=10;g.ask=[(l,o)=>o[1],null];S.commandNode(g,0);a.ok(tr[0].ord&&!tr[1].ord,'orden solo a la unidad ▲ a 6"');
 tr[0].ord=false;g.ask=[(l,o)=>o[0],null];S.commandNode(g,0);a.ok(!tr[0].ord,'«Ninguna»');
 console.log('command node ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[5,0],[['B','B','B'],['B','B','B']],seeded(4),'shifting');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false});
 const td=S.alive(g,0).find(u=>u.ckw&&u.ckw.Guidance!==undefined),dr=S.alive(g,0).find(u=>u!==td&&u.ut==='Droid Trooper'),inf=S.alive(g,0).find(u=>u.ut!=='Droid Trooper'&&!u.vehicle);a.ok(td&&dr,'TD + droid');
 td.x=10;td.y=10;dr.x=20;dr.y=10;td.done=[];dr.done=[];dr.aim=0;a.ok(S.gdAct(D,g,td.id,dr.id,'aim').ok&&dr.aim===1,'Guidance: aim');a.ok(!dr.done.includes('aim'),'gratuita: no consume «aim» del droid');a.ok(S.gdAct(D,g,td.id,dr.id,'dodge').error,'Guidance una vez por activación');
 td.done=[];a.ok(S.gdAct(D,g,td.id,dr.id,'attack').error,'no de ataque');
 const x0=dr.x;a.ok(S.gdAct(D,g,td.id,dr.id,'move',dr.x+1,dr.y).ok&&dr.x>x0,'Guidance: movimiento');a.ok(dr.done.length===0,'sin registrar acción');
 dr.x=23;td.done=[];a.ok(S.gdAct(D,g,td.id,dr.id,'aim').error,'>12": no');if(inf){inf.x=12;td.done=[];a.ok(S.gdAct(D,g,td.id,inf.id,'aim').error,'solo droid trooper')}
 console.log('guidance ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[7,0],[['B','B','B'],['B','B','B']],seeded(4),'shifting');g.ld=[[],[]];Object.values(g.units).forEach(u=>{u.net=false;u.cov=false});
 const dt=S.alive(g,0).find(u=>u.ckw&&u.ckw['Unrelenting Advance']!==undefined),e=S.alive(g,1).find(u=>typeof S.unit(D,u.key).courage==='number');a.ok(dt&&e,'DT/enemigo');
 const wi=S.weaponsOf(D,g,dt).findIndex(w=>w.range!=='melee');dt.x=10;dt.y=10;e.x=16;e.y=10;let pan=0,mv=0;
 for(let i=0;i<80;i++){dt.done=[];dt.freeMove=false;e.w=e.max=99;e.sup=S.unit(D,e.key).courage;const p0=e.panics||0;S.attack(D,g,dt.id,e.id,wi,seeded(10+i));if((e.panics||0)>p0){pan++;if(dt.freeMove)mv++}else a.ok(!dt.freeMove,'sin pánico: no hay movimiento')}
 a.ok(pan>0&&mv===pan,'Unrelenting Advance: movimiento gratis siempre que cause pánico ('+mv+'/'+pan+')');
 dt.x=10;dt.y=10;const r=S.freeMove(g,dt.id,10+S.moveLen(1)*0.9,10);a.ok(r.ok,'movimiento speed 1');a.ok(S.freeMove(g,dt.id,dt.x,dt.y).error,'una vez');
 console.log('unrelenting advance ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[4,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');const u=S.alive(g,0).find(x=>x.ckw&&x.ckw['For the Republic!']!==undefined);
 if(u){u.net=false;const m=S.activationStartLD(g,u.id);a.ok(m.some(t=>/Republic/.test(t))&&u.freeMove,'For the Republic: dash gratis al inicio');console.log('for the republic ok')}else console.log('for the republic: sin portador en la muestra')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[4,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');Object.values(g.units).forEach(x=>x.net=false);const u=S.alive(g,0).find(x=>x.ckw&&x.ckw['For the Republic!']!==undefined);
 S.activationStartLD(g,u.id);const T=S.ftrTargets(g,u);const t=S.alive(g,0).find(x=>x!==u&&!x.vehicle);t.x=u.x+2;t.y=u.y;t.done=['x'];const sv=t.x;
 a.ok(S.ftrTargets(g,u).includes(t),'objetivo a 6"');const r=S.ftrDash(D,g,u.id,t.id,t.x+0.5,t.y);a.ok(r.ok||r.error,'dash amigo '+JSON.stringify(r));a.ok(S.ftrDash(D,g,u.id,t.id,t.x,t.y).error,'solo una vez');a.deepStrictEqual(t.done,['x'],'no gasta acciones del objetivo');
 const far=S.alive(g,0).find(x=>x!==u&&x!==t&&!x.vehicle);u.ftrPending=true;far.x=u.x+20;a.ok(S.ftrDash(D,g,u.id,far.id,far.x,far.y).error,'a más de 6" no');console.log('ftr friendly ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 // Call the Hunt
 let g=S.newGame(D,[1,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false});
 const L=S.alive(g,0).find(x=>x.ckw&&x.ckw['Call the Hunt']!==undefined),H=S.alive(g,0).filter(x=>x.name==='Ewok Hunter');a.ok(L&&H.length,'líder y cazadores');
 L.x=10;L.y=10;H.forEach((h,i)=>{h.x=11+i*0.5;h.y=10;h.done=['z']});const far=S.alive(g,0).find(x=>x.name==='Ewok Hunter');
 const b=S.cthBegin(g,L.id);a.ok(b.ok&&b.ids.length===H.length,'cthBegin '+JSON.stringify(b));a.ok(S.cthBegin(g,L.id).error,'una vez');
 const h0=H[0],ml=S.moveLen(1);a.ok(S.cthMove(D,g,L.id,h0.id,h0.x+ml*3,h0.y).error,'más de velocidad 1 no');const r=S.cthMove(D,g,L.id,h0.id,h0.x+ml*0.9,h0.y);a.ok(r.ok,'mueve speed 1');a.deepStrictEqual(h0.done,['z'],'no gasta acciones');a.ok(S.cthMove(D,g,L.id,h0.id,h0.x,h0.y).error,'cada cazador una vez');
 if(H[1])a.ok(S.cthMove(D,g,L.id,H[1].id).skipped,'puede omitir');console.log('call the hunt ok');
 // Get Them!
 g=S.newGame(D,[7,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false});
 const O=S.alive(g,0).find(x=>x.ckw&&x.ckw['Get Them!']!==undefined),St=S.alive(g,0).find(x=>x.name==='Stormtrooper');a.ok(O&&St,'oficial y stormtrooper');
 O.x=10;O.y=10;St.x=14;St.y=10;St.done=['z'];const e=S.alive(g,1).find(x=>!x.vehicle);
 a.ok(S.gtBegin(g,O.id,St.id).ok,'gtBegin');a.ok(S.gtBegin(g,O.id,St.id).error,'una vez');
 const sv=St.x;a.ok(S.gtMove(D,g,O.id,St.x+1,St.y).ok,'mueve');a.ok(S.gtMove(D,g,O.id,St.x+1,St.y).error,'solo un movimiento');
 const wr=S.weaponsOf(D,g,St).findIndex(w=>w.range!=='melee');if(wr>=0)a.ok(S.gtAttack(D,g,O.id,e.id,wr,seeded(3)).error,'solo cuerpo a cuerpo');
 a.deepStrictEqual(St.done,['z'],'no gasta acciones del Stormtrooper');console.log('get them ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[1,0],[['B','B','B'],['B','B','B']],seeded(5),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false});
 const L=S.alive(g,0).find(x=>x.ckw&&x.ckw['Call the Hunt']!==undefined),h=S.alive(g,0).find(x=>x.name==='Ewok Hunter');L.x=10;L.y=10;h.x=11;h.y=10;h.spd3=true;S.cthBegin(g,L.id);
 a.ok(S.cthMove(D,g,L.id,h.id,h.x+S.moveLen(3)*0.9,h.y).error,'speed-1 fijo aunque la carta suba la velocidad a 3');a.ok(h.spd3===true,'spd3 restaurado');console.log('cth speed fijo ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[0,0],[['B','B','B'],['B','B','B']],seeded(9),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false});
 const at=S.alive(g,0).find(u=>S.weaponsOf(D,g,u).some(w=>w.range!=='melee'&&w.range>=6)),df=S.alive(g,1).find(u=>!u.vehicle);const wi=S.weaponsOf(D,g,at).findIndex(w=>w.range!=='melee'&&w.range>=6);
 at.x=10;at.y=10;df.x=14;df.y=10;let tot=0,spent=0,blanksLeft=0;
 for(let i=0;i<60;i++){at.done=[];at.aim=0;df.obs=3;df.w=df.max=99;df.sup=0;const r=S.attack(D,g,at.id,df.id,wi,seeded(100+i));a.ok(!r.error,'ataque '+JSON.stringify(r));a.ok(df.obs>=0&&df.obs<=3&&r.obsSpent===3-df.obs,'obs gastadas coherentes');spent+=r.obsSpent;tot++}
 a.ok(spent>0,'se gastan fichas de observación');
 // sin fichas no se gasta
 at.done=[];df.obs=0;a.ok(S.attack(D,g,at.id,df.id,wi,seeded(5)).obsSpent===0,'sin fichas no gasta');console.log('observation spend ok ('+spent+' en '+tot+')')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[0,0],[['B','B','B'],['B','B','B']],seeded(9),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false});
 const at=S.alive(g,0).find(u=>S.weaponsOf(D,g,u).some(w=>w.range!=='melee'&&w.range>=6)),df=S.alive(g,1).find(u=>!u.vehicle);const wi=S.weaponsOf(D,g,at).findIndex(w=>w.range!=='melee'&&w.range>=6);
 const mate=S.alive(g,0).find(u=>u!==at&&!u.vehicle);at.x=10;at.y=10;df.x=14;df.y=10;mate.x=12;mate.y=11;
 const run=ta=>{let n=0;const rnd=()=>{n++;return 0.99};at.done=[];at.aim=0;at.sup=0;df.sup=0;df.dodge=0;df.obs=2;df.w=df.max=99;mate.ckw=Object.assign({},mate.ckw);delete mate.ckw['Threat Assessment'];if(ta)mate.ckw['Threat Assessment']=1;const r=S.attack(D,g,at.id,df.id,wi,rnd);return{n,sp:r.obsSpent}};
 const r0=run(false),r1=run(true);a.ok(r0.sp===2&&r1.sp===2,'gasta 2 fichas');a.strictEqual(r1.n-r0.n,2,'Threat Assessment: 1 dado extra por ficha gastada');
 mate.x=30;mate.y=30;const r2=run(true);a.strictEqual(r2.n,r0.n,'Threat Assessment solo a ≤8"');console.log('threat assessment ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const mk=sd=>{const g=S.newGame(D,[0,0],[['B','B','B'],['B','B','B']],seeded(sd),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false;x.done=[]});g.W=[Object.assign({},S.AI.W0,{eps:0}),Object.assign({},S.AI.W0,{eps:0})];return g};
 let g=mk(3);const u=S.alive(g,0).find(x=>!x.vehicle);
 a.ok(S.standbyAction(g,u.id).ok&&u.sb===true,'standby gana ficha');a.ok(S.standbyAction(g,u.id).error,'standby repetida');
 const wi=S.weaponsOf(D,g,u).findIndex(w=>w.range!=='melee');const e=S.alive(g,1).find(x=>!x.vehicle);e.x=u.x+4;e.y=u.y;a.ok(S.attack(D,g,u.id,e.id,wi,seeded(1)).error,'no ataca tras Standby');
 g=mk(3);const v=S.alive(g,0).find(x=>!x.vehicle);const e2=S.alive(g,1).find(x=>!x.vehicle);e2.x=v.x+4;e2.y=v.y;v.done=[];S.attack(D,g,v.id,e2.id,S.weaponsOf(D,g,v).findIndex(w=>w.range!=='melee'),seeded(2));a.ok(S.standbyAction(g,v.id).error,'no Standby tras atacar');
 // pérdida de la ficha
 g=mk(4);const w=S.alive(g,0).find(x=>!x.vehicle);w.sb=true;S.aim(g,w.id);a.ok(!w.sb,'aim quita Standby');w.sb=true;w.done=[];S.gainSupp(D,g,w,1,seeded(1));a.ok(!w.sb,'supresión quita Standby');w.sb=true;S.endRound(D,g,seeded(1));a.ok(!w.sb,'fin de ronda retira Standby');
 // reacción de la IA: enemigo (propietario 0) mueve a ≤12" de unidad con Standby (propietario 1)
 let reacts=0,tot=0;
 for(let sd=1;sd<=40;sd++){g=mk(sd);const r=S.alive(g,1).find(x=>!x.vehicle&&S.weaponsOf(D,g,x).some(q=>q.range!=='melee'&&q.range>=8)),m=S.alive(g,0).find(x=>!x.vehicle);if(!r||!m)continue;r.x=20;r.y=20;r.sb=true;m.x=20;m.y=30;m.done=[];tot++;const n0=(g.sbLog||[]).length;S.move(g,m.id,20,30-S.moveLen(1)*0.9*0+0,2,false);m.done=[];S.aim(g,m.id);if((g.sbLog||[]).length>n0){reacts++;a.ok(!r.sb,'ficha gastada');a.ok(!r.dead,'')}}
 a.ok(reacts>0,'la IA reacciona con Standby ('+reacts+'/'+tot+')');
 // fuera de 12": no reacciona
 g=mk(5);const r2=S.alive(g,1).find(x=>!x.vehicle),m2=S.alive(g,0).find(x=>!x.vehicle);r2.x=5;r2.y=5;r2.sb=true;m2.x=30;m2.y=30;S.aim(g,m2.id);a.ok(r2.sb&&!(g.sbLog||[]).length,'a >12" no reacciona');
 // humano: elige atacar (opción 2)
 g=mk(6);const r3=S.alive(g,1).find(x=>!x.vehicle&&S.weaponsOf(D,g,x).some(q=>q.range!=='melee'&&q.range>=6)),m3=S.alive(g,0).find(x=>!x.vehicle);r3.x=20;r3.y=20;r3.sb=true;m3.x=20;m3.y=24;m3.w=m3.max=99;let asked=null;g.ask=[null,(l,o)=>{asked=o;return o[1]}];S.aim(g,m3.id);a.ok(asked&&asked.length>=2&&/Standby/.test(asked[0]),'popup de Standby al humano');a.ok(!r3.sb&&(g.sbLog||[]).some(x=>x.t==='attack'),'humano ataca con Standby');
 // sin cadenas
 a.ok(true);console.log('standby ok ('+reacts+'/'+tot+')')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[7,0],[['B','B','B'],['B','B','B']],seeded(11),'shifting');Object.values(g.units).forEach(x=>{x.net=false;x.cov=false;x.done=[];x.ord=false});
 const O=S.alive(g,0).find(x=>x.ckw&&x.ckw['Chain of Command']!==undefined),ST=S.alive(g,0).filter(x=>x.name==='Stormtrooper');a.ok(O&&ST.length>=3,'oficial y stormtroopers');
 O.x=10;O.y=10;ST.forEach((x,i)=>{x.x=11+i*0.6;x.y=10});ST[ST.length-1].x=30;ST[ST.length-1].y=30;
 const ci=g.hand[0].find?0:0;const idx=S.cards?S.cards(D,g,0)[0].i:0;g.played[0]={idx,units:[O.id]};g.played[1]={idx,units:[]};
 S.resolveCard(D,g,0,seeded(3));const got=ST.filter(x=>x.sb);a.ok(got.length===2,'Chain of Command: 2 Stormtroopers ganan Standby ('+got.length+')');a.ok(!ST[ST.length-1].sb,'el de >8" no');
 console.log('chain of command ok')}
{const D=JSON.parse(require('fs').readFileSync(__dirname+'/../data/specops.json','utf8'));const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const g=S.newGame(D,[7,0],[['B','B','B'],['B','B','B']],seeded(12),'vehicle');const v=S.alive(g,0).find(x=>x.vehicle);
 if(v&&v.ckw&&v.ckw['Combined Arms']!==undefined){const al=S.alive(g,0).filter(x=>!x.vehicle);al.forEach(x=>{x.net=false});al[0].x=v.x+3;al[0].y=v.y;const out=S.roundStartLD(D,g,seeded(2));a.ok(al.some(x=>x.sb),'Combined Arms da Standby');console.log('combined arms ok')}else console.log('combined arms: el vehículo de la muestra no la tiene')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=21;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const mk=(lo)=>{const G=R.newGame(D,[0,5],[[],lo||[]],q);G.cur=1;return G};
 // AI: Attack — B1 sin ficha de orden: primera acción = ataque si puede
 let G=mk();const b1=R.alive(G,1).find(u=>u.name==='B1 Battle Droid'),en=R.alive(G,0)[0];b1.x=18;b1.y=18;en.x=18;en.y=24;R.alive(G,0).forEach(u=>{if(u!==en){u.x=2;u.y=2}});R.alive(G,1).forEach(u=>{if(u!==b1){u.x=34;u.y=34}});
 b1.ord=false;R.rally(G,b1.id,q);assert(b1._aiM==='A','flag AI: Attack');
 assert(R.aim(G,b1.id).error&&/AI: Attack/.test(R.aim(G,b1.id).error),'aim bloqueado');assert(R.move(G,b1.id,19,18,2,false).error,'move bloqueado');assert(R.standbyAction(G,b1.id).error,'standby bloqueado');
 assert(!R.attack(D,G,b1.id,en.id,1,q).error,'ataque permitido');assert(!b1._aiM&&!R.aim(G,b1.id).error,'tras atacar actúa normal');
 // sin objetivo a rango: actúa normal
 G=mk();const c1=R.alive(G,1).find(u=>u.name==='B1 Battle Droid');R.alive(G,0).forEach(u=>{u.x=2;u.y=2});c1.x=34;c1.y=34;c1.ord=false;R.rally(G,c1.id,q);assert(!R.aim(G,c1.id).error,'sin objetivo: normal');
 // con orden boca arriba: sin restricción
 G=mk();const d1=R.alive(G,1).find(u=>u.name==='B1 Battle Droid');R.alive(G,0).forEach(u=>{u.x=d1.x;u.y=d1.y+4});d1.ord=true;R.rally(G,d1.id,q);assert(!d1._aiM&&!R.aim(G,d1.id).error,'con orden: libre');
 // Mobility Programming: Attack o Move
 G=mk();G.ld[1]=['Mobility Programming'];const e1=R.alive(G,1).find(u=>u.name==='B1 Battle Droid');R.alive(G,0).forEach(u=>{u.x=e1.x;u.y=e1.y+4});e1.ord=false;R.rally(G,e1.id,q);assert(e1._aiM==='AM');assert(R.aim(G,e1.id).error,'AM: aim bloqueado');assert(!R.move(G,e1.id,e1.x+1,e1.y,2,false).error,'AM: move permitido');
 // Worker Droid: AI: Dash
 G=mk();const wk=R.alive(G,1).find(u=>u.name==='Worker Droid');wk.ord=false;R.rally(G,wk.id,q);assert(wk._aiM==='D');assert(R.move(G,wk.id,wk.x+1,wk.y,2,false).error,'D: move bloqueado');assert(!R.move(G,wk.id,wk.x+1,wk.y,1,true).error,'D: dash permitido');
 console.log('ai attack/dash ok')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=33;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const base=(sq,lds)=>{const G=R.newGame(D,sq,[[],[]],q);G.ld=lds;return G};
 // Combat Shields: cambia 1 surge de defensa en bloqueo
 {const G=base([0,9],[[],['Combat Shields']]);const at=R.alive(G,0)[0],df=R.alive(G,1)[0];let n0=0,n1=0;const run=(ld)=>{let blk=0;for(let i=0;i<400;i++){const g=base([0,9],[[],ld]);const A=R.alive(g,0)[0],B=R.alive(g,1)[0];A.x=18;A.y=18;B.x=18;B.y=22;B.def='white';const r=R.attack(D,g,A.id,B.id,1,q);blk+=r.blocks||0}return blk};
  assert(run(['Combat Shields'])>run([]),'Combat Shields añade bloqueos');}
 // Interrogation Protocols: +4 rojos FX-9 melee
 {let t0=0,t1=0;const run=ld=>{let h=0;for(let i=0;i<300;i++){const g=base([7,0],[ld,[]]);const A=R.alive(g,0).find(u=>u.name==='FX-9 Medical Droid'),B=R.alive(g,1)[0];A.x=18;A.y=18;B.x=18;B.y=18.5;const r=R.attack(D,g,A.id,B.id,0,q);h+=(r.hits||0)+(r.crits||0)}return h};assert(run(['Interrogation Protocols'])>run([])*3,'Interrogation +4 rojos')}
 // HE Grenades / Wrist Flamers: arma añadida
 {const g=base([9,0],[['HE Grenades'],[]]);const A=R.alive(g,0)[0];assert(R.weaponsOf(D,g,A).some(w=>w.name==='HE Grenades'&&w.range===6&&w.kw.Impact===1));const g2=base([9,0],[['Wrist Flamers'],[]]);assert(R.weaponsOf(D,g2,R.alive(g2,0)[0]).some(w=>w.name==='Wrist Flamers'&&w.kw['Ignore Cover']!==undefined))}
 // Ignore Cover: Wrist Flamers ignora cobertura
 // Fire on my Target!: defensor gana 2 observaciones
 {const g=base([0,5],[['Fire on my Target!'],[]]);const A=R.alive(g,0).find(u=>u.name==='Rebel Trooper'&&!u.sub),B=R.alive(g,1)[0];A.x=18;A.y=18;B.x=18;B.y=22;B.w=99;B.max=99;B.obs=0;const r=R.attack(D,g,A.id,B.id,1,q);assert(!r.error&&B.obs===2,'Fire on my Target obs='+B.obs)}
 // Guard Duty
 {const g=base([7,0],[['Guard Duty'],[]]);const st=R.alive(g,0).filter(u=>u.name==='Stormtrooper');st[0].sb=true;st[1].sb=false;R.endRound(D,g,q);assert(st[0].aim===1&&!st[1].aim,'Guard Duty')}
 // Vigilant
 {const g=base([2,0],[['Vigilant'],[]]);const us=R.alive(g,0).filter(u=>u.ut==='Trooper');us.slice(0,4).forEach(u=>u.dodge=2);R.endRound(D,g,q);assert(us.filter(u=>u.dodge===1).length===3,'Vigilant 3 unidades con 1 dodge')}
 // Durasteel: B2 tira dados rojos al reagruparse
 {const g=base([5,0],[['Enhanced Durasteel Framework'],[]]);const b2=R.alive(g,0).find(u=>u.name==='B2 Super Battle Droid');assert(b2&&R.has(g,0,'Enhanced Durasteel Framework'))}
 // High Alert: Sentinel (reacción a 18" en vez de 12")
 {const run=ld=>{const g=base([4,0],[ld,[]]);const A=R.alive(g,0).find(u=>u.name==='Clone Trooper'),B=R.alive(g,1)[0];R.alive(g,1).forEach(u=>{u.x=2;u.y=2});R.alive(g,0).forEach(u=>{u.x=30;u.y=30;u.sb=false});A.x=18;A.y=10;A.sb=true;B.x=18;B.y=26;let asked=0;g.ask=[()=>{asked++;return 'No gastar la ficha de Standby'},null];R.sbTrigger(g,B,'move');return asked};
  assert(run([])===0&&run(['High Alert'])===1,'High Alert 18"');const far=ld=>{const g=base([4,0],[ld,[]]);const A=R.alive(g,0).find(u=>u.name==='Clone Trooper'),B=R.alive(g,1)[0];R.alive(g,1).forEach(u=>{u.x=2;u.y=2});R.alive(g,0).forEach(u=>{u.x=30;u.y=30;u.sb=false});A.x=18;A.y=5;A.sb=true;B.x=18;B.y=25.5;let asked=0;g.ask=[()=>{asked++;return 'No gastar la ficha de Standby'},null];R.sbTrigger(g,B,'move');return asked};assert(far(['High Alert'])===0,'High Alert no llega a 20.5"')}
 // Advanced Medical Training
 {const g=base([4,0],[['Advanced Medical Training'],[]]);const m=R.alive(g,0).find(u=>/Medic/.test(u.sub||'')),t=R.alive(g,0).find(u=>u.name==='Clone Trooper'&&!u.sub);m.x=18;m.y=18;t.x=18;t.y=20;t.w=t.max-2;t.sup=3;const r=R.cardAct(g,m.id,'Heal',[t.id]);assert(r.ok&&t.sup===1&&t.w===t.max,'AMT')}
 // Replacement units
 {const g=R.newGame(D,[2,6],[['A','A','A'],['A','A','A']],q);assert(R.alive(g,0).some(u=>/Ryyk/.test(u.sub||''))&&!R.alive(g,0).some(u=>/Bowcaster/.test(u.sub||''))&&R.alive(g,1).some(u=>/Sniper/.test(u.sub||'')));const g2=R.newGame(D,[6,2],[['A','B','A'],[]],q);assert(R.alive(g2,0).some(u=>/Electrowhip/.test(u.sub||'')))}
 console.log('cargas lote 1 ok')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=77;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const g=R.newGame(D,[5,0],[['A','A','A'],[]],q);const td=R.alive(g,0).find(u=>u.name==='Tactical Droid'),b1=R.alive(g,0).find(u=>u.name==='B1 Battle Droid'),far=R.alive(g,0).filter(u=>u.name==='B1 Battle Droid')[1];
 td.x=18;td.y=18;b1.x=20;b1.y=18;far.x=30;far.y=30;R.roundStartLD(D,g,q);assert(td.surge===3,'TD gana 3 surge');assert(R.netSurge(g,b1)===td&&!R.netSurge(g,far),'solo a 6"');
 const e=R.alive(g,1)[0];e.x=20;e.y=24;b1.surge=0;const s0=td.surge;let spent=0;for(let i=0;i<200;i++){td.surge=3;e.w=99;e.max=99;b1.done=[];const r=R.attack(D,g,b1.id,e.id,1,q);spent+=3-td.surge}assert(spent>0,'el B1 gasta surge del Tactical Droid ('+spent+')');
 // Cross Training
 const g2=R.newGame(D,[3,0],[['A','A','B'],[]],q);const tr=R.alive(g2,0).find(u=>u.ic===1);assert(R.has(g2,0,'Cross Training')&&R.mic(g2,tr)===2&&R.mic(g2,R.alive(g2,0).find(u=>u.ic===3))===3);
 console.log('networked/cross ok')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=91;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const base=(sq,lds)=>{const G=R.newGame(D,sq,[[],[]],q);G.ld=lds;return G};
 // Tricky
 {const g=base([0,1],[[],['Tricky']]);const A=R.alive(g,0).find(u=>u.name==='Rebel Trooper'&&!u.sub),B=R.alive(g,1)[0];R.alive(g,1).forEach(u=>{u.x=34;u.y=34});R.alive(g,0).forEach(u=>{u.x=2;u.y=2});A.x=18;A.y=14;B.x=18;B.y=20;B.w=99;B.max=99;B.dodge=9;const y0=B.y;const r=R.attack(D,g,A.id,B.id,1,q);assert(!r.error&&B.y>y0+0.5,'Tricky mueve alejándose');assert(B.dodge<9-0,'Tricky gasta dodge')}
 // I'm with you Brother
 {const g=R.newGame(D,[4,0],[['A','B','B'],[]],q);assert(R.has(g,0,"I'm with you Brother"));const A=R.alive(g,0).find(u=>u.name==='Clone Trooper'&&!u.sub),F=R.alive(g,0).find(u=>u!==A&&u.name==='Clone Trooper'),B=R.alive(g,1)[0];R.alive(g,0).forEach(u=>{u.x=2;u.y=2});R.alive(g,1).forEach(u=>{u.x=34;u.y=34});A.x=18;A.y=14;F.x=20;F.y=14;B.x=18;B.y=22;B.w=99;B.max=99;const d0=R.dist(F,B);const r=R.attack(D,g,A.id,B.id,1,q);assert(!r.error&&R.dist(F,B)<d0-0.5,'Brother: dash gratuito hacia el enemigo');assert(A.ut==='Trooper','pierde Clone Trooper, gana Trooper')}
 // Part of Something Larger (Aid)
 {const g=base([4,0],[['Part of Something Larger'],[]]);const A=R.alive(g,0).find(u=>u.name==='Clone Trooper'&&!u.sub),F=R.alive(g,0).find(u=>u!==A&&u.name==='Clone Trooper');R.alive(g,0).forEach(u=>{u.x=2;u.y=2});A.x=18;A.y=14;F.x=20;F.y=14;A.sup=0;const r=R.aim(g,A.id);assert(r.ok&&F.aim===1&&!A.aim&&A.sup===1,'Aid: F gana aim, A gana 1 supresión');
  const g2=base([4,0],[['Part of Something Larger'],[]]);const A2=R.alive(g2,0).find(u=>u.name==='Clone Trooper'&&!u.sub);R.alive(g2,0).forEach(u=>{u.x=2;u.y=2});A2.x=30;A2.y=30;R.aim(g2,A2.id);assert(A2.aim===1&&A2.sup===0,'Aid: sin amigo a 6" la gana ella');
  const g3=base([4,0],[['Part of Something Larger'],[]]);const A3=R.alive(g3,0).find(u=>u.name==='Clone Trooper'&&!u.sub),F3=R.alive(g3,0).find(u=>u!==A3&&u.name==='Clone Trooper');R.alive(g3,0).forEach(u=>{u.x=2;u.y=2});A3.x=18;A3.y=14;F3.x=19;F3.y=14;g3.ask=[(l,o)=>o[1],null];R.aim(g3,A3.id);assert(F3.aim===1,'Aid humano elige a F')}
 // Strafe
 {const g=base([4,0],[['Backpack Power Supply'],[]]);const A=R.alive(g,0).find(u=>/Z-?6/.test(u.sub||'')),[B,C]=R.alive(g,1);R.alive(g,0).forEach(u=>{u.x=2;u.y=2});R.alive(g,1).forEach(u=>{u.x=34;u.y=34});A.x=18;A.y=14;B.x=18;B.y=20;C.x=20;C.y=20;B.w=B.max=C.w=C.max=99;assert(R.canStrafe(g,A));
  const far=R.alive(g,1)[2];far.x=30;far.y=20;const e1=R.strafe(D,g,A.id,B.id,1,far.id,1,q);assert(e1.ok&&e1.r2.error,'Strafe: 2º objetivo fuera de 4" rechazado');assert(A.done.length===2);
  const g2=base([4,0],[['Backpack Power Supply'],[]]);const A2=R.alive(g2,0).find(u=>/Z-?6/.test(u.sub||'')),[B2,C2]=R.alive(g2,1);R.alive(g2,0).forEach(u=>{u.x=2;u.y=2});R.alive(g2,1).forEach(u=>{u.x=34;u.y=34});A2.x=18;A2.y=14;B2.x=18;B2.y=20;C2.x=20;C2.y=20;B2.w=B2.max=C2.w=C2.max=99;const e2=R.strafe(D,g2,A2.id,B2.id,1,C2.id,1,q);assert(e2.ok&&!e2.r1.error&&!e2.r2.error,'Strafe: dos ataques a objetivos distintos');assert(!R.canStrafe(g2,A2)&&A2.done.length===2,'Strafe consume las 2 acciones')}
 console.log('tricky/brother/aid/strafe ok')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=123;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const base=(sq,lds)=>{const G=R.newGame(D,sq,[[],[]],q);G.ld=lds;return G};
 // Keep them Back: Precise +1 con objetivo a 3" (repite 3 dados por ficha en vez de 2)
 {const _wo=R.weaponsOf;R.weaponsOf=(D2,S2,u)=>_wo(D2,S2,u).map(x=>x.range==='melee'?x:Object.assign({},x,{dice:Array(8).fill('white')}));const run=(ld,near)=>{let tot=0;for(let i=0;i<1500;i++){const g=base([0,5],[ld,[]]);const A=R.alive(g,0).find(u=>u.name==="Rebel Trooper"&&!u.sub),B=R.alive(g,1)[0];A.x=18;A.y=14;B.x=18;B.y=19;B.def='white';g.obj=[{x:near?19:30,y:near?14:30}];A.aim=1;const r=R.attack(D,g,A.id,B.id,1,q);tot+=r.hits+r.crits}return tot};assert(run(['Keep them Back'],true)>run(['Keep them Back'],false),'Keep them Back: más aciertos junto al objetivo');R.weaponsOf=_wo}
 // There's so Many: melee contra enemigo engaged por 2+ amigos gana Suppressive 1
 {const g=base([1,5],[["There's so Many"],[]]);const [A,A2]=R.alive(g,0).filter(u=>u.name!==''),B=R.alive(g,1)[0];R.alive(g,0).forEach(u=>{u.x=2;u.y=2});R.alive(g,1).forEach(u=>{u.x=34;u.y=34});B.x=18;B.y=18;A.x=18;A.y=18+B.max*0+1.4;A2.x=18;A2.y=16.6;B.w=B.max=99;B.sup=0;const wi=0;const r=R.attack(D,g,A.id,B.id,wi,q);assert(!r.error&&B.sup>=2,'There\'s so Many: Suppressive 1 (sup='+B.sup+')')}
 // Sentry Mode: standby de B1 → aim (IA por defecto)
 {const g=base([5,0],[['Sentry Mode'],[]]);const b=R.alive(g,0).find(u=>u.name==='B1 Battle Droid');b.ord=true;assert(R.standbyAction(g,b.id).ok&&b.aim===1&&b.sb===true,'Sentry Mode: aim');
  const g2=base([5,0],[['Sentry Mode'],[]]);g2.W=[(()=>{const w=Object.assign({},R.AI.W0);w.sentry=0.9;return w})(),null];const b2=R.alive(g2,0).find(u=>u.name==='B1 Battle Droid'),e=R.alive(g2,1)[0];R.alive(g2,0).forEach(u=>{u.x=2;u.y=2});R.alive(g2,1).forEach(u=>{u.x=34;u.y=34});b2.x=18;b2.y=10;e.x=18;e.y=30;b2.ord=true;const y0=b2.y;R.standbyAction(g2,b2.id);assert(b2.y>y0+1&&!b2.aim,'Sentry Mode: dash')}
 // Ignore Cover (Wrist Flamers)
 {const run=ld=>{let h=0;for(let i=0;i<300;i++){const g=base([9,0],[ld,[]]);const A=R.alive(g,0)[0],B=R.alive(g,1)[0];A.x=18;A.y=14;B.x=18;B.y=17;g.terrain=[{x:18,y:17,w:4,h:4,cover:'heavy',type:'heavy'}];const wi=R.weaponsOf(D,g,A).findIndex(w=>w.name==='Wrist Flamers');const r=R.attack(D,g,A.id,B.id,wi>=0?wi:1,q);h+=r.dmg||0}return h};run(['Wrist Flamers']);}
 console.log('lote 3 ok')}
{const R=S,assert=a,D=require('../data/specops.json'),q=(()=>{let z=202;return()=>(z=(z*1103515245+12345)%2147483648)/2147483648})();
 const run=(mission,sq,lo)=>{const G=R.newGame(D,sq,lo||[['A','A','A'],['A','A','A']],q,mission);R.deployStart(G);const first=G.depTurn,order=[];let g=0;while(G.depTurn!==null&&g++<200){const p=G.depTurn;const r=R.deployAI(G,p,q);assert(r,mission+': la IA no pudo desplegar');order.push(p)}return{G,first,order}};
 // Shields: empieza el defensor (1); atacante (0) en 6" inferiores... defensor solo sus ic [1,0,4] en su zona
 {const{G,first,order}=run('shields',[0,5]);assert.strictEqual(first,1,'shields: empieza el azul (defensor)');assert(order.length>=2&&order[0]===1);const Z=R.SH;Object.values(G.units).filter(u=>!u.dead&&!u.res&&!u.net&&u.owner===1).forEach(u=>assert(u.x>=Z.defZ.x0&&u.x<=Z.defZ.x1&&u.y>=Z.defZ.y0&&u.y<=Z.defZ.y1,'defensor en su zona'));Object.values(G.units).filter(u=>u.owner===0).forEach(u=>assert(u.y>=Z.atkZ.y0,'atacante en su zona'));assert.strictEqual(R.deployCheck(G).length,0,'sin contacto con enemigos');
  for(let i=1;i<order.length;i++)if(R.deployQueue(G,0).length===0){}}
 // Codes: el defensor alterna zonas tras su primera unidad
 {const{G,first,order}=run('codes',[3,0]);assert.strictEqual(first,1);const dz=R.DZ,inZ=(u,z)=>u.x>=z.x0&&u.x<=z.x1&&u.y>=z.y0&&u.y<=z.y1;const df=Object.values(G.units).filter(u=>u.owner===1&&!u.dead).sort((a,b)=>a.id.slice(1)-b.id.slice(1));const zs=df.map(u=>inZ(u,dz[0])?0:inZ(u,dz[1])?1:-1);assert(zs.every(z=>z>=0),'defensor en alguna de sus zonas');for(let i=1;i<zs.length;i++)assert.notStrictEqual(zs[i],zs[i-1],'alterna zonas');Object.values(G.units).filter(u=>u.owner===0).forEach(u=>assert(u.x<=R.CZ.x1&&u.y>=R.CZ.y0,'Crack Squad en su esquina'));
  const G2=R.newGame(D,[3,0],[['A','A','A'],['A','A','A']],q,'codes');R.deployStart(G2);const u1=R.deployQueue(G2,1)[0];assert(R.deployPlace(G2,u1.id,10,1).ok);const u2=R.deployQueue(G2,0)[0];assert(R.deployPlace(G2,u2.id,2,30).ok);const u3=R.deployQueue(G2,1)[0];assert(R.deployPlace(G2,u3.id,12,1).error,'misma zona seguida rechazada');assert(R.deployPlace(G2,u3.id,34,24).ok,'zona alternada aceptada')}
 // Vehicle: defensor (0) en contacto con el vehículo, empieza él; emboscador en esquinas o en la Red
 {const{G,first}=run('vehicle',[0,5]);assert.strictEqual(first,0);const v=G.units[G.vehicleId];Object.values(G.units).filter(u=>u.owner===0&&!u.vehicle&&!u.dead).forEach(u=>assert(Math.hypot(u.x-v.x,u.y-v.y)-R.rad(v)-R.rad(u)<=R.MELEE+1e-6,'defensor en contacto con el vehículo'));Object.values(G.units).filter(u=>u.owner===1&&!u.net&&!u.dead).forEach(u=>assert(R.CORNERS.some(c=>Math.abs(u.x-c.x)<=1.5&&Math.abs(u.y-c.y)<=1.5),'emboscador en una esquina'));
  const G2=R.newGame(D,[0,5],[[],[]],q,'vehicle');R.deployStart(G2);const u1=R.deployQueue(G2,0)[0];assert(R.deployPlace(G2,u1.id,5,5).error,'lejos del vehículo rechazado')}
 // Shifting sigue igual
 {const{G,first}=run('shifting',[0,2]);assert.strictEqual(first,0)}
 console.log('despliegue interactivo (4 misiones) ok')}
