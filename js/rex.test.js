const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
// Kallus
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers'),upgrades:[up('Agent Kallus')]}],hand:[so]},{faction:'Republic',units:[{id:ui('Clone Trooper Infantry')}],hand:[so]}],2,{});
 const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]];place(a,20,10);place(d,20,40);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
 let l=E.ucardActions(D,S,a.uid);ok(!l.some(x=>x.name==='Agent Kallus'),'Kallus no disponible sin contacto');
 place(d,20,10.0);d.minis.forEach((m,i)=>{m.x=a.minis[0].x;m.y=a.minis[0].y+ (D.units[a.def].base?1:1)});
 // forzar contacto mediante engagedPair directamente
 const sp=E.ucardActions(D,S,a.uid).find(x=>x.name==='Agent Kallus');ok(!!sp,'Kallus disponible en contacto');
 let R=E.apply(D,S,{t:'ucard',p:0,uid:a.uid,name:'Agent Kallus'});ok(!R.error&&R.state.pend[0]&&R.state.pend[0].cand.includes(d.uid),'Kallus: objetivo Engaged elegible');if(!R.error)R=E.apply(D,R.state,{t:'decide',p:0,uids:[d.uid]});ok(!R.error,'Kallus ucard '+(R.error||''));if(!R.error){ok(R.state.units[d.uid].tokens.immobilize===2,'Kallus: 2 Inmovilización');ok(R.state.cur.actions===S.cur.actions,'Kallus: acción de carta gratuita (no cuesta acciones)');ok(!!(R.state.units[a.uid].upx&&R.state.units[a.uid].upx['Agent Kallus']),'Kallus: se agota')}}
// Rex: concede acción gratuita
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Trooper Infantry'),upgrades:[up('Clone Captain Rex')]}],hand:[so]},{faction:'Empire',units:[{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],hand:[so]}],2,{});
 const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]],d2=S.units[S.players[1].units[1]];place(d2,60,60);place(a,20,10);place(d,20,18);d.minis.forEach((m,i)=>{if(i>0)m.dead=true});d.minis[0].wounds=0;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:1,done:[],moved:false};S.pend=[];
 let got=false;
 for(let sd=1;sd<=40&&!got;sd++){const S2=JSON.parse(JSON.stringify(S));S2.seed=sd;S2.rng=sd*7919;
  const ch=A.autoChoices(D,S2,a.uid,d.uid);if(!ch)continue;
  let R=E.apply(D,S2,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0;
  while(!R.error&&R.state.pend&&R.state.pend[0]&&n++<20){const q=R.state.pend[0];R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
  if(R.error)continue;const T=R.state.units[d.uid];
  if(T.defeated){got=true;ok(R.state.cur.freeGrant===1,'Rex: freeGrant=1 tras derrotar (actions='+R.state.cur.actions+')');ok(R.state.cur.actions===0,'Rex: la acción de ataque gastó la acción normal');
   const R2=E.apply(D,R.state,{t:'aim',p:0,uid:a.uid});ok(!R2.error,'Rex: aim gratuita '+(R2.error||''));ok(R2.state.cur.actions===0&&!R2.state.cur.freeGrant,'Rex: la acción gratuita consume la concesión');
   const R3=E.apply(D,R2.state,{t:'dodge',p:0,uid:a.uid});ok(!!R3.error,'Rex: sin más acciones')}
 }
 ok(got,'Rex: no se logró derrotar a la unidad en 40 semillas')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
