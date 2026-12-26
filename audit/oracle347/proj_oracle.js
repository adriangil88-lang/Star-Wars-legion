// Oráculo 347: ai2.proj (PV proyectados al acabar la ronda) en partidas IA vs IA reales: no muta el estado, antisimetría, determinismo y coherencia con los eventos de PV
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),E=require(J+'/state.js'),AI=require(J+'/ai.js'),A2=require(J+'/ai2.js'),M=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%71===0)ok=!ok;if(!ok)V.push(m)}
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const TERR=[{id:'t1',poly:[[34,12],[38,12],[38,24],[34,24]],h:6,type:'obstacle',mv:'open',cover:'heavy'},{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'}];
const armies=[[['Empire',['Darth Vader','Stormtroopers','Stormtroopers','Snowtroopers']],['Rebel',['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Commandos']]],[['Rebel',['Rebel Troopers','Rebel Troopers','Rebel Commandos']],['Empire',['Stormtroopers','Stormtroopers','Snowtroopers']]]];
const base=+process.env.SEED||347;let evals=0,nonzero=0,evMis=0;const missions=new Set();
for(let g=0;g<14;g++){const seed=base*100+g,r=AI.mk(seed),ar=armies[g%2];
 const sp=ar.map(([fa,us])=>({faction:fa,units:us.map(n=>({id:f(n)})),hand:AI.buildHand(D,fa,r)}));
 let S=E.newGame(D,sp,seed,{terrain:TERR,mission:true});let n=0,lastRound=0;
 while(S.phase!=='over'&&n++<4000){
  if(S.round!==lastRound&&S.mission){lastRound=S.round;missions.add(S.mission.name);
   for(let rep=0;rep<1;rep++){const snap=JSON.stringify(S);const p0=A2.feats?0:0;
    // proj no está exportada: se mide a través del rasgo 6 de feats
    const f0=A2.feats(D,S,0)[6],f1=A2.feats(D,S,1)[6];
    chk('P1 g'+g+' r'+S.round+': feats/proj no muta el estado',JSON.stringify(S)===snap);
    chk('P2 g'+g+' r'+S.round+': antisimetría proj(0)=-proj(1) ('+f0+','+f1+')',Math.abs(f0+f1)<1e-12);
    chk('P3 g'+g+' r'+S.round+': determinista',A2.feats(D,S,0)[6]===f0);
    chk('P4 g'+g+' r'+S.round+': múltiplo de 1/6 y finito',Number.isFinite(f0)&&Math.abs(f0*6-Math.round(f0*6))<1e-9);
    // coherencia independiente con los eventos de PV
    const S2=JSON.parse(snap),ev=[];const b=S2.vp.slice();let ok=true;try{M.scoreEndPhase(D,S2,ev)}catch(e){ok=false}
    if(ok){const sum=[0,0];for(const e of ev)if(e.t==='vp')sum[e.p]+=e.n;const dv=[S2.vp[0]-b[0],S2.vp[1]-b[1]];
     if(sum[0]===dv[0]&&sum[1]===dv[1]){chk('P5 g'+g+' r'+S.round+': proj = (ΣPV eventos p − ΣPV eventos rival)/6',Math.abs(f0-(sum[0]-sum[1])/6)<1e-12)}else evMis++;
     evals++;if(f0!==0)nonzero++}
    else chk('P6 g'+g+': si scoreEndPhase lanza, proj=0',f0===0&&f1===0)}}
  let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a)break;const res=E.apply(D,S,a);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}}
if(evMis)U.push(evMis+' evaluaciones donde la suma de eventos de PV no coincide con el cambio de S.vp (puntuación sin evento o ajustes): P5 omitida');
U.push('misiones ejercitadas: '+[...missions].join(', ')+'; proj distinto de 0 en '+nonzero+' de '+evals+' evaluaciones');
console.log('ORÁCULO 347 (ai2.proj vía rasgo 6 en partidas IA vs IA): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
