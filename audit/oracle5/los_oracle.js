// Oráculo 5 (LOS, Obscured y Cobertura): líneas de visión entre siluetas, bloqueo por terreno y vehículos, Obscured (p.35), Cobertura Light/Heavy, mejora por Suprimida; con muestreo geométrico PROPIO.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const UNVERIFIED=['Alturas de las siluetas (Small 1,65" / Large 2,707"): el reglamento usa plantillas físicas y no da la medida; no verificado, solo se prueba terreno claramente más bajo (0,3") y más alto (30") que las siluetas','Obscured/Cobertura con terreno de alturas intermedias, áreas (Area terrain), obstáculos transitables y elevación de la peana: no verificado','Cobertura máxima 2: el tope no se puede probar por ataque (solo Cover X, Humo y otros bonus lo superarían); mutación equivalente en este ensayo','Cobertura de Vehículos/Creature/Heavy (no obscurecidos por barricadas), keywords Cover X, Sharpshooter, Unconcerned, Blast, Death From Above: no verificadas','Dodge, dados de Cobertura (1 dado blanco por impacto, bloqueo/surge cancelan) y su tirada: no verificados aquí; solo el nivel de Cobertura (evento cover)','LOS con el pivote de miniaturas ocultas por vehículos del propio atacante en el líder real: solo geometría circular, no peanas con forma'];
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

const Geo=require(J+'/geometry.js'),AT=require(J+'/attack.js'),Los=require(J+'/los.js');
// ---------- utilidades geométricas propias ----------
let seed=987654321;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const SIL_SMALL=1.65; // altura de la plantilla Small (el reglamento no da la medida; se usa la del mod) -- se declara en UNVERIFIED
const ringPts=(x,y,r,n)=>{const o=[[x,y]];for(let k=0;k<n;k++){const a=k*2*Math.PI/n;o.push([x+r*Math.cos(a),y+r*Math.sin(a)])}return o};
function segCross(a,b,c,d){const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function ptIn(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// ¿el segmento ab (2D) atraviesa el polígono (cruza un borde o tiene un extremo dentro)?
const hits=(a,b,P)=>{if(ptIn(a,P)||ptIn(b,P))return true;for(let i=0;i<P.length;i++)if(segCross(a,b,P[i],P[(i+1)%P.length]))return true;return false};
const rectPoly=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// LOS esperado (2D, terreno alto: cualquier rayo que toque el prisma lo cruza): existe par de puntos de borde sin cruzar ningún bloqueador
function losExp(A,B,blockers,n){for(const p of ringPts(A.x,A.y,A.r,n))for(const q of ringPts(B.x,B.y,B.r,n)){if(!blockers.some(P=>hits(p,q,P)))return true}return false}
const mkMini=(x,y,r,id,unit,extra)=>Object.assign({id,unit,x,y,shape:{t:'c',x,y,r}},extra||{});
const R_SMALL=27/25.4/2;

// ====== L1: LOS con terreno que bloquea (p.31-32 Línea de visión): LOS si se puede trazar una línea recta sin obstáculos entre cualquier parte de una silueta y cualquier parte de la otra ======
{let n1=0,amb=0;for(let t=0;t<260;t++){const A=mkMini(10,10,R_SMALL,'a:0','ua'),B=mkMini(10+8+rnd()*30,10+(rnd()-0.5)*30,R_SMALL,'b:0','ub');
  const nW=1+Math.floor(rnd()*2);const polys=[];for(let k=0;k<nW;k++){const cx=A.x+(B.x-A.x)*(0.2+rnd()*0.6)+(rnd()-0.5)*6,cy=A.y+(B.y-A.y)*(0.2+rnd()*0.6)+(rnd()-0.5)*6,w=1+rnd()*6,h=0.5+rnd()*5;polys.push(rectPoly(cx-w/2,cy-h/2,cx+w/2,cy+h/2))}
  const gro=d=>polys.map(P=>rectPoly(P[0][0]-d,P[0][1]-d,P[2][0]+d,P[2][1]+d));const e1=losExp(A.shape,B.shape,gro(0.06),120),e2=losExp(A.shape,B.shape,gro(-0.06),120);if(e1!==e2){amb++;continue} // robusto: mismo resultado con el terreno 0,06" más grande y más pequeño (las rendijas milimétricas son ambiguas)
  const W={terrain:polys.map((P,k)=>({id:'t'+k,poly:P,h:30,type:'obstacle',blocks:true,cover:'heavy',mv:'impassable'})),blockers:[]};
  cases++;n1++;const got=Los.hasLOS(A,B,W);if(got!==e2)V('LOS','terreno alto entre A('+A.x+','+A.y+') y B('+B.x.toFixed(1)+','+B.y.toFixed(1)+'): LOS esperada '+e2+', motor '+got+' ['+polys.map(P=>P[0].map(v=>v.toFixed(1))+'→'+P[2].map(v=>v.toFixed(1))).join(' | ')+']')}
 console.log('L1: casos',n1,'ambiguos descartados',amb)}

// ====== L2: terreno bajo: si ambas siluetas sobresalen del terreno, el terreno no bloquea (línea por encima); terreno que no bloquea (blocks:false) no bloquea ======
{for(let t=0;t<40;t++){const A=mkMini(10,10,R_SMALL,'a:0','ua'),B=mkMini(24,10+(rnd()-0.5)*4,R_SMALL,'b:0','ub');const wall=rectPoly(16,2,18,18);
  cases++;let W={terrain:[{id:'low',poly:wall,h:0.3,type:'scatter',blocks:true,cover:'light',mv:'open'}],blockers:[]};if(!Los.hasLOS(A,B,W))V('LOS','un terreno de 0,3" de alto (más bajo que ambas siluetas) no puede bloquear la LOS');
  cases++;W={terrain:[{id:'tall',poly:wall,h:30,type:'obstacle',blocks:true,cover:'heavy',mv:'impassable'}],blockers:[]};if(Los.hasLOS(A,B,W))V('LOS','un muro alto (30") y largo entre A y B bloquea la LOS por completo');
  cases++;W={terrain:[{id:'nb',poly:wall,h:30,type:'scatter',blocks:false,cover:'none',mv:'open'}],blockers:[]};if(!Los.hasLOS(A,B,W))V('LOS','terreno marcado como que no bloquea LOS no puede bloquearla')}}

// ====== L3: vehículos bloquean LOS; troopers no; la silueta de las miniaturas de la misma unidad no bloquea (p.31) ======
{const A=mkMini(10,10,R_SMALL,'a:0','ua'),B=mkMini(24,10,R_SMALL,'b:0','ub');
 const veh=mkMini(17,10,3.0,'v:0','uv',{h:4,shape:{t:'c',x:17,y:10,r:3.0}});
 cases++;if(Los.hasLOS(A,B,{terrain:[],blockers:[veh]}))V('LOS','una peana de Vehículo (r 3", casco 4") entre A y B bloquea la LOS');
 cases++;const vehSame=Object.assign({},veh,{unit:'ua'});if(!Los.hasLOS(A,B,{terrain:[],blockers:[vehSame]}))V('LOS','los Vehículos de la misma unidad no bloquean la LOS de sus miniaturas');
 cases++;const vehTgt=Object.assign({},veh,{unit:'ub'});if(!Los.hasLOS(A,B,{terrain:[],blockers:[vehTgt]}))V('LOS','una miniatura no queda bloqueada por la silueta de su propia unidad');
 cases++;const lat=mkMini(17,17,1,'v:1','uv',{h:4,shape:{t:'c',x:17,y:17,r:1}});if(!Los.hasLOS(A,B,{terrain:[],blockers:[lat]}))V('LOS','un Vehículo a un lado, que no corta ninguna línea, no bloquea')}

// ====== L4: Obscured y Cobertura (p.35 Aplicar Dodge y Cobertura) ======
// Obscured: LOS completamente bloqueada, o algún rayo bloqueado por terreno que el atacante no toca y a Range ½ (3") del defensor. Cobertura si ≥ mitad Obscured; heavy si algún terreno obscurece con heavy; si no light.
{const wallAt=(x,cov)=>({id:'w'+x,poly:rectPoly(x-0.4,6,x+0.4,14),h:30,type:'obstacle',blocks:true,cover:cov,mv:'impassable'});
 const L=mkMini(10,10,R_SMALL,'a:0','ua');
 const defs=(n,x0)=>{const o=[];for(let k=0;k<n;k++)o.push(mkMini(x0+(k%2)*1.2,10+(Math.floor(k/2)-0.5)*1.2,R_SMALL,'b:'+k,'ub'));return o};
 // (a) muro heavy a 1" delante de 4 defensores completamente tapados → heavy
 cases++;{const D4=defs(4,22),W={terrain:[wallAt(20.6,'heavy')],blockers:[]};const c=Los.coverOf(L,D4,W);if(c.cover!=='heavy')V('Cobertura','4 defensores tapados por completo tras un muro pesado: Cobertura pesada esperada, motor '+c.cover+' (obscured '+c.obscured+'/'+c.total+')')}
 cases++;{const D4=defs(4,22),W={terrain:[wallAt(20.6,'light')],blockers:[]};const c=Los.coverOf(L,D4,W);if(c.cover!=='light')V('Cobertura','4 defensores tapados por un muro ligero: Cobertura ligera esperada, motor '+c.cover)}
 // (b) sin terreno: sin cobertura
 cases++;{const c=Los.coverOf(L,defs(4,22),{terrain:[],blockers:[]});if(c.cover!=='none'||c.obscured!==0)V('Cobertura','sin terreno no hay Cobertura (motor '+c.cover+', obscurecidos '+c.obscured+')')}
 // (c) muro lejos (≥ 3" del defensor, rayo parcial no cuenta) sin tapar del todo: no Obscured por rayo parcial
 cases++;{const D4=defs(4,40),W={terrain:[{id:'far',poly:rectPoly(24,10.2,26,10.8),h:30,type:'obstacle',blocks:true,cover:'heavy',mv:'impassable'}],blockers:[]};const c=Los.coverOf(L,D4,W);
   const exp=(()=>{let n=0;for(const m of D4){const full=!losExp(L.shape,m.shape,[rectPoly(24,10.2,26,10.8)],24);if(full)n++}return n})();
   if(c.obscured!==exp)V('Obscured','muro a más de 3" de los defensores: obscurecidos esperados '+exp+' (solo bloqueo total), motor '+c.obscured)}
 // (d) la mitad exacta: defensores separados 7" entre sí; un muro estrecho delante de nObs de ellos los tapa por completo, el resto queda libre y a >3" de cualquier muro
 for(const [nObs,exp] of [[2,'light'],[1,'none'],[3,'light'],[0,'none'],[4,'light']]){cases++;
   const D4=[0,1,2,3].map(k=>mkMini(30,3+k*7.5,R_SMALL,'b:'+k,'ub'));const Ld=mkMini(10,14,R_SMALL,'a:0','ua');
   const walls=[];for(let k=0;k<nObs;k++){const m=D4[k];walls.push({id:'w'+k,poly:rectPoly(m.x-1.5-0.2,m.y-1.2,m.x-1.5+0.2,m.y+1.2),h:30,type:'obstacle',blocks:true,cover:'light',mv:'impassable'})}
   const c=Los.coverOf(Ld,D4,{terrain:walls,blockers:[]});
   if(c.cover!==exp)V('Cobertura','Obscurecidos '+nObs+' de 4 (Cobertura si ≥ la mitad): esperado '+exp+', motor '+c.cover+' (obscured '+c.obscured+')');
   if(c.obscured!==nObs)V('Obscured','esperados '+nObs+' defensores obscurecidos, motor '+c.obscured)}
 // (e) rayo parcial: solo obscurece si el terreno está a ≤ Half-Range (3") del defensor; un muro parcial a >3" no obscurece
 for(const [wx,exp] of [[27.0,'light'],[28.5,'light'],[24.0,'none'],[22.0,'none']]){cases++;const Dm=mkMini(30,10,R_SMALL,'b:0','ub');const Ld=mkMini(10,10,R_SMALL,'a:0','ua');
   const W={terrain:[{id:'p',poly:rectPoly(wx-0.2,10,wx+0.2,12.5),h:30,type:'obstacle',blocks:true,cover:'light',mv:'impassable'}],blockers:[]};
   const full=!losExp(Ld.shape,Dm.shape,[W.terrain[0].poly],120);if(full){UNVERIFIED.push('muro parcial a x='+wx+' tapa por completo');continue}
   const gap=30-R_SMALL-(wx+0.2);const c=Los.coverOf(Ld,[Dm],W);const e=gap<=3?'light':'none';
   if(c.cover!==e)V('Obscured','muro parcial a '+gap.toFixed(1)+'" del defensor: '+(gap<=3?'obscurece (≤ Range ½)':'no obscurece (> Range ½)')+', Cobertura esperada '+e+', motor '+c.cover)}
 // (f) terreno con el que la peana del atacante está en contacto no obscurece (p.35)
 for(const [wx,exp,desc] of [[10.75,'none','el líder toca el muro'],[11.6,'light','el líder no toca el muro']]){cases++;const Dm=mkMini(13.6,10,R_SMALL,'b:0','ub');const Ld=mkMini(10,10,R_SMALL,'a:0','ua');
   const W={terrain:[{id:'t',poly:rectPoly(wx-0.2,10,wx+0.2,12.5),h:30,type:'obstacle',blocks:true,cover:'light',mv:'impassable'}],blockers:[]};
   if(!losExp(Ld.shape,Dm.shape,[W.terrain[0].poly],120)){UNVERIFIED.push('muro de contacto tapa por completo');continue}
   const c=Los.coverOf(Ld,[Dm],W);if(c.cover!==exp)V('Obscured','muro parcial; '+desc+': Cobertura esperada '+exp+', motor '+c.cover)}

}

// ====== C: Cobertura en un ataque real (evento cover del motor) y mejora por Suprimida (p.35: «mejora su Cobertura en 1», máx. 2) ======
// Cobertura esperada, calculada con muestreo propio: Obscured = LOS totalmente bloqueada o algún rayo bloqueado por terreno a ≤3" del defensor (que el atacante no toca); Cobertura si ≥ mitad Obscured; heavy si algún terreno que obscurece es heavy
function coverExp(L,defs,walls){let n=0,heavy=false;for(const m of defs){const free=losExp(L,m,walls.map(w=>w.poly),48);let obs=!free;let hv=false;
  const near=walls.filter(w=>{let d=1e9;const P=w.poly;for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];const dx=b[0]-a[0],dy=b[1]-a[1];const t=Math.max(0,Math.min(1,((m.x-a[0])*dx+(m.y-a[1])*dy)/(dx*dx+dy*dy)));d=Math.min(d,Math.hypot(a[0]+dx*t-m.x,a[1]+dy*t-m.y))}if(ptIn([m.x,m.y],P))d=0;return d-m.r<=3});
  for(const w of near){let blockedRay=false;for(const p of ringPts(L.x,L.y,L.r,48)){for(const q of ringPts(m.x,m.y,m.r,48)){if(hits(p,q,w.poly)){blockedRay=true;break}}if(blockedRay)break}if(blockedRay){obs=true;if(w.cover==='heavy')hv=true}}
  if(obs){n++;if(hv)heavy=true}}
 if(!(n*2>=defs.length&&n>0))return 0;return heavy?2:1}
{const base=actGame();const f=base.turn;const uid=ids(base,f).find(id=>{const u=base.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>1&&d.size==='small'&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Tempted|Overwatch|Standby|Sharpshooter|Long Shot/.test(k))&&(d.weapons||[]).filter(w=>w.rng!=='melee').length===1});
 if(!uid)UNVERIFIED.push('Cobertura en ataque: sin unidad de ensayo');else{
  const mkT=(walls,supp)=>{const T=JSON.parse(JSON.stringify(base));T.units[uid].tokens.suppression=0;const foe=ids(T,1-f).find(id=>!T.units[id].defeated);
   for(const q of [0,1])for(const id of ids(T,q)){if(id===uid||id===foe)continue;T.units[id].minis.forEach(m=>{m.x=q?70:2;m.y=q?35:1})}
   let k=0;T.units[uid].minis.forEach(m=>{if(!m.dead){m.x=36+(k%2)*1.2*(k>1?-1:1);m.y=3-Math.floor(k/2)*1.2;k++}});let j=0;T.units[foe].minis.forEach(m=>{if(!m.dead){m.x=36+(j%2)*1.2*(j>1?-1:1);m.y=9+Math.floor(j/2)*1.2;j++}});
   T.terrain=walls.map((w,i)=>({id:'w'+i,poly:w.poly,h:30,type:'obstacle',blocks:true,cover:w.cover,mv:'impassable'}));
   const cour=D.units[T.units[foe].def].courage;if(supp&&typeof cour==='number')T.units[foe].tokens.suppression=cour;return {T,foe,suppOk:!supp||typeof cour==='number'}};
  const W1=(c)=>({poly:rectPoly(36.3,7,40,7.4),cover:c}),FAR=(c)=>({poly:rectPoly(25,7,28,7.4),cover:c});
  const scen=[['sin terreno',[]],['muro parcial ligero',[W1('light')]],['muro parcial pesado',[W1('heavy')]],['ligero cerca + pesado lejos (no obscurece)',[W1('light'),FAR('heavy')]],['pesado cerca + ligero lejos',[W1('heavy'),FAR('light')]],['solo muro lejano pesado',[FAR('heavy')]]];
  for(const supp of [false,true])for(const [nm,walls] of scen){cases++;const sc=mkT(walls,supp);if(!sc.suppOk){UNVERIFIED.push('Suprimida+Cobertura: unidad sin Coraje numérico');continue}
   const L=sc.T.units[uid].minis.find(m=>!m.dead);const Ls={x:L.x,y:L.y,r:R_SMALL};const defs=sc.T.units[sc.foe].minis.filter(m=>!m.dead).map(m=>({x:m.x,y:m.y,r:R_SMALL}));
   let exp=coverExp(Ls,defs,walls);if(supp&&exp<2)exp++;const en=['none','light','heavy'][exp];
   // el motor solo calcula la Cobertura si el ataque produce algún impacto: se repite con distintas semillas hasta obtener el evento
   let got=null,noLos=false,errm=null;for(let sd=1;sd<=80&&got===null;sd++){const T=JSON.parse(JSON.stringify(sc.T));T.rng=sd*7919;const r0=ap(T,{t:'activate',p:f,uid});if(r0.error){errm='activar '+r0.error;break}const T1=settle(r0.state);let ch=null;try{ch=AT.autoChoices(D,T1,uid,sc.foe,true)}catch(e){}
    if(!ch){noLos=true;break}const rr=ap(T1,{t:'attack',p:f,uid,target:sc.foe,choices:ch});if(rr.error){errm=rr.error;break}const ev=rr.events.find(e=>e.t==='cover');if(ev)got=ev.cover}
   if(errm){V('Cobertura',nm+': '+errm);continue}
   if(noLos){if(exp===0&&!supp)V('Cobertura',nm+': el ensayo debía poder atacar');else UNVERIFIED.push('Cobertura: escenario «'+nm+'»'+(supp?' suprimido':'')+' sin LOS (no se puede atacar)');continue}
   if(got===null){UNVERIFIED.push('Cobertura: «'+nm+'» no produjo impactos en 80 semillas');continue}
   if(got!==en)V('Cobertura',nm+(supp?' + defensor Suprimido':'')+': Cobertura esperada '+en+', motor '+got)}
 }}

// ====== resumen ======
console.log('casos',cases);console.log('LÍMITES declarados sin verificar:',UNVERIFIED.length);if(process.env.LIST)UNVERIFIED.forEach(x=>console.log('  - '+x));
if(viol.length){console.log('VIOLACIONES',viol.length);viol.slice(0,60).forEach(x=>console.log('  '+x));process.exitCode=1}else console.log('SIN VIOLACIONES');
