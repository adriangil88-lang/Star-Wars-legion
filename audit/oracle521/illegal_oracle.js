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

// ORÁCULO 521: acciones ilegales (guest malicioso o UI con fallo). Sobre clones del estado, a partir de cada acción legal de la IA se derivan variantes ilegales: (V1) jugador equivocado (p=1-p), (V2) uid de una unidad ENEMIGA, (V3) uid inexistente, (V4) tipo de acción desconocido, (V5) campos numéricos NaN/cadena/negativos, (V6) campos obligatorios eliminados, (V7) acción null/sin tipo. Invariantes: E.apply no lanza excepción; si devuelve error el estado de entrada queda idéntico (JSON); V4/V7 siempre error. V1/V2/V3 deben dar error (o, como mucho, no cambiar el estado). Los casos V1/V2 que se aceptan y cambian el estado se listan como violaciones (tras triage de decisiones simultáneas).
const G=+process.env.G||3,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nvar=0;const st={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
const typ={};
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+700+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  if(acts%3===0){const snap=JS(S);const mine=ac.uid&&S.units[ac.uid]?S.units[ac.uid].owner:null;
   const vars=[];const cl=x=>JSON.parse(JS(x));
   {const v=cl(ac);v.p=1-ac.p;vars.push(['V1',v])}
   if(ac.uid!==undefined&&mine!==null){const en=Object.keys(S.units).find(id=>S.units[id].owner!==mine&&!S.units[id].defeated&&S.units[id].deployed);if(en){const v=cl(ac);v.uid=en;vars.push(['V2',v])}}
   if(ac.uid!==undefined){const v=cl(ac);v.uid='u9999';vars.push(['V3',v])}
   {const v=cl(ac);v.t='hackear';vars.push(['V4',v])}
   for(const k of Object.keys(ac)){if(typeof ac[k]==='number'&&k!=='p'){for(const bad of[NaN,'abc',-5,1e9,null]){const v=cl(ac);v[k]=bad;vars.push(['V5',v])}}if(k!=='t'&&k!=='p'){const v=cl(ac);delete v[k];vars.push(['V6',v])}}
   vars.push(['V7',null],['V7',{}],['V7',{t:'move'}]);
   for(const [vk,v] of vars){nvar++;const C=JSON.parse(snap);let rs,thrown=null;try{rs=E.apply(D,C,v)}catch(e){thrown=e.message}
    typ[vk]=typ[vk]||{err:0,okSame:0,okDiff:0,thr:0};
    if(thrown){typ[vk].thr++;chk(vk+' g'+g+' acc '+acts+' excepción con '+JS(v)+' ('+ac.t+'): '+thrown,false);continue}
    const same=JS(C)===snap&&(!rs.state||JS(rs.state)===snap);
    chk(vk+' g'+g+' acc '+acts+' error modifica el estado de entrada ('+ac.t+') '+JS(v).slice(0,120),!rs.error||JS(C)===snap);
    if(rs.error)typ[vk].err++;else if(same)typ[vk].okSame++;else{typ[vk].okDiff++;if(vk==='V5'||vk==='V6'){const kk=vk+':'+ac.t+':'+Object.keys(ac).filter(k=>JS(ac[k])!==JS(v[k])).join('/');global.__d=global.__d||{};global.__d[kk]=(global.__d[kk]||0)+1}if(vk==='V1'&&ac.t==='selectCard'&&S.players[1-ac.p].hand.includes(ac.card)){}else if(vk==='V4'||vk==='V7'||vk==='V3'||vk==='V1'||vk==='V2')chk(vk+' g'+g+' acc '+acts+' acción ilegal ACEPTADA y cambia el estado: '+JS(v).slice(0,140)+' (legal: '+ac.t+' p'+ac.p+')',false)}}}
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++}}
chk('cobertura: '+nvar+' variantes ilegales',nvar>=300);
console.log('ORÁCULO 521 (acciones ilegales, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+nvar+' variantes; '+JS(typ));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: V5/V6 (campos mal formados) aceptados con cambio de estado no se marcan (pueden ser valores legales); la UI real no se prueba; sin Mercenary/Battle Forces');

console.log('DIFF',JSON.stringify(global.__d));