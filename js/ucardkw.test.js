// Acciones de carta de keywords que faltaban: Distract (Plo Koon, Free Card action) y Pulling the Strings (Grand Moff Tarkin, Card action)
const fs=require('fs');const E=require('./state.js');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};
// Distract
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Plo Koon')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],hand:[]}],4,{});S.adv=[null,null];S.pend=[];S.objs=[];
 const p=S.players[0].units[0],[n,f]=S.players[1].units;place(S,p,20,10);place(S,n,20,19);place(S,f,20,40);S.terrain=[];S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:p,actions:2,done:[]};
 const l=E.ucardActions(D,S,p);const d=l.find(x=>x.name==='Distract');ok(d&&d.free,'Plo Koon: Distract es acción gratuita de carta');
 const R=E.apply(D,S,{t:'ucard',p:0,uid:p,name:'Distract'});ok(!R.error,'Distract: '+(R.error||''));
 if(!R.error){const pd=R.state.pend[0];ok(pd&&pd.eff==='ucardTgt'&&pd.cand.includes(n)&&!pd.cand.includes(f),'candidatos: solo enemigos Trooper a Range 2');ok(R.state.cur.actions===2,'acción gratuita: no gasta acciones');
  const q=E.apply(D,R.state,{t:'decide',p:0,uids:[n]});ok(!q.error,'elegir objetivo '+(q.error||''));if(!q.error)ok((q.state.distract||[]).some(x=>x.src===p&&x.tgt===n),'Distract registrado')}
 const again=R.error?null:E.apply(D,R.state,{t:'ucard',p:0,uid:p,name:'Distract'});if(again)ok(again.error||R.state.pend.length,'no se repite en la misma activación')}
// Pulling the Strings
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Grand Moff Tarkin')},{id:ui('Stormtroopers')},{id:ui('AT-ST')}],hand:[]},{faction:'Republic',units:[{id:ui('Clone Trooper Infantry')}],hand:[]}],4,{});S.adv=[null,null];S.pend=[];S.objs=[];
 const [t,s,v]=S.players[0].units,e=S.players[1].units[0];place(S,t,20,10);place(S,s,20,18);place(S,v,20,22);place(S,e,20,30);S.terrain=[];S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:t,actions:2,done:[]};
 const a=E.ucardActions(D,S,t).find(x=>x.name==='Pulling the Strings');ok(a&&!a.free,'Tarkin: Pulling the Strings es Card action');
 const R=E.apply(D,S,{t:'ucard',p:0,uid:t,name:'Pulling the Strings'});ok(!R.error,'Pulling: '+(R.error||''));
 if(!R.error){ok(R.state.cur.actions===1,'gasta 1 acción');const pd=R.state.pend[0];ok(pd&&pd.cand.includes(s)&&!pd.cand.includes(v)&&!pd.cand.includes(e),'solo Troopers aliados a Range 2 (no vehículos ni enemigos)');
  const q=E.apply(D,R.state,{t:'decide',p:0,uids:[s]});ok(!q.error,'elegir Trooper '+(q.error||''));
  if(!q.error){const c=q.state.pend[0];ok(c&&c.eff==='ptsAct'&&c.opts.includes('move'),'opciones Ataque/Movimiento gratuito');
   const m=E.apply(D,q.state,{t:'decide',p:0,choice:'move'});ok(!m.error&&m.state.pend[0]&&m.state.pend[0].eff==='cmdMove','Movimiento gratuito: coloca destino '+(m.error||''))}}}
console.log(fails?'ucardkw FALLOS '+fails:'ucardkw ok');process.exit(fails?1:0)
