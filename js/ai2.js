// IA media/difícil: muestrea acciones candidatas de la política base, las simula con distintos dados y elige la mejor según una función
// de valor lineal (pesos W). Los pesos se aprenden: entrenamiento por autojuego (train.js) y ajuste en línea tras cada partida (learn).
(function(root){
const Engine=(typeof require!=='undefined')?require('./state.js'):root.Engine;
// 16 rasgos: los 13 de posición/material/misión + amenaza esperada (según el modelo del rival), presión/forzar decisiones del rival e iniciativa (carta de mando)
const DEF=[2,1,0.3,0,1,0,3,0,0,0,0,0,0,0,0,0];
// Cada nivel (easy/medium/hard) tiene su propio cerebro: pesos W (valor), tabla DEC de decisiones opcionales/clases de acción (victorias/partidas)
const BR={};let CUR='medium',W=DEF.slice(),DEC={};
const LEVELS=['easy','medium','hard'];
function brain(l){return BR[l]||(BR[l]={W:DEF.slice(),DEC:{}})}
function use(l){if(!l)l=CUR;CUR=l;const b=brain(l);W=b.W;DEC=b.DEC;return b}
use('medium');
const LS=()=>{try{return root.localStorage||null}catch(e){return null}};
function setW(w){brain(CUR).W=w.slice();W=brain(CUR).W}
function unitValue(D,u){const d=D.units[u.def],w=d.w||1,cap=u.minis.length*w;if(!cap||u.defeated)return 0;let rem=0;u.minis.forEach(m=>{if(!m.dead)rem+=w-(m.wounds||0)});return (d.points||0)*rem/cap}
function proj(D,S,p){// VP que se puntuarían si la ronda acabase ahora (sobre una copia)
 const S2=JSON.parse(JSON.stringify(S)),M=(typeof require!=='undefined')?require('./mission.js'):root.Mission;const b=S2.vp.slice();try{M.scoreEndPhase(D,S2,[])}catch(e){return 0}return ((S2.vp[p]-b[p])-(S2.vp[1-p]-b[1-p]))/6}
function feats(D,S,p){const o=1-p;let mv=0,ov=0,ms=0,os=0,mt=0,ot=0,mp=0,op=0,tot=1;
 for(const id in S.units){const u=S.units[id];if(u.cardTok)continue;const val=unitValue(D,u),pts=D.units[u.def].points||0;tot+=pts;const own=u.owner===p;
  if(own)mv+=val;else ov+=val;const t=(u.tokens.aim||0)+(u.tokens.dodge||0)+(u.tokens.surge||0);const s=u.tokens.suppression||0;
  if(own){ms+=s;mt+=t;if(!u.defeated&&u.deployed&&!u.activated)mp++}else{os+=s;ot+=t;if(!u.defeated&&u.deployed&&!u.activated)op++}}
 const vp=S.vp||[0,0];
 // posición: distancia media al enemigo más cercano, enemigos a ≤6 de mis unidades (menos los míos a ≤6 de los suyos), unidades trabadas, ventaja numérica
 let dm=0,dn=0,near=0,nearE=0,eng=0,ml=0,ol=0;const pos=(u)=>{const m=u.minis.find(x=>!x.dead&&x.x!==null&&x.x!==undefined);return m||null};
 for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;if(u.owner===p)ml++;else ol++}
 for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m=pos(u);if(!m)continue;let best=99;
  for(const jd in S.units){const e=S.units[jd];if(e.owner===u.owner||e.defeated||!e.deployed)continue;const q=pos(e);if(!q)continue;const d=Math.hypot(m.x-q.x,m.y-q.y);if(d<best)best=d}
  if(best<99){if(u.owner===p){dm+=Math.min(best,24)/24;dn++;if(best<=6)near++;if(best<=1.2)eng++}else if(best<=6)nearE++}}
 // objetivos de misión: cercanía media de mis unidades a los POI frente a las enemigas y POI en disputa por cada bando (defender / atacar objetivos, tomar posiciones)
 let pd_=0,cm=0,ce=0;if(S.mission&&S.mission.poi){const M=(typeof require!=='undefined')?require('./mission.js'):root.Mission;const ps=S.mission.poi.filter(q=>!q.destroyed);
  if(ps.length){let sm=0,se=0,nm=0,ne=0;for(const q of ps){let bm=24,be=24;for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m=pos(u);if(!m)continue;const d=Math.min(24,Math.hypot(m.x-q.x,m.y-q.y));if(u.owner===p){if(d<bm)bm=d}else if(d<be)be=d}sm+=bm;se+=be;
    try{const c=M.contesting(D,S,q);if(c[p].length)cm++;if(c[o].length)ce++}catch(e){}}
   pd_=(se-sm)/(24*ps.length);cm/=ps.length;ce/=ps.length}}
 // anticipación: exposición a las acciones esperadas del rival (modelo de su agresividad) y presión que yo ejerzo sobre sus decisiones
 let expM=0,expT=0,frM=0,frT=0;const ag=oppAggr(S,o);
 {const L=[];for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed||u.cardTok)continue;const m=pos(u);if(m)L.push([u,m,unitValue(D,u)])}
  for(const [u,m,v] of L)for(const [e,q,ve] of L){if(u.owner===e.owner)continue;const d=Math.hypot(m.x-q.x,m.y-q.y);const w=d<=6?1:d<=12?0.5:0;if(!w)continue;if(u.owner===p)expM+=ve*w;else expT+=ve*w}
  for(const [u,m] of L){const sup=(u.tokens&&u.tokens.suppression)||0;let eg=false;for(const [e,q] of L){if(e.owner!==u.owner&&Math.hypot(m.x-q.x,m.y-q.y)<=1.3){eg=true;break}}if(sup>0||eg){if(u.owner===p)frM++;else frT++}}}
 return [(mv-ov)/tot*2,(vp[p]-vp[o])/12,(os-ms)/10,(mt-ot)/10,(mv-ov)/tot,(mp-op)/10,S.mission?proj(D,S,p):0,dn?dm/dn:0,(near-nearE)/6,eng/4,(ml-ol)/6,pd_,cm-ce,(expT*0.5-ag*expM)/(tot*3),(frT-frM)/6,0]}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function mulberry(seed){let t=seed>>>0;return()=>{t=(t+0x6D2B79F5)>>>0;let x=Math.imul(t^(t>>>15),t|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296}}
function pickOk(S,p){if(S.pend&&S.pend.length)return false;if(S.phase==='activation'&&S.turn===p&&((S.sub==='acting'&&!S.cur.needRally)||S.sub==='choose'||S.sub==='drawn'))return true;
 if(S.phase==='command'&&S.sub==='select'&&S.players[p].played===null)return true;if(S.phase==='command'&&S.sub==='issue'&&S.turn===p)return true;return false}
// ---- Modelo del rival (el humano u otra IA): frecuencias de lo que hace por contexto. Se alimenta con observe() ANTES de cada acción suya, persiste entre partidas
// (con olvido para adaptarse a su cambio de estilo) y la partida en curso pesa más (OPPg). Sirve para anticipar: agresividad (amenaza), cartas de mando (iniciativa) y qué clase de acción hará.
let OPP={},OPPg={};
const OCL=['atk','adv','away','ret','hold','card','end'];
function foeDist(S,owner,x,y){let b=99;for(const id in S.units){const e=S.units[id];if(e.owner===owner||e.defeated||!e.deployed||e.cardTok)continue;const m=e.minis.find(q=>!q.dead&&q.x!==null&&q.x!==undefined);if(m){const d=Math.hypot(m.x-x,m.y-y);if(d<b)b=d}}return b}
// clase de una acción (para el modelo del rival y la política aprendida): atk, adv (acercarse), chg (cargar), away (alejarse), ret (retirada), hold (apuntar/esquivar/standby/recuperar), card, end, obj (hacia objetivo)
function actClass(D,S,a){const c=actClass0(D,S,a);if(!c)return c;if(a&&a.tl&&c==='atk')return c+':'+a.tl;if(a&&a.v)return c+':'+a.v;return c}
function actClass0(D,S,a){if(!a)return null;switch(a.t){case'attack':return'atk';case'aim':case'dodge':case'standby':case'recover':return'hold';case'ucard':case'card':case'smoke':case'graffiti':case'loseIncog':return'card';case'endActivation':return'end';
 case'move':{if(a.withdraw)return'ret';if(a.pivot)return'hold';const u=S.units[a.uid];if(!u||!u.deployed)return null;const m=u.minis.find(q=>!q.dead&&q.x!==null&&q.x!==undefined);if(!m||!a.pos)return'adv';const i=u.minis.indexOf(m),q=a.pos[i]||a.pos[0];
  const d0=foeDist(S,u.owner,m.x,m.y),d1=foeDist(S,u.owner,q.x,q.y);if(d1>=99)return'adv';
  if(S.mission&&S.mission.poi){let bo=99,bn=99;for(const o of S.mission.poi){if(o.destroyed)continue;bo=Math.min(bo,Math.hypot(m.x-o.x,m.y-o.y));bn=Math.min(bn,Math.hypot(q.x-o.x,q.y-o.y))}if(bo<99&&bo-bn>1.2&&d0-d1<=bo-bn)return'obj'}
  if(d1<=2.2&&d0>d1)return'chg';return d0-d1>0.75?'adv':d1-d0>0.75?'away':'hold'}
 default:return null}}
function oppCtx(S){return ctxOf(S,{})}
function observe(D,S,a,p){try{if(!a||a.p===undefined)return;const t=a.t;
 if(t==='selectCard'&&D.commands[a.card]){const k='pip|r'+(S.round||1)+'|'+(D.commands[a.card].pip||0);OPP[k]=(OPP[k]||0)+1;OPPg[k]=(OPPg[k]||0)+1;return}
 const k=actClass(D,S,a);if(!k)return;const c=oppCtx(S);for(const id of[c+'|'+k,'*|'+k]){OPP[id]=(OPP[id]||0)+1;OPPg[id]=(OPPg[id]||0)+1}}catch(e){}}
function oppProb(c,k){let tot=0;const w=i=>(OPP[i]||0)+3*(OPPg[i]||0);for(const q of OCL)tot+=w(c+'|'+q);return (w(c+'|'+k)+0.5)/(tot+0.5*OCL.length)}
function oppAggr(S,o){const c='*';return oppProb(c,'atk')+oppProb(c,'adv')+oppProb(c,'chg')*0}
// probabilidad de que la carta de mando del rival tenga más pips que la mía (voy primero): iniciativa esperada
function initFeat(D,S,p,card){const pip=D.commands[card]&&D.commands[card].pip||0,rb='pip|r'+(S.round||1)+'|';let tot=0,lo=0,eq=0;for(let q=1;q<=4;q++){const n=(OPP[rb+q]||0)+3*(OPPg[rb+q]||0)+0.25;tot+=n;if(q>pip)lo+=n;else if(q===pip)eq+=n}
 return (lo+eq*0.5)/tot-0.5}
function startGame(){OPPg={}}
function endGameOpp(){for(const k in OPP){OPP[k]*=0.92;if(OPP[k]<0.05)delete OPP[k]}for(const k in OPPg)OPP[k]=(OPP[k]||0)+OPPg[k]*0.5;OPPg={}}
// ---- política aprendida por clases: DEC['cls|contexto|clase'] = [victorias, partidas] ----
const DREC=[[],[]];
let SIL=false;function recDec(p,level,...keys){if(SIL)return;for(const k of keys)DREC[p].push({l:level,k})}
function priorOf(level,ctx,k,tot){use(level);return optScore('cls',k,ctx,tot)-0.5}
function pick(D,S,p,level,r,easy,enumFn){
 if(!pickOk(S,p))return null;use(level);
 const acting=S.sub==='acting';{const cu=acting&&S.cur&&S.units[S.cur.uid];if(cu&&!cu.deployed&&!cu.defeated){SIL=true;let dp=null;try{dp=easy(D,S,p,r)}finally{SIL=false}if(dp&&dp.t==='move')return dp}} // el despliegue de una unidad no es una decisión opcional: la IA aprendida no puede elegir terminar la activación sin desplegar
 const K=level==='hard'?14:7,N=level==='hard'?5:3;const seen=new Map();
 SIL=true;try{for(let i=0;i<K;i++){const a=easy(D,S,p,mulberry((S.rng^(i*2654435761))>>>0));if(a)seen.set(JSON.stringify(a),a)}}finally{SIL=false}
 // candidatas sistemáticas (todas las clases de acción: ataque a cada objetivo, mover, cargar, retirarse, fichas, acciones de carta…); la elección la hace el valor aprendido
 if(enumFn){try{for(const a of enumFn(D,S,p,mulberry((S.rng^0x9e3779b9)>>>0)))seen.set(JSON.stringify(a),a)}catch(e){}}
 if(acting)seen.set(JSON.stringify({t:'endActivation',p}),{t:'endActivation',p});
 if(!seen.size)return null;
 const ctx=ctxOf(S,{});let ctot=1;{const ks=new Set(['atk','adv','chg','away','ret','hold','card','end','obj']);for(const a of seen.values()){const k=actClass(D,S,a);if(k)ks.add(k)}for(const k of ks){const e=DEC['cls|'+ctx+'|'+k];if(e)ctot+=e[1]}}
 const PB=level==='hard'?0.3:0.4;
 let best=null,bs=-1e9,bf=null;const scored=[];
 for(const a of seen.values()){let s=0,n=0,F=null;
  for(let j=0;j<N;j++){const S2=JSON.parse(JSON.stringify(S));S2.rng=(S.rng^((j+1)*40503))>>>0;const R=Engine.apply(D,S2,a);if(R.error)break;
   const f=feats(D,R.state,p);if(a.t==='selectCard')f[15]=initFeat(D,S,p,a.card);s+=dot(W,f);n++;F=F?F.map((x,i)=>x+f[i]):f;if(a.t==='endActivation'||!acting)break}
  if(!n)continue;s/=n;if(a.t==='endActivation')s-=0.02;
  const ck=actClass(D,S,a);if(ck)s+=PB*priorOf(level,ctx,ck,ctot);
  const fa=F.map(x=>x/n);scored.push({a,s,f:fa});if(s>bs){bs=s;best=a;bf=fa}}
 // Nivel difícil: mirada de 2 pasos dentro de la activación (mover y luego cargar/atacar, apuntar y luego disparar…) para las 3 mejores candidatas
 if(level==='hard'&&acting&&enumFn&&scored.length>1){scored.sort((x,y)=>y.s-x.s);let best2=null,b2=-1e9,f2=null;
  for(const c of scored.slice(0,3)){let top=c.s,tf=c.f;const S2=JSON.parse(JSON.stringify(S));S2.rng=(S.rng^40503)>>>0;const R=Engine.apply(D,S2,c.a);
   if(!R.error&&R.state.sub==='acting'&&R.state.turn===p&&R.state.cur&&R.state.cur.actions>0&&!(R.state.pend&&R.state.pend.length)&&c.a.t!=='endActivation'){
    let nx=[];try{nx=enumFn(D,R.state,p,mulberry((S.rng^0x51ed27)>>>0))}catch(e){}
    for(const b of nx.slice(0,24)){const S3=JSON.parse(JSON.stringify(R.state));S3.rng=(S.rng^81006)>>>0;const R3=Engine.apply(D,S3,b);if(R3.error)continue;const f=feats(D,R3.state,p),sc=dot(W,f);if(sc>top){top=sc;tf=f}}}
   if(top>b2){b2=top;best2=c.a;f2=tf}}
  if(best2){best=best2;bf=f2}}
 // Elección ESTOCÁSTICA por valor aprendido (softmax): las opciones casi igual de buenas no se eligen siempre igual; la preferencia sale de la política aprendida (pesos W + tabla de decisiones), no de una regla fija
 if(scored.length>1&&!(pick.EXPLORE>0)){const T=level==='hard'?0.03:0.06;let top=-1e9,top0=null;for(const c of scored)if(c.s>top){top=c.s;top0=c}
  let tot=0;const wgt=scored.map(c=>{const w=Math.exp((c.s-top)/T);tot+=w;return w});let x=r()*tot,ch=top0;for(let i=0;i<scored.length;i++){x-=wgt[i];if(x<=0){ch=scored[i];break}}
  if(!(level==='hard'&&ch===top0&&best)){best=ch.a;bf=ch.f}}
 // exploración de entrenamiento (autojuego): a veces la 2.ª/3.ª mejor, para que el aprendizaje vea alternativas; en partidas reales EXPLORE=0
 if(pick.EXPLORE>0&&scored.length>1&&r()<pick.EXPLORE){scored.sort((x,y)=>y.s-x.s);const c=scored[Math.min(scored.length-1,1+Math.floor(r()*Math.min(2,scored.length-1)))];best=c.a;bf=c.f}
 if(best){pick.rec.push({p,l:level,f:bf});const ck=actClass(D,S,best);if(ck)recDec(p,level,'cls|'+ck,'cls|'+ctx+'|'+ck)}return best}
pick.rec=[];pick.EXPLORE=0;
// Aprendizaje en línea: regresión logística de la victoria sobre los rasgos vistos (cada jugador/nivel actualiza su propio cerebro)
function learnAll(winner,lr){lr=lr||0.05;const R=pick.rec;if(R.length){const cnt={};for(const e of R)cnt[e.p+e.l]=(cnt[e.p+e.l]||0)+1;
 for(const e of R){const b=brain(e.l),Wl=b.W,won=e.p===winner;const pr=1/(1+Math.exp(-dot(Wl,e.f)*3));const g=(won?1:0)-pr;for(let i=0;i<Wl.length;i++)Wl[i]+=lr*g*e.f[i]/cnt[e.p+e.l]*60+0.004*(DEF[i]-Wl[i])}}
 pick.rec=[];learnDec(winner);endGameOpp();use(CUR)}
function learn(won,lr){/* compat: A = jugador 1 en partidas contra humano */learnAll(won?1:0,lr)}
// ---- Decisiones OPCIONALES (usar o no una carta/mejora, atacar o no, etc.): la IA no las toma siempre ni nunca; las aprende ----
// Tabla DEC[clave]=[victorias,partidas] con clave «efecto|tipo|clase de opción» (los ids de unidad se normalizan). Selección: media con prior (1/2)
// + bono de exploración (UCB) y, según el nivel, una fracción de decisiones aleatorias. Tras cada partida se actualizan las opciones elegidas (Monte Carlo).
const EPS={easy:0.35,medium:0.12,hard:0.04};
function exportBrain(){const o={v:2,b:{},opp:OPP};for(const l of LEVELS){const b=brain(l);o.b[l]={W:b.W,DEC:b.DEC}}return o}
const fin=x=>typeof x==='number'&&isFinite(x);
// importBrain valida el contenido (el cerebro viene de localStorage o de otra versión): pesos = 16 números finitos; DEC = pares [n,m] finitos ≥0; OPP = números finitos ≥0. Lo que no cumpla se descarta (una IA con NaN/null elegiría acciones absurdas)
function cleanDec(d){const o={};for(const k in d){const e=d[k];if(Array.isArray(e)&&e.length===2&&fin(e[0])&&fin(e[1])&&e[0]>=0&&e[1]>=0)o[k]=[e[0],e[1]]}return o}
function importBrain(o,merge){if(!o||typeof o!=='object'||!o.b||typeof o.b!=='object')return;for(const l of LEVELS){const x=o.b[l];if(!x||typeof x!=='object')continue;const b=brain(l);if(Array.isArray(x.W)&&x.W.length===DEF.length&&x.W.every(fin))b.W=x.W.slice();if(x.DEC&&typeof x.DEC==='object'&&!Array.isArray(x.DEC))b.DEC=cleanDec(x.DEC)}if(o.opp&&typeof o.opp==='object'&&!Array.isArray(o.opp)&&!merge){const q={};for(const k in o.opp)if(fin(o.opp[k])&&o.opp[k]>=0)q[k]=o.opp[k];OPP=q}use(CUR)}
// carga: cerebro preentrenado por autojuego (AIBRAIN, incrustado en la app) y, encima, lo aprendido en este dispositivo (localStorage)
function loadAll(){try{if(root.AIBRAIN&&!loadAll.done){importBrain(root.AIBRAIN);loadAll.done=true}}catch(e){}const ls=LS();try{const s=ls&&JSON.parse(ls.getItem('legion_brain2'));if(s&&s.v===2)importBrain(s)}catch(e){}return true}
function saveAll(){const ls=LS();try{ls&&ls.setItem('legion_brain2',JSON.stringify(exportBrain()))}catch(e){}}
const loadDec=loadAll,loadW=loadAll,saveDec=saveAll,saveW=saveAll;
function setDec(d){brain(CUR).DEC=JSON.parse(JSON.stringify(d||{}));DEC=brain(CUR).DEC}
function optClass(S,o){if(o===true||o===false||o==null)return String(o);return String(o).replace(/\bu\d+\b/g,'U')}
// ans = respuesta por defecto del motor; devuelve la respuesta final (la clase de opción se elige aprendiendo; dentro de la clase se mantiene la elegida por defecto o la primera)
function ctxOf(S,pd){const rd=S.round||1,rb=rd<=2?'r1':rd<=4?'r2':'r3';let dm=99;try{const u=pd.uid&&S.units[pd.uid]||(S.cur&&S.units[S.cur.uid]);if(u&&u.minis){const m=u.minis.find(x=>!x.dead&&x.x!==null);if(m)for(const id in S.units){const e=S.units[id];if(e.owner===u.owner||e.defeated||!e.deployed)continue;for(const q of e.minis)if(!q.dead&&q.x!==null)dm=Math.min(dm,Math.hypot(q.x-m.x,q.y-m.y))}}}catch(e){}
 return rb+'|'+(dm<=3?'cerca':dm<=6?'medio':dm<99?'lejos':'-')}
// valor de una opción: media contextual suavizada hacia la media general de esa opción (prior 1/2) + bono de exploración
function optScore(base,c,ctx,tot){const g=DEC[base+'|'+c]||[0,0],x=DEC[base+'|'+ctx+'|'+c]||[0,0];const gm=(g[0]+1)/(g[1]+2);const m=(x[0]+2*gm)/(x[1]+2);return m+0.5*Math.sqrt(Math.log(tot+1)/(x[1]+1))}
function decide(S,pd,ans,level,r,p){use(level);const eps=(EPS[level]!==undefined?EPS[level]:0.1)+(pick.EXPLORE||0)*0.5;let ctx=ctxOf(S,pd);{const dd=pd.data||{};if(pd.eff==='atkAsk'&&(dd.hits!==undefined||dd.tokens!==undefined))ctx+='|h'+Math.min(dd.hits||0,4)+'c'+Math.min(dd.crits||0,2)+'t'+Math.min(dd.tokens||0,3)}
 if(pd.k==='choice'&&pd.opts&&pd.opts.length>=2){const base=String((pd.data&&pd.data.kind)||pd.eff||'?').replace(/\d+_?$/,'').replace(/\bu\d+\b/g,'U');const groups=new Map();
  for(const o of pd.opts){const c=optClass(S,o);if(!groups.has(c))groups.set(c,[]);groups.get(c).push(o)}
  if(groups.size<2)return ans;const keys=[...groups.keys()];let tot=1;for(const c of keys){const e=DEC[base+'|'+ctx+'|'+c];if(e)tot+=e[1]}
  let ch;if(r()<eps)ch=keys[Math.floor(r()*keys.length)];
  else{let bs=-1e9;for(const c of keys){const sc=optScore(base,c,ctx,tot);if(sc>bs){bs=sc;ch=c}}}
  recDec(p,level,base+'|'+ch,base+'|'+ctx+'|'+ch);const g=groups.get(ch);return {choice:(ans&&g.includes(ans.choice))?ans.choice:g[Math.floor(r()*g.length)]}}
 if(pd.k==='place'&&pd.optional){const base=pd.eff,tot=1+((DEC[base+'|'+ctx+'|place']||[0,1])[1])+((DEC[base+'|'+ctx+'|skip']||[0,1])[1]);
  let doPlace;if(r()<eps)doPlace=r()<0.5;else doPlace=optScore(base,'place',ctx,tot)>=optScore(base,'skip',ctx,tot);
  const c=doPlace?'place':'skip';recDec(p,level,base+'|'+c,base+'|'+ctx+'|'+c);return doPlace?(ans&&!ans.skip?ans:{skip:true}):{skip:true}}
 return ans}
// Elección de objetivos / destinos / unidades por simulación: genera candidatas (gen) y puntúa el estado resultante con los pesos W aprendidos (los mismos que usan atacar y moverse)
function refine(D,S,pd,ans,level,r,p,gen){use(level);
 const cands=[];const push=a=>{if(a&&!cands.some(c=>JSON.stringify(c)===JSON.stringify(a)))cands.push(a)};push(ans);
 if(pd.k==='choice'){const uo=pd.opts.filter(o=>S.units&&(S.units[o]||S.units[String(o).replace(/^[a-z]+:/i,'')]));if(uo.length<2||!ans||!uo.includes(ans.choice))return ans;for(const o of uo)push({choice:o})}
 else if(pd.k==='units'||pd.k==='place'){const K=level==='hard'?10:level==='medium'?5:3;for(let i=0;i<K;i++)push(gen(i))}
 else return ans;
 if(cands.length<2)return ans;
 if(r()<(EPS[level]||0.1)){return cands[Math.floor(r()*cands.length)]}
 let best=ans,bs=-1e9,bf=null;
 for(const a of cands){const S2=JSON.parse(JSON.stringify(S));let R;try{R=Engine.apply(window_D(D),S2,Object.assign({t:'decide',p},a))}catch(e){continue}if(!R||R.error)continue;
  const f=feats(D,R.state,p);const sc=dot(W,f);if(sc>bs){bs=sc;best=a;bf=f}}
 if(bf)pick.rec.push({p,l:level,f:bf});return best}

// ---- Ayudas de decisión aprendida para la política base: elige una clase / elemento por la tabla DEC (UCB + exploración según el nivel); nunca fija
function clsPick(S,p,level,r,base,classes){use(level);if(classes.length<2)return classes[0];const ctx=ctxOf(S,{}),eps=(EPS[level]!==undefined?EPS[level]:0.1)+(pick.EXPLORE||0)*0.5;
 let tot=1;for(const c of classes){const e=DEC[base+'|'+ctx+'|'+c];if(e)tot+=e[1]}let ch;
 if(r()<eps)ch=classes[Math.floor(r()*classes.length)];else{let bs=-1e9;for(const c of classes){const sc=optScore(base,c,ctx,tot);if(sc>bs){bs=sc;ch=c}}}
 recDec(p,level,base+'|'+ch,base+'|'+ctx+'|'+ch);return ch}
function itemPick(S,p,level,r,base,items,label){if(items.length<2)return items[0];const groups=new Map();for(const it of items){const c=label(it);if(!groups.has(c))groups.set(c,[]);groups.get(c).push(it)}
 const ch=clsPick(S,p,level,r,base,[...groups.keys()]);const g=groups.get(ch);return g[Math.floor(r()*g.length)]}
// Rasgos del ejército (Custom Clone Battalion): elección aprendida (sin registrar aún; play.js registra tras resetDec). Devuelve {ch,keys}
function traitPick(level,r,base,classes){use(level);const S0={round:1,units:{}};if(classes.length<2)return {ch:classes[0],keys:[]};const ctx=ctxOf(S0,{}),eps=(EPS[level]!==undefined?EPS[level]:0.1)+(pick.EXPLORE||0)*0.5;
 let tot=1;for(const c of classes){const e=DEC[base+'|'+ctx+'|'+c];if(e)tot+=e[1]}let ch;
 if(r()<eps)ch=classes[Math.floor(r()*classes.length)];else{let bs=-1e9;for(const c of classes){const sc=optScore(base,c,ctx,tot);if(sc>bs){bs=sc;ch=c}}}
 return {ch,keys:[base+'|'+ch,base+'|'+ctx+'|'+ch]}}
function recTrait(p,level,keys){recDec(p,level,...keys)}
const window_D=D=>D;
function learnDec(winner){const seen=new Set();for(const p of[0,1]){for(const e of DREC[p]){const id=p+'|'+e.l+'|'+e.k;if(seen.has(id))continue;seen.add(id);const D_=brain(e.l).DEC,x=D_[e.k]||(D_[e.k]=[0,0]);x[1]++;if(winner===p)x[0]++}DREC[p]=[]}}
function resetDec(){DREC[0]=[];DREC[1]=[]}
const API={traitPick,recTrait,clsPick,itemPick,refine,ctxOf,decide,learnDec,learnAll,loadDec,saveDec,loadAll,saveAll,setDec,resetDec,observe,startGame,endGameOpp,exportBrain,importBrain,use,brain,actClass,oppProb,oppAggr,LEVELS,get DEC(){return DEC},get OPP(){return OPP},pick,learn,feats,loadW,saveW,setW,get W(){return W},DEF};
if(typeof module!=='undefined')module.exports=API;else root.AI2=API;
})(this);
