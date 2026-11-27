const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=(n,t)=>D.units.findIndex(u=>u.name===n&&(!t||u.title===t)&&!u.dup_of);
const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:id('Rebel Troopers')},{id:id('Rebel Troopers')},{id:id('Rebel Veterans')}],hand:[]},{faction:'Empire',units:[{id:id('Stormtroopers')}],hand:[]}],3,{});
 for(const i in S.units){const u=S.units[i];u.deployed=true;u.minis.forEach((m,k)=>{m.x=10+(+i.slice(1))*12+k*1.6;m.y=20+(u.owner*10);m.ang=0})}return S};
// Jink: con ficha no puede atacar; se retira al final de la Activación
{const S=mk();const [a,b]=S.players[0].units;S.units[a].tokens.jink=1;const t=S.players[1].units[0];
 const po=A.poolOptions(D,S,a,t);ok(po&&po.ok===false&&/Jink/.test(po.reason||''),'Jink: no puede atacar con ficha')}
// Wingman: una vez por Turno, la unidad aliada con ese nombre gana la misma ficha; la ganada por Wingman no encadena
{const S=mk();const [a,b,c]=S.players[0].units;S.tseq=1;S.units[a].kwAdd=['Wingman: Rebel Troopers'];S.units[b].kwAdd=['Wingman: Rebel Troopers'];
 const ev=[];E.wingmanScan(D,S,ev);S.pend=[];S.units[a].tokens.aim=1;E.wingmanScan(D,S,ev);
 const pd=(S.pend||[])[0];ok(pd&&pd.eff==='wingman'&&pd.cand.includes(b)&&!pd.cand.includes(c),'Wingman: ofrece solo unidades con el nombre indicado');
 if(pd){S.pend=[];CF.effects.wingman(D,S,{},pd,{uids:[b]},ev);ok(S.units[b].tokens.aim===1,'Wingman: la aliada gana Aim');E.wingmanScan(D,S,ev);ok(!(S.pend||[]).length,'Wingman: la ficha ganada por Wingman no encadena');
  S.units[a].tokens.dodge=1;E.wingmanScan(D,S,ev);ok(!(S.pend||[]).length,'Wingman: solo una vez por Turno')}}
// Hard Break: gira la peana del líder sin mover el centro; cuesta una acción
{const S=mk();const a=S.players[0].units[0],u=S.units[a];u.kwAdd=['Hard Break'];S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a,actions:2,done:[],moved:false};S.pend=[];
 const m=u.minis[0],x0=m.x,y0=m.y,g0=m.ang;ok(E.ucardActions(D,S,a).some(x=>x.name==='Hard Break'),'Hard Break aparece como acción de carta');
 const R=E.apply(D,S,{t:'ucard',p:0,uid:a,name:'Hard Break',deg:90});ok(!R.error,'Hard Break: '+(R.error||''));
 if(!R.error){const m2=R.state.units[a].minis[0];ok(m2.x===x0&&m2.y===y0&&Math.abs(m2.ang-g0-Math.PI/2)<1e-9,'Hard Break gira 90° sin mover el centro');ok(R.state.cur.actions===1,'Hard Break gasta una acción')}
 ok(!!E.apply(D,S,{t:'ucard',p:0,uid:a,name:'Hard Break',deg:0}).error,'Hard Break exige un giro')}
// Jink y Concussive en un ataque real
{const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};let seenJ=false,seenC=false;
 for(let seed=1;seed<=30&&!(seenJ&&seenC);seed++){const S=E.newGame(D,[{faction:'Empire',units:[{id:id('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],seed,{});
  const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]];place(a,20,10);place(d,20,18);d.kwAdd=['Jink'];d.tokens.suppression=6;
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false,wkw:['Concussive']};S.pend=[];
  const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch)continue;let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0,jk=false;
  while(!R.error&&R.state.pend[0]&&n++<30){const q=R.state.pend[0];if(q.data&&q.data.kind==='jink'){seenJ=true;R=E.apply(D,R.state,{t:'decide',p:q.p,choice:'use'});ok(!R.error,'jink decide');jk=true;continue}R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
  if(jk)ok(R.state.units[d.uid].tokens.jink===1,'Jink: gana la ficha');
  if(R.events&&JSON.stringify(R.events).includes('Concussive'))seenC=true}
 ok(seenJ,'Jink se ofrece al defensor');ok(seenC,'Concussive suma un impacto con Cobertura')}
console.log(f?'FALLOS':'kw2026 ok');process.exit(f?1:0)
