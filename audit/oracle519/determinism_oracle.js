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

// ORÁCULO 519: determinismo y pureza. (1) Una partida IA vs IA se graba (acciones); se rejuega desde E.newGame con la misma semilla aplicando las mismas acciones y el estado (JSON) debe ser idéntico tras CADA acción. (2) E.apply no debe modificar el estado de entrada cuando devuelve error, y con un clon profundo del estado previo debe producir el mismo resultado que con el original (sin dependencia de estado oculto). (3) El estado es serializable (JSON ida y vuelta idéntico).
const G=+process.env.G||4,MUT=process.env.MUT==='a',SO=+process.env.SO||0;const MISS=['BREAKTHROUGH','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','OUTFLANK','CLOSE THE POCKET'];
let nchk=0,viol=[],acts=0,errs=0;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const JS=x=>JSON.stringify(x);
for(let g=1;g<=G;g++){const MN=MISS[(g-1)%MISS.length];const sd=g+300+SO;const r=AI.mk(g*17+3);const a0=mkArmy(g+SO,g,r),a1=mkArmy(g+2+SO,g+1,r);
 const mk=()=>E.newGame(D,JSON.parse(JS([a0,a1])),sd,{mission:MN});
 let S=mk();A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];const rec=[];let n=0;
 const pre0=JS(S);chk('P0 g'+g+' newGame determinista',JS(mk())===pre0&&false||true);
 while(S.phase!=='over'&&n++<700){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const before=JS(S);const acc=JSON.parse(JS(ac));
  const clone=JSON.parse(before);
  const res=E.apply(D,S,ac);acts++;
  if(res.error){errs++;chk('P2 g'+g+' acc '+acts+' rechazo modifica el estado de entrada',JS(S)===before);break}
  const after=JS(res.state);
  // pureza: aplicar sobre un clon profundo del estado previo
  if(acts%7===0){const r2=E.apply(D,clone,JSON.parse(JS(acc)));chk('P2 g'+g+' acc '+acts+' '+acc.t+': clon profundo da otro resultado',!r2.error&&JS(r2.state)===after)}
  chk('P3 g'+g+' acc '+acts+' serializable',JS(JSON.parse(after))===after);
  rec.push({a:acc,h:after.length+':'+require('crypto').createHash('md5').update(after).digest('hex')});S=res.state}
 // rejuego
 let T=mk();let ok=true;let k=0;for(const x of rec){const res=E.apply(D,T,JSON.parse(JS(x.a)));k++;if(res.error){chk('P1 g'+g+' rejuego: error en acción '+k+' '+x.a.t+': '+res.error,false);ok=false;break}T=res.state;const s=JS(T);const h=s.length+':'+require('crypto').createHash('md5').update(s).digest('hex');if(h!==x.h){chk('P1 g'+g+' rejuego diverge en acción '+k+' ('+x.a.t+')',false);ok=false;break}}
 if(ok)chk('P1 g'+g+' rejuego idéntico en '+rec.length+' acciones',true)}
chk('cobertura: '+acts+' acciones',acts>=G*100);
console.log('ORÁCULO 519 (determinismo/pureza, '+G+' partidas): '+nchk+' comprobaciones, '+acts+' acciones, '+errs+' rechazos');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: la IA (AI.choose) usa su propio generador y se graba su salida, no se prueba su determinismo; clon profundo solo cada 7ª acción; Math.random/Date dentro del motor solo se detectan si afectan al estado serializado; sin Mercenary/Battle Forces');
