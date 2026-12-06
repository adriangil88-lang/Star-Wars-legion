const V=require('./event.js'),assert=require('assert');
assert.deepStrictEqual(V.swissRounds(8),{rounds:4,cut:0});assert.deepStrictEqual(V.swissRounds(20),{rounds:4,cut:8});assert.deepStrictEqual(V.swissRounds(70),{rounds:6,cut:8});assert.strictEqual(V.swissRounds(20,false).rounds,5);
let E=V.create(['Tú','A','B','C','D','E','F','G','H'],7);
for(let r=0;r<E.rounds;r++){V.pair(E);const bye=E.pairings.filter(p=>p.b===null);assert.strictEqual(bye.length,1,'9 jugadores: 1 bye');
 for(const p of V.pending(E))V.report(E,p.a,p.b,V.simulate(E,p.a,p.b))}
assert.ok(E.players.every(p=>p.opps.length===new Set(p.opps).size),'sin repetir rival');
assert.ok(E.players.every(p=>p.bye===true||p.bye===false));
const byes=E.players.filter(p=>p.bye).length;assert.ok(byes>=E.rounds-0&&byes<=E.rounds,'cada bye a jugador distinto: '+byes);
const st=V.finishSwiss(E);assert.strictEqual(st.length,9);assert.ok(st[0].ep>=st[8].ep);assert.strictEqual(E.stage,'done');
// bye = 3 EP + 900 PD
let F=V.create(['a','b','c'],3);V.pair(F);const b=F.players.find(p=>p.bye);assert.strictEqual(b.ep,3);assert.strictEqual(b.pd,900);
// empate = 1 punto
let G=V.create(['a','b'],1);V.pair(G);V.report(G,G.pairings[0].a,G.pairings[0].b,{winner:null,pdA:100,pdB:100,vtA:0,vtB:0});assert.ok(G.players.every(p=>p.ep===1));
// corte Top 8 y bracket
let H=V.create(Array.from({length:20},(_,i)=>'P'+i),5);for(let r=0;r<H.rounds;r++){V.pair(H);for(const p of V.pending(H))V.report(H,p.a,p.b,V.simulate(H,p.a,p.b))}
V.finishSwiss(H);assert.strictEqual(H.stage,'bracket');assert.strictEqual(H.bracket[0].length,4);
while(H.stage==='bracket'){const r=H.bracket[H.bracket.length-1];r.forEach((m,i)=>V.bracketReport(H,i,m.a))}
assert.ok(H.champion!==undefined,'campeón');
console.log('event ok')
