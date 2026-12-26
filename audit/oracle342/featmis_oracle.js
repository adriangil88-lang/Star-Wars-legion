// Oráculo 342: rasgos de misión de ai2.feats (11: cercanía a POI frente al rival, 12: POI contestados míos − rivales) con datos reales y POI estándar
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(path.resolve(__dirname,'../../data/data.json'));const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%43===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||342;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
// unidades de peana pequeña (r=27mm/2=0.5315"), sin Incognito, con valor de Valentía definido y >0 para que sin supresión nunca estén en Pánico
const G=require(J+'/geometry.js');
const pool=Object.keys(D.units).filter(k=>{const u=D.units[k];return G.baseKey(u)==='small'&&!(u.kw||[]).some(x=>/^Incognito$/.test(x))&&(u.courage===undefined||u.courage>0||u.courage===null)}).slice(0,60);
const R=27/25.4/2,POI_R=1,HALF=3;
function mk(){const S={units:{},players:[{},{}],vp:[0,0],round:ri(1,6),mission:{name:'X',poi:[]}};const n=ri(2,8);
 for(let i=0;i<n;i++){const def=pool[ri(0,pool.length-1)];const w=D.units[def].w||1,nm=1;S.units['u'+i]={def,owner:rnd()<.5?0:1,minis:[{dead:false,wounds:0,x:+(rnd()*36).toFixed(2),y:+(rnd()*36).toFixed(2),ang:0}],tokens:{},defeated:false,deployed:rnd()<.9,activated:rnd()<.5}}
 for(let q=0,k=ri(1,4);q<k;q++)S.mission.poi.push({x:+(rnd()*36).toFixed(2),y:+(rnd()*36).toFixed(2),type:'Objective',destroyed:rnd()<.15});
 return S}
globalThis.DBG=process.env.DBG;for(let i=0;i<600;i++){const S=mk();if(process.env.DBG&&i==+process.env.DBG){const M=require(J+"/mission.js");for(const q of S.mission.poi){try{console.log(JSON.stringify(q),JSON.stringify(M.contesting(D,S,q)))}catch(e){console.log("ERR",e.message)}}console.log(JSON.stringify(S.units).slice(0,900))}for(const p of[0,1]){let f;try{f=A.feats(D,S,p)}catch(e){V.push('#'+i+' lanzó '+e.message);continue}
 const ps=S.mission.poi.filter(q=>!q.destroyed);let pd=0,cm=0,ce=0;
 if(ps.length){let sm=0,se=0;for(const q of ps){let bm=24,be=24,mine=false,theirs=false;
   for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m=u.minis[0];const dc=Math.hypot(m.x-q.x,m.y-q.y);const d=Math.min(24,dc);
    if(u.owner===p){if(d<bm)bm=d}else if(d<be)be=d;
    if(dc-R-POI_R<=HALF+0.001){if(u.owner===p)mine=true;else theirs=true}}
   sm+=bm;se+=be;if(mine)cm++;if(theirs)ce++}
  pd=(se-sm)/(24*ps.length);cm/=ps.length;ce/=ps.length}
 chk('R11 #'+i+' p'+p+': '+f[11]+' vs '+pd,Math.abs(f[11]-pd)<1e-9);chk('R12 #'+i+' p'+p+': '+f[12]+' vs '+(cm-ce),Math.abs(f[12]-(cm-ce))<1e-9)}}
U.push('rasgo 6 (proj, PV proyectados al final de ronda) y POI de tipo Dueling Ground/Landmark (con LOS) no se ejercitan aquí');
console.log('ORÁCULO 342 (ai2.feats misión: rasgos 11 y 12): '+N+' comprobaciones, '+pool.length+' unidades');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
