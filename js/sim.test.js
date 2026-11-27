const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),assert=require('assert');
const TERR=[{id:'t1',poly:[[34,12],[38,12],[38,24],[34,24]],h:6,type:'obstacle',mv:'open',cover:'heavy'},{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'},{id:'t3',poly:[[46,20],[56,20],[56,30],[46,30]],h:0.5,type:'area',mv:'difficult',cover:'light'},{id:'t4',poly:[[10,24],[16,24],[16,30],[10,30]],h:12,type:'obstacle',mv:'impassable',cover:'heavy'}];
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const terrain=TERR;
function play(seed,verbose){const r=AI.mk(seed);
 const sp=[{faction:'Empire',units:['Darth Vader','Stormtroopers','Stormtroopers','Snowtroopers'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Empire',r)},
           {faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Commandos'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Rebel',r)}];
 let S=E.newGame(D,sp,seed,{terrain,mission:true});let n=0,errs=0,counts={};
 while(S.phase!=='over'&&n++<5000){
  let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a){if(verbose)console.log('atascado',S.phase,S.sub,S.turn);return {S,stuck:true,n}}
  const res=E.apply(D,S,a);if(res.error){errs++;if(errs<4&&verbose)console.log('ERR',JSON.stringify(a).slice(0,200),res.error);if(errs>50)return {S,errs,n,bad:a};S.__skip=1;
   // acción rechazada: forzar fin de activación/pasar para no bucle
   const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)return {S,errs,n,bad:a,err:res.error};S=r2.state;continue}
  counts[a.t]=(counts[a.t]||0)+1;S=res.state}
 return {S,errs,n,counts}}
let ok=0,over=0,stuck=0,rounds=[],wins=[0,0,0],vps=[],names={};
for(let s=1;s<=30;s++){const R=play(s,s<=3);if(R.S.phase==='over')over++;else stuck++;rounds.push(R.S.round);wins[R.S.winner===undefined||R.S.winner===null?2:R.S.winner]++;vps.push(R.S.vp.join('-'));names[R.S.mission.name]=(names[R.S.mission.name]||0)+1;if(!R.errs)ok++;if(s<=2)console.log('seed',s,'ronda',R.S.round,'fase',R.S.phase,'ganador',R.S.winner,'pasos',R.n,'errs',R.errs,JSON.stringify(R.counts))}
console.log('partidas limpias',ok,'/30  terminadas',over,' atascadas',stuck);
console.log('victorias J0/J1/empate',wins,'VP',vps.slice(0,12).join(' '),names);assert.strictEqual(over,30);assert.strictEqual(ok,30);console.log('sim ok');
{ // moveTo del humano
 const r=AI.mk(5);const sp=[{faction:'Empire',units:[{id:f('Stormtroopers')}],hand:AI.buildHand(D,'Empire',r)},{faction:'Rebel',units:[{id:f('Rebel Troopers')}],hand:AI.buildHand(D,'Rebel',r)}];
 const S=E.newGame(D,sp,3,{});const uid=S.players[0].units[0];S.sub='acting';S.phase='activation';S.turn=0;S.cur={uid,actions:2,done:[]};
 const a=AI.moveTo(D,S,0,uid,30,10);assert.ok(a);const R=E.apply(D,S,a);assert.ok(!R.error);
 const S2=R.state;S2.cur.actions=2;const b=AI.moveTo(D,S2,0,uid,60,30);assert.ok(b&&!E.apply(D,S2,b).error);console.log('moveTo ok')}
