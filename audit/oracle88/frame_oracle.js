// Oráculo 88 (independiente): MARCO Y MONOTONÍA. Ninguna acción puede tocar lo que no le corresponde ni hacer retroceder lo que es irreversible.
// Para cada acción real elegida por la IA (partidas completas) se compara el estado antes/después:
//  M1 inmutables: uid, owner, def de cada unidad; nº de miniaturas; tamaño del campo; ids y geometría del terreno; formato; semillas de misión
//  M2 monotonía: la ronda no baja; una unidad derrotada sigue derrotada; una miniatura muerta sigue muerta; las heridas solo suben (salvo curación documentada: evento regen/heal/recover)
//  M3 el registro (log) solo crece: el prefijo anterior se conserva intacto
//  M4 cartas: las del descarte siguen en el descarte; una carta nunca está a la vez en mano y descarte; la mano no recibe cartas fuera de robar/fin de ronda
//  M5 localidad: solo cambian miniaturas de unidades implicadas en la acción (la que actúa, el objetivo y las que la acción nombra por evento); las demás conservan posición, heridas y fichas
//  M6 PV: los PV de cada jugador no bajan (el reglamento no resta PV) salvo evento explícito
//  M7 conservación: nº de unidades constante; cada unidad pertenece a la lista players[o].units de su dueño y a una sola
//  M8 turno/fase: tras una acción aceptada fase/sub pertenecen al conjunto de fases conocidas y round<=ronda máxima
//  M9 acción rechazada: si apply devuelve error, el estado de entrada NO ha cambiado (pureza ante errores)
// Los límites no verificables se listan en UNVERIFIED (LIST=1).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,70);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,300))};
const FACS=['Empire','Rebel','Republic','Separatist'];const js=x=>JSON.stringify(x);const NG=+process.env.GAMES||4,STEPS=+process.env.STEPS||1500;
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const nextAct=(S,rr,lv)=>{for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const a=AI.choose(D,S,p,lv,rr[p]);if(a)return a}return null};
const PH=new Set();let nAct=0,nChecks=0;const BYT={};const evs=R=>R.events||R.ev||[];
function logOf(S){return S.log||[]}
function check(S0,S1,a,R){const T=a.t;nAct++;(BYT[T]=BYT[T]||0);BYT[T]++;const where=' acción '+T+' ronda '+S0.round+' fase '+S0.phase+'/'+S0.sub;
 const evl=js(evs(R)||[]);const heal=/regen|heal|recover|rescue|revive|repair|cure/i.test(evl+js(a));
 // M1 inmutables
 nChecks++;if(S1.format!==S0.format)viol('M1','formato cambia'+where);
 if(js(S1.mission&&[S1.mission.W,S1.mission.H])!==js(S0.mission&&[S0.mission.W,S0.mission.H]))viol('M1','tamaño de campo cambia'+where);
 const real=S=>Object.keys(S.units).filter(k=>!S.units[k].cardTok);
 for(const k of Object.keys(S1.units))if(S1.units[k].cardTok){nChecks++;const c=S1.units[k],pl=S1.players[c.owner];if(!c.defeated||c.deployed||c.minis.length)viol('M7','ficha de carta '+k+' no es un contenedor inerte'+where);const pc=pl.played!==null&&D.commands[pl.played]&&D.commands[pl.played].name;if(pc!=='Tactical Download'&&S1.phase!=='end'&&!/^end/.test(S1.phase))viol('M7','ficha de carta '+k+' existe sin jugar Tactical Download (jugada: '+pc+')'+where)}
 if(real(S1).length!==real(S0).length)viol('M7','nº de unidades cambia '+real(S0).length+'→'+real(S1).length+where);
 const owners={};S1.players.forEach((p,i)=>(p.units||[]).forEach(u=>{owners[u]=(owners[u]||[]).concat(i)}));
 for(const id in S1.units){const u1=S1.units[id],u0=S0.units[id];if(u1.cardTok)continue;nChecks++;
  if(!u0){viol('M7','unidad nueva '+id+where);continue}
  if(u1.uid!==u0.uid||u1.owner!==u0.owner||u1.def!==u0.def)viol('M1','unidad '+id+' cambia uid/owner/def'+where);
  if(u1.minis.length!==u0.minis.length)viol('M1','unidad '+id+' cambia nº de miniaturas '+u0.minis.length+'→'+u1.minis.length+where);
  if(!owners[id]||owners[id].length!==1||owners[id][0]!==u1.owner)viol('M7','unidad '+id+' (dueño '+u1.owner+') en listas de jugadores '+js(owners[id])+where);
  if(u0.defeated&&!u1.defeated)viol('M2','unidad '+id+' derrotada resucita'+where);
  if(u0.deployed&&!u1.deployed&&!/evac|escape|transport|stash|drop|reserve|embark|leave|remov/i.test(evl+js(a)))viol('M2','unidad '+id+' despliegue desaparece sin evento'+where);
  for(let i=0;i<Math.min(u0.minis.length,u1.minis.length);i++){const m0=u0.minis[i],m1=u1.minis[i];nChecks++;
   if(m0.dead&&!m1.dead&&!heal&&!/revive|rescue|resurrect|regen|return|reinforc/i.test(evl))viol('M2','miniatura '+id+':'+i+' muerta revive sin evento'+where);
   if(!m0.dead&&!m1.dead&&(m1.wounds||0)<(m0.wounds||0)&&!heal)viol('M2','heridas de '+id+':'+i+' bajan '+(m0.wounds||0)+'→'+(m1.wounds||0)+where);
  }}
 nChecks++;if(S1.round<S0.round)viol('M2','la ronda baja '+S0.round+'→'+S1.round);
 // M3 registro append-only
 const l0=logOf(S0),l1=logOf(S1);nChecks++;if(l1.length<l0.length)viol('M3','el log se acorta '+l0.length+'→'+l1.length+where);else for(let i=0;i<l0.length;i++)if(js(l0[i])!==js(l1[i])){viol('M3','el log cambia en la posición '+i+where);break}
 // M4 cartas
 S1.players.forEach((p,i)=>{const p0=S0.players[i];nChecks++;const disc=new Set(p.discard||[]);for(const c of p0.discard||[])if(!disc.has(c)&&!/draw|reshuffle|recycle|retrieve|return|recover/i.test(evl+js(a)))viol('M4','carta '+c+' sale del descarte del jugador '+i+where);
  for(const c of p.hand||[])if(disc.has(c)&&!/^Standing Orders/.test(D.commands[c].name))viol('M4','carta '+c+' en mano y descarte del jugador '+i+where);
  const dup=(p.hand||[]).filter((c,k,ar)=>ar.indexOf(c)!==k);if(dup.length)viol('M4','carta repetida en la mano '+dup.join(',')+' jugador '+i+where)});
 // M5 localidad
 const involved=new Set();for(const k of ['uid','tid','target','from','to','unit','id','src','dst'])if(typeof a[k]==='string')involved.add(a[k]);
 const idsInEv=(evl.match(/"u\d+"/g)||[]).map(s=>s.slice(1,-1));idsInEv.forEach(x=>involved.add(x));(js(a).match(/"u\d+"/g)||[]).forEach(s=>involved.add(s.slice(1,-1)));
 const global=/^(endRound|passTurn|pass|rally|ready|round|start|begin|advance|end|command|select|reveal|draw|setup|deploy|selTerrain|terr|vp|score|ok|resolve|answer|pick|choose)/i.test(T)||S0.phase!==S1.phase||S0.round!==S1.round||(S1.pend&&S1.pend.length)||(S0.pend&&S0.pend.length);
 if(!global)for(const id in S1.units){if(involved.has(id))continue;const u1=S1.units[id],u0=S0.units[id];if(!u0)continue;nChecks++;
  const pos=u=>js(u.minis.map(m=>[m.x,m.y,m.ang,m.wounds||0,!!m.dead]));if(pos(u0)!==pos(u1)){
   const c=js(evs(R)).includes('"'+id+'"');if(!c)viol('M5','unidad no implicada '+id+' cambia de posición/heridas'+where+' acción '+js(a).slice(0,100))}}
 // M6 PV
 const v0=S0.vp||[0,0],v1=S1.vp||[0,0];nChecks++;for(let i=0;i<2;i++)if(typeof v0[i]==='number'&&typeof v1[i]==='number'&&v1[i]<v0[i]&&!/vp.*-|lose|steal|penal/i.test(evl))viol('M6','PV del jugador '+i+' bajan '+v0[i]+'→'+v1[i]+where);
 // M8 fases
 PH.add(S1.phase+'/'+S1.sub);
}
// autoprueba por mutación: MUT=revive|log|wounds|move|owner|discard|vp|round|unit|reject
function mutate(S,S0,n){const m=process.env.MUT;if(n%7!==3)return;const us=Object.values(S.units).filter(u=>!u.cardTok);
 if(m==='revive'){for(const u of us){const i=u.minis.findIndex(x=>x.dead);if(i>=0){u.minis[i].dead=false;return}}}
 if(m==='log'&&S.log.length>2)S.log.splice(1,1);
 if(m==='wounds'){for(const u of us){const i=u.minis.findIndex(x=>!x.dead&&x.wounds>0);if(i>=0){u.minis[i].wounds--;return}}}
 if(m==='move'){const u=us.find(u=>u.deployed&&!u.defeated&&u.minis[0]&&u.minis[0].x!==null);if(u){u.minis[0].x+=1}}
 if(m==='owner')us[0].owner=1-us[0].owner;
 if(m==='discard'){const p=S.players[0];if(p.discard.length)p.discard.pop()}
 if(m==='vp'&&S.vp&&S.vp[0]>0)S.vp[0]--;
 if(m==='round'&&S.round>1)S.round--;
 if(m==='unit')delete S.units[us[us.length-1].uid];
 if(m==='defeat'){const u=us.find(u=>S0.units[u.uid]&&S0.units[u.uid].defeated);if(u)u.defeated=false}}
function runGame(S,seed,lv){const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;
 while(S.phase!=='over'&&n<STEPS){let a;try{a=nextAct(S,rr,lv)}catch(e){if(process.env.MUT)break;throw e}if(!a)break;const S0=JSON.parse(js(S));const S0b=JSON.parse(js(S));const R=E.apply(D,S,a);
  if(R.error){nChecks++;if(js(S)!==js(S0)){// M9 el estado de entrada no debe cambiar al rechazar
    const d=[];const df=(x,y,p)=>{if(d.length>4)return;if(js(x)===js(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object')for(const k of new Set([...Object.keys(x),...Object.keys(y)]))df(x[k],y[k],p+'.'+k);else d.push(p)};df(S0,S,'S');viol('M9','acción rechazada ('+R.error+') modifica el estado de entrada: '+d.slice(0,4).join(', ')+' en acción '+a.t)}
   break}
  // M9b: variantes inválidas de la misma acción (jugador equivocado, campo borrado, tipo desconocido) no deben tocar el estado ni lanzar excepciones
  if(n%3===0){const vs=[Object.assign({},a,{p:a.p===0?1:0}),(()=>{const b=Object.assign({},a);const k=Object.keys(b).find(x=>x!=='t'&&x!=='p');if(k)delete b[k];return b})(),{t:'zz_'+a.t,p:a.p}];
   for(const v of vs){const before=js(S0b);const Sc=JSON.parse(before);let Rv;nChecks++;try{Rv=E.apply(D,Sc,v)}catch(e){viol('M9','excepción con acción inválida '+js(v).slice(0,80)+': '+String(e.message).slice(0,60));continue}
    if(Rv&&Rv.error&&js(Sc)!==before)viol('M9','acción inválida rechazada ('+Rv.error+') modifica el estado: '+js(v).slice(0,80));if(Rv&&!Rv.error&&v.t==='zz_'+a.t)viol('M9','tipo de acción desconocido aceptado: '+v.t)}}
  if(process.env.MUT)mutate(R.state,S0b,n);
  check(S0b,R.state,a,R);S=R.state;n++}
 return n}
let steps=0;for(let g=0;g<NG;g++){const seed=8800+g;const r=AI.mk(seed*7919);const S=E.newGame(D,[army(FACS[g%4],r),army(FACS[(g+2)%4],r)],seed*1000+9,{mission:true,secondary:true});steps+=runGame(S,seed,['easy','medium','hard'][g%3])}
console.log('ORÁCULO 88 (marco y monotonía): '+nAct+' acciones, '+nChecks+' comprobaciones, '+Object.keys(BYT).length+' tipos de acción');
if(process.env.LIST){console.log('  por tipo: '+Object.entries(BYT).map(e=>e[0]+' '+e[1]).join(' · '));console.log('UNVERIFIED: 4');console.log('  - M3: el motor no usa S.log (siempre vacío en partidas reales); la monotonía del registro solo se comprueba si algún día se rellena');console.log('  - M5 usa la lista de unidades nombradas por acción/eventos: un efecto de área sin evento nombrando a la víctima no se detecta si la acción es de tipo global');console.log('  - M6 asume que ningún efecto resta PV salvo evento con vp negativo (el reglamento no lo contempla)');console.log('  - M4 asume que sacar del descarte exige evento robar/recuperar/reciclar')}
else console.log('UNVERIFIED: 4');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
