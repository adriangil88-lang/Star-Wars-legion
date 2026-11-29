// Prueba: terreno predefinido por mapa (simétrico, válido, determinista)
const Engine=require('./state.js'),fs=require('fs'),T=require('./terrain.js');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const mk=(fac)=>{const us=D.units.filter(u=>(u.faction||'').toUpperCase()===fac&&u.img&&!u.dup_of&&!/Vehicle/.test(u.type||''));const cmd=us.find(u=>u.rank==='Commander'),co=us.filter(u=>u.rank==='Corps');return {faction:fac,units:[cmd,co[0],co[1]].map(x=>({id:D.units.indexOf(x)})),hand:[]}};
const names=['PAYLOAD','CAULDRON','BREAKTHROUGH','OUTFLANK','BUNKER ASSAULT','CLOSE THE POCKET','INTERCEPT SIGNALS','RECOVER THE RESEARCH','SHIFTING PRIORITIES','CONTACT, CONTACT!'];
for(const nm of names){for(const g of ['desert','hangar']){
 const op=()=>({ground:g,terrain:g==='hangar'?[T.make('pit',55.5,19.9,0,'p')]:[],terrainPreset:true,format:'standard',mission:nm,blue:0,edgeChoice:true});
 const S=Engine.newGame(D,[mk('EMPIRE'),mk('REBEL')],7,op());const S2=Engine.newGame(D,[mk('EMPIRE'),mk('REBEL')],99,op());
 ok(S.mission,nm+' misión');if(!S.mission)continue;
 const n=S.terrain.length;ok(n>=10,nm+' '+g+' piezas '+n);ok(JSON.stringify(S.terrain)===JSON.stringify(S2.terrain),nm+' determinista');
 ok(S.pend[0]&&S.pend[0].eff==='edge',nm+' sigue al borde');
 const pois=[];for(const q of S.mission.poi){pois.push([q.x,q.y],[72-q.x,36-q.y])}
 S.terrain.forEach((t,i)=>{const rest={terrain:S.terrain.filter((_,j)=>j!==i)};const k=Object.keys(T.CAT_BY).find(k=>T.CAT_BY[k].model===t.key);const e=T.checkPlace(rest,k,t.cx,t.cy,t.ang,72,36,pois);ok(!e||k==='pit',nm+' pieza '+i+' '+k+': '+e)});
 if(g==='desert')console.log(nm,n);}}
{const mkc=g=>Engine.newGame(D,[mk('EMPIRE'),mk('REBEL')],7,{ground:g,terrain:[],terrainPreset:true,format:'standard',mission:'PAYLOAD',blue:0,edgeChoice:true});for(const g of ['city1','city2','hangar']){const S=mkc(g);ok(S.terrain.length>=10,g+' piezas');ok(!S.terrain.some(t=>/rock|shelf/.test(t.key)),g+': sin rocas en suelo urbano')}const S=mkc('desert');ok(S.terrain.some(t=>/rock/.test(t.key)),'desierto: rocas')}
console.log(fail?'FALLOS '+fail:'terrpre OK');process.exit(fail?1:0)
