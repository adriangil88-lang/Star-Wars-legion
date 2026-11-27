const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js'),At=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const uid=(n,r)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.faction==='REPUBLIC'&&(!r||u.rank===r));
const mk=(tr,names)=>{const S=E.newGame(D,[{faction:'Republic',bf:'custclone',traits:tr,units:names.map(n=>({id:Array.isArray(n)?uid(...n):uid(n)})),hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of)}],hand:[]}],3,{});
 for(const k in S.units){S.units[k].deployed=true}return S};
const ids=(S,p)=>S.players[p].units;
// Decisive + Wise
let S=mk({bat:'Assault',jedi:'Decisive',vet:'Hand Picked'},['Jedi Knight General',['Jedi Knight','Operative'],'Clone Commandos','Clone Trooper Infantry']);
CF.ctSetup(D,S);let [g,jk,cc,ci]=ids(S,0).map(i=>S.units[i]);
ok((g.kwAdd||[]).includes('Makashi Mastery'),'Decisive: General gana Makashi Mastery');ok(!(jk.kwAdd||[]).includes('Makashi Mastery'),'Jedi Knight no');
g.xw=[{n:'Lightsaber',rng:'melee',dice:{red:2},kw:[]}];const melee=At.weaponsOf(D,g).filter(w=>w.rng==='melee');ok(melee.length&&melee.every(w=>w.kw.includes('Lethal 1')||w.kw.includes('Pierce 1')),'melee Lethal 1/Pierce 1 '+JSON.stringify(melee.map(w=>w.kw)));
ok(At.weaponsOf(D,g)===At.weaponsOf(D,g)||At.weaponsOf(D,g)[0]===At.weaponsOf(D,g)[0],'identidad estable');
ok((cc.kwAdd||[]).includes('Retinue: Commander'),'Hand Picked: Retinue');ok(!(ci.kwAdd||[]).includes('Retinue: Commander'),'solo Commandos');
// Lethal 1 -> Pierce 1
{const w={n:'x',rng:'melee',dice:{red:1},kw:['Lethal 1']};const u={ctWm:['dec']};const D2={units:[{weapons:[w]}]};const r=At.weaponsOf({units:[{weapons:[w]}]},{def:0,ctWm:['dec']})[0];ok(!r.kw.includes('Lethal 1')&&r.kw.includes('Pierce 1'),'Lethal 1 se cambia por Pierce 1');ok(w.kw.length===1&&w.kw[0]==='Lethal 1','no muta el dato')}
// Wise
S=mk({bat:'Assault',jedi:'Wise',vet:'Hand Picked'},['Jedi Knight General',['Jedi Knight','Operative'],'Clone Trooper Infantry']);CF.ctSetup(D,S);
[g,jk]=ids(S,0).map(i=>S.units[i]);ok((g.kwAdd||[]).includes('Aid: Clone Trooper')&&(jk.kwAdd||[]).includes('Aid: Clone Trooper'),'Wise: Aid');
// Superior ARC, Armored, Forward Observers, Elite
S=mk({bat:'Garrison',jedi:'Wise',vet:'Superior ARC Training'},['Jedi Knight General','Arc Troopers']);CF.ctSetup(D,S);ok((S.units[ids(S,0)[1]].kwAdd||[]).includes('Precise 1'),'Superior ARC: Precise 1');
S=mk({bat:'Garrison',jedi:'Wise',vet:'Forward Observers'},['Jedi Knight General','ARF Troopers']);CF.ctSetup(D,S);{const a=S.units[ids(S,0)[1]];ok(At.ukw(D,a).includes('Scout 1')&&At.ukw(D,a).includes('Observe 3 (action)')&&!At.ukw(D,a).includes('Observe 2 (action)'),'Forward Observers: Scout 1 y Observe +1 '+At.ukw(D,a))}
S=mk({bat:'Scout',jedi:'Wise',vet:'Elite Repulsor Crews'},['Jedi Knight General','BARC Speeder']);CF.ctSetup(D,S);{const b=S.units[ids(S,0)[1]];const W=At.weaponsOf(D,b);ok(W.every(w=>w.rng==='melee'||w.kw.includes('Assault 2')),'Elite: Assault 2 en armas a distancia')}
// Assault: Charge con At the Ready, y Garrison pend
S=mk({bat:'Assault',jedi:'Wise',vet:'Hand Picked'},['Jedi Knight General','Clone Trooper Infantry','Clone Trooper Infantry']);S.players[0].atReady=S.round;let ev=[];CF.ctActStart(D,S,ev);
ok(ids(S,0).filter(i=>D.units[S.units[i].def].rank==='Corps').every(i=>S.units[i].kwAdd.includes('Charge')),'Assault+ATR: Charge a Corps');
S=mk({bat:'Assault',jedi:'Wise',vet:'Hand Picked'},['Jedi Knight General','Clone Trooper Infantry']);ev=[];CF.ctActStart(D,S,ev);ok(!S.units[ids(S,0)[1]].kwAdd,'sin ATR no Charge');
S=mk({bat:'Garrison',jedi:'Wise',vet:'Hand Picked'},['Jedi Knight General','Clone Trooper Infantry']);ev=[];CF.ctActStart(D,S,ev);ok(S.pend.length===1&&S.pend[0].eff==='ctGarrison'&&S.pend[0].cand.length===1&&S.pend[0].cand[0]===ids(S,0)[0],'Garrison: solo Trooper no Corps (General) sin ATR');
S=mk({bat:'Garrison',jedi:'Wise',vet:'Hand Picked'},['Jedi Knight General','Clone Trooper Infantry']);S.players[0].atReady=S.round;ev=[];CF.ctActStart(D,S,ev);ok(S.pend[0].cand.length===2,'Garrison con ATR: cualquier unidad aliada');
// Patient
S=mk({bat:'Assault',jedi:'Patient',vet:'Hand Picked'},['Jedi Knight General','Clone Trooper Infantry']);g=S.units[ids(S,0)[0]];ev=[];
const en=S.players[1].units[0];for(let i=0;i<4;i++)CF.ctActEnd(D,S,en,ev);ok(g.tokens.patience===3,'Patient: máx 3 fichas ('+g.tokens.patience+')');
g.order={faceup:false};g.tokens.patience=0;CF.ctActEnd(D,S,en,ev);ok(g.tokens.patience===0,'Patient: no gana con ficha Order boca abajo');
console.log(f?'FALLOS '+f:'ctfx OK');process.exit(f?1:0)
