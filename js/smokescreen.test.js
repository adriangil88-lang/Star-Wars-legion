const fs=require('fs');const E=require('./state.js'),AI=require('./ai.js');
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const r=AI.mk(5),so=ci('Standing Orders');
let S=E.newGame(D,[{faction:'Rebel',units:['R2-D2','Rebel Troopers','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[ci('Smoke Screen'),so]},{faction:'Empire',units:['Stormtroopers','Stormtroopers'].map(n=>({id:ui(n)})),hand:[so]}],7,{});
let k_=0;for(const id in S.units){const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=10+k_*6+i*1.3;m.y=u.owner===0?10:40;m.ang=u.owner===0?Math.PI/2:-Math.PI/2});k_++}
const ap=a=>{const R=E.apply(D,S,a);if(R.error)throw new Error(R.error+' '+JSON.stringify(a));S=R.state;return R.events};
let g=0,saw=false,evs=[];
while(g++<500&&!(S.smokeFree)){
 if(S.phase==='activation'&&!(S.pend&&S.pend.length))break;
 if(S.pend&&S.pend.length){const pd=S.pend[0];let a;if(pd.eff==='smokeFree'){saw=true;a={t:'decide',p:pd.p,choice:'use'}}else a=AI.choose(D,S,pd.p,'easy',r);evs.push(...ap(a));continue}
 if(S.phase==='command'&&S.sub==='select'){for(const p of[0,1])if(S.players[p].played===null&&E.hasCommander(S,D,p))evs.push(...ap({t:'selectCard',p,card:p===0?ci('Smoke Screen'):so}));continue}
 let done=false;for(const p of[0,1]){const a=AI.choose(D,S,p,'easy',r);if(a){evs.push(...ap(a));done=true;break}}if(!done)break}
ok(saw,'Smoke Screen: se ofrece la acción libre Smoke 1 al inicio de la Fase de Activación');
ok(!!S.smokeFree,'Smoke Screen: S.smokeFree activo tras elegir «hacerla» (fase '+S.phase+', sub '+S.sub+')');
if(S.smokeFree){const u=S.units[S.smokeFree.uid],lm=u.minis.find(m=>!m.dead);
 const bad=E.apply(D,S,{t:'smoke',p:0,uid:u.uid,card:'Smoke Screen',pts:[{x:lm.x+30,y:lm.y}]});ok(!!bad.error,'fuera de Range 1: rechazado');
 const wrongP=E.apply(D,S,{t:'smoke',p:1,uid:u.uid,card:'Smoke Screen',pts:[{x:lm.x,y:lm.y+1}]});ok(!!wrongP.error,'otro jugador no puede');
 let placed=false;for(const rad of[0.9,0.6,1.2,1.5]){for(const ang of[0,1,2,3,4,5]){const R=E.apply(D,S,{t:'smoke',p:0,uid:u.uid,card:'Smoke Screen',pts:[{x:lm.x+Math.cos(ang)*rad,y:lm.y+Math.sin(ang)*rad}]});if(!R.error){placed=true;ok(!R.state.smokeFree,'acción gastada');ok((R.state.smoke||[]).length===1,'1 ficha de Humo');ok(R.state.phase==='activation','sigue en la fase');break}}if(placed)break}
 ok(placed,'se pudo colocar la ficha libre')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
