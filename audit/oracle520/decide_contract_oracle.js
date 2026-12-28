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

// ORÁCULO 520: contrato UI↔motor en decisiones. En cada estado con S.pend[0] de tipo 'choice': (1) opts es una lista no vacía de cadenas sin duplicados; (2) CADA opción ofrecida, aplicada como {t:'decide',p,choice:opt} sobre un clon profundo, es aceptada por E.apply (ningún botón muerto); (3) la elección de la IA está entre las opciones; (4) el jugador pendiente p es 0 o 1. Se cuentan los tipos de pend (k) y efectos (eff) cubiertos.
const G=+process.env.G||4,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,nch=0,nopt=0,nun=0,nuo=0;const kinds={},effs={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const JS=x=>JSON.stringify(x);
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 let S;try{S=E.newGame(D,[a0,a1],g+500+SO,{mission:MN})}catch(e){continue}A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<5000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const pd=S.pend&&S.pend[0];
  if(pd){kinds[pd.k]=(kinds[pd.k]||0)+1;effs[pd.eff||pd.k]=(effs[pd.eff||pd.k]||0)+1;
   if(pd.k==='choice'){nch++;const tag='g'+g+' acc '+acts+' eff '+pd.eff;const o=pd.opts;
    chk('D1 '+tag+' opts lista no vacía',Array.isArray(o)&&o.length>0);
    if(Array.isArray(o)){chk('D1 '+tag+' opts sin duplicados ni vacías',new Set(o.map(String)).size===o.length&&o.every(x=>x!==''&&x!=null));
     chk('D4 '+tag+' jugador pendiente válido',pd.p===0||pd.p===1);
     if(ac.t==='decide'&&ac.p===pd.p&&ac.choice!==undefined)chk('D3 '+tag+' elección de la IA '+JSON.stringify(ac.choice)+' ofrecida en '+JSON.stringify(o).slice(0,100),o.map(String).includes(String(ac.choice)));
     const snap=JS(S);for(const op of o){nopt++;const C=JSON.parse(snap);const rs=E.apply(D,C,{t:'decide',p:pd.p,choice:op});chk('D2 '+tag+' opción '+JSON.stringify(op)+' rechazada: '+(rs.error||''),!rs.error)}}}}
  if(pd&&pd.k==='units'){nun++;const tag='g'+g+' acc '+acts+' eff '+pd.eff;chk('U1 '+tag+' cand lista no vacía y min<=max',Array.isArray(pd.cand)&&pd.cand.length>0&&pd.min<=pd.max&&pd.min>=0);
   if(Array.isArray(pd.cand)){chk('U2 '+tag+' cand sin duplicados y todos existen y vivos',new Set(pd.cand).size===pd.cand.length&&pd.cand.every(id=>S.units[id]&&!S.units[id].defeated));
    if(ac.t==='decide'&&ac.p===pd.p&&Array.isArray(ac.uids))chk('U3 '+tag+' selección de la IA '+JSON.stringify(ac.uids)+' dentro de cand y de min/max',ac.uids.every(u=>pd.cand.includes(u))&&ac.uids.length>=pd.min&&ac.uids.length<=pd.max);
    if(pd.min<=1&&pd.max>=1){const snap=JS(S);for(const c of pd.cand){nuo++;const rs=E.apply(D,JSON.parse(snap),{t:'decide',p:pd.p,uids:[c]});chk('U4 '+tag+' candidato '+c+' rechazado: '+(rs.error||''),!rs.error)}}}}
  const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++}}
chk('cobertura: '+nch+' decisiones y '+nopt+' opciones',nch>=30&&nopt>=60&&nun>=5);
console.log('ORÁCULO 520 (contrato de decisiones, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+nch+' decisiones choice, '+nopt+' opciones probadas, '+nun+' selecciones de unidades ('+nuo+' candidatos probados); k='+JSON.stringify(kinds)+' eff='+JSON.stringify(effs));
console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,260)));
console.log('UNVERIFIED: pend de tipos distintos de choice (se cuentan pero no se prueban); opciones con parámetros extra (ans/uids) que la UI envía en otros campos; opciones aplicadas solo desde el estado en que se ofrecen, sin la UI real; sin Mercenary/Battle Forces');
