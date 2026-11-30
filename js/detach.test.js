// Detachment: gana Infiltrate / Prepared Position de su unidad base en el paso de despliegue
const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js');
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FALLO',m)}};
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||(u.title||'')===t)&&u.img&&u.dup_of==null&&!u.old);
const mk=(f,ns)=>({faction:f,units:ns.map(n=>({id:ui(n)})),hand:[]});
const hasK=(S,id,k)=>(D.units[S.units[id].def].kw||[]).concat(S.units[id].kwAdd||[]).includes(k);
// Rebel Commandos (Strike Team) con base Rebel Commandos no presente => sin base no se juega; aquí probamos K-2SO + Cassian (Infiltrate?)
let S=E.newGame(D,[mk('REBEL',['Cassian Andor','K-2SO']),mk('EMPIRE',['Stormtroopers'])],5,{ground:'desert',terrainPreset:true,format:'standard',mission:true,blue:0,edgeChoice:true});
const ids=Object.keys(S.units),cas=ids.find(i=>D.units[S.units[i].def].name==='Cassian Andor'),k2=ids.find(i=>D.units[S.units[i].def].name==='K-2SO');
ok(cas&&k2,'unidades');
const hostHas=hasK(S,cas,'Infiltrate')||hasK(S,cas,'Prepared Position');
// avanzar hasta el paso de PP
for(let i=0;i<60&&S.pend&&S.pend.length&&!S.detInh;i++){const pd=S.pend[0];const X=E.mkX(S);const a=CF.autoAnswer(D,S,X,pd);const r=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(r.error)break;S=r.state}
ok(hostHas===(hasK(S,k2,'Infiltrate')||hasK(S,k2,'Prepared Position')),'K-2SO hereda lo que tenga Cassian ('+hostHas+')');
console.log(fail?'FALLOS '+fail:'detach OK',hostHas);
