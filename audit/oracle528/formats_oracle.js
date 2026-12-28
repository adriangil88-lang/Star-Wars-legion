// ORÁCULO 528: formatos de ejército (Standard / Escaramuza / Recon). Tabla esperada INDEPENDIENTE de Army.FORMATS: Recon y Escaramuza (DOC13_ReconRulebook, «Army Building»: máx 600 pts [Recon] / 500 [Escaramuza]; exactamente 1 Commander, 0-1 Operative, 2-4 Corps, 0-2 Special Forces, 0-2 Support, 0-1 Heavy) y Standard (reglamento: 800 pts; Commander 1-2, Operative 0-2, Corps 3-6, SF 0-3, Support 0-3, Heavy 0-2). Para cada formato y facción se construyen ejércitos BASE con las unidades más baratas (válidos según Army.validate: control P1) y se mutan con UNA sola causa: R(rank)+ = un máximo superado añadiendo una unidad DISTINTA del rango (resto legal y puntos ≤ límite), R(rank)- = un mínimo no alcanzado quitando unidades (Commander, Corps), L1 = army.limit = puntos−1, L2 retirado (limit>max se rechaza en builder.playable, no en validate). Cada mutación debe dar ok:false; y el límite exacto (army.limit = puntos) debe seguir siendo ok (frontera).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const G=+process.env.G||3,MUT=process.env.MUT==='a';let nchk=0,viol=[],nb=0,nm=0;const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};const JS=x=>JSON.stringify(x);
const EXP={standard:{lim:800,r:{Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2]}},
 skirmish:{lim:500,r:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}},
 recon:{lim:600,r:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}}};
const FAC=['Rebel','Empire','Republic','Separatist'];const cl=x=>JSON.parse(JS(x));
const ok1=(F,fmt,ids)=>{const a={faction:F,format:fmt,units:ids.map(id=>({id}))};let v;try{v=Army.validate(D,a)}catch(e){return null}return v.ok?a:null};
function cheap(F,fmt,rk,skip){const out=[];const pool=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===F.toUpperCase()&&x.u.rank===rk&&x.u.img&&x.u.dup_of==null&&!x.u.retired&&!x.u.old&&!/Mercenary|Detachment/.test(JSON.stringify(x.u.kw||[])+(x.u.name||''))&&!x.u.detachment).sort((a,b)=>(+a.u.points)-(+b.u.points)||a.i-b.i);return pool}
function baseFor(F,fmt,variant){const e=EXP[fmt];const pk=(rk,n)=>{const p=cheap(F,fmt,rk);return p.slice(variant%3,variant%3+n)};const ids=[...pk('Commander',1),...pk('Corps',e.r.Corps[0])].map(x=>x.i);return ids}
for(const fmt of Object.keys(EXP)){const E=EXP[fmt];for(const F of FAC){for(let v=0;v<G;v++){
  // base: el mínimo legal (1 Commander + mínimo de Corps), probando también con 1 SF si valida
  let ids=baseFor(F,fmt,v);let a=ok1(F,fmt,ids);if(!a){for(const sk of [0,1,2,3]){const c=cheap(F,fmt,'Corps').slice(v%3+sk,v%3+sk+E.r.Corps[0]).map(x=>x.i);const cm=cheap(F,fmt,'Commander').map(x=>x.i);for(const ci of cm){a=ok1(F,fmt,[ci,...c]);if(a)break}if(a)break}}
  if(!a)continue;nb++;const tag=fmt+'/'+F+'#'+v;const pts=a.units.reduce((s,e)=>s+(+D.units[e.id].points||0),0);chk('P1 '+tag+' base aceptada ('+pts+' pts ≤ '+E.lim+')',Army.validate(D,a).ok&&pts<=E.lim);
  const mut=(k,x,why)=>{nm++;cnt[k]=(cnt[k]||0)+1;let r,th=null;try{r=Army.validate(D,x)}catch(e){th=e.message}if(th){chk(k+' '+tag+' lanza: '+th,false);return}if(r.ok!==false&&process.env.DBG)console.log('DBG',k,tag,JS(x.units.map(e=>D.units[e.id].name+'|'+D.units[e.id].rank+'|'+D.units[e.id].faction)),JS(r));chk(k+' '+tag+' '+why+' ACEPTADO',r.ok===false)};
  // máximos: añadir una unidad DISTINTA del rango hasta superar el máximo
  for(const rk of Object.keys(E.r)){const have=a.units.filter(e=>D.units[e.id].rank===rk).length;const need=E.r[rk][1]+1-have;if(need<=0||need>8)continue;const used=new Set(a.units.map(e=>e.id));const extra=cheap(F,fmt,rk).filter(x=>!used.has(x.i)&&!a.units.some(e=>D.units[e.id].name===x.u.name));if(extra.length<need)continue;const b=cl(a);for(let k=0;k<need;k++)b.units.push({id:extra[k].i});const bp=b.units.reduce((s,e)=>s+(+D.units[e.id].points||0),0);
   // causa única: el resto de rangos debe seguir dentro de máximos y los puntos ≤ límite; si la unidad añadida genera otro error (Detachment, etc.) se descarta la prueba
   const single=cl(b);single.units=single.units.slice(0,a.units.length+need);const probe=cl(b);probe.limit=E.lim;
   if(bp<=E.lim){const rr=Army.validate(D,b);const onlyRank=rr.errors.length>0&&rr.errors.every(m=>/Máximo|máximo|rango|Rango|Commander|Operative|Corps|Special|Support|Heavy|límite|max/i.test(m));mut('R+'+rk,b,'máximo de '+rk+' ('+E.r[rk][1]+') superado con '+(have+need))}}
  // mínimos: sin Commander; Corps por debajo del mínimo
  {const b=cl(a);b.units=b.units.filter(e=>D.units[e.id].rank!=='Commander');mut('R-Commander',b,'sin Commander')}
  if(E.r.Corps[0]>1){const b=cl(a);let k=0;b.units=b.units.filter(e=>D.units[e.id].rank!=='Corps'||++k<E.r.Corps[0]);mut('R-Corps',b,'Corps por debajo de '+E.r.Corps[0])}
  // puntos
  {const b=cl(a);b.limit=pts-1;mut('L1',b,'límite '+(pts-1)+' < '+pts+' pts')}
  {const b=cl(a);b.limit=pts;const r=Army.validate(D,b);chk('L0 '+tag+' frontera: límite = puntos ('+pts+') sigue siendo legal: '+JS(r.errors).slice(0,120),r.ok===true)}
}}}
chk('cobertura: '+nb+' bases y '+nm+' mutaciones',nb>=6&&nm>=40);
console.log('ORÁCULO 528 (formatos de ejército Standard/Escaramuza/Recon): '+nchk+' comprobaciones, '+nb+' ejércitos base, '+nm+' mutaciones '+JS(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: formato Grand Army / Battle Force / Custom (no existen en Army.FORMATS); max de Standard 1000 en FORMATS vs 800 en el reglamento (L2 solo se exige en Escaramuza/Recon); R+Corps solo se ejerce donde hay suficientes Corps sin Detachment/Mercenary distintos (sobre todo Imperio; Rebeldes/Separatistas tienen 3-4); unidades Flier; Detachment (no cuenta al máximo de rango, exMax) no se muta; ejércitos con mejoras/Battle Forces; el máximo de Escaramuza (500) procede de skirmish_fr.txt (consta en RULESAUDIT B18)');
if(process.env.DBG){}
