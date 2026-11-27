const fs=require('fs');const E=require('./state.js');
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const fl=D.upgrades.find(u=>u.name==='Force Lift').i;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const S0=E.newGame(D,[{faction:'Republic',units:[{id:ui('Yoda'),upgrades:[fl]}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],4,{});
S0.adv=[null,null];S0.pend=[];S0.objs=[];
const y=S0.players[0].units[0],e=S0.players[1].units[0];
for(const id of[y,e]){const u=S0.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=20+(id===y?0:30)+i*1.3;m.y=id===y?10:40;m.ang=Math.PI/2})}
const bar=(id,x,y)=>({id,poly:[[x-1.5,y-.5],[x+1.5,y-.5],[x+1.5,y+.5],[x-1.5,y+.5]],h:1,type:'scatter',cover:'heavy',barricade:true,cx:x,cy:y,ang:0,owner:0});
S0.terrain=[bar('bar1',20,14)];S0.phase='activation';S0.sub='acting';S0.turn=0;S0.cur={uid:y,actions:2,done:[]};
let R=E.apply(D,S0,{t:'ucard',p:0,uid:y,name:'Force Lift'});ok(!R.error,'Force Lift disponible: '+(R.error||''));
if(!R.error){const pd=R.state.pend[0];ok(pd&&pd.eff==='flMove','pend flMove');
 const bad=E.apply(D,R.state,{t:'decide',p:0,x:20,y:30,ang:0});ok(bad.error,'más de Range 1 se rechaza');
 const good=E.apply(D,R.state,{t:'decide',p:0,x:23,y:16,ang:0.5});ok(!good.error,'mover a Range 1 válido '+(good.error||''));
 if(!good.error){const t=good.state.terrain.find(q=>q.id==='bar1');ok(Math.abs(t.cx-23)<1e-6&&Math.abs(t.cy-16)<1e-6,'barricada movida')
  const again=E.apply(D,good.state,{t:'ucard',p:0,uid:y,name:'Force Lift'});ok(again.error,'agotada: no se repite')}}
S0.terrain=[bar('bar1',20,35)];R=E.apply(D,S0,{t:'ucard',p:0,uid:y,name:'Force Lift'});ok(R.error,'sin barricada a Range 1 no hay acción');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
