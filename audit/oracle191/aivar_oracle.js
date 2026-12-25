// ORÁCULO 191: variantes de decisión de la IA (movimiento/retirada/objetivo de ataque) auditadas por un árbitro independiente sobre el estado antes/después:
//  M1 todas las miniaturas quedan dentro de la mesa tras un movimiento; M2 la miniatura líder no recorre más que la plantilla de velocidad (+peana) ;
//  W1 una retirada (withdraw) es de Velocidad 1 y la unidad NO termina Engaged; T1 un ataque etiquetado va contra una unidad enemiga desplegada y viva;
//  D1 diversidad: ninguna variante domina >60% de su familia (no hace siempre lo mismo) y se usan ≥4 destinos y ≥4 tipos de objetivo.
const path=require('path');const J=path.join(__dirname,'../../js/');
const D=require(J+'../data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js'),Geo=require(J+'geometry.js'),Attack=require(J+'attack.js');
const G=+process.env.G||6,SEED=+process.env.SEED||17;const LVS=(process.env.LV||'easy,medium,hard').split(',');
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%25===0)ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
const tags={mv:{},tg:{}};const lead=(S,id)=>{const u=S.units[id];return u&&u.minis&&u.minis.find(m=>!m.dead&&m.x!==null&&m.x!==undefined)};

// Bucle de partida propio (copia de selfplay.game): solo se auditan las acciones REALMENTE aplicadas a la partida, no las anticipaciones de la IA sobre copias
function play(gg,lv,onApply){const r=AI.mk(gg*13+7);const sp=[SP.army('EMPIRE',gg,r),SP.army('REBEL',gg+1,r)];let S=E.newGame(D,sp,gg,{mission:true});let n=0;A2.startGame();
 const rr=[AI.mk(gg*31+1),AI.mk(gg*31+2)];
 while(S.phase!=='over'&&n++<7000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,lv[p],rr[p]);if(ac){pp=p;break}}if(!ac)break;
  A2.observe(D,S,ac,pp);const pre=(ac.v||ac.tl)?JSON.parse(JSON.stringify(S)):null;const res=E.apply(D,S,ac);onApply&&onApply(ac,pre,res);
  if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}
 return {winner:S.phase==='over'?S.winner:-1,vp:S.vp,n}}

function onApply(a,pre,r){if(!pre)return;chk('R1 la variante '+(a.v||a.tl)+' es aceptada por el motor ('+(r.error||'')+')',!r.error);if(r.error)return;const S2=r.state,[W,H]=Geo.FIELD[S2.format||pre.format];
  if(a.v){tags.mv[a.v]=(tags.mv[a.v]||0)+1;const u2=S2.units[a.uid];
   chk('M1 dentro de la mesa '+a.v,u2.minis.every(m=>m.dead||m.x===null||m.x===undefined||(m.x>=0&&m.x<=W&&m.y>=0&&m.y<=H)));
   const m0=lead(pre,a.uid),m1=lead(S2,a.uid);if(m0&&m1){const def=D.units[pre.units[a.uid].def],sp=a.withdraw?1:(a.speed||def.speed||2),L=Geo.templateLen(Math.min(4,sp+(a.spur||a.turbo?1:0)+(a.ryder||0)),Geo.baseKey(def)!=='small');
    chk('M2 recorrido ≤ plantilla '+a.v+' '+Math.hypot(m1.x-m0.x,m1.y-m0.y).toFixed(2)+'>'+L.toFixed(2),Math.hypot(m1.x-m0.x,m1.y-m0.y)<=L+3.5)}
   if(a.withdraw){chk('W1 retirada Velocidad 1',a.speed===1);chk('W1 termina sin Engaged '+a.v,!Attack.isEngaged(D,S2,u2))}}
  if(a.tl){tags.tg[a.tl]=(tags.tg[a.tl]||0)+1;const t=pre.units[a.target];chk('T1 objetivo enemigo y vivo',t&&t.owner!==a.p&&t.deployed&&!t.defeated)}}
for(const lv of LVS)for(let g=1;g<=G;g++)play(SEED*100+g*7,[lv,lv],onApply);
const fam=o=>{const k=Object.keys(o),t=k.reduce((s,x)=>s+o[x],0);return {k:k.length,t,max:k.length?Math.max(...k.map(x=>o[x]))/t:0}};
const fm=fam(tags.mv),ft=fam(tags.tg);
chk('D1 ≥4 destinos de movimiento distintos ('+fm.k+')',fm.k>=4);chk('D1 ≥4 tipos de objetivo ('+ft.k+')',ft.k>=4);
chk('D1 ninguna variante de movimiento >60% ('+(fm.max*100).toFixed(0)+'%)',fm.max<=0.6);
unv.push('la calidad de las decisiones (que la política aprendida sea buena) no se juzga: solo legalidad, geometría y diversidad');
unv.push('plantilla de velocidad comparada con holgura de +3.5" (peanas grandes y formación de miniaturas)');
console.log('ORÁCULO 191 (variantes de IA): '+N+' comprobaciones, '+JSON.stringify(tags).slice(0,160));console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
