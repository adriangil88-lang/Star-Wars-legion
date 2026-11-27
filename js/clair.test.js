const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const cl=D.upgrades.find(u=>u.name==='Clairvoyance'&&!u.retired);
const un=process.argv[2]||'Rebel Troopers';
function run(side){let seen=false,used=false;
 for(let seed=1;seed<=20&&!used;seed++){
  const mkp=(f,id,ups)=>({faction:f,units:[{id,upgrades:ups||[]}],hand:[so]});
  const lk=ui(un),st=ui('Stormtroopers');
  const S=E.newGame(D,side==='atk'?[mkp('Rebel',lk,[cl.i]),mkp('Empire',st)]:[mkp('Empire',st),mkp('Rebel',lk,[cl.i])],seed,{});
  const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]];place(a,20,10);place(d,20,18);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
  const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch)continue;
  let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0;
  while(!R.error&&R.state.pend[0]&&n++<30){const q=R.state.pend[0];if(process.env.DBG)console.log(side,seed,q.eff,JSON.stringify(q.data&&q.data.kind),q.opts&&q.opts.join());
   if(q.data&&/^upClair/.test(q.data.kind||'')){seen=true;R=E.apply(D,R.state,{t:'decide',p:q.p,choice:'use'});ok(!R.error,'decide '+(R.error||''));const who=R.state.units[side==='atk'?a.uid:d.uid];ok(who.upx&&who.upx['Clairvoyance']==='X','Clairvoyance gastada (expend)');used=true;break}
   R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}}
 ok(seen&&used,'Clairvoyance '+side+': se ofrece y se gasta');}
run('atk');run('def');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
