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
// ORÁCULO 518: cohesión de escuadra (p.23-24) con clasificador independiente: tras cada acción, si el líder (1ª miniatura viva) cambió de posición y NO es un estado con decisión pendiente, toda miniatura viva de la unidad debe estar a <= Half-Range (3") de borde a borde del líder (Range 1 = 6" con mejoras Squad). Distancia calculada aquí (no usa Geo.gap). Excepciones del reglamento: miniaturas que "no pueden colocarse en Cohesión" (se miden y se cuentan como UNVERIFIED), unidades en Melee (contacto con enemigo).
const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
const G=+process.env.G||6;const MUT=process.env.MUT==='a';
let nchk=0,viol=[],melee=0,unplaced=0,leaderMoves=0,acts=0,cohFullN=0,maxgap=0;
const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok&&viol.length<12)viol.push(m);else if(!ok)viol.push(null)};
function pd(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const l=dx*dx+dy*dy;let t=l?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function inP(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
function cr(a,b,c,d){const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function polyOf(s){if(s.t==='c'){const n=48,r=[];for(let i=0;i<n;i++)r.push([s.x+s.r*Math.cos(2*Math.PI*i/n),s.y+s.r*Math.sin(2*Math.PI*i/n)]);return r}return s.pts}
function myGap(A,B){if(A.t==='c'&&B.t==='c')return Math.max(0,Math.hypot(A.x-B.x,A.y-B.y)-A.r-B.r);const P=A.t==='c'?null:A.pts,Q=B.t==='c'?null:B.pts;if(A.t==='c'){const q=Q;let m=Infinity;if(inP([A.x,A.y],q))return 0;for(let i=0;i<q.length;i++)m=Math.min(m,pd([A.x,A.y],q[i],q[(i+1)%q.length]));return Math.max(0,m-A.r)}if(B.t==='c')return myGap(B,A);
 for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++)if(cr(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]))return 0;if(inP(P[0],Q)||inP(Q[0],P))return 0;let m=Infinity;for(const p of P)for(let j=0;j<Q.length;j++)m=Math.min(m,pd(p,Q[j],Q[(j+1)%Q.length]));for(const q of Q)for(let j=0;j<P.length;j++)m=Math.min(m,pd(q,P[j],P[(j+1)%P.length]));return m}
const shp=(u,i)=>At.miniShape(D,u,i).shape;
const full=u=>(u.upgrades||[]).some(i=>D.upgrades[i]&&/in cohesion if all miniatures (?:in the unit )?are within Range 1 of the unit leader/i.test(D.upgrades[i].txt||''));
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+(+process.env.SO||0),g,r),a1=mkArmy(g+2+(+process.env.SO||0),g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+90+(+process.env.SO||0),{mission:MN})}catch(e){console.log('newGame falló',g,e.message);continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 const snap=S=>{const o={};for(const id in S.units){const u=S.units[id];const li=u.minis.findIndex(m=>!m.dead&&m.x!=null);o[id]=li<0?null:{li,x:u.minis[li].x,y:u.minis[li].y,n:u.minis.filter(m=>!m.dead).length}}return o};
 let prev=snap(S);
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++;if(process.env.MUTCOH&&ac.t==='move'&&ac.uid&&S.units[ac.uid]){const mu=S.units[ac.uid];const f=mu.minis.findIndex((m,i)=>i>0&&!m.dead&&m.x!=null);if(f>0&&!global.__mc){global.__mc=1;mu.minis[f].x+=9}}const cur=snap(S);
  if(!(S.pend&&S.pend.length)){for(const id in S.units){const u=S.units[id];const c=cur[id],pv=prev[id];if(!c||!pv||u.defeated||!u.deployed)continue;if(c.li!==pv.li||Math.hypot(c.x-pv.x,c.y-pv.y)<1e-6)continue;leaderMoves++;
    const ls=shp(u,c.li);const F=full(u);if(F)cohFullN++;const lim=(F?6:3)+0.05;
    const meleeU=Object.values(S.units).some(V=>V.owner!==u.owner&&!V.defeated&&V.deployed&&V.minis.some((m,j)=>!m.dead&&u.minis.some((m2,i)=>!m2.dead&&myGap(shp(u,i),shp(V,j))<=0.05)));
    for(let i=0;i<u.minis.length;i++){if(i===c.li||u.minis[i].dead||u.minis[i].x==null)continue;const gp=myGap(ls,shp(u,i));if(gp>maxgap&&!meleeU)maxgap=gp;if(meleeU){melee++;continue}
     if(gp>lim){unplaced++;chk('COH partida '+g+' '+MN+' acc '+acts+' '+ac.t+' '+D.units[u.def].name+' mini '+i+' a '+gp.toFixed(2)+'" del líder (lím '+lim.toFixed(2)+(F?' Squad':'')+') ev='+JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(0,6)),false)}else chk('ok',true)}}}
  prev=cur}}
chk('cobertura: movimientos de líder '+leaderMoves,leaderMoves>=100);
console.log('ORÁCULO 518 (cohesión con distancia independiente, '+G+' partidas, misiones '+MISS.join(', ')+'): '+nchk+' comprobaciones, '+acts+' acciones, '+leaderMoves+' movimientos de líder, '+cohFullN+' con Squad Range 1, '+melee+' miniaturas en Melee exentas, hueco máximo observado fuera de Melee '+maxgap.toFixed(2)+'"');
const v=viol.filter(Boolean);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');v.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: miniaturas que el reglamento permite dejar fuera de Cohesión ("si no puede colocarse, lo más cerca posible") no se distinguen de un fallo; no se mide tras Scatter/Reinforcements/Medic ni en el despliegue inicial salvo que el líder cambie de posición; base circular como polígono de 48 lados; sin Mercenary ni Battle Forces');
