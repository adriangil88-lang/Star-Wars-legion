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
R.newGame=(D,sq,lo,rnd)=>{ // sq:[idx,idx], lo:[['A'|'B' x3],[...]]; D = specops.json
  const S={round:1,max:R.board.rounds,first:0,cur:0,units:{},log:[],score:[0,0],over:false,lo,sq,pass:[false,false],hand:[R.handOf(D,sq[0]),R.handOf(D,sq[1])],played:[null,null],fx:[{},{}]};let n=0;
  for(let p=0;p<2;p++){const q=D.squads[sq[p]];q.units.forEach((nm,i)=>{const m=/^(\d+)x\s*(.+)$/.exec(nm),cnt=m?+m[1]:1,base=(m?m[2]:nm).trim();
    const keys=Object.keys(D.units).filter(k=>{const u=R.unit(D,k);return u&&u.name&&(base.toLowerCase().includes(u.name.toLowerCase())||u.name.toLowerCase().includes(base.toLowerCase()))&&u.faction===q.faction});
    const k=keys[0];if(!k)return;const u=R.unit(D,k);for(let c=0;c<cnt;c++){const id='u'+(n++);S.units[id]={id,owner:p,face:p?Math.PI/2:-Math.PI/2,key:k,name:u.name,w:u.wounds,max:u.wounds,sup:0,x:3+(n%10)*3,y:p?3:33,done:[],acted:false,dead:false}}})}
  // Despliegue simétrico provisional (la zona real del mapa de la misión está pendiente): fila centrada en el borde de cada jugador
  for(let p=0;p<2;p++){const us=Object.values(S.units).filter(u=>u.owner===p),k=us.length;us.forEach((u,j)=>{u.x=Math.min(34,Math.max(2,18+(j-(k-1)/2)*3));u.y=p?3:33})}
  R.setupMission(S);S.terrain=R.terrain(rnd);return S};
R.unit=(D,k)=>{let u=D.units[k];const g=new Set();while(u&&u.dup&&!g.has(u.dup)){g.add(u.dup);u=D.units[u.dup]}return u&&!u.dup&&!u.card?u:null};
R.dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// ---- Fase de mando ----
R.FMAP={REBEL:'REBEL',REPUBLIC:'REPUBLIC',SEPARATIST:'SEPARATIST',EMPIRE:'EMPIRE',MERCENARY:'MANDALORIAN'};
R.handOf=(D,sq)=>{const f=R.FMAP[D.squads[sq].faction];return D.commandCards.map((c,i)=>(c.squad===sq||c.faction===f)?i:-1).filter(i=>i>=0)};
R.isSO=c=>c.title==='Standing Orders';
R.cards=(D,S,p)=>S.hand[p].map(i=>({i,c:D.commandCards[i]}));
R.firstPlayer=(D,S,rnd)=>{S.tieRoll=undefined;const a=D.commandCards[S.played[0].idx].pips,b=D.commandCards[S.played[1].idx].pips;if(a!==b)return a<b?0:1;
  // Empate de pips (reglas núcleo): un jugador tira 1 dado rojo de defensa; con Block tiene prioridad él, si no el otro
  const f=Dice.rollDie(rnd||Math.random,'def','red').face;S.tieRoll=f;const roller=S.first||0;return f==='block'?roller:1-roller};
R.maxOrders=(D,S,p)=>{const c=D.commandCards[S.played[p].idx];let n=c.n<0?R.alive(S,p).length:c.n;if(R.condActive(S,'comms'))n=Math.max(0,n-1);return n};
const grant=(us,k,n=1)=>us.forEach(u=>u[k]=(u[k]||0)+n);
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
 'Combat Protocols':(S,p,us,D)=>{R.alive(S,p).forEach(u=>{const k=R.unit(D,u.key);grant([u],(k.kw&&k.kw.AI!==undefined)?'aim':'surge')});return'unidades con IA: Apuntar; sin IA: Surge'},
 // Sin modelo de LOS bloqueante (el terreno solo da cobertura) todo enemigo está en LOS: se elige el más cercano / el de más amenaza
 'Silent Approach':(S,p)=>{let n=0;R.alive(S,p).forEach(u=>{const f=R.alive(S,1-p).sort((a,b)=>R.dist(u,a)-R.dist(u,b))[0];if(f){grant([f],'obs');n++}});return n+' observación(es) colocadas (enemigo más cercano de cada unidad)'},
 'Analyze and Annihilate':(S,p)=>{const es=R.alive(S,1-p).sort((a,b)=>b.w-a.w).slice(0,3);es.forEach(e=>grant([e],'obs'));S.fx[p].analyze=true;return es.length+' enemigos ganan Observación; tus ataques contra enemigos con Observación ganan Apuntar antes de tirar'},
 'Fire Support':(S,p,us,D,rnd)=>{const es=R.alive(S,1-p);if(!es.length)return'sin objetivos';const t=es.sort((a,b)=>es.filter(e=>R.dist(e,b)<=6).length-es.filter(e=>R.dist(e,a)<=6).length)[0];let c=0,h=0;for(let i=0;i<3;i++){const f=Dice.rollDie(rnd,'atk','black').face;if(f==='crit')c++;else if(f==='hit'||f==='surge')h++}
   [t,...es.filter(e=>e!==t&&R.dist(e,t)<=6)].forEach(e=>{e.w-=c;if(e.w<=0)e.dead=true;else if(h)R.gainSupp(D,S,e,h,rnd)});return'Apoyo de fuego sobre '+t.name+': '+c+' herida(s), '+h+' supresión(es) a él y a las unidades a 6"'},
 'Set Charges':(S,p)=>{S.fx[p].charges=true;return'Rebel Commando y Saboteur ganan el arma Set Charges (alcance 6, 6 dados rojos, Critical 3, Impact 3) esta ronda'},
 'Hold at Any Cost':(S,p)=>{S.fx[p].hold=true;return'al ser defensor, la unidad puede ganar 1 supresión para ganar 1 esquiva (se aplica si no entra en pánico)'}};
R.playCard=(D,S,p,idx,unitIds)=>{const c=D.commandCards[idx];if(!S.hand[p].includes(idx))return{error:'carta no disponible'};
  S.played[p]={idx,units:unitIds.slice()};if(!R.isSO(c))S.hand[p]=S.hand[p].filter(i=>i!==idx);return{ok:true}};
R.resolveCard=(D,S,p,rnd)=>{const pl=S.played[p],c=D.commandCards[pl.idx],us=pl.units.map(i=>S.units[i]).filter(u=>u&&!u.dead&&u.owner===p);us.forEach(u=>u.ord=true);
  const f=R.FX[c.title];return f?c.title+': '+f(S,p,us,D,rnd):c.title+': efecto aún sin implementar ('+c.effect+')'};
R.resolveAll=(D,S,rnd)=>{const out=[R.resolveCard(D,S,0,rnd),R.resolveCard(D,S,1,rnd)];for(let p=0;p<2;p++)if(S.fx[p].intel){let n=0;R.alive(S,1-p).forEach(u=>{if(!u.ord){grant([u],'obs');n++}});out.push('Good Intel: '+n+' enemigo(s) sin orden ganan Observación')}return out};
R.endActivation=(S,id,D,rnd)=>{const u=S.units[id];if(!u)return;const fx=S.fx&&S.fx[u.owner]||{};if(fx.vod&&!u.dead){const engaged=Object.values(S.units).some(e=>!e.dead&&e.owner!==u.owner&&R.dist(e,u)<=1.5);if(!u.killedAct&&!engaged){if(D&&rnd)R.gainSupp(D,S,u,2,rnd);else u.sup+=2}}u.killedAct=false};
R.rally=(S,id,rnd)=>{const u=S.units[id];let rem=0;for(let i=0;i<u.sup;i++){const f=Dice.rollDie(rnd,'def','white').face;if(f!=='blank')rem++}
  if(S.fx&&S.fx[1-u.owner]&&S.fx[1-u.owner].oppression)rem=Math.max(0,rem-1);u.sup-=rem;return rem};
// Pánico inmediato (reglamento: «any time a unit gains suppression tokens that would cause it to have more than its courage»)
R.gainSupp=(D,S,u,n,rnd)=>{u.sup+=n;const un=R.unit(D,u.key);const c=un&&un.courage;if(typeof c!=='number'||u.sup<=c)return null;
  const df=S.fx&&S.fx[u.owner]&&S.fx[u.owner].defiant;let w=0,rr=[];const ex=u.sup-c;for(let i=0;i<ex;i++){const f=Dice.rollDie(rnd,'atk','black').face;rr.push(f);if(f==='crit'||f==='hit')w++}
  if(df){w=rr.filter(f=>f==='crit').length;u.w+=Math.min(u.max-u.w,rr.filter(f=>f==='surge').length)}
  u.w-=w;u.sup=c;if(S.fx&&S.fx[u.owner]&&S.fx[u.owner].hope)u.sup=Math.max(0,u.sup-1);u.panics=(u.panics||0)+1;if(u.w<=0){u.dead=true}
  S.log&&S.log.push({t:'panic',id:u.id,wounds:w});return{wounds:w,dead:u.dead}};
R.alive=(S,p)=>Object.values(S.units).filter(u=>u.owner===p&&!u.dead);
R.rollCondition=(S,rnd)=>{const f=Dice.rollDie(rnd,'atk','white').face,b=Dice.rollDie(rnd,'def','red').face;
  S.cond={type:{crit:'inclement',hit:'dark',surge:'comms',blank:'clear'}[f],rounds:b==='block'?[1,2]:[3,4]};return S.cond};
R.condActive=(S,t)=>!!(S.cond&&S.cond.type===t&&S.cond.rounds.includes(S.round));
R.effRange=(S,r)=>(typeof r==='number'&&R.condActive(S,'dark'))?Math.min(r,Math.max(6,r-4)):r;
// Armas disponibles: las de la carta más las concedidas por cartas de mando (Set Charges)
R.weaponsOf=(D,S,u)=>{const un=R.unit(D,u.key),ws=un.weapons.slice();const fx=S.fx&&S.fx[u.owner];
  if(fx&&fx.charges&&/Commando|Saboteur/.test(u.name))ws.push({name:'Set Charges',range:6,dice:['red','red','red','red','red','red'],kw:{Critical:3,Impact:3}});return ws};
R.unitW=(D,S,u)=>Object.assign({},R.unit(D,u.key),{weapons:R.weaponsOf(D,S,u)});
R.attack=(D,S,aid,did,wi,rnd)=>{const a=S.units[aid],d=S.units[did],au=R.unit(D,a.key),du=R.unit(D,d.key),w=R.weaponsOf(D,S,a)[wi];if(a.dead||d.dead)return{error:'unidad retirada'};const nAtk=a.done.filter(x=>x==='attack').length,rapid=au.kw&&au.kw['Rapid Fire']!==undefined;if(nAtk>=(rapid?2:1))return{error:'acción repetida (ataque)'};if(!w||w.range==='melee'&&R.dist(a,d)>1.5)return{error:'fuera de alcance'};
  {const eng=R.alive(S,d.owner).some(e=>R.dist(a,e)<=1.5),vers=w.kw&&w.kw.Versatile!==undefined;
   if(w.range!=='melee'&&eng&&!vers)return{error:'trabada: ataque a distancia no permitido'};
   if(w.range!=='melee'&&eng&&vers&&R.dist(a,d)>1.5&&R.alive(S,d.owner).some(e=>R.dist(a,e)<=1.5)&&false)return{error:'x'};
   if(w.kw&&w.kw.Fixed&&!R.inArc(a,d,w.kw.Fixed))return{error:'fuera del arco de fuego (Fixed)'}}
  if(w.range!=='melee'&&R.dist(a,d)>R.effRange(S,w.range)+0.001)return{error:'fuera de alcance'};
  if(S.fx&&S.fx[a.owner]&&S.fx[a.owner].analyze&&(d.obs||0)>0&&!a.aim)a.aim=true;
  if(S.fx&&S.fx[d.owner]&&S.fx[d.owner].hold&&d.sup<(du.courage||0)){d.sup+=1;d.dodge=(d.dodge||0)+1}
  let cols=R.suppDice(w.dice,R.suppressed(a.sup,au.courage)&&!(R.droidCanBeSuppressed===false&&au.type==='Droid Trooper'));
  let f=Dice.rollPool(rnd,'atk',cols).map((x,i)=>x);let rr=a.aim?2:0;if(a.aim){f=f.map(x=>{if(rr>0&&x.face==='blank'){rr--;return Dice.rollDie(rnd,'atk',x.color)}return x});a.aim=false}f=f.map(x=>x.face);const kw=w.kw||{};if(kw.Critical)f=R.critical(f,kw.Critical);if(kw.Impact&&du.kw&&du.kw.Armor!==undefined)f=R.impact(f,kw.Impact,true);{const fx=S.fx&&S.fx[a.owner]||{};let cx=0;if(fx.teamwork)cx+=R.alive(S,a.owner).filter(x=>x!==a&&R.dist(x,a)<=3).length;if(fx.occupation&&(S.obj||[]).some(o=>Math.hypot(o.x-a.x,o.y-a.y)<=3))cx+=1;if(cx)f=R.critical(f,cx);a._sx=(kw.Suppressive||0)+(w.range!=='melee'?(fx.suppressive||0):0)+((fx.ruthless&&a.ord&&!d.ord)?1:0)}
  if(a.surge>0){const i=f.indexOf('surge');if(i>=0){f[i]='hit';a.surge--}}
  const hits=f.filter(x=>x==='hit').length,crits=f.filter(x=>x==='crit').length;
  const df=Dice.rollPool(rnd,'def',Array(hits+crits).fill(du.def||'white')).map(x=>x.face);if(d.surge>0){const i=df.indexOf('surge');if(i>=0){df[i]='block';d.surge--}}const dfc=R.coverConvert(df,R.coverLevel(S,d,a)===2?'heavy':R.coverLevel(S,d,a)===1?'light':'none');let bl=dfc.filter(x=>x==='block').length;let dodged=0;if(d.dodge>0&&hits>0){d.dodge--;dodged=1}
  bl=R.pierce(bl,kw.Pierce||0);const dmg=Math.max(0,hits-dodged+crits-bl);d.w-=dmg;if(d.w<=0){d.dead=true;a.killedAct=true;const fx=S.fx&&S.fx[a.owner]||{};if(fx.shock)R.alive(S,d.owner).forEach(e=>{if(R.dist(e,d)<=6)R.gainSupp(D,S,e,1,rnd)});if(fx.onward&&a.ord)a.freeMove=true}
  {const fx=S.fx&&S.fx[a.owner]||{};if(fx.target&&w.range!=='melee')d.obs=(d.obs||0)+1};
  if(!(du.type==='Droid Trooper')||true)R.gainSupp(D,S,d,1+(a._sx||0),rnd);a._sx=0; a.acted=true;a.done.push('attack');return{hits,crits,blocks:bl,dmg,dead:d.dead}};
// Arcos de fuego (Fixed X): frontal/trasero/laterales de 90° respecto a la orientación u.face; el defensor basta que esté parcialmente dentro (tolerancia = radio de peana)
R.inArc=(a,d,spec)=>{const f=typeof a.face==='number'?a.face:0,dx=d.x-a.x,dy=d.y-a.y,dist=Math.hypot(dx,dy)||1e-9,ang=Math.atan2(dy,dx),tol=Math.asin(Math.min(1,0.7/dist));
  const inside=c=>{let df=Math.abs(((ang-(f+c)+Math.PI*3)%(Math.PI*2))-Math.PI);return df<=Math.PI/4+tol};
  const L=String(spec).toLowerCase();return(L.includes('front')&&inside(0))||(L.includes('rear')&&inside(Math.PI))||(L.includes('side')&&(inside(Math.PI/2)||inside(-Math.PI/2)))};
R.aim=(S,id)=>{const u=S.units[id];if(!R.canAct(u.done,'aim'))return{error:'acción repetida'};u.aim=true;u.aimedNow=true;u.done.push('aim');return{ok:true}};
R.dodge=(S,id)=>{const u=S.units[id];if(!R.canAct(u.done,'dodge'))return{error:'acción repetida'};u.dodge=(u.dodge||0)+1;u.done.push('dodge');return{ok:true}};
R.moveLen=sp=>[75,125,175][Math.max(1,Math.min(3,Math.round(sp)))-1]/25.4; // herramientas de velocidad estándar (mm→")
R.freeMove=(S,id,x,y)=>{const u=S.units[id];if(!u.freeMove)return{error:'sin movimiento gratis'};if(Math.hypot(u.x-x,u.y-y)>R.moveLen(1)+0.001)return{error:'movimiento inválido'};u.x=x;u.y=y;u.freeMove=false;return{ok:true}};
R.move=(S,id,x,y,speed,dash)=>{const u=S.units[id],act=dash?'dash':'move';if(!R.canAct(u.done,act))return{error:'acción repetida'};
  const max=R.moveLen(dash?R.dash.speed:(u.spd3?Math.max(speed,3):speed));
  if(Math.hypot(u.x-x,u.y-y)>max+0.001||x<0||y<0||x>R.board.w||y>R.board.h)return{error:'movimiento inválido'};if(Math.hypot(u.x-x,u.y-y)>0.01)u.face=Math.atan2(y-u.y,x-u.x);u.x=x;u.y=y;u.done.push(act);return{ok:true}};
// Misión «Shifting Priorities»: 3 objetivos; jugador 0 = azul (abajo), jugador 1 = rojo (arriba).
R.OBJ=[{x:7,y:21},{x:18,y:18},{x:29,y:15}];
// Terreno simplificado: piezas circulares con cobertura ligera/pesada (sin bloqueo de LOS todavía).
R.terrain=rnd=>{const t=[],kinds=['light','heavy','light','heavy','light','light'];for(let i=0;i<6;i++){let x,y,ok,n=0;do{x=4+rnd()*28;y=8+rnd()*20;ok=t.every(o=>Math.hypot(o.x-x,o.y-y)>7)&&R.OBJ.every(o=>Math.hypot(o.x-x,o.y-y)>5);n++}while(!ok&&n<50);if(ok)t.push({x,y,r:2.5,cover:kinds[i]})}return t};
R.coverOf=(S,u)=>{let c='none';for(const t of S.terrain||[])if(Math.hypot(t.x-u.x,t.y-u.y)<=t.r){if(t.cover==='heavy')return'heavy';c='light'}return c};
R.coverLevel=(S,u,atk)=>{let n={none:0,light:1,heavy:2}[R.coverOf(S,u)];if(R.condActive(S,'inclement')&&!(atk&&atk.aimedNow))n=Math.min(2,n+1);return n};
R.setupMission=S=>{S.mission='shifting';S.obj=R.OBJ.map(o=>Object.assign({},o));S.prio=null;S.extra=false;return S};
R.rollPriority=(S,rnd)=>{const f=Dice.rollDie(rnd,'atk','black').face;S.prio=f==='crit'?2:f==='surge'?0:f==='hit'?1:null;return f};
R.control=(S,o)=>{const c=[0,0];for(const u of Object.values(S.units))if(!u.dead&&Math.hypot(u.x-o.x,u.y-o.y)<=3)c[u.owner]++;return c[0]>c[1]?0:c[1]>c[0]?1:null};
R.scoreEnd=S=>{if(!S.obj)return;S.obj.forEach((o,i)=>{const c=R.control(S,o);if(c!==null)S.score[c]+=1+(S.prio===i?1:0)})};
R.winner=S=>{const[a,b]=S.score;if(a>=7||b>=7)return a>b?0:b>a?1:null;return undefined}; // undefined = sigue
R.endRound=(D,S,rnd)=>{for(const u of Object.values(S.units)){if(u.dead)continue;u.done=[];u.acted=false;u.aim=false;u.dodge=0;u.aimedNow=false;u.ord=false;u.spd3=false;u.obsOnMove=false}
  S.fx=[{},{}];R.scoreEnd(S);const w=R.winner(S);const [a,b]=S.score;
  if(w!==undefined&&w!==null){S.over=true;S.win=w}
  else if(S.round>=S.max&&a!==b){S.over=true;S.win=a>b?0:1}
  else if(S.round>=S.max+1){S.over=true;S.win=null} // tras la ronda extra
  else if(!R.alive(S,0).length||!R.alive(S,1).length){S.over=true;S.win=R.alive(S,0).length?0:R.alive(S,1).length?1:null}
  S.round++;S.first=1-S.first;if(!S.over&&S.obj&&S.round>=2)R.rollPriority(S,rnd);return S};
// ---- IA con pesos aprendibles (compartida por la pantalla y el autojuego) ----
const distTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cands=(D,S,u,p,W)=>{const un=R.unit(D,u.key),foes=R.alive(S,1-p),res=[];
 for(const w of un.weapons.keys?un.weapons.keys():[]){}
 R.weaponsOf(D,S,u).forEach((w,wi)=>{for(const f of foes){const r=w.range==='melee'?1.5:R.effRange(S,w.range);if(distTo(u,f)<=r)res.push({t:'attack',wi,f,score:W.shoot*(w.dice.length)+ (f.w<=3?2:0)+ (R.coverLevel(S,f,u)?-0.5*W.cover:0)})}});
 res.push({t:'aim',score:W.aim*(u.aim?0:1)*(u.done.includes('attack')?0.2:1)});res.push({t:'dodge',score:W.dodge*(u.sup>0?1.2:1)});
 const tgt=foes.length?foes.reduce((a,b)=>distTo(u,a)<distTo(u,b)?a:b):null;
 for(const dash of[false,true]){const len=R.moveLen(dash?1:un.move);for(let a=0;a<8;a++){const ang=a*Math.PI/4;const x=Math.min(36,Math.max(0,u.x+Math.cos(ang)*len)),y=Math.min(36,Math.max(0,u.y+Math.sin(ang)*len));
   let sc=0;if(tgt)sc+=W.aggr*(distTo(u,tgt)-Math.hypot(x-tgt.x,y-tgt.y));(S.obj||[]).forEach(o=>{sc+=W.obj*.5*(distTo(u,o)-Math.hypot(x-o.x,y-o.y))});
   const cv=R.coverOf(S,{x,y});sc+=W.cover*(cv==='heavy'?1.5:cv==='light'?.8:0);res.push({t:dash?'dash':'move',x,y,score:sc-0.2})}}
 return res}
const choose=(D,S,u,p,W,rnd)=>{const c=cands(D,S,u,p,W).filter(a=>R.canAct(u.done,a.t==='dash'?'dash':a.t));if(!c.length)return null;if(rnd()<W.eps)return c[Math.floor(rnd()*c.length)];return c.reduce((a,b)=>b.score>a.score?b:a)}

R.AI={W0:{aggr:1,shoot:1,aim:.3,dodge:.2,obj:1,cover:.4,pipPref:0,orderSpread:0,eps:.05},cands,choose,
  // activación completa de la IA: 2 acciones, devuelve descripciones
  activate(D,S,u,W,rnd){const p=u.owner,out=[];for(let k=0;k<2&&!u.dead;k++){const act=choose(D,S,u,p,W,rnd);if(!act)break;let r;if(act.t==='attack'){r=R.attack(D,S,u.id,act.f.id,act.wi,rnd);if(!r.error)out.push({t:'attack',to:act.f.name,r})}else if(act.t==='aim')r=R.aim(S,u.id);else if(act.t==='dodge')r=R.dodge(S,u.id);else{const un=R.unit(D,u.key);r=R.move(S,u.id,act.x,act.y,un.move,act.t==='dash');if(!r.error)out.push({t:act.t})}}return out}};
if(typeof module!=='undefined')module.exports=R;else root.SpecOps=R;
})(typeof self!=='undefined'?self:this);
