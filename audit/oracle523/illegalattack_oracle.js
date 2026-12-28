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

// ORÁCULO 523: ataques ilegales. De cada `attack` legal de la IA se derivan variantes que nunca pueden ser legales y E.apply debe rechazarlas sin lanzar ni modificar el estado: (A1) objetivo aliado, (A2) objetivo = el propio atacante, (A3) objetivo inexistente, (A4) objetivo derrotado, (A5) objetivo sin desplegar, (A6) objetivo más allá del alcance máximo (hueco > 30,5" entre todas sus peanas y las del atacante, y el atacante sin arma de alcance «inf»), (A7) arma/miniatura inexistente en `choices` (mini 99, weapon 99, weapon -1), (A8) choices vacío o no lista, (A9) target no cadena. Control P1: la acción original es aceptada sobre el clon.
const G=+process.env.G||3,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nvar=0,natk=0;const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
function pd(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const l=dx*dx+dy*dy;let t=l?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function inP(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
function cr(a,b,c,d){const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function polyOf(s){if(s.t==='c'){const n=48,r=[];for(let i=0;i<n;i++)r.push([s.x+s.r*Math.cos(2*Math.PI*i/n),s.y+s.r*Math.sin(2*Math.PI*i/n)]);return r}return s.pts}
function myGap(A,B){if(A.t==='c'&&B.t==='c')return Math.max(0,Math.hypot(A.x-B.x,A.y-B.y)-A.r-B.r);const P=A.t==='c'?null:A.pts,Q=B.t==='c'?null:B.pts;if(A.t==='c'){const q=Q;let m=Infinity;if(inP([A.x,A.y],q))return 0;for(let i=0;i<q.length;i++)m=Math.min(m,pd([A.x,A.y],q[i],q[(i+1)%q.length]));return Math.max(0,m-A.r)}if(B.t==='c')return myGap(B,A);
 for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++)if(cr(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]))return 0;if(inP(P[0],Q)||inP(Q[0],P))return 0;let m=Infinity;for(const p of P)for(let j=0;j<Q.length;j++)m=Math.min(m,pd(p,Q[j],Q[(j+1)%Q.length]));for(const q of Q)for(let j=0;j<P.length;j++)m=Math.min(m,pd(q,P[j],P[(j+1)%P.length]));return m}
const shp=(u,i)=>At.miniShape(D,u,i).shape;

const infR=(u)=>{const d=D.units[u.def];return JS(d.weapons||[]).includes('inf')||(u.upgrades||[]).some(i=>D.upgrades[i]&&JS(D.upgrades[i].weapon||D.upgrades[i].weapons||'').includes('inf'))};
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+1100+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  if(ac.t==='attack'&&ac.target&&S.units[ac.uid]&&S.units[ac.target]){natk++;const snap=JS(S);const cl=x=>JSON.parse(JS(x));const V=[];const me=S.units[ac.uid];
   const ally=Object.keys(S.units).find(id=>id!==ac.uid&&S.units[id].owner===me.owner&&!S.units[id].defeated&&S.units[id].deployed);
   if(ally){const v=cl(ac);v.target=ally;V.push(['A1',v])}
   {const v=cl(ac);v.target=ac.uid;V.push(['A2',v])}
   {const v=cl(ac);v.target='u9999';V.push(['A3',v])}
   const dead=Object.keys(S.units).find(id=>S.units[id].owner!==me.owner&&S.units[id].defeated);if(dead){const v=cl(ac);v.target=dead;V.push(['A4',v])}
   const und=Object.keys(S.units).find(id=>S.units[id].owner!==me.owner&&!S.units[id].defeated&&!S.units[id].deployed);if(und){const v=cl(ac);v.target=und;V.push(['A5',v])}
   if(!infR(me)){const far=Object.keys(S.units).find(id=>{const t=S.units[id];if(t.owner===me.owner||t.defeated||!t.deployed)return false;let m=Infinity;for(let i=0;i<me.minis.length;i++){if(me.minis[i].dead||me.minis[i].x==null)continue;for(let j=0;j<t.minis.length;j++){if(t.minis[j].dead||t.minis[j].x==null)continue;m=Math.min(m,myGap(shp(me,i),shp(t,j)))}}return m>30.5});if(far){const v=cl(ac);v.target=far;V.push(['A6',v])}}
   if(Array.isArray(ac.choices)&&ac.choices.length){{const v=cl(ac);v.choices[0].mini=99;V.push(['A7',v])}{const v=cl(ac);v.choices[0].weapon=99;V.push(['A7',v])}{const v=cl(ac);v.choices[0].weapon=-1;V.push(['A7',v])}}
   {const v=cl(ac);v.choices=[];V.push(['A8',v])}{const v=cl(ac);v.choices='x';V.push(['A8',v])}
   {const v=cl(ac);v.target=7;V.push(['A9',v])}{const v=cl(ac);v.target=null;V.push(['A9',v])}
   {const C=JSON.parse(snap);const rs=E.apply(D,C,cl(ac));chk('P1 g'+g+' acc '+acts+' control: ataque legal original aceptado sobre el clon: '+(rs.error||''),!rs.error)}
   for(const [k,v] of V){nvar++;cnt[k]=(cnt[k]||0)+1;const C=JSON.parse(snap);let rs,th=null;try{rs=E.apply(D,C,v)}catch(e){th=e.message}
    if(th){chk(k+' g'+g+' acc '+acts+' excepción: '+th+' con '+JS(v).slice(0,140),false);continue}
    chk(k+' g'+g+' acc '+acts+' ataque ilegal ACEPTADO ('+D.units[me.def].name+' → '+(S.units[v.target]?D.units[S.units[v.target].def].name:v.target)+'): '+JS(v).slice(0,160),!!rs.error);
    if(rs.error){chk(k+' rechazo modifica el estado',JS(C)===snap);if(k==='A6'&&!global.__e){global.__e=1;console.log('A6err',rs.error)}}}}
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++}}
chk('cobertura: '+natk+' ataques, '+nvar+' variantes',natk>=5&&nvar>=50);
console.log('ORÁCULO 523 (ataques ilegales, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+natk+' ataques, '+nvar+' variantes '+JS(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: sin línea de visión bloqueada (no hay clasificador independiente de LOS), sin objetivos dentro del alcance pero fuera de arco/Range del arma concreta, sin ataques fuera de turno de acción; sin Mercenary/Battle Forces');
