const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const r=AI.mk(977);const P=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction==='REBEL'&&x.u.img&&!x.u.dup_of&&(x.u.weapons||[]).length&&x.u.rank!=='Heavy');
const cmd=P.filter(x=>x.u.rank==='Commander');
const mk=(f)=>({faction:f,hand:AI.buildHand(D,f,r),units:[cmd[0],P[3],P[5],P[8]].map((x,k)=>({id:x.i,tours:f==='REBEL'?{dossier:100+k,kw:[],slots:{},comm:[]}:undefined}))});
let S=E.newGame(D,[mk('REBEL'),mk('REBEL')],3,{mission:'tp:STAKE YOUR CLAIM',tpOwner:0});let n=0;
while(S.phase!=='over'&&n++<6000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}if(!a)break;const res=E.apply(D,S,a);if(res.error)throw new Error(res.error);S=res.state}
const tr=E.tourReport(D,S,0);
if(S.phase!=='over'||!tr||tr.part.length!==4||typeof tr.won!=='boolean'||!Array.isArray(tr.def)||!tr.part.includes(100))throw new Error('tourReport mal '+JSON.stringify(tr));
console.log('tourlink ok',JSON.stringify(tr));
