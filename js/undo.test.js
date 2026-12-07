// Prueba de instantánea/restauración y traza de la IA (Spec-Ops)
const fs=require('fs');const R=require('./specops.js');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/specops.json'));
function prng(a){let s=a>>>0;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};f.get=()=>s;f.set=v=>{s=v};return f};
const assert=require('assert');let n=0;
for(const ms of ['shifting','vehicle','codes','shields'])for(let seed=1;seed<=6;seed++){
 const rnd=prng(seed*77);const S=R.newGame(D,[seed%D.squads.length,(seed+2)%D.squads.length],[['A','B','A'],['B','A','B']],rnd,ms,null);
 S.W=[null,R.AI.W0];Object.values(S.units).forEach(u=>{u.act=false});S.turn=1;
 for(const uid of Object.values(S.units).filter(x=>x.owner===1&&!x.dead).slice(0,3).map(x=>x.id)){const u=S.units[uid];
  const sn=R.snapshot(S),st=rnd.get();S.trace=[];u.act=true;R.rally(S,u.id,rnd);R.AI.activate(D,S,u,R.AI.W0,rnd);R.endActivation(S,u.id,D,rnd);
  const a=JSON.stringify(R.snapshot(S)),tr=S.trace.length;
  R.restore(S,sn);rnd.set(st);S.trace=[];const u2=S.units[u.id];u2.act=true;R.rally(S,u.id,rnd);R.AI.activate(D,S,u2,R.AI.W0,rnd);R.endActivation(S,u.id,D,rnd);
  assert.strictEqual(JSON.stringify(R.snapshot(S)),a,'determinismo tras restaurar '+ms+seed);assert.strictEqual(S.trace.length,tr);n++;
  S.trace.forEach(f=>{assert(f.pos&&f.id)})}}
console.log('undo/traza ok',n);
