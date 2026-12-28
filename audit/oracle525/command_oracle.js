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

// ORÁCULO 525: acciones ilegales en las fases de Mando (selectCard / nominate / issue). Antes de aplicar cada acción legal de la IA de ese tipo se prueban sobre clones variantes que nunca pueden ser legales y E.apply debe rechazarlas sin lanzar ni modificar el estado: selectCard (S1) carta inexistente / -1 / cadena, (S2) carta que NO está en mi mano (de la mano del rival), (S3) repetir la selección tras haberla hecho; nominate (N1) unidad enemiga, (N2) uid inexistente, (N3) unidad derrotada, (N4) jugador equivocado; issue (I1) unidad enemiga, (I2) uids duplicados, (I3) uids vacío, (I4) uid inexistente, (I5) uids no lista, (I6) jugador equivocado, (I7) más unidades que órdenes por emitir (todas las unidades propias vivas sin activar si hay más que las legales), (I8) unidad ya activada o con orden ya asignada (cuando existe). Control P1 (la acción original es aceptada).
const G=+process.env.G||3,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nvar=0;const cnt={},seen={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
function ill(S,v,tag,k){nvar++;cnt[k]=(cnt[k]||0)+1;const snap=JS(S);const C=JSON.parse(snap);let rs,th=null;try{rs=E.apply(D,C,v)}catch(e){th=e.message}
 if(th){chk(k+' '+tag+' excepción: '+th+' con '+JS(v).slice(0,120),false);return}chk(k+' '+tag+' acción ilegal ACEPTADA: '+JS(v).slice(0,150),!!rs.error);if(rs.error)chk(k+' '+tag+' rechazo modifica el estado',JS(C)===snap)}
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+1500+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const tag='g'+g+' acc '+acts+' '+S.phase+'/'+S.sub;seen[ac.t+'@'+S.phase+'/'+S.sub]=(seen[ac.t+'@'+S.phase+'/'+S.sub]||0)+1;const cl=x=>JSON.parse(JS(x));const p=ac.p;
  if(!(S.pend&&S.pend.length)){
  if(ac.t==='selectCard'){const other=S.players[1-p].hand.filter(c=>!S.players[p].hand.includes(c));
   for(const c of[99999,-1,'x',null]){const v=cl(ac);v.card=c;ill(S,v,tag+' carta '+c,'S1')}
   if(other.length){const v=cl(ac);v.card=other[0];ill(S,v,tag+' carta del rival','S2')}}
  if(ac.t==='nominate'){const mine=S.units[ac.uid]?S.units[ac.uid].owner:p;const en=Object.keys(S.units).find(id=>S.units[id].owner!==mine&&!S.units[id].defeated);const dead=Object.keys(S.units).find(id=>S.units[id].owner===mine&&S.units[id].defeated);
   if(en){const v=cl(ac);v.uid=en;ill(S,v,tag,'N1')}{const v=cl(ac);v.uid='u9999';ill(S,v,tag,'N2')}if(dead){const v=cl(ac);v.uid=dead;ill(S,v,tag,'N3')}{const v=cl(ac);v.p=1-p;ill(S,v,tag,'N4')}}
  if(ac.t==='issue'&&Array.isArray(ac.uids)){const en=Object.keys(S.units).find(id=>S.units[id].owner!==p&&!S.units[id].defeated);
   if(en){const v=cl(ac);v.uids=[en];ill(S,v,tag,'I1')}if(ac.uids.length){const v=cl(ac);v.uids=[ac.uids[0],ac.uids[0]];ill(S,v,tag,'I2')}{const cd=D.commands[S.players[p].played];if(!(cd&&/choose to not issue up to/i.test(cd.txt||''))){const v=cl(ac);v.uids=[];ill(S,v,tag,'I3')}}{const v=cl(ac);v.uids=['u9999'];ill(S,v,tag,'I4')}{const v=cl(ac);v.uids='u1';ill(S,v,tag,'I5')}{const v=cl(ac);v.p=1-p;ill(S,v,tag,'I6')}
   const all=Object.keys(S.units).filter(id=>S.units[id].owner===p&&!S.units[id].defeated&&!S.units[id].activated);if(all.length>ac.uids.length+2){const v=cl(ac);v.uids=all;ill(S,v,tag+' '+all.length+' uids','I7')}
   const act=Object.keys(S.units).find(id=>S.units[id].owner===p&&(S.units[id].activated||S.units[id].order)&&!S.units[id].defeated);if(act){const v=cl(ac);v.uids=[act];ill(S,v,tag,'I8')}}}
  const res=E.apply(D,S,ac);if(res.error)break;
  if(ac.t==='selectCard'&&!(res.state.pend&&res.state.pend.length)){const v=cl(ac);ill(res.state,v,'g'+g+' repetir selección','S3')}
  S=res.state;acts++}}
chk('cobertura: '+nvar+' variantes',nvar>=100);
console.log('ORÁCULO 525 (acciones ilegales de mando/órdenes, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+nvar+' variantes '+JS(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: tipos de acción vistos '+JS(seen).slice(0,300)+'; cartas que alteran el reparto de órdenes (Improvised Orders, Change of Plans) pueden hacer legales algunos I7; sin Mercenary/Battle Forces');
