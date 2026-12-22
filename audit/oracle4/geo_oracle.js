// Oráculo 4 (geometría y alcance): bandas de Range, Cohesión (Range 1/2), bordes del campo, solapes y alcance de armas, contra el reglamento, con cálculo geométrico PROPIO (no reutiliza js/geometry.js para lo esperado).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const UNVERIFIED=['Longitudes de las plantillas de Velocidad 1/2/3 (75/125/175 mm; con muesca 69/119/169): vienen del mod de TTS y el texto del reglamento no da la medida; solo se prueba rechazo de distancias claramente mayores','LOS, cobertura (Light/Heavy), terreno, obstáculos, Obscured y Silhouette: el oráculo 4 no los verifica (sin terreno en los ensayos)','Cohesión: no se verifican LOS al líder ni la distancia vertical (Silhouette)','Movimiento de peanas con muesca (giro previo, codo), Reverse, Jump, Climb, Flying: no verificado','Alcance de armas con keywords (Long Shot, Beam, Fixed, Versatile, Cumbersome, Arsenal, etc.), armas de mejora y unidades no Trooper/pequeñas: no verificado','Solape con otras unidades, fichas y POIs al terminar un Move: solo se prueba el solape entre minis de la misma unidad y el borde del campo','Campos Skirmish/Recon (36x36): no verificados; solo el campo estándar 72x36','Ataque Melee y contacto de peanas en acciones reales (solo se prueba la geometría pura de contacto)'];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47]; // Ploy, Push, Standing Orders, Ambush, Aggression, Discretion, Assault
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const nameOf=(S,id)=>D.units[S.units[id].def].name;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
function actGame(seed,armyA,armyB){const S0=cmdGame(global.ACT_F||'Rebel',armyA||['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',armyB||['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}

const Geo=require(J+'/geometry.js'),AT=require(J+'/attack.js');
// ---------- geometría independiente (pulgadas) ----------
const MM=1/25.4;
// Reglamento (Medición, p.11): Range = segmentos de 6"; Half-Range 3"; Melee = contacto de peanas. Peanas (mm, tabla de peanas del juego): small 27, medium 50, large 70, huge 100.
const BASE_MM={small:27,medium:50,medium_vehicle:50,large:70,huge:100};
const SEGIN=6,HALFIN=3;
// distancia mínima entre dos figuras (círculo o rectángulo) por muestreo denso del borde (cálculo propio, sin geometry.js)
function circ(x,y,r){return {k:'c',x,y,r}}
function rect(x,y,w,h,a){return {k:'r',x,y,w,h,a}}
function rectPts(R,n){const c=Math.cos(R.a),s=Math.sin(R.a),P=[];const hw=R.w/2,hh=R.h/2;const edge=(x0,y0,x1,y1)=>{for(let i=0;i<=n;i++){const t=i/n,px=x0+(x1-x0)*t,py=y0+(y1-y0)*t;P.push([R.x+px*c-py*s,R.y+px*s+py*c])}};edge(-hw,-hh,hw,-hh);edge(hw,-hh,hw,hh);edge(hw,hh,-hw,hh);edge(-hw,hh,-hw,-hh);return P}
function inRect(R,px,py){const c=Math.cos(-R.a),s=Math.sin(-R.a),dx=px-R.x,dy=py-R.y;const lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<=R.w/2&&Math.abs(ly)<=R.h/2}
function dist2(A,B){if(A.k==='c'&&B.k==='c')return Math.max(0,Math.hypot(A.x-B.x,A.y-B.y)-A.r-B.r);
 if(A.k==='c')return dist2(B,A);
 if(B.k==='c'){if(inRect(A,B.x,B.y))return 0;let m=1e9;for(const p of rectPts(A,400))m=Math.min(m,Math.hypot(p[0]-B.x,p[1]-B.y));return Math.max(0,m-B.r)}
 for(const [P,Q] of [[A,B],[B,A]])for(const p of rectPts(P,40))if(inRect(Q,p[0],p[1]))return 0;
 let m=1e9;const PA=rectPts(A,300),PB=rectPts(B,300);for(const p of PA)for(const q of PB)m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1]));return m}
const bandOf=g=>g<=0.02?0:Math.min(6,Math.ceil(g/SEGIN-1e-9));
const toEng=F=>F.k==='c'?Geo.baseShape('small',F.x,F.y,0):null;

// ====== G1: distancias y bandas de Range sobre peanas circulares y rectangulares (Medición p.11, Rango p.12) ======
{let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
 for(const key of ['small','medium','large','huge']){for(let t=0;t<60;t++){cases++;const rA=BASE_MM[key]*MM/2,rB=BASE_MM.small*MM/2;const A=circ(10,10,rA),B=circ(10+rnd()*40,10+rnd()*30,rB);
  const g=dist2(A,B),eA=Geo.baseShape(key,A.x,A.y,0),eB=Geo.baseShape('small',B.x,B.y,0),ge=Geo.gap(eA,eB);
  if(Math.abs(g-ge)>0.01)V('Distancia','círculos '+key+': hueco esperado '+g.toFixed(3)+'", motor '+ge.toFixed(3)+'"');
  if(Geo.rangeBand(ge)!==bandOf(g)&&Math.abs(((g/SEGIN)%1))>0.02&&Math.abs(((g/SEGIN)%1)-1)>0.02)V('Range','hueco '+g.toFixed(3)+'" → banda esperada '+bandOf(g)+', motor '+Geo.rangeBand(ge));
  for(let n=1;n<=5;n++)if(Math.abs(g-n*SEGIN)>0.02&&Geo.withinRange(eA,eB,n)!==(g<=n*SEGIN))V('Range','withinRange('+n+') con hueco '+g.toFixed(3)+'"');
  if(Math.abs(g-HALFIN)>0.02&&Geo.withinHalf(eA,eB)!==(g<=HALFIN))V('Half-Range','withinHalf con hueco '+g.toFixed(3)+'"')}}
 // rectangulares (snail 100x200mm, long 100x175mm): el largo va a lo largo del rumbo
 for(const key of ['snail','long']){for(let t=0;t<40;t++){cases++;const dims={snail:[100,200],long:[100,175]}[key];const ang=rnd()*6.28,ang2=rnd()*6.28;
  const A=rect(10,10,dims[1]*MM,dims[0]*MM,ang),B=rect(10+8+rnd()*20,10+rnd()*20-10,dims[1]*MM,dims[0]*MM,ang2);const g=dist2(A,B);
  const eA=Geo.baseShape(key,A.x,A.y,ang),eB=Geo.baseShape(key,B.x,B.y,ang2),ge=Geo.gap(eA,eB);
  if(Math.abs(g-ge)>0.06)V('Distancia','rectángulos '+key+': hueco esperado '+g.toFixed(3)+'", motor '+ge.toFixed(3)+'"')}}
 // Melee = contacto de peanas
 cases++;{const r=BASE_MM.small*MM/2;const a=Geo.baseShape('small',5,5,0),b=Geo.baseShape('small',5+2*r,5,0),c=Geo.baseShape('small',5+2*r+0.5,5,0);if(!Geo.inContact(a,b))V('Melee','peanas en contacto deben estar en melee');if(Geo.inContact(a,c))V('Melee','peanas separadas 0.5" no están en melee')}
}

// ====== G2: Cohesión (p.23): cada miniatura a Range ½ (3") del líder; probado en el límite con un Move real ======
{const base=actGame();const f=base.turn;const uid=ids(base,f).find(id=>{const u=base.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&d.size==='small'&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Tempted|Overwatch|Standby/.test(k))});
 if(!uid)UNVERIFIED.push('Cohesión: sin Trooper de ≥3 minis para el ensayo');else{const r0=BASE_MM.small*MM/2;
  const start=()=>{const T=JSON.parse(JSON.stringify(base));T.units[uid].tokens.suppression=0;let k=0;T.units[uid].minis.forEach(m=>{if(!m.dead){m.x=36+(k%2)*1.2;m.y=(f?28:8)+Math.floor(k/2)*1.2*(f?-1:1);k++}});return settle(ap(T,{t:'activate',p:f,uid}).state)};
  const mv=(T,gapIn)=>{const m0=T.units[uid].minis.find(m=>!m.dead);const lx=m0.x,ly=m0.y+(f?-0.5:0.5);let k=0;const live=T.units[uid].minis.filter(m=>!m.dead).length;const pos=T.units[uid].minis.map((m,j)=>{if(m.dead)return {x:lx,y:ly,ang:m0.ang||0};if(k++===0)return {x:lx,y:ly,ang:m0.ang||0};const a=(f?Math.PI:0)+(k-1)*Math.PI/live;const d=2*r0+gapIn;return {x:lx+Math.cos(a)*d,y:ly+Math.sin(a)*d,ang:m0.ang||0}});return ap(T,{t:'move',p:f,uid,speed:D.units[T.units[uid].def].speed,pos})};
  for(const [g,ok] of [[0.5,true],[2.5,true],[2.9,true],[3.2,false],[3.6,false],[5.5,false]]){cases++;const r=mv(start(),g);
   if(ok&&r.error)V('Cohesión','minis a '+g+'" del líder (borde a borde) ≤ Range ½ (3"): debe aceptarse, rechazo: '+r.error);
   if(!ok&&(!r.error||!/cohesi/i.test(r.error)))V('Cohesión','minis a '+g+'" del líder > Range ½ (3"): debe rechazarse por cohesión; resultado: '+(r.error||'aceptado'))}
  // solape: dos miniaturas de la misma unidad no pueden solaparse
  cases++;{const T=start();const m0=T.units[uid].minis.find(m=>!m.dead);const pos=T.units[uid].minis.map(m=>({x:m0.x,y:m0.y+(f?-0.5:0.5),ang:0}));const r=ap(T,{t:'move',p:f,uid,speed:D.units[T.units[uid].def].speed,pos});if(!r.error)V('Solape','dos peanas de la misma unidad no pueden ocupar el mismo sitio (movimiento aceptado)')}
 }}

// ====== G3: bordes del campo (72"x36", p.8): la peana debe quedar dentro del campo ======
{const base=actGame();const f=base.turn;const uid=ids(base,f).find(id=>{const u=base.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=2&&d.size==='small'&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Tempted|Overwatch|Standby/.test(k))});
 if(!uid)UNVERIFIED.push('Campo: sin Trooper para el ensayo');else{const r0=BASE_MM.small*MM/2;
  const prep=(ly)=>{const T=JSON.parse(JSON.stringify(base));T.units[uid].tokens.suppression=0;const live=T.units[uid].minis.filter(m=>!m.dead);let k=0;T.units[uid].minis.forEach(m=>{if(!m.dead){m.x=36;m.y=(f?33:3)+(k++)*1.3*(f?-1:1)}});return settle(ap(T,{t:'activate',p:f,uid}).state)};
  const edge=f?36:0;const dir=f?1:-1; // hacia el borde del campo
  const go=(T,toY)=>{const m0=T.units[uid].minis.find(m=>!m.dead);let k=0;const pos=T.units[uid].minis.map(m=>m.dead?{x:36,y:toY,ang:0}:{x:36,y:toY+(k++)*1.3*(f?-1:1),ang:0});return ap(T,{t:'move',p:f,uid,speed:D.units[T.units[uid].def].speed,pos})};
  cases++;{const T=prep();const toY=f?(36-r0+0.3):(r0-0.3);const r=go(T,toY);if(!r.error)V('Campo','peana con parte fuera del campo (borde y='+(f?36:0)+') no puede ocupar y='+toY.toFixed(2)+' (aceptado)')}
  cases++;{const T=prep();const toY=f?(36-r0-0.25):(r0+0.25);const r=go(T,toY);if(r.error)V('Campo','peana completamente dentro del campo (y='+toY.toFixed(2)+') es legal: '+r.error)}
 }}

// ====== G4: alcance de armas (p.13, p.28 Attack): el arma ataca si la distancia de Range cae entre su Range mínimo y máximo y hay LOS ======
{const base=actGame();const f=base.turn;
 for(const nm of ['Rebel Troopers','Stormtroopers','Rebel Commandos','Scout Troopers','Rebel Veterans']){const uid=ids(base,f).find(id=>D.units[base.units[id].def].name===nm&&base.units[id].order&&base.units[id].order.faceup);if(!uid)continue;const d=D.units[base.units[uid].def];
  const gun=(d.weapons||[]).filter(w=>/^\d-\d$/.test(w.rng));if(gun.length!==1||(d.weapons||[]).filter(w=>w.rng!=='melee').length!==1)continue;
  const [lo,hi]=gun[0].rng.split('-').map(Number);const rA=BASE_MM.small*MM/2;
  const foe0=null;
  for(const [gapIn,exp] of [[2,lo<=1],[5.5,lo<=1],[6.5,lo<=2&&hi>=2],[11.5,lo<=2&&hi>=2],[12.5,lo<=3&&hi>=3],[17.5,lo<=3&&hi>=3],[18.5,hi>=4],[23.5,hi>=4],[24.5,hi>=5],[29.5,hi>=5],[31,false]]){cases++;
   const T=JSON.parse(JSON.stringify(base));T.units[uid].tokens.suppression=0;const foe=ids(T,1-f).find(id=>!T.units[id].defeated);
   for(const q of [0,1])for(const id of ids(T,q)){if(id===uid||id===foe)continue;T.units[id].minis.forEach(m=>{m.x=q?70:2;m.y=q?35:1})} // el resto de unidades, lejos (evita Engaged/bloqueos de LOS ajenos al ensayo)
   const lm=T.units[uid].minis;let k=0;
   // todas las minis del atacante agrupadas en el líder (a 0.0" entre sí no es legal; las separamos hacia detrás, lejos del enemigo)
   k=0;lm.forEach(m=>{if(!m.dead){m.x=36+(k%2)*1.2*(k>1?-1:1);m.y=(f?33:3)-(f?-1:1)*Math.floor(k/2)*1.2+(f?0:0);k++}});
   const dy=gapIn+2*rA,ly=lm.find(m=>!m.dead).y;let j=0;T.units[foe].minis.forEach(m=>{if(!m.dead){m.x=36+(j%2)*1.2*(j>1?-1:1);m.y=ly+(f?-1:1)*(dy+Math.floor(j/2)*1.2);j++}});
   // las demás unidades enemigas lejos del tablero útil de este ensayo
   const r0=ap(T,{t:'activate',p:f,uid});if(r0.error){V('Alcance','activar: '+r0.error);continue}const T1=settle(r0.state);
   let ch=null;try{ch=AT.autoChoices(D,T1,uid,foe,true)}catch(e){ch=null}if(process.env.DBG&&!ch){const po=AT.poolOptions?AT.poolOptions(D,T1,uid,foe,true):null;console.log('nochoice',nm,gapIn,po&&po.reason)}
   const rr=ch?ap(T1,{t:'attack',p:f,uid,target:foe,choices:ch}):{error:'sin elección de arma'};
   if(exp&&rr.error)V('Alcance',nm+' (arma '+gun[0].rng+'): objetivo a '+gapIn+'" (banda '+bandOf(gapIn)+') debe poder atacarse: '+rr.error);
   if(!exp&&!rr.error)V('Alcance',nm+' (arma '+gun[0].rng+'): objetivo a '+gapIn+'" (banda '+bandOf(gapIn)+') está fuera del alcance del arma; ataque aceptado')}}}

// ====== G5: alcance de armas de TODAS las unidades Trooper pequeñas con un único arma a distancia sin keywords (57 unidades): banda de Range permitida = rango del arma (Range a-b) ======
{const cand=D.units.map((u,i)=>({u,i})).filter(({u})=>/Trooper$/.test(u.type.trim())&&u.size==='small'&&u.img&&!u.dup_of&&(u.weapons||[]).filter(w=>w.rng!=='melee').length===1&&(u.weapons||[]).filter(w=>w.rng!=='melee')[0].rng.match(/^\d-\d$/)&&!(u.kw||[]).some(k=>/Long Shot|Beam|Overrun|Reposition|Cumbersome|Scout|Ready|Standby|Cover|Marksman|Sharpshooter|Incognito|Small|Arsenal|Detachment|Immune|Stationary|Plodding|Tempted|Gunslinger|Spray|Takedown|Charge|Reliable|Weak Point|Outmaneuver/.test(k))&&!(u.weapons||[]).some(w=>(w.kw||[]).length)&&u.faction!=='MERCENARY');
 const FAC={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};let tested=0;
 for(const {u,i} of cand){const gun=u.weapons.find(w=>w.rng!=='melee');const [lo,hi]=gun.rng.split('-').map(Number);
  let S0=null;try{global.ACT_F=FAC[u.faction];S0=actGame(7,[i,i],[ui('Stormtroopers')])}catch(e){UNVERIFIED.push('G5: no se pudo montar la partida para '+u.name+' ('+e.message.slice(0,50)+')');continue}finally{global.ACT_F=null}
  const f=0;const uid=S0.players[0].units.find(id=>S0.units[id].def===i);if(!uid)continue;const foe=S0.players[1].units[0];
  for(const [gapIn,exp] of [[1.5,lo<=1],[hi*6-0.6,lo<=hi&&true],[hi*6+0.6,false],[(lo-1)*6+0.0>0?(lo-1)*6-0.6:99,false],[lo*6-0.6,true]]){if(gapIn>=99||gapIn<=0)continue;cases++;
   const T=JSON.parse(JSON.stringify(S0));T.turn=0;T.sub='choose';T.units[uid].order={rank:D.units[i].rank,faceup:true};T.units[uid].tokens.suppression=0;T.units[uid].activated=false;
   for(const q of [0,1])for(const id of ids(T,q)){if(id===uid||id===foe)continue;T.units[id].minis.forEach(m=>{m.x=q?70:2;m.y=q?35:1})}
   const rA=BASE_MM.small*MM/2;let k=0;T.units[uid].minis.forEach(m=>{if(!m.dead){m.x=36+(k%2)*1.2*(k>1?-1:1);m.y=3-Math.floor(k/2)*1.2;k++}});const ly=T.units[uid].minis.find(m=>!m.dead).y;let j=0;T.units[foe].minis.forEach(m=>{if(!m.dead){m.x=36+(j%2)*1.2*(j>1?-1:1);m.y=ly+gapIn+2*rA+Math.floor(j/2)*1.2;j++}});
   const r0=ap(T,{t:'activate',p:0,uid});if(r0.error){V('Alcance',u.name+': activar: '+r0.error);continue}const T1=settle(r0.state);
   let ch=null;try{ch=AT.autoChoices(D,T1,uid,foe,true)}catch(e){}const rr=ch?ap(T1,{t:'attack',p:0,uid,target:foe,choices:ch}):{error:'sin elección'};
   if(exp&&rr.error)V('Alcance',u.name+' (arma '+gun.rng+'): objetivo a '+gapIn.toFixed(1)+'" (banda '+bandOf(gapIn)+') debe poder atacarse: '+rr.error);
   if(!exp&&!rr.error)V('Alcance',u.name+' (arma '+gun.rng+'): objetivo a '+gapIn.toFixed(1)+'" (banda '+bandOf(gapIn)+') fuera del alcance; ataque aceptado')}tested++}
 console.log('unidades con alcance probado:',tested+'/'+cand.length)}

// ====== resumen ======
console.log('casos',cases);console.log('LÍMITES declarados sin verificar:',UNVERIFIED.length);
if(viol.length){console.log('VIOLACIONES',viol.length);viol.slice(0,60).forEach(x=>console.log('  '+x));process.exitCode=1}else console.log('SIN VIOLACIONES');
