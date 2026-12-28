const path=require('path');global.window=global;const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const FAC=['Rebel','Empire','Republic','Separatist'];const cov={};
const zones=P=>{const all=[].concat(P.hand||[],P.discard||[],P.aside||[],P.perm||[]);const pl=P.played==null?[]:[].concat(P.played);const ex=pl.filter(x=>!all.includes(x)).length+(P.isb&&P.isb.card!=null&&!all.includes(P.isb.card)?1:0);return {n:all.length+ex,dup:all.length-new Set(all).size}};
function mkArmy(g,fi,r){const F=FAC[fi%4];const pool=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===F.toUpperCase()&&x.u.img&&x.u.dup_of==null);
 const by=rk=>pool.filter(x=>x.u.rank===rk);const pick=(a,k)=>a.length?a[(g*7+k*5)%a.length]:null;
 const sel=[pick(by('Commander'),1),pick(by('Operative'),2),pick(by('Corps'),3),pick(by('Corps'),4),pick(by('Special Forces'),5),pick(by(['Support','Heavy'][g%2]),6)].filter(Boolean);
 const ids=[...new Set(sel.map(x=>x.i))];
 const units=ids.map((id,k)=>{const d=D.units[id];let up=null;for(const t of Object.keys(d.upgrades||{})){if(!(d.upgrades[t]>0))continue;const c=D.upgrades.map((x,i)=>({x,i})).filter(q=>q.x.type===t&&!q.x.retired&&q.x.official!==false&&(!q.x.restr||!q.x.restr.include));if(c.length){up=c[(g*3+k)%c.length].i;break}}return up!==null?{id,upgrades:[up]}:{id}});
 return {faction:F,units,hand:AI.buildHand(D,F,r,ids)}}

// ORÁCULO 522: geometría imposible en acciones `move`. A partir de cada move legal de la IA se derivan variantes que NUNCA pueden ser legales y E.apply debe rechazarlas sin tocar el estado: (G1) teletransporte: todas las posiciones +30" en x (más allá de la velocidad máxima de 3 y del campo), (G2) fuera del campo (x=-5, y=1e4), (G3) solape: el líder en la posición exacta de una miniatura de OTRA unidad, (G4) cohesión rota: un seguidor +9", (G5) número de posiciones erróneo (una menos / una más), (G6) posición NaN o sin coordenadas, (G7) misma posición que la actual con velocidad distinta de la legal no se prueba (puede ser legal). Contrapruebas positivas: (P1) la acción legal original sigue siendo aceptada sobre el clon (control del arnés).
const G=+process.env.G||3,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nvar=0,nmoves=0;const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+900+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  if(ac.t==='move'&&Array.isArray(ac.pos)&&ac.pos.length&&ac.pos.every(q=>q&&typeof q.x==='number')){nmoves++;const snap=JS(S);const cl=x=>JSON.parse(JS(x));const V=[];
   {const v=cl(ac);v.pos.forEach(q=>{q.x+=30});V.push(['G1',v])}
   {const v=cl(ac);v.pos.forEach((q,i)=>{if(i===0)q.x=-5;else q.y=1e4});V.push(['G2',v])}
   {const en=Object.keys(S.units).filter(id=>id!==ac.uid&&!S.units[id].defeated&&S.units[id].deployed).map(id=>S.units[id].minis.find(m=>!m.dead&&m.x!=null)).filter(Boolean)[0];if(en){const v=cl(ac);const dx=en.x-v.pos[0].x,dy=en.y-v.pos[0].y;v.pos.forEach(q=>{q.x+=dx;q.y+=dy});V.push(['G3',v])}}
   {const um=S.units[ac.uid];const lv=um.minis.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);if(lv.length>1){const v=cl(ac);v.pos[lv[lv.length-1]].x+=9;V.push(['G4',v])}}
   {const v=cl(ac);v.pos.pop();V.push(['G5',v])}{const v=cl(ac);v.pos.push(cl(v.pos[0]));V.push(['G5',v])}
   {const v=cl(ac);v.pos[0].x=NaN;V.push(['G6',v])}{const v=cl(ac);v.pos[0]={};V.push(['G6',v])}
   {const C=JSON.parse(snap);const rs=E.apply(D,C,cl(ac));chk('P1 g'+g+' acc '+acts+' control: acción legal original aceptada sobre el clon: '+(rs.error||''),!rs.error)}
   for(const [k,v] of V){nvar++;cnt[k]=(cnt[k]||0)+1;const C=JSON.parse(snap);let rs,th=null;try{rs=E.apply(D,C,v)}catch(e){th=e.message}
    if(th){chk(k+' g'+g+' acc '+acts+' excepción: '+th,false);continue}
    if(k==='G1'&&!S.units[ac.uid].deployed&&!rs.error){cnt.G1dep=(cnt.G1dep||0)+1;continue}
    chk(k+' g'+g+' acc '+acts+' move imposible ACEPTADO ('+(ac.free?'free ':'')+(ac.jump?'jump ':'')+(ac.reverse?'rev ':'')+'sp'+ac.speed+' '+D.units[S.units[ac.uid].def].name+'): '+JS(v.pos).slice(0,160),!!rs.error);
    if(rs.error)chk(k+' rechazo modifica el estado',JS(C)===snap)}}
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++}}
chk('cobertura: '+nmoves+' moves, '+nvar+' variantes',nmoves>=30&&nvar>=150);
console.log('ORÁCULO 522 (geometría imposible en move, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+nmoves+' moves, '+nvar+' variantes '+JS(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: un G1 aceptado en una unidad aún no desplegada se cuenta (G1dep) pero no se comprueba que caiga en el territorio propio; no se prueban moves casi legales (justo por encima del límite de velocidad o de solape por 0,1"), ni atravesar terreno impasable; G1 +30" podría ser legal en un despliegue a otra zona (se triaría); sin Mercenary/Battle Forces');
