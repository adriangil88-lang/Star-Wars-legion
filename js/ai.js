(function(root){
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const Engine=(typeof require!=='undefined')?require('./state.js'):root.Engine;
const Attack=(typeof require!=='undefined')?require('./attack.js'):root.Attack;
const CardFx=(typeof require!=='undefined')?require('./cardfx.js'):root.CardFx;
const CardCmd=(typeof require!=='undefined')?require('./cardcmd.js'):root.CardCmd;
// RNG propio de la IA (no toca el RNG del estado: las partidas siguen siendo reproducibles)
function mk(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const A2g=()=>(typeof require!=='undefined')?require('./ai2.js'):root.AI2;
const lblU=(D,S,id)=>{const u=S.units[id];return Engine.rankOf(D,u)+'|'+(D.units[u.def].type||'').trim()};
// Mano de 7 cartas: 2 de 1 pip, 2 de 2, 2 de 3 + Standing Orders. Solo cartas jugables (órdenes parseables y sin interrogantes).
function buildHand(D,faction,r,defs,bf,ban){const has=c=>{const o=Engine.parseOrders(c.units);if(!o.named.length)return true;if(!defs)return false;const ks=defs.map(i=>Engine.cardKey(D.units[i].name));return o.any?o.named.some(k=>ks.includes(k)):o.named.every(k=>ks.includes(k))};const ok=c=>!c.retired&&c.fx!==false&&has(c)&&Engine.cmdReqOk(D,c,defs,bf)&&c.units&&!/\?|AND|OR /i.test(c.units)&&(c.faction===faction||c.faction==='Generic')&&c.name!=='Standing Orders';
 const so=D.commands.find(c=>c.name==='Standing Orders'),hand=[so.i];const hp=new Set(handPool(D,faction,defs,undefined,ban,bf).map(x=>x.i));const req=(defs?mustInclude(D,faction,defs):[]).filter(i=>!(ban&&ban.length)||hp.has(i)); /* Disillusioned: «you may not include any of this unit's Command Cards» (ban) ⇒ la mano automática no las incluye */
 for(const pip of[1,2,3]){const pool=D.commands.filter(c=>hp.has(c.i)&&c.fx!==false&&(c.handPip||c.pip)===pip&&(Engine.parseOrders(c.units).n>0||Engine.parseOrders(c.units).named.length>0));
  const ch=[];for(const i of req){const c=D.commands[i];if((c.handPip||c.pip)===pip&&ch.length<2){ch.push(i);const k=pool.findIndex(x=>x.i===i);if(k>=0)pool.splice(k,1)}}while(ch.length<2&&pool.length){const k=Math.floor(r()*pool.length);ch.push(pool.splice(k,1)[0].i)}
  if(ch.length<2){const rest=D.commands.filter(c=>hp.has(c.i)&&c.fx!==false&&!/cannot be selected during the Command Phase/i.test(c.txt||'')&&(c.handPip||c.pip)===pip&&!ch.includes(c.i));while(ch.length<2&&rest.length){const k=Math.floor(r()*rest.length);ch.push(rest.splice(k,1)[0].i)}}hand.push(...ch)}
 return hand}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function liveMini(S,u){return u.minis.findIndex(m=>!m.dead)}
function enemies(S,p){return Object.values(S.units).filter(u=>u.owner!==p&&u.deployed&&!u.defeated)}
function nearest(S,u,list){const i=liveMini(S,u),m=u.minis[i];let best=null,bd=1e9;for(const e of list){const j=liveMini(S,e),d=dist(m,e.minis[j]);if(d<bd){bd=d;best=e}}return best}
// colocación en anillos alrededor del líder; dir = ángulo base
function formation(D,u,cx,cy,ang){const def=D.units[u.def],r=(Geo.baseShape(Geo.baseKey(def),0,0,0).r||1.2)+0.12,out=[];let k=0;
 for(let i=0;i<u.minis.length;i++){if(u.minis[i].dead){out.push({x:cx,y:cy,ang});continue}
  if(k===0){out.push({x:cx,y:cy,ang});k++;continue}
  const ring=Math.ceil(k/6),idx=(k-1)%6,a=ang+Math.PI+idx*Math.PI/3*(6/Math.min(6,6))+ring*0.3;
  out.push({x:cx+Math.cos(a)*2*r*ring,y:cy+Math.sin(a)*2*r*ring,ang});k++}
 return out}
// acción de movimiento para peanas con muesca: orientación legal; si el destino queda detrás, Reverse (si puede) o Pivot hacia él
function notchedMove(D,S,p,uid,cx,cy,bend,strafe){const u=S.units[uid],def=D.units[u.def],m=u.minis[liveMini(S,u)];const dir=Math.atan2(cy-m.y,cx-m.x),a0=m.ang||0;const noRot=Attack.hasK(D,u,/^(Speeder( \d+)?|Mobile)$/i);
 if(strafe&&Attack.hasK(D,u,/^Hover: /i)){for(const s of[1,-1]){const fs=Geo.notchedFacing(a0+s*Math.PI/2,dir,false);if(fs===null)continue;let f=Geo.wrapA(fs-s*Math.PI/2);if(bend){const f2=Geo.wrapA(dir+bend*Math.PI/4-s*Math.PI/2);if(Geo.notchedOk(a0+s*Math.PI/2,dir,f2+s*Math.PI/2,false))f=f2}
   const sp=Math.max(1,def.speed-1),a={t:'move',p,uid,speed:sp,strafe:s,pos:formation(D,u,cx,cy,f)};if(tryApply(D,S,a))return a}return {t:'move',p,uid,speed:def.speed,pos:[]}}
 let f=Geo.notchedFacing(a0,dir,noRot);if(f!==null&&bend&&!noRot){const f2=Geo.wrapA(dir+bend*Math.PI/4);if(Geo.notchedOk(a0,dir,f2,false))f=f2} // bend: el jugador elige acabar girado ±45° respecto al avance
 if(f!==null)return {t:'move',p,uid,speed:def.speed,pos:formation(D,u,cx,cy,f)};
 if(!noRot&&(/^(Creature|Emplacement|Heavy)( Droid)? Trooper$|^Ground Vehicle$/.test(def.type.trim())||Attack.hasK(D,u,/^Hover: /i))){const fr=Geo.notchedFacing(a0,dir+Math.PI);if(fr!==null){const sp=Math.max(1,def.speed-1),L=Geo.templateLen(sp,true),d=Math.hypot(cx-m.x,cy-m.y),k=Math.min(1,L/(d||1));
   const r=tryApply(D,S,{t:'move',p,uid,speed:sp,reverse:true,pos:formation(D,u,m.x+(cx-m.x)*k,m.y+(cy-m.y)*k,fr)});if(r)return {t:'move',p,uid,speed:sp,reverse:true,pos:formation(D,u,m.x+(cx-m.x)*k,m.y+(cy-m.y)*k,fr)}}}
 const d=Geo.wrapA(dir-a0);const pv={t:'move',p,uid,pivot:true,ang:Geo.wrapA(a0+Math.sign(d)*Math.min(Math.abs(d),Math.PI/2))};if(Attack.hasK(D,u,/^Reposition$/i)&&tryApply(D,S,Object.assign({repos:true},pv)))pv.repos=true;return pv}
const isNotched=(D,u)=>u.deployed&&Geo.baseKey(D.units[u.def])!=='small';
function tryApply(D,S,a){ // descarte barato: movimiento que acabaría sobre un POI (el motor lo rechaza)
 if(a.t==='move'&&a.pos&&S.mission&&S.mission.poi&&S.mission.poi.length){const u=S.units[a.uid],key=Geo.baseKey(D.units[u.def]);
  for(const q of S.mission.poi){if(q.destroyed)continue;for(let i=0;i<a.pos.length;i++){if(u.minis[i].dead)continue;if(Math.hypot(a.pos[i].x-q.x,a.pos[i].y-q.y)>4)continue;if(Geo.overlap(Geo.baseShape(key,a.pos[i].x,a.pos[i].y,a.pos[i].ang||0),{t:'c',x:q.x,y:q.y,r:1}))return null}}}
 let r=Engine.apply(D,S,a);
 if(r.error&&a.t==='move'&&!a.climb&&!a.free&&!a.pivot&&/Climb/.test(r.error)){const sp=a.speed;a.climb=true;a.speed=1;const r2=Engine.apply(D,S,a);if(!r2.error)return r2;delete a.climb;a.speed=sp} // obstáculo alto: intenta un Climb (Velocidad 1)
 return r.error?null:r}
// movimiento candidato hacia un objetivo; valida con el motor y devuelve la primera acción legal
function moveToward(D,S,p,uid,target,r,opt){opt=opt||{};const u=S.units[uid],def=D.units[u.def],[W,H]=Geo.FIELD[S.format];
 if(!u.deployed&&S.mission){const M=root.Mission||require('./mission.js');const E=M.edgePoints(S,p),cells=M.cellsOf(S,p),L=Geo.templateLen(Engine.speedOf(D,u),Geo.baseKey(def)!=='small');
  const inf=Attack.hasK(D,u,/^Infiltrate$/)&&r()<0.5;
  for(let t=0;t<120;t++){let x,y;
   if(inf){const c=cells[Math.floor(r()*cells.length)];x=c[0]+(r()-.5)*2;y=c[1]+(r()-.5)*2}
   else{const e=E[Math.floor(r()*E.length)];if(!e)break;const dx=W/2-e.x,dy=H/2-e.y,dd=Math.hypot(dx,dy)||1,d=0.9+r()*Math.max(0.1,L-1.5);x=e.x+dx/dd*d+(r()-.5);y=e.y+dy/dd*d+(r()-.5)}
   x=Math.min(W-1.5,Math.max(1.5,x));y=Math.min(H-1.5,Math.max(1.5,y));
   const a={t:'move',p,uid,speed:def.speed,pos:formation(D,u,x,y,p===0?Math.PI/2:-Math.PI/2)};if(inf)a.infiltrate=true;if(tryApply(D,S,a))return a}
  // respaldo determinista: peanas grandes (p. ej. Droidekas, base mediana) solo caben a mayor distancia del borde que la muestra aleatoria; se barre el borde y la profundidad hasta Velocidad+radio
  for(let d=0.9;d<=L+2.6;d+=0.5)for(const e of E){const dx=W/2-e.x,dy=H/2-e.y,dd=Math.hypot(dx,dy)||1;const x=Math.min(W-1.5,Math.max(1.5,e.x+dx/dd*d)),y=Math.min(H-1.5,Math.max(1.5,e.y+dy/dd*d));
   const a={t:'move',p,uid,speed:def.speed,pos:formation(D,u,x,y,p===0?Math.PI/2:-Math.PI/2)};if(tryApply(D,S,a))return a}
  // último recurso: barrido de rejilla (vehículos largos con peana con muesca, p. ej. Persuader: solo caben en posiciones muy concretas del borde)
  {const F=p===0?Math.PI/2:-Math.PI/2;const sp0=Engine.speedOf(D,u)||def.speed;for(const ang of[F,0,Math.PI,-F])for(let x=0.5;x<W;x+=1){for(let y=0.5;y<H;y+=1){const a={t:'move',p,uid,speed:sp0,pos:formation(D,u,x,y,ang)};if(tryApply(D,S,a))return a}}}
  return null}
 if(!u.deployed){const edgeY=p===0?3.5:H-3.5;const slots=S.players[p].units.indexOf(uid);
  for(let t=0;t<40;t++){const x=4+((slots*9+t*2.3)%(W-8)),y=edgeY+(p===0?1:-1)*(t%3);const pos=formation(D,u,x,y,p===0?Math.PI/2:-Math.PI/2);
   const a={t:'move',p,uid,speed:def.speed,pos};if(tryApply(D,S,a))return a}return null}
 const i=liveMini(S,u),m=u.minis[i];const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy)||1,base=Math.atan2(dy,dx)+(opt.bias||0);
 const sp0=opt.spur?Math.min(3,Engine.speedOf(D,u)+1):opt.turbo?Math.max(3,Engine.speedOf(D,u)):opt.ryder?Math.max(1,Engine.speedOf(D,u)+opt.ryder):Engine.speedOf(D,u);
 const L=Geo.templateLen(sp0,Geo.baseKey(def)!=='small');
 const stopAt=opt.stopAt||0;
 for(const f of[1,0.8,0.6,0.4,0.25])for(const da of[0,0.5,-0.5,1,-1,1.6,-1.6]){
  const step=Math.min(L*f,Math.max(0,d-stopAt));if(step<0.3)continue;const ang=base+da;
  const cx=Math.min(W-1.5,Math.max(1.5,m.x+Math.cos(ang)*step)),cy=Math.min(H-1.5,Math.max(1.5,m.y+Math.sin(ang)*step));
  const a=isNotched(D,u)?notchedMove(D,S,p,uid,cx,cy):{t:'move',p,uid,speed:def.speed,pos:formation(D,u,cx,cy,base)};if(opt.turbo)a.turbo=true;if(opt.ryder)a.ryder=opt.ryder;if(opt.spur){if(a.pivot||a.reverse)continue;a.spur=true}if(tryApply(D,S,a))return a}
 return null}
// Movimiento del humano: destino tocado (x,y); se recorta a la plantilla y se valida con el motor. Despliegue: cerca del borde propio.
function moveTo(D,S,p,uid,x,y,extra){extra=extra||{};const u=S.units[uid],def=D.units[u.def],[W,H]=Geo.FIELD[S.format];
 if(!u.deployed&&S.mission){for(const [dx,dy] of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0]]){const a={t:'move',p,uid,speed:def.speed,pos:formation(D,u,Math.min(W-1.5,Math.max(1.5,x+dx)),Math.min(H-1.5,Math.max(1.5,y+dy)),p===0?Math.PI/2:-Math.PI/2)};if(tryApply(D,S,a))return a}return moveToward(D,S,p,uid,null,r)}
 if(!u.deployed){const edgeY=p===0?3.5:H-3.5;for(const dy of[0,1,2,-1]){const yy=Math.min(H-1.5,Math.max(1.5,edgeY+(p===0?dy:-dy)));
  const a={t:'move',p,uid,speed:def.speed,pos:formation(D,u,Math.min(W-1.5,Math.max(1.5,x)),yy,p===0?Math.PI/2:-Math.PI/2)};if(tryApply(D,S,a))return a}return null}
 const i=liveMini(S,u),m=u.minis[i],d=Math.hypot(x-m.x,y-m.y),base=Math.atan2(y-m.y,x-m.x),L=Geo.templateLen(extra.turbo?Math.max(3,Engine.speedOf(D,u)):extra.ryder?Math.max(1,Engine.speedOf(D,u)+extra.ryder):extra.spur?Math.min(3,Engine.speedOf(D,u)+1):Engine.speedOf(D,u),Geo.baseKey(def)!=='small');
 for(const f of[1,0.9,0.75,0.6,0.45,0.3]){const step=Math.min(d,L*f);if(step<0.2)continue;
  const cx=Math.min(W-1.5,Math.max(1.5,m.x+Math.cos(base)*step)),cy=Math.min(H-1.5,Math.max(1.5,m.y+Math.sin(base)*step));
  const a=isNotched(D,u)?notchedMove(D,S,p,uid,cx,cy,extra.bend,extra.strafe):{t:'move',p,uid,speed:def.speed,pos:formation(D,u,cx,cy,base)};if(extra.compulsory){if(a.pivot||a.reverse)continue;a.compulsory=true;a.atEnd=!!extra.atEnd}if(extra.spur){if(a.pivot||a.reverse)continue;a.spur=true}if(extra.turbo){if(a.pivot||a.reverse)continue;a.turbo=true}if(extra.ryder){if(a.pivot||a.reverse)continue;a.ryder=extra.ryder}if(tryApply(D,S,a))return a}
 return null}
function attackChoices(D,S,uid,tid){return Attack.autoChoices(D,S,uid,tid)}
function attackChoicesOld(D,S,uid,tid){const po=Attack.poolOptions(D,S,uid,tid);if(!po.ok)return null;const def=D.units[S.units[uid].def];
 const ch=[];for(const el of po.eligible){// mejor arma por mini: más dados totales (rojo pesa más)
  let best=null,bs=-1;for(const w of el.weapons){const d=Attack.weaponsOf(D,S.units[uid])[w].dice||{};const sc=(d.red||0)*3+(d.black||0)*2+(d.white||0);if(sc>bs){bs=sc;best=w}}
  if(best!==null)ch.push({mini:el.mini,weapon:best})}
 return ch.length?ch:null}
// Carga: acercarse a una unidad enemiga hasta el contacto de bases (Melee) si tiene arma cuerpo a cuerpo y llega con su plantilla
function chargeMove(D,S,p,uid,r){const u=S.units[uid],def=D.units[u.def];if(!Attack.weaponsOf(D,u).some(w=>/melee/.test(w.rng))||!/Trooper$/.test(def.type.trim())||Attack.isEngaged(D,S,u))return null;
 const i=liveMini(S,u),m=u.minis[i],key=Geo.baseKey(def),rA=Geo.baseShape(key,0,0,0).r||0.7,L=Geo.templateLen(Engine.speedOf(D,u),Geo.baseKey(def)!=='small');
 const foes=enemies(S,p).filter(e=>e.deployed&&!e.defeated&&/Trooper$/.test(D.units[e.def].type.trim())).sort((a,b)=>dist(m,a.minis[liveMini(S,a)])-dist(m,b.minis[liveMini(S,b)])).slice(0,3);
 for(const e of foes){const t=e.minis[liveMini(S,e)],rB=Geo.baseShape(Geo.baseKey(D.units[e.def]),0,0,0).r||0.7;const d=dist(m,t);if(d-(rA+rB)>L+rA)continue;
  const ux=(t.x-m.x)/d,uy=(t.y-m.y)/d;for(const off of[0.01,0.03,0.1]){const dest={x:t.x-ux*(rA+rB+off),y:t.y-uy*(rA+rB+off)};
   const a={t:'move',p,uid,speed:def.speed,pos:formation(D,u,dest.x,dest.y,Math.atan2(uy,ux))};if(tryApply(D,S,a))return a}}
 return null}
// Retirada de una unidad Engaged (Speed 1, sin terminar en Melee)
function withdrawMove(D,S,p,uid,r){const u=S.units[uid],i=liveMini(S,u),m=u.minis[i];const foes=enemies(S,p).filter(e=>e.deployed&&!e.defeated);if(!foes.length)return null;
 const n=foes.reduce((b,e)=>dist(m,e.minis[liveMini(S,e)])<dist(m,b.minis[liveMini(S,b)])?e:b);const t=n.minis[liveMini(S,n)];const base=Math.atan2(m.y-t.y,m.x-t.x);
 for(const da of[0,0.6,-0.6,1.2,-1.2,1.8,-1.8])for(const step of[3,2,1.2]){const ang=base+da;const fa=isNotched(D,u)?Geo.notchedFacing(m.ang||0,ang,Attack.hasK(D,u,/^(Speeder( \d+)?|Mobile)$/i)):ang;if(fa===null)continue;const a={t:'move',p,uid,speed:1,withdraw:true,pos:formation(D,u,m.x+Math.cos(ang)*step,m.y+Math.sin(ang)*step,fa)};if(tryApply(D,S,a))return a}
 return null}

// Variantes de decisión de la IA (todas candidatas: la elección sale del aprendizaje, nunca de una regla fija).
// Objetivos de aproximación: más cercano, Comandante, más débil, más fuerte, POI/ficha de misión sin poseer, POI propio (defensa), agrupar con aliados, flanqueo, posición de espera.
function foeValue(D,e){const d=D.units[e.def],w=d.w||1,cap=e.minis.length*w;let rem=0;e.minis.forEach(m=>{if(!m.dead)rem+=w-(m.wounds||0)});return (d.points||0)*(cap?rem/cap:0)}
function moveVariants(D,S,p,uid,r){const u=S.units[uid],foes=enemies(S,p),out=[];if(!u.deployed||u.defeated||!u.minis[liveMini(S,u)])return out;const mu=u.minis[liveMini(S,u)];const push=(v,mv)=>{if(mv){mv.v=v;out.push(mv)}};
 if(foes.length){const near=nearest(S,u,foes);const pos=e=>e.minis[liveMini(S,e)];
  const cmd=foes.filter(e=>Engine.rankOf(D,e)==='Commander'&&e!==near);if(cmd.length)push('advC',moveToward(D,S,p,uid,pos(nearest(S,u,cmd)),r,{stopAt:8}));
  const byV=foes.slice().sort((a,b)=>foeValue(D,a)-foeValue(D,b));const wk=byV.find(e=>e!==near&&foeValue(D,e)>0),st=byV.slice().reverse().find(e=>e!==near);
  if(wk)push('advW',moveToward(D,S,p,uid,pos(wk),r,{stopAt:8}));if(st&&st!==wk)push('advS',moveToward(D,S,p,uid,pos(st),r,{stopAt:8}));
  for(const b of[1.1,-1.1])push('flank',moveToward(D,S,p,uid,pos(near),r,{stopAt:8,bias:b}));
  // posición de espera: quedarse a alcance largo del enemigo cercano (para decisiones futuras: disparar primero / forzar que el rival avance)
  push('wait',moveToward(D,S,p,uid,pos(near),r,{stopAt:14}))}
 if(S.mission){const poi=(S.mission.poi||[]).filter(q=>!q.destroyed);let best=null,bd=1e9;for(const q of poi){const d=Math.hypot(mu.x-q.x,mu.y-q.y);if(d<bd){bd=d;best=q}}
  if(best)push('poi',moveToward(D,S,p,uid,{x:best.x,y:best.y},r,{stopAt:1.6}));}
 const fr=Engine.alive(S,p).filter(id=>id!==uid&&S.units[id].deployed&&S.units[id].minis[liveMini(S,S.units[id])]);
 if(fr.length){const cm=fr.find(id=>Engine.rankOf(D,S.units[id])==='Commander');const t=cm?S.units[cm].minis[liveMini(S,S.units[cm])]:{x:fr.reduce((a,id)=>a+S.units[id].minis[liveMini(S,S.units[id])].x,0)/fr.length,y:fr.reduce((a,id)=>a+S.units[id].minis[liveMini(S,S.units[id])].y,0)/fr.length};push('regroup',moveToward(D,S,p,uid,t,r,{stopAt:3}))}
 return out}
// Variantes de retirada (unidad trabada): alejarse del más cercano, hacia el Comandante aliado, hacia un POI, o hacia el lado contrario al enemigo más fuerte
function withdrawVariants(D,S,p,uid,r){const u=S.units[uid],i=liveMini(S,u),m=u.minis[i],out=[];const foes=enemies(S,p);if(!foes.length)return out;
 const cands=[];const near=nearest(S,u,foes);cands.push(['retA',near.minis[liveMini(S,near)]]);
 const cm=Engine.alive(S,p).find(id=>id!==uid&&Engine.rankOf(D,S.units[id])==='Commander'&&S.units[id].deployed);if(cm){const q=S.units[cm].minis[liveMini(S,S.units[cm])];cands.push(['retC',{x:2*m.x-q.x,y:2*m.y-q.y,inv:1}])}
 const st=foes.slice().sort((a,b)=>foeValue(D,b)-foeValue(D,a))[0];if(st&&st!==near)cands.push(['retS',st.minis[liveMini(S,st)]]);
 for(const [v,t] of cands){const base=t.inv?Math.atan2(t.y-m.y,t.x-m.x)+Math.PI:Math.atan2(m.y-t.y,m.x-t.x);
  found:for(const da of[0,0.6,-0.6,1.2,-1.2,1.8,-1.8])for(const step of[3,2,1.2]){const ang=base+da;const fa=isNotched(D,u)?Geo.notchedFacing(m.ang||0,ang,Attack.hasK(D,u,/^(Speeder( \d+)?|Mobile)$/i)):ang;if(fa===null)continue;const a={t:'move',p,uid,speed:1,withdraw:true,v,pos:formation(D,u,m.x+Math.cos(ang)*step,m.y+Math.sin(ang)*step,fa)};if(tryApply(D,S,a)){out.push(a);break found}}}
 return out}
// Política nivel FÁCIL: aleatoria con sesgo (ataca si puede, se acerca, a veces apunta/esquiva/recupera)
function easy(D,S,p,r){
 const P=S.players[p];
 if(S.pend&&S.pend.length){const pd=S.pend[0];if(pd.p!==p)return null;let ans=CardFx.autoAnswer(D,S,{rnd:r,testFree:Engine.testFree},pd);{const A2=(typeof require!=='undefined')?require('./ai2.js'):root.AI2;if(A2&&A2.decide){ans=A2.decide(S,pd,ans,LV,r,p);if(A2.refine)ans=A2.refine(D,S,pd,ans,LV,r,p,i=>CardFx.autoAnswer(D,S,{rnd:mk((S.rng^((i+1)*2654435761))>>>0),testFree:Engine.testFree},pd))}}return {t:'decide',p,...ans}}
 if(S.phase==='command'){
  if(S.sub==='select'){if(P.played!==null||!Engine.hasCommander(S,D,p))return null;const okC=P.hand.filter(c=>{if((P.noSel||[]).includes(c))return false;if(S.round===1&&D.commands[c].name==='You Have Something I Want')return false;if(P.noLando===S.round&&/LANDO CALRISSIAN/i.test(D.commands[c].units||''))return false;{const nd=Engine.cardNeed(D,D.commands[c]);if(nd&&!Engine.alive(S,p).some(id=>nd(D,S.units[id])))return false}const o=Engine.parseOrders(D.commands[c].units);if(!o.named.length)return true;const ks=Engine.alive(S,p).map(id=>Engine.cardKey(D.units[S.units[id].def].name));return o.any?o.named.some(k=>ks.includes(k)):o.named.every(k=>ks.includes(k))});{const A2=A2g();let pool=okC.length?okC:P.hand;if(S.round===1&&okC.length){const mu=okC.filter(c=>{const w=CardCmd.MUST1&&CardCmd.MUST1[D.commands[c].name];return w&&CardCmd.byName(D,S,p,w).length>0});if(mu.length)pool=mu} // obligatoria en la Ronda 1 si el personaje está en el ejército
  const card=A2?A2.itemPick(S,p,LV,r,'card',pool,c=>'pip'+(D.commands[c].pip||0)):pick(r,pool);return {t:'selectCard',p,card,force:!okC.length||undefined}}}
  if(S.sub==='nominate'){if(P.commander)return null;const c=Engine.nominees(D,S,p);return c.length?{t:'nominate',p,uid:A2g().itemPick(S,p,LV,r,'nom',c,id=>lblU(D,S,id))}:null}
  if(S.sub==='issue'){if(S.turn!==p)return null;const o=Engine.ordersFor(D,S,p);
   let nm=Engine.namedUnits(D,S,p,o).filter(id=>!S.units[id].order&&CardFx.canBeIssued(D,S,id));if(o.any)nm=nm.slice(0,1);
   const sf=CardCmd.selfIssue(D,S,p,D.commands[P.played]).filter(id=>CardFx.canBeIssued(D,S,id)&&!nm.includes(id));
   const elig=Engine.alive(S,p).filter(id=>!S.units[id].order&&!nm.includes(id)&&!sf.includes(id)&&(o.groups?o.groups.some(g=>Engine.matchesFilter(D.units[S.units[id].def],g.f)):Engine.matchesFilter(D.units[S.units[id].def],o.filter))&&CardFx.canBeIssued(D,S,id));
   if(o.groups){const ch=nm.slice();const used=new Set();o.groups.forEach(g=>{const c=elig.filter(id=>!used.has(id)&&Engine.matchesFilter(D.units[S.units[id].def],g.f));c.slice(0,g.n).forEach(id=>{used.add(id);ch.push(id)})});return {t:'issue',p,uids:ch.concat(sf)}}
   const n=Math.min(o.n,elig.length);const ch=nm.slice();const n2=n+nm.length;const pool=elig.slice();while(ch.length<n2){const q=A2g().itemPick(S,p,LV,r,'ord',pool,id=>lblU(D,S,id));pool.splice(pool.indexOf(q),1);ch.push(q)}return {t:'issue',p,uids:ch.concat(sf)}}
  return null}
 if(S.phase==='promote'){if(S.turn!==p)return null;const c=Engine.alive(S,p).filter(id=>/Trooper/.test(D.units[S.units[id].def].type)&&!['Commander','Operative'].includes(Engine.rankOf(D,S.units[id])));
  return c.length?{t:'promote',p,uid:A2g().itemPick(S,p,LV,r,'prom',c,id=>lblU(D,S,id)+'|'+((D.units[S.units[id].def].points||0)>=60?'caro':'barato'))}:null}
 if(S.phase!=='activation'||S.turn!==p)return null;
 if(S.sub==='choose'){
  if(S.forced&&S.forced.p===p)return {t:'activate',p,uid:S.forced.uid};
  const withOrder=Engine.alive(S,p).filter(id=>{const u=S.units[id];return !u.activated&&u.order&&u.order.faceup&&!CardCmd.archCheck(D,S,p,id)});
  const cls=[];if(withOrder.length)cls.push('act');if((P.ctok||[]).length)cls.push('ctok');if(P.pool.length)cls.push('pool');
  if(!cls.length)return {t:'pass',p};
  const c=A2g().clsPick(S,p,LV,r,'choose',cls);
  if(c==='ctok')return {t:'drawToken',p,from:Math.floor(r()*P.ctok.length)};
  if(c==='pool')return {t:'drawToken',p};
  return {t:'activate',p,uid:A2g().itemPick(S,p,LV,r,'actu',withOrder,id=>lblU(D,S,id))}}
 if(S.sub==='drawn'){const c=Engine.alive(S,p).filter(id=>Engine.drawOk(D,S,id,S.drawn));return c.length?{t:'activate',p,uid:A2g().itemPick(S,p,LV,r,'actd',c,id=>lblU(D,S,id))}:{t:'pass',p}}
 if(S.sub==='drawnNone')return {t:'drawnNoneContinue',p};
 if(S.sub==='acting'){const uid=S.cur.uid,u=S.units[uid];
  if(S.cur.actions<=0&&!S.cur.freeGrant)return {t:'endActivation',p};
  const foes=enemies(S,p);
  if(!u.deployed){const mv=moveToward(D,S,p,uid,null,r);return mv||{t:'endActivation',p}}
  const done=S.cur.done;
  if(u.defeated)return {t:'endActivation',p};
  // Política aprendida: se generan las acciones posibles de cada clase y la CLASE se elige por la tabla de decisiones aprendida por autojuego (UCB + exploración según el nivel); nunca por probabilidades fijas
  const opts={};
  if(S.sec){const acts=CardFx.cardActions(D,S,uid).filter(x=>!done.includes('card:'+x.name)&&x.cost<=S.cur.actions);
   for(const x of acts.slice().sort(()=>r()-.5)){const a={t:'card',p,uid,name:x.name,obj:x.obj};if(tryApply(D,S,a)){opts.sec=a;break}}
   const objs=(S.objs||[]).filter(o=>!o.holder&&o.x!==undefined&&['Scanner','Bomb','Supply Cache','Prisoner','Comms Relay','Data Core'].includes(o.name)&&o.owner!==1-p);
   if(objs.length&&u.minis[liveMini(S,u)]){const m0=u.minis[liveMini(S,u)];const o=objs.reduce((b,q)=>dist(m0,q)<dist(m0,b)?q:b);const mv=moveToward(D,S,p,uid,{x:o.x,y:o.y},r,{stopAt:2});if(mv)opts.obj=mv}}
  if(Attack.isEngaged(D,S,u)&&!done.includes('move')&&!done.includes('attack')){const wv=withdrawVariants(D,S,p,uid,r);if(wv.length){const w=wv.length>1?A2g().itemPick(S,p,LV,r,'wdr',wv,x=>x.v):wv[0];opts.ret=w}else{const w=withdrawMove(D,S,p,uid,r);if(w)opts.ret=w}}
  if(!done.includes('move')&&!done.includes('attack')){const c=chargeMove(D,S,p,uid,r);if(c)opts.chg=c}
  if(!done.includes('attack')&&!done.includes('standby')){
   const m0=u.minis[liveMini(S,u)];const order=foes.slice().sort((a,b)=>dist(m0,a.minis[liveMini(S,a)])-dist(m0,b.minis[liveMini(S,b)]));
   // Elección de objetivo: se reúnen TODOS los ataques válidos (hasta 6 objetivos) y la elección sale de la política aprendida (cercano/lejano × rango × estado), no del más cercano siempre
   const cand=[];const vmax=Math.max(1,...order.map(e=>foeValue(D,e)));
   for(const e of order.slice(0,6)){let ch=attackChoices(D,S,uid,e.uid),a=null;if(ch){const vs=Attack.weaponVariants(D,S,uid,e.uid).filter(v=>tryApply(D,S,{t:'attack',p,uid,target:e.uid,choices:v.choices}));if(vs.length>1){const v=A2g().itemPick(S,p,LV,r,'wpn',vs,x=>x.lbl);if(v)ch=v.choices}const a0={t:'attack',p,uid,target:e.uid,choices:ch};if(tryApply(D,S,a0))a=a0}
    if(!a&&!ch&&u.tokens.aim>0){const c2=Attack.autoChoices(D,S,uid,e.uid,true);if(c2){const a1={t:'attack',p,uid,target:e.uid,choices:c2,longShot:true};if(tryApply(D,S,a1))a=a1}}
    if(a){const fv=foeValue(D,e)/vmax;a.tl=(e===order[0]?'near':'far')+'|'+Engine.rankOf(D,e)+'|'+(fv<0.4?'weak':fv>0.8?'strong':'mid');cand.push(a)}}
   if(cand.length){const a=cand.length>1?A2g().itemPick(S,p,LV,r,'tgt',cand,x=>x.tl):cand[0];opts.atk=a}}
  for(const x of Engine.ucardActions(D,S,uid)){if(done.includes(x.key))continue;const a={t:'ucard',p,uid,name:x.name};if(tryApply(D,S,a)){opts.card=a;break}}
  const near=nearest(S,u,foes);
  if(near){const j=liveMini(S,near);const mv=moveToward(D,S,p,uid,near.minis[j],r,{stopAt:8});if(mv)opts.adv=mv}
  if(!done.includes('move')&&!done.includes('attack'))for(const mv of moveVariants(D,S,p,uid,r))if(!opts['m_'+mv.v])opts['m_'+mv.v]=mv;
  if(!done.includes('standby')&&!done.includes('attack')&&!S.cur.wdDone&&/Trooper$|Ground Vehicle$/.test(D.units[u.def].type.trim()))opts.stby={t:'standby',p,uid};
  if(!done.includes('aim'))opts.aim={t:'aim',p,uid};
  if(!done.includes('dodge'))opts.dodge={t:'dodge',p,uid};
  if(!done.includes('recover')&&u.tokens.suppression>0)opts.rec={t:'recover',p,uid};
  opts.end={t:'endActivation',p};
  const ks=Object.keys(opts);const c=A2g().clsPick(S,p,LV,r,'act',ks);return opts[c]}
 return null}
// Despacho por nivel: easy aquí; medium/hard en ai2.js
function choose(D,S,p,level,r){const a0=choose0(D,S,p,level,r);return aiForce(D,S,p,r,a0)}
// Candidatas sistemáticas para la IA aprendida (todas las clases de acción; el filtro lo hace el motor con tryApply)
function enumerate(D,S,p,r){const out=[];const add=a=>{if(a&&tryApply(D,S,a))out.push(a)};
 if(S.phase==='activation'&&S.sub==='choose'){const P=S.players[p];if(S.smokeFree&&S.smokeFree.p===p){const u=S.units[S.smokeFree.uid],foes=S.units?Object.keys(S.units).filter(i=>S.units[i].owner!==p&&!S.units[i].defeated&&S.units[i].deployed):[];if(u&&foes.length&&u.minis[liveMini(S,u)]){const lm=u.minis[liveMini(S,u)],ne=nearest(S,u,foes.map(i=>S.units[i])),nm=ne.minis[liveMini(S,ne)],ang=Math.atan2(nm.y-lm.y,nm.x-lm.x);for(const rad of[0.9,0.6,1.2])out.push({t:'smoke',p,uid:u.uid,card:'Smoke Screen',pts:[{x:Math.round((lm.x+Math.cos(ang)*rad)*4)/4,y:Math.round((lm.y+Math.sin(ang)*rad)*4)/4}]})}}
  if(P.pool.length)out.push({t:'drawToken',p});(P.ctok||[]).forEach((x,i)=>out.push({t:'drawToken',p,from:i}));for(const id of Engine.alive(S,p)){const u=S.units[id];if(!u.activated&&u.order&&u.order.faceup&&!CardCmd.archCheck(D,S,p,id))out.push({t:'activate',p,uid:id})}out.push({t:'pass',p});return out}
 if(S.phase==='activation'&&S.sub==='drawn'){for(const id of Engine.alive(S,p)){const u=S.units[id];if(Engine.drawOk(D,S,id,S.drawn))out.push({t:'activate',p,uid:id})}out.push({t:'pass',p});return out}
 if(S.phase==='command'&&S.sub==='select'){const P=S.players[p];if(P.played!==null||!Engine.hasCommander(S,D,p))return out;for(const c of P.hand){const a={t:'selectCard',p,card:c};if(tryApply(D,S,a))out.push(a)}return out}
 if(!(S.phase==='activation'&&S.sub==='acting'&&S.turn===p)||(S.cur.actions<=0&&!S.cur.freeGrant))return out;
 const uid=S.cur.uid,u=S.units[uid];if(!u.deployed||u.defeated)return out;const done=S.cur.done,foes=enemies(S,p);
 const nrE=nearest(S,u,foes),vmx=Math.max(1,...foes.map(e=>foeValue(D,e)));const tlOf=e=>{const fv=foeValue(D,e)/vmx;return (e===nrE?'near':'far')+'|'+Engine.rankOf(D,e)+'|'+(fv<0.4?'weak':fv>0.8?'strong':'mid')};
 if(!done.includes('attack')&&!done.includes('standby'))for(const e of foes){const ch=attackChoices(D,S,uid,e.uid);if(ch){add({t:'attack',p,uid,target:e.uid,choices:ch,tl:tlOf(e)});for(const v of Attack.weaponVariants(D,S,uid,e.uid))if(v.lbl!=='max')add({t:'attack',p,uid,target:e.uid,choices:v.choices,tl:tlOf(e)})}}
 if(!done.includes('attack')&&!done.includes('standby')&&Attack.hasK(D,u,/^Gunslinger$/i)&&!S.cur.gunslingerUsed)for(const e1 of foes){const ch=attackChoices(D,S,uid,e1.uid);if(!ch||!ch.length)continue;for(const e2 of foes){if(e2===e1)continue;const po=Attack.poolOptions(D,S,uid,e2.uid);if(!po||!po.ok||po.melee)continue;for(const c0 of ch.slice(0,2))add({t:'attack',p,uid,target:e1.uid,choices:ch,extra:[{target:e2.uid,gun:true,choices:[c0]}]})}}
 if(!done.includes('move')&&!done.includes('attack')){const c=chargeMove(D,S,p,uid,r);if(c)out.push(c)}
 if(Attack.isEngaged(D,S,u)&&!done.includes('move')&&!done.includes('attack')){const w=withdrawMove(D,S,p,uid,r);if(w)out.push(w);for(const x of withdrawVariants(D,S,p,uid,r))out.push(x)}
 if(!done.includes('move')&&foes.length){const near=nearest(S,u,foes),m=near.minis[liveMini(S,near)];
  for(const stop of[1.5,4,8,14]){const mv=moveToward(D,S,p,uid,m,r,{stopAt:stop});if(mv)out.push(mv)}
  for(const mv of moveVariants(D,S,p,uid,r))out.push(mv);
  if(Attack.upReady(D,u,'Turbo-Charge')){const mv=moveToward(D,S,p,uid,m,r,{stopAt:4,turbo:true});if(mv)out.push(mv)}
  if(Engine.canSpur(D,S,uid))for(const stop of[1.5,4,8]){const mv=moveToward(D,S,p,uid,m,r,{stopAt:stop,spur:true});if(mv)out.push(mv)}
  if(Attack.upReady(D,u,'Ryder Azadi'))for(const k of[1,-1]){const mv=moveToward(D,S,p,uid,m,r,{stopAt:4,ryder:k});if(mv)out.push(mv)}
  // alejarse (retirada táctica sin estar trabado): al punto opuesto al enemigo más cercano
  const mu=u.minis[liveMini(S,u)];const away={x:mu.x+(mu.x-m.x),y:mu.y+(mu.y-m.y)};const mv=moveToward(D,S,p,uid,away,r,{stopAt:0});if(mv)out.push(mv)}
 // tomar posiciones en objetivos (POI y fichas de misión): ir hacia cada uno
 if(!done.includes('move')&&!done.includes('attack')&&S.mission){const tg=(S.mission.poi||[]).filter(q=>!q.destroyed).concat((S.objs||[]).filter(q=>!q.holder&&q.x!==undefined&&!q.destroyed));
  for(const q of tg){const mv=moveToward(D,S,p,uid,{x:q.x,y:q.y},r,{stopAt:1.6});if(mv)out.push(mv)}}
 // acciones de carta de la Secundaria (reclamar, alinear, recuperar datos…)
 if(S.sec||S.mission||S.adv){for(const x of CardFx.cardActions(D,S,uid)){if(done.includes('card:'+x.name)||x.cost>S.cur.actions)continue;add({t:'card',p,uid,name:x.name,obj:x.obj})}}
 // Humo: Smoke X del keyword o Smoke Grenades; fichas delante del líder hacia el enemigo más cercano (la validación la hace el motor)
 if(foes.length&&u.minis[liveMini(S,u)]){const lm=u.minis[liveMini(S,u)],ne=nearest(S,u,foes),nm=ne.minis[liveMini(S,ne)],ang=Math.atan2(nm.y-lm.y,nm.x-lm.x);
  const X=Attack.kwVal(Attack.ukw(D,u),'Smoke')||0;const mk=(n,rad,spread)=>{const pts=[];for(let k=0;k<n;k++){const off=n===1?0:(k-(n-1)/2)*spread;pts.push({x:Math.round((lm.x+Math.cos(ang)*rad-Math.sin(ang)*off)*4)/4,y:Math.round((lm.y+Math.sin(ang)*rad+Math.cos(ang)*off)*4)/4})}return pts};
  if(X&&!done.includes('smoke'))for(const rad of[0.9,0.6,1.2])for(const sp of[1.1,1.6]){add({t:'smoke',p,uid,pts:mk(X,rad,sp)})}
  if(Attack.upReady(D,u,'Smoke Grenades'))for(const rad of[0.9,0.6])add({t:'smoke',p,uid,up:'Smoke Grenades',pts:mk(1,rad,1)})}
 if(Attack.hasK(D,u,/^Incognito$/)&&!u.incogLost&&!(S.cur.done&&S.cur.done.length))add({t:'loseIncog',p,uid});
 if(foes.length&&Engine.grFree&&Engine.grFree(D,S,uid)&&!S.cur.grDone&&u.minis[liveMini(S,u)]){const lm=u.minis[liveMini(S,u)],ne=nearest(S,u,foes),nm=ne.minis[liveMini(S,ne)],ang=Math.atan2(nm.y-lm.y,nm.x-lm.x);for(const rad of[2,3,4,5])for(const da of[0,0.5,-0.5,1,-1])add({t:'graffiti',p,uid,pos:{x:Math.round((lm.x+Math.cos(ang+da)*rad)*4)/4,y:Math.round((lm.y+Math.sin(ang+da)*rad)*4)/4}})}
 for(const t of['aim','dodge','recover','standby'])if(!done.includes(t)&&!(t==='standby'&&(done.includes('attack')))){const a={t,p,uid};add(a)}
 for(const x of Engine.ucardActions(D,S,uid)){if(done.includes(x.key))continue;if(x.name==='Hard Break'){for(const dg of[-90,-45,45,90])add({t:'ucard',p,uid,name:x.name,deg:dg});continue}add({t:'ucard',p,uid,name:x.name})}
 return out}
let LV='easy';
function choose0(D,S,p,level,r){LV=level;if(level==='medium'||level==='hard'){const A2=(typeof require!=='undefined')?require('./ai2.js'):root.AI2;if(A2){const a=A2.pick(D,S,p,level,r,easy,enumerate);if(a)return a}}return easy(D,S,p,r)}
function aiForce(D,S,p,r,a){const L=S.cur&&S.cur.aiList;if(!L||!a||a.p!==p||(a.uid!==undefined&&S.cur.uid!==a.uid))return a; // keyword AI: acción obligada
 if(a.t==='decide'||(a.t==='move'&&L.includes('move'))||(a.t==='attack'&&L.includes('attack'))||(a.t==='dodge'&&L.includes('dodge')))return a;
 const uid=S.cur.uid,u=S.units[uid];
 if(L.includes('attack')){for(const id in S.units){const V=S.units[id];if(V.owner===p||V.defeated||!V.deployed)continue;const ch=attackChoices(D,S,uid,id);if(ch){const x={t:'attack',p,uid,target:id,choices:ch};if(tryApply(D,S,x))return x}}}
 if(L.includes('dodge')){const x={t:'dodge',p,uid};if(tryApply(D,S,x))return x}
 if(L.includes('move')){const foes=Object.keys(S.units).map(i=>S.units[i]).filter(V=>V.owner!==p&&!V.defeated&&V.deployed);const near=foes.length?nearest(S,u,foes):null;if(near){const ex={stopAt:8};if(Attack.upReady(D,u,'Turbo-Charge')&&r()<0.5)ex.turbo=true;else if(Attack.upReady(D,u,'Ryder Azadi')&&r()<0.5)ex.ryder=r()<0.5?1:-1;const mv=moveToward(D,S,p,uid,near.minis[liveMini(S,near)],r,ex)||moveToward(D,S,p,uid,near.minis[liveMini(S,near)],r,{stopAt:8});if(mv)return mv}}
 return a}
// Mano de Mando del jugador (p.18): exactamente 7 cartas: dos de 1 pip, dos de 2, dos de 3, sin duplicados, y siempre «Standing Orders» (4 pips).
// Las restricciones impresas (unidades, subtítulos, Facciones, Battle Force) se comprueban contra el ejército; «or»: basta una unidad; «and»: todas.
function handPool(D,faction,defs,px,ban,bf){const ks=(defs||[]).map(i=>Engine.cardKey(D.units[i].name));
 return D.commands.filter(c=>{if(c.retired||c.name==='Standing Orders'||!(c.faction===faction||c.faction==='Generic'||(c.factions&&c.factions.includes(faction))))return false;if(!Engine.cmdReqOk(D,c,defs,bf))return false;
  const o=Engine.parseOrders(c.units);if(ban&&ban.length&&o.named.some(k=>ban.includes(k)))return false;if(!(c.reqU&&c.reqU.length)&&!Engine.reqUnitsOf(D,c.req)&&!Engine.reqBfOf(c.req)&&o.named.length&&!(o.any?o.named.some(k=>ks.includes(k)):o.named.every(k=>ks.includes(k))))return false;return true}).map(c=>({i:c.i,pip:c.handPip||c.pip})).concat((px||[]).filter(i=>D.commands[i]&&D.commands[i].pip<=3).map(i=>({i,pip:D.commands[i].pip})))}
function mustInclude(D,faction,defs){const ks=(defs||[]).map(i=>Engine.cardKey(D.units[i].name));return D.commands.filter(c=>{const m=/if your army includes ([^,]+), this card must be included/i.exec(c.txt||'');return m&&(c.faction===faction||c.faction==='Generic')&&ks.includes(Engine.cardKey(m[1].trim()))}).map(c=>c.i)}
function validateHand(D,hand,faction,defs,px,ban,bf){const errs=[];for(const i of mustInclude(D,faction,defs))if(!hand.includes(i))errs.push('«'+D.commands[i].name+'» debe incluirse (tu ejército incluye a la unidad indicada)');const so=D.commands.find(c=>c.name==='Standing Orders').i;
 if(hand.length!==7)errs.push('La mano debe tener exactamente 7 cartas ('+hand.length+')');const parSO=D.commands.findIndex(c=>c.name==='Standing Orders (Paragon)');const hasPS=parSO>=0&&hand.includes(parSO)&&(px||[]).includes(parSO);if(hand.includes(parSO)&&!(px||[]).includes(parSO))errs.push('Standing Orders (Paragon) no está desbloqueada');if(hasPS&&hand.includes(so))errs.push('Standing Orders (Paragon) sustituye a Standing Orders');if(!hand.includes(so)&&!hasPS)errs.push('Falta Standing Orders');
 const names=hand.map(i=>D.commands[i].name);if(new Set(names).size!==names.length)errs.push('Hay cartas duplicadas');
 const pool=handPool(D,faction,defs,px,ban,bf),pm={};pool.forEach(x=>pm[x.i]=x.pip);const cnt={1:0,2:0,3:0};
 for(const i of hand){if(i===so||i===parSO)continue;if(pm[i]===undefined){errs.push('«'+D.commands[i].name+'» no está permitida con este ejército');continue}if(cnt[pm[i]]!==undefined)cnt[pm[i]]++}
 for(const k of [1,2,3])if(cnt[k]!==2)errs.push('Debes incluir 2 cartas de '+k+' pip (hay '+cnt[k]+')');
 return {ok:!errs.length,errors:errs}}
const API={mustInclude,handPool,validateHand,mk,buildHand,choose,easy,moveToward,moveTo,attackChoices};
if(typeof module!=='undefined')module.exports=API;else root.AI=API;
})(this);
