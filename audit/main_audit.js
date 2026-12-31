// Autojuego IA vs IA de la partida principal + árbitro independiente (oráculo) frase a frase del reglamento (SWQ 12.01.2026).
// Uso: node audit/main_audit.js [partidas] [semilla] [--learn]   → escribe audit/main_audit_report.json
const fs=require('fs'),path=require('path');
const D=require('../data/data.json'),E=require('../js/state.js'),AI=require('../js/ai.js'),A2=require('../js/ai2.js'),B=require('../js/builder.js');
const N=+process.argv[2]||50,SEED=+process.argv[3]||1,LEARN=process.argv.includes('--learn');
const BRAINF=path.join(__dirname,'../data/ai_brain.json');
try{A2.importBrain(JSON.parse(fs.readFileSync(BRAINF,'utf8')))}catch(e){}
const NOISE={},MISS={};let CHAIN=false;let AB=null,ATKR=0,ATKSKIP=0,ATKCHK=0;const DSTAT={};const PERF={n:0,sum:0,max:{ms:0},over2s:0};const V={};let CURG=-1;const viol=(id,msg)=>{const v=V[id]||(V[id]={n:0,ej:null,gs:[]});v.n++;if(v.gs.length<6&&!v.gs.includes(CURG))v.gs.push(CURG);if(!v.ej)v.ej=msg};
const RULE={
 ERRAI:'Contrato IA↔motor: toda acción elegida por la IA es legal para el motor (sin error ni excepción)',
 STUCK:'La partida avanza hasta el final (no se atasca)',
 ROUNDS:'Fin de la Fase Final: tras la 5.ª ronda termina la partida (p.39); la ronda sube de 1 en 1',
 ACT1:'Una unidad se activa como mucho una vez por ronda (p.17-20)',
 ENDTOK:'Remove Tokens (p.39): se quitan Aim, Dodge, Observation, Surge y Standby y luego 1 Supresión por unidad',
 TOK:'Fichas: enteros ≥0',
 VP:'Los PV no disminuyen y nunca son negativos (p.39 Score Victory Points)',
 MOVE:'Standard Move (p.25): el líder acaba en contacto con la Herramienta de Movimiento (≤ herramienta + peana); Climb Speed 1 (p.28)',
 BOARD:'Leaving the Battlefield (p.25): ninguna peana termina un movimiento fuera del campo de batalla',
 WOUND:'Heridas: nº de miniaturas ≤ plantilla; unidad derrotada sin miniaturas activas; heridas ≥0',
 COHES:'Cohesión (p.24): al acabar una acción cada miniatura está a ≤ Range 1 (6") del líder (aprox. por distancia entre centros + peanas)',
 PANIC:'Pánico (p.24): una unidad con Supresión ≥ doble de su Coraje no hace acciones',
 DICE:'Dados (p.6, componentes físicos): distribución de caras de los 3 dados de ataque (8 caras) y 2 de defensa (6 caras)',
 ATK:'Resolución de ataque (p.33-35): Heridas = max(0, Impactos+Críticos − Bloqueos), Bloqueos − Pierce, Cobertura/Esquiva/Armor sólo restan, Armor X ≤ X; las caras tiradas siguen la distribución del dado',
 END:'Fin de partida (p.39-40): termina al final de una ronda si un jugador tiene 12 o más PV y más que el rival, o tras la ronda 5; gana quien tenga más PV, y en empate quien haya perdido menos puntos de unidades; si no, empate',
 PRIO:'Prioridad (p.22): el jugador con menos pips elige quién tiene prioridad; si uno no pudo jugar carta, el otro tiene prioridad automática',
 MISSV:'Puntuación de misión (texto de la carta): las 10 misiones estándar y 7 Turning Points se recalculan de forma independiente desde las posiciones y se comparan con los PV que otorga el motor',
 VPSRC:'Todo PV ganado está anunciado por un evento vp (ningún PV oculto) y los PV se puntúan en la Fase Final de ronda ≥2 o por efectos de misión/carta',
 DEAD:'Una unidad derrotada no actúa',
 DEPLOY:'Tras el despliegue todas las unidades no derrotadas están desplegadas con posición finita',
 NAN:'Posiciones y fichas finitas',
 SLOW:'Rendimiento: una partida IA vs IA completa no excede el presupuesto de tiempo (la IA no se queda calculando)',
 ALT:'Turnos alternos (p.23): un jugador no activa dos veces seguidas mientras el rival tenga unidades sin activar, salvo que el rival pase'
};
const TOOL=[75,125,175].map(mm=>mm/25.4);
const hasCache=u=>(u.upgrades||[]).some(x=>D.upgrades&&D.upgrades[x]&&/(^|\s)Cache:/.test(D.upgrades[x].txt||''));
const fin=x=>typeof x==='number'&&isFinite(x);
function checkState(S,tag){
 for(const id in S.units){const u=S.units[id];const T=u.tokens||{};
  for(const k in T){if(!Number.isInteger(T[k])||T[k]<0)viol('TOK',tag+' '+id+' '+k+'='+T[k])}
  for(const m of u.minis||[]){if(m.x!==null&&m.x!==undefined&&(!fin(m.x)||!fin(m.y)))viol('NAN',tag+' '+id);if(m.wounds<0)viol('WOUND',tag+' '+id+' wounds '+m.wounds)}
  }
 for(const v of S.vp||[])if(!(v>=0))viol('VP',tag+' vp '+S.vp)}
const R_mission=S=>S.mission&&S.mission.name;
function game(g){
 const r=AI.mk(SEED*100003+g*977);const facs=['Empire','Rebel','Republic','Separatist'];
 const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];const lvs=(process.env.LEVELS||'easy,medium').split(',');const lv=[lvs[g%3],lvs[(g>>1)%3]];
 const mk=f=>{const a=B.gen(D,f,'standard',0,r);return {faction:f,traitRec:null,bf:null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),hand:AI.buildHand(D,f,r,a.units.map(e=>e.id)),pcards:[],assets:[]}};
 let sp;try{sp=[mk(fa),mk(fb)]}catch(e){viol('ERRAI','gen '+fa+'/'+fb+' '+e.message);return null}
 let S=E.newGame(D,sp,SEED*1000+g,{mission:(process.env.MISSIONS?process.env.MISSIONS.split(';')[g%process.env.MISSIONS.split(';').length]:true),secondary:true});A2.startGame();if(S.mission){const mn=S.mission.name;(MISS[mn]=MISS[mn]||{games:0,vp:0}).games++}
 const T0=Date.now();const rr=[AI.mk(g*31+1),AI.mk(g*31+2)];const HIST=[];let n=0,lastRound=S.round,actRound={},lastAct=null,vpPrev=(S.vp||[0,0]).slice();
 while(S.phase!=='over'&&n++<9000&&S.round<=(+process.env.MAXROUND||99)){
  if(Date.now()-T0>(+process.env.GAME_MS||90000)){viol('SLOW','partida '+g+' >'+(Date.now()-T0)+' ms en el paso '+n+' (ronda '+S.round+', '+fa+' vs '+fb+', IA '+lv.join('/')+')');return null}
  let a=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const tc=Date.now();try{a=AI.choose(D,S,p,lv[p],rr[p])}catch(e){viol('ERRAI','choose '+e.message);return null}if(a){pp=p;const dt=Date.now()-tc;if(dt>20000&&process.env.DUMPSLOW){fs.writeFileSync("/tmp/slow_state.json",JSON.stringify({S,p,lv:lv[p],a}))}PERF.n++;PERF.sum+=dt;if(dt>PERF.max.ms)PERF.max={ms:dt,lv:lv[p],t:a.t,sub:S.sub,round:S.round,units:Object.keys(S.units).length};if(dt>2000)PERF.over2s++;break}}
  if(!a){viol('STUCK',S.phase+'/'+S.sub+' g'+g);return {S,n}}
  if(process.env.TRACE&&(g===1))console.error(' n',n,S.phase,S.sub,S.round,JSON.stringify(a).slice(0,120));
  if(process.env.PROBE&&a.t==='endActivation'&&S.cur&&S.units[S.cur.uid]&&!S.units[S.cur.uid].deployed&&S.cur.uid===process.env.PROBE&&!global.__probed){global.__probed=1;const errs={};let okc=0;const U0=S.units[S.cur.uid];const nm=U0.minis.length;for(let x=0.5;x<72;x+=1.5)for(let y=0.5;y<36;y+=1.5)for(const ang of[0,Math.PI/2,Math.PI,-Math.PI/2])for(const sp of[1,2,3]){const C=JSON.parse(JSON.stringify(S));const pos=U0.minis.map((m,i)=>({x:x+i*0.1,y,ang}));const r2=E.apply(D,C,{t:'move',p:a.p,uid:S.cur.uid,speed:sp,pos});if(r2.error)errs[r2.error]=(errs[r2.error]||0)+1;else{okc++;const kk='sp'+sp+' ang'+ang.toFixed(2);errs['OK '+kk]=(errs['OK '+kk]||0)+1}}console.error('PROBE',D.units[U0.def].name,'ok',okc,JSON.stringify(Object.entries(errs).sort((p,q)=>q[1]-p[1]).slice(0,14)),'defspeed',D.units[U0.def].speed,'terr',S.mission&&S.mission.name,'cur',JSON.stringify(S.cur).slice(0,200))}
  HIST.push(S.turn+':'+a.t+(a.uid?'/'+a.uid:'')+':'+S.sub);if(HIST.length>12)HIST.shift();
  A2.observe(D,S,a,pp);
  const pre={round:S.round,units:{}};for(const id in S.units){const u=S.units[id];pre.units[id]={def:u.def,defeated:u.defeated,tokens:Object.assign({},u.tokens),minis:[u.minis[0]?{x:u.minis[0].x,y:u.minis[0].y}:null]}}
  // oráculos previos
  if(a.t==='activate'){const U=S.units[a.uid];if(U.defeated)viol('DEAD','activa derrotada '+a.uid);const k=S.round+':'+a.uid;actRound[k]=(actRound[k]||0)+1;const lim=((D.units[U.def].kw||[]).concat(U.kwAdd||[])).some(x=>/^Unstoppable$/i.test(x))?2:1;if(actRound[k]>lim)viol('ACT1','activación repetida '+a.uid+' ronda '+S.round+(process.env.DBG?' '+JSON.stringify({u:U.order,act:U.activated,hist:HIST.slice(-8)}):''));
   const opp=Object.values(S.units).filter(x=>x.owner!==a.p&&!x.defeated&&x.deployed&&!x.activated&&(x.order||S.players[1-a.p].pool.length>0)); /* sin ficha de Orden y con la Reserva vacía no puede activarse (p. ej. el Heavy cuyas fichas gastó otro Heavy con Unstoppable, FAQ: la ficha extra es de Rango y la unidad elegida la decide su jugador) */
   if(lastAct&&lastAct.p===a.p&&lastAct.round===S.round&&opp.length&&!S.passed[1-a.p]&&!S.forced)viol('ALT','jugador '+a.p+' activa dos veces seguidas con rival con '+opp.length+' unidades sin activar (ronda '+S.round+') '+(process.env.DBG?JSON.stringify({opp:opp.map(x=>({o:x.order,act:x.activated,def:D.units[x.def].name,rank:D.units[x.def].rank})),pool:S.players[1-a.p].pool,pass:S.passed,cur:S.cur,hist:HIST.slice(-6)}):''));lastAct={p:a.p,round:S.round}}
  if(['move','attack','aim','dodge','standby'].includes(a.t)&&a.uid&&S.units[a.uid]&&!S.units[a.uid].defeated){const u=S.units[a.uid],dd=D.units[u.def],c=dd.courage;
   if(typeof c==='number'&&c>0&&(u.tokens.suppression||0)>=2*c&&S.sub==='acting'){const lm=u.minis.find(m=>!m.dead&&m.x!=null);const hi=S.players[u.owner].units.some(id=>{if(id===a.uid)return false;const o=S.units[id],od=D.units[o.def];if(o.defeated||!o.deployed||!/Commander|Operative/.test(od.rank||''))return false;const om=o.minis.find(m=>!m.dead&&m.x!=null);const G_=require('../js/geometry.js');return lm&&om&&G_.gap(G_.baseShape(G_.baseKey(dd),lm.x,lm.y,lm.ang),G_.baseShape(G_.baseKey(od),om.x,om.y,om.ang))<=((o.upgrades||[]).some(x=>D.upgrades&&D.upgrades[x]&&D.upgrades[x].name==='Inspiring Presence')?24.001:18.001)&&(od.courage===null||od.courage===undefined||od.courage>c)});
    if(!hi&&!(dd.kw||[]).some(k=>/^Dauntless$|^Compel/.test(k))&&!S.cur.free&&!(u.kwAdd||[]).length)viol('PANIC',D.units[u.def].name+' supresión '+u.tokens.suppression+' coraje '+c+' hace '+a.t+' ups='+JSON.stringify((u.upgrades||[]).map(x=>D.upgrades&&D.upgrades[x]?D.upgrades[x].name:x)))}}
  let res;try{res=E.apply(D,S,a)}catch(e){viol('ERRAI','EXC '+a.t+' '+e.message+' '+(e.stack||'').split('\n')[1]);return {S,n}}
  if(res.error){viol('ERRAI',a.t+': '+res.error+(a.t==='decide'&&S.pend&&S.pend[0]?' eff='+S.pend[0].eff+' ans='+JSON.stringify(a.ans||a).slice(0,160):''));const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)return {S,n};S=r2.state;continue}
  if(process.env.TRA&&g===+process.env.TRG&&a.uid===process.env.TRA)console.error('A',n,a.t,S.sub,S.round,JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(0,8)));
  S=res.state;if(process.env.TRU){const t=S.units[process.env.TRU];if(t&&JSON.stringify([t.deployed,t.defeated,t.order,t.activated])!==global.__lt){global.__lt=JSON.stringify([t.deployed,t.defeated,t.order,t.activated]);console.error('n',n,a.t,a.uid||'',JSON.stringify([t.deployed,t.defeated,t.order,t.activated]),'r',S.round,S.phase,S.sub,JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(0,10)))}}
  for(const e of res.events||[])if(e&&e.t==='pass'&&lastAct&&e.p!==lastAct.p)lastAct=null;
  if(['move','endActivation','attack'].includes(a.t)&&a.uid!==undefined)for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const L=u.minis.find(m=>!m.dead&&m.x!=null);if(!L)continue;const dd=D.units[u.def],bs=(dd.size==='small'?1.2:dd.size==='medium'?2:4)+2;
   for(const m of u.minis)if(m!==L&&!m.dead&&m.x!=null&&Math.hypot(m.x-L.x,m.y-L.y)>6+bs+2.5&&!(S.pend&&S.pend.length)){viol('COHES',dd.name+' mini a '+Math.hypot(m.x-L.x,m.y-L.y).toFixed(1)+' del líder tras '+a.t+' ev='+JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(0,8)));break}}
  for(const e of res.events||[]){if(!e)continue;if(e.t==='roll'){AB=[];ATKR++;if(e.col)e.col.forEach((c,i)=>{const t=(DSTAT[c]=DSTAT[c]||{n:0,f:{}});t.n++;t.f[e.dice[i]]=(t.f[e.dice[i]]||0)+1})}
   if(AB){AB.push(e);if(e.t==='atkSum'){const ok=new Set(['lethal','guardian','upfx','kwtok','charge','deflect','down','freeAttack','backup','shield','atkAsk','observation','standby','defeated','cloneTok','roll','afterSurge','cover','coverCancel','dodge','armor','defense','atkSum']);const buf=AB;AB=null;
    if(!buf.every(x=>ok.has(x.t))){ATKSKIP++;{const sg=buf.map(x=>x.t).join('>');NOISE[sg]=(NOISE[sg]||0)+1}continue}ATKCHK++;
    const af=buf.find(x=>x.t==='afterSurge'),df=buf.filter(x=>x.t==='defense').pop(),sum=e;
    if(sum.wounds!==Math.max(0,sum.hits+sum.crits-sum.blocks))viol('ATK','Heridas '+sum.wounds+' != max(0,'+sum.hits+'+'+sum.crits+'-'+sum.blocks+')');
    if(df){const raw=df.dice.filter(f=>f==='block').length;if(sum.blocks!==Math.max(0,raw-sum.pierce))viol('ATK','Bloqueos '+sum.blocks+' != '+raw+' bloqueos tirados − Pierce '+sum.pierce)}
    if(af){const cc=buf.filter(x=>x.t==='coverCancel').reduce((t,x)=>t+x.n,0),dg=buf.filter(x=>x.t==='dodge').reduce((t,x)=>t+x.n,0),ar=buf.filter(x=>x.t==='armor').reduce((t,x)=>t+x.cut,0)+buf.filter(x=>x.t==='backup'||x.t==='shield'||x.t==='guardian').reduce((t,x)=>t+x.n,0)+buf.filter(x=>x.t==='upfx'&&/anula \d+ (impacto|cr)/.test(x.txt||'')).reduce((t,x)=>t+ +/anula (\d+)/.exec(x.txt)[1],0);const lt=buf.filter(x=>x.t==='lethal').reduce((t,x)=>t+x.n,0);if(sum.pierce<lt-(/^Impervious$/.test((D.units[S.units[sum.def].def].kw||[]).join('|'))||(D.units[S.units[sum.def].def].kw||[]).some(k=>/^Impervious$|^Immune: (Melee )?Pierce|^Duelist/.test(k))?9:0))viol('ATK','Pierce '+sum.pierce+' < Lethal '+lt);for(const g of buf.filter(x=>x.t==='guardian'))if(g.wounds>g.n||g.wounds!==g.dice.filter(f=>f==='blank').length)viol('ATK','Guardian: '+g.wounds+' heridas con dados '+g.dice.join(',')+' (n='+g.n+')');const bk=buf.filter(x=>x.t==='backup').reduce((t,x)=>t+x.n,0);if(bk>2)viol('ATK','Backup quita '+bk+' > 2');
     if(sum.hits+sum.crits!==af.hits+af.crits-cc-dg-ar)viol('ATK','['+buf.map(x=>x.t+(x.txt?':'+x.txt:'')+(x.up?'('+x.up+')':'')).join('>')+'] Impactos+Críticos finales '+(sum.hits+sum.crits)+' != tras Surge '+(af.hits+af.crits)+' − Cobertura '+cc+' − Esquiva '+dg+' − Armor '+ar);
     if(cc>af.hits)viol('ATK','Cobertura cancela '+cc+' > impactos '+af.hits);
     const dk=(D.units[S.units[sum.def].def].kw||[]).map(k=>/^Armor( (\d+))?$/.exec(k)).find(Boolean);const ax=dk?(dk[2]?+dk[2]:99):0;const arm=buf.filter(x=>x.t==='armor').reduce((t,x)=>t+x.cut,0);const ae=buf.find(x=>x.t==='armor');if(ae&&dk&&!buf.some(x=>x.t==='upfx'||x.t==='guardian')){const dgh=buf.filter(x=>x.t==='dodge'&&!x.outmaneuver).reduce((t,x)=>t+x.n,0);const hr=af.hits-bk-cc-dgh;const exp=Math.min(ax,Math.max(0,hr-(ae.impact||0)));const prim=(S.units[sum.atk]&&JSON.stringify(D.units[S.units[sum.atk].def]).includes('Primitive'))&&af.crits>0,exp2=Math.min(ax,Math.max(0,hr+af.crits));if(ae.cut!==exp&&!(prim&&ae.cut===exp2))viol('ATK','Armor '+ax+': cancela '+ae.cut+' pero tocaba '+exp+' (impactos '+hr+', Impact '+(ae.impact||0)+')')}{const dgh2=buf.filter(x=>x.t==='dodge'&&!x.outmaneuver).reduce((t,x)=>t+x.n,0);if(dgh2>Math.max(0,af.hits-bk-cc))viol('ATK','Esquiva cancela '+dgh2+' impactos > restantes '+(af.hits-bk-cc))}if(arm>ax)viol('ATK','Armor cancela '+arm+' > Armor '+ax+' de '+D.units[S.units[sum.def].def].name)}}}}
  for(const e of res.events||[])if(e&&e.t==='endRound'){const [v0,v1]=S.vp,r=e.round,twelve=(v0>=12&&v0>v1)||(v1>=12&&v1>v0),should=twelve||r>=5;
   if(should!==(S.phase==='over'))viol('END','tras la ronda '+r+' con PV '+v0+'-'+v1+' la partida '+(S.phase==='over'?'termina':'continúa')+' y debería '+(should?'terminar':'continuar'));
   if(should&&S.phase==='over'){const lost=[0,1].map(p=>S.players[p].units.filter(id=>S.units[id].defeated).reduce((t,id)=>t+(D.units[S.units[id].def].points||0),0));
    const exp=v0!==v1?(v0>v1?0:1):(lost[0]!==lost[1]?(lost[0]<lost[1]?0:1):null);const got=S.winner===undefined?null:S.winner;
    if(r>=5||twelve){if(exp!==got&&!(exp===null&&S.draw))viol('END','ganador '+got+' pero PV '+v0+'-'+v1+' y puntos perdidos '+lost.join('/')+' dan '+exp)}}}
  for(const e of res.events||[])if(e&&e.t==='reveal'&&!(res.events||[]).some(x=>x&&(x.t==='cmdfx'||x.t==='upfx'))){const pl=S.players,pp=pl.map(q=>q.played);
   if(pp[0]!==null&&pp[1]!==null){const pips=pp.map(c=>D.commands[c].pip);if(pips[0]!==pips[1]){const low=pips[0]<pips[1]?0:1,pc=(S.pend||[]).find(x=>x.eff==='prioChoice');if(pc&&pc.p!==low)viol('PRIO','pips '+pips.join('/')+' pero elige prioridad el jugador '+pc.p+' (debía '+low+')');if(!pc&&S.prioPend!==null&&S.prioPend!==undefined&&S.prioPend!==low)viol('PRIO','elige prioridad '+S.prioPend+' con pips '+pips.join('/')+' (debía '+low+')')}}
   else if(S.prioPend==null&&(pp[0]===null)!==(pp[1]===null)&&!S.players.some(q=>q.played!==null&&false)&&e.priority!==(pp[0]===null?1:0))viol('PRIO','un jugador sin carta pero prioridad '+e.priority)}
  for(const e of res.events||[])if(e&&e.t==='vp'&&S.mission&&MISS[S.mission.name])MISS[S.mission.name].vp+=e.n||0;
  if(HIST.length)HIST[HIST.length-1]+=' ['+(res.events||[]).map(e=>e&&(e.t+(e.card?':'+e.card:'')+(e.why?':'+e.why:''))).slice(0,6).join(',')+']'+(S.pend&&S.pend.length?' pend:'+S.pend.map(x=>x.eff).join('/'):'');
  // oráculos posteriores
  if(a.t==='move'&&a.pos&&a.pos.length){const b=pre.units[a.uid].minis[0],m=a.pos[0];
   if(b&&b.x!==null&&b.x!==undefined&&fin(m.x)){const d=Math.hypot(m.x-b.x,m.y-b.y),sp=S.units[a.uid].wheel?3:Math.max(1,Math.min(3,a.speed||1)),base=(D.units[pre.units[a.uid].def].size==='small'?1.2:D.units[pre.units[a.uid].def].size==='medium'?2:4)+2;
    if(d>TOOL[sp-1]+base+0.5)viol('MOVE','desplazamiento '+d.toFixed(2)+'" > herramienta speed-'+sp+' ('+TOOL[sp-1].toFixed(2)+'") + peanas '+a.uid+' '+D.units[pre.units[a.uid].def].name+' ups='+JSON.stringify((S.units[a.uid].upgrades||[]).map(x=>D.upgrades&&D.upgrades[x]?D.upgrades[x].name:x))+' cards='+JSON.stringify(S.players.map(q=>q.played!==null&&D.commands[q.played]?D.commands[q.played].name:q.played))+' ev='+JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(0,10)));
    const W=S.ground&&S.ground.w||72,H=S.ground&&S.ground.h||36;for(const q of S.units[a.uid].minis){if(q.x!==null&&q.x!==undefined&&(q.x<-0.01||q.y<-0.01||q.x>W+0.01||q.y>H+0.01))viol('BOARD','mini fuera del tablero '+a.uid+' ('+q.x.toFixed(1)+','+q.y.toFixed(1)+')')}}}
  if(S.round!==pre.round){if(S.round!==pre.round+1&&S.phase!=='over')viol('ROUNDS','ronda '+pre.round+'→'+S.round);
   for(const id in S.units){const u=S.units[id];if(u.defeated)continue;const T=u.tokens||{};for(const k of['aim','dodge','surge','observation','standby'])if(T[k]&&!hasCache(u)&&!(D.units[u.def].kw||[]).concat(u.kwAdd||[]).some(x=>/^Independent/.test(x))&&!(res.events||[]).some(e=>e&&(e.t==='upfx'||e.t==='cmdfx'||e.t==='independent')))viol('ENDTOK',id+' conserva '+k+'='+T[k]+' al acabar la ronda '+pre.round+' act='+a.t+' ev='+JSON.stringify((res.events||[]).map(e=>e&&e.t).slice(-12))+' cards='+S.players.map(q=>q.played!==null&&D.commands[q.played]?D.commands[q.played].name:q.played).join('/')+' up='+JSON.stringify((S.units[id].upgrades||[]).map(x=>D.upgrades?D.upgrades[x]&&D.upgrades[x].name:x))+' (kw '+(D.units[u.def].kw||[]).slice(0,4).join(',')+')');
    const p0=pre.units[id];if(p0&&!p0.defeated){const exp=Math.max(0,(p0.tokens.suppression||0)-1);if((T.suppression||0)>exp&&['endActivation','pass','drawnNoneContinue'].includes(a.t)&&!(res.events||[]).some(e=>e&&(e.t==='suppress'||e.t==='upfx'||e.t==='cmdfx'))&&!(S.mission&&S.mission.name==='CAULDRON'))viol('ENDTOK',id+' Supresión '+(T.suppression)+' > '+exp+' tras Remove Tokens '+D.units[u.def].name+' kw='+(D.units[u.def].kw||[]).join('|')+' courage='+D.units[u.def].courage+' act='+a.t+' H='+HIST.slice(-4).join(',')+' ev='+JSON.stringify((res.events||[]).map(e=>e&&e.t+(e.uid?'/'+e.uid:'')+(e.n!==undefined?'='+e.n:'')).slice(-25))+' pre='+JSON.stringify(p0.tokens)+' post='+JSON.stringify(T))}}}
  if(S.phase==='over'&&S.round>5+1)viol('ROUNDS','partida pasa de la ronda 5: '+S.round);
  {const vq=(S.vp||[0,0]),ex=[0,0];for(const e of res.events||[])if(e&&e.t==='vp'&&e.p!==undefined)ex[e.p]+=e.n||0;for(let i=0;i<2;i++)if(vq[i]-vpPrev[i]!==ex[i]&&vq[i]>=vpPrev[i])viol('VPSRC','J'+i+' sube '+(vq[i]-vpPrev[i])+' PV pero los eventos suman '+ex[i]+' tras '+a.t+' ev='+JSON.stringify((res.events||[]).filter(e=>e&&e.t==='vp').map(e=>e.why)))}
  const vp=(S.vp||[0,0]);for(let i=0;i<2;i++){if(vp[i]<vpPrev[i])viol('VP','PV de '+i+' bajan '+vpPrev[i]+'→'+vp[i]+' tras '+a.t);}vpPrev=vp.slice();
  if(a.t==='activate'||a.t==='endActivation'||n%25===0)checkState(S,a.t);
  if(S.phase==='setup'&&S.sub===null&&false)0;
 }
 if(S.phase!=='over'){if(process.env.MAXROUND)return {S,n};viol('STUCK','no termina g'+g);return {S,n}}
 for(const id in S.units){const u=S.units[id];if(!u.deployed&&!u.defeated)viol('DEPLOY',id+' sin desplegar: '+D.units[u.def].name+' kw='+(D.units[u.def].kw||[]).join('|')+' misión '+(R_mission(S)))}
 return {S,n,lv,fa,fb}}
let wins=[0,0,0],steps=0,done=0;const t0=Date.now();

// ---- Oráculo de misiones (texto de las cartas, OCR de docs/c_batalla_mazos.pdf y c_tour_of_duty.pdf): recalcula los PV de la Fase Final desde el estado en bruto ----
(function(){const Ms=require('../js/mission.js'),Geo=require('../js/geometry.js');const orig=Ms.scoreEndPhase;
 const NM=new Set(['SHIFTING PRIORITIES','RECOVER THE RESEARCH','BUNKER ASSAULT','CLOSE THE POCKET','INTERCEPT SIGNALS','BREAKTHROUGH','CONTACT, CONTACT!','OUTFLANK','PAYLOAD','CAULDRON','tp:WIPE THEM OUT','tp:THE BIG ONE','tp:THE HAMMER FALLS','tp:CAUGHT IN THE ACT','tp:RUNNING OUT OF TIME','tp:STAKE YOUR CLAIM','tp:GOLDEN OPPORTUNITY','tp:SEIZE YOUR DESTINY','tp:BLOCK BY BLOCK','tp:DARING RESCUE']);
 const cont=(Dd,S,q)=>{const r=[[],[]];for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated||Ms.panicked(Dd,u,S))continue;
  if(!u.incogLost&&((Dd.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Incognito$/.test(k)))continue;
  const i=u.minis.findIndex(m=>!m.dead);if(i<0)continue;const m=u.minis[i];const sh=Geo.baseShape(Geo.baseKey(Dd.units[u.def]),m.x,m.y,m.ang);
  if(Geo.gap(sh,{t:'c',x:q.x,y:q.y,r:1})<=3.001)r[u.owner].push(id)}return r};
 const pc=(S,q)=>{const o=[],t=S.mission.t;for(let i=Math.floor((q.x-1)/3);i<=Math.floor((q.x+1)/3);i++)for(let j=Math.floor((q.y-1)/3);j<=Math.floor((q.y+1)/3);j++){const dx=Math.max(i*3-q.x,0,q.x-(i+1)*3),dy=Math.max(j*3-q.y,0,q.y-(j+1)*3);if(dx*dx+dy*dy<1)o.push(t[j]&&t[j][i]?t[j][i]:'.')}return o};
 const sec=c=>c[0].length>c[1].length?0:c[1].length>c[0].length?1:null;
 const rec=k=>k>=4?3:k===3?2:k===2?1:0;
 Ms.scoreEndPhase=function(Dd,S,ev){const M=S.mission;if(!M||!NM.has(M.name)||S.round<2||ev.length===undefined||!S.vp)return orig(Dd,S,ev);
  const lo=[0,0],hi=[0,0];let ok=true;const add=(p,a,b)=>{lo[p]+=a;hi[p]+=(b===undefined?a:b)};try{
   const live0=M.poi.filter(q=>!q.destroyed);const cc={},sc={};live0.forEach(q=>{cc[q.id]=cont(Dd,S,q);sc[q.id]=sec(cc[q.id])});
   const terr=(q,p)=>{const cs=pc(S,q),col=p===S.blue?'B':'R';return cs.some(x=>x===col)?'ally':cs.some(x=>x!=='.')?'enemy':'contested'},full=q=>{const c=pc(S,q);return c.length>0&&c.every(x=>x==='.')};
   const nm=M.name,both=f=>{for(let p=0;p<2;p++)f(p)};
   if(nm==='SHIFTING PRIORITIES'||nm==='CLOSE THE POCKET'||nm==='PAYLOAD'){
    const cx=M.W/2,cy=M.H/2;const ctr=live0.slice().sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0];
    for(const q of live0)if(sc[q.id]!==null)add(sc[q.id],(nm==='CLOSE THE POCKET'&&q===ctr)?2:1)}
   else if(nm==='RECOVER THE RESEARCH'||nm==='tp:CAUGHT IN THE ACT'){both(p=>add(p,rec(live0.filter(q=>cc[q.id][p].length>0).length)))}
   else if(nm==='INTERCEPT SIGNALS'){both(p=>add(p,live0.filter(q=>terr(q,p)!=='ally'&&(sc[q.id]===p||cc[q.id][p].some(id=>S.units[id].intel))).length))}
   else if(nm==='BREAKTHROUGH'){both(p=>{for(const q of live0){const t=terr(q,p);if(t==='ally'&&cc[q.id][1-p].length===0)add(p,1);if(t==='enemy'&&sc[q.id]===p)add(p,2)}})}
   else if(nm==='CONTACT, CONTACT!'){both(p=>{for(const q of live0){if(sc[q.id]!==p)continue;const t=terr(q,p);if(t==='enemy')add(p,2);else if(t==='ally'||full(q))add(p,1)}})}
   else if(nm==='OUTFLANK'){both(p=>{const mine=live0.filter(q=>sc[q.id]===p);const vg=new Set();mine.forEach(q=>cc[q.id][p].forEach(id=>{if(S.units[id].vanguard)vg.add(id)}));add(p,mine.length+(vg.size>=2?1:0))})}
   else if(nm==='CAULDRON'){both(p=>{const mine=live0.filter(q=>sc[q.id]===p);let n=0;for(const q of mine){if(terr(q,p)==='ally')n++;else if(full(q)&&mine.some(o=>o!==q&&Math.hypot(q.x-o.x,q.y-o.y)<=14.001))n++}
    const fc=live0.filter(full);if(fc.length>=2&&fc.every(q=>sc[q.id]===p))n++;add(p,n)})}
   else if(nm==='tp:WIPE THEM OUT'){both(p=>{const n=live0.filter(q=>sc[q.id]===p).length;add(p,n+(p===S.blue?n:0))})}
   else if(nm==='tp:THE BIG ONE'){both(p=>{for(const q of live0)if(sc[q.id]===p)add(p,(q.type==='Command Center'?2:1)+(p===S.blue?1:0))})}
   else if(nm==='tp:THE HAMMER FALLS'){both(p=>{const n=live0.filter(q=>q.type==='Defense Cannon'&&sc[q.id]===p).length;if(p===S.blue&&n>=2)add(p,n,n+1);else add(p,n)})}
   else if(nm==='tp:RUNNING OUT OF TIME'){both(p=>{let n=0;for(const q of live0)if(q.type==='Cargo Container'&&sc[q.id]===p&&(q.supp||0)>=1)n+=1+((q.supp||0)>=3?1:0);add(p,n)})}
   else if(nm==='tp:STAKE YOUR CLAIM'){both(p=>{const n=live0.filter(q=>sc[q.id]===p&&!(q.rubble>0)).length;add(p,n,n+1)})}
   else if(nm==='tp:GOLDEN OPPORTUNITY'){const red=1-S.blue;let n=0;for(const q of live0){if(sc[q.id]!==red)continue;if(q.type==='Military Equipment')n++;else if(q.type==='Cargo Ramp')n+=2}add(red,n);add(S.blue,M.poi.filter(q=>q.type==='Military Equipment'&&q.destroyed).length)}
   else if(nm==='tp:SEIZE YOUR DESTINY'){both(p=>{const c2=(q)=>Ms.contesting(Dd,S,q);let L=0,Dg=0;for(const q of live0){const c=c2(q),sp=sec(c);if(sp!==p)continue;if(q.type==='Landmark')L++;else if(q.type==='Dueling Ground')Dg++}add(p,2*L+Dg)})}
   else if(nm==='tp:BLOCK BY BLOCK'){const sites=live0.filter(q=>q.type==='Evacuation Site');both(p=>{if(p!==S.blue){const k=sites.filter(q=>cc[q.id][p].length>0).length;add(p,(k>=2?1:0)+(k>=3?1:0)+(k>=4?1:0),(k>=2?1:0)+(k>=3?1:0)+(k>=4?1:0)+1)}else for(const q of sites)if(sc[q.id]===p)add(p,terr(q,p)==='ally'?1:terr(q,p)==='enemy'?3:2)})}
   else if(nm==='tp:DARING RESCUE'){const red=1-S.blue;let nb=0;for(const id in S.units){const u=S.units[id];if(u.owner===S.blue&&!u.defeated&&u.prisoner)nb++}add(S.blue,nb);
    let nr=0;for(const q of live0)if(q.type==='Holding Cell'&&sc[q.id]===red&&(q.wounds||0)+1<3)nr++;add(red,nr);
    const vip=live0.find(q=>q.type==='VIP');if(vip&&vip.holder&&S.units[vip.holder]&&!S.units[vip.holder].defeated)add(S.units[vip.holder].owner,1)}
   else{ // BUNKER ASSAULT
    const w={};live0.forEach(q=>w[q.id]=q.wounds||0);
    for(const p of [S.blue,1-S.blue])for(const q of live0){if(q.owner===p||sc[q.id]!==p)continue;let a=1;if(cc[q.id][p].some(id=>['Commander','Operative','Special Forces'].includes(Dd.units[S.units[id].def].rank)))a=2;w[q.id]+=a}
    const dead=live0.filter(q=>w[q.id]>=3),alive=live0.filter(q=>w[q.id]<3);
    for(const q of alive)if(sc[q.id]!==null)add(sc[q.id],1);
    for(const q of dead)add(1-q.owner,3)}
  }catch(e){ok=false}
  const n0=ev.length;const r=orig(Dd,S,ev);
  if(ok){const got=[0,0];for(const e of ev.slice(n0))if(e&&e.t==='vp'&&e.why===M.name)got[e.p]+=e.n||0;
   for(let p=0;p<2;p++)if(got[p]<lo[p]||got[p]>hi[p])viol('MISSV',M.name+' R'+S.round+' J'+p+': motor '+got[p]+' PV, carta '+(lo[p]===hi[p]?lo[p]:lo[p]+'..'+hi[p]));
   if(MISS[M.name])MISS[M.name].chk=(MISS[M.name].chk||0)+1}
  return r}})();
(function(){const Dc=require('../js/dice.js');const cnt=a=>a.reduce((o,x)=>(o[x]=(o[x]||0)+1,o),{});const eq=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
 const EXP={atk:{red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}},def:{red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}}};
 for(const k of['atk','def'])for(const c in EXP[k]){const got=cnt((k==='atk'?Dc.ATK:Dc.DEF)[c]);if(!eq(got,EXP[k][c]))global.__diceBad=(global.__diceBad||[]).concat(k+' '+c+' '+JSON.stringify(got))}})();
if(global.__diceBad)viol('DICE',global.__diceBad.join('; '));
for(let g=0;g<N;g++){CURG=g;if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(g)))continue;let R;try{R=game(g)}catch(e){viol('ERRAI','EXC partida '+g+' '+e.message+' '+(e.stack||'').split('\n')[1]);continue}
 if(!R)continue;steps+=R.n;done++;const w=R.S.phase==='over'?R.S.winner:-1;if(w===0||w===1)wins[w]++;else wins[2]++;
 if(LEARN&&R.S.phase==='over')A2.learnAll(R.S.winner,0.015);else{try{A2.pick.rec=[];A2.resetDec();A2.endGameOpp()}catch(e){}}}
if(LEARN)fs.writeFileSync(BRAINF,JSON.stringify(A2.exportBrain()));
{const EX={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}};for(const c in DSTAT){const t=DSTAT[c];if(!EX[c])continue;for(const f in EX[c]){const p=EX[c][f]/8,mu=t.n*p,sd=Math.sqrt(t.n*p*(1-p)),z=((t.f[f]||0)-mu)/(sd||1);if(t.n>400&&Math.abs(z)>4.5)viol('ATK','dado '+c+' cara '+f+': '+(t.f[f]||0)+'/'+t.n+' (esperado '+mu.toFixed(0)+', z='+z.toFixed(1)+')')}}console.log('ruido',JSON.stringify(Object.entries(NOISE).sort((a,b)=>b[1]-a[1]).slice(0,25)));console.log('misiones',JSON.stringify(MISS));console.log('ataques: tiradas',ATKR,'verificados',ATKCHK,'omitidos por modificadores',ATKSKIP,'; dados atk',JSON.stringify(Object.fromEntries(Object.entries(DSTAT).map(([k,v])=>[k,v.n]))))}
const rep={perf:PERF,partidas:N,completas:done,pasos:steps,victorias:wins,seg:Math.round((Date.now()-t0)/1000),V,RULE};
fs.writeFileSync(path.join(__dirname,'main_audit_report.json'),JSON.stringify(rep,null,1));
console.log('partidas',N,'completas',done,'pasos',steps,'victorias J0/J1/tablas',wins.join('/'),'seg',rep.seg);
console.log('IA choose: llamadas',PERF.n,'media',Math.round(PERF.sum/Math.max(1,PERF.n)),'ms; máximo',JSON.stringify(PERF.max),'; >2 s:',PERF.over2s);console.log('VIOLACIONES:',Object.keys(V).length?'':'ninguna');for(const k in V)console.log(' ',k,V[k].n,'| partidas',V[k].gs.join(','),'|',RULE[k],'|',V[k].ej);
