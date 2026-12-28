// Reglas propias de «Operaciones Especiales» v1.1 (funciones puras; se enganchan al motor por fases).
(function(root){
const R={};
// Acciones: no se puede repetir la misma acción (incluido mover). Dash = move de velocidad 1, sin trepar.
R.actionKey=a=>a==='dash'?'dash':a;
R.canAct=(done,act)=>!done.includes(R.actionKey(act));
R.dash={speed:1,climb:false};
// Supresión: sin perder acciones; al atacar se quita 1 dado (rojo→negro→blanco) si está suprimida (fichas ≥ valor de Valor).
R.suppressed=(sup,courage)=>typeof courage==='number'&&sup>=courage;
R.suppDice=(colors,isSupp)=>{const c=colors.slice();if(!isSupp)return c;for(const k of['red','black','white']){const i=c.indexOf(k);if(i>=0){c.splice(i,1);break}}return c};
R.endPhaseKeepsSupp=true;
// Pánico: al superar fichas el Valor → 1 dado negro por ficha excedente (Crit/Hit = 1 herida); luego quedan fichas = Valor.
R.panic=(sup,courage,rollBlack)=>{if(typeof courage!=='number'||sup<=courage)return{panic:false,wounds:0,sup};let w=0;for(let i=0;i<sup-courage;i++){const f=rollBlack();if(f==='crit'||f==='hit')w++}return{panic:true,wounds:w,sup:courage}};
R.droidCanBeSuppressed=false; // Droid Trooper no se suprimen (sí ganan fichas y entran en pánico)
// Cobertura: el defensor convierte Surge de defensa en Block (ligera 1, pesada 2); no cancela resultados.
R.coverConvert=(faces,cover)=>{const n=cover==='heavy'?2:cover==='light'?1:0;let k=n;return faces.map(f=>(f==='surge'&&k-->0)?'block':f)};
R.noDifficultTerrain=true;
// Selección de color: 3 dados rojos; más Crit, luego Surge, luego Hit; si empatan se repite.
R.pickRed=(r0,r1)=>{const s=r=>[r.filter(x=>x==='crit').length,r.filter(x=>x==='surge').length,r.filter(x=>x==='hit').length];const a=s(r0),b=s(r1);for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]?0:1}return null};
// Covert Deploy: ficha de orden boca abajo; en cualquier End Step se revela y se despliega una unidad del rango correspondiente a 10".
R.covert={range:10};
// Pesos de keywords de arma redefinidos
R.critical=(faces,x)=>{let k=x;return faces.map(f=>(f==='surge'&&k-->0)?'crit':f)};
R.impact=(faces,x,armor)=>{if(!armor)return faces.slice();let k=x;return faces.map(f=>(f==='hit'&&k-->0)?'crit':f)};
R.pierce=(blocks,x)=>Math.max(0,blocks-x);
R.board={w:36,h:36,rounds:4,rangeInch:6};
// ---- Motor mínimo de partida (determinista con rnd inyectado) ----
const Dice=(typeof require!=='undefined')?require('./dice.js'):root.Dice;
const sum=a=>a.reduce((x,y)=>x+y,0);
// Correspondencia exacta entrada de escuadra → carta de unidad (antes: primera coincidencia por nombre, que asignaba la carta del Capitán a todas las unidades del mismo nombre)
R.norm=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
R.matchCard=(D,entry,faction)=>{const e=R.norm(entry),sg=x=>x.replace(/s$/,'');const cs=Object.keys(D.units).map(k=>[k,R.unit(D,k)]).filter(([k,u])=>u&&u.name&&u.faction===faction&&k===Object.keys(D.units).find(kk=>kk===k));
  const full=u=>R.norm(u.name+(u.sub&&u.sub!=='None'?u.sub:''));
  let m=cs.filter(([k,u])=>full(u)===e);if(!m.length)m=cs.filter(([k,u])=>sg(full(u))===sg(e));
  if(!m.length)m=cs.filter(([k,u])=>full(u).startsWith(e)&&!/immobilized/i.test(u.name));
  if(!m.length)m=cs.filter(([k,u])=>e.startsWith(full(u))&&!/immobilized/i.test(u.name)).sort((a,b)=>full(b[1]).length-full(a[1]).length);
  if(m.length>1)m.sort((a,b)=>(a[1].sub&&a[1].sub!=='None'?1:0)-(b[1].sub&&b[1].sub!=='None'?1:0));return m.length?m[0][0]:null};
R.newGame=(D,sq,lo,rnd,mission,W)=>{ // sq:[idx,idx], lo:[['A'|'B' x3],[...]]; D = specops.json
  const S={_rnd:rnd,_D:D,W:[null,W||null],round:1,max:R.board.rounds,first:0,cur:0,units:{},log:[],score:[0,0],over:false,lo,sq,pass:[false,false],hand:[R.handOf(D,sq[0]),R.handOf(D,sq[1])],played:[null,null],fx:[{},{}]};let n=0;
  for(let p=0;p<2;p++){const q=D.squads[sq[p]];
    // Cargas que SUSTITUYEN una unidad de la escuadra (texto de la carta): se aplican al formar la lista
    const ttl=[1,2,3].map(sl=>{const c=D.loadoutCards.find(c=>c.squad===sq[p]&&c.slot===sl&&c.side===(lo&&lo[p]&&lo[p][sl-1]));return c?c.title:null});
    const REPL={'Extra Muscle':['Wookiee Warrior, Bowcaster','Wookiee Warrior, Ryyk Blades'],'Electrowhip MagnaGuard':['IG-100 MagnaGuard','IG-100 MagnaGuard, Electrowhip'],'Sniper Droid':['IG-100 MagnaGuard','BX-Series Droid Commando, Sniper Droid']};
    let lst=[];q.units.forEach(nm=>{const m=/^(\d+)x\s*(.+)$/.exec(nm),cnt=m?+m[1]:1,base=(m?m[2]:nm).trim();for(let c=0;c<cnt;c++)lst.push(base)});
    ttl.forEach(t=>{const r=REPL[t];if(!r)return;const i=lst.indexOf(r[0]);if(i>=0)lst[i]=r[1]});
    lst.forEach((base,i)=>{const cnt=1;
    const k=R.matchCard(D,base,q.faction);if(!k)return;const u=R.unit(D,k);for(let c=0;c<cnt;c++){const id='u'+(n++);S.units[id]={id,owner:p,face:p?Math.PI/2:-Math.PI/2,key:k,ic:u.ic,ut:(u.type==='Clone Trooper'&&ttl.includes("I'm with you Brother"))?'Trooper':u.type,ckw:u.kw||{},label:base,name:u.name,sub:(u.sub&&u.sub!=='None')?u.sub:null,w:u.wounds,max:u.wounds,sup:0,x:3+(n%10)*3,y:p?3:33,done:[],acted:false,dead:false}}})}
  // Despliegue simétrico provisional (la zona real del mapa de la misión está pendiente): fila centrada en el borde de cada jugador
  for(let p=0;p<2;p++){const us=Object.values(S.units).filter(u=>u.owner===p),k=us.length;us.forEach((u,j)=>{u.x=Math.min(34,Math.max(2,18+(j-(k-1)/2)*3));u.y=p?3:33})}
  R._S=S;
  S.ld=[0,1].map(p=>[1,2,3].map(sl=>{const c=D.loadoutCards.find(c=>c.squad===sq[p]&&c.slot===sl&&c.side===lo[p][sl-1]);return c?c.title:null}).filter(Boolean));R.setupMission(S);S.terrain=R.terrain(rnd);if(mission==='codes')R.setupCodes(D,S,rnd,W);if(mission==='shields')R.setupShields(D,S,rnd);if(mission!=='vehicle'&&mission!=='codes'&&mission!=='shields')R.setupCovert(D,S);if(mission==='vehicle')R.setupVehicle(D,S,rnd,{netProb:W&&typeof W.net==='number'?Math.min(1,Math.max(0,W.net)):0.5});return S};
// Frases 20–23 (despliegue): una unidad no puede colocarse en contacto de peana con una enemiga. HIPÓTESIS: contacto = distancia entre bordes <= R.MELEE (misma tolerancia que las trabadas).
R.deployOk=(S,u,x,y,zone)=>{if(zone&&(x<zone.x0||x>zone.x1||y<zone.y0||y>zone.y1))return{error:'fuera de la zona de despliegue'};
  for(const e of Object.values(S.units)){if(e.dead||e.owner===u.owner||e.res||e.net||e.id===u.id)continue;if(Math.max(0,Math.hypot(x-e.x,y-e.y)-R.rad(u)-R.rad(e))<=R.MELEE)return{error:'en contacto de peana con una unidad enemiga'}}
  return{ok:true}};
R.deployCheck=S=>Object.values(S.units).filter(u=>!u.dead&&!u.res&&!u.net&&R.deployOk(S,u,u.x,u.y).error).map(u=>u.id);
// Despliegue alternado (frases 21–22). Zonas medidas del mapa de Shifting Priorities (p.8): azul (jugador 0) 3" inferiores, rojo 3" superiores. Empieza el azul.
R.ZONE={shifting:[{x0:0,y0:33,x1:36,y1:36},{x0:0,y0:0,x1:36,y1:3}]};
R.deployQueue=(S,p)=>Object.values(S.units).filter(u=>u.owner===p&&!u.dead&&!u.cov&&!u.res&&!u.net&&!u.vehicle&&u.dep===true);
// Despliegue interactivo de TODAS las misiones (Deploying Units, p.4: empieza el azul = defensor; se alterna una unidad cada vez; nunca en contacto de peana con un enemigo).
// Zonas medidas de los mapas de cada misión; Codes: el defensor, tras su primera unidad, ALTERNA entre sus dos zonas; Disabled Vehicle: el defensor en contacto de peana con el Immobilized Vehicle y el emboscador en las esquinas (o empieza en la Red).
R.depCfg=S=>{const m=S.mission;if(m==='shields')return{first:1,zones:[[R.SH.atkZ],[R.SH.defZ]],hint:['tu zona (franja inferior)','la zona del defensor (arriba, centro)']};
  if(m==='codes')return{first:1,zones:[[R.CZ],R.DZ],alt:1,hint:['tu zona (esquina inferior izquierda, 9\"×9\")','las dos zonas del defensor (alternando)']};
  if(m==='vehicle')return{first:0,contact:0,zones:[null,R.CORNERS.map(c=>({x0:c.x-1.5,y0:c.y-1.5,x1:c.x+1.5,y1:c.y+1.5}))],hint:['en contacto de peana con tu Immobilized Vehicle (centro)','los cuadrados de 3\" de las esquinas']};
  return{first:0,zones:[[R.ZONE.shifting[0]],[R.ZONE.shifting[1]]],hint:['tu zona (3\" inferiores)','la zona del rival (3\" superiores)']}};
R.deployStart=S=>{Object.values(S.units).forEach(u=>{if(!u.cov&&!u.res&&!u.net&&!u.vehicle){u.dep=true;u.x=-100;u.y=-100}});const c=R.depCfg(S);S.depTurn=c.first;S.depN=[0,0];S.depZ=[null,null];if(!R.deployQueue(S,S.depTurn).length)S.depTurn=R.deployQueue(S,1-S.depTurn).length?1-S.depTurn:null;return S};
R.deployPlace=(S,id,x,y)=>{const u=S.units[id];if(!u||u.dep!==true)return{error:'unidad ya desplegada'};if(u.owner!==S.depTurn)return{error:'no es tu turno de desplegar'};const c=R.depCfg(S),z=c.zones[u.owner];let zi=-1,r;
  if(c.contact===u.owner){const v=S.units[S.vehicleId];const gap=Math.hypot(x-v.x,y-v.y)-R.rad(v)-R.rad(u);if(gap>R.MELEE||gap<-0.05)return{error:'debe quedar en contacto de peana con el Immobilized Vehicle'}}
  else{zi=z.findIndex(zz=>x>=zz.x0&&x<=zz.x1&&y>=zz.y0&&y<=zz.y1);if(zi<0)return{error:'fuera de la zona de despliegue'};if(c.alt===u.owner&&S.depN[u.owner]>0&&zi!==(S.depZ[u.owner]+1)%z.length)return{error:'el defensor debe alternar entre sus dos zonas de despliegue'}}
  r=R.deployOk(S,u,x,y,null);if(r.error)return r;
  u.x=x;u.y=y;u.dep=false;u.face=Math.atan2(18-y,18-x);S.depN[u.owner]++;if(zi>=0)S.depZ[u.owner]=zi;const n=[0,1].map(p=>R.deployQueue(S,p).length);S.depTurn=n[1-u.owner]?1-u.owner:(n[u.owner]?u.owner:null);return{ok:true,next:S.depTurn}};
// IA: una unidad cada vez. La unidad y el punto salen de pesos aprendidos (frente, objetivos, cobertura, dispersión, flancos)
R.deployAI=(S,p,rnd,W0)=>{const q=R.deployQueue(S,p);if(!q.length)return null;const W=W0||(S.W&&S.W[p])||(R.AI&&R.AI.W0)||{},eps=W.eps===undefined?.05:W.eps;
 const us=q.slice();const D=S._D;const usc=u=>{const un=D&&R.unit(D,u.key);const rg=D?R.weaponsOf(D,S,u).some(w=>w.range!=='melee'):1;return(W.depRng||0)*(rg?1:0)+(W.depHp||0)*(u.w||0)/10};
 const u=rnd()<eps?us[Math.floor(rnd()*us.length)]:us.reduce((a,b)=>usc(b)>usc(a)?b:a),c=R.depCfg(S),z=c.zones[p];
 const mine=Object.values(S.units).filter(x=>x.owner===p&&!x.dead&&x.dep!==true&&!x.net&&!x.res&&x.x>=0),objs=S.obj||[];const cs=[];
 for(let i=0;i<120&&cs.length<28;i++){let x,y,zi=-1;
  if(c.contact===p){const v=S.units[S.vehicleId],a=rnd()*2*Math.PI,d=R.VEH_R+R.rad(u)+0.02;x=v.x+Math.cos(a)*d;y=v.y+Math.sin(a)*d}
  else{zi=Math.floor(rnd()*z.length);if(c.alt===p&&S.depN[p]>0)zi=(S.depZ[p]+1)%z.length;const zz=z[zi];x=zz.x0+0.5+rnd()*Math.max(0.01,zz.x1-zz.x0-1);y=zz.y0+0.5+rnd()*Math.max(0.01,zz.y1-zz.y0-1)}
  if(R.deployOk(S,u,x,y,null).error)continue;
  const cv=R.coverOf(S,{x,y});const front=1-Math.abs(y-18)/18,flank=Math.abs(x-18)/18,od=objs.length?Math.min(...objs.map(o=>Math.hypot(x-o.x,y-o.y)))/36:0,sp=mine.length?Math.min(6,Math.min(...mine.map(m=>Math.hypot(x-m.x,y-m.y))))/6:0;
  cs.push({x,y,sc:(W.depFront||0)*front+(W.depFlank||0)*flank-(W.depObj||0)*od+(W.depCov||0)*(cv==='heavy'?1.5:cv==='light'?.8:0)+(W.depSpread||0)*sp})}
 cs.sort((a,b)=>b.sc-a.sc);const pickI=rnd()<eps&&cs.length?Math.floor(rnd()*cs.length):0;
 for(let k=0;k<cs.length;k++){const cd=cs[(pickI+k)%cs.length];const r=R.deployPlace(S,u.id,cd.x,cd.y);if(r.ok)return{id:u.id,x:cd.x,y:cd.y}}
 for(let i=0;i<300;i++){const zz=z[0];if(!zz)break;const x=zz.x0+0.5+rnd()*Math.max(0.01,zz.x1-zz.x0-1),y=zz.y0+0.5+rnd()*Math.max(0.01,zz.y1-zz.y0-1);const r=R.deployPlace(S,u.id,x,y);if(r.ok)return{id:u.id,x,y}}return null};
R.unit=(D,k)=>{let u=D.units[k];const g=new Set();while(u&&u.dup&&!g.has(u.dup)){g.add(u.dup);u=D.units[u.dup]}return u&&!u.dup&&!u.card?u:null};
// Distancias: Legion mide de borde de peana a borde de peana. Peana pequeña (25 mm) radio 0.49"; el Immobilized Vehicle usa R.VEH_R (HIPÓTESIS: el PDF no da su peana)
R.VEH_R=2.0;R.MELEE=0.5; // melee/trabada: contacto de peanas con 0.5" de tolerancia de colocación
R.rad=u=>typeof u.rad==='number'?u.rad:(u.vehicle?R.VEH_R:0.49);
R.cdist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
R.dist=(a,b)=>Math.max(0,R.cdist(a,b)-R.rad(a)-R.rad(b));
// ---- Fase de mando ----
R.FMAP={REBEL:'REBEL',REPUBLIC:'REPUBLIC',SEPARATIST:'SEPARATIST',EMPIRE:'EMPIRE',MERCENARY:'MANDALORIAN'};
R.handOf=(D,sq)=>{const f=R.FMAP[D.squads[sq].faction];return D.commandCards.map((c,i)=>(c.squad===sq||c.faction===f)?i:-1).filter(i=>i>=0)};
R.isSO=c=>c.title==='Standing Orders';
R.cards=(D,S,p)=>S.hand[p].map(i=>({i,c:D.commandCards[i]}));
R.firstPlayer=(D,S,rnd)=>{S.tieRoll=undefined;const a=D.commandCards[S.played[0].idx].pips,b=D.commandCards[S.played[1].idx].pips;if(a!==b)return a<b?0:1;
  // Empate de pips (reglas núcleo): un jugador tira 1 dado rojo de defensa; con Block tiene prioridad él, si no el otro
  const f=Dice.rollDie(rnd||Math.random,'def','red').face;S.tieRoll=f;const roller=S.first||0;return f==='block'?roller:1-roller};
R.maxOrders=(D,S,p)=>{const c=D.commandCards[S.played[p].idx];let n=c.og?Math.max.apply(null,c.og.map(a=>a.reduce((t,x)=>t+x.n,0))):c.n<0?R.alive(S,p).filter(u=>!u.vehicle).length:c.n;if(R.condActive(S,'comms')&&!R.ign(S,p,'comms'))n=Math.max(0,n-1);return n};
const grant=(us,k,n=1)=>us.forEach(u=>R.gain(null,u,k,n));
R.FX={ // efectos implementados por título (el resto se registra como pendiente)
 'Born for This':(S,p,us)=>{grant(us,'surge');return'cada unidad ordenada gana 1 ficha de Surge'},
 'Orbital Command Ship':(S,p,us)=>{grant(us,'surge');return'cada unidad ordenada gana 1 ficha de Surge'},
 'Brothers in Arms':(S,p,us)=>{us.forEach(u=>u.sup=Math.max(0,u.sup-1));return'cada unidad ordenada retira 1 Supresión'},
 'Diversionary Tactics':(S,p,us)=>{grant(us,'obs');grant(us,'dodge');R.alive(S,p).filter(u=>!us.includes(u)).forEach(u=>grant([u],'aim'));return'ordenadas: 1 observación y 1 esquiva; las demás: 1 apuntar'},
 'Hero of the Rebellion':(S,p,us)=>{us.forEach(u=>{u.sup=0});grant(us,'aim');grant(us,'dodge');return'la unidad se recupera y gana apuntar y esquiva'},
 'Quick Response Team':(S,p,us)=>{grant(us,'dodge');return'esquiva (el movimiento de velocidad 1 queda a elección)'},
 'Standing Orders':()=>'sin efecto',
 'Shock and Awe':(S,p)=>{S.fx[p].shock=true;return'cuando una de tus unidades derrota a un enemigo, los demás enemigos a 6" ganan 1 Supresión'},
 'Target Designation':(S,p)=>{S.fx[p].target=true;return'tras un ataque a distancia de una unidad amiga, el defensor gana Observación'},
 'Onward to Victory':(S,p)=>{S.fx[p].onward=true;return'una unidad con orden que derrota a un enemigo o lo hace entrar en pánico puede hacer un movimiento de velocidad 1 gratis'},
 'You Have Your Orders':(S,p,us,D)=>{const offs=R.alive(S,p).filter(u=>/Imperial Officer/i.test(u.name));let n=0;R.alive(S,p).forEach(u=>{if(offs.some(o=>R.dist(o,u)<=6)){grant([u],'surge');n++}});return n+' unidad(es) a 6" de un Imperial Officer ganan Surge'},
 'Imperial Training':(S,p,us)=>{let n=0;us.forEach(u=>{if(u.w>1&&R.pick(S,p,'Imperial Training: '+u.name+' sufre 1 herida para recuperarse gratis?',['sí','no'],o=>o==='sí'&&u.sup>=2?1:0)==='sí'){u.w--;u.sup=0;n++}});return n+' unidad(es) sufren 1 herida y se recuperan'},
 'Oppression':(S,p)=>{S.fx[p].oppression=true;return'cuando una unidad enemiga se recupera (Rally), retira 1 Supresión menos'},
 'Elite Troopers':(S,p,us)=>{us.forEach(u=>u.steady=true);return'las unidades ordenadas ganan Steady (tras mover pueden atacar gratis) — ataque gratis a tu elección'},
 'Built on Hope':(S,p)=>{S.fx[p].hope=true;return'cuando una unidad amiga entra en pánico, retira 1 Supresión'},
 'They\'re in the TREES':(S,p)=>{R.alive(S,p).forEach(u=>u.spd3=true);return'todas tus unidades: velocidad 3 (y Disengage)'},
 'Brash Tactics':(S,p,us)=>{us.forEach(u=>{u.spd3=true;u.obsOnMove=true});return'las unidades ordenadas pueden mover a velocidad 3; si lo hacen ganan Observación'},
 'Victory or Death':(S,p)=>{S.fx[p].vod=true;return'cargan; si al final de su activación no derrotaron ni están trabadas, ganan 2 Supresión'},
 'Log Traps':(S,p,us,D,rnd)=>{let n=0;R.alive(S,1-p).forEach(u=>{if((S.obj||[]).some(o=>Math.hypot(o.x-u.x,o.y-u.y)<=3)){const b=Dice.rollPool(rnd,'def',['red','red','red']).filter(x=>x.face==='block').length;R.gainSupp(D,S,u,b,rnd);n++}});return n+' enemigo(s) a 3" de un objetivo reciben Supresión'},
 'Good Intel':(S,p)=>{S.fx[p].intel=true;return'tras emitir órdenes el rival, sus unidades sin orden ganan Observación'},
 'Feel Like a Hundred':(S,p)=>{S.fx[p].suppressive=1;return'tus ataques a distancia tienen Suppressive 1 esta ronda'},
 'Defiant Defense':(S,p)=>{S.fx[p].defiant=true;return'en pánico solo sufres herida con Crit; con Surge retiras 1 herida'},
 'Teamwork':(S,p)=>{S.fx[p].teamwork=true;return'tus ataques ganan Critical 1 por cada otra unidad amiga a 3"'},
 'Ruthless':(S,p)=>{S.fx[p].ruthless=true;return'ataques de unidades con orden contra enemigas sin orden: Suppressive 1'},
 'Occupation Protocols':(S,p)=>{S.fx[p].occupation=true;return'unidades a 3" de un objetivo: Critical 1'},
 'For the Empire!':(S,p)=>{let n=0;R.alive(S,p).forEach(u=>{if((S.obj||[]).some(o=>Math.hypot(o.x-u.x,o.y-u.y)<=3)){grant([u],'aim');n++}});return n+' unidad(es) a 3" de un objetivo ganan Apuntar'},
 'Combat Protocols':(S,p,us,D)=>{R.alive(S,p).forEach(u=>{const k=R.unit(D,u.key);grant([u],(k.kw&&Object.keys(k.kw).some(x=>/^AI\b/.test(x)))?'aim':'surge')});return'unidades con IA: Apuntar; sin IA: Surge'},
 // Sin modelo de LOS bloqueante (el terreno solo da cobertura) todo enemigo está en LOS: se elige el más cercano / el de más amenaza
 'Silent Approach':(S,p)=>{let n=0;R.alive(S,p).forEach(u=>{const f=R.alive(S,1-p).sort((a,b)=>R.dist(u,a)-R.dist(u,b))[0];if(f){grant([f],'obs');n++}});return n+' observación(es) colocadas (enemigo más cercano de cada unidad)'},
 'Analyze and Annihilate':(S,p)=>{const es=R.alive(S,1-p).sort((a,b)=>b.w-a.w).slice(0,3);es.forEach(e=>grant([e],'obs'));S.fx[p].analyze=true;return es.length+' enemigos ganan Observación; tus ataques contra enemigos con Observación ganan Apuntar antes de tirar'},
 'Fire Support':(S,p,us,D,rnd)=>{const es=R.alive(S,1-p);if(!es.length)return'sin objetivos';const t=es.sort((a,b)=>es.filter(e=>R.dist(e,b)<=6).length-es.filter(e=>R.dist(e,a)<=6).length)[0];let c=0,h=0;for(let i=0;i<3;i++){const f=Dice.rollDie(rnd,'atk','black').face;if(f==='crit')c++;else if(f==='hit'||f==='surge')h++}
   [t,...es.filter(e=>e!==t&&R.dist(e,t)<=6)].forEach(e=>{e.w-=c;if(e.w<=0)e.dead=true;else if(h)R.gainSupp(D,S,e,h,rnd)});return'Apoyo de fuego sobre '+t.name+': '+c+' herida(s), '+h+' supresión(es) a él y a las unidades a 6"'},
 'Set Charges':(S,p)=>{S.fx[p].charges=true;return'Rebel Commando y Saboteur ganan el arma Set Charges (alcance 6, 6 dados rojos, Critical 3, Impact 3) esta ronda'},
 'Hold at Any Cost':(S,p)=>{S.fx[p].hold=true;return'al ser defensor, la unidad puede ganar 1 supresión para ganar 1 esquiva (se aplica si no entra en pánico)'}};

// Restricción de órdenes por icono de rango (c.og = alternativas «OR»; cada una = lista de {n,g} con g = grupos de icono admitidos o null = cualquiera)
R.fitsSlots=(alt,gs)=>{const caps=alt.map(x=>x.n);const go=(i)=>{if(i===gs.length)return true;for(let k=0;k<alt.length;k++){if(caps[k]>0&&(!alt[k].g||alt[k].g.includes(gs[i]))){caps[k]--;if(go(i+1))return true;caps[k]++}}return false};return go(0)};
R.validOrders=(D,S,idx,ids)=>{const c=D.commandCards[idx];if(!c.og)return true;const gs=ids.map(i=>S.units[i].ic);return c.og.some(alt=>R.fitsSlots(alt,gs))};
// Elige el mayor conjunto válido de unidades (orden de preferencia = orden recibido)
R.traceFrame=(S,u,act,x0,y0,r)=>{const pos={};for(const q of Object.values(S.units))pos[q.id]=[q.x,q.y,q.w,q.dead?1:0];const f=act&&act.f?{id:act.f.id,x:act.f.x,y:act.f.y}:null,g=act&&act.g?{id:act.g.id,x:act.g.x,y:act.g.y}:null;return{id:u.id,t:act?act.t:'',x0,y0,f,g,r:r&&!r.error?{hits:r.hits,crits:r.crits,dmg:r.dmg,dead:r.dead}:null,pos}};
R.snapshot=S=>{const o={};for(const k in S){const v=S[k];if(k==='_D'||k==='_rnd'||k==='ask'||k==='askXY'||k==='W'||k==='note'||k==='trace'||typeof v==='function')continue;if(v!==undefined)o[k]=JSON.parse(JSON.stringify(v))}return o};
R.restore=(S,o)=>{for(const k of Object.keys(S)){if(k==='_D'||k==='_rnd'||k==='ask'||k==='askXY'||k==='W'||k==='note'||k==='trace'||typeof S[k]==='function')continue;if(!(k in o))delete S[k]}for(const k of Object.keys(o))S[k]=JSON.parse(JSON.stringify(o[k]));return S};
R.pickOrders=(D,S,p,idx,cand,max)=>{const c=D.commandCards[idx];const out=[];for(const u of cand){if(out.length>=max)break;if(!c.og||R.validOrders(D,S,idx,out.concat(u.id)))out.push(u.id)}return out};
R.playCard=(D,S,p,idx,unitIds)=>{const c=D.commandCards[idx];if(!S.hand[p].includes(idx))return{error:'carta no disponible'};if(unitIds.some(i=>S.units[i]&&(S.units[i].cov||S.units[i].res)))return{error:'una unidad con Despliegue Encubierto no puede recibir órdenes hasta estar en el campo'};if(!R.validOrders(D,S,idx,unitIds))return{error:'las unidades elegidas no cumplen la restricción de rango de la carta'};
  S.played[p]={idx,units:unitIds.slice()};if(!R.isSO(c))S.hand[p]=S.hand[p].filter(i=>i!==idx);return{ok:true}};
// Command Node (Tactical Droid c-088, vehículo Separatist c-098): en la Fase de Mando da una orden a una unidad amiga ▲ (rango trooper, ic 1) a 6". HIPÓTESIS: orden extra además de la carta; una vez por unidad.
R.commandNode=(S,p)=>{R.alive(S,p).filter(v=>v.ckw&&v.ckw['Command Node']!==undefined).forEach(v=>{const al=R.alive(S,p).filter(x=>x!==v&&!x.vehicle&&x.ic===1&&!x.ord&&!x.cov&&!x.res&&!x.net&&R.dist(v,x)<=6+1e-6);if(!al.length)return;const ch=R.pick(S,p,'Command Node: ¿a qué unidad ▲ das una orden?',['Ninguna'].concat(al),o=>typeof o==='string'?0:1+o.w/10);if(ch&&typeof ch!=='string'){ch.ord=true;S.note&&S.note('Command Node: '+v.name+' ('+v.id+') da una orden a '+ch.name+' ('+ch.id+')')}})};
R.resolveCard=(D,S,p,rnd)=>{const pl=S.played[p],c=D.commandCards[pl.idx],us=pl.units.map(i=>S.units[i]).filter(u=>u&&!u.dead&&!u.vehicle&&u.owner===p);us.forEach(u=>u.ord=true);R.commandNode(S,p);us.filter(u=>u.ckw&&u.ckw['Chain of Command']!==undefined).forEach(h=>{let al=R.alive(S,p).filter(x=>x!==h&&x.name==='Stormtrooper'&&!x.net&&!x.vehicle&&R.dist(h,x)<=8+1e-6&&!x.sb);for(let k=0;k<2&&al.length;k++){const ch=R.pick(S,p,'Chain of Command: ¿qué Stormtrooper gana 1 ficha de Standby? ('+(k+1)+'/2)',['Ninguna'].concat(al),o=>typeof o==='string'?0:1);if(!ch||typeof ch==='string')break;ch.sb=true;al=al.filter(x=>x!==ch);S.note&&S.note('Chain of Command: '+ch.name+' ('+ch.id+') gana 1 ficha de Standby')}});
  if(R.has(S,p,'Just Like the Simulations')){const o=us.filter(x=>x.sup>0);if(o.length){const t=R.pick(S,p,'Just Like the Simulations (1 vez por ronda): ¿qué unidad con orden se recupera?',o.concat([{id:'-',name:'ninguna',none:true,sup:0}]),x=>x.none?-1:x.sup);if(t&&!t.none){const n=t.sup;t.sup=0;if(S.note)S.note('Just Like the Simulations: '+t.name+' ('+t.id+') se recupera (−'+n+' supresión)');t.jl=true}}}
  if(R.has(S,p,'Inspiring Oration')){us.filter(o=>/Imperial Officer/i.test(o.name)).forEach(o=>R.alive(S,p).filter(x=>x!==o&&!x.vehicle&&R.dist(o,x)<=6&&x.sup>0).forEach(x=>x.sup--))}
  const f=R.FX[c.title];return f?c.title+': '+f(S,p,us,D,rnd):c.title+': efecto aún sin implementar ('+c.effect+')'};
R.resolveAll=(D,S,rnd)=>{const out=[R.resolveCard(D,S,0,rnd),R.resolveCard(D,S,1,rnd)];R.roundStartLD(D,S,rnd).forEach(x=>out.push(x));R.shRound4(D,S).forEach(x=>out.push(x));for(let p=0;p<2;p++)if(S.fx[p].intel){let n=0;R.alive(S,1-p).forEach(u=>{if(!u.ord){grant([u],'obs');n++}});out.push('Good Intel: '+n+' enemigo(s) sin orden ganan Observación')}return out};
R.endActivation=(S,id,D,rnd)=>{{const u0=S.units[id];if(u0){u0._aiM=null;u0.noMove=false;u0.entered=false}}const u=S.units[id];if(!u)return;const fx=S.fx&&S.fx[u.owner]||{};if(fx.vod&&!u.dead){const engaged=Object.values(S.units).some(e=>!e.dead&&e.owner!==u.owner&&R.dist(e,u)<=R.MELEE);if(!u.killedAct&&!engaged){if(D&&rnd)R.gainSupp(D,S,u,2,rnd);else u.sup+=2}}u.killedAct=false};
R.directive=(S,a)=>R.alive(S,a.owner).some(x=>x!==a&&x.ckw&&x.ckw.Directive!==undefined&&x.ord&&!x.act&&R.dist(x,a)<=12+1e-6);
R.rally=(S,id,rnd)=>{const u=S.units[id];if(u&&!u._ldr)R.activationStartLD(S,id).forEach(m=>S.note&&S.note(u.name+' — '+m));if(u.net&&S.mission==='vehicle')R.ambushEnter(S,u);let rem=0;for(let i=0;i<u.sup;i++){const f=Dice.rollDie(rnd,'def',((u.ckw&&u.ckw.Indomitable!==undefined)||(u.name==='B2 Super Battle Droid'&&R.has(S,u.owner,'Enhanced Durasteel Framework')))?'red':'white').face;if(f!=='blank')rem++}
  if(S.fx&&S.fx[1-u.owner]&&S.fx[1-u.owner].oppression)rem=Math.max(0,rem-1);u.sup-=rem;return rem};
// Pánico inmediato (reglamento: «any time a unit gains suppression tokens that would cause it to have more than its courage»)
R.gainSupp=(D,S,u,n,rnd)=>{u.sup+=n;if(n>0)u.sb=false;const un=R.unit(D,u.key);const c=un&&un.courage;if(typeof c!=='number'||u.sup<=c)return null;
  const df=S.fx&&S.fx[u.owner]&&S.fx[u.owner].defiant;let w=0,rr=[];const ex=u.sup-c;for(let i=0;i<ex;i++){const f=Dice.rollDie(rnd,'atk','black').face;rr.push(f);if(f==='crit'||f==='hit')w++}
  if(df){w=rr.filter(f=>f==='crit').length;u.w+=Math.min(u.max-u.w,rr.filter(f=>f==='surge').length)}
  u.w-=w;u.sup=c;if(S.fx&&S.fx[u.owner]&&S.fx[u.owner].hope)u.sup=Math.max(0,u.sup-1);u.panics=(u.panics||0)+1;R.onPanic(D,S,u);if(u.w<=0){u.dead=true}
  S.log&&S.log.push({t:'panic',id:u.id,wounds:w});return{wounds:w,dead:u.dead}};
R.alive=(S,p)=>Object.values(S.units).filter(u=>u.owner===p&&!u.dead);
R.rollCondition=(S,rnd)=>{const f=Dice.rollDie(rnd,'atk','white').face,b=Dice.rollDie(rnd,'def','red').face;
  S.cond={type:{crit:'inclement',hit:'dark',surge:'comms',blank:'clear'}[f],rounds:b==='block'?[1,2]:[3,4]};return S.cond};
R.IGN={dark:['Low-Vis Equipment','Home Territory'],inclement:['Low-Vis Equipment','Home Territory','Environmental Gear','Portable Scanner'],comms:['Improved Comms']};
R.has=(S,p,t)=>!!(S.ld&&S.ld[p]&&S.ld[p].includes(t));
// Grupo de rango efectivo para las reglas especiales de misión. Cross Training: tus unidades ▲ (rango trooper, ic 1) se tratan como unidades ⬢ (ic 2)
// Networked Calculations: los Tactical Droid / BX-Series Droid Commando, Command Droid ganan 3 surge al inicio de la Fase de Activación; los droid troopers amigos a 6" de uno de ellos pueden gastar SUS fichas de surge como si fueran propias
R.isNetNode=u=>u&&!u.dead&&(u.name==='Tactical Droid'||(u.name==='BX-Series Droid Commando'&&u.sub==='Command Droid'));
R.netSurge=(S,u)=>{if(!u||u.ut!=='Droid Trooper'||!R.has(S,u.owner,'Networked Calculations'))return null;return R.alive(S,u.owner).filter(x=>x!==u&&R.isNetNode(x)&&(x.surge||0)>0&&R.dist(u,x)<=6+1e-6).sort((a,b)=>R.dist(u,a)-R.dist(u,b))[0]||null};
// Ganar fichas de aim/dodge/surge. Part of Something Larger (Aid: Clone Trooper): cuando esta unidad GANARÍA la ficha, otra unidad amiga a 6" (y en LOS: sin modelo de LOS bloqueante) puede ganarla en su lugar; si lo hace, esta unidad gana 1 supresión.
R.gain=(S,u,k,n=1)=>{S=S||R._S;for(let i=0;i<n;i++){const t=S&&u&&!u.dead?R.aidTarget(S,u,k):null;if(t){t[k]=(t[k]||0)+1;if(S._D)R.gainSupp(S._D,S,u,1,S._rnd||Math.random);S.note&&S.note('Aid: Clone Trooper: '+t.name+' ('+t.id+') gana la ficha de '+k+' de '+u.name+' ('+u.id+'), que gana 1 supresión')}else u[k]=(u[k]||0)+1}};
R.aidTarget=(S,u,k)=>{if(!R.has(S,u.owner,'Part of Something Larger')||S._aidBusy||u.net||u.vehicle)return null;const c=R.alive(S,u.owner).filter(x=>x!==u&&!x.net&&R.dist(u,x)<=6+1e-6);if(!c.length)return null;const p=u.owner;S._aidBusy=true;try{
  const human=!!(S.ask&&S.ask[p]);if(human){const opts=['No (la gana '+u.name+')'].concat(c.map(x=>x.name+' ('+x.id+')'));const ch=S.ask[p]('Aid: Clone Trooper: '+u.name+' ('+u.id+') ganaría 1 ficha de '+k+'. ¿Que la gane otra unidad a 6" (y '+u.name+' gane 1 supresión)?',opts);const i=opts.indexOf(ch);return i>=1?c[i-1]:null}
  const W=(S.W&&S.W[p])||R.AI.W0,w=W.aid===undefined?0.6:W.aid;if(w<=0.5)return null;const un=S._D&&R.unit(S._D,u.key),cr=un&&typeof un.courage==='number'?un.courage:99;if(u.sup+1>cr)return null;
  const best=c.filter(x=>(x[k]||0)<1).sort((a,b)=>(b.w-a.w))[0];return best||null}finally{S._aidBusy=false}};
// Movimientos gratuitos (acción gratuita fuera de la activación propia): se limpian temporalmente las acciones hechas
R.freeStep=(S,u,x,y,dash)=>{const sv=u.done,sn=u.noMove;u.done=[];u.noMove=false;try{return R.move(S,u.id,x,y,dash?R.dash.speed:1,!!dash)}finally{u.done=sv;u.noMove=sn}};
R.askDest=(S,p,label)=>{for(let k=0;k<3;k++){const r=S.askXY&&S.askXY[p]?S.askXY[p](label+' (x,y en pulgadas)'):null;if(r===null||r===undefined)return null;const m=/^\s*(-?[\d.]+)\s*[, ]\s*(-?[\d.]+)\s*$/.exec(r);if(m)return[+m[1],+m[2]];S.note&&S.note('Destino no válido: escribe «x,y»')}return null};
R.stepTo=(u,tx,ty,L,away)=>{const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy)||1e-9,k=(away?-L:Math.min(L,Math.max(0,d-1)))/d;return[Math.min(35.5,Math.max(0.5,u.x+dx*k)),Math.min(35.5,Math.max(0.5,u.y+dy*k))]};
// Tricky (Bright Tree Allies): tras un ataque contra una unidad de la escuadra, puede gastar 1 esquiva para hacer un movimiento de velocidad 1
R.tricky=(D,S,d,a,rnd)=>{if(d.dead||d.net||d.vehicle||(d.dodge||0)<1)return;const p=d.owner;
  if(S.ask&&S.ask[p]){const ch=S.ask[p]('Tricky: '+d.name+' ('+d.id+') puede gastar 1 ficha de esquiva para hacer un movimiento de velocidad 1',['No','Sí: gastar 1 esquiva y mover']);if(ch!=='Sí: gastar 1 esquiva y mover')return;
    const xy=R.askDest(S,p,'Tricky: destino de '+d.name+' (máx. '+R.moveLen(1).toFixed(1)+'" desde ('+d.x.toFixed(1)+','+d.y.toFixed(1)+'))');if(!xy)return;d.dodge--;const r=R.freeStep(S,d,xy[0],xy[1],false);if(r.error){d.dodge++;S.note&&S.note('Tricky: '+r.error);return}R.spendHook(S,d,'dodge');S.note&&S.note('Tricky: '+d.name+' gasta 1 esquiva y mueve');return}
  const W=(S.W&&S.W[p])||R.AI.W0;if((W.tricky===undefined?0.6:W.tricky)<=0.5)return;const xy=R.stepTo(d,a.x,a.y,R.moveLen(1),true);d.dodge--;const r=R.freeStep(S,d,xy[0],xy[1],false);if(r.error){d.dodge++;return}R.spendHook(S,d,'dodge');S.note&&S.note('Tricky: '+d.name+' ('+d.id+') gasta 1 esquiva y mueve')};
// I'm with you Brother (Clone Troopers): tras un ataque de una unidad de la escuadra, otra unidad amiga a 4" puede hacer un dash gratuito
R.brother=(D,S,a,rnd)=>{const p=a.owner,c=R.alive(S,p).filter(x=>x!==a&&!x.net&&!x.vehicle&&R.dist(a,x)<=4+1e-6);if(!c.length)return;
  if(S.ask&&S.ask[p]){const opts=['Ninguna'].concat(c.map(x=>x.name+' ('+x.id+')'));const ch=S.ask[p]("I'm with you Brother: tras el ataque de "+a.name+" ("+a.id+"), ¿qué unidad a 4\" hace un dash gratuito?",opts),i=opts.indexOf(ch);if(i<1)return;const u=c[i-1];const xy=R.askDest(S,p,'Dash de '+u.name+' ('+u.id+') (máx. '+R.moveLen(R.dash.speed).toFixed(1)+'" desde ('+u.x.toFixed(1)+','+u.y.toFixed(1)+'))');if(!xy)return;const r=R.freeStep(S,u,xy[0],xy[1],true);S.note&&S.note(r.error?'Dash no válido: '+r.error:"I'm with you Brother: "+u.name+' ('+u.id+') hace un dash');return}
  const W=(S.W&&S.W[p])||R.AI.W0;if((W.brother===undefined?0.6:W.brother)<=0.5)return;const foes=R.alive(S,1-p).filter(f=>!f.net);if(!foes.length)return;
  const sc=c.map(u=>({u,f:foes.slice().sort((x,y)=>R.dist(u,x)-R.dist(u,y))[0]})).sort((x,y)=>R.dist(x.u,x.f)-R.dist(y.u,y.f));
  for(const o of sc.slice(0,3)){const xy=R.stepTo(o.u,o.f.x,o.f.y,R.moveLen(R.dash.speed),false);const r=R.freeStep(S,o.u,xy[0],xy[1],true);if(!r.error){S.note&&S.note("I'm with you Brother: "+o.u.name+' ('+o.u.id+') hace un dash');return}}};
// Backpack Power Supply: acción STRAFE (2 acciones) del Clone Trooper, Z-6 Rotary Blaster Cannon: ataque y, tras resolverlo, otro ataque contra OTRA unidad enemiga a 4" del primer objetivo
R.canStrafe=(S,u)=>!!u&&!u.dead&&!u.net&&u.name==='Clone Trooper'&&/Z-?6/.test(u.sub||'')&&R.has(S,u.owner,'Backpack Power Supply')&&u.done.length===0;
R.strafeTargets=(S,u,t1)=>R.alive(S,1-u.owner).filter(x=>x!==t1&&!x.net&&R.dist(x,t1)<=4+1e-6);
R.strafe=(D,S,id,t1id,wi1,t2id,wi2,rnd)=>{const u=S.units[id];if(!R.canStrafe(S,u))return{error:'Strafe no disponible'};const t1=S.units[t1id];if(!t1)return{error:'objetivo no válido'};
  const r1=R.attack(D,S,id,t1id,wi1,rnd);if(r1.error)return r1;let r2=null;
  if(t2id&&!u.dead){const t2=S.units[t2id];if(!t2||t2===t1||t2.dead||R.dist(t1,t2)>4+1e-6)r2={error:'Strafe: el segundo objetivo debe ser OTRA unidad enemiga a 4" del primero'};else{u.done=u.done.filter(x=>x!=='attack');r2=R.attack(D,S,id,t2id,wi2===undefined?wi1:wi2,rnd);if(r2.error)u.done.push('attack')}}
  u.done=['strafe','strafe'];u.acted=true;return{ok:true,r1,r2}};
R.mic=(S,u)=>(u.ic===1&&R.has(S,u.owner,'Cross Training'))?2:u.ic;
// Palabras clave AI: Attack / AI: Dash (sin ficha de orden boca arriba, la primera acción de Perform Actions debe ser esa; si no puede, actúa normal). Mobility Programming: los B1 pasan a «AI: Attack o Move».
R.aiKind=(S,u)=>{if(!u||u.dead||u.net||u.vehicle||!u.ckw)return null;if(u.ckw['AI: Attack']!==undefined)return(R.has(S,u.owner,'Mobility Programming')&&/^B1 Battle Droid/.test(u.name))?'AM':'A';if(u.ckw['AI: Dash']!==undefined)return'D';return null};
R.aiPossible=(D,S,u)=>{const k=u&&u._aiM;if(!k)return false;if(k!=='A'&&k!=='AM')return true;const foes=R.alive(S,1-u.owner).filter(f=>!f.net);const eng=foes.some(e=>R.dist(u,e)<=R.MELEE);const atk=R.weaponsOf(D,S,u).some(w=>foes.some(f=>w.range==='melee'?R.dist(u,f)<=R.MELEE:(R.dist(u,f)<=R.effRange(S,w.range,u)+0.001&&!(eng&&!((w.kw&&w.kw.Versatile!==undefined)||w.meleeToo))&&!(w.kw&&w.kw.Fixed&&!R.inArc(u,f,w.kw.Fixed)))));return k==='AM'?(atk||!u.noMove):atk};
R.aiAllowed=k=>({A:['attack'],AM:['attack','move'],D:['dash']}[k]||[]);
R.aiGuard=(S,id,act)=>{const u=S.units[id];if(!u||!u._aiM||!S._D)return null;if(!R.aiPossible(S._D,S,u)){u._aiM=null;return null}return R.aiAllowed(u._aiM).includes(act)?null:{error:'AI: '+(u._aiM==='D'?'Dash':u._aiM==='AM'?'Attack o Move':'Attack')+': su primera acción debe ser '+(u._aiM==='D'?'un Dash':u._aiM==='AM'?'un ataque o un movimiento':'un ataque')}};
R.ign=(S,p,type)=>p!==undefined&&p!==null&&(R.IGN[type]||[]).some(t=>R.has(S,p,t));
R.condActive=(S,t)=>!!(S.cond&&S.cond.type===t&&S.cond.rounds.includes(S.round));
R.effRange=(S,r,u)=>(typeof r==='number'&&R.condActive(S,'dark')&&!(u&&R.ign(S,u.owner,'dark')))?Math.min(r,Math.max(6,r-4)):r;
// Armas disponibles: las de la carta más las concedidas por cartas de mando (Set Charges)
R.weaponsOf=(D,S,u)=>{const un=R.unit(D,u.key),ws=un.weapons.slice();const fx=S.fx&&S.fx[u.owner];
  if(!u.vehicle&&R.has(S,u.owner,'HE Grenades'))ws.push({name:'HE Grenades',range:6,dice:['black','black'],kw:{Impact:1}});if(!u.vehicle&&R.has(S,u.owner,'Wrist Flamers'))ws.push({name:'Wrist Flamers',range:6,dice:['white','white'],kw:{'Ignore Cover':0},meleeToo:true});
  if(fx&&fx.charges&&/Commando|Saboteur/.test(u.name))ws.push({name:'Set Charges',range:6,dice:['red','red','red','red','red','red'],kw:{Critical:3,Impact:3}});return ws};
R.unitW=(D,S,u)=>Object.assign({},R.unit(D,u.key),{weapons:R.weaponsOf(D,S,u)});
R.attack=(D,S,aid,did,wi,rnd,opts)=>{const a=S.units[aid],d=S.units[did],au=R.unit(D,a.key),du=R.unit(D,d.key),w=R.weaponsOf(D,S,a)[wi];if(a.dead||d.dead)return{error:'unidad retirada'};if(a.net||d.net)return{error:'en la Red de Emboscada'};if(a.done.includes('detonator'))return{error:'ya hizo Detonator esta activación'};if(a.done.includes('standby'))return{error:'no puede atacar: ya hizo la acción Standby en esta activación'};const nAtk=a.done.filter(x=>x==='attack').length,rapid=au.kw&&au.kw['Rapid Fire']!==undefined;if(nAtk>=(rapid?2:1))return{error:'acción repetida (ataque)'};if(!w||w.range==='melee'&&R.dist(a,d)>R.MELEE)return{error:'fuera de alcance'};
  {const eng=R.alive(S,d.owner).some(e=>R.dist(a,e)<=R.MELEE),vers=(w.kw&&w.kw.Versatile!==undefined)||w.meleeToo;
   if(w.range!=='melee'&&eng&&!vers)return{error:'trabada: ataque a distancia no permitido'};
   if(du.kw&&typeof du.kw['Heavy Armor']==='string'&&!(w.kw&&w.kw.Impact!==undefined)&&R.inArc(d,a,du.kw['Heavy Armor']))return{error:'Heavy Armor: arma sin Impact no puede añadirse desde los arcos protegidos'};
   if(w.kw&&w.kw.Fixed&&!R.inArc(a,d,w.kw.Fixed))return{error:'fuera del arco de fuego (Fixed)'}}
  if(w.range!=='melee'&&R.dist(a,d)>R.effRange(S,w.range,a)+0.001)return{error:'fuera de alcance'};
  if(S.fx&&S.fx[a.owner]&&S.fx[a.owner].analyze&&(d.obs||0)>0&&!a.aim)a.aim=1;
  if(S.fx&&S.fx[d.owner]&&S.fx[d.owner].hold&&d.sup<(du.courage||0)){d.sup+=1;R.gain(typeof S==='undefined'?null:S,d,'dodge',1)}
  a.sb=false;
  let cols=R.suppDice(w.dice.concat((w.range==='melee'&&a.name==='FX-9 Medical Droid'&&R.has(S,a.owner,'Interrogation Protocols'))?['red','red','red','red']:[]),R.suppressed(a.sup,au.courage)&&!(R.droidCanBeSuppressed===false&&au.type==='Droid Trooper'));
  let f=Dice.rollPool(rnd,'atk',cols).map((x,i)=>x);{const asAim=R.has(S,a.owner,'Calm and Collected')||R.has(S,a.owner,'Unorthodox Tactics'),maxA=opts&&opts.aimMax!==undefined?opts.aimMax:99;let used=0;a._au=0; // cada ficha de apuntar: hasta 2 dados distintos (se gasta solo mientras haya dados en blanco)
   while(used<maxA){const bl=f.map((x,i)=>x.face==='blank'?i:-1).filter(i=>i>=0);if(!bl.length)break;let src=a.aim>0?'aim':(asAim&&a.dodge>0?'dodge':null);if(!src)break;a[src]--;used++;bl.slice(0,2+((au.kw&&au.kw.Precise)||0)+((R.has(S,a.owner,'Keep them Back')&&(S.obj||[]).some(o=>Math.hypot(o.x-a.x,o.y-a.y)<=3+1e-9))?1:0)).forEach(i=>{f[i]=Dice.rollDie(rnd,'atk',f[i].color)});R.spendHook(S,a,'aim')}a._au=used}
  // Fichas de observación del defensor (reglamento: «Observe»): el atacante las gasta de 1 en 1 en el paso de repetir dados; cada una repite 1 dado de ataque. Threat Assessment: cada unidad amiga con la palabra clave a 8" de ella (≠ atacante) permite repetir 1 dado extra por ficha gastada.
  {let os=0;const ta=R.alive(S,a.owner).filter(x=>x!==a&&x.ckw&&x.ckw['Threat Assessment']!==undefined&&R.dist(x,a)<=8+1e-6).length;const blk=()=>f.map((x,i)=>x.face==='blank'?i:-1).filter(i=>i>=0);
   while((d.obs||0)>0){const bl=blk();if(!bl.length)break;d.obs--;os++;f[bl[0]]=Dice.rollDie(rnd,'atk',f[bl[0]].color);for(let k=0;k<ta;k++){const b2=blk();if(!b2.length)break;f[b2[0]]=Dice.rollDie(rnd,'atk',f[b2[0]].color)}}a._ou=os}
  f=f.map(x=>x.face);const kw=Object.assign({},w.kw||{});if(R.directive(S,a))kw.Critical=(kw.Critical||0)+1;const cfS=(w.range!=='melee'&&au.kw&&au.kw['Concentrated Fire']!==undefined)?f.filter(x=>x==='surge').length:0;if(kw.Critical)f=R.critical(f,kw.Critical);if(kw.Impact&&du.kw&&du.kw.Armor!==undefined)f=R.impact(f,kw.Impact,true);{const fx=S.fx&&S.fx[a.owner]||{};let cx=0;if(fx.teamwork)cx+=R.alive(S,a.owner).filter(x=>x!==a&&R.dist(x,a)<=3).length;if(fx.occupation&&(S.obj||[]).some(o=>Math.hypot(o.x-a.x,o.y-a.y)<=3))cx+=1;if(cx)f=R.critical(f,cx);a._sx=cfS+(kw.Suppressive||0)+(w.range!=='melee'?(fx.suppressive||0):0)+((fx.ruthless&&a.ord&&!d.ord)?1:0)+((au.kw&&au.kw.Ambush!==undefined&&d.act)?1:0)+((w.range==='melee'&&R.has(S,a.owner,"There's so Many")&&R.alive(S,a.owner).filter(x=>!x.net&&R.dist(x,d)<=R.MELEE).length>=2)?1:0)+((R.has(S,a.owner,'Withering Fire')&&a.ic===4&&w.range!=='melee'&&!d.act)?1:0)}
  {const h=a.surge>0?a:R.netSurge(S,a);if(h){const i=f.indexOf('surge');if(i>=0){f[i]='hit';h.surge--;R.spendHook(S,a,'surge')}}}
  const hits=f.filter(x=>x==='hit').length,crits=f.filter(x=>x==='crit').length;
  const noDef=du.type==='Vehicle'&&(!du.def||du.def==='None');const df=noDef?[]:Dice.rollPool(rnd,'def',Array(hits+crits+((du.kw&&du.kw['Danger Sense']!==undefined)?d.sup:0)).fill(du.def||'white')).map(x=>x.face);{const h=d.surge>0?d:R.netSurge(S,d);if(h){const i=df.indexOf('surge');if(i>=0){df[i]='block';h.surge--;R.spendHook(S,d,'surge')}}}if(R.has(S,d.owner,'Combat Shields')){const i=df.indexOf('surge');if(i>=0)df[i]='block'}const cvl=(w.kw&&w.kw['Ignore Cover']!==undefined)?0:R.coverLevel(S,d,a);const dfc=R.coverConvert(df,cvl===2?'heavy':cvl===1?'light':'none');let bl=dfc.filter(x=>x==='block').length;let dodged=0;{const agi=R.has(S,d.owner,'Agility Training'),cap=agi?hits+crits:hits;if(d.dodge>0&&cap>0){dodged=Math.min(d.dodge,cap);d.dodge-=dodged;for(let k=0;k<dodged;k++)R.spendHook(S,d,'dodge');if(du.kw&&du.kw.Nimble!==undefined)d.dodge+=1}}
  bl=R.pierce(bl,(w.range==='melee'&&du.kw&&du.kw.Immune!==undefined)?0:(kw.Pierce||0));let dmg=Math.max(0,hits+crits-dodged-bl);if(dmg>0&&d.ic===0){const bgs=R.alive(S,d.owner).filter(x=>x!==d&&x.ckw&&x.ckw.Bodyguard!==undefined&&R.dist(x,d)<=6+1e-6);if(bgs.length){const ch=R.pick(S,d.owner,'Bodyguard: ¿quién sufre las heridas de '+d.name+'?',['No (las sufre '+d.name+')'].concat(bgs),o=>typeof o==='string'?0:(o.w>Math.min(o.ckw.Bodyguard||1,dmg)?1+o.w:-1));if(ch&&typeof ch!=='string'){const tk=Math.min(ch.ckw.Bodyguard||1,dmg);ch.w-=tk;dmg-=tk;S.note&&S.note('Bodyguard: '+ch.name+' ('+ch.id+') sufre '+tk+' herida(s) en lugar de '+d.name);if(ch.w<=0){ch.dead=true;a.killedAct=true}}}}d.w-=dmg;if(d.w<=0){d.dead=true;a.killedAct=true;if(d.vehicle&&S.mission==='vehicle'){S.over=true;S.win=1}const fx=S.fx&&S.fx[a.owner]||{};if(fx.shock)R.alive(S,d.owner).forEach(e=>{if(R.dist(e,d)<=6)R.gainSupp(D,S,e,1,rnd)});if(fx.onward&&a.ord)a.freeMove=true}
  {const fx=S.fx&&S.fx[a.owner]||{};if(fx.target&&w.range!=='melee')d.obs=(d.obs||0)+1};
  {const sg=R.has(S,a.owner,'Surgical Strike')?Math.min(a.aim||0,opts&&opts.surgical!==undefined?opts.surgical:Math.floor((a.aim||0)*0.5)):0;if(sg){a.aim-=sg;a._sx=(a._sx||0)+sg;for(let k=0;k<sg;k++)R.spendHook(S,a,'aim')}}
  {const pr=R.gainSupp(D,S,d,1+(a._sx||0),rnd);if(pr&&!a.dead&&au.kw&&au.kw['Unrelenting Advance']!==undefined){a.freeMove=true;a.uaPending=true;S.note&&S.note('Unrelenting Advance: '+a.name+' puede hacer un movimiento de velocidad 1')}}a._sx=0; a.acted=true;a.done.push('attack');if(au.kw&&au.kw['ARC Training']!==undefined&&!a.dead)R.gain(typeof S==='undefined'?null:S,a,'dodge',1);if(w.range!=='melee'&&au.kw&&au.kw['Fire and Displace']!==undefined&&!a.dead&&R.canAct(a.done,'dash'))a.fdPending=true;if(au.kw&&au.kw['Mandalorian Training']!==undefined&&!a.dead){const al=R.alive(S,a.owner).filter(x=>x!==a&&!x.net&&R.dist(x,a)<=6+1e-6);const ch=R.pick(S,a.owner,'Mandalorian Training: ¿quién gana 1 ficha de Aim?',['Ninguna'].concat(al),o=>typeof o==='string'?0:1/(1+(o.aim||0)));if(ch&&typeof ch!=='string'){R.gain(typeof S==='undefined'?null:S,ch,'aim',1);S.note&&S.note('Mandalorian Training: '+ch.name+' ('+ch.id+') gana 1 aim')}}if(R.has(S,a.owner,'Fire on my Target!')&&!d.dead&&(a.name==='Rebel Pathfinder'||(a.name==='Rebel Trooper'&&!/DLT/.test(a.sub||'')))){d.obs=(d.obs||0)+2;S.note&&S.note('Fire on my Target!: '+d.name+' ('+d.id+') gana 2 observaciones')}if(!d.dead&&R.has(S,d.owner,'Tricky'))R.tricky(D,S,d,a,rnd);if(R.has(S,a.owner,"I'm with you Brother"))R.brother(D,S,a,rnd);const res={hits,crits,blocks:bl,dmg,dead:d.dead,aimSpent:a._au||0,obsSpent:a._ou||0};R.sbTrigger(S,a,'attack');return res};
// Arcos de fuego (Fixed X): frontal/trasero/laterales de 90° respecto a la orientación u.face; el defensor basta que esté parcialmente dentro (tolerancia = radio de peana)
R.inArc=(a,d,spec)=>{const f=typeof a.face==='number'?a.face:0,dx=d.x-a.x,dy=d.y-a.y,dist=Math.hypot(dx,dy)||1e-9,ang=Math.atan2(dy,dx),tol=Math.asin(Math.min(1,0.7/dist));
  const inside=c=>{let df=Math.abs(((ang-(f+c)+Math.PI*3)%(Math.PI*2))-Math.PI);return df<=Math.PI/4+tol};
  const L=String(spec).toLowerCase();return(L.includes('front')&&inside(0))||(L.includes('rear')&&inside(Math.PI))||(L.includes('side')&&(inside(Math.PI/2)||inside(-Math.PI/2)))};
R.followLead=(S,u,k)=>{if(!R.has(S,u.owner,'Follow my Lead')||u.name!=='Imperial Special Forces')return;const o=R.alive(S,u.owner).filter(x=>x.name==='Scout Trooper'&&!x.net&&!x.vehicle&&R.dist(u,x)<=6+1e-9);if(!o.length)return;const t=R.pick(S,u.owner,'Follow my Lead: ¿qué Scout Trooper gana 1 ficha de '+(k==='aim'?'apuntar':'esquivar')+'?',o.concat([{id:'-',name:'ninguno',none:true}]),x=>x.none?-1:1);if(t&&!t.none){if(k==='aim')R.gain(typeof S==='undefined'?null:S,t,'aim',1);else R.gain(typeof S==='undefined'?null:S,t,'dodge',1);if(S.note)S.note('Follow my Lead: '+t.name+' ('+t.id+') gana 1 ficha de '+(k==='aim'?'apuntar':'esquivar'))}};
R.aim=(S,id)=>{const u=S.units[id];if(!R.canAct(u.done,'aim'))return{error:'acción repetida'};R.gain(typeof S==='undefined'?null:S,u,'aim',1);R.followLead(S,u,'aim');u.aimedNow=true;u.done.push('aim');if(R.has(S,u.owner,'Flexible Training'))R.gain(typeof S==='undefined'?null:S,u,'surge',1);return{ok:true}};
R.dodge=(S,id)=>{const u=S.units[id];if(!R.canAct(u.done,'dodge'))return{error:'acción repetida'};R.gain(typeof S==='undefined'?null:S,u,'dodge',1);R.followLead(S,u,'dodge');u.done.push('dodge');if(R.has(S,u.owner,'Flexible Training'))R.gain(typeof S==='undefined'?null:S,u,'surge',1);return{ok:true}};
R.moveLen=sp=>[75,125,175][Math.max(1,Math.min(3,Math.round(sp)))-1]/25.4; // herramientas de velocidad estándar (mm→")
R.fdDash=(S,id,x,y,speed)=>{const u=S.units[id];if(!u||!u.fdPending)return{error:'Fire and Displace no disponible'};const r=R.move(S,id,x,y,speed||1,true);if(!r.error)u.fdPending=false;return r};
R.freeMove=(S,id,x,y)=>{const u=S.units[id];if(!u.freeMove)return{error:'sin movimiento gratis'};if(Math.hypot(u.x-x,u.y-y)>R.moveLen(1)+0.001)return{error:'movimiento inválido'};u.x=x;u.y=y;u.freeMove=false;u.sb=false;R.sbTrigger(S,u,'move');return{ok:true}};
// Palabras clave tras mover (acción de movimiento, no Dash — HIPÓTESIS: «move action» ≠ «dash action» en Spec-Ops): Agile X (+X esquiva) y Tactical X (+X apuntar)
R.afterMove=u=>{const k=u.ckw||{};if(k.Agile!==undefined)R.gain(typeof S==='undefined'?null:S,u,'dodge',(k.Agile||1));if(k.Tactical!==undefined)R.gain(typeof S==='undefined'?null:S,u,'aim',(k.Tactical||1))};
R.move=(S,id,x,y,speed,dash)=>{const u=S.units[id],act=dash?'dash':'move';if(!R.canAct(u.done,act))return{error:'acción repetida'};if(u.net)return{error:'en la Red de Emboscada'};if(u.vehicle)return{error:'Stationary'};if(!dash&&u.noMove)return{error:'no puede mover (salió de la Red de Emboscada), sí correr'};
  const max=R.moveLen(dash?(S.mission==='codes'&&u.owner===0&&u.adv&&R.mic(S,u)===2?2:R.dash.speed):(u.spd3?Math.max(speed,3):speed));
  if(Math.hypot(u.x-x,u.y-y)>max+0.001||x<0||y<0||x>R.board.w||y>R.board.h)return{error:'movimiento inválido'};if(Math.hypot(u.x-x,u.y-y)>0.01)u.face=Math.atan2(y-u.y,x-u.x);u.x=x;u.y=y;u.done.push(act);u.sb=false;if(!dash)R.afterMove(u);if(!dash&&u.spd3&&u.obsOnMove){u.obsOnMove=false;R.gain(S,u,'obs',1)}; R.sbTrigger(S,u,'move');return{ok:true}};
// Misión «Shifting Priorities»: 3 objetivos; jugador 0 = azul (abajo), jugador 1 = rojo (arriba).
R.OBJ=[{x:7,y:21},{x:18,y:18},{x:29,y:15}];
// Terreno simplificado: piezas circulares con cobertura ligera/pesada (sin bloqueo de LOS todavía).
R.terrain=rnd=>{const t=[],kinds=['light','heavy','light','heavy','light','light'];for(let i=0;i<6;i++){let x,y,ok,n=0;do{x=4+rnd()*28;y=8+rnd()*20;ok=t.every(o=>Math.hypot(o.x-x,o.y-y)>7)&&R.OBJ.every(o=>Math.hypot(o.x-x,o.y-y)>5);n++}while(!ok&&n<50);if(ok)t.push({x,y,r:2.5,cover:kinds[i]})}return t};
R.coverOf=(S,u)=>{let c='none';if(S.mission==='vehicle'&&S.vehicleId&&u.owner===0&&!u.vehicle){const v=S.units[S.vehicleId];if(v&&!v.dead&&R.dist(v,u)<=R.VEH_CONTACT)return'heavy'}for(const t of S.terrain||[])if(Math.hypot(t.x-u.x,t.y-u.y)<=t.r){if(t.cover==='heavy')return'heavy';c='light'}return c};
R.coverLevel=(S,u,atk)=>{let n={none:0,light:1,heavy:2}[R.coverOf(S,u)];const ss=atk&&atk.ckw&&atk.ckw.Sharpshooter;if(R.condActive(S,'inclement')&&!(atk&&(atk.aimedNow||R.ign(S,atk.owner,'inclement'))))n=Math.min(2,n+1);if(u&&u.ckw&&u.ckw['Stealth Armor']!==undefined)n=Math.min(2,n+1);if(ss)n=Math.max(0,n-ss);return n};
R.setupMission=S=>{S.mission='shifting';S.obj=R.OBJ.map(o=>Object.assign({},o));S.prio=null;S.extra=false;return S};
R.rollPriority=(S,rnd)=>{const f=Dice.rollDie(rnd,'atk','black').face;S.prio=f==='crit'?2:f==='surge'?0:f==='hit'?1:null;return f};
R.control=(S,o)=>{const c=[0,0];for(const u of Object.values(S.units))if(!u.dead&&!u.net&&!u.res&&R.dist(u,{x:o.x,y:o.y,rad:0})<=3)c[u.owner]+=(R.mic(S,u)===2?2:1);return c[0]>c[1]?0:c[1]>c[0]?1:null};
R.scoreEnd=S=>{if(!S.obj)return;S.obj.forEach((o,i)=>{const c=R.control(S,o);if(c!==null)S.score[c]+=1+(S.prio===i?1:0)})};
R.winner=S=>{const[a,b]=S.score;if(a>=7||b>=7)return a>b?0:b>a?1:null;return undefined}; // undefined = sigue
const SPEC_TIE_CAP=12;R.endRound=(D,S,rnd)=>{const _sbHad=Object.values(S.units).filter(u=>!u.dead&&u.sb).map(u=>u.id),_keep=[];
  for(let p=0;p<2;p++)if(R.has(S,p,'Vigilant')){let c=R.alive(S,p).filter(u=>u.ut==='Trooper'&&(u.dodge||0)>0);for(let k=0;k<3&&c.length;k++){const t=R.pick(S,p,'Vigilant: elige una unidad trooper que conserva 1 ficha de esquiva ('+(k+1)+'/3)',c.concat([{id:'-',name:'ninguna',none:true,dodge:0}]),x=>x.none?-1:x.dodge);if(!t||t.none)break;_keep.push(t.id);c=c.filter(x=>x!==t)}}
  for(const u of Object.values(S.units)){if(u.dead)continue;u.done=[];u.sb=false;u.acted=false;u.aim=0;u.dodge=0;u.obs=0;u.surge=0;u.aimedNow=false;u.ord=false;u.freeMove=false;u.uaPending=false;u.ftrPending=false;u.fdPending=false;u.spd3=false;u.obsOnMove=false}
  _keep.forEach(id=>{const u=S.units[id];if(u&&!u.dead)u.dodge=1});for(const id of _sbHad){const u=S.units[id];if(u&&!u.dead&&R.has(S,u.owner,'Guard Duty')&&u.name==='Stormtrooper'){R.gain(typeof S==='undefined'?null:S,u,'aim',1);S.note&&S.note('Guard Duty: '+u.name+' ('+u.id+') gana 1 apuntar')}}
  S.fx=[{},{}];
  if(S.mission==='shields'){R.shReinforce(D,S,rnd);if(!S.over&&S.round>=S.max){S.over=true;S.win=1}S.round++;S.first=1-S.first;if(!S.over)R.shRound4(D,S);return S}
  if(S.mission==='codes'){R.sweep(D,S);const c=R.codesWin(S);if(c){S.over=true;S.win=0}else if(S.round>=S.max){S.over=true;S.win=1}S.round++;S.first=1-S.first;return S}
  if(S.mission==='vehicle'){const v=S.units[S.vehicleId];if(v&&v.dead){S.over=true;S.win=1}else if(S.round>=S.max){S.over=true;S.win=0}S.round++;S.first=1-S.first;return S}
  R.scoreEnd(S);const w=R.winner(S);const [a,b]=S.score;
  if(w!==undefined&&w!==null){S.over=true;S.win=w}
  else if(S.round>=S.max&&a!==b){S.over=true;S.win=a>b?0:1}
  else if(S.round>=S.max+1&&!(a>=7&&b>=7)){S.over=true;S.win=null} // tras la ronda extra (si ambos llegaron a 7 PV empatados la partida sigue hasta que uno supere al otro: Spec-Ops «Winning the game»)
  else if(S.round>=S.max+SPEC_TIE_CAP){S.over=true;S.win=null} // tope de seguridad (no está en las reglas) para que una partida con empate ≥7 PV eterno acabe
  else if(!R.alive(S,0).length||!R.alive(S,1).length){S.over=true;S.win=R.alive(S,0).length?0:R.alive(S,1).length?1:null}
  S.round++;S.first=1-S.first;if(!S.over&&S.obj&&S.round>=2)R.rollPriority(S,rnd);return S};

// ===== Misión «Disabled Vehicle» (Spec-Ops p.7) =====
R.VEH_CONTACT=0.15; // contacto de peana con el vehículo (distancia entre bordes)
R.AMBUSH_PTS=[{x:18,y:3},{x:18,y:33},{x:3,y:18},{x:33,y:18}]; // medidos sobre la cuadrícula del mapa (6 celdas de 6"): marcas blancas = 3" desde el borde
R.CORNERS=[{x:1.5,y:1.5},{x:34.5,y:1.5},{x:1.5,y:34.5},{x:34.5,y:34.5}]; // cuadrados de 3" en las cuatro esquinas (zona del emboscador)
R.setupVehicle=(D,S,rnd,opt)=>{opt=opt||{};S.mission='vehicle';S.obj=null;S.prio=null;S.pts=R.AMBUSH_PTS.map(p=>Object.assign({},p));
  const fac=D.squads[S.sq[0]].faction,vk=Object.keys(D.units).find(k=>{const u=R.unit(D,k);return u&&u.name==='Immobilized Vehicle'&&u.faction===fac});
  const vu=R.unit(D,vk);const vid='v0';S.vehicleId=vid;
  S.units[vid]={id:vid,owner:0,vehicle:true,ckw:vu.kw||{},key:vk,name:vu.name,w:vu.wounds,max:vu.wounds,sup:0,x:18,y:18,face:typeof opt.face==='number'?opt.face:Math.PI/2,done:[],acted:false,dead:false};
  // defensor: todas sus unidades en contacto de peana con el vehículo (anillo)
  const defs=Object.values(S.units).filter(u=>u.owner===0&&!u.vehicle);defs.forEach((u,i)=>{const a=-Math.PI/2+i*2*Math.PI/defs.length;u.x=18+Math.cos(a)*(R.VEH_R+0.49+0.02);u.y=18+Math.sin(a)*(R.VEH_R+0.49+0.02);u.face=a});
  // emboscador: cada unidad se despliega en su zona o empieza en la Red de Emboscada
  const pn=typeof opt.netProb==='number'?opt.netProb:0.5;let k=0;
  Object.values(S.units).filter(u=>u.owner===1).forEach(u=>{if(rnd()<pn){u.net=true;u.x=-100;u.y=-100}else{const c=R.CORNERS[k%4];{const j=(k/4|0)%9;u.x=c.x+((j%3)-1)*0.9;u.y=c.y+((j/3|0)-1)*0.9;u.face=Math.atan2(18-u.y,18-u.x)}k++}});
  S.terrain=(S.terrain||[]).filter(t=>Math.hypot(t.x-18,t.y-18)>R.VEH_R+t.r+1&&S.pts.every(p=>Math.hypot(t.x-p.x,t.y-p.y)>t.r+1.2));
  return S};
// Al inicio de la activación: la unidad en la Red se coloca en contacto con un Punto de Emboscada y gana 1 Detonador; no puede mover (sí correr)
R.ambushEnter=(S,u,ptIdx)=>{let best=0;if(typeof ptIdx==='number')best=ptIdx;else{const v=S.units[S.vehicleId];best=S.pts.map((p,i)=>[Math.hypot(p.x-v.x,p.y-v.y),i]).sort((a,b)=>a[0]-b[0])[0][1]}
  const p=S.pts[best],a=Math.atan2(18-p.y,18-p.x);u.x=p.x+Math.cos(a)*0.9;u.y=p.y+Math.sin(a)*0.9;u.net=false;u.det=1;u.noMove=true;u.entered=true;u.face=a;return{point:best}};
// Acción «Ambush Point»: la unidad en contacto con un Punto de Emboscada vuelve a la Red (no en la activación en que entró)
R.ambushPoint=(S,id)=>{const u=S.units[id];if(S.mission!=='vehicle'||u.owner!==1||u.net)return{error:'no aplicable'};if(u.entered)return{error:'no puede en la activación en que entró'};
  if(!R.canAct(u.done,'ambush'))return{error:'acción repetida'};if(!S.pts.some(p=>Math.hypot(p.x-u.x,p.y-u.y)<=1.5))return{error:'no está en contacto con un Punto de Emboscada'};u.net=true;u.x=-100;u.y=-100;u.done.push('ambush');return{ok:true}};
// Rearm (unidades ⬡ del emboscador a 3" de otra ⬡ amiga): gana 1 Detonator (máx. 1). Repair Vehicle (unidades ⬡ del defensor en contacto de peana con el vehículo): retira 1 herida.
R.canRearm=(S,u)=>S.mission==='vehicle'&&!!u&&u.owner===1&&!u.dead&&!u.net&&R.mic(S,u)===2&&R.alive(S,1).some(o=>o.id!==u.id&&!o.net&&R.mic(S,o)===2&&R.dist(u,o)<=3+1e-9);
R.rearm=(S,id)=>{const u=S.units[id];if(!R.canRearm(S,u))return{error:'no aplicable o sin unidad ⬡ amiga a 3"'};
  if(u.det>0)return{error:'ya tiene un Detonador'};if(!R.canAct(u.done,'rearm'))return{error:'acción repetida'};u.det=1;u.acted=true;u.done.push('rearm');return{ok:true}};
R.repairVehicle=(S,id)=>{const u=S.units[id],v=S.units[S.vehicleId];if(S.mission!=='vehicle'||!u||u.owner!==0||u.dead||u.net||R.mic(S,u)!==2||!v||v.dead)return{error:'no aplicable'};if(R.dist(u,v)>R.MELEE)return{error:'sin contacto de peana con el vehículo'};
  if(v.w>=v.max)return{error:'el vehículo no está dañado'};if(!R.canAct(u.done,'repair'))return{error:'acción repetida'};v.w++;u.acted=true;u.done.push('repair');return{ok:true,w:v.w}};
// Acción «Detonator»: 10 dados blancos de ataque, −1 por pulgada completa de distancia; 1 herida por Crit/Hit/Surge
R.detonate=(D,S,id,rnd)=>{const u=S.units[id],v=S.units[S.vehicleId];if(S.mission!=='vehicle'||u.owner!==1||u.net)return{error:'no aplicable'};
  if(!(u.det>0))return{error:'sin Detonador'};if(u.done.includes('attack'))return{error:'ya atacó esta activación'};if(!R.canAct(u.done,'detonator'))return{error:'acción repetida'};
  const full=Math.floor(R.dist(u,v)+1e-9),n=Math.max(0,10-full);let dmg=0;for(let i=0;i<n;i++){let f=Dice.rollDie(rnd,'atk','white').face;if(!(f==='crit'||f==='hit'||f==='surge')&&u.ckw&&u.ckw['Interface Protocols']!==undefined)f=Dice.rollDie(rnd,'atk','white').face;if(f==='crit'||f==='hit'||f==='surge')dmg++}
  v.w-=dmg;if(v.w<=0){v.dead=true;S.over=true;S.win=1}u.det=0;u.acted=true;u.done.push('detonator');return{dice:n,dmg,dead:v.dead}};



// ===== Cargas (Loadout cards): efectos implementados =====
// Elección opcional: si el jugador humano tiene S.ask[p] se le pregunta (popup); si no, heurística de la IA (no aprendida: pendiente de autoaprendizaje)
R.pick=(S,p,label,opts,score)=>{if(!opts.length)return null;if(S.ask&&S.ask[p])return S.ask[p](label,opts);return opts.reduce((a,b)=>score(b)>score(a)?b:a)};

// Ganchos al GASTAR fichas: Pack Hunters (otra unidad amiga del mismo rango a ≤6" puede ganar una ficha igual) y Linked Learned (droide trooper → otro droide trooper sin ficha de apuntar a ≤6")
R.spendHook=(S,u,kind)=>{if(!S.ld||u.vehicle)return;const p=u.owner;
  if(R.has(S,p,'Pack Hunters')){const o=R.alive(S,p).filter(x=>x!==u&&!x.vehicle&&!x.cov&&x.ic===u.ic&&R.dist(u,x)<=6);const t=R.pick(S,p,'Pack Hunters: ¿qué unidad gana 1 ficha de '+kind+'?',o,x=>-(x[kind]||0));if(t){t[kind]=(t[kind]||0)+1;S.note&&S.note('Pack Hunters: '+t.name+' gana 1 ficha de '+kind)}}
  if(kind==='aim'&&R.has(S,p,'Linked Learned')&&u.ut==='Droid Trooper'){const o=R.alive(S,p).filter(x=>x!==u&&x.ut==='Droid Trooper'&&!x.aim&&R.dist(u,x)<=6);const t=R.pick(S,p,'Linked Learned: ¿qué droide gana 1 ficha de apuntar?',o,x=>x.w);if(t){R.gain(typeof S==='undefined'?null:S,t,'aim',1);S.note&&S.note('Linked Learned: '+t.name+' gana 1 ficha de apuntar')}}};
// Al inicio de la Fase de Activación (tras resolver las cartas): Dug In (1.ª ronda), Desperation (última), Priority Target
R.roundStartLD=(D,S,rnd)=>{const out=[];for(let p=0;p<2;p++){const us=R.alive(S,p).filter(u=>!u.vehicle&&!u.cov);if(R.has(S,p,'Networked Calculations'))R.alive(S,p).filter(R.isNetNode).forEach(n=>{R.gain(typeof S==='undefined'?null:S,n,'surge',3);out.push('Networked Calculations: '+n.name+' ('+n.id+') gana 3 fichas de surge')});
  if(S.round===1&&R.has(S,p,'Dug In')){us.forEach(u=>R.gain(typeof S==='undefined'?null:S,u,'dodge',1));out.push('Dug In: cada unidad de '+(p?'rival':'tu')+' escuadra gana 1 ficha de esquiva')}
  if(S.round===S.max&&R.has(S,p,'Desperation')){us.forEach(u=>{u.sup=0});out.push('Desperation: cada unidad se recupera')}
  // INDEPENDENT: Aim/Dodge X — al inicio de la Fase de Activación, si la unidad no tiene ficha de orden, gana X fichas (Mobility/Offensive Calibration, Advanced AI, Fan Out)
  {const ind=(u,k)=>{if(u.ord)return;if(k==='aim')R.gain(typeof S==='undefined'?null:S,u,'aim',1);else R.gain(typeof S==='undefined'?null:S,u,'dodge',1);out.push('Independent: '+u.name+' ('+u.id+') gana 1 ficha de '+(k==='aim'?'apuntar':'esquivar'))};
   if(R.has(S,p,'Mobility Calibration'))us.forEach(u=>ind(u,'dodge'));if(R.has(S,p,'Offensive Calibration'))us.forEach(u=>ind(u,'aim'));
   if(R.has(S,p,'Advanced AI'))us.filter(u=>u.name==='B2 Super Battle Droid').forEach(u=>ind(u,'aim'));
   if(R.has(S,p,'Fan Out'))us.filter(u=>u.name==='Imperial Special Forces'&&u.sub==='Trooper'&&!u.ord&&!us.some(c=>c.name==='Imperial Special Forces'&&c.sub==='Captain'&&R.dist(u,c)<=8+1e-9)).forEach(u=>{ind(u,R.pick(S,p,'Fan Out: ¿ficha de apuntar o de esquivar?',['aim','dodge'],o=>o==='aim'?2:1))})}
  R.alive(S,p).filter(v=>v.vehicle&&v.ckw&&v.ckw['Combined Arms']!==undefined).forEach(v=>{const al=R.alive(S,v.owner).filter(x=>x!==v&&!x.vehicle&&!x.net&&R.dist(v,x)<=6+1e-6);if(!al.length)return;const ch=R.pick(S,v.owner,'Combined Arms: ¿qué unidad gana 1 ficha de Standby?',['Ninguna'].concat(al),o=>typeof o==='string'?0:(o.sb?0:1));if(ch&&typeof ch!=='string'){ch.sb=true;out.push('Combined Arms: '+ch.name+' ('+ch.id+') gana 1 ficha de Standby')}});
  R.alive(S,p).filter(v=>v.vehicle&&v.ckw&&v.ckw['Supply Cache']!==undefined).forEach(v=>{const al=R.alive(S,v.owner).filter(x=>x!==v&&!x.vehicle&&!x.net&&R.dist(v,x)<=6+1e-6);if(!al.length)return;const ch=R.pick(S,v.owner,'Supply Cache: ¿qué unidad gana 1 aim y 1 dodge?',['Ninguna'].concat(al),o=>typeof o==='string'?0:1/(1+(o.aim||0)+(o.dodge||0)));if(ch&&typeof ch!=='string'){R.gain(typeof S==='undefined'?null:S,ch,'aim',1);R.gain(typeof S==='undefined'?null:S,ch,'dodge',1);out.push('Supply Cache: '+ch.name+' ('+ch.id+') gana 1 aim y 1 dodge')}});
  us.forEach(u=>{const k=u.ckw&&u.ckw.Reliable;if(k!==undefined){R.gain(typeof S==='undefined'?null:S,u,'surge',(k||1));out.push('Reliable: '+u.name+' ('+u.id+') gana '+(k||1)+' ficha de surge')}});
  if(R.has(S,p,'Priority Target')){const foes=R.alive(S,1-p).filter(f=>!f.vehicle&&!f.net);const ch=[];for(let k=0;k<2;k++){const o=foes.filter(f=>!ch.includes(f));const t=R.pick(S,p,'Priority Target: elige un enemigo (observación)',o,f=>f.w);if(t){ch.push(t);t.obs=(t.obs||0)+1}}out.push('Priority Target: '+ch.map(f=>f.name).join(' y ')+' ganan 1 observación')}}return out};
// Inicio de la activación de una unidad: Complete the Mission / Mission Tactics / Aggressive Strategy (a ≤3" de una ficha de objetivo)
R.activationStartLD=(S,id)=>{const u=S.units[id],out=[];if(u&&!u.dead){u._aiM=null;if(!u.ord){const ak=R.aiKind(S,u);if(ak){u._aiM=ak;if(S._D&&R.aiPossible(S._D,S,u))out.push('AI: '+(ak==='D'?'Dash':ak==='AM'?'Attack o Move':'Attack')+': sin ficha de orden boca arriba, su primera acción debe ser '+(ak==='D'?'un Dash':ak==='AM'?'un ataque o un movimiento':'un ataque')+' (si puede)')}}}if(u&&!u.dead&&u.ckw&&u.ckw.Inspire!==undefined){const t=R.alive(S,u.owner).filter(x=>x.id!==u.id&&x.sup>0&&R.dist(u,x)<=6+1e-6).sort((a,b)=>b.sup-a.sup)[0];if(t){const m=Math.min(t.sup,u.ckw.Inspire||1);t.sup-=m;out.push('Inspire: '+t.name+' ('+t.id+') pierde '+m+' supresión')}}if(u&&!u.dead&&u.ckw&&u.ckw['For the Republic!']!==undefined&&!u.net){u.freeMove=true;u.uaPending=true;u.ftrPending=true;out.push('For the Republic!: dash gratis (velocidad 1) para esta unidad y hasta 1 unidad amiga a 6"')}if(!u||u.dead||!S.obj)return out;if(!S.obj.some(o=>R.dist(u,{x:o.x,y:o.y,rad:0})<=3))return out;
  if(R.has(S,u.owner,'Complete the Mission')){R.gain(typeof S==='undefined'?null:S,u,'surge',1);if(u.sup>0)u.sup--;out.push('Complete the Mission: +1 surge y −1 supresión')}
  if(R.has(S,u.owner,'Mission Tactics')){R.gain(typeof S==='undefined'?null:S,u,'surge',1);out.push('Mission Tactics: +1 surge')}
  if(R.has(S,u.owner,'Aggressive Strategy')){R.gain(typeof S==='undefined'?null:S,u,'aim',1);if(u.sup>0)u.sup--;out.push('Aggressive Strategy: +1 apuntar y −1 supresión')}return out};
// Push them Back!: cuando un enemigo entra en pánico, una unidad amiga elegida pierde 1 supresión
R.onPanic=(D,S,u)=>{const p=1-u.owner;if(!R.has(S,p,'Push them Back!'))return null;const o=R.alive(S,p).filter(x=>x.sup>0&&!x.vehicle);const t=R.pick(S,p,'Push them Back!: elige una unidad amiga que pierde 1 supresión',o,x=>x.sup);if(t){t.sup--;S.note&&S.note('Push them Back!: '+t.name+' pierde 1 supresión');return t}return null};
// Avengers: tras ser derrotada una unidad amiga, otra unidad amiga elegida gana Apuntar o Esquiva
R.ldAfterAttack=(D,S)=>{for(const u of Object.values(S.units))if(u.dead&&!u._av&&!u.vehicle){u._av=true;const p=u.owner;if(!R.has(S,p,'Avengers'))continue;const o=R.alive(S,p).filter(x=>!x.vehicle&&!x.cov);const t=R.pick(S,p,'Avengers: elige otra unidad amiga',o,x=>x.w);if(t){if(!t.aim){t.aim=1;S.note&&S.note('Avengers: '+t.name+' gana 1 ficha de apuntar')}else{R.gain(typeof S==='undefined'?null:S,t,'dodge',1);S.note&&S.note('Avengers: '+t.name+' gana 1 ficha de esquiva')}}}};

// ===== Covert Deploy (Spec-Ops p.2, «Covert Deploy») =====
// Cartas de carga que lo conceden (texto leído de la imagen de la carta): slot 3 de Bright Tree Allies (3B Home Territory: Ewok Hunter), ARC Troopers (3A Covert Deployment: ARC Trooper, DC-15x Long Rifle y ARC Trooper, Jet Pack) e Imperial Special Forces (3A Ambush: Captain y Trooper; al colocarse gana 1 ficha de apuntar o esquivar)
R.COVERT_RULES={'Home Territory':l=>/^Ewok Hunter/i.test(l),'Covert Deployment':l=>/^ARC Trooper, (DC-15x Long Rifle|Jet Pack)$/i.test(l),'Ambush':l=>/^Imperial Special Forces, (Captain|Trooper)$/i.test(l)};
R.covert.range=10; // «deploy a unit … at 10” of the revealed order token» (HIPÓTESIS: «at» = a 10" o menos, como los demás «at 3”»)
R.setupCovert=(D,S)=>{S.tokens=[[],[]];for(let p=0;p<2;p++){const side=S.lo&&S.lo[p]&&S.lo[p][2];const lc=D.loadoutCards.find(c=>c.squad===S.sq[p]&&c.slot===3&&c.side===side);const rule=lc&&R.COVERT_RULES[lc.title];if(!rule)continue;
  for(const u of Object.values(S.units))if(u.owner===p&&rule(u.label||'')){u.cov=true;u.net=true;S.tokens[p].push({uid:u.id,ic:u.ic,x:u.x,y:u.y});u.x=-100;u.y=-100;if(lc.title==='Ambush')u.covGain=true}}return S};
// En cualquier Fase Final el jugador revela una ficha y despliega una unidad del mismo rango a ≤10" de la ficha (uid = unidad de ese rango con Despliegue Encubierto)
R.covertReveal=(S,p,ti,uid,x,y,gain)=>{const t=S.tokens&&S.tokens[p][ti];if(!t)return{error:'sin ficha'};const u=S.units[uid];if(!u||!u.cov||u.owner!==p||u.ic!==t.ic)return{error:'unidad no válida para esa ficha'};
  if(Math.hypot(x-t.x,y-t.y)>R.covert.range+1e-6||x<0||y<0||x>R.board.w||y>R.board.h)return{error:'fuera de 10" de la ficha'};
  u.cov=false;u.net=false;u.x=x;u.y=y;u.face=Math.atan2(R.board.h/2-y,R.board.w/2-x);if(u.covGain){const g=gain==='dodge'?'dodge':'aim';u[g]=(u[g]||0)+1;if(g==='aim')u.aimedNow=false}
  S.tokens[p].splice(ti,1);return{ok:true,gain:u.covGain?(gain==='dodge'?'dodge':'aim'):null}};
// IA: decisión opcional con peso aprendible W.cov (probabilidad por Fase Final) y punto elegido hacia el enemigo más cercano
R.covertAI=(D,S,p,W,rnd)=>{const out=[];if(!S.tokens)return out;const pr=typeof W.cov==='number'?Math.min(1,Math.max(0,W.cov)):.5;
  for(let ti=S.tokens[p].length-1;ti>=0;ti--){if(rnd()>=pr)continue;const t=S.tokens[p][ti];const cand=Object.values(S.units).filter(u=>u.owner===p&&u.cov&&u.ic===t.ic);if(!cand.length)continue;
   const foes=R.alive(S,1-p).filter(f=>!f.net);let best=null;for(let a=0;a<8;a++)for(const r of[4,8,10]){const x=Math.min(36,Math.max(0,t.x+Math.cos(a*Math.PI/4)*r)),y=Math.min(36,Math.max(0,t.y+Math.sin(a*Math.PI/4)*r));const cvx=R.coverOf(S,{x,y});const sc=(foes.length?-Math.min.apply(null,foes.map(f=>Math.hypot(f.x-x,f.y-y)))*(W.covAggr===undefined?1:W.covAggr):0)+(W.covCov||0)*(cvx==='heavy'?1.5:cvx==='light'?.8:0);if(!best||sc>best.sc)best={x,y,sc}}
   const g=(W.covAim?W.covAim>0:rnd()<.5)?'aim':'dodge';const r=R.covertReveal(S,p,ti,cand[0].id,best.x,best.y,g);if(r.ok)out.push({uid:cand[0].id,x:best.x,y:best.y,gain:r.gain})}return out};

// ===== Misión «Transmit the Codes!» (Spec-Ops p.6) =====
// Medido sobre el mapa renderizado a 200 dpi (cotas blancas): T1 = 12" desde el borde izq. y 8" desde el borde sup.; T2 = 24" (12" desde el borde sup.? la cota vertical mide 12" hasta el borde superior) → (24,12); T3 = 8" del borde dcho. y 12" del inferior → (28,24).
R.TX=[{x:12,y:8},{x:24,y:12},{x:28,y:24}];
// Zonas del defensor (azul): rectángulo sup. centrado en la cota de T1 (x=12): 6"×3"; rectángulo dcho. centrado en la cota de T3 (y=24): 3"×6". HIPÓTESIS: el dibujo mide ~7,2" en el lado largo (las cotas dicen 6")
R.DZ=[{x0:9,y0:0,x1:15,y1:3},{x0:33,y0:21,x1:36,y1:27}];
R.CZ={x0:0,y0:27,x1:9,y1:36}; // Crack Squad (rojo): 9"×9" esquina inferior izquierda (medido: 8,9")
R.TX_R=0.5;R.TX_CONTACT=0.15; // HIPÓTESIS: tamaño de la ficha Transmitter no dado en el PDF
R.ADV_R=3;  // «at 3”» del texto
R.TOK_R=0.5; // HIPÓTESIS: tamaño de las fichas (no dado). Reclamar una ficha exige contacto de peana (Spec-Ops p.2: «A trooper unit must be in base contact with an unclaimed objective token»)
R.setupCodes=(D,S,rnd,opt)=>{S.mission='codes';S.obj=null;S.prio=null;S.tx=R.TX.map(t=>({x:t.x,y:t.y,claimed:true}));S.advTokens=[];S.looked=[];
  // owner 0 = Crack Squad (rojo), owner 1 = defensor (azul)
  const cs=Object.values(S.units).filter(u=>u.owner===0),df=Object.values(S.units).filter(u=>u.owner===1);
  cs.forEach((u,i)=>{const cols=3;u.x=R.CZ.x0+1.5+(i%cols)*2.9;u.y=R.CZ.y0+1.5+((i/cols|0)%3)*2.9;u.face=-Math.PI/4});
  // defensor: el primero en cualquier zona; el resto alternando entre las dos zonas
  const z0=rnd()<0.5?0:1,cnt=[0,0];df.forEach((u,i)=>{const z=R.DZ[(z0+i)%2],zi=(z0+i)%2,k=cnt[zi]++,w=z.x1-z.x0,h=z.y1-z.y0;u.x=z.x0+1+((k*2)%Math.max(1,Math.floor(w-1)||1))+(w<4?w/2-1:0);u.y=z.y0+1+Math.floor(k*2/Math.max(1,Math.floor(w-1)||1))*1.5;u.x=Math.min(z.x1-0.5,Math.max(z.x0+0.5,u.x));u.y=Math.min(z.y1-0.5,Math.max(z.y0+0.5,u.y));u.face=Math.PI/2});
  S.terrain=(S.terrain||[]).filter(t=>R.TX.every(p=>Math.hypot(t.x-p.x,t.y-p.y)>t.r+1));
  // fichas de ventaja 1,2,3 a tres líderes (boca abajo): la 1 son los Códigos, 2 y 3 señuelos
  const pool=cs.slice();const W=opt||{};for(let n=1;n<=3&&pool.length;n++){const j=Math.floor(rnd()*pool.length);pool.splice(j,1)[0].adv=n}
  return S};
R.codesWin=S=>{const u=Object.values(S.units).find(x=>!x.dead&&x.owner===0&&x.adv===1);if(!u)return false;return S.tx.some(t=>t.claimed&&Math.max(0,Math.hypot(u.x-t.x,u.y-t.y)-R.rad(u)-R.TX_R)<=R.TX_CONTACT)};
// Barrido tras cada acción: unidades derrotadas sueltan su ficha (otro aliado a 3" puede reclamarla; si no, el rival la coloca en el campo),
// y las unidades hexágono del defensor en contacto con un transmisor lo voltean a «sin reclamar»
R.sweep=(D,S)=>{if(S.mission!=='codes')return;
  for(const u of Object.values(S.units))if(u.dead&&u.adv){const n=u.adv;u.adv=0;const t=Object.values(S.units).find(o=>!o.dead&&o.owner===u.owner&&!o.adv&&R.dist(o,u)<=R.ADV_R);if(t)t.adv=n;else S.advTokens.push({n,x:u.x,y:u.y})}
  for(const t of S.tx)if(t.claimed&&Object.values(S.units).some(u=>!u.dead&&u.owner===1&&R.mic(S,u)===2&&Math.max(0,Math.hypot(u.x-t.x,u.y-t.y)-R.rad(u)-R.TX_R)<=R.TX_CONTACT))t.claimed=false};
// Acción «Secure the Package»: reclama una ficha de ventaja sin reclamar como si fuera una ficha de objetivo
R.securePackage=(S,id)=>{const u=S.units[id];if(S.mission!=='codes'||u.owner!==0||u.dead||u.adv)return{error:'no aplicable'};if(!R.canAct(u.done,'secure'))return{error:'acción repetida'};
  if(!/Trooper/.test(u.ut||''))return{error:'solo unidades Trooper pueden reclamar fichas'};const i=S.advTokens.findIndex(t=>Math.hypot(t.x-u.x,t.y-u.y)-R.rad(u)-R.TOK_R<=R.TX_CONTACT);if(i<0)return{error:'sin ficha al alcance'};u.adv=S.advTokens.splice(i,1)[0].n;u.done.push('secure');u.acted=true;return{ok:true,n:u.adv}};
// Acción «Objective Action»: el líder con ficha elige otros líderes a 3"; se retiran todas las fichas y se reasignan una a cada uno (perm = nueva asignación)
R.objAction=(S,id,targets,rnd,assign)=>{const u=S.units[id];if(S.mission!=='codes'||u.owner!==0||u.dead||!u.adv)return{error:'no aplicable'};if(!R.canAct(u.done,'objact'))return{error:'acción repetida'};
  if(!targets.length)return{error:'elige al menos una unidad'};const ts=targets.map(t=>S.units[t]);if(ts.some(t=>t.dead||t.owner!==0||R.dist(u,t)>R.ADV_R))return{error:'objetivo no válido'};
  const grp=[u].concat(ts),toks=grp.map(g=>g.adv).filter(Boolean);grp.forEach(g=>g.adv=0);
  if(toks.length>grp.length)return{error:'más fichas que unidades'};
  if(assign){if(grp.some(g=>!(g.id in assign))&&Object.keys(assign).length!==toks.length)return{error:'asignación incompleta'};const used=Object.values(assign).filter(Boolean).slice().sort().join();if(used!==toks.slice().sort().join())return{error:'asignación inválida'};for(const g of grp)g.adv=assign[g.id]||0;u.done.push('objact');u.acted=true;return{ok:true}}
  const bag=toks.slice();for(const g of grp){if(!bag.length)break;const j=Math.floor(rnd()*bag.length);g.adv=bag.splice(j,1)[0]}
  u.done.push('objact');u.acted=true;return{ok:true}};
// Acción «Halt!» del defensor: mira la ficha de una unidad enemiga a 3"
R.halt=(S,id,tid)=>{const u=S.units[id],t=S.units[tid];if(S.mission!=='codes'||u.owner!==1||u.dead||!t||t.owner!==0||t.dead||!t.adv)return{error:'no aplicable'};if(!R.canAct(u.done,'halt'))return{error:'acción repetida'};
  if(R.dist(u,t)>R.ADV_R)return{error:'fuera de 3"'};u.done.push('halt');u.acted=true;S.looked.push({id:tid,adv:t.adv,by:'halt'});return{ok:true,adv:t.adv}};
// Objetivos de movimiento de la IA en Transmit the Codes!: el portador de los Códigos va al transmisor reclamado más cercano; el resto escolta; el defensor cierra sobre transmisores (hexágonos) y portadores
R.codesTargets=(S,u,p)=>{const tx=S.tx.filter(t=>t.claimed);if(p===0)return u.adv===1?tx:S.advTokens.length&&!u.adv?S.advTokens.slice():Object.values(S.units).filter(o=>!o.dead&&o.owner===0&&o.adv===1&&o!==u).concat(tx.slice(0,0));
  return u.ic===2?tx:Object.values(S.units).filter(o=>!o.dead&&o.owner===0&&o.adv)};

// ===== Misión «Bring Down the Shields» (Spec-Ops p.5) =====
// MEDIDO sobre el mapa renderizado a 200 dpi (17,2 px/pulgada; cotas 12", 8", 16"): consolas C1 (18,12), C2 (8,20), C3 (28,20); transmisor (18,18) sin reclamar; zona azul 12"×6" centrada en x=18 arriba (x 12–24, y 0–6); zona roja 36"×6" abajo (y 30–36).
R.SH={cons:[{x:18,y:12},{x:8,y:20},{x:28,y:20}],tx:{x:18,y:18},defZ:{x0:12,y0:0,x1:24,y1:6},atkZ:{x0:0,y0:30,x1:36,y1:36},defIc:[1,0,4]};
// Ranuras de la Transmitter Card (c-120): 2 Crítico, 2 Surge, 4 Impacto (formas de los glifos del PDF comparadas con la carta)
R.SH.slots=['crit','crit','surge','surge','hit','hit','hit','hit'];
// HIPÓTESIS: las acciones de consola/transmisor exigen contacto de peana (el texto no lo dice); tamaño de ficha R.TX_R
R.SH_CONTACT_REQ=false; // El PDF (p.5) NO exige contacto en Console/Transmitter Action (otras misiones sí dicen 'base contact'): se aplica el texto literal. Con true el atacante gana ~0 %
R.shContact=(u,o)=>!R.SH_CONTACT_REQ||Math.max(0,Math.hypot(u.x-o.x,u.y-o.y)-R.rad(u)-R.TX_R)<=R.TX_CONTACT;
R.setupShields=(D,S,rnd)=>{S.mission='shields';S.obj=null;S.prio=null;S.cons=R.SH.cons.map(c=>({x:c.x,y:c.y,claimed:true}));S.stx={x:R.SH.tx.x,y:R.SH.tx.y,claimed:false};S.card=R.SH.slots.map(f=>({face:f,tok:false}));S.pool=0;S.rein=[];
  const at=Object.values(S.units).filter(u=>u.owner===0),df=Object.values(S.units).filter(u=>u.owner===1);
  at.forEach((u,i)=>{const per=Math.max(1,Math.ceil(at.length/2));u.x=2+((i%per)+.5)*(32/per);u.y=R.SH.atkZ.y0+1.5+Math.floor(i/per)*2.5;u.face=-Math.PI/2});
  let k=0;df.forEach(u=>{if(R.SH.defIc.includes(u.ic)){u.x=R.SH.defZ.x0+1+(k%6)*2;u.y=R.SH.defZ.y0+1.2+Math.floor(k/6)*2.2;k++;u.face=Math.PI/2}else{u.res=true;u.net=true;u.x=-100;u.y=-100}});
  S.terrain=(S.terrain||[]).filter(t=>[R.SH.cons[0],R.SH.cons[1],R.SH.cons[2],R.SH.tx].every(p=>Math.hypot(t.x-p.x,t.y-p.y)>t.r+1));return S};
R.filled=S=>S.card.filter(x=>x.tok).length;
// Acción de consola del atacante: 3 dados negros (unidad hexágono puede repetir 1); cada resultado que coincide con una ranura libre puede llenarla
R.shConsole=(D,S,id,rnd,opt)=>{const u=S.units[id];opt=opt||{};if(S.mission!=='shields'||u.owner!==0||u.dead||u.net)return{error:'no aplicable'};if(!R.canAct(u.done,'shcon'))return{error:'acción repetida'};
  if(!S.cons.some(c=>R.shContact(u,c)))return{error:'sin contacto con una consola'};
  let hexI=-1;let f=[0,1,2].map(()=>Dice.rollDie(rnd,'atk','black').face);
  if(u.ic===2){const free=x=>S.card.some(c=>!c.tok&&c.face===x);const bad=f.findIndex(x=>!free(x));const i=typeof opt.reroll==='number'?opt.reroll:bad;if(i>=0&&i<3){f[i]=Dice.rollDie(rnd,'atk','black').face;hexI=i}}
  let ipN=0;if(u.ckw&&u.ckw['Interface Protocols']!==undefined){const taken=[];f=f.map((x,ix)=>{if(ix===hexI)return x;const fr=S.card.filter(c=>!c.tok&&c.face===x).length-taken.filter(t=>t===x).length;if(fr>0){taken.push(x);return x}ipN++;return Dice.rollDie(rnd,'atk','black').face})}
  const filled=[];for(const x of f){const sl=S.card.find(c=>!c.tok&&c.face===x);if(sl){sl.tok=true;filled.push(x)}}
  u.done.push('shcon');u.acted=true;return{ok:true,dice:f,filled,rerolled:ipN}};
// Acción de transmisor: con ≥6 ranuras llenas, se retiran las fichas y el atacante anota 1 PV (3 PV = victoria inmediata)
R.shTransmit=(S,id)=>{const u=S.units[id];if(S.mission!=='shields'||u.owner!==0||u.dead||u.net)return{error:'no aplicable'};if(!R.canAct(u.done,'shtx'))return{error:'acción repetida'};
  if(!R.shContact(u,S.stx))return{error:'sin contacto con el transmisor'};if(R.filled(S)<6)return{error:'menos de 6 ranuras llenas'};
  S.card.forEach(c=>c.tok=false);S.score[0]++;u.done.push('shtx');u.acted=true;if(S.score[0]>=3){S.over=true;S.win=0}return{ok:true,vp:S.score[0]}};
// Acción de consola del defensor: Call for Backup / Suppression Webs / Encrypt
R.shDefConsole=(D,S,id,mode,rnd,opt)=>{const u=S.units[id];opt=opt||{};if(S.mission!=='shields'||u.owner!==1||u.dead||u.net)return{error:'no aplicable'};if(!R.canAct(u.done,'shdef'))return{error:'acción repetida'};
  if(!S.cons.some(c=>R.shContact(u,c)))return{error:'sin contacto con una consola'};let out={ok:true,mode};
  if(mode==='backup'){S.pool++}
  else if(mode==='webs'){const t=S.units[opt.target];if(!t||t.owner!==0||t.dead||t.net)return{error:'objetivo no válido'};const f=[0,1,2].map(()=>Dice.rollDie(rnd,'atk','black').face);const n=f.filter(x=>x==='crit'||x==='hit').length;if(n)R.gainSupp(D,S,t,n,rnd);out.dice=f;out.sup=n}
  else if(mode==='encrypt'){const nd=1+(u.ic===2&&opt.extra!==false?1:0);const f=[];for(let i=0;i<nd;i++)f.push(Dice.rollDie(rnd,'atk','black').face);const rem=[];for(const x of f){const sl=S.card.find(c=>c.tok&&c.face===x);if(sl){sl.tok=false;rem.push(x)}}out.dice=f;out.removed=rem}
  else return{error:'modo desconocido'};
  u.done.push('shdef');u.acted=true;return out};
// Refuerzos (inicio de cada Fase Final): se tiran los dados de la reserva; se despliega 1 unidad no desplegada, y por cada Crítico/Surge otra o se retira 1 supresión de una unidad amiga
R.shReinforce=(D,S,rnd,choose)=>{if(S.mission!=='shields')return[];const out=[];const dice=[];for(let i=0;i<S.pool;i++)dice.push(Dice.rollDie(rnd,'atk','black').face);
  const rest=()=>Object.values(S.units).filter(u=>u.owner===1&&u.res&&!u.dead);const place=u=>{const z=R.SH.defZ,n=Object.values(S.units).filter(x=>x.owner===1&&!x.dead&&!x.res&&x.y<=z.y1+3).length;u.res=false;u.net=false;u.x=z.x0+1+(n%6)*2;u.y=z.y0+1.2+Math.floor(n/6)*2.2;u.face=Math.PI/2;out.push('Refuerzo: '+u.name+' se despliega')};
  if(rest().length)place(R.pick(S,1,'Refuerzos: elige la unidad a desplegar',rest(),u=>u.w));
  for(const f of dice)if(f==='crit'||f==='surge'){const opts=[];if(rest().length)opts.push('desplegar otra unidad');if(R.alive(S,1).some(x=>x.sup>0&&!x.res))opts.push('retirar 1 supresión');if(!opts.length)break;const c=R.pick(S,1,'Refuerzos ('+f+'): ¿qué haces?',opts,o=>o==='desplegar otra unidad'?2:1);if(c==='desplegar otra unidad')place(R.pick(S,1,'Refuerzos: elige la unidad a desplegar',rest(),u=>u.w));else{const t=R.pick(S,1,'Refuerzos: unidad que pierde 1 supresión',R.alive(S,1).filter(x=>x.sup>0&&!x.res),x=>x.sup);if(t){t.sup--;out.push('Refuerzo: '+t.name+' pierde 1 supresión')}}}
  S.lastDice=dice;return out};
// Inicio de la ronda 4: las unidades aún sin desplegar entran en el «territorio» del defensor (HIPÓTESIS: su mitad del campo, y<18)
R.shRound4=(D,S)=>{if(S.mission!=='shields'||S.round!==4)return[];const out=[];let k=0;for(const u of Object.values(S.units))if(u.owner===1&&u.res&&!u.dead){u.res=false;u.net=false;u.x=4+(k%8)*3.5;u.y=9+Math.floor(k/8)*2.5;k++;u.face=Math.PI/2;out.push('Ronda 4: '+u.name+' se despliega en el territorio del defensor')}return out};
R.shTargets=(S,u,p)=>{if(S.mission!=='shields')return[];if(p===0)return R.filled(S)>=6?[S.stx]:S.cons.slice();return S.cons.slice()};
// ---- Acciones de palabra clave de carta (cuestan 1 acción; una vez por activación y nombre) ----
R.CARDACT=['Heal','Medical Aid','Resupply','Spotter','Take Cover','Pulse Scan','Observe','Incapacitate'];
R.CARDACT2=['Guidance']; // acciones con elección compuesta (objetivo + acción), ver R.gdAct
R.cardActList=(S,u)=>{if(!u||u.dead||u.net||!u.ckw)return[];return R.CARDACT.filter(n=>u.ckw[n]!==undefined&&R.canAct(u.done,'card:'+n)&&(n!=='Incapacitate'||u.done.length===0))};
R.cardTargets=(S,u,n)=>{const al=R.alive(S,u.owner),en=R.alive(S,1-u.owner).filter(e=>!e.net);const near=(x,d)=>R.dist(u,x)<=d+1e-6;
 if(n==='Heal'||n==='Medical Aid')return al.filter(x=>x.ut&&/Trooper/.test(x.ut)&&x.ut!=='Droid Trooper'&&x.w<x.max&&near(x,3)&&!x.vehicle);
 if(n==='Resupply')return al.filter(x=>x!==u&&!x.net&&near(x,6));
 if(n==='Spotter'||n==='Take Cover')return al.filter(x=>x!==u&&!x.net&&near(x,6));
 if(n==='Pulse Scan')return en.filter(x=>near(x,10));
 if(n==='Observe')return en; // HIPÓTESIS: sin límite de alcance (el texto de la carta dice solo «in LOS» y el motor no modela LOS bloqueante: todo enemigo en LOS)
 if(n==='Incapacitate')return en.filter(x=>!x.vehicle&&!x.act&&R.dist(u,x)<=R.MELEE);return[]};
// Guidance (c-088 Tactical Droid): elige un droid trooper amigo a 12"; realiza una acción GRATUITA que no sea de ataque (aquí: move, dash, aim, dodge). HIPÓTESIS: gratuita = no consume sus 2 acciones ni cuenta como «acción repetida» para esa unidad; Agile/Tactical sí se aplican tras su movimiento. Quedan fuera (pendiente): acciones de carta y de objetivo, standby (LOS).
R.gdTargets=(S,g)=>(g&&!g.dead&&!g.net&&g.ckw&&g.ckw.Guidance!==undefined&&R.canAct(g.done,'card:Guidance'))?R.alive(S,g.owner).filter(x=>x!==g&&x.ut==='Droid Trooper'&&!x.net&&!x.vehicle&&R.dist(g,x)<=12+1e-6):[];
R.gdAct=(D,S,gid,tid,kind,x,y)=>{const g=S.units[gid],t=S.units[tid];if(!R.gdTargets(S,g).includes(t))return{error:'Guidance no disponible para esa unidad'};
 const saved=t.done;t.done=[];let r;const un=R.unit(D,t.key);
 if(kind==='aim')r=R.aim(S,tid);else if(kind==='dodge')r=R.dodge(S,tid);else if(kind==='move'||kind==='dash'){r=R.move(S,tid,x,y,un.move,kind==='dash');if(!r.error&&kind==='move')R.afterMove(t)}else r={error:'acción no permitida (no de ataque)'};
 t.done=saved;if(r.error)return r;g.done.push('card:Guidance');g.acted=true;g.sb=false;R.sbTrigger(S,g,'action');return{ok:true,kind,target:t.name+' ('+t.id+')'}};
R.ftrTargets=(S,u)=>(u&&!u.dead&&u.ftrPending)?R.alive(S,u.owner).filter(x=>x!==u&&!x.net&&!x.vehicle&&R.dist(u,x)<=6+1e-6):[];
R.ftrDash=(D,S,uid,tid,x,y)=>{const u=S.units[uid],t=S.units[tid];if(!R.ftrTargets(S,u).includes(t))return{error:'For the Republic!: unidad no válida'};const saved=t.done;t.done=[];const r=R.move(S,tid,x,y,R.unit(D,t.key).move,true);t.done=saved;if(r.error)return r;u.ftrPending=false;return{ok:true,target:t.name+' ('+t.id+')'}};
R.cthTargets=(S,u)=>(u&&!u.dead&&!u.net&&u.ckw&&u.ckw['Call the Hunt']!==undefined&&R.canAct(u.done,'card:Call the Hunt'))?R.alive(S,u.owner).filter(x=>x!==u&&x.name==='Ewok Hunter'&&!x.net&&!x.vehicle&&R.dist(u,x)<=6+1e-6):[];
R.cthBegin=(S,lid)=>{const u=S.units[lid],T=R.cthTargets(S,u);if(!T.length)return{error:'Call the Hunt: ningún Ewok Hunter amigo a 6"'};u.done.push('card:Call the Hunt');u.acted=true;u.sb=false;u.cthLeft=T.map(t=>t.id);return{ok:true,ids:u.cthLeft.slice()}};
R.cthMove=(D,S,lid,tid,x,y)=>{const u=S.units[lid];if(!u||!u.cthLeft||!u.cthLeft.includes(tid))return{error:'Call the Hunt: unidad no disponible'};const t=S.units[tid];
 if(x===undefined){u.cthLeft=u.cthLeft.filter(i=>i!==tid);return{ok:true,skipped:true}}
 const saved=t.done,sp=t.spd3;t.done=[];t.spd3=false;const r=R.move(S,tid,x,y,1,false);t.done=saved;t.spd3=sp;if(r.error)return r;u.cthLeft=u.cthLeft.filter(i=>i!==tid);return{ok:true,target:t.name+' ('+t.id+')'}};
R.gtTargets=(S,u)=>(u&&!u.dead&&!u.net&&u.ckw&&u.ckw['Get Them!']!==undefined&&R.canAct(u.done,'card:Get Them!'))?R.alive(S,u.owner).filter(x=>x!==u&&x.name==='Stormtrooper'&&!x.net&&!x.vehicle&&R.dist(u,x)<=8+1e-6):[];
R.gtBegin=(S,lid,tid)=>{const u=S.units[lid];if(!R.gtTargets(S,u).some(t=>t.id===tid))return{error:'Get Them!: unidad no válida'};u.done.push('card:Get Them!');u.acted=true;u.sb=false;u.gt={tid,moved:false,attacked:false};return{ok:true}};
R.gtMove=(D,S,lid,x,y)=>{const u=S.units[lid],g=u&&u.gt;if(!g||g.moved||g.attacked)return{error:'Get Them!: movimiento no disponible'};const t=S.units[g.tid],saved=t.done;t.done=[];const r=R.move(S,t.id,x,y,R.unit(D,t.key).move,false);t.done=saved;if(r.error)return r;g.moved=true;return{ok:true}};
R.gtAttack=(D,S,lid,did,wi,rnd)=>{const u=S.units[lid],g=u&&u.gt;if(!g||g.attacked)return{error:'Get Them!: ataque no disponible'};const t=S.units[g.tid],w=R.weaponsOf(D,S,t)[wi];if(!w||w.range!=='melee')return{error:'Get Them!: solo ataque cuerpo a cuerpo'};const saved=t.done;t.done=[];const r=R.attack(D,S,t.id,did,wi,rnd);t.done=saved;if(r.error)return r;g.attacked=true;return r};
R.gtEnd=(S,lid)=>{const u=S.units[lid];if(u)u.gt=null};

// ===== STANDBY (reglamento core, p.36: «Standby»; Spec-Ops usa las acciones core) =====
// Acción Standby: un Trooper gana 1 ficha (máx. 1); no puede hacer Attack y Standby en la misma activación.
// Reacción: en la Fase de Activación, tras un ataque (todas sus reservas resueltas), Move o acción de un enemigo a ≤2 (=12" en Spec-Ops: rango 1 = 6") y en LOS (el motor asume LOS libre) de la unidad con ficha, fuera de la activación de esta, puede gastarla para hacer un Move gratuito o un Attack gratuito cuyo único defensor es ese enemigo.
// La ficha se pierde al hacer un Move, ataque o acción, o al ganar supresión; se retira en la Fase Final. HIPÓTESIS: las reacciones de Standby no desencadenan otras reacciones de Standby (sin cadenas).
R.SB_RANGE=12;
// Sentry Mode: un B1 que hace Standby puede ganar 1 apuntar o hacer un dash (el movimiento le quita la ficha de Standby como cualquier movimiento)
R.sentryMode=(S,u)=>{if(!R.has(S,u.owner,'Sentry Mode')||!/^B1 Battle Droid/.test(u.name)||!S._D)return;const p=u.owner;
  const foes=R.alive(S,1-p).filter(f=>!f.net).sort((a,b)=>R.dist(u,a)-R.dist(u,b)),f=foes[0];let dest=null;
  if(f){const L=R.moveLen(R.dash.speed),d=Math.hypot(f.x-u.x,f.y-u.y)||1e-9,k=Math.min(L,Math.max(0,d-1))/d;dest=[u.x+(f.x-u.x)*k,u.y+(f.y-u.y)*k]}
  const human=!!(S.ask&&S.ask[p]);
  if(human){const ch=S.ask[p]('Sentry Mode: '+u.name+' ('+u.id+') ha hecho Standby: ¿ganar 1 apuntar o hacer un dash?',['Ganar 1 ficha de apuntar','Dash (velocidad 1)']);
    if(ch==='Dash (velocidad 1)'){let ok=false;for(let k=0;k<3&&!ok;k++){const r=S.askXY&&S.askXY[p]?S.askXY[p]('Sentry Mode: destino del dash de '+u.name+' (x,y en pulgadas)'):null;if(r===null||r===undefined)break;const m=/^\s*(-?[\d.]+)\s*[, ]\s*(-?[\d.]+)\s*$/.exec(r);if(m){const sv=u.done;u.done=[];const t=R.move(S,u.id,+m[1],+m[2],R.dash.speed,true);u.done=sv;if(!t.error)ok=true;else S.note&&S.note('Destino no válido: '+t.error)}}if(ok){S.note&&S.note('Sentry Mode: '+u.name+' hace un dash');return}}
    R.gain(typeof S==='undefined'?null:S,u,'aim',1);S.note&&S.note('Sentry Mode: '+u.name+' gana 1 apuntar');return}
  const W=(S.W&&S.W[p])||R.AI.W0,wantDash=dest&&((W.sentry===undefined?0.3:W.sentry)>0.5);
  if(wantDash){const sv=u.done;u.done=[];const t=R.move(S,u.id,dest[0],dest[1],R.dash.speed,true);u.done=sv;if(!t.error){S.note&&S.note('Sentry Mode: '+u.name+' hace un dash');return}}
  R.gain(typeof S==='undefined'?null:S,u,'aim',1);S.note&&S.note('Sentry Mode: '+u.name+' gana 1 apuntar')};
R.standbyAction=(S,id)=>{const u=S.units[id];if(!u||u.dead)return{error:'unidad retirada'};if(u.net)return{error:'en la Red de Emboscada'};if(u.vehicle)return{error:'los vehículos inmovilizados no actúan'};if(!R.canAct(u.done,'standby'))return{error:'acción repetida'};if(u.done.includes('attack'))return{error:'no puede hacer Standby tras atacar en la misma activación'};u.sb=true;u.done.push('standby');u.acted=true;R.sentryMode(S,u);return{ok:true}};
R.sbWeapons=(D,S,x,t)=>R.weaponsOf(D,S,x).map((w,i)=>({w,i})).filter(o=>o.w.range==='melee'?R.dist(x,t)<=R.MELEE:R.dist(x,t)<=R.effRange(S,o.w.range,x)+0.001);
R.sbTrigger=(S,actor,kind)=>{if(!actor||actor.dead||S._sbBusy||!S._D||S.over)return;const D=S._D,rnd=S._rnd||Math.random;
  const cand=R.alive(S,1-actor.owner).filter(x=>x.sb&&!x.net&&!x.vehicle&&R.dist(x,actor)<=(R.has(S,x.owner,'High Alert')?18:R.SB_RANGE)+1e-6);
  for(const x of cand){if(actor.dead||x.dead||!x.sb)continue;S._sbBusy=true;try{R.sbReact(D,S,x,actor,kind,rnd)}finally{S._sbBusy=false}}};
R.sbReact=(D,S,x,actor,kind,rnd)=>{const dd0=R.dist(x,actor),p=x.owner,human=!!(S.ask&&S.ask[p]);let dec=null;
  if(human){const ws=R.sbWeapons(D,S,x,actor);const opts=['No gastar la ficha de Standby'].concat(ws.map(o=>'Ataque gratuito con '+o.w.name+(o.w.range==='melee'?' (cuerpo a cuerpo)':' (alcance '+o.w.range+'")'))).concat(['Movimiento gratuito (velocidad '+R.unit(D,x.key).move+')']);
    const ch=S.ask[p]('Standby: '+x.name+' ('+x.id+') puede reaccionar a '+actor.name+' ('+actor.id+') ('+kind+') a '+R.dist(x,actor).toFixed(1)+'"',opts);const i=opts.indexOf(ch);
    if(i>=1&&i<=ws.length)dec={t:'attack',wi:ws[i-1].i};else if(i===opts.length-1&&i>0){let xy=null;for(let k=0;k<3&&!xy;k++){const r=S.askXY&&S.askXY[p]?S.askXY[p]('Standby: destino del movimiento gratuito de '+x.name+' (x,y en pulgadas; máx. '+R.moveLen(R.unit(D,x.key).move).toFixed(1)+'" desde ('+x.x.toFixed(1)+','+x.y.toFixed(1)+'))'):null;if(r===null||r===undefined)break;const m=/^\s*(-?[\d.]+)\s*[, ]\s*(-?[\d.]+)\s*$/.exec(r);if(m){const sv=x.done;x.done=[];const t=R.move(S,x.id,+m[1],+m[2],R.unit(D,x.key).move,false,true);x.done=sv;if(!t.error){xy=[+m[1],+m[2]];dec={t:'moved'}}else S.note&&S.note('Destino no válido: '+t.error)}}}}
  else dec=R.AI.sbDecide(D,S,x,actor,(S.W&&S.W[p])||R.AI.W0,rnd);
  if(!dec)return;
  if(dec.t==='attack'){const sv=x.done;x.done=[];x.sb=false;const r=R.attack(D,S,x.id,actor.id,dec.wi,rnd);x.done=sv;if(r.error){x.sb=true;S.note&&S.note('Standby: '+x.name+' no puede atacar: '+r.error);return}S.sbLog=(S.sbLog||[]);S.sbLog.push({id:x.id,t:'attack',vs:actor.id,kind,d:dd0});S.note&&S.note('STANDBY: '+x.name+' ('+x.id+') gasta su ficha y ataca a '+actor.name+' ('+actor.id+'): '+r.dmg+' daño'+(r.dead?' ¡baja!':''))}
  else if(dec.t==='move'){const sv=x.done;x.done=[];const r=R.move(S,x.id,dec.x,dec.y,R.unit(D,x.key).move,false);x.done=sv;if(r.error){S.note&&S.note('Standby: movimiento no válido '+r.error);return}x.sb=false;S.sbLog=(S.sbLog||[]);S.sbLog.push({id:x.id,t:'move',vs:actor.id,kind,d:dd0});S.note&&S.note('STANDBY: '+x.name+' ('+x.id+') gasta su ficha y mueve')}
  else if(dec.t==='moved'){x.sb=false;S.sbLog=(S.sbLog||[]);S.sbLog.push({id:x.id,t:'move',vs:actor.id,kind,d:dd0});S.note&&S.note('STANDBY: '+x.name+' ('+x.id+') gasta su ficha y mueve')}};
R.cardAct=(S,id,n,tids,opt)=>{const u=S.units[id];if(!u||!R.cardActList(S,u).includes(n))return{error:'acción de carta no disponible'};const T=R.cardTargets(S,u,n),ts=(tids||[]).map(i=>S.units[i]);
 const lim={Heal:1,'Medical Aid':1,Resupply:1,Spotter:u.ckw.Spotter||1,'Take Cover':u.ckw['Take Cover']||1,'Pulse Scan':2,Observe:1,Incapacitate:1}[n];
 if(!ts.length||ts.length>lim||new Set(tids).size!==tids.length||ts.some(t=>!t||!T.includes(t)))return{error:'objetivos no válidos'};
 const out=[];ts.forEach(t=>{if(n==='Heal'||n==='Medical Aid'){const h=Math.min(2,t.max-t.w);t.w+=h;out.push(t.name+' recupera '+h+' herida(s)');if(n==='Heal'&&u.name==='Clone Trooper'&&/Medic/.test(u.sub||'')&&R.has(S,u.owner,'Advanced Medical Training')&&t.sup>0){const m=Math.min(2,t.sup);t.sup-=m;out.push('Advanced Medical Training: '+t.name+' pierde '+m+' supresión')}}
  else if(n==='Resupply'){if(opt==='sup'&&t.sup>0){t.sup--;out.push(t.name+' quita 1 supresión')}else{R.gain(typeof S==='undefined'?null:S,t,'surge',1);out.push(t.name+' gana 1 surge')}}
  else if(n==='Spotter'){R.gain(typeof S==='undefined'?null:S,t,'aim',1);out.push(t.name+' gana 1 aim')}
  else if(n==='Take Cover'){R.gain(typeof S==='undefined'?null:S,t,'dodge',1);out.push(t.name+' gana 1 dodge')}
  else if(n==='Pulse Scan'){t.dodge=0;t.obs=(t.obs||0)+1;out.push(t.name+' pierde su esquiva y gana 1 observación')}
  else if(n==='Observe'){const x=typeof u.ckw.Observe==='number'?u.ckw.Observe:1;t.obs=(t.obs||0)+x;out.push(t.name+' gana '+x+' ficha(s) de observación')}
  else if(n==='Incapacitate'){if(t.ord&&!t.act){t.act=true;out.push(t.name+': su ficha de orden boca arriba se voltea boca abajo')}else{t.ord=true;t.act=true;out.push(t.name+' recibe una ficha de orden boca abajo')}}});
 u.acted=true;u.done.push('card:'+n);return{ok:true,out,double:n==='Incapacitate'}};
// ---- IA con pesos aprendibles (compartida por la pantalla y el autojuego) ----
const distTo=(a,b)=>R.dist(a,b);
const cands=(D,S,u,p,W)=>{const un=R.unit(D,u.key),foes=R.alive(S,1-p).filter(f=>!f.net),res=[];if(u.net)return res;const hpf=u.max?u.w/u.max:1,NF=foes.length||1,wr=Math.max(0,...R.weaponsOf(D,S,u).map(w=>w.range==='melee'?R.MELEE:R.effRange(S,w.range,u))),mvl=R.moveLen(un.move),nfd=(x,y)=>foes.length?Math.min(...foes.map(f=>Math.hypot(f.x-x,f.y-y))):36,thrAt=(x,y)=>foes.filter(f=>Math.hypot(f.x-x,f.y-y)<=18).length/NF,reachAt=(x,y)=>foes.filter(f=>Math.hypot(f.x-x,f.y-y)<=wr+mvl).length/NF,frc=f=>(W.force||0)*(((f.sup||0)>0?1:0)+(f.ord&&!f.act?.5:0)+(f.max?1-f.w/f.max:0)),sacB=w=>(W.sac||0)*(1-hpf)*(w.range==='melee'?2:1);if(!u.vehicle&&!u.sb&&!u.done.includes('attack')&&R.canAct(u.done,'standby')){const rg=R.weaponsOf(D,S,u).some(w=>w.range!=='melee');const md=Math.min(99,...foes.map(f=>R.dist(u,f)));res.push({t:'standby',score:(W.sbAct===undefined?0.5:W.sbAct)*(rg?1:0.4)*Math.max(0.1,Math.min(1,1.3-md/36))})}if(R.cthTargets(S,u).length)res.push({t:'cth',score:(W.cCth===undefined?3:W.cCth)+R.cthTargets(S,u).length});if(R.gtTargets(S,u).length)res.push({t:'gtc',score:(W.cGt===undefined?4:W.cGt)});R.gdTargets(S,u).forEach(t=>{res.push({t:'gd',tid:t.id,kind:'aim',score:W.aim*(W.cGd===undefined?0.5:W.cGd)*(t.aim?0.3:1)});res.push({t:'gd',tid:t.id,kind:'dodge',score:W.dodge*(W.cGd===undefined?0.5:W.cGd)*(t.dodge?0.3:1)})});R.cardActList(S,u).forEach(n=>{const T=R.cardTargets(S,u,n);if(!T.length)return;const lim={Heal:1,'Medical Aid':1,Resupply:1,Spotter:u.ckw.Spotter||1,'Take Cover':u.ckw['Take Cover']||1,'Pulse Scan':2,Observe:1,Incapacitate:1}[n];const pick=T.slice().sort((a,b)=>n==='Incapacitate'?((b.ord&&!b.act?1:0)-(a.ord&&!a.act?1:0))||(b.w-a.w):n==='Observe'?(b.w-a.w):n==='Heal'||n==='Medical Aid'?(b.max-b.w)-(a.max-a.w):n==='Resupply'?b.sup-a.sup:n==='Pulse Scan'?(b.dodge||0)-(a.dodge||0):(a.aim||0)+(a.dodge||0)-(b.aim||0)-(b.dodge||0)).slice(0,lim);const sc=n==='Incapacitate'?W.shoot*(W.cInc===undefined?2.5:W.cInc)*(pick[0].ord&&!pick[0].act?1:0.48):n==='Observe'?W.aim*(W.cObs===undefined?0.35:W.cObs)*(1+R.alive(S,p).filter(x=>x!==u&&!x.vehicle).length/3):(n==='Heal'||n==='Medical Aid')?W.shoot*(W.cHeal===undefined?0.6:W.cHeal)*Math.min(2,pick[0].max-pick[0].w):n==='Pulse Scan'?W.aim*(W.cPulse===undefined?0.4:W.cPulse)*pick.length*(1+(pick[0].dodge||0)):W.aim*(W.cAid===undefined?0.5:W.cAid)*pick.length;res.push({t:'card',n,ids:pick.map(x=>x.id),opt:n==='Resupply'&&pick[0].sup>0?'sup':'surge',score:sc})});
 for(const w of un.weapons.keys?un.weapons.keys():[]){}
if(R.canStrafe(S,u)&&!u.sb){const sc=(w,f)=>W.shoot*(w.dice.length)+(f.w<=3?2:0)+(R.coverLevel(S,f,u)?-0.5*W.cover:0)+frc(f)+sacB(w);const engU=foes.some(e=>distTo(u,e)<=R.MELEE);R.weaponsOf(D,S,u).forEach((w,wi)=>{if(w.range==='melee'||(engU&&!((w.kw&&w.kw.Versatile!==undefined)||w.meleeToo)))return;const r=R.effRange(S,w.range,u);const hb=x=>{const dx=R.unit(D,x.key);return dx.kw&&typeof dx.kw['Heavy Armor']==='string'&&!(w.kw&&w.kw.Impact!==undefined)&&R.inArc(x,u,dx.kw['Heavy Armor'])};for(const f of foes)if(distTo(u,f)<=r&&!hb(f))for(const g of R.strafeTargets(S,u,f))if(distTo(u,g)<=r&&!hb(g))res.push({t:'strafe',wi,f,g,score:sc(w,f)+sc(w,g)})})}
 const engA=foes.some(e=>distTo(u,e)<=R.MELEE);R.weaponsOf(D,S,u).forEach((w,wi)=>{for(const f of foes){const r=w.range==='melee'?R.MELEE:R.effRange(S,w.range,u);if(distTo(u,f)<=r&&!(w.range!=='melee'&&engA&&!((w.kw&&w.kw.Versatile!==undefined)||w.meleeToo)))res.push({t:'attack',wi,f,score:W.shoot*(w.dice.length)+ (f.w<=3?2:0)+ (R.coverLevel(S,f,u)?-0.5*W.cover:0)+frc(f)+sacB(w)})}});
 res.push({t:'aim',score:W.aim*(u.aim?0:1)*(u.done.includes('attack')?0.2:1)});res.push({t:'dodge',score:W.dodge*(u.sup>0?1.2:1)+(W.ret||0)*(1-hpf)});
 const tgt=foes.length?foes.reduce((a,b)=>distTo(u,a)<distTo(u,b)?a:b):null;
 if(S.mission==='vehicle'&&p===1&&u.det>0&&!u.done.includes('attack')&&!u.done.includes('detonator')){const v=S.units[S.vehicleId];res.push({t:'detonate',score:(W.det===undefined?2:W.det)*(10-Math.floor(distTo(u,v)))*.5})}
 if(S.mission==='vehicle'&&p===1&&!u.det&&u.ic===2&&R.canRearm(S,u))res.push({t:'rearm',score:(W.det===undefined?2:W.det)*1.5});
 if(S.mission==='vehicle'&&p===0&&u.ic===2&&S.units[S.vehicleId]&&S.units[S.vehicleId].w<S.units[S.vehicleId].max&&R.dist(u,S.units[S.vehicleId])<=R.MELEE)res.push({t:'repair',score:4});
 if(S.mission==='vehicle'&&p===1&&!u.det&&!u.entered&&!u.net&&S.pts.some(q=>Math.hypot(u.x-q.x,u.y-q.y)<=1.5))res.push({t:'ambushpt',score:(W.det===undefined?2:W.det)*2});
 for(const dash of(u.vehicle?[]:u.noMove?[true]:[false,true])){const len=R.moveLen(dash?1:un.move);for(let a=0;a<8;a++){const ang=a*Math.PI/4;const x=Math.min(36,Math.max(0,u.x+Math.cos(ang)*len)),y=Math.min(36,Math.max(0,u.y+Math.sin(ang)*len));
   let sc=0;if(tgt&&!(S.mission==='codes'&&p===0&&u.adv===1))sc+=W.aggr*(distTo(u,tgt)-Math.hypot(x-tgt.x,y-tgt.y));((S.mission==='vehicle')?((p===1&&u.det>0)?[S.units[S.vehicleId]]:[]):(S.mission==='codes'?R.codesTargets(S,u,p):S.mission==='shields'?R.shTargets(S,u,p):(S.obj||[]))).forEach(o=>{sc+=W.obj*(S.mission==='codes'&&p===0&&u.adv===1?2:.5)*(distTo(u,o)-Math.hypot(x-o.x,y-o.y))});
   const cv=R.coverOf(S,{x,y});sc+=W.cover*(cv==='heavy'?1.5:cv==='light'?.8:0);
   if(foes.length){sc+=(W.ret||0)*((1-hpf)*1.5+(u.sup>0?.5:0))*(nfd(x,y)-nfd(u.x,u.y))/Math.max(1,len)*3;sc-=(W.risk||0)*thrAt(x,y)*3;sc+=(W.fut||0)*reachAt(x,y)*3}
   if(W.objD&&S.mission!=='vehicle')(S.obj||[]).forEach(o=>{if(Math.hypot(x-o.x,y-o.y)<=3)sc+=W.objD*2});
   res.push({t:dash?'dash':'move',x,y,score:sc-0.2})}}
 if(S.mission==='shields'){if(p===0){if(S.cons.some(c=>R.shContact(u,c))&&S.card.some(c=>!c.tok))res.push({t:'shcon',score:8});if(R.shContact(u,S.stx)&&R.filled(S)>=6)res.push({t:'shtx',score:20})}else if(S.cons.some(c=>R.shContact(u,c))){const tg=R.alive(S,0).filter(x=>!x.net);if(R.filled(S)>0)res.push({t:'shdef',mode:'encrypt',score:7});if(tg.length)res.push({t:'shdef',mode:'webs',f:tg.reduce((a,b)=>R.dist(u,a)<R.dist(u,b)?a:b),score:3});res.push({t:'shdef',mode:'backup',score:2})}}
 if(S.mission==='codes'&&p===0&&!u.adv&&/Trooper/.test(u.ut||'')&&S.advTokens.some(t=>Math.hypot(t.x-u.x,t.y-u.y)-R.rad(u)-R.TOK_R<=R.TX_CONTACT))res.push({t:'secure',score:6});
 if(S.mission==='codes'&&p===0&&u.adv===1&&(W.carry===undefined||W.carry>0))res.forEach(a=>{if(a.t!=='move'&&a.t!=='dash')a.score-=100*(W.carry===undefined?1:W.carry)}); // el portador de los Códigos prioriza avanzar
 if((S.mission==='shields'&&!u.vehicle)||(S.mission==='codes'&&p===0&&u.adv===1)){ // acercarse hasta el contacto de peana con la ficha/consola/transmisor objetivo
   const tg=S.mission==='shields'?R.shTargets(S,u,p):R.codesTargets(S,u,p);const best=tg.map(o=>[Math.hypot(o.x-u.x,o.y-u.y),o]).sort((a,b)=>a[0]-b[0])[0];
   if(best){const [d,o]=best,stop=R.rad(u)+R.TX_R+0.05;if(d>stop)for(const dash of(u.noMove?[true]:[false,true])){const len=R.moveLen(dash?1:un.move);const step=Math.min(len,d-stop);const x=u.x+(o.x-u.x)/d*step,y=u.y+(o.y-u.y)/d*step;res.push({t:dash?'dash':'move',x,y,score:(step>=d-stop-1e-9?15:3)+step*.1})}}}
 return res}
R.aiCth=(D,S,u,p,W,out)=>{const b=R.cthBegin(S,u.id);if(b.error)return false;for(const id of b.ids){const t=S.units[id];const sv=t.done;t.done=[];const c=cands(D,S,t,p,W).filter(c=>c.t==='move').sort((x,y)=>y.score-x.score)[0];t.done=sv;if(c&&c.score>0)R.cthMove(D,S,u.id,id,c.x,c.y);else R.cthMove(D,S,u.id,id)}u.cthLeft=[];out.push({t:'cth'});return true};
R.aiGt=(D,S,u,p,W,rnd,out)=>{const T=R.gtTargets(S,u);if(!T.length)return false;let best=null;for(const t of T){const sv=t.done;t.done=[];const c=cands(D,S,t,p,W).filter(c=>c.t==='attack'&&R.weaponsOf(D,S,t)[c.wi]&&R.weaponsOf(D,S,t)[c.wi].range==='melee').sort((x,y)=>y.score-x.score)[0];t.done=sv;if(c&&(!best||c.score>best.c.score))best={t,c}}if(!best)return false;R.gtBegin(S,u.id,best.t.id);const r=R.gtAttack(D,S,u.id,best.c.f.id,best.c.wi,rnd);R.gtEnd(S,u.id);if(r.error)return false;out.push({t:'gt',r});return true};
R.aiFd=(D,S,u,p,W,out)=>{if(u.uaPending&&!u.dead){u.uaPending=false;const dc=cands(D,S,u,p,W).filter(c=>c.t==='dash').sort((x,y)=>y.score-x.score)[0];if(dc&&dc.score>0){const rr=R.freeMove(S,u.id,dc.x,dc.y);if(!rr.error)out.push({t:'move',ua:true})}u.freeMove=false}if(u.ftrPending&&!u.dead){const ts=R.ftrTargets(S,u);u.ftrPending=false;let best=null;for(const t of ts){const sv=t.done;t.done=[];const dc=cands(D,S,t,p,W).filter(c=>c.t==='dash').sort((x,y)=>y.score-x.score)[0];t.done=sv;if(dc&&dc.score>0&&(!best||dc.score>best.c.score))best={t,c:dc}}if(best){u.ftrPending=true;const rr=R.ftrDash(D,S,u.id,best.t.id,best.c.x,best.c.y);u.ftrPending=false;if(!rr.error)out.push({t:'move',ftr:true})}}if(!u.fdPending||u.dead)return;const dc=cands(D,S,u,p,W).filter(c=>c.t==='dash').sort((x,y)=>y.score-x.score)[0];if(dc&&dc.score>0){const rr=R.fdDash(S,u.id,dc.x,dc.y,1);if(!rr.error)out.push({t:'dash',fd:true})}u.fdPending=false};
const choose=(D,S,u,p,W,rnd)=>{const rapid=(R.unit(D,u.key).kw||{})['Rapid Fire']!==undefined;let c=cands(D,S,u,p,W).filter(a=>a.t==='attack'?(u.done.filter(x=>x==='attack').length<(rapid?2:1)&&!u.done.includes('standby')):R.canAct(u.done,a.t==='dash'?'dash':a.t));if(u._aiM&&R.aiPossible(D,S,u)){const ok=R.aiAllowed(u._aiM);c=c.filter(a=>ok.includes(a.t))}if(!c.length)return null;if(rnd()<W.eps)return c[Math.floor(rnd()*c.length)];return c.reduce((a,b)=>b.score>a.score?b:a)}

// Acciones que hacen perder la ficha de Standby propia y pueden desencadenar la de los enemigos
[['aim',1],['dodge',1],['cardAct',1],['shConsole',2],['shDefConsole',2],['shTransmit',1],['rearm',1],['repairVehicle',1],['detonate',2],['ambushPoint',1],['securePackage',1],['objAction',1]].forEach(([nm,ix])=>{const f=R[nm];if(typeof f!=='function')return;R[nm]=function(){const g=R.aiGuard(arguments[ix-1],arguments[ix],'other');if(g)return g;const r=f.apply(this,arguments);{const S0=arguments[ix-1],u0=S0&&S0.units&&S0.units[arguments[ix]];if(u0&&r&&!r.error&&!r.err)u0._aiM=null}const S=arguments[ix-1],u=S&&S.units&&S.units[arguments[ix]];if(u&&r&&!r.error&&!r.err){u.sb=false;R.sbTrigger(S,u,'action')}return r}});
const sbDecide=(D,S,x,actor,W,rnd)=>{const sv=x.done;x.done=[];let dec=null;try{const c=cands(D,S,x,x.owner,W);const atk=c.filter(a=>a.t==='attack'&&a.f===actor).sort((a,b)=>b.score-a.score)[0];const mv=c.filter(a=>a.t==='move').sort((a,b)=>b.score-a.score)[0];const ka=(W.sbAtk===undefined?1:W.sbAtk),km=(W.sbMv===undefined?0.3:W.sbMv);const sa=atk?atk.score*ka:-1,sm=mv?mv.score*km:-1;if(rnd()<W.eps){const o=[];if(atk)o.push(1);if(mv)o.push(2);if(o.length&&rnd()<.5){const k=o[Math.floor(rnd()*o.length)];dec=k===1?{t:'attack',wi:atk.wi}:{t:'move',x:mv.x,y:mv.y}}}else if(sa>0.3&&sa>=sm)dec={t:'attack',wi:atk.wi};else if(sm>0.3&&mv)dec={t:'move',x:mv.x,y:mv.y}}finally{x.done=sv}return dec};
R.AI={W0:{aggr:1,shoot:1,aim:.3,dodge:.2,obj:1,cover:.4,pipPref:0,orderSpread:0,net:.5,det:2,sbAct:.5,sbAtk:1,sbMv:.3,sentry:.3,aid:.6,tricky:.6,brother:.6,cCth:3,cGt:4,cGd:.5,cInc:2.5,cObs:.35,cHeal:.6,cPulse:.4,cAid:.5,ret:0,risk:0,fut:0,objD:0,force:0,sac:0,actBest:0,actOrd:1,actHp:0,actSup:0,ordAct:0,ordObj:0,ordHp:0,ordRank:0,cOrd:0,cAtk:0,cDef:0,cMov:0,cAid2:0,depFront:0,depObj:0,depCov:0,depSpread:0,depFlank:0,depRng:0,depHp:0,covAggr:1,covCov:0,covAim:0,ld0_1:0,ld0_2:0,ld0_3:0,ld1_1:0,ld1_2:0,ld1_3:0,ld2_1:0,ld2_2:0,ld2_3:0,ld3_1:0,ld3_2:0,ld3_3:0,ld4_1:0,ld4_2:0,ld4_3:0,ld5_1:0,ld5_2:0,ld5_3:0,ld6_1:0,ld6_2:0,ld6_3:0,ld7_1:0,ld7_2:0,ld7_3:0,ld8_1:0,ld8_2:0,ld8_3:0,ld9_1:0,ld9_2:0,ld9_3:0,eps:.05},cands,choose,sbDecide,
  // activación completa de la IA: 2 acciones, devuelve descripciones
  activate(D,S,u,W,rnd){const p=u.owner,out=[];for(let k=0;k<2&&!u.dead;k++){R.aiFd(D,S,u,p,W,out);const act=choose(D,S,u,p,W,rnd);if(!act)break;let r;const _x0=u.x,_y0=u.y;if(act.t==='strafe'){r=R.strafe(D,S,u.id,act.f.id,act.wi,act.g.id,act.wi,rnd);if(!r.error){out.push({t:'attack',to:act.f.name,r:r.r1});if(r.r2&&!r.r2.error)out.push({t:'attack',to:act.g.name,r:r.r2});k=9}}else if(act.t==='attack'){r=R.attack(D,S,u.id,act.f.id,act.wi,rnd);if(!r.error)out.push({t:'attack',to:act.f.name,r})}else if(act.t==='rearm'){r=R.rearm(S,u.id);if(!r.error)out.push({t:'rearm',r})}else if(act.t==='repair'){r=R.repairVehicle(S,u.id);if(!r.error)out.push({t:'repair',r})}else if(act.t==='detonate'){r=R.detonate(D,S,u.id,rnd);if(!r.error)out.push({t:'detonate',r})}else if(act.t==='ambushpt'){r=R.ambushPoint(S,u.id)}else if(act.t==='secure'){r=R.securePackage(S,u.id)}else if(act.t==='shcon'){r=R.shConsole(D,S,u.id,rnd);if(!r.error)out.push({t:'shcon',r})}else if(act.t==='shtx'){r=R.shTransmit(S,u.id);if(!r.error)out.push({t:'shtx',r})}else if(act.t==='shdef'){r=R.shDefConsole(D,S,u.id,act.mode,rnd,{target:act.f&&act.f.id});if(!r.error)out.push({t:'shdef',r})}else if(act.t==='standby'){r=R.standbyAction(S,u.id);if(!r.error)out.push({t:'standby'})}else if(act.t==='cth'){R.aiCth(D,S,u,p,W,out)}else if(act.t==='gtc'){R.aiGt(D,S,u,p,W,rnd,out)}else if(act.t==='gd'){r=R.gdAct(D,S,u.id,act.tid,act.kind);if(!r.error)out.push({t:'gd',r})}else if(act.t==='card'){r=R.cardAct(S,u.id,act.n,act.ids,act.opt);if(!r.error){out.push({t:'card',n:act.n,r});if(r.double)break}}else if(act.t==='aim')r=R.aim(S,u.id);else if(act.t==='dodge')r=R.dodge(S,u.id);else{const un=R.unit(D,u.key);r=R.move(S,u.id,act.x,act.y,un.move,act.t==='dash');if(!r.error)out.push({t:act.t})}if(S.trace)S.trace.push(R.traceFrame(S,u,act,_x0,_y0,r))}R.aiFd(D,S,u,p,W,out);u.fdPending=false;return out}};
// ---- Decisiones de mando, orden de activación, despliegue y cargas: todas guiadas por pesos aprendidos ----
const cardKind=c=>{const t=c.effect||'';return{atk:/attack|dice|damage|wound/i.test(t)?1:0,def:/dodge|cover|suppress|defen/i.test(t)?1:0,mov:/move|dash|speed|pivot/i.test(t)?1:0,aid:/aim|surge|observ/i.test(t)?1:0}};
R.AI.pickCard=(D,S,p,W,rnd)=>{const h=R.cards(D,S,p);if(!h.length)return null;const non=h.filter(x=>!R.isSO(x.c)),L=non.length?non:h;if(rnd()<(W.eps===undefined?.05:W.eps))return L[Math.floor(rnd()*L.length)].i;
 const sc=x=>{const k=cardKind(x.c);return -x.c.pips*(W.pipPref>=0?1:-1)+(W.cOrd||0)*(x.c.n<0?4:x.c.n)+(W.cAtk||0)*k.atk+(W.cDef||0)*k.def+(W.cMov||0)*k.mov+(W.cAid2||0)*k.aid};
 return L.reduce((a,b)=>sc(b)>sc(a)?b:a).i};
R.AI.pickOrders=(D,S,p,idx,cand,max,W,rnd)=>{const foes=R.alive(S,1-p).filter(f=>!f.net);const objs=S.obj||[];
 const sc=u=>{const un=R.unit(D,u.key);const wr=Math.max(0,...R.weaponsOf(D,S,u).map(w=>w.range==='melee'?R.MELEE:R.effRange(S,w.range,u)));const rch=wr+R.moveLen(un.move);const has=foes.some(f=>R.dist(u,f)<=rch)?1:0;const od=objs.length?Math.min(...objs.map(o=>Math.hypot(u.x-o.x,u.y-o.y)))/36:0;return(W.ordAct||0)*has-(W.ordObj||0)*od+(W.ordHp||0)*(u.max?u.w/u.max:1)+(W.ordRank||0)*(u.ic||0)/4};
 let L=cand.slice();if(rnd()<(W.eps===undefined?.05:W.eps))L.sort(()=>rnd()-.5);else{const m=new Map(L.map(u=>[u,sc(u)]));L.sort((a,b)=>m.get(b)-m.get(a))}
 return R.pickOrders(D,S,p,idx,L,max)};
R.AI.nextUnit=(D,S,p,W,pool,rnd)=>{if(pool.length<2)return pool[0];if(rnd()<(W.eps===undefined?.05:W.eps))return pool[Math.floor(rnd()*pool.length)];
 const sc=u=>{let b=0;if(W.actBest){const c=cands(D,S,u,p,W);b=c.length?Math.max(...c.map(x=>x.score)):0}return(W.actBest||0)*b+(W.actOrd===undefined?1:W.actOrd)*(u.ord?1:0)+(W.actHp||0)*(u.max?1-u.w/u.max:0)+(W.actSup||0)*(u.sup||0)};
 return pool.reduce((a,b)=>sc(b)>sc(a)?b:a)};
R.AI.pickLoadout=(W,sq,rnd)=>[1,2,3].map(sl=>{const v=W['ld'+sq+'_'+sl]||0;return v===0?(rnd()<.5?'A':'B'):(v>0?'A':'B')});
{const _a=R.attack;R.attack=function(D,S,aid){const g=R.aiGuard(S,aid,'attack');if(g)return g;const r=_a.apply(R,arguments);if(!r.error&&S.units[aid])S.units[aid]._aiM=null;R.sweep(D,S);R.ldAfterAttack(D,S);return r};const _m=R.move;R.move=function(S,id,x,y,sp,dash){const g=R.aiGuard(S,id,dash?'dash':'move');if(g)return g;const r=_m.apply(R,arguments);if(!r.error&&S.units[id])S.units[id]._aiM=null;if(S.mission==='codes')R.sweep(null,S);return r};
 const _sb=R.standbyAction;R.standbyAction=function(S,id){const g=R.aiGuard(S,id,'other');if(g)return g;const r=_sb.apply(R,arguments);if(r&&!r.error&&S.units[id])S.units[id]._aiM=null;return r}}
if(typeof module!=='undefined')module.exports=R;else root.SpecOps=R;
})(typeof self!=='undefined'?self:this);
