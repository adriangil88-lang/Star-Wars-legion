// Prueba: declarar y colocar terreno por turnos (humano p0, IA p1), validaciones y paso al borde
const Engine=require('./state.js'),fs=require('fs'),AI=require('./ai.js'),T=require('./terrain.js');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const mk=(fac)=>{const us=D.units.filter(u=>(u.faction||'').toUpperCase()===fac&&u.img&&!u.dup_of&&!/Vehicle/.test(u.type||''));const cmd=us.find(u=>u.rank==='Commander'),co=us.filter(u=>u.rank==='Corps');return {faction:fac,units:[cmd,co[0],co[1]].map(x=>({id:D.units.indexOf(x)})),hand:Object.keys(D.commands).slice(0,7)}};
for(const lv of ['easy','medium','hard']){
 let S=Engine.newGame(D,[mk('EMPIRE'),mk('REBEL')],4242,{format:'standard',mission:'PAYLOAD',blue:0,edgeChoice:true,terrain:[],terrainSetup:true});
 ok(S.pend[0]&&S.pend[0].eff==='terrPick'&&S.pend[0].p===0,lv+' primer pick p0');
 const poi=S.mission.poi[0];
 // colocar sobre un POI -> error
 let R=Engine.apply(D,S,{t:'decide',p:0,choice:'container'});ok(!R.error,lv+' pick');S=R.state;ok(S.pend[0].eff==='terrPlace','pend place');
 R=Engine.apply(D,S,{t:'decide',p:0,x:poi.x,y:poi.y,ang:0});ok(R.error,lv+' sobre POI rechazado');
 R=Engine.apply(D,S,{t:'decide',p:0,x:-3,y:5,ang:0});ok(R.error,lv+' fuera del campo rechazado');
 R=Engine.apply(D,S,{t:'decide',p:0,x:30,y:18,ang:0.5});ok(!R.error,lv+' colocar ok '+R.error);S=R.state;ok(S.terrain.length===1&&S.terrain[0].key==='S_container','terreno añadido');
 ok(S.pend[0].eff==='terrPick'&&S.pend[0].p===1,lv+' turno del rival');
 // superposición
 const r=AI.mk(11);let guard=0,humanPlaced=1;
 while(S.pend&&S.pend[0]&&['terrPick','terrPlace'].includes(S.pend[0].eff)&&guard++<200){const pd=S.pend[0];let a;
  if(pd.p===0){a=pd.eff==='terrPick'?{t:'decide',p:0,choice:'done'}:{t:'decide',p:0,skip:true}}else a=AI.choose(D,S,1,lv,r);
  R=Engine.apply(D,S,a);if(R.error){console.log('FALLO acción',lv,JSON.stringify(a).slice(0,80),R.error);fail++;break}S=R.state}
 ok(guard<200,lv+' termina');
 ok(S.pend&&S.pend[0]&&S.pend[0].eff==='edge',lv+' tras el terreno viene el borde: '+(S.pend[0]&&S.pend[0].eff));
 const ts=S.terrain;for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const e=T.checkPlace({terrain:[ts[i]]},ts[j].key.slice(2),ts[j].cx,ts[j].cy,ts[j].ang,72,36,[]);ok(e==='solapa otra pieza de terreno'?false:true,lv+' piezas solapadas '+i+','+j)}
 for(const t of ts)for(const q of S.mission.poi)for(const pt of [[q.x,q.y],[72-q.x,36-q.y]])ok(!T.inPoly(pt,t.poly),lv+' POI cubierto');
 R=Engine.apply(D,S,{t:'decide',p:0,choice:'swap'});ok(!R.error,lv+' swap tras terreno');ok(R.state.terrain.length===ts.length,lv+' terreno intacto');
 console.log(lv,'piezas',ts.length,ts.map(t=>t.key.slice(2)).join(','));
}
console.log(fail?'fallos '+fail:'terrset OK');
