// ORÁCULO 512: geometría del ESTADO COMPLETO tras cada acción en partidas IA vs IA: (B) toda miniatura viva está dentro del tablero (S.ground), (O) no hay dos peanas vivas solapadas (Geo.overlap con baseShape) en todo el tablero, no solo en la unidad activa, (H) heridas por miniatura ≤ umbral (At.wThr) y unidad derrotada ⇔ sin miniaturas vivas.
const path=require('path');global.window=global;const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const G=+process.env.G||4;let N=0,V=[],acts=0,pairs=0;const MUT=process.env.MUT,ML=process.env.MUTGEO;
const chk=(l,ok)=>{N++;if(MUT==='a'&&N%50===0)ok=!ok;if(!ok)V.push(l)};
for(let g=1;g<=G;g++){const r=AI.mk(g*13+5);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];
 let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null;const tp=S.turn===null?0:S.turn;let pp=0;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++;
  const W=S.ground&&S.ground.w||72,H=S.ground&&S.ground.h||36;const sh=[];
  if(ML&&acts===50){const first=Object.values(S.units).find(u=>!u.defeated&&u.minis.some(m=>!m.dead&&m.x!=null));if(first){const m=first.minis.find(m=>!m.dead&&m.x!=null);m.x=W+5}}
  for(const id of Object.keys(S.units)){const u=S.units[id];const d=D.units[u.def];const alive=u.minis.filter(m=>!m.dead);
   chk('H unidad '+id+(u.defeated?' derrotada con miniaturas vivas':' viva sin miniaturas vivas'),u.defeated?alive.length===0:alive.length>0||!u.deployed);
   u.minis.forEach((m,i)=>{if(m.dead)return;
    chk('H miniatura '+id+'.'+i+' heridas '+m.wounds+' ≥ umbral '+At.wThr(D,u,i),(m.wounds||0)<At.wThr(D,u,i)||u.defeated);
    if(m.x===null||m.x===undefined||u.defeated)return;
    chk('B partida '+g+' acc '+acts+' miniatura '+id+'.'+i+' fuera del tablero ('+m.x.toFixed(1)+','+m.y.toFixed(1)+')',m.x>=-0.01&&m.y>=-0.01&&m.x<=W+0.01&&m.y<=H+0.01);
    sh.push({id,i,s:Geo.baseShape(m.cp?(m.size||Geo.baseKey(d)):Geo.baseKey(d),m.x,m.y,m.ang||0)})})}
  for(let a=0;a<sh.length;a++)for(let b=a+1;b<sh.length;b++){pairs++;chk('O partida '+g+' acc '+acts+' peanas solapadas '+sh[a].id+'.'+sh[a].i+' y '+sh[b].id+'.'+sh[b].i,!Geo.overlap(sh[a].s,sh[b].s))}}
}
chk('cobertura: '+acts+' acciones (mínimo 100 por partida) y '+pairs+' pares de peanas',acts>=G*100&&pairs>50000);
console.log('ORÁCULO 512 (geometría del estado completo tras cada acción): '+N+' comprobaciones, '+acts+' acciones, '+pairs+' pares de peanas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,15).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');
console.log('UNVERIFIED: solo ejércitos selfplay Rebel/Empire; no se comprueba solape con terreno impasable ni la forma exacta de peanas de Counterpart (se usa la peana de la unidad); heridas contra At.wThr del motor');
