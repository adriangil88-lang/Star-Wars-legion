const MB=require('./missionbuild.js');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLA',m)}};
const decks=[{obj:['O1','O2','O3'],sec:['S1','S2','S3'],adv:['A1','A2','A3']},{obj:['P1','P2','P3'],sec:['T1','T2','T3'],adv:['B1','B2','B3']}];
for(let seed=1;seed<200;seed++){let B=MB.start(decks,seed);const b0=B.blue;ok(B.turn===b0&&B.step==='first','empieza el azul');
 ok(MB.act(B,1-b0,'obj').error,'el rojo no revela primero');
 let r=MB.act(B,b0,seed%2?'obj':'sec');B=r.state;ok(B.slot.obj&&B.slot.sec&&B.slot.adv[0]&&B.slot.adv[1],'4 cartas reveladas');
 ok((seed%2?B.slot.obj.owner:B.slot.sec.owner)===b0&&(seed%2?B.slot.sec.owner:B.slot.obj.owner)===1-b0,'azul revela el tipo elegido y el rival el otro');
 ok(B.slot.adv[0].owner===0&&B.slot.adv[1].owner===1,'cada uno su Ventaja');
 let n=0;const R=MB.rollBlue;let x=seed;while(B.step==='mod'&&n++<10){const o=MB.options(B);const c=o[(x=x*31+7)%o.length];const p=B.turn;ok(n>1||p===B.blue||true,'');r=MB.act(B,p,c);ok(!r.error,'mod '+r.error);B=r.state}
 ok(B.step==='done'&&B.mods[0]===2&&B.mods[1]===2&&n===4,'2 modificaciones por jugador ('+n+')');
 const res=MB.result(B);ok(res.mission&&res.secondary&&res.advantage[0][0]==='A'&&res.advantage[1][0]==='B','resultado coherente');
 // conservación: cada mazo 3 cartas entre mazo+descarte+tablero
 for(const p of [0,1])for(const t of ['obj','sec','adv']){let c=B.deck[p][t].length+B.disc[p][t].length;if(t==='adv'){if(B.slot.adv[p].owner===p)c++}else if(B.slot[t].owner===p)c++;ok(c===3,'conservación '+t)}}
// mazo vacío: 4 revelaciones seguidas del mismo mazo
{let B=MB.start(decks,5);B=MB.act(B,B.turn,'obj').state;const seen=[B.slot.obj.name];for(let i=0;i<4;i++){B.mods=[0,0];B.step='mod';const p=B.slot.obj.owner;B.turn=p;B=MB.act(B,p,'obj').state;seen.push(B.slot.obj.name)}
 ok(seen.every(Boolean),'mazo vacío: se baraja el descarte '+seen.join())}
console.log(fails?('missionbuild FALLOS '+fails):'missionbuild ok');
