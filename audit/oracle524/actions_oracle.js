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

// ORÁCULO 524: economía de acciones (reglamento «Make Actions»: 2 acciones por activación, 1 si Suppressed; solo Move puede repetirse; las acciones libres no permiten repetir una acción que no sea Move). Tras cada acción aceptada en una activación (S.cur, sin decisión pendiente) se prueban sobre clones acciones que NO pueden ser legales y E.apply debe rechazarlas sin lanzar ni modificar el estado: (E1) repetir una acción no-Move ya hecha en la activación (aim/dodge/standby/recover; attack con la misma acción), (E2) cualquier aim/dodge/standby/recover cuando S.cur.actions<=0, (E3) fuera de activación (sin S.cur) aim/dodge/standby/recover/attack de una unidad propia, (E4) el rival actuando en la activación (p equivocado) con las mismas acciones. Además invariantes de recuento: S.cur.actions en 0..2 y done.length<=2+libres; done sin duplicados salvo move y card.
const G=+process.env.G||3,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nvar=0,nstates=0;const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
const SIMPLE=['aim','dodge','standby','recover'];
function tryIllegal(S,v,tag,k){nvar++;cnt[k]=(cnt[k]||0)+1;const snap=JS(S);const C=JSON.parse(snap);let rs,th=null;try{rs=E.apply(D,C,v)}catch(e){th=e.message}
 if(th){chk(k+' '+tag+' excepción: '+th,false);return}chk(k+' '+tag+' acción ilegal ACEPTADA: '+JS(v).slice(0,140)+' cur='+JS(S.cur).slice(0,150),!!rs.error);if(rs.error)chk(k+' '+tag+' rechazo modifica el estado',JS(C)===snap)}
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+1300+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++;
  if(S.phase==='activation'&&S.sub==='acting'&&S.cur&&!(S.pend&&S.pend.length)&&S.cur.uid&&S.units[S.cur.uid]&&!S.cur.needRally){nstates++;const u=S.units[S.cur.uid];const o=u.owner;const tag='g'+g+' acc '+acts+' '+D.units[u.def].name;const done=S.cur.done||[];
   chk('R1 '+tag+' S.cur.actions fuera de 0..2: '+S.cur.actions,Number.isInteger(S.cur.actions)&&S.cur.actions>=0&&S.cur.actions<=2);
   const nm=done.filter(x=>x!=='move'&&x!=='card'&&x!=='ucard');chk('R2 '+tag+' acción no-Move repetida en done '+JS(done),new Set(nm).size===nm.length||!!(S.cmdRound&&S.cmdRound.length)||!!(u.upgrades&&u.upgrades.length));
   for(const t of SIMPLE)if(done.includes(t)&&ac.t!=='card')tryIllegal(S,{t,p:o,uid:S.cur.uid},'repetir '+t,'E1');
   if(done.includes('attack')&&ac.t==='attack')tryIllegal(S,JSON.parse(JS(ac)),'repetir attack','E1');
   if(S.cur.actions<=0&&!ac.free)for(const t of SIMPLE)tryIllegal(S,{t,p:o,uid:S.cur.uid},'sin acciones '+t,'E2');
   if(!ac.free)for(const t of SIMPLE.slice(0,2))tryIllegal(S,{t,p:1-o,uid:S.cur.uid},'rival '+t,'E4')}
  if(S.phase==='activation'&&S.sub==='choose'&&!S.cur&&!(S.pend&&S.pend.length)){const mine=Object.keys(S.units).find(id=>S.units[id].owner===S.turn&&!S.units[id].defeated&&S.units[id].deployed);if(mine)for(const t of SIMPLE)tryIllegal(S,{t,p:S.turn,uid:mine},'sin activación '+t,'E3')}}}
chk('cobertura: '+nstates+' estados de activación, '+nvar+' variantes',nstates>=50&&nvar>=100);
console.log('ORÁCULO 524 (economía de acciones, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+nstates+' estados, '+nvar+' variantes '+JS(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: acciones extra concedidas por cartas/mejoras (R2 las admite si la unidad lleva mejoras o hay cartas de ronda); Move repetido y límite de 2 Move no probados con geometría; ataques repetidos con Pools Fire Support/Beam; sin Mercenary/Battle Forces');
