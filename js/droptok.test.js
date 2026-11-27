const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),M=require('./mission.js'),CF=require('./cardfx.js');
const r=AI.mk(21);const P=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction==='REBEL'&&x.u.img&&!x.u.dup_of&&(x.u.weapons||[]).length&&x.u.rank!=='Heavy');
const cmd=P.filter(x=>x.u.rank==='Commander');
const mk=f=>({faction:f,hand:AI.buildHand(D,f,r),units:[cmd[0],P[3],P[5],cmd[1]].map(x=>({id:x.i}))});
let S=E.newGame(D,[mk('REBEL'),mk('REBEL')],5,{mission:'tp:THE HAMMER FALLS',tpOwner:0});
let n=0;while(S.phase!=='activation'&&n++<4000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}if(!a)break;const res=E.apply(D,S,a);if(res.error)throw new Error(res.error);S=res.state}
M.setD(D);
const civ=S.mission.poi.find(q=>q.type==='Civilian');
const id=Object.keys(S.units)[1];const u=S.units[id];u.deployed=true;u.defeated=false;u.minis.forEach((m,i)=>{m.dead=false;m.x=30+i;m.y=12;m.ang=0});
civ.holder=id;S.pend=[];
// derrota
u.defeated=true;u.minis.forEach(m=>m.dead=true);u.lastDown={x:30,y:12,ang:0};
M.afterAction(D,S,S,[]);CF.dropFx(D,S,{},[]);
if(civ.holder!==null)throw new Error('no soltó');
const pd=(S.pend||[]).find(p=>p.eff==='tokDrop');if(!pd)throw new Error('sin pend tokDrop');
if(pd.p!==1-u.owner)throw new Error('debe colocarla el oponente');
if(Math.hypot(civ.x-30,civ.y-12)>0.01)throw new Error('posición inicial');
console.log('droptok ok');
