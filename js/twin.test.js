const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=0})};
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
for(const nm of['Twin Blaster Cannons (ISP)','Twin Missile Pods']){const x=D.upgrades.find(u=>u.name===nm&&!u.retired),id=ui('Infantry Support Platform');if(!x||id<0){console.log('skip',nm,id);continue}
 const S=E.newGame(D,[{faction:'Republic',units:[{id,upgrades:[x.i]}],hand:[so]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[so]}],5,{});
 const a=S.units[S.players[0].units[0]],e=S.units[S.players[1].units[0]];place(a,20,10);a.minis.forEach(m=>m.ang=Math.PI/2);place(e,20,26);S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];a.order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:a.uid});ok(!R.error,nm+' activar '+(R.error||''));let st=R.state,g=0,saw=false;
 while(st.pend&&st.pend[0]&&g++<8){const pd=st.pend[0];if(pd.data&&pd.data.kind==='halve')saw=true;R=E.apply(D,st,{t:'decide',p:0,choice:pd.data&&pd.data.kind==='halve'?'use':pd.opts[0]});if(R.error){ok(false,nm+' '+R.error);break}st=R.state}
 ok(saw,nm+': se ofrece al inicio de la activación');
 const u=st.units[a.uid];ok((u.kwAdd||[]).includes('Gunslinger')&&(st.cur.halve||[]).includes(nm),nm+': gana Gunslinger y marca la mitad');
 const po=A.poolOptions(D,st,a.uid,e.uid);const ch=A.autoChoices(D,st,a.uid,e.uid);const W=A.weaponsOf(D,u);const wi=W.findIndex(w=>w.upName===nm);const cc=ch&&ch.filter(c=>c.weapon===wi);
 ok(cc&&cc.length>0,nm+': el arma está disponible');
 if(cc&&cc.length){const w0=W[wi];const tot=Object.values(w0.dice).reduce((s,n)=>s+n,0);let R2=E.apply(D,JSON.parse(JSON.stringify(st)),{t:'attack',p:0,uid:a.uid,target:e.uid,choices:cc});let g2=0;let evs=R2.events||[];while(!R2.error&&R2.state.pend[0]&&g2++<30){const q=R2.state.pend[0];R2=E.apply(D,R2.state,{t:'decide',p:q.p,choice:q.opts[0]});evs=evs.concat(R2.events||[])}
  const roll=evs.find(x=>x.t==='roll');console.log(nm,'dados base',tot,'-> tirada',roll&&roll.dice.length);ok(!R2.error&&roll&&roll.dice.length===Math.ceil(tot/2),nm+': dados a la mitad '+(R2.error||''))}}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
