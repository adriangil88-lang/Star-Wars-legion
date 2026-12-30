(function(root){
const cbase=(D,u)=>{const c_=D.units[u.def].courage,T_=u.tours;if(c_==null||c_==='-'||c_==='')return T_&&T_.dsc?1:c_;return c_+((T_&&T_.cour)||0)}; // Coraje base (+Tours); Scrambled: un Droid Trooper puede estar Suprimido (Coraje 1)
const req=n=>typeof require!=='undefined'?require(n):null;
const Mission={contestingPoi:(...a)=>(req('./mission.js')||root.Mission).contestingPoi(...a),inAllied:(...a)=>(req('./mission.js')||root.Mission).inAllied(...a),colorOf:(...a)=>(req('./mission.js')||root.Mission).colorOf(...a)},Geo=req('./geometry.js')||root.Geo,Los=req('./los.js')||root.Los,Dice=req('./dice.js')||root.Dice;
// "1-3","melee","melee-2","1-inf","1" -> {min,max}
function parseRange(s){s=(s||'').replace('?','');if(s==='melee')return {min:0,max:0};
 let m=/^melee-(\d+|inf)$/.exec(s);if(m)return {min:0,max:m[1]==='inf'?99:+m[1]};
 m=/^(\d+)-(\d+|inf)$/.exec(s);if(m)return {min:+m[1],max:m[2]==='inf'?99:+m[2]};
 m=/^(\d+)$/.exec(s);if(m)return {min:1,max:+m[1]};return {min:1,max:1}}
function kwVal(kws,name){let t=0,has=false;for(const k of kws||[]){const m=new RegExp('^'+name+'(?:\\s+(\\d+))?(?:\\s+\\((?:free )?(?:card )?action\\))?$','i').exec(k);if(m){has=true;t+=m[1]?+m[1]:0}}return has?t:null}
function miniShape(D,u,i){const def=D.units[u.def];const m=u.minis[i];return {id:u.uid+':'+i,unit:u.uid,x:m.x,y:m.y,shape:Geo.baseShape(Geo.baseKey(def),m.x,m.y,m.ang),large:/Vehicle|Emplacement|Creature/.test(def.type)||/Heavy/.test(def.type),h:(/Vehicle/.test(def.type)&&def.sil)?def.sil:undefined,dead:!!m.dead,small:!!m.small}}
const liveMinis=(D,u)=>u.minis.map((m,i)=>m.dead?null:miniShape(D,u,i)).filter(Boolean);
function compInAllied(D,S,B){const M=S.mission;if(!M||!M.t)return false;const col=Mission.colorOf(S,B.owner),def=D.units[B.def];let n=0;for(const m of B.minis){if(m.dead||m.x===null||m.x===undefined)continue;n++;const sh=Geo.baseShape(Geo.baseKey(def),m.x,m.y,m.ang||0);const e=0.001,i0=Math.max(0,Math.floor((m.x-4)/3)),i1=Math.floor((m.x+4)/3),j0=Math.max(0,Math.floor((m.y-4)/3)),j1=Math.floor((m.y+4)/3);let inAll=true,hit=false;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const r=M.t[j];const c=r&&r[i]?r[i]:null;if(c===null)continue;const rect={t:'p',pts:[[i*3+e,j*3+e],[i*3+3-e,j*3+e],[i*3+3-e,j*3+3-e],[i*3+e,j*3+3-e]],x:i*3+1.5,y:j*3+1.5};if(Geo.gap(sh,rect)<1e-9){hit=true;if(c!==col)inAll=false}}if(!hit||!inAll)return false}return n>0} /* «completely within» = toda la peana de todas las miniaturas dentro del Territorio aliado (reglamento p.12) */
function isEngaged(D,S,u){ // Trooper en contacto de base con unidad Trooper enemiga
 if(u.token)return false;
 if(!/Trooper$/.test(D.units[u.def].type.trim()))return false;
 for(const id in S.units){const o=S.units[id];if(o.owner===u.owner||o.defeated||!o.deployed||!/Trooper$/.test(D.units[o.def].type.trim()))continue;
  for(const a of liveMinis(D,u))for(const b of liveMinis(D,o))if(Geo.inContact(a.shape,b.shape))return true}return false}
// Electro Gauntlets: Engaged puede Moverse con normalidad si alguna unidad con la que está Engaged tiene Immobilize
function gauntMove(D,S,u){const PW=S.players&&S.players[u.owner];const wcl=PW&&PW.played!==null&&PW.played!==undefined&&D.commands[PW.played]&&D.commands[PW.played].name==='Whipcord Launcher'&&D.units[u.def].name==='Boba Fett'; // carta de mando Whipcord Launcher: Boba Fett Enganchado puede mover si una unidad con la que está Enganchado tiene Inmovilización
 if(!wcl&&!upHas(D,u,'Electro Gauntlets'))return false;for(const id in S.units){const o=S.units[id];if(o.owner===u.owner||o.defeated||!o.deployed||!/Trooper$/.test(D.units[o.def].type.trim())||!(o.tokens.immobilize>0))continue;for(const x of liveMinis(D,u))for(const y of liveMinis(D,o))if(Geo.inContact(x.shape,y.shape))return true}return false}
// Arcos de tiro fijos (Fixed: Front/Sides/Rear): el atacante mira hacia su ángulo `ang`; arco Front = ±45°, Sides = 45-135°, Rear = >135°. El defensor debe tener parte de la base dentro del arco.
// Arcos Front (|θ|<=45°), Sides (45°-135°) y Rear (>=135°): «alguna parte» de la peana dentro del arco. EXACTO: disco contra cuña (círculos) y polígono contra cuña (peanas con muesca/rectangulares); antes se muestreaban 9 puntos del perímetro y se perdían solapes finos en peanas grandes
function inArc(am,dm,kind,ang){const q=Math.PI/4,E=1e-9;const WG=kind==='Front'?[[-q,q]]:kind==='Sides'?[[q,3*q],[-3*q,-q]]:[[3*q,5*q]];const a0=ang||0;
 const wr=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
 const inW=(th,lo,hi)=>{const d=wr(th-(lo+a0));return d>=-E&&d<=(hi-lo)+E};
 const ptIn=(x,y)=>{if(x===am.x&&y===am.y)return true;const th=Math.atan2(y-am.y,x-am.x);return WG.some(([lo,hi])=>inW(th,lo,hi))};
 return dm.some(m=>{const sh=m.shape;
  if(sh.t==='c'){const dx=sh.x-am.x,dy=sh.y-am.y;if(Math.hypot(dx,dy)<=sh.r+E||ptIn(sh.x,sh.y))return true;
   for(const [lo,hi] of WG)for(const e of [lo+a0,hi+a0]){const ux=Math.cos(e),uy=Math.sin(e),t=dx*ux+dy*uy;if(t>=0&&Math.hypot(dx-t*ux,dy-t*uy)<=sh.r+E)return true}return false}
  if(sh.pts.some(p=>ptIn(p[0],p[1]))||ptIn(sh.x,sh.y))return true;
  // polígono: algún lado de la cuña lo cruza, o el vértice de la cuña (la peana atacante) está dentro del polígono
  for(const [lo,hi] of WG)for(const e of [lo+a0,hi+a0]){const far=[am.x+Math.cos(e)*200,am.y+Math.sin(e)*200];for(let k=0;k<sh.pts.length;k++){if(Geo.segDist([am.x,am.y],far,sh.pts[k],sh.pts[(k+1)%sh.pts.length])<=E)return true}}
  return false})}
function fixedOk(w,mi,dm,A){const kws=w.kw||[],k=kws.find(x=>/^Fixed: (Front|Sides|Rear)$/.test(x));if(!k)return true;const idx=+mi.id.split(':')[1];const arcs=[k.split(': ')[1]].concat(kws.filter(x=>/^(Front|Sides|Rear)$/.test(x))); /* «Fixed: Front, Rear» (BARC Ion Gunner, BARC Twin Laser Gunner): defensor parcialmente dentro de CUALQUIERA de los arcos indicados */return arcs.some(ar=>inArc(mi,dm,ar,A.minis[idx].ang))}
// Pasos 1-2: objetivos válidos y minis/armas elegibles
function worldOf(D,S){const W={terrain:S.terrain,blockers:[],pois:((S.mission&&S.mission.poi)||[]).filter(q=>!q.destroyed).map(q=>({x:q.x,y:q.y,r:1}))};
 for(const id in S.units){const o=S.units[id];if(!o.deployed||o.defeated)continue;if(/Ground Vehicle$/.test(D.units[o.def].type.trim())||hasK(D,o,/^Hover: Ground$/i))W.blockers.push(...liveMinis(D,o).map(m=>({...m,h:undefined})))}
 return W}
// Complete the Mission: ¿la unidad está a Range 1 de una ficha de Misión Prioritaria del jugador own?
function pmNear(D,S,U,uid,own){const toks=(S.objs||[]).filter(o=>o.pm&&o.owner===own);if(!toks.length)return false;return liveMinis(D,U).some(m=>toks.some(o=>Geo.gap(m.shape,{t:'c',x:o.x,y:o.y,r:o.r})<=6.001))}
function losUnits(D,S,a,b){const A=S.units[a],B=S.units[b];const am=liveMinis(D,A),bm=liveMinis(D,B);if(!am.length||!bm.length)return false;const W=worldOf(D,S);return bm.some(m=>Los.hasLOS(am[0],m,W))}
function poolOptions(D,S,atkId,defId,ls,ov,beam){ // beam: ataque adicional de Beam X (sin alcance máximo, solo el arma Beam)
 const A=S.units[atkId],B=S.units[defId],dA=D.units[A.def];const W=worldOf(D,S);
 const am=liveMinis(D,A),dm=liveMinis(D,B);if(!am.length||!dm.length)return {ok:false,reason:'sin miniaturas'};if(A.wheel)return {ok:false,reason:'Wheel Mode: no puede hacer ataques esta Ronda'};if((A.tokens.jink||0)>0)return {ok:false,reason:'Jink: mientras tiene una ficha de Jink no puede hacer ataques'};{const br=(req('./cardcmd.js')||root.CardCmd).atkBlocked(D,S,atkId,defId);if(br)return {ok:false,reason:br}}
 {const Ms=req('./mission.js')||root.Mission;if(S.mission&&Ms.duelProtected&&Ms.duelProtected(D,S,atkId,defId))return {ok:false,reason:'Dueling Ground: la unidad Contesta el Dueling Ground y solo puede ser atacada por unidades que también lo Contestan'}}
 const leader=am[0]; // el líder es la mini 0 mientras viva (simplificación: reemplazo de líder pendiente)
 const losD=dm.filter(m=>Los.hasLOS(leader,m,W));if(!ov&&!losD.length)return {ok:false,reason:'sin LOS'};
 if(!ov&&losD.every(m=>m.small))return {ok:false,reason:'Small: el líder solo tiene LOS a la Counterpart Small'}; // keyword Small (core.txt)
 const gapMin=Math.min(...dm.map(m=>Geo.gap(leader.shape,m.shape)));let band=A.token?Math.max(1,Geo.rangeBand(gapMin)):Geo.rangeBand(gapMin);
 if(S.cal&&!ov&&!beam){const CL=req('./calamity.js')||root.Calamity;if(CL&&CL.attackBlocked(D,S,atkId,gapMin))return {ok:false,reason:'Reduced Visibility: solo puede declarar defensores a Range 2 de su líder',band}}
 if(!ov&&band>1&&!B.incogLost&&((D.units[B.def].kw||[]).concat(B.kwAdd||[])).some(k=>/^Incognito$/.test(k)))return {ok:false,reason:'Incognito: solo se puede atacar a Range 1',band};
 const bKi=ukw(D,B),immMelee=bKi.includes('Immune: Melee'),imm1=bKi.includes('Immune: 1 Weapons'); // Immune: Melee: no puede ser objetivo de ataques Melee (se pueden añadir armas a distancia aunque el atacante esté en Melee); Immune: 1 Weapons: la reserva no puede contener armas de alcance máximo 1
 if(immMelee&&band===0)band=1; // Immune: Melee: las armas a distancia pueden añadirse aunque haya contacto (Range 1 incluye la distancia 0) y el ataque es a distancia
 const melee=A.token||immMelee?false:am.some(a=>dm.some(b=>Geo.inContact(a.shape,b.shape)));
 const engaged=isEngaged(D,S,A),defEng=isEngaged(D,S,B);
 const elig=[];
 am.forEach(mi=>{if(!ov&&!dm.some(m=>Los.hasLOS(mi,m,W)))return;
  const idx=+mi.id.split(':')[1];const ws=[];
  if(A.minis[idx].nc)return; // Noncombatant: no aporta armas
  weaponsOf(D,A).forEach((w,wi)=>{if(w.minis&&!w.minis.includes(idx))return;if(A.minis[idx].cp&&!w.minis)return; // Counterpart: solo usa las armas de su propia carta
  if(w.ex&&A.upx&&A.upx[w.upName])return; // arma de carta agotada/gastada (p.17)
   {const sa=A.minis[idx].sidearm;if(sa&&w.up!==A.minis[idx].sideUp){if(/melee/.test(sa)&&/^melee/.test(w.rng))return;if(/ranged/.test(sa)&&!/^melee$/.test(w.rng))return}} // Sidearm: solo las armas de su propia carta de ese tipo
   const isOv=(w.kw||[]).some(k=>/^Overrun/.test(k));if(ov){if(isOv&&idx===liveMinis(D,A)[0].id.split(':')[1]*1)ws.push(wi);return}if(isOv)return;const r=parseRange(w.rng);if(imm1&&r.max===1)return;if(ls&&(w.kw||[]).includes('Long Shot')&&r.max>0)r.max++;{const cp=A.rngPlus?4:(A.rngRd&&A.rngRd.r===S.round?A.rngRd.cap:0);if(cp&&r.max>0&&r.max<cp&&!/melee/.test(w.rng))r.max=Math.min(r.max+1,cp)}const isMelee=r.max===0||/melee/.test(w.rng);
   if(beam&&!(w.kw||[]).some(k=>/^Beam \d+$/.test(k)))return;const okRange=band>=r.min&&(band<=r.max||!!beam);
   if(r.max===0){if(!melee)return}else if(melee&&!/melee/.test(w.rng))return; // arma a distancia no si hay Melee
   if(engaged&&!immMelee&&r.max>0&&!/melee/.test(w.rng)&&!(w.kw||[]).includes('Versatile')&&!(A.wkRound||[]).includes('Versatile')&&!(A.wkPerm||[]).includes('Versatile'))return;
   if(!ov&&r.max>0&&!/melee/.test(w.rng)&&(S.noRangedAt||[]).includes(defId))return; // Sacrifice
   if(defEng&&!immMelee&&!A.token&&!melee&&r.max>0&&!/melee/.test(w.rng))return; // una unidad Engaged no es objetivo de ataques a distancia
   if(!okRange&&!(melee&&/melee/.test(w.rng)))return;if(!fixedOk(w,mi,dm,A))return;ws.push(wi)});
  if(ws.length)elig.push({mini:idx,weapons:ws})});
 return {ok:elig.length>0,band,melee,engaged,eligible:elig,W,leader,dm,gapLeader:gapMin,reason:elig.length?null:'ningún arma en alcance'}}
// ---------- utilidades de palabras clave ----------
// armas de la unidad: carta de unidad + mejoras (xw: {n,rng,dice,kw,minis:[índices]|null})
const CFX=()=>req('./cardfx.js')||root.CardFx;
const noSuppU=(D,S,id)=>{const C_=req('./cardcmd.js')||root.CardCmd;return !!(C_&&C_.noSupp&&C_.noSupp(D,S,id))}; // «no puede ser Suprimida» (Rebellions Are Built on Hope, noSuppWho)
const CTM=new WeakMap();function ctW(w,mods){const key=mods.join('|');let m=CTM.get(w);if(!m)CTM.set(w,m={});if(m[key])return m[key];const c=Object.assign({},w,{kw:(w.kw||[]).slice()});const mel=w.rng==='melee'||/^melee-/.test(w.rng||'');if(mods.includes('dec')&&mel){const i=c.kw.indexOf('Lethal 1');if(i>=0){c.kw.splice(i,1);c.kw.push('Pierce 1')}else c.kw.push('Lethal 1')}if(mods.includes('a2')&&w.rng!=='melee')c.kw.push('Assault 2');return m[key]=c}
const weaponsOf=(D,u)=>{const L=weaponsOf0(D,u);return u.ctWm&&u.ctWm.length?L.map(w=>ctW(w,u.ctWm)):L};
const weaponsOf0=(D,u)=>u.token?(u.xw||[]):(D.units[u.def].weapons||[]).concat((u.xw||[]).filter(w=>!(w.upName&&u.upx&&u.upx[w.upName]==='D')));
const immX=k=>{const m=/^Immune: (.+)$/.exec(k);if(!m||!/,/.test(m[1]))return [k];return m[1].split(/,\s*/).map(x=>'Immune: '+x.replace(/^(?:Range |ranged-icon )(?:(\d+) )?Weapons$/i,(q,n)=>(n||'1')+' Weapons').trim())}; // «Immune: Blast, Melee, Range 1 Weapons» = 3 palabras clave (Blast, Melee y 1 Weapons)
const ukw=(D,u)=>{if(u.token)return [];let b=(D.units[u.def].kw||[]).concat(u.kwAdd||[],u.kwTmp||[],u.calKw||[]);b=[].concat(...b.map(immX));if(u.wheel)b=b.filter(k=>k!=='Unconcerned').concat(['AI: Move','Cover 2']);if(u.kwLost&&u.kwLost.length)b=b.map(k=>{for(const l of u.kwLost){if(k===l||(l==='AI'&&/^AI(: |$)/.test(k)))return null;if(/^AI: /.test(k)&&/^AI: /.test(l)){const rm=l.slice(4).split(/,\s*/),keep=k.slice(4).split(/,\s*/).filter(x=>!rm.includes(x));return keep.length?'AI: '+keep.join(', '):null}}return k}).filter(Boolean);if(u.incLost)b=b.filter(k=>k!=='Inconspicuous');if(!b.includes('My Mood Is Based On Profit'))return b;const x=u.xval||1;return b.map(k=>/(^| )X$/.test(k)?k.replace(/X$/,String(x)):k)};
const tfxL=u=>{const T=u&&u.tours;if(!T)return [];return (T.comm||[]).concat(T.high?[T.high]:[],T.sb||[],T.atrait?[T.atrait]:[],T.trait?[T.trait]:[])};
const tfx=(u,n)=>tfxL(u).includes(n); // efectos de Tours of Duty activos (Condecoraciones, Contratiempos y Rasgos, incluidos los del Story Arc)
const hasK=(D,u,re)=>ukw(D,u).some(k=>re.test(k))||(re.test('Charge')&&typeof enraged==='function'&&enraged(D,u));

// Shielded X: fichas de Escudo activas guardadas en u.sh (se inicializan al máximo)
function shMax(D,u){return kwVal(ukw(D,u),'Shielded')||0}
function shActive(D,u){const m=shMax(D,u);if(!m)return 0;if(u.sh===undefined)u.sh=m;return u.sh}
// Enrage X: con >= X heridas la unidad gana Charge y su Coraje pasa a "-"
function woundsOn(u){return u.minis.reduce((s,m)=>s+(m.wounds||0),0)}
function enraged(D,u){const x=kwVal(ukw(D,u),'Enrage');return x!==null&&x>0&&woundsOn(u)>=x}
const UP={white:'black',black:'red',red:'red'},DOWN={red:'black',black:'white',white:'white'};
function upgrade(cols,n,dir){// mejora (dir=1) o empeora (dir=-1) n dados; los que más ganan primero
 const order=dir>0?['white','black']:['red','black'];let left=n;const snap=cols.slice(); // p.33: un dado no puede mejorarse/empeorarse más de una vez por el mismo efecto (se decide sobre la reserva original)
 for(const c of order){for(let i=0;i<cols.length&&left>0;i++)if(snap[i]===c){cols[i]=dir>0?UP[c]:DOWN[c];left--}}
 return cols}
// Reúne las armas de la reserva aplicando Spray, Cumbersome, Anti-Materiel/Personnel, Assault y Sniper Team
function buildPool(D,S,atkId,defId,choices,po,ask){const A=S.units[atkId],B=S.units[defId],dA=D.units[A.def],dB=D.units[B.def];const colors=[],kws=[];
 const moved=!!(S.cur&&S.cur.uid===atkId&&(S.cur.moved||(S.cur.nMoves||0)>0||(S.cur.done||[]).includes('move')));
 const sniperLOS=(()=>{const am=liveMinis(D,A),dm=liveMinis(D,B);return am.length>0&&am.every(a=>dm.some(d=>Los.hasLOS(a,d,po.W)))})(); // Sniper Team: cada miniatura de la unidad atacante tiene LOS a 1 o más miniaturas de la defensora
 const sniperOnly=choices.length>0&&choices.every(ch=>(weaponsOf(D,A)[ch.weapon].kw||[]).includes('Sniper Team'));
 {const ars=kwVal(ukw(D,A),'Arsenal')||1,per={};for(const ch of choices){const k=ch.mini;per[k]=per[k]||[];if(per[k].includes(ch.weapon))return {error:'arma repetida'};per[k].push(ch.weapon);if(per[k].length>ars)return {error:'demasiadas armas por miniatura (Arsenal '+ars+')'}}}
 {const cnt={};for(const ch of choices){const w=weaponsOf(D,A)[ch.weapon];if(w&&w.one){cnt[ch.weapon]=(cnt[ch.weapon]||0)+1;if(cnt[ch.weapon]>1)return {error:w.n+': solo 1 miniatura puede usarla por ataque'}}}}
 for(const ch of choices){const el=po.eligible.find(e=>e.mini===ch.mini);if(!el||!el.weapons.includes(ch.weapon))return {error:'arma no válida'};
  const w=weaponsOf(D,A)[ch.weapon];let wk=(w.kw||[]).concat(A.wkRound||[],/melee/.test(w.rng)?[]:(A.wkRoundR||[]),A.wkPerm||[],A.bbSupp?['Suppressive']:[]);let cols=[];for(const c of['red','black','white'])for(let i=0;i<(w.dice[c]||0);i++)cols.push(c);
  if(w.upName==='Saber Throw'){ // elige 1 arma Melee de la unidad: sus dados por color se reducen a la mitad (redondeando arriba) y la reserva gana sus keywords
   const Wl=weaponsOf(D,A),cand=[];Wl.forEach((x,i)=>{if(x!==w&&x.upName!=='Saber Throw'&&(x.rng==='melee'||/^melee-/.test(x.rng)))cand.push(String(i))});
   if(!cand.length)return {error:'Saber Throw: la unidad no tiene armas Melee'};
   const dl=x=>['red','black','white'].filter(c=>x.dice[c]).map(c=>x.dice[c]+' '+c).join(', ');const optl={};cand.forEach(i=>{optl[i]=Wl[+i].n+' ('+dl(Wl[+i])+')'});
   const cw=Wl[+(ask?ask('saber'+ch.weapon,cand,{txt:'Saber Throw: elige 1 de tus armas Melee (dados a la mitad redondeando arriba; la reserva gana sus keywords)',optl}):cand[0])];
   cols=[];for(const c of['red','black','white'])for(let i=0;i<Math.ceil((cw.dice[c]||0)/2);i++)cols.push(c);wk=wk.concat(cw.kw||[])}
  if(w.upName&&S.cur&&S.cur.uid===atkId&&(S.cur.halve||[]).includes(w.upName)){ // Twin Blaster Cannons / Twin Missile Pods: mitad de dados y de valores de keyword (redondeando hacia arriba) hasta el final de la activación
   const hv=n=>Math.ceil(n/2);const nc=[];for(const c of['red','black','white']){const n=cols.filter(x=>x===c).length;for(let i=0;i<hv(n);i++)nc.push(c)}cols=nc;wk=wk.map(k=>/\d+$/.test(k)?k.replace(/(\d+)$/,m=>String(hv(+m))):k)}
  if(wk.includes('Spray')){const am=liveMinis(D,A).find(m=>m.id===A.uid+':'+ch.mini)||po.leader;const n=po.dm.filter(m=>Los.hasLOS(am,m,po.W)).length||1;const base=cols.slice();cols=[];for(let k=0;k<n;k++)cols.push(...base)}
  if(wk.includes('Cumbersome')&&moved)upgrade(cols,cols.length,-1);
  const am_=kwVal(wk,'Anti-Materiel');if(am_!==null&&/Vehicle$/.test(dB.type.trim()))upgrade(cols,am_,1);
  const ap_=kwVal(wk,'Anti-Personnel');if(ap_!==null&&/Trooper$/.test(dB.type.trim()))upgrade(cols,ap_,1);
  const as_=kwVal(wk,'Assault');if(as_!==null&&po.gapLeader<=6.001)upgrade(cols,as_,1);
  if(sniperOnly&&wk.includes('Sniper Team')&&!moved&&sniperLOS){upgrade(cols,cols.length,1);wk.push('SniperTeamUp')}
  colors.push(...cols);kws.push(...wk)}
 // Brains and Brawn: cada vez que Leia Organa hace un ataque a distancia, si Chewbacca tiene LOS y esta a Range 3 del defensor, se anade 1 arma a distancia de Chewbacca a la reserva
 {const PA=S.players[A.owner];if(PA.played!==null&&D.commands[PA.played].name==='Brains and Brawn'&&/^Leia Organa/.test(dA.name)&&choices.length&&choices.every(ch=>!/melee/.test(weaponsOf(D,A)[ch.weapon].rng))){
  const cid=PA.units.find(id=>{const C=S.units[id];return C&&!C.defeated&&C.deployed&&/^Chewbacca/.test(D.units[C.def].name)});
  if(cid&&losUnits(D,S,cid,defId)){const C=S.units[cid];let near=false;liveMinis(D,C).forEach(m=>liveMinis(D,B).forEach(n=>{if(Geo.gap(m.shape,n.shape)<=18.001)near=true}));
   if(near){const Wc=weaponsOf(D,C),cand=[];Wc.forEach((x,i)=>{if(!/melee/.test(x.rng)&&parseRange(x.rng).max>0)cand.push(String(i))});
    if(cand.length){const optl={};cand.forEach(i=>{optl[i]=Wc[+i].n});const wi=+(ask&&cand.length>1?ask('bbw',cand,{txt:'Brains and Brawn: elige 1 arma a distancia de Chewbacca para añadir a la reserva',optl}):cand[0]);const cw=Wc[wi];
     const cc=[];for(const c of['red','black','white'])for(let k=0;k<(cw.dice[c]||0);k++)cc.push(c);colors.push(...cc);kws.push(...(cw.kw||[]));}}}}}
 return {colors,kws}}
// Aplica n heridas a una unidad (minis no líder primero); devuelve true si queda derrotada
// Heridas (p.35 + Counterpart): umbral por miniatura y miniaturas candidatas. La Counterpart usa el umbral de su carta (m.wt).
const wThr=(D,U,i)=>U.minis[i].wt||D.units[U.def].w||1;
function woundOptions(D,U){const live=U.minis.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);const wr=live.some(i=>U.minis[i].up!==undefined&&D.upgrades[U.minis[i].up]&&D.upgrades[U.minis[i].up].name==='Wrecker'); // Wrecker: mientras esta miniatura está en el campo, las Counterparts de Omega de la unidad no pueden recibir Heridas
 const cp=live.filter(i=>U.minis[i].cp&&!(wr&&U.minis[i].up!==undefined&&D.upgrades[U.minis[i].up]&&/^Omega/.test(D.upgrades[U.minis[i].up].name))),nc=live.filter(i=>!U.minis[i].cp);if(!nc.length)return cp;
 let pool=nc.filter(i=>i!==0);if(!pool.length)pool=nc.includes(0)?[0]:nc.slice(0,1);
 const mx=Math.max(...pool.map(i=>U.minis[i].wounds||0));pool=pool.filter(i=>(U.minis[i].wounds||0)===mx);if(pool.some(i=>!U.minis[i].nc))pool=pool.filter(i=>!U.minis[i].nc);
 {const tg=nc.filter(i=>{const m=U.minis[i];return m.up!==undefined&&D.upgrades[m.up]&&/This miniature has Tough\b/.test(D.upgrades[m.up].txt||'')&&!pool.includes(i)});pool=pool.concat(tg)} // FAQ Tough: una miniatura con Tough puede recibir Heridas aunque sea el líder o no sea la que más Heridas tiene
 if(cp.length){const last=nc.length===1&&(U.minis[nc[0]].wounds||0)+1>=wThr(D,U,nc[0]);pool=last?cp:pool.concat(cp)} // Counterpart: puede recibir la Herida en lugar de otra miniatura; la debe recibir si la Herida derrotaría a la última no-Counterpart
 return pool}
const optLabel=(U,j)=>{const m=U.minis[j];return 'Miniatura '+(j+1)+(m.cp?' (acompañante)':m.up!==undefined?' (mejora)':'')+' ('+Math.round(m.x*10)/10+', '+Math.round(m.y*10)/10+')'+((m.wounds||0)?' · '+m.wounds+' heridas':'')};
// Yoda: «cuando una miniatura de esta unidad es derrotada, después de resolver el efecto, puedes enderezar esta carta» (ruta única para daño de combate, cartas y asignación de Heridas).
function yodaReady(D,U,uid,ev,dead0){if(U.minis.filter(m=>m.dead).length>dead0&&upHas(D,U,'Yoda')&&U.upx&&U.upx.Yoda){delete U.upx.Yoda;ev.push({t:'upfx',unit:uid,up:'Yoda',txt:'una miniatura derrotada: la carta vuelve a estar lista'})}}
function woundUnit(D,U,n,ev,uid,ask,tag){let rem=n,step=0;const dead0=U.minis.filter(m=>m.dead).length; // p.35: el jugador de la unidad elige la miniatura (la de más Heridas obligatoria; líder solo si es la única no-Counterpart)
 while(rem>0){const pool=woundOptions(D,U);if(!pool.length)break;
  let i=pool[0];if(pool.length>1&&ask){const optl={};pool.forEach(j=>{optl[j]=optLabel(U,j)});i=+ask('wu'+(tag||'')+(step++),pool.map(String),{txt:'Asigna una Herida: elige la miniatura de '+D.units[U.def].name,optl,unit:uid})}
  const m=U.minis[i],wt=wThr(D,U,i);const take=U.minis.some(x=>x.cp&&!x.dead)?Math.min(1,rem):Math.min(wt-(m.wounds||0),rem);if(take<=0){rem=0;break} /* Focused on the Kill: ya está en su umbral, las Heridas sobrantes se pierden */ m.wounds=(m.wounds||0)+take;rem-=take;if(m.wounds>=wt&&!upHas(D,U,'Focused on the Kill')){m.dead=true;U.lastDown={x:m.x,y:m.y,ang:m.ang};ev.push({t:'down',unit:uid,mini:i,waxSeen:false})}}
 yodaReady(D,U,uid,ev,dead0);
 if(!U.defeated&&upHas(D,U,'Waxer')&&!U.waxUsed&&U.minis.filter(m=>m.dead).length>dead0){U.waxUsed=true;U.tokens.surge=(U.tokens.surge||0)+1;ev.push({t:'upfx',unit:uid,up:'Waxer',txt:'una miniatura derrotada: la unidad gana 1 Surge (1 vez por Turno)'})}
 if(U.minis.every(m=>m.dead)){U.defeated=true;U.order=null;ev.push({t:'defeated',unit:uid});return true}
 if(replaceLeader(U))ev.push({t:'newLeader',unit:uid});return false}
// Guardian X: tropas aliadas a Range 1 y LOS del Guardian; devuelve los guardianes posibles (sin Suppression >= Coraje)
const CC_={motActive:(D,S,p)=>{const C=req('./cardcmd.js')||root.CardCmd;return C.motActive(D,S,p)}};
function guardians(D,S,defId,po,melee){const B=S.units[defId];if(!/Trooper$/.test(D.units[B.def].type.trim()))return [];const out=[];
 if(ukw(D,B).some(k=>/^Guardian/i.test(k))&&S.players[B.owner].armyAff!=='Clan Wren')return []; // una unidad no puede usar Guardian X si el defensor también tiene Guardian X (Mandalorian Clans, Wren: sí puede)
 const R1=(X,Y)=>{const xm=liveMinis(D,X),ym=liveMinis(D,Y);for(const a of xm)for(const b of ym)if(Geo.gap(a.shape,b.shape)<=6.001&&Los.hasLOS(a,b,po.W))return true;return false};
 const isC3=U=>ukw(D,U).includes('Divine Influence');
 const fac=B.facOv||D.units[B.def].faction;
 for(const id in S.units){const G=S.units[id];if(id===defId||G.owner!==B.owner||G.defeated||!G.deployed)continue;
  // Guardian X propio; el calificador («Guardian 2: Republic unit») limita a qué unidades aliadas puede proteger (todas las de ese tipo)
  let x=0;for(const k of ukw(D,G)){const m=/^Guardian(?:\s+(\d+))?(?::\s*(.+))?$/i.exec(k);if(!m)continue;const q=m[2];if(q){const qt=q.trim(),mr=/^(commander|operative|corps|special forces|support|heavy)(?: unit)?$/i.exec(qt);if(mr){if(String(B.rank||D.units[B.def].rank||'').toLowerCase()!==mr[1].toLowerCase())continue}else if(/^Clan Wren$/i.test(qt)){if((B.aff||D.units[B.def].aff)!=='Clan Wren')continue}else{const f=/^(\w+) unit$/i.exec(qt);if(!f||f[1].toUpperCase()!==String(fac).toUpperCase())continue}}x+=m[1]?+m[1]:0}
  // Divine Influence (C-3PO): las demás tropas aliadas a Range 1 y LOS de un C-3PO aliado ganan «Guardian 2: C-3PO» (el calificador indica a quién protegen: a C-3PO) y, al usar Guardian X, cancelan críticos como si fueran impactos (sin agotar nada)
  const div=!isC3(G)&&/Trooper$/.test(D.units[G.def].type.trim())&&isC3(B)&&Object.keys(S.units).some(i2=>{const C=S.units[i2];return i2!==id&&i2===defId&&C.owner===G.owner&&!C.defeated&&C.deployed&&isC3(C)&&R1(G,C)});
  if(div)x+=2;
  if(!x)continue;if(tfx(G,'Compromised'))continue;if(melee&&G.guardMelee!==S.round)continue;
  const c=courOf(D,G);if(c!=='-'&&c!==null&&c!==undefined&&(G.tokens.suppression||0)>=c+(G.cbonus||0))continue;
  if(R1(G,B))out.push({id,x,div})}return out}
// Ejecuta el ataque con una elección de armas {mini,weapon}[]; opts: {aim:n(fichas para relanzar)}
// Elecciones del defensor dentro del ataque (Dodge, bajas): si falta la respuesta se lanza {ask}; state.apply descarta la ejecución,
// encola la decisión y, al responderla, repite la MISMA acción desde el estado previo (mismo RNG => mismos dados) con S.atkAns relleno.
const ASK={seq:0};
function permute(a){if(a.length<=1)return [a.slice()];const out=[];a.forEach((x,i)=>permute(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>out.push([x].concat(p))));return out}
// ---- cartas de Mejora con texto de reglas (primer lote) ----
// estado: u.upx[nombre]='x' agotada / 'X' gastada. upHas: equipada, y si añade minis, alguna viva.
// Annul: unidades enemigas a Range 2 del que usa una mejora de Fuerza (no Annul), con Annul y sin estar Suprimidas
const isForceUp=(D,name)=>D.upgrades.some(x=>x.name===name&&x.type==='Force'&&!x.retired);
function annulCands(D,S,userId,upName){if(upName==='Annul'||!isForceUp(D,upName))return [];const U=S.units[userId];if(!U)return [];const um=liveMinis(D,U);
 return Object.keys(S.units).filter(id=>{const V=S.units[id];if(V.owner===U.owner||V.defeated||!V.deployed)return false;
  const ann=upHas(D,V,'Annul'),inq=upHas(D,V,'Inquisitorius Training');if(!ann&&!inq)return false;
  const inRange=d=>liveMinis(D,V).some(x=>um.some(y=>Geo.gap(x.shape,y.shape)<=d+0.001));
  if(inq&&inRange(6))return true; // Inquisitorius Training: enemigo a Range 1, sin coste de Supresión
  if(!ann)return false;if(noSuppU(D,S,id))return false;const c=courOf(D,V);if(typeof c==='number'&&V.tokens.suppression>=c+(V.cbonus||0))return false;return inRange(12)})}
// Squadron Leader: relanzamientos del atacante con ficha Squadron a Range 1 de una unidad con la mejora: 1 dado por cada OTRA unidad aliada con ficha Squadron a Range 1 del atacante
function squadronCount(D,S,atkId){const A=S.units[atkId];if(!A||!A.squadron)return 0;const am=liveMinis(D,A);const gap=V=>Math.min(...liveMinis(D,V).flatMap(x=>am.map(y=>Geo.gap(x.shape,y.shape))));let tot=0;
 for(const id in S.units){const L=S.units[id];if(L.owner!==A.owner||L.defeated||!L.deployed||!upHas(D,L,'Squadron Leader'))continue;if(id!==atkId&&!(gap(L)<=6.001))continue;
  tot+=Object.keys(S.units).filter(x=>{const V=S.units[x];return x!==atkId&&V.owner===A.owner&&!V.defeated&&V.deployed&&V.squadron&&gap(V)<=6.001}).length}return tot}
const courOf=(D,u)=>u.courDash?'-':cbase(D,u); // Coraje de la unidad (la carta Cassian Andor (Black Ops) lo cambia a "-")
function upHas(D,u,name){if(u.upx&&u.upx[name]==='D')return false;return (u.upgrades||[]).some(i=>{const x=D.upgrades[i];if(!x||x.name!==name)return false;if((/Add \d+ /.test(x.txt||'')||x.cpw)&&!u.minis.some(m=>m.up===i&&!m.dead))return false;return true})}
function upReady(D,u,name){return upHas(D,u,name)&&!(u.upx&&u.upx[name])}
function upExhaust(u,name,expend){if(expend&&u.faAdept&&(u.forceUps||[]).includes(name))expend=false;if(expend&&u.battlemaster&&!u.bmUsed&&(u.bmUps||[]).includes(name)){expend=false;u.bmUsed=true}(u.upx=u.upx||{})[name]=expend?'X':'x'}
function upRecover(u){if(u.upx)for(const k in u.upx)if(u.upx[k]==='x')delete u.upx[k]}
function resolve(D,S,rnd,atkId,defId,choices,opts){opts=opts||{};const seq=ASK.seq++;const ANS=S.atkAns||{};
 const askDef=(kind,optsL,data,byAtk)=>{const key=kind+seq;if(ANS[key]!==undefined&&optsL.includes(ANS[key])){ev.forEach(x=>x.seen=1);return ANS[key]}if(opts.noAsk||optsL.length<2||(opts.autoWound&&/^w[du]/.test(kind)))return optsL[0];throw {ask:{key,kind,p:S.units[byAtk?atkId:defId].owner,opts:optsL,data:Object.assign({unit:byAtk?atkId:defId,by:atkId,target:defId},data),events:ev}}};
 const askAtk=(k,o,d)=>askDef(k,o,d,true);
 // Annul: ¿el jugador rival cancela el efecto de esta mejora de Fuerza? (atkSide: la usa una unidad del lado atacante). Cada Annul puede ganar hasta 3 Supresión y tira 1 dado rojo de defensa por ficha; con algún block o surge se cancela
 const vcp=[];{const CC_=req('./cardcmd.js')||root.CardCmd;for(const id_ of[atkId,defId]){const y_=CC_.smsPair&&CC_.smsPair(D,S,id_);if(y_)vcp.push([id_,y_,1])}} // Veteran Clone Pilot: parejas [piloto, aliado Clone Trooper] que pueden gastar las fichas del otro hasta resolver el ataque
 let annSeq=0;const annulCheck=(uid,nm,atkSide)=>{for(const id of annulCands(D,S,uid,nm)){const L=['no'],optl={no:'No usar Annul'};const inqO=!upHas(D,S.units[id],'Annul');for(let n=1;n<=(inqO?1:3);n++){L.push(id+':'+n);optl[id+':'+n]=inqO?'Inquisitorius Training ('+D.units[S.units[id].def].name+'): tirar 1 dado rojo sin ganar Supresión':'Annul ('+D.units[S.units[id].def].name+'): ganar '+n+' Supresión y tirar '+n+' dado(s)'}
   const ch=askDef('annul'+(annSeq++),L,{txt:'Annul: «'+nm+'» de '+D.units[S.units[uid].def].name+' puede ser cancelada. ¿Usar Annul?',optl},!atkSide);if(ch==='no')continue;const n=+ch.split(':')[1];const an=S.units[id];if(upHas(D,an,'Annul')){an.tokens.suppression=(an.tokens.suppression||0)+n;if(n>0)ev.push({t:'suppress',unit:id})}
   const fs=[];for(let i=0;i<n;i++)fs.push(Dice.rollDie(rnd,'def','red').face);const canc=fs.some(f=>f==='block'||f==='surge');ev.push({t:'upfx',unit:id,up:'Annul',txt:(upHas(D,an,'Annul')?'gana '+n+' Supresión y tira ':'tira ')+fs.join(',')+(canc?' → cancela «'+nm+'»':' → no cancela «'+nm+'»')});if(canc)return true}return false};
 const A=S.units[atkId],B=S.units[defId],dA=D.units[A.def],dB=D.units[B.def];const ev=[];B.handDefl=false;let aSur=A.token?null:(A.surgeAtk||dA['atk_'+'surge']);let dSur=B.noSurgeDef?null:(B.surgeDef||(B.sdRd===S.round?'block':null)||dB['surge_'+'def']);if(!aSur&&upHas(D,A,'Platoon Commander')&&isEngaged(D,S,A))aSur='hit';if(!dSur&&upHas(D,B,'Platoon Commander')&&isEngaged(D,S,B))dSur='block';if(!dSur&&hasK(D,B,/^Complete the Mission$/i)&&pmNear(D,S,B,defId,B.owner))dSur='block';if(!aSur&&hasK(D,A,/^Hold the Line$/i)&&isEngaged(D,S,A))aSur='hit';if(!dSur&&hasK(D,B,/^Hold the Line$/i)&&isEngaged(D,S,B))dSur='block';
 const ls=!!opts.longShot&&A.tokens.aim>0&&!upHas(D,A,'Defensive Stance')&&!((req('./cardcmd.js')||root.CardCmd).tokLocked(D,S,atkId))&&weaponsOf(D,A).some(w=>(w.kw||[]).includes('Long Shot'));
 const po=poolOptions(D,S,atkId,defId,ls,!!opts.overrun,!!opts.beam);if(!po.ok)return {error:po.reason};if(ls){A.tokens.aim--;ev.push({t:'longShot'})}
 const bp=buildPool(D,S,atkId,defId,choices,po,askAtk);if(bp.error)return bp;if(A.advDice){bp.colors.push('black','white');A.advDice=0;ev.push({t:'upfx',unit:atkId,up:'Advantage',txt:'añade 1 dado negro y 1 blanco a la reserva'})}const colors=bp.colors,kws=bp.kws;
 if(hasK(D,A,/^Complete the Mission$/i)&&pmNear(D,S,B,defId,A.owner)){kws.push('Critical 2');ev.push({t:'upfx',unit:atkId,up:'Complete the Mission',txt:'la reserva gana Critical 2 (el defensor está a Range 1 de una ficha de Misión Prioritaria aliada)'})}
 if(opts.single&&!opts.overrun&&!opts.beam){const mAT=ukw(D,A).map(k=>/^Advanced Targeting:\s*(.+?)\s+(\d+)$/i.exec(k)).find(Boolean);
  if(mAT&&(!A.tours||!A.tours.atRank||A.tours.atRank.includes(dB.rank))&&new RegExp('(^|\\s)'+mAT[1].replace(/[^A-Za-z ]/g,'')+'$','i').test(dB.type.trim())&&askDef('advTarg',['use','no'],{txt:'Advanced Targeting: ¿ganar '+mAT[2]+' ficha(s) de Aim? (solo podrás formar 1 reserva de ataque)',optl:{use:'Ganar Aim',no:'No'}},true)==='use'){A.tokens.aim=(A.tokens.aim||0)+(+mAT[2]);if(opts.aim!==undefined)opts.aim+=+mAT[2];ev.push({t:'upfx',unit:atkId,up:'Advanced Targeting',txt:'gana '+mAT[2]+' Aim'})}}
 if(!colors.length)return {error:'pool vacío'};
 { // Veteran Clone Pilot: cuando esta unidad o un Clone Trooper aliado a Range 1 y en LOS declara un ataque o es declarado defensor, puede agotar la carta
  const vcpAsk=(unitId,side)=>{const X=S.units[unitId];if(!X||X.defeated)return;
   for(const pid in S.units){const P=S.units[pid];if(P.owner!==X.owner||P.defeated||!P.deployed||!upReady(D,P,'Veteran Clone Pilot'))continue;const pm=liveMinis(D,P);if(!pm.length)continue;
    const near=V=>{const vm=liveMinis(D,V);return vm.length>0&&pm.some(x=>vm.some(y=>Geo.gap(x.shape,y.shape)<=6.001))&&Los.hasLOS(pm[0],vm[0],po.W)};const isCl=V=>/Clone Trooper/.test(D.units[V.def].type);
    let partners=[];if(pid===unitId)partners=Object.keys(S.units).filter(id=>{const V=S.units[id];return id!==pid&&V.owner===P.owner&&!V.defeated&&V.deployed&&isCl(V)&&near(V)});else if(isCl(X)&&near(X))partners=[unitId];
    if(!partners.length)continue;const L=['no'],optl={no:'No'};partners.forEach(t=>{L.push(t);optl[t]='Agotar: '+D.units[P.def].name+' y '+D.units[S.units[t].def].name+' pueden gastar las fichas de Aim, Dodge y Surge del otro'});
    const ch=askDef('vcp'+side+pid,L,{txt:'Veteran Clone Pilot: ¿agotar la carta hasta resolver el ataque?',optl},side==='A');
    if(ch!=='no'){upExhaust(P,'Veteran Clone Pilot');vcp.push([pid,ch]);ev.push({t:'upfx',unit:pid,up:'Veteran Clone Pilot',txt:'se agota: '+D.units[P.def].name+' y '+D.units[S.units[ch].def].name+' pueden gastar las fichas del otro hasta resolver el ataque'})}}};
  vcpAsk(atkId,'A');vcpAsk(defId,'D')}
 {const W_=weaponsOf(D,A);const usedN=new Set();for(const ch of choices){const w=W_[ch.weapon];if(w&&w.ex&&w.upName)usedN.add(w.upName+'|'+w.ex)}for(const x of usedN){const [nm,ex]=x.split('|');upExhaust(A,nm,/expend/.test(ex)&&!/exhaust/.test(ex));if(S.cur&&S.cur.uid===atkId)(S.cur.usedUp=S.cur.usedUp||[]).push(nm);ev.push({t:'upfx',unit:atkId,up:nm,txt:/expend/.test(ex)&&!/exhaust/.test(ex)?'se gasta':'se agota'})}}
 let ranged=!opts.overrun&&po.band>0&&!po.melee,bK=ukw(D,B),aK=ukw(D,A);
 { // mejoras del atacante al formar la reserva
  if(upHas(D,A,'Enhanced Combat Subroutines'))kws.push('Lethal 1');
  if(po.melee&&upHas(D,A,'Jedi Guardian (Doctrine)'))kws.push('Lethal 1');
  {const PC=S.players&&S.players[A.owner];if(PC&&PC.played!==null&&PC.played!==undefined&&D.commands[PC.played]&&D.commands[PC.played].name==='Courageous Counterattack'&&(A.aff||dA.aff)==='Bright Tree'&&/Trooper$/.test(dA.type.trim())&&A.order&&A.order.faceup){const n=A.minis.filter(m=>m.dead).length+woundsOn(A);for(let i=0;i<n;i++)colors.push('white');if(n)ev.push({t:'cmdfx',card:'Courageous Counterattack',unit:atkId,txt:'añade '+n+' dado(s) blanco(s) a la reserva (1 por Herida y miniatura derrotada)'})}} // «for each Wound token and miniature previously defeated, add 1 white attack die»
  {const PA=S.players&&S.players[A.owner];if(po.melee&&PA&&PA.played!==null&&PA.played!==undefined&&D.commands[PA.played]&&D.commands[PA.played].name==='Death Before Defeat'&&(A.aff||dA.aff)==='Clan Saxon'){kws.push('Ram 1');ev.push({t:'cmdfx',card:'Death Before Defeat',unit:atkId,txt:'la reserva de ataque Melee gana Ram 1'})}} // «when an allied [Clan Saxon] unit makes a Melee attack, the Attack Pool gains Ram 1»
  if(!po.melee&&upHas(D,A,'IG-100 MagnaGuard Pilot')&&!kws.includes('Scatter'))kws.push('Scatter'); // «This unit's [icono arma a distancia] weapons gain Scatter» (el icono de la carta es el de arma a distancia, no un Rango)
  if(S.cur&&S.cur.uid===atkId&&S.cur.wkw)S.cur.wkw.forEach(k=>kws.push(k));
  if(ranged&&upHas(D,A,'Frenzied Gunner')&&askDef('upFG',['use','no'],{txt:'Frenzied Gunner: ¿tirar 1 dado rojo de defensa para añadir un dado de ataque? (blanco: +1 blanco, bloqueo: +1 negro, surge: +1 rojo)',optl:{use:'Tirar',no:'No'}},true)==='use'){const f=Dice.rollDie(rnd,'def','red').face;const col=f==='blank'?'white':f==='block'?'black':'red';colors.push(col);ev.push({t:'upfx',unit:atkId,up:'Frenzied Gunner',txt:'saca '+f+': añade 1 dado '+col})}
  {const am1=liveMinis(D,A);for(const id in S.units){const V=S.units[id];if(V.owner!==A.owner||V.defeated||!V.deployed||!upReady(D,V,'Battlemind'))continue;if(id!==atkId&&!(/Trooper$/.test(dA.type.trim())&&liveMinis(D,V).some(x=>am1.some(y=>Geo.gap(x.shape,y.shape)<=6.001))))continue;
    if(askDef('upBM'+id,['use','no'],{txt:'Battlemind: ¿agotar la carta para mejorar 2 dados de ataque?',optl:{use:'Agotar y mejorar',no:'No'}},true)==='use'){upExhaust(V,'Battlemind');if(annulCheck(id,'Battlemind',true))ev.push({t:'upfx',unit:id,up:'Battlemind',txt:'se agota, pero su efecto es cancelado'});else{upgrade(colors,2,1);ev.push({t:'upfx',unit:id,up:'Battlemind',txt:'se agota: mejora 2 dados de ataque'})}}}}
  if(po.melee&&upHas(D,A,'Jedi Training, Master Duelist'))kws.push('Critical 1');
  if(upHas(D,A,'High-Speed Tracking')&&/^Flying Vehicle$/.test(dB.type.trim())&&!kws.includes('Blast')){kws.push('Blast');ev.push({t:'upfx',unit:atkId,up:'High-Speed Tracking',txt:'la reserva gana Blast contra Flying Vehicle'})}
  if(upHas(D,A,'Guild Member')&&(B.tokens.bounty||0)>0){A.tokens.aim=(A.tokens.aim||0)+1;ev.push({t:'upfx',unit:atkId,up:'Guild Member',txt:'ataca a una unidad con ficha Bounty: gana 1 Aim'})}
  if(upHas(D,B,'Guild Member')&&(A.tokens.bounty||0)>0){B.tokens.dodge=(B.tokens.dodge||0)+1;ev.push({t:'upfx',unit:defId,up:'Guild Member',txt:'defiende contra una unidad con ficha Bounty: gana 1 Dodge'})}
  if(upHas(D,A,'"Bounty" Programming')&&(B.tokens.bounty||0)>0){const rkB=B.rank||dB.rank;if(rkB==='Corps'&&!kws.some(k=>/^Pierce/.test(k))){kws.push('Pierce 1');ev.push({t:'upfx',unit:atkId,up:'"Bounty" Programming',txt:'las armas ganan Pierce 1'})}if(rkB==='Special Forces'&&!kws.includes('Suppressive')){kws.push('Suppressive');ev.push({t:'upfx',unit:atkId,up:'"Bounty" Programming',txt:'las armas ganan Suppressive'})}}
  if(upHas(D,A,'On the Hunt')&&/Trooper$/.test(dB.type.trim())&&woundsOn(B)>0&&askDef('upOtH',['use','no'],{txt:'On the Hunt: ¿ganar 1 ficha de Aim?',optl:{use:'Ganar 1 Aim',no:'No'}},true)==='use'){A.tokens.aim=(A.tokens.aim||0)+1;ev.push({t:'upfx',unit:atkId,up:'On the Hunt',txt:'gana 1 Aim'})}
  {const W_=weaponsOf(D,A);const chW=choices.map(ch=>W_[ch.weapon]).filter(Boolean);
   if(chW.length&&chW.every(w=>w.upName==='Crosshair'))kws.push('Critical 1');
   if(chW.some(w=>w.upName==='Fragmentation Grenades'))aSur='crit';
   {const PS=S.players&&S.players[A.owner];if(!A.token&&!aSur&&PS&&PS.played!==null&&PS.played!==undefined&&D.commands[PS.played]&&D.commands[PS.played].name==='Sneaky Scouting'&&(B.tokens.observation||0)>0&&askDef('sneaky',['use','no'],{txt:'Sneaky Scouting: ¿gastar 1 ficha de Observation del defensor para que la reserva gane SURGE: HIT?',optl:{use:'Gastar',no:'No'}},true)==='use'){B.tokens.observation--;aSur='hit';ev.push({t:'cmdfx',card:'Sneaky Scouting',unit:atkId,txt:'gasta 1 Observation del defensor: la reserva gana SURGE: HIT'})}} // «may spend 1 Observation token on that enemy unit; if you do, the Attack Pool gains Surge: Hit»
   {const PL=S.players&&S.players[A.owner];if(!A.token&&PL&&PL.played!==null&&PL.played!==undefined&&D.commands[PL.played]&&D.commands[PL.played].name==='Let the Executions Begin!'&&/Trooper$/.test(dA.type.trim())&&(A.rank||dA.rank)==='Corps'){ // «each time an allied Corps Trooper unit makes an attack, if the defending unit is within Range 2 and in LOS of Poggle the Lesser, the attacking unit gains SURGE: CRIT»
    const pg=PL.units.map(i=>S.units[i]).find(u=>u&&!u.defeated&&u.deployed&&D.units[u.def].name==='Poggle the Lesser');
    if(pg){const pm=liveMinis(D,pg),dm=liveMinis(D,B);let ok=false;for(const x of pm){for(const y of dm){if(Geo.gap(x.shape,y.shape)<=12.001&&Los.hasLOS(x,y,po.W)){ok=true;break}}if(ok)break}
     if(ok){aSur='crit';ev.push({t:'cmdfx',card:'Let the Executions Begin!',unit:atkId,txt:'gana SURGE: CRIT en este ataque'})}}}}
   if(upReady(D,A,'Yoda')&&askDef('yodaAtk',['use','no'],{txt:'Yoda: ¿agotar la carta para mejorar 4 dados de ataque de esta reserva?',optl:{use:'Agotar y mejorar 4 dados',no:'No'}},true)==='use'){upExhaust(A,'Yoda');upgrade(colors,4,1);ev.push({t:'upfx',unit:atkId,up:'Yoda',txt:'se agota: mejora 4 dados de ataque'})}
   {const vi=kwVal(ukw(D,A),'Vicious');if(vi&&B.tokens.suppression>0){const nU=Math.min(colors.length,vi*B.tokens.suppression);upgrade(colors,nU,1);ev.push({t:'kwtok',unit:atkId,kw:'Vicious '+vi,n:B.tokens.suppression,tok:'mejora '+nU+' dado(s) de ataque (Supresión del defensor)'})}}
   {const SAB=/Saboteur$|^Mag-Det Enforcer$/;const sw=chW.find(w=>SAB.test(w.upName||''));if(sw&&po.gapLeader<=6.001){const n=chW.filter(w=>!SAB.test(w.upName||'')&&!/^melee$/.test(w.rng)).length;if(n>0){upgrade(colors,n,1);ev.push({t:'upfx',unit:atkId,up:sw.upName,txt:'Assault 1 a las demás armas a distancia: mejora '+n+' dado(s)'})}}}
   const cB=courOf(D,B),supB=cB!==null&&cB!==undefined&&cB!=='-'&&B.tokens.suppression>=cB+(B.cbonus||0);
   if(upHas(D,A,'Asajj Ventress')&&supB&&askDef('upAsajj',['use','no'],{txt:'Asajj Ventress: ¿mejorar hasta 4 dados de ataque?',optl:{use:'Mejorar',no:'No'}},true)==='use'){upgrade(colors,4,1);ev.push({t:'upfx',unit:atkId,up:'Asajj Ventress',txt:'mejora hasta 4 dados'})}
   if(upHas(D,A,'General Grievous')&&!noSuppU(D,S,atkId)&&askDef('upGriev',['no','use'],{txt:'General Grievous: ¿mejorar hasta 3 dados de ataque a cambio de 1 Supresión?',optl:{use:'Mejorar (+1 Supresión)',no:'No'}},true)==='use'){upgrade(colors,3,1);A.tokens.suppression=(A.tokens.suppression||0)+1;ev.push({t:'suppress',unit:atkId});ev.push({t:'upfx',unit:atkId,up:'General Grievous',txt:'mejora hasta 3 dados y gana 1 Supresión'})}
   if(upHas(D,A,'Kraken')){const n=A.minis.filter(m=>m.dead).length;if(n>0){upgrade(colors,n,1);ev.push({t:'upfx',unit:atkId,up:'Kraken',txt:'mejora '+n+' dado(s)'})}}
   if(upHas(D,A,'Chewbacca')){const n=new Set(choices.map(c=>c.mini)).size;upgrade(colors,n,1);ev.push({t:'upfx',unit:atkId,up:'Chewbacca',txt:'mejora '+n+' dado(s)'})}}
  if(ranged){const am0=liveMinis(D,A),bm0=liveMinis(D,B);for(const id in S.units){const V=S.units[id];if(id===atkId||V.owner!==A.owner||V.defeated||!V.deployed)continue;const vm=liveMinis(D,V);if(!vm.length)continue;
    if(upHas(D,V,'Fire Control')&&vm.some(x=>am0.some(y=>Geo.gap(x.shape,y.shape)<=6.001))&&bm0.some(m=>Los.hasLOS(vm[0],m,po.W))){upgrade(colors,2,1);ev.push({t:'upfx',unit:id,up:'Fire Control',txt:'mejora 2 dados del ataque aliado'})}
    if(upHas(D,V,'Spotter Uplink')&&!isEngaged(D,S,V)&&vm.some(x=>bm0.some(y=>Geo.gap(x.shape,y.shape)<=6.001))&&bm0.some(m=>Los.hasLOS(vm[0],m,po.W))){aK.push('Sharpshooter 1');ev.push({t:'upfx',unit:id,up:'Spotter Uplink',txt:'da Sharpshooter 1 al ataque aliado'})}}}
  if(po.melee&&upHas(D,A,'Hatred')&&woundsOn(A)>0){upgrade(colors,woundsOn(A),1);ev.push({t:'upfx',unit:atkId,up:'Hatred',txt:'mejora '+woundsOn(A)+' dado(s) de ataque'})}
  {const CC=req('./cardcmd.js')||root.CardCmd;CC.wldAsk(D,S,atkId,defId,ev,askDef);bK=ukw(D,B);const m2=CC.atkMods2(D,S,atkId,defId,po,ev);if(m2.addW)for(let i_=0;i_<m2.addW;i_++)colors.push('white');if(m2.upg)upgrade(colors,m2.upg,1);if(m2.down)upgrade(colors,m2.down,-1);if(m2.kws&&m2.kws.length)kws.push(...m2.kws)}
  {const CC=req('./cardcmd.js')||root.CardCmd;const m=CC.atkMods(D,S,atkId,defId,po,ev,askDef);if(m){for(const c of m.add)colors.push(c);if(m.aSur&&!aSur)aSur=m.aSur;if(m.kws)kws.push(...m.kws)}}
  {const CC=req('./cardcmd.js')||root.CardCmd;if(CC.swiftDodge&&CC.swiftDodge(D,S,defId)&&askDef('swiftDodge',['use','no'],{txt:'Swift Protector: ¿la unidad defensora gana 1 ficha de Dodge?',optl:{use:'Ganar Dodge',no:'No'}})==='use'){B.tokens.dodge=(B.tokens.dodge||0)+1;ev.push({t:'cmdfx',card:'Swift Protector',unit:defId,txt:'gana 1 ficha de Dodge'})}}
  {const CC=req('./cardcmd.js')||root.CardCmd;if(ranged&&CC.handThing&&CC.handThing(D,S,defId)&&askDef('handThing',['use','no'],{txt:'The Hand Thing: ¿descartar la carta para que la unidad defensora gane 2 Dodge y Deflect hasta que se resuelva el ataque?',optl:{use:'Descartar y proteger',no:'No'}})==='use'){const P_=S.players[B.owner],ci_=P_.hand.findIndex(i=>D.commands[i].name==='The Hand Thing');if(ci_>=0){P_.discard.push(P_.hand.splice(ci_,1)[0]);B.tokens.dodge=(B.tokens.dodge||0)+2;B.handDefl=true;ev.push({t:'cmdfx',card:'The Hand Thing',unit:defId,txt:'gana 2 Dodge y Deflect hasta que se resuelva el ataque'})}}}
  if(S.players[A.owner]&&S.players[A.owner].bf==='custclone'&&(CFX().ctHas(S,A.owner,'Scout'))&&(B.tokens.observation||0)>0&&askDef('ctScout',['use','no'],{txt:'Scout: ¿gastar 1 ficha de Observation del defensor para que la unidad atacante gane 1 Aim?',optl:{use:'Gastar Observation y ganar Aim',no:'No'}},true)==='use'){B.tokens.observation--;A.tokens.aim=(A.tokens.aim||0)+1;ev.push({t:'upfx',unit:atkId,up:'Scout (Custom Clone Battalion)',txt:'gasta 1 Observation del defensor: el atacante gana 1 Aim'})}
  if(upReady(D,A,'Imperial Probe Droid')&&(B.tokens.observation||0)>0&&askDef('probeDroid',['use','no'],{txt:'Imperial Probe Droid: ¿gastar 1 ficha de Observation del defensor y agotar la carta para que la unidad atacante gane 1 Aim?',optl:{use:'Gastar Observation y ganar Aim',no:'No'}},true)==='use'){upExhaust(A,'Imperial Probe Droid');B.tokens.observation--;A.tokens.aim=(A.tokens.aim||0)+1;ev.push({t:'upfx',unit:atkId,up:'Imperial Probe Droid',txt:'gasta 1 Observation del defensor y se agota: el atacante gana 1 Aim'})}
  if(hasK(D,A,/^Vaapad Mastery$/i)&&woundsOn(A)>0){const nv=Math.min(3,woundsOn(A));const vc=(req('./cardcmd.js')||root.CardCmd).vaapadRed(D,S,atkId)?'red':'white';for(let i=0;i<nv;i++)colors.push(vc);ev.push({t:'kwtok',unit:atkId,kw:'Vaapad Mastery',n:nv,tok:'dados blancos de ataque'})}
  if(upHas(D,A,'Cassian Andor (Black Ops)')&&A.bopsTurn!==(S.tseq||0)){const n=A.minis.filter(m=>m.dead).length;if(n>0){A.bopsTurn=S.tseq||0;for(let i=0;i<n;i++)colors.push('white');ev.push({t:'upfx',unit:atkId,up:'Cassian Andor (Black Ops)',txt:'añade '+n+' dado(s) blanco(s) (miniaturas derrotadas; una vez por Turno)'})}}
  if(upHas(D,A,'Reluctant Hero')&&A.tokens.suppression>0)kws.push('Critical '+A.tokens.suppression);
  if(po.melee&&upHas(D,A,'Tenacity')&&A.minis.some(m=>m.dead||m.wounds>0)&&askDef('upTen',['add','no'],{txt:'Tenacity: ¿añadir 1 dado rojo a la reserva?',optl:{add:'Añadir 1 rojo',no:'No'}},true)==='add'){colors.push('red');ev.push({t:'upfx',unit:atkId,up:'Tenacity',txt:'añade 1 dado rojo'})}
  for(const [nm,kk] of [['Overcharged Blaster Packs',['Anti-Personnel 2','Overwhelm']],['Tank Hunting Munitions',['Anti-Materiel 2','Impact 2']]])if(upReady(D,A,nm)&&askDef('upExp'+nm[0],['no','use'],{txt:nm+': ¿GASTAR la carta (un solo uso) para que la reserva gane '+kk.join(' y ')+'?',optl:{use:'Gastar y usar',no:'No'}},true)==='use'){upExhaust(A,nm,true);kk.forEach(k=>kws.push(k));
    if(nm[0]==='O'&&/Trooper$/.test(dB.type.trim()))upgrade(colors,2,1);if(nm[0]==='T'&&/Vehicle$/.test(dB.type.trim()))upgrade(colors,2,1);ev.push({t:'upfx',unit:atkId,up:nm,txt:'se gasta: '+kk.join(', ')})}
  const fixedR=choices.some(ch=>{const w=weaponsOf(D,A)[ch.weapon];return w&&!/^melee$/.test(w.rng)&&(w.kw||[]).some(k=>/^Fixed/.test(k))});
  for(const [nm,col,nn,kw] of [['Barrage Generator','white',2,'Suppressive'],['Overcharged Generator','black',1,'Impact 1']])if(fixedR&&!po.melee&&upReady(D,A,nm)&&askDef('upGen'+nm[0],['use','no'],{txt:nm+': ¿agotar la carta para añadir '+nn+' dado(s) y '+kw+'?',optl:{use:'Agotar y usar',no:'No'}},true)==='use'){upExhaust(A,nm);for(let k=0;k<nn;k++)colors.push(col);kws.push(kw);ev.push({t:'upfx',unit:atkId,up:nm,txt:'se agota: +'+nn+' dado(s), '+kw})}}
 // p.39 Clone Trooper: al atacar o defender puede gastar 1 Aim/Dodge/Surge de otra unidad Clone Trooper aliada a Range 2 y con LOS, como si fuera suya
 // Exemplar: igual, con unidades aliadas que tengan Exemplar y compartan Facción o Afiliación
 const tdlUsed={};const tdlOk=(U)=>/Droid Trooper/.test(D.units[U.def].type)||ukw(D,U).some(k=>/^AI\b/.test(k));
 const clones=(U,uid,tok)=>{const dU=D.units[U.def],isC=/Clone Trooper/.test(dU.type);const um=liveMinis(D,U),out=[];for(const id in S.units){const V=S.units[id];if(V.cardTok){if(V.tdl){if(V.owner===U.owner&&!tdlUsed[uid]&&tdlOk(U)&&(V.tokens[tok]||0)>0&&(tok==='aim'||tok==='dodge'))out.push(id);continue}if(id!==uid&&V.owner===U.owner&&dU.faction==='MERCENARY'&&(V.tokens[tok]||0)>0)out.push(id);continue}if(id===uid||V.owner!==U.owner||V.defeated||!V.deployed||!(V.tokens[tok]>0))continue;const dV=D.units[V.def];
   if(/Clone Trooper/.test(dU.type)&&/Clone Trooper/.test(dV.type)&&(hasK(D,U,/^We.re Not Regs$/i)||hasK(D,V,/^We.re Not Regs$/i)))continue;
   const afU=U.aff||dU.aff,afV=V.aff||dV.aff;const ex=hasK(D,V,/^Exemplar$/i)&&((afU||afV)?afU===afV:(U.facOv||dU.faction)===(V.facOv||dV.faction));const pr=vcp.some(([a,b,o])=>(a===uid&&b===id)||(!o&&b===uid&&a===id));if(pr){out.push(id);continue}const b212=S.players[U.owner].bf==='212'&&/Vehicle$/.test((dU.type||'').trim())&&!['Commander','Operative'].includes(U.rank||dU.rank)&&((/Vehicle$/.test((dV.type||'').trim())&&!['Commander','Operative'].includes(V.rank||dV.rank))||(/Clone Trooper/.test(dV.type)&&(tok==='aim'||tok==='dodge'))); // Battle Force 212th: un Vehículo aliado no Commander/Operative puede gastar 1 Aim/Dodge/Surge de otro Vehículo aliado no P/O, o 1 Aim/Dodge de una unidad Clone Trooper aliada, a Range 2 y con LOS
   if(!(isC&&/Clone Trooper/.test(dV.type))&&!ex&&!b212)continue;
   const vm=liveMinis(D,V);if(!vm.length||!um.length)continue;if(um.some(x=>vm.some(y=>Geo.gap(x.shape,y.shape)<=12.001))&&Los.hasLOS(um[0],vm[0],po.W))out.push(id)}return out};
 const spend=(U,uid,tok,n,al,key,byAtk)=>{if(n<=0)return;const own=U.tokens[tok]||0,tot=own+al.reduce((t,id)=>t+S.units[id].tokens[tok],0);
  const first=(own>0&&al.length&&n<tot)?askDef(key,['own','ally'],{tok,n},byAtk):(own>0?'own':'ally');const seq=first==='own'?[uid].concat(al):al.concat([uid]);
  let spentAny=0;for(const id of seq){const V=S.units[id];const k=Math.min(n,V.tokens[tok]||0,V.tdl?1:1e9);if(k>0){V.tokens[tok]-=k;n-=k;spentAny+=k;if(V.tdl){tdlUsed[uid]=true;U.tokens.immobilize=(U.tokens.immobilize||0)+k;ev.push({t:'cmdfx',card:'Tactical Download',unit:uid,txt:'gasta 1 ficha de la carta y gana 1 Inmovilización'})}if(id!==uid)ev.push({t:'cloneTok',unit:uid,from:id,tok,n:k})}}if(spentAny>0)(req('./cardcmd.js')||root.CardCmd).seizeFeed(D,S,uid,tok)};
 const onlyHV=kws.length>0&&choices.every(ch=>(weaponsOf(D,A)[ch.weapon].kw||[]).includes('High Velocity'));
 // Unexpected, but not Unwelcome: Seventh Sister, al inicio de Roll Attack Dice, puede ganar hasta 2 Supresion y 1 Aim por cada una
 {const PA=S.players[A.owner];if(PA.played!==null&&D.commands[PA.played].name==='Unexpected, but not Unwelcome'&&/^Seventh Sister/.test(dA.name)&&B.order&&!B.order.faceup&&['Special Forces','Corps'].includes(B.rank||dB.rank)){
  const n=noSuppU(D,S,atkId)?0:+askAtk('ssUnx',['0','1','2'],{txt:'Unexpected, but not Unwelcome: ¿cuántas fichas de Supresión ganas (hasta 2)? Ganas 1 Aim por cada una'});
  if(n>0){A.tokens.suppression=(A.tokens.suppression||0)+n;A.tokens.aim=(A.tokens.aim||0)+n;ev.push({t:'suppress',unit:atkId});ev.push({t:'cmdfx',card:'Unexpected, but not Unwelcome',unit:atkId,txt:'gana '+n+' Supresión y '+n+' Aim'})}}}
 // Tours of Duty: Condecoraciones con habilidad de ataque (en su Activación)
 {const T_=A.tours;if(T_&&!A.token&&S.cur&&S.cur.uid===atkId){const hc=(n)=>(T_.comm||[]).includes(n);const rd=S.round||0;
  const avail=(key,base,hi,hiName)=>{if(!hc(base))return false;const perRound=hc(hiName);const u=T_.used[key];return perRound?u!==rd:u===undefined};
  if(avail('sm','Special Munitions',null,'Well-Stocked')&&askDef('trSM',['use','no'],{txt:'Special Munitions: ¿la reserva gana Anti-Materiel 2 e Impact 1? ('+(hc('Well-Stocked')?'1 vez por Ronda':'1 vez por partida')+')',optl:{use:'Usar',no:'No'}},true)==='use'){T_.used.sm=hc('Well-Stocked')?rd:true;kws.push('Anti-Materiel 2','Impact 1');if(/Vehicle$/.test(dB.type.trim()))upgrade(colors,2,1);ev.push({t:'upfx',unit:atkId,up:'Special Munitions',txt:'Anti-Materiel 2 e Impact 1'})}
  const oim=hc('One in a Million')&&(hc('Lucky Shot')||T_.high==='Lucky Shot'?T_.used.oim!==rd:T_.used.oim===undefined);
  if(oim&&askDef('trOIM',['use','no'],{txt:'One in a Million: ¿mejorar 2 dados de la reserva? ('+((T_.high==='Lucky Shot')?'1 vez por Ronda':'1 vez por partida')+')',optl:{use:'Usar',no:'No'}},true)==='use'){T_.used.oim=(T_.high==='Lucky Shot')?rd:true;upgrade(colors,2,1);ev.push({t:'upfx',unit:atkId,up:'One in a Million',txt:'mejora 2 dados'})}}}
 // Embittered (Root Out the Corruption): al formar la reserva, tantos dados blancos de ataque como fichas de Supresión
 if(tfx(A,'Embittered')&&(A.tokens.suppression||0)>0){for(let i=0;i<A.tokens.suppression;i++)colors.push('white');ev.push({t:'upfx',unit:atkId,up:'Embittered',txt:'+'+A.tokens.suppression+' dado(s) blanco(s) de ataque (fichas de Supresión)'})}
 // 4. tirar
 let dice=Dice.rollPool(rnd,'atk',colors);ev.push({t:'roll',dice:dice.map(d=>d.face),col:dice.map(d=>d.color)});
 // relanzar: Aim (2 dados por ficha, +Precise X); Contact, Contact! da Precise 1
 let makashi=false;
 if(po.melee&&hasK(D,A,/^Makashi Mastery$/i)){const pi=kws.findIndex(k=>/^Pierce \d+$/.test(k));if(pi>=0&&askDef('makashi',['no','yes'],{txt:'Makashi Mastery: ¿reducir Pierce en 1 para que el defensor no pueda usar Immune: Melee Pierce, Immune: Pierce ni Impervious?',optl:{yes:'Reducir Pierce 1',no:'No'}},true)==='yes'){const v=+kws[pi].split(' ')[1]-1;if(v>0)kws[pi]='Pierce '+v;else kws.splice(pi,1);makashi=true;ev.push({t:'upfx',unit:atkId,up:'Makashi Mastery',txt:'reduce Pierce en 1: el defensor no puede usar inmunidades a Pierce'})}}
 let precise=kwVal(aK,'Precise')||0;if(S.mission&&S.mission.name==='CONTACT, CONTACT!'&&Mission.contestingPoi(D,S,atkId))precise+=1;
 const lethalRes=kwVal(kws,'Lethal')!==null?Math.min(kwVal(kws,'Lethal')||1,A.tokens.aim):0;
 const marks=aK.includes('Marksman');
 const noAim_=upHas(D,A,'Defensive Stance');
 const CCl=req('./cardcmd.js')||root.CardCmd;const lockA=CCl.tokLocked(D,S,atkId),lockB=CCl.tokLocked(D,S,defId)||CCl.noEscapeDef(D,S,atkId,defId)||CCl.focusLock(D,S,atkId,defId)||(upHas(D,A,'Focused on the Kill')&&(B.tokens.bounty||0)>0);
 let aim=(marks||noAim_||lockA)?0:Math.min(A.tokens.aim-lethalRes,opts.aim===undefined?A.tokens.aim:opts.aim),aimSpent=0,mkSpent=0,lethSpent=0;
 // p.33 paso 3: el atacante decide, ficha a ficha y viendo el resultado anterior, si gasta Aim y qué dados relanza (hasta 2+Precise distintos)
 // Clairvoyance (atacante): gasta la carta en el paso de relanzar: relanza TODOS los dados de ataque; después no puede modificar más la tirada (sin Aim, Observation, Squadron Leader, Mission Objective ni Marksman)
 let clair=false;if(upReady(D,A,'Clairvoyance')&&askDef('upClair',['no','use'],{txt:'Clairvoyance: has sacado '+dice.map(d=>d.face).join(', ')+'. ¿Gastar la carta para relanzar TODOS tus dados de ataque? (después no puedes modificar más la tirada)',optl:{use:'Gastar y relanzar todos',no:'No'}},true)==='use'){upExhaust(A,'Clairvoyance',true);dice.forEach((d,i)=>{dice[i]=Dice.rollDie(rnd,'atk',d.color)});clair=true;aim=0;ev.push({t:'upfx',unit:atkId,up:'Clairvoyance',txt:'se gasta: relanza todos los dados de ataque'});ev.push({t:'roll',dice:dice.map(d=>d.face),re:true})}
 const aimAl=(marks||noAim_||clair||opts.aim!==undefined)?[]:clones(A,atkId,'aim');
 {let k=0;const aimOk=id=>S.units[id].tokens.aim>0&&!(S.units[id].tdl&&tdlUsed[atkId]);while(aim>0||aimAl.some(aimOk)){const n=Math.max(0,2+precise-CCl.aimPenalty(D,S,atkId));const idx=f=>dice.map((d,i)=>({d,i})).filter(x=>f.includes(x.d.face));
  const sets={b:idx(['blank']).slice(0,n),bs:idx(['blank']).concat(idx(['surge'])).slice(0,n),bsh:idx(['blank']).concat(idx(['surge']),idx(['hit'])).slice(0,n)};
  const def=aSur?'b':'bs';const sig=x=>sets[x].map(y=>y.i).join();const L=[];for(const x of [def,'b','bs','bsh'])if(sets[x].length&&!L.some(y=>sig(y)===sig(x)))L.push(x);
  if(!L.length)break;const base=L.slice();if(!(aim>0)){L.length=0}for(const id of aimAl)if(aimOk(id))base.forEach(x=>L.push(x+'@'+id));if(!L.length)break;if(sets[def].length)L.push('no');else L.unshift('no');
  const pick=opts.aim!==undefined?(sets[def].length?def:'no'):askDef('aim'+(k++)+'_',L,{dice:dice.map(d=>d.color[0]+':'+d.face),tokens:A.tokens.aim,n},true);
  if(pick==='no')break;const src=pick.split('@')[1];const cand=sets[pick.split('@')[0]];cand.forEach(x=>{dice[x.i]=Dice.rollDie(rnd,'atk',x.d.color)});if(src){S.units[src].tokens.aim--;if(S.units[src].tdl){tdlUsed[atkId]=true;A.tokens.immobilize=(A.tokens.immobilize||0)+1;ev.push({t:'cmdfx',card:'Tactical Download',unit:atkId,txt:'gasta 1 ficha de la carta y gana 1 Inmovilización'})}ev.push({t:'cloneTok',unit:atkId,from:src,tok:'aim',n:1})}else{A.tokens.aim--;aim--}aimSpent++;(req('./cardcmd.js')||root.CardCmd).seizeFeed(D,S,atkId,'aim');ev.push({t:'aim',reroll:cand.length});ev.push({t:'roll',dice:dice.map(d=>d.face),re:true})}}
 {let obs=clair?0:(B.tokens.observation||0),ko=0; // FAQ Observe: el atacante gasta fichas 1 a 1 y relanza 1 dado de ataque por ficha; ELIGE el dado (el mismo dado puede relanzarse varias veces)
  while(obs>0){const c=dice.findIndex(d=>d.face==='blank')>=0?dice.findIndex(d=>d.face==='blank'):dice.findIndex(d=>d.face==='surge'&&!aSur);if(!dice.length)break;
   const L=c>=0?[String(c)]:['no'],optl={};dice.forEach((d,j)=>{if(j!==c)L.push(String(j))});dice.forEach((d,j)=>{optl[j]='Relanzar el dado '+(j+1)+': '+d.color+' '+d.face});if(c>=0)L.push('no');optl.no='No gastar más Observation';
   const ch=askDef('obs'+(ko++)+'_',L,{txt:'Observation: gasta 1 ficha del defensor ('+obs+' disponibles) y elige el dado de ataque a relanzar',optl,dice:dice.map(d=>d.color[0]+':'+d.face)},true);if(ch==='no')break;const j=+ch;
   dice[j]=Dice.rollDie(rnd,'atk',dice[j].color);B.tokens.observation--;obs--;ev.push({t:'observation',reroll:1,die:j})}}
 {const sqN=clair?0:squadronCount(D,S,atkId);if(sqN>0){const used=new Set();for(let i=0;i<sqN;i++){const L=['no'],optl={no:'No relanzar más'};dice.forEach((d,j)=>{if(!used.has(j)){L.push(String(j));optl[j]='Dado '+(j+1)+': '+d.color+' '+d.face}});if(L.length<2)break;
   const ch=askDef('sq'+i,L,{txt:'Squadron Leader: relanza 1 de tus dados de ataque ('+(i+1)+'/'+sqN+')',optl},true);if(ch==='no')break;const j=+ch;used.add(j);dice[j]=Dice.rollDie(rnd,'atk',dice[j].color);ev.push({t:'upfx',unit:atkId,up:'Squadron Leader',txt:'relanza 1 dado'});ev.push({t:'roll',dice:dice.map(d=>d.face),re:true})}}}
 if(!clair&&upReady(D,A,'Mission Objective')&&S.mission&&Mission.contestingPoi(D,S,defId)){const bi=dice.findIndex(d=>d.face==='blank');if(bi>=0&&askDef('upMO',['use','no'],{txt:'Mission Objective: ¿agotar la carta para relanzar 1 dado en blanco?',optl:{use:'Agotar y relanzar',no:'No'}},true)==='use'){upExhaust(A,'Mission Objective');dice[bi]=Dice.rollDie(rnd,'atk',dice[bi].color);ev.push({t:'upfx',unit:atkId,up:'Mission Objective',txt:'se agota: relanza 1 dado'});ev.push({t:'roll',dice:dice.map(d=>d.face),re:true})}}
 // Idiot's Array: unidad con Orden boca arriba; defensor a Range 2 y en LOS de Lando; reserva con >=1 Blank, Surge y Hit en Reroll Dice -> 1 Hit y 1 Surge pasan a Crit
 {const PA=S.players[A.owner];if(PA.played!==null&&D.commands[PA.played].name==="Idiot's Array"&&A.order&&A.order.faceup){const hi=dice.findIndex(d=>d.face==='hit'),si=dice.findIndex(d=>d.face==='surge'),bi=dice.findIndex(d=>d.face==='blank');
  if(hi>=0&&si>=0&&bi>=0){const lid=PA.units.find(id=>{const Lc=S.units[id];return Lc&&!Lc.defeated&&Lc.deployed&&/^Lando Calrissian/.test(D.units[Lc.def].name)});
   if(lid){let near=false;liveMinis(D,S.units[lid]).forEach(m=>liveMinis(D,B).forEach(n=>{if(Geo.gap(m.shape,n.shape)<=12.001)near=true}));
    if(near&&losUnits(D,S,lid,defId)&&askDef('idiot',['no','use'],{txt:"Idiot's Array: ¿cambiar 1 Hit y 1 Surge de la reserva en 2 Críticos?",optl:{use:'Cambiar',no:'No'}},true)==='use'){dice[hi].face='crit';dice[si].face='crit';ev.push({t:'cmdfx',card:"Idiot's Array",unit:atkId,txt:'cambia 1 Hit y 1 Surge en 2 Críticos'})}}}}}
 A.incogLost=true;B.incogLost=true;
 // convertir surges: Critical X (surge->crit), carta, fichas Surge
 {let cr=kwVal(kws,'Critical')||0;if(kwVal(kws,'Critical')!==null)dice.forEach(d=>{if(d.face==='surge'&&cr>0){d.face='crit';cr--}})}
 const sAl=clones(A,atkId,'surge');let surgeTok=(lockA?0:(A.tokens.surge||0))+sAl.reduce((t,id)=>t+S.units[id].tokens.surge,0);
 const jediH=hasK(D,A,/^Jedi Hunter$/i)&&((dB.upgrades||{}).Force>0);
 // p.33 paso 4: "may spend any number of Surge tokens" -> decide el atacante cuántas
 if(!jediH&&aSur!=='hit'&&aSur!=='crit'){const mx=Math.min(surgeTok||0,dice.filter(d=>d.face==='surge').length);
  if(mx>0){const L=[];for(let k=mx;k>=0;k--)L.push(String(k));surgeTok=+askDef('surge',L,{dice:dice.map(d=>d.color[0]+':'+d.face),tokens:surgeTok},true);spend(A,atkId,'surge',surgeTok,sAl,'ssrc',true)}else surgeTok=0}else surgeTok=0;
 let surLeft=0;dice.forEach(d=>{if(d.face==='surge'){if(jediH)d.face='crit';else if(aSur==='hit'||aSur==='crit')d.face=aSur;else if(surgeTok>0){d.face='hit';surgeTok--}else{d.face='blank';surLeft++}}});
 if(surLeft>0&&(req('./cardcmd.js')||root.CardCmd).boring(D,S,atkId)){for(let i=0;i<surLeft;i++)dice.push({color:'white',face:'crit'});ev.push({t:'cmdfx',card:'Boring Conversation Anyway',unit:atkId,txt:'añade '+surLeft+' resultado(s) Crit (1 por Surge sin convertir)'})}
 {const bf=(A.tours&&A.tours.fatigue)|0;if(bf>0){let k=bf,r=0;for(let i=dice.length-1;i>=0&&k>0;i--)if(dice[i].face==='hit'){dice.splice(i,1);k--;r++}if(r)ev.push({t:'upfx',unit:atkId,up:'Battle-Fatigue '+bf,txt:'el oponente quita '+r+' dado(s) de impacto del ataque'})}}
 let hits=dice.filter(d=>d.face==='hit').length,crits=dice.filter(d=>d.face==='crit').length;ev.push({t:'afterSurge',hits,crits});
 /* Sniper Team (FAQ): si se mejoró algún dado, al final de Convert Attack Surges puede cancelar todos los dados de ataque y saltar a Assign Suppression Token; si se cancelaron Críticos, el defensor sufre 1 Herida */
 let sniperCancel=false,sniperCrit=0;
 if(kws.includes('SniperTeamUp')&&hits+crits>0&&askDef('sniperTeam',['no','cancel'],{txt:'Sniper Team: ¿cancelar todos los dados de ataque y saltar a Asignar Supresión? (si cancelas algún Crítico, el defensor sufre 1 Herida)',optl:{no:'No',cancel:'Cancelar todos'}},true)==='cancel'){sniperCancel=true;sniperCrit=crits;hits=0;crits=0;dice.forEach(d=>{d.face='blank'});ev.push({t:'upfx',unit:atkId,up:'Sniper Team',txt:'cancela todos los dados de ataque'+(sniperCrit>0?' (Crítico cancelado: 1 Herida)':'')})}
 {if(!po.melee&&upReady(D,B,'Yoda')&&hits+crits>0){const L=['no'],optl={no:'No'};if(crits>0){L.push('crit');optl.crit='Cancelar 1 Crítico'}if(hits>0){L.push('hits');optl.hits='Cancelar hasta 2 Impactos'}const ch=askDef('yodaDef',L,{txt:'Yoda: ¿agotar la carta para cancelar 1 Crítico o hasta 2 Impactos?',optl},true);if(ch==='crit'||ch==='hits'){upExhaust(B,'Yoda');let k=ch==='crit'?1:2;const fc=ch==='crit'?'crit':'hit';for(let i=dice.length-1;i>=0&&k>0;i--)if(dice[i].face===fc){dice.splice(i,1);k--}hits=dice.filter(d=>d.face==='hit').length;crits=dice.filter(d=>d.face==='crit').length;ev.push({t:'upfx',unit:defId,up:'Yoda',txt:'se agota: cancela '+(ch==='crit'?'1 Crítico':'hasta 2 Impactos')})}}}
 if(po.melee&&!lockA&&hasK(D,A,/^Jar'Kai Mastery$/i)&&(A.tokens.dodge||0)>0){const nb=dice.filter(d=>d.face==='blank').length;const mxJ=Math.min(A.tokens.dodge,2*nb+hits);if(mxJ>0){const LJ=[];for(let k=mxJ;k>=0;k--)LJ.push(String(k));let nj=+askDef('jarkai',LJ,{dice:dice.map(d=>d.color[0]+':'+d.face),tokens:A.tokens.dodge,txt:"Jar'Kai Mastery: ¿cuántas fichas de Esquiva gastar? (Blank→Hit, Hit→Crit)"},true);if(nj>0){A.tokens.dodge-=nj;let t=nj,ji=0;while(t>0){const LJ2=[];if(dice.some(d=>d.face==='blank'))LJ2.push('bh');if(dice.some(d=>d.face==='hit'))LJ2.push('hc');if(!LJ2.length)break;const cj=askDef('jk'+(ji++),LJ2,{dice:dice.map(d=>d.color[0]+':'+d.face),txt:"Jar'Kai Mastery: ficha "+ji+" de "+nj+": ¿qué cambias? (un dado puede elegirse más de una vez)",optl:{bh:'Blank → Hit',hc:'Hit → Crit'}},true);if(cj==='bh')dice.find(d=>d.face==='blank').face='hit';else dice.find(d=>d.face==='hit').face='crit';t--}hits=dice.filter(d=>d.face==='hit').length;crits=dice.filter(d=>d.face==='crit').length;ev.push({t:'kwtok',unit:atkId,kw:"Jar'Kai Mastery",n:nj,tok:'Esquiva gastadas'})}}}
 if(marks&&!clair&&!lockA&&!noAim_){let t=Math.max(0,A.tokens.aim+(upHas(D,A,'Veteran Operators')?(A.voAim||0):0)-lethalRes),n=0,mk=0;// Marksman (FAQ): por cada Aim gastada, 1 Blank->Hit o 1 Hit->Crit; con 2 Aim, 1 Blank->Crit. El jugador elige cada cambio
  while(t>0){const hb=dice.some(d=>d.face==='blank'),hh=dice.some(d=>d.face==='hit');const L=[],optl={};if(hb){L.push('bh');optl.bh='1 Aim: Blank → Hit'}if(hh){L.push('hc');optl.hc='1 Aim: Hit → Crit'}if(hb&&t>=2){L.push('bc');optl.bc='2 Aim: Blank → Crit'}if(!L.length)break;L.push('no');optl.no='No gastar más Aim';
   const ch=askDef('mk'+(mk++)+'_',L,{txt:'Marksman: '+t+' Aim disponible(s). Elige el cambio',optl,dice:dice.map(d=>d.color[0]+':'+d.face)},true);if(ch==='no')break;
   if(ch==='bh'){dice.find(d=>d.face==='blank').face='hit';t--;n++}else if(ch==='hc'){dice.find(d=>d.face==='hit').face='crit';t--;n++}else{dice.find(d=>d.face==='blank').face='crit';t-=2;n+=2}}
  if(n){{const fromU=Math.min(n,A.tokens.aim);A.tokens.aim-=fromU;if(n>fromU){A.voAim-=(n-fromU);ev.push({t:'upfx',unit:atkId,up:'Veteran Operators',txt:'Marksman gasta '+(n-fromU)+' ficha(s) de Aim de la carta'})}}aimSpent+=n;mkSpent+=n;ev.push({t:'marksman',n});hits=dice.filter(d=>d.face==='hit').length;crits=dice.filter(d=>d.face==='crit').length}}
 const rolledHit=hits+crits>0||sniperCancel;
 // 5. cobertura (solo a distancia): valor 0/1/2 con Suppressed +1, Cover X, Sharpshooter X; Blast la ignora; Unconcerned no se beneficia
 if(ranged&&upHas(D,B,'Duck And Cover')&&!noSuppU(D,S,defId)&&askDef('upDuck',['no','sup'],{txt:'Duck And Cover: ¿ganar 1 ficha de Supresión antes de aplicar Cobertura?',optl:{sup:'Ganar 1 Supresión',no:'No'}})==='sup'){B.tokens.suppression=(B.tokens.suppression||0)+1;ev.push({t:'suppress',unit:defId});ev.push({t:'upfx',unit:defId,up:'Duck And Cover',txt:'gana 1 Supresión'})}
 const blast=kws.includes('Blast')&&!hasK(D,B,/^Immune: Blast$/);
 if(ranged&&hits>0&&!blast&&!hasK(D,B,/^Unconcerned$/)){const dty=dB.type.trim(); // p.39-41: Creature/Heavy Trooper sin cobertura de barricadas; un Vehículo no puede estar oscurecido ni tener Cobertura por ello
  const Wc=/^(Creature|Heavy)/.test(dty)?{terrain:(po.W.terrain||[]).filter(t=>!t.barricade),blockers:po.W.blockers}:po.W;const cv=/Vehicle$/.test(dty)?{cover:'none'}:Los.coverOf(po.leader,po.dm,Wc);let val=cv.cover==='heavy'?2:cv.cover==='light'?1:0;if(/Trooper$/.test(dty)&&S.players[B.owner].bf==='a224'&&(req('./cardfx.js')||root.CardFx).trenchCover(D,S,B)){val=2;ev.push({t:'upfx',unit:defId,up:'Trench',txt:'cobertura pesada por ficha Trench'})}
  const cou=courOf(D,B);if(cou!==null&&cou!==undefined&&cou!==''&&cou!=='-'&&B.tokens.suppression>=cou+(B.cbonus||0)&&val<2)val++;
  if(S.cal){const CL=req('./calamity.js')||root.Calamity;const cb=CL?CL.coverBonus(D,S,atkId,defId):0;if(cb){val+=cb;ev.push({t:'cmdfx',card:'In the Clouds',unit:defId,txt:'Cobertura +'+cb+' (Flying Base)'})}}
  val+=(kwVal(bK,'Cover')||0);let cvRed=(kwVal(aK,'Sharpshooter')||0);if(A.tours&&(A.tours.comm||[]).includes('Urban Assault Experts')&&cv.cover&&cv.cover!=='none'){cvRed+=1;ev.push({t:'upfx',unit:atkId,up:'Urban Assault Experts',txt:'Sharpshooter 1 contra Cobertura por terreno'})}
  if(!/Vehicle$/.test(dty)&&(S.smoke||[]).length){const near=(sh,q)=>Geo.gap(sh,{t:'c',x:q.x,y:q.y,r:q.r||0.5})<=6.001;const used=new Set();
   if(/Trooper$/.test(dty))(S.smoke||[]).forEach((q,qi)=>{if(near(po.dm[0].shape,q)){used.add(qi)}});
   if(/Trooper$/.test(dA.type.trim()))(S.smoke||[]).forEach((q,qi)=>{if(near(po.leader.shape,q))used.add(qi)});
   if(used.size){val+=used.size;ev.push({t:'upfx',unit:defId,up:'Smoke',txt:'Cobertura +'+used.size+' por fichas de Humo'})}}
if(val>0&&tfx(B,'Rock Hound')){val+=1;ev.push({t:'upfx',unit:defId,up:'Rock Hound',txt:'Cobertura +1'})}
val=Math.max(0,Math.min(2,val)-cvRed); // p.12: los efectos que mejoran la Cobertura se resuelven antes que los que la reducen y el valor no pasa de 2 antes de reducir
  if(val>0&&hasK(D,A,/^Death From Above$/i)){const Tn=(typeof require!=='undefined')?require('./terrain.js'):root.Terrain;const hA=Math.max(0,...Tn.overlapHeights({terrain:S.terrain},po.leader.shape)),hD=Math.max(0,...Tn.overlapHeights({terrain:S.terrain},po.dm[0].shape));if(hA>0&&hA>hD){val=0;ev.push({t:'upfx',unit:atkId,up:'Death From Above',txt:'el defensor no puede usar Cobertura (el líder atacante está en terreno más alto)'})}}
  if(val>0&&(req('./cardcmd.js')||root.CardCmd).pincer(D,S,atkId,defId)){val=0;ev.push({t:'cmdfx',card:'Pincer Attack',unit:defId,txt:'el defensor no se beneficia de Cobertura'})}
  ev.push({t:'cover',cover:val===2?'heavy':val===1?'light':'none'});
  // Jink: al defender contra un ataque a distancia, antes de tirar la reserva de Cobertura, puede ganar 1 ficha de Jink (máx. 1); con ficha tira dados ROJOS en la reserva de Cobertura
  if(hasK(D,B,/^Jink$/)&&!(B.tokens.jink>0)&&askDef('jink',['use','no'],{txt:'Jink: ¿ganar 1 ficha de Jink antes de tirar la reserva de Cobertura? (dados rojos de Cobertura, pero no podrás atacar hasta el final de tu Activación)',optl:{use:'Ganar Jink',no:'No'}})==='use'){B.tokens.jink=1;ev.push({t:'kwtok',unit:defId,kw:'Jink',n:1,tok:'ficha de Jink'})}
  // Concussive: si el defensor tiene Cobertura al inicio de Roll Cover Pool, +1 resultado de impacto a la tirada de ataque
  if(val>0&&kws.includes('Concussive')){hits++;ev.push({t:'kwtok',unit:atkId,kw:'Concussive',n:1,tok:'+1 impacto (el defensor tiene Cobertura)'})}
  if(val>0){let n=hits,auto=0;if((hasK(D,B,/^Low Profile$/)||(upHas(D,B,'Lying in Wait')&&!B.order))&&n>=1){n--;auto=1}
   let cvCol=B.tokens.jink>0?'red':'white';const bl0=liveMinis(D,B);
   if(upHas(D,B,'Dug In')&&!(B.order&&!B.order.faceup)&&S.mission&&compInAllied(D,S,B))cvCol='red';
   if(cvCol==='white'&&B.tours&&(B.tours.comm||[]).includes('Strongpoint Expertise')&&S.mission&&compInAllied(D,S,B)){cvCol='red';ev.push({t:'upfx',unit:defId,up:'Strongpoint Expertise',txt:'dados rojos de Cobertura'})}
   if(cvCol==='white'&&n>0&&upReady(D,B,'Hit the Dirt')&&askDef('upHtD',['no','use'],{txt:'Hit the Dirt: ¿GASTAR la carta para tirar dados ROJOS en la reserva de Cobertura?',optl:{use:'Gastar y usar',no:'No'}})==='use'){upExhaust(B,'Hit the Dirt',true);cvCol='red';ev.push({t:'upfx',unit:defId,up:'Hit the Dirt',txt:'se gasta: Cobertura con dados rojos'})}
   let cp=n>0?Dice.rollPool(rnd,'def',Array(n).fill(cvCol)):[];
   if(tfx(B,'Rock Hound')&&cp.some(d=>d.face==='blank'||(val<2&&d.face==='surge'))&&askDef('rockHound',['use','no'],{txt:'Rock Hound: has sacado '+cp.map(d=>d.face).join(', ')+' en la reserva de Cobertura. ¿Relanzar hasta 2 dados?',optl:{use:'Relanzar hasta 2',no:'No'}},true)==='use'){let k=2;cp=cp.map(d=>{if(k>0&&(d.face==='blank'||(val<2&&d.face==='surge'))){k--;return Dice.rollDie(rnd,'def',d.color)}return d});ev.push({t:'upfx',unit:defId,up:'Rock Hound',txt:'relanza hasta 2 dados de Cobertura'})}
   const bl=cp.filter(d=>d.face==='block').length+(val===2?cp.filter(d=>d.face==='surge').length:0)+auto;const cancel=Math.min(hits,bl);hits-=cancel;ev.push({t:'coverCancel',n:cancel})}}
 // Dodge (High Velocity solo: no se puede esquivar)
 // p.34: "the defending player MAY spend any number of them" -> decide el defensor cuántas (por defecto, el máximo útil)
 {const PB=S.players[B.owner];if(PB.played!==null&&D.commands[PB.played].name==='Come and Prove It'&&/^Seventh Sister/.test(dB.name)&&B.order&&B.order.faceup){B.tokens.dodge=(B.tokens.dodge||0)+1;ev.push({t:'cmdfx',card:'Come and Prove It',unit:defId,txt:'gana 1 ficha de Esquiva al comenzar Aplicar Esquiva y Cobertura'})}}
 let dodged=0,dodgeSpentN=0;{const outm=hasK(D,B,/^Outmaneuver$/i);const dAl=clones(B,defId,'dodge');const dTot=(lockB?0:(B.tokens.dodge||0))+dAl.reduce((t,id)=>t+S.units[id].tokens.dodge,0);const maxD=(onlyHV||upHas(D,B,'Offensive Stance'))?0:Math.min(dTot,hits+(outm?crits:0));
  const maxAll=(onlyHV||upHas(D,B,'Offensive Stance'))?0:dTot; // p.35: puede gastar Dodge aunque no haya impactos que cancelar
  if(maxAll>0){const L=[];for(let k=maxD;k>=0;k--)L.push(String(k));for(let k=maxD+1;k<=maxAll;k++)L.push(String(k));let n=+askDef('dodge',L,{hits,crits,tokens:dTot});spend(B,defId,'dodge',n,dAl,'dsrc');dodgeSpentN=n;
   const nh=Math.min(n,hits);if(nh>0){hits-=nh;dodged+=nh;ev.push({t:'dodge',n:nh})}
   const nc=Math.min(n-nh,outm?crits:0);if(nc>0){crits-=nc;dodged+=nc;ev.push({t:'dodge',n:nc,outmaneuver:true})}}}
 if((dodged>0||dodgeSpentN>0)&&hasK(D,B,/^Nimble$/))B.tokens.dodge++;
 const blockSurge=dodged>0&&hasK(D,B,/^Block$/);
 // 6. modificar dados de ataque: Impact X (si el defensor tiene Armor), Primitive, Ram X, después Armor X
 if(ranged&&hits>0){const bm=liveMinis(D,B);for(const id in S.units){const V=S.units[id];if(V.owner!==B.owner||V.defeated||!V.deployed||!upReady(D,V,'Force Absorb'))continue; /* «an allied unit within Range 1 of this unit» sin «other»: la propia unidad defensora también (p.12) */if(!liveMinis(D,V).some(x=>bm.some(y=>Geo.gap(x.shape,y.shape)<=6.001)))continue;
   if(hits>0&&askDef('upFA'+id,['use','no'],{txt:'Force Absorb: ¿agotar la carta para anular 1 impacto contra la unidad aliada?',optl:{use:'Agotar y anular 1',no:'No'}})==='use'){upExhaust(V,'Force Absorb');if(annulCheck(id,'Force Absorb',false))ev.push({t:'upfx',unit:id,up:'Force Absorb',txt:'se agota, pero su efecto es cancelado'});else{hits--;ev.push({t:'upfx',unit:id,up:'Force Absorb',txt:'se agota: anula 1 impacto'})}}}}
 if(ranged&&hits+crits>0&&/Trooper$/.test(dB.type.trim())){const bm1=liveMinis(D,B);for(const id in S.units){const V=S.units[id];if(id===defId||V.owner!==B.owner||V.defeated||!V.deployed||!upReady(D,V,'Force Barrier'))continue;if(!liveMinis(D,V).some(x=>bm1.some(y=>Geo.gap(x.shape,y.shape)<=6.001)))continue;
   const L=['no'];if(hits>0)L.unshift('h'+Math.min(2,hits));if(crits>0)L.unshift('c1');const c=askDef('upFB'+id,L,{txt:'Force Barrier: ¿agotar la carta para anular 1 crítico o hasta 2 impactos? ('+hits+' impactos, '+crits+' críticos)',optl:{c1:'Anular 1 crítico',h1:'Anular 1 impacto',h2:'Anular 2 impactos',no:'No'}});
   if(c!=='no'){upExhaust(V,'Force Barrier');if(annulCheck(id,'Force Barrier',false))ev.push({t:'upfx',unit:id,up:'Force Barrier',txt:'se agota, pero su efecto es cancelado'});else{if(c==='c1')crits--;else hits-=+c.slice(1);ev.push({t:'upfx',unit:id,up:'Force Barrier',txt:'se agota: anula '+(c==='c1'?'1 crítico':c.slice(1)+' impacto(s)')})}}}}
 if(hits>0&&upReady(D,B,'Plo Koon (Squad Leader)')){const L=[];for(let k=Math.min(2,hits);k>=0;k--)L.push(String(k));const n=+askDef('upPlo',L,{txt:'Plo Koon: ¿agotar la carta para anular impactos? ('+hits+' impacto(s))',optl:{0:'No usar',1:'Anular 1',2:'Anular 2'}});if(n>0){upExhaust(B,'Plo Koon (Squad Leader)');hits-=n;ev.push({t:'upfx',unit:defId,up:'Plo Koon',txt:'se agota: anula '+n+' impacto(s)'})}}
 const armor=kwVal(bK,'Armor');
 const ramX=kwVal(kws,'Ram');if(ramX!==null){const cu=S.cur&&S.cur.uid===atkId?S.cur:null;const notched=/Vehicle$/.test(dA.type.trim());
  if(cu&&((notched&&cu.fullMove)||(!notched&&cu.moved))){const n=Math.min(ramX||99,hits);hits-=n;crits+=n}}
 {const ix=kwVal(kws,'Ion');if(ix&&shActive(D,B)>0){const n=Math.min(ix,hits+crits,B.sh);B.sh-=n;ev.push({t:'ionShield',n})}}
 let wpX=0;for(const k of bK){const m=/^Weak Point(?: (\d+))?: (.+)$/.exec(k);if(!m)continue;const arcs=m[2].split(/,\s*/);const bl=B.minis.findIndex(x=>!x.dead);if(bl<0)continue;const bm=po.dm&&liveMinis(D,B)[0];
  if(bm&&arcs.some(ar=>inArc(bm,[{shape:po.leader.shape}],ar,B.minis[bl].ang)))wpX+=m[1]?+m[1]:1}
 if(armor!==null){const imp=Math.min((kwVal(kws,'Impact')||0)+wpX,hits);hits-=imp;crits+=imp;
  if(kws.includes('Primitive')){hits+=crits;crits=0}
  const cut=armor?Math.min(armor,hits):hits;hits-=cut;ev.push({t:'armor',cut,impact:imp})}
// Backup (p.31): Trooper defensor de rango Commander/Operative, ataque a distancia cuyo líder atacante no está a Range 2: si está a media distancia y con LOS
// del líder de una unidad aliada Corps Trooper no Suprimida (ni Incognito), puede anular hasta 2 impactos.
 const motV=CC_.motActive(D,S,B.owner)&&/^Darth Vader$/.test(dB.name),motT=CC_.motActive(D,S,B.owner)&&/^Grand Moff Tarkin$/.test(dB.name);
 if(ranged&&hits>0&&!(hasK(D,B,/^Guardian/i)&&!motV&&S.players[B.owner].armyAff!=='Clan Wren')&&!hasK(D,B,/^We.re Not Regs$/i)&&!(S.players[B.owner].played!==null&&D.commands[S.players[B.owner].played].name==='Reckless Diversion'&&B.order&&B.order.faceup&&/Trooper$/.test(dB.type.trim()))&&/Trooper$/.test(dB.type.trim())&&['Commander','Operative'].includes(B.rank||dB.rank)&&(po.gapLeader>12.001||motT)){
  const bl=liveMinis(D,B)[0];let prov=null;
  for(const id in S.units){const V=S.units[id];if(id===defId||V.owner!==B.owner||V.defeated||!V.deployed||tfx(V,'Compromised'))continue;const dv=D.units[V.def];if(motT&&po.gapLeader<=12.001&&!/^Darth Vader$/.test(dv.name))continue;
   {const nmB=(dB.name||'').toLowerCase(),tB=dB.type.trim().toLowerCase();const ret=ukw(D,V).some(k=>{const m_=/^Retinue:\s*(.+)$/i.exec(k);if(!m_)return false;const x_=m_[1].trim().toLowerCase();return nmB===x_||nmB.includes(x_)||tB===x_||tB.endsWith(' '+x_)})||(V.stl===defId&&upHas(D,B,'Strike Team Leader'))||ukw(D,B).some(k=>{const m_=/^Entourage:\s*(.+)$/i.exec(k);if(!m_)return false;const x_=m_[1].trim().toLowerCase(),nV=(dv.name||'').toLowerCase();return nV===x_||nV.includes(x_)}); // FAQ Entourage: la unidad especificada ignora el requisito de Corps para dar Backup a la unidad con Entourage
   if(!/Trooper$/.test(dv.type.trim())||((V.rank||dv.rank)!=='Corps'&&!ret&&!hasK(D,V,/^Guardian/i)))continue}if(hasK(D,V,/^Incognito$/)&&!V.incogLost)continue;
   const vc=courOf(D,V);if(vc!==null&&vc!==undefined&&vc!==''&&vc!=='-'&&V.tokens.suppression>=vc+(V.cbonus||0))continue;
   const vl=liveMinis(D,V)[0];if(!vl||!bl)continue;if(Geo.gap(bl.shape,vl.shape)<=Geo.HALF+0.001&&Los.hasLOS(bl,vl,po.W)){prov=id;break}}
  if(prov){const n=Math.min(2,hits);hits-=n;ev.push({t:'backup',unit:defId,by:prov,n})}}
// Guardian X (ataque a distancia): cada Guardian disponible cancela hasta X impactos y tira un dado de defensa por cada uno
 let pierce=kwVal(kws,'Pierce')||0;if(po.melee&&aK.includes('Duelist')&&aimSpent-mkSpent>0)pierce+=1;
 {const lx=kwVal(kws,'Lethal');if(lx!==null&&A.tokens.aim>0&&!lockA&&!upHas(D,A,'Defensive Stance')){const n=Math.min(lx||1,A.tokens.aim);A.tokens.aim-=n;lethSpent+=n;pierce+=n;ev.push({t:'lethal',n})}}
 if(!makashi&&hasK(D,B,/^Impervious$/))pierce=Math.max(0,pierce-1);
 if(!makashi&&(hasK(D,B,/^Immune: Pierce$/)||(po.melee&&bK.includes('Duelist')&&dodgeSpentN>0)||(po.melee&&hasK(D,B,/^Immune: Melee Pierce/))))pierce=0;
 const amStart=liveMinis(D,A).slice(); // minis atacantes al empezar la resolución: Deflect/Guardian simultáneos no anulan la LOS del ataque
 let guardWounds=0;
 if((ranged||po.melee)&&(hits>0||crits>0)&&opts.guardian!==false){for(const g of guardians(D,S,defId,po,!ranged)){const G=S.units[g.id],dG=D.units[G.def];const protUp=crits>0&&upReady(D,G,'Protector'),prot=protUp||(crits>0&&g.div); // Protector: con Guardian X puede cancelar resultados de crítico como si fueran impactos (agota la carta)
  if(hits<=0&&!prot)continue;const mxG=Math.min(g.x,hits+(prot?crits:0));if(!mxG)continue;let n,cc=0;
  if(prot){const LG=[],optl={};for(let t=mxG;t>=0;t--)for(let c=Math.min(t,crits);c>=0;c--){const h=t-c;if(h>hits)continue;const k=h+':'+c;LG.push(k);optl[k]=t===0?'No cancelar nada':'Cancelar '+h+' impacto(s)'+(c?' y '+c+' crítico(s)'+(g.div?' (Divine Influence)':' (agota Protector)'):'')}
   const ch=askDef('guard'+g.id+'_',LG,{hits,crits,guardian:g.id,optl,txt:'Guardian X con Protector: elige cuántos impactos y críticos cancelar (máx. '+mxG+')'});const [h_,c_]=ch.split(':').map(Number);n=h_+c_;cc=c_;if(cc>0){if(g.div)ev.push({t:'upfx',unit:g.id,up:'Divine Influence',txt:'C-3PO: cancela '+cc+' crítico(s) como impactos'});else{upExhaust(G,'Protector');ev.push({t:'upfx',unit:g.id,up:'Protector',txt:'se agota: cancela '+cc+' crítico(s) como impactos'})}}hits-=h_;crits-=cc}
  else{const LG=[];for(let k=mxG;k>=0;k--)LG.push(String(k));n=+askDef('guard'+g.id+'_',LG,{hits,crits,guardian:g.id});if(!n)continue;hits-=n}
  if(!n)continue;
  const gcol=((G.defCol||dG.defense)==='red'||(req('./cardcmd.js')||root.CardCmd).smsPair(D,S,g.id))?'red':'white';const gd=Dice.rollPool(rnd,'def',Array(n).fill(gcol));const gK=ukw(D,G);
  if(hasK(D,G,/^Soresu Mastery$/i)&&(G.tokens.dodge||0)>0&&askDef('soresuG'+g.id+'_',['no','reroll'],{txt:'Soresu Mastery (Guardian X): has sacado '+gd.map(d=>d.face).join(', ')+'. ¿Gastar 1 Dodge y relanzar todos los dados de Guardian antes de convertir surges? (una sola vez)',optl:{reroll:'Gastar 1 Dodge y relanzar',no:'No'},guardian:g.id})==='reroll'){G.tokens.dodge--;Dice.rollPool(rnd,'def',Array(n).fill(gcol)).forEach((d,i)=>{gd[i]=d});ev.push({t:'upfx',unit:g.id,up:'Soresu Mastery',txt:'gasta 1 Dodge y relanza todos los dados de Guardian X antes de convertir surges'})}
  /* FAQ Soresu Mastery (Additionally) */ const defl=gK.includes('Deflect')&&!onlyHV,immDeflG=hasK(D,A,/^Immune: Deflect$/)||kws.includes('Immune: Deflect');
  if(defl&&!immDeflG&&gd.some(d=>d.face==='surge')){ev.push({t:'deflect',unit:g.id});if(woundUnit(D,A,1,ev,atkId,askAtk,'d')){A.minis.forEach(m=>{})}}
  let st=G.tokens.surge;gd.forEach(d=>{if(d.face==='surge'){if(dG.surge_def==='block'||defl)d.face='block';else if(st>0){d.face='block';st--;G.tokens.surge--}else d.face='blank'}});
  if(pierce>0&&(makashi||!(hasK(D,G,/^Immune: Pierce$/)||(po.melee&&hasK(D,G,/^Immune: Melee Pierce/))))){const nbG=gd.filter(d=>d.face==='block').length,mxp=Math.min(pierce,nbG);if(mxp>0){const LP=[];for(let k=mxp;k>=0;k--)LP.push(String(k));const kP=+askAtk('gpierce'+g.id+'_',LP,{pierce,blocks:nbG,guardian:g.id,txt:'Pierce X: ¿cuántos bloqueos de los dados de Guardian X cancelas? (el resto de Pierce sigue disponible contra el defensor)'});if(kP>0){let q=kP;gd.forEach(d=>{if(q>0&&d.face==='block'){d.face='blank';q--}});pierce-=kP;ev.push({t:'gpierce',unit:g.id,n:kP})}}}
  if(!upHas(D,G,'Boil')){const C_=req('./cardcmd.js')||root.CardCmd;if(!(C_&&C_.noSupp&&C_.noSupp(D,S,g.id))){G.tokens.suppression=(G.tokens.suppression||0)+1;ev.push({t:'suppress',unit:g.id})}}else ev.push({t:'upfx',unit:g.id,up:'Boil',txt:'no gana Supresión por usar Guardian X'});G.tokens.standby=0;const bl=gd.filter(d=>d.face==='blank').length;
  ev.push({t:'guardian',unit:g.id,n,dice:gd.map(d=>d.face),wounds:bl});
  {const PN=S.players[G.owner];if(PN&&PN.played!==null&&PN.played!==undefined&&D.commands[PN.played]&&D.commands[PN.played].name==='No One Threatens Our Family'&&(G.aff||dG.aff)==='Clan Wren'){ // «when an allied [Clan Wren] unit uses Guardian X this Round, after the effect is resolved, choose an allied [Clan Wren] unit within Range 1 of that unit. The chosen unit gains 1 Aim token»
   const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];if(id===g.id||!V||V.token||V.owner!==G.owner||V.defeated||!V.deployed||(V.aff||D.units[V.def].aff)!=='Clan Wren')return false;return liveMinis(D,G).some(x=>liveMinis(D,V).some(y=>Geo.gap(x.shape,y.shape)<=6.001))});
   if(cand.length){const optl={};cand.forEach(id=>{optl[id]=D.units[S.units[id].def].name});const pick=cand.length>1?askDef('nootf'+g.id,cand,{txt:'No One Threatens Our Family: elige una unidad [Clan Wren] aliada a Range 1 que gana 1 Aim',optl},false):cand[0];S.units[pick].tokens.aim=(S.units[pick].tokens.aim||0)+1;ev.push({t:'cmdfx',card:'No One Threatens Our Family',unit:pick,txt:'gana 1 ficha de Aim (tras usar Guardian)'})}}}
  if(bl>0)woundUnit(D,G,bl,ev,g.id,askDef,'g'+g.id)}}
 // Shielded X: el defensor puede voltear fichas de Escudo activas para cancelar impactos/críticos (a distancia). Auto: las usa todas las que hagan falta
 if((ranged||(po.melee&&upHas(D,B,'Vibrosword')))&&!B.wheel&&shActive(D,B)>0&&hits+crits>0){const mxS=Math.min(B.sh,hits+crits);const LS=[];for(let k=mxS;k>=0;k--)LS.push(String(k));const n=+askDef('shield',LS,{hits,crits,tokens:B.sh});if(n>0){let cc=Math.min(crits,n);if(crits>0&&hits>0&&n<hits+crits){const LC=[],optc={};for(let c=Math.min(crits,n);c>=Math.max(0,n-hits);c--){const k='c'+c;LC.push(k);optc[k]=c+' crítico(s) y '+(n-c)+' impacto(s)'}if(LC.length>1){const pc=askDef('shieldsplit',LC,{hits,crits,n,optl:optc,txt:'Shielded X: cancelas '+n+' resultado(s); ¿cuántos son críticos?'});cc=+String(pc).slice(1)}}crits-=cc;hits-=Math.min(hits,n-cc);B.sh-=n;B.shUsed=true;ev.push({t:'shield',unit:defId,n})}}
 // Lethal X: Aim restantes dan Pierce 1 cada uno
 // 7. defensa
 const defCol=((B.defCol||dB.defense)==='red'||(req('./cardcmd.js')||root.CardCmd).smsPair(D,S,defId))?'red':'white';let blocks=0;
 if(hits+crits>0&&dB.defense!=='none'&&dB.defense){let nd=hits+crits;const ds=kwVal(bK,'Danger Sense');if(ds!==null)nd+=Math.min(ds||99,B.tokens.suppression);
  const dcols=Array(nd).fill(defCol);if(po.melee||isEngaged(D,S,B)){const eng=Object.keys(S.units).some(id=>{const V=S.units[id];return V.owner!==B.owner&&!V.defeated&&V.deployed&&upHas(D,V,'Despair')&&liveMinis(D,V).some(x=>liveMinis(D,B).some(y=>Geo.inContact(x.shape,y.shape)))});if(eng){const i=dcols.indexOf('red');if(i>=0){dcols[i]='white';ev.push({t:'upfx',unit:defId,up:'Despair',txt:'empeora 1 dado de defensa'})}}}if(ranged&&upHas(D,B,'Superior Equipment')){let k=2;for(let i=0;i<dcols.length&&k>0;i++)if(dcols[i]==='white'){dcols[i]='red';k--}if(k<2)ev.push({t:'upfx',unit:defId,up:'Superior Equipment',txt:'mejora '+(2-k)+' dado(s) de defensa'})}
  {const PB=S.players[B.owner];if(PB.played!==null&&D.commands[PB.played].name==='Come and Prove It'&&/^(Fifth Brother|Seventh Sister)/.test(dB.name)){dcols.push(defCol);ev.push({t:'cmdfx',card:'Come and Prove It',unit:defId,txt:'tira 1 dado de defensa adicional'})}}
  {const PB=S.players[B.owner];if(PB.played!==null&&D.commands[PB.played].name==='Full of Surprises'&&dB.name==='Luke Skywalker'){const n=Math.max(0,(B.courDash?0:(+cbase(D,B)||0)+(B.cbonus||0))-(B.tokens.suppression||0));for(let i=0;i<n;i++)dcols.push('white');if(n)ev.push({t:'cmdfx',card:'Full of Surprises',unit:defId,txt:'tira '+n+' dado(s) blanco(s) de defensa adicionales'})}}
  if(hasK(D,B,/^Vaapad Mastery$/i)&&woundsOn(B)>0){const nv=Math.min(3,woundsOn(B));const vc=(req('./cardcmd.js')||root.CardCmd).vaapadRed(D,S,defId)?'red':'white';for(let i=0;i<nv;i++)dcols.push(vc);ev.push({t:'kwtok',unit:defId,kw:'Vaapad Mastery',n:nv,tok:'dados blancos de defensa'})}
  let ddice=Dice.rollPool(rnd,'def',dcols);
  if(tfx(B,'Down on Their Luck')){const ib=ddice.findIndex(d=>d.face==='block');if(ib>=0){ddice[ib]=Dice.rollDie(rnd,'def',ddice[ib].color);ev.push({t:'upfx',unit:defId,up:'Down on Their Luck',txt:'debe relanzar 1 resultado de bloqueo'})}}
  let clairD=false;if(upReady(D,B,'Clairvoyance')&&askDef('upClairD',['no','use'],{txt:'Clairvoyance: has sacado '+ddice.map(d=>d.face).join(', ')+'. ¿Gastar la carta para relanzar TODOS tus dados de defensa? (después no puedes modificar más la tirada)',optl:{use:'Gastar y relanzar todos',no:'No'}})==='use'){upExhaust(B,'Clairvoyance',true);ddice=Dice.rollPool(rnd,'def',dcols);clairD=true;ev.push({t:'upfx',unit:defId,up:'Clairvoyance',txt:'se gasta: relanza todos los dados de defensa'})}
  if(!clairD&&ranged&&upReady(D,B,'Obi-Wan Kenobi')&&askDef('upObi',['no','reroll'],{txt:'Obi-Wan Kenobi: has sacado '+ddice.map(d=>d.face).join(', ')+'. ¿Agotar la carta para relanzar TODOS los dados de defensa?',optl:{reroll:'Agotar y relanzar',no:'No'}})==='reroll'){upExhaust(B,'Obi-Wan Kenobi');ddice=Dice.rollPool(rnd,'def',dcols);ev.push({t:'upfx',unit:defId,up:'Obi-Wan Kenobi',txt:'se agota: relanza la defensa'})}
  if(!clairD&&ranged&&hasK(D,B,/^Soresu Mastery$/i)&&askDef('soresu',['no','reroll'],{txt:'Soresu Mastery: has sacado '+ddice.map(d=>d.face).join(', ')+'. ¿Relanzar TODOS los dados de defensa? (una sola vez)',optl:{reroll:'Relanzar todos',no:'No'}})==='reroll'){ddice=Dice.rollPool(rnd,'def',dcols);ev.push({t:'upfx',unit:defId,up:'Soresu Mastery',txt:'relanza todos los dados de defensa'})}
  const ul=clairD?null:kwVal(bK,'Uncanny Luck');if(ul!==null){let n=ul||1;const surgeBad=!(dSur==='block'||blockSurge||bK.includes('Deflect'))&&!(B.tokens.surge||0); /* Reroll Defense Dice: hasta X dados de cualquier cara; el defensor relanza primero los blancos y luego las Surge que no pueden convertirse */ for(const pass of ['blank','surge']){if(pass==='surge'&&!surgeBad)break;ddice.forEach((d,i)=>{if(n>0&&d.face===pass){ddice[i]=Dice.rollDie(rnd,'def',d.color);n--}})}}
  const deflB=ranged&&(bK.includes('Deflect')||B.handDefl)&&!onlyHV,immDefl=hasK(D,A,/^Immune: Deflect$/)||kws.includes('Immune: Deflect');
  if(deflB&&!immDefl&&ddice.some(d=>d.face==='surge')&&!A.defeated){ev.push({t:'deflect',unit:defId});woundUnit(D,A,hasK(D,B,/^Shien Mastery$/i)?ddice.filter(d=>d.face==='surge').length:1,ev,atkId,askAtk,'s')}
  const bsAl=clones(B,defId,'surge');let surgeT=(lockB?0:(B.tokens.surge||0))+bsAl.reduce((t,id)=>t+S.units[id].tokens.surge,0); // p.34 paso 4: "may spend any number of Surge tokens" -> decide el defensor
  if(!(dSur==='block'||blockSurge||deflB)){const mx=Math.min(surgeT,ddice.filter(d=>d.face==='surge').length);
   if(mx>0){const L=[];for(let k=mx;k>=0;k--)L.push(String(k));surgeT=+askDef('dsurge',L,{dice:ddice.map(d=>d.color[0]+':'+d.face),tokens:surgeT,hits,crits});spend(B,defId,'surge',surgeT,bsAl,'dssrc')}else surgeT=0}else surgeT=0;
  ddice.forEach(d=>{if(d.face==='surge'){if(dSur==='block'||blockSurge||deflB)d.face='block';else if(surgeT>0){d.face='block';surgeT--}}});
  blocks=ddice.filter(d=>d.face==='block').length;ev.push({t:'defense',dice:ddice.map(d=>d.face),col:ddice.map(d=>d.color)})}
 if(pierce)blocks=Math.max(0,blocks-pierce);
 let wounds=Math.max(0,hits+crits-blocks)+(sniperCancel&&sniperCrit>0?1:0);
 ev.push({t:'atkSum',atk:atkId,def:defId,hits,crits,blocks,pierce:pierce||0,wounds,ranged:!!ranged});
 if(wounds>1&&!po.melee&&upReady(D,B,'Katarn Pattern Armor')&&askDef('upKat',['use','no'],{txt:'Katarn Pattern Armor: vas a sufrir '+wounds+' Heridas. ¿GASTAR la carta para sufrir solo 1?',optl:{use:'Gastar: sufrir 1',no:'No'}})==='use'){upExhaust(B,'Katarn Pattern Armor',true);ev.push({t:'upfx',unit:defId,up:'Katarn Pattern Armor',txt:'se gasta: '+wounds+' Heridas pasan a 1'});wounds=1}if(wounds>0&&A.owner!==B.owner&&upReady(D,B,'Emergency Stims')){const mx=Math.min(2,wounds);const o_=mx===2?['2','1','no']:['1','no'];const r_=askDef('upStim',o_,{txt:'Emergency Stims: vas a sufrir '+wounds+' Heridas. ¿AGOTAR la carta para aplazar hasta 2 al final de tu próxima Activación?',optl:{'2':'Aplazar 2','1':'Aplazar 1',no:'No'}});if(r_!=='no'){const n_=+r_;upExhaust(B,'Emergency Stims');B.stims=(B.stims||0)+n_;if(S.cur&&S.cur.uid===defId)B.stimsWait=true;wounds-=n_;ev.push({t:'upfx',unit:defId,up:'Emergency Stims',txt:'se agota: aplaza '+n_+' Herida'+(n_>1?'s':'')})}}ev.push({t:'result',hits,crits,blocks,wounds});
 // asignar heridas: minis no líder primero (con más heridas antes); el líder solo si es la última
 // p.35: en un ataque a distancia, si el atacante solo tiene LOS a parte de las miniaturas, las Heridas no pueden superar el umbral total de las que están en LOS
 if(ranged&&wounds>0){const am=amStart;let cap=0;for(const m of liveMinis(D,B)){if(am.some(x=>Los.hasLOS(x,m,po.W))){const i=+m.id.split(':')[1];cap+=(dB.w||1)}} /* p.35: «Wound threshold» total de las miniaturas en LOS (lectura literal, decidida por el usuario) */if(wounds>cap){ev.push({t:'losCap',unit:defId,from:wounds,to:cap});wounds=cap}}
 let rem=wounds;const w=dB.w||1;const order=B.minis.map((m,i)=>i).filter(i=>!B.minis[i].dead);
 // p.35: el jugador defensor elige la miniatura (la más herida primero; el líder solo si es la única). La elección solo importa entre tipos de miniatura
 // distintos (básicas / añadidas por cada mejora): opts.casualty = orden de tipos; si hay elección real y se pide (askCasualty), se devuelve 'ask' sin aplicar.
 // p.35: el jugador defensor elige la miniatura a la que asigna cada Herida: obligatoriamente la que tenga más Heridas asignadas; si hay empate elige él (un Noncombatant solo si ninguna otra tiene tantas Heridas);
 // el líder solo si es la única miniatura. Cada elección real (>=2 candidatas) se pregunta al jugador.
 let lastDead=-1;let step=0;const dead0B=B.minis.filter(m=>m.dead).length;while(rem>0){const pool=woundOptions(D,B);if(!pool.length)break;
  let i=pool[0];
  if(pool.length>1){const optl={};pool.forEach(j=>{optl[j]=optLabel(B,j)});
   i=+askDef('wd'+(step++),pool.map(String),{txt:'Asigna una Herida: elige la miniatura de '+dB.name,optl})}
  const m=B.minis[i],wt=wThr(D,B,i);const take=B.minis.some(x=>x.cp&&!x.dead)?Math.min(1,rem):Math.min(wt-(m.wounds||0),rem);if(take<=0){rem=0;break}m.wounds=(m.wounds||0)+take;rem-=take;if(m.wounds>=wt&&!upHas(D,B,'Focused on the Kill')){m.dead=true;B.lastDown={x:m.x,y:m.y,ang:m.ang};lastDead=i;ev.push({t:'down',unit:defId,mini:i})}}
 yodaReady(D,B,defId,ev,dead0B);
 if(B.minis.every(m=>m.dead)&&B.tours&&(B.tours.comm||[]).includes('Sterner Stuff')&&wounds>0){const T_=B.tours,rd=S.round||0,hi=T_.high==='Implacable';if(hi?T_.used.ss!==rd:T_.used.ss===undefined){T_.used.ss=hi?rd:true;const r_=Dice.rollDie(rnd,'atk','black').face;ev.push({t:'upfx',unit:defId,up:'Sterner Stuff',txt:'dado negro: '+r_});if(r_==='crit'||r_==='surge'){let li=lastDead>=0?lastDead:0;B.minis[li].dead=false;B.minis[li].wounds=Math.max(0,wThr(D,B,li)-1);ev.push({t:'upfx',unit:defId,up:'Sterner Stuff',txt:'sobrevive con 1 Herida'})}}}
 if(B.minis.every(m=>m.dead)){B.defeated=true;B.order=null;ev.push({t:'defeated',unit:defId});if((B.tokens.bounty||0)>0&&upHas(D,A,'I Make the Rules Now')&&(A.baneSpent||[]).length){A.baneT=(A.baneT||[]).concat(A.baneSpent);A.baneSpent=[];ev.push({t:'upfx',unit:atkId,up:'I Make the Rules Now',txt:'derrota a una unidad con Bounty: recupera sus fichas Bane gastadas'})}if((B.tokens.bounty||0)>0&&upHas(D,A,'Mechanical Carnage')){A.mcAdv=(A.mcAdv||0)+1;ev.push({t:'upfx',unit:atkId,up:'Mechanical Carnage',txt:'derrota a una unidad con Bounty: +1 Advantage en la carta'})}if((B.tokens.bounty||0)>0&&hasK(D,A,/^Bounty$/i)&&S.vp){S.vp[A.owner]+=1;ev.push({t:'vp',p:A.owner,n:1,why:'Bounty'})}}
 else{if(replaceLeader(B))ev.push({t:'newLeader',unit:defId});
  if(wounds>0){const px=kwVal(kws,'Poison');if(px!==null&&/Trooper$/.test(dB.type.trim())&&!/Droid/.test(dB.type))B.tokens.poison=(B.tokens.poison||0)+(px||1);
   const ix=kwVal(kws,'Ion');if(ix!==null&&(/Vehicle$/.test(dB.type.trim())||/Droid/.test(dB.type)))B.tokens.ion=(B.tokens.ion||0)+(ix||1);
   const mx=kwVal(kws,'Immobilize');if(mx!==null)B.tokens.immobilize=(B.tokens.immobilize||0)+(mx||1)
   if(kws.includes('Tow Cable')&&/Vehicle$/.test(dB.type.trim())){const li=B.minis.findIndex(m=>!m.dead),bk=Geo.baseKey(dB),a0=B.minis[li].ang||0,okd=[];
    for(const d of [0,-90,-60,-30,30,60,90]){const ang=a0+d*Math.PI/180;const sh=B.minis.map(m=>m.dead?null:Geo.baseShape(bk,m.x,m.y,ang));let ok=true;
     for(const id in S.units){if(id===defId)continue;const o=S.units[id];if(!o.deployed||o.defeated)continue;for(const m of o.minis){if(m.dead)continue;const os=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);if(sh.some(x=>x&&Geo.overlap(x,os)))ok=false}}
     if(ok||d===0)okd.push(d)}
    const optl={};okd.forEach(d=>{optl[d]=d===0?'No girar':(d>0?'+':'')+d+'°'});
    const dd=+askDef('towPivot',okd.map(String),{txt:'Tow Cable: haz un Pivot con '+dB.name+' (hasta 90°)',optl},true);
    if(dd){B.minis.forEach(m=>{if(!m.dead)m.ang=(m.ang||0)+dd*Math.PI/180});ev.push({t:'pivot',uid:defId,repos:false})}
    B.tokens.immobilize=(B.tokens.immobilize||0)+1;ev.push({t:'upfx',unit:defId,up:'Tow Cable',txt:'Pivot y gana 1 Immobilize'})}
   }
  const ctGar=S.players[B.owner]&&S.players[B.owner].bf==='custclone'&&CFX().ctHas(S,B.owner,'Garrison')&&wounds===0&&S.mission&&(B.minis.every(m=>m.dead||Mission.inAllied(S,B.owner,m.x,m.y))||Mission.contestingPoi(D,S,defId)); // Garrison: sin Heridas y en Territorio aliado / contestando un POI => sin Supresión
  if(ranged&&rolledHit&&!ctGar&&!(upHas(D,B,'Boil')&&wounds===0)&&!(hasK(D,B,/^Shien Mastery$/i)&&wounds===0)&&dB.courage!=='-'&&dB.courage!==null&&!enraged(D,B)&&!/Vehicle$/.test(dB.type.trim())&&!(()=>{const C_=req('./cardcmd.js')||root.CardCmd;return C_&&C_.noSupp&&C_.noSupp(D,S,defId)})()){let n=1;if(kws.includes('Suppressive'))n++;if(kws.includes('Overwhelm')&&aimSpent-mkSpent>0)n++;
   for(let i=0;i<n;i++){B.tokens.suppression++;B.tokens.standby=0;ev.push({t:'suppress',unit:defId})}}}
 if(kws.includes('Scatter')&&!B.defeated&&/Trooper$/.test(dB.type.trim())&&dB.size==='small'&&B.minis.filter(m=>!m.dead).length>1)ev.push({t:'scatterOk',unit:defId});
 if(wounds>0&&!B.defeated&&upHas(D,B,'Anger')){B.tokens.aim=(B.tokens.aim||0)+1;ev.push({t:'upfx',unit:defId,up:'Anger',txt:'gana 1 Aim'})}
 if(ranged&&!A.defeated){const am2=liveMinis(D,A);for(const id in S.units){const V=S.units[id];if(id===defId||V.owner!==B.owner||V.defeated||!V.deployed||!upHas(D,V,'Terror')||isEngaged(D,S,V))continue;const vm=liveMinis(D,V);if(vm.some(x=>am2.some(y=>Geo.gap(x.shape,y.shape)<=12.001))&&am2.some(m=>Los.hasLOS(vm[0],m,po.W))){const s0_=A.tokens.suppression||0;CFX().addSupp(D,S,atkId,1,ev);if((A.tokens.suppression||0)>s0_)ev.push({t:'upfx',unit:atkId,up:'Terror',txt:'gana 1 Supresión'})}}}
 if(po.melee&&hasK(D,B,/^Djem So Mastery$/i)&&!A.defeated&&dice.some(d=>d.face==='blank')){woundUnit(D,A,1,ev,defId,askAtk,'j');ev.push({t:'upfx',unit:defId,up:'Djem So Mastery',txt:'el atacante sufre 1 Herida (la tirada de ataque tenía Blank)'})}
 return {events:ev,wounds,ranged,aimSpent:aimSpent+lethSpent,dodgeSpent:dodgeSpentN}}
// ¿puede la unidad con Standby (eid) reaccionar a la unidad xid? (<= Range 2 y LOS de cualquier miniatura)
function standbyOk(D,S,eid,xid,gapMax,noLos){gapMax=gapMax||(ukw(D,S.units[eid]).includes('Sentinel')?18.001:12.001);const E=S.units[eid],X=S.units[xid];const W={terrain:S.terrain,blockers:[]};
 for(const id in S.units){const o=S.units[id];if(!o.deployed||o.defeated)continue;if(/Ground Vehicle$/.test(D.units[o.def].type.trim())||hasK(D,o,/^Hover: Ground$/i))W.blockers.push(...liveMinis(D,o).map(m=>({...m,h:undefined})))}
 const em=liveMinis(D,E),xm=liveMinis(D,X);for(const a of em)for(const b of xm)if(Geo.gap(a.shape,b.shape)<=gapMax&&(noLos||Los.hasLOS(a,b,W)))return true;return false}
// Si cae el líder (miniatura 0) y quedan otras, otra miniatura (la más cercana) lo sustituye ocupando su posición
function replaceLeader(U){if(!U.minis[0].dead||U.minis.every(m=>m.dead))return false;const L=U.minis[0];let k=-1,bd=1e9;
 const anyNn=U.minis.some((m,i)=>i>0&&!m.dead&&!m.cp&&!m.nc);U.minis.forEach((m,i)=>{if(i===0||m.dead||m.cp||(anyNn&&m.nc))return;const d=Math.hypot(m.x-L.x,m.y-L.y);if(d<bd){bd=d;k=i}});if(k<0)return false;
 const nm=U.minis[k];U.minis[k]=L;U.minis[0]=nm;return true} // el jugador elige el nuevo líder (decisión newLeader); la miniatura elegida conserva su posición
// Elección automática de armas (la mejor por miniatura): usada por la IA y por el ataque gratuito de Standby
function autoChoices(D,S,uid,tid,ls,ov){const po=poolOptions(D,S,uid,tid,ls,ov);if(!po.ok)return null;const def=D.units[S.units[uid].def];const ch=[];
 const ars=kwVal(ukw(D,S.units[uid]),'Arsenal')||1; // Arsenal X: cada miniatura aporta hasta X armas
 const W=weaponsOf(D,S.units[uid]),used={};for(const el of po.eligible){const sc=w=>{const d=W[w].dice||{};return (d.red||0)*3+(d.black||0)*2+(d.white||0)};el.weapons.filter(w=>!(W[w].one&&used[w])).sort((a,b)=>sc(b)-sc(a)).slice(0,ars).forEach(w=>{if(W[w].one)used[w]=1;ch.push({mini:el.mini,weapon:w})})}
 return ch.length?ch:null}

// Variantes legales de elección de armas (Paso 2, p.32: cada miniatura elegible PUEDE elegir hasta 1 arma; no está obligada a la más fuerte)
function weaponVariants(D,S,uid,tid,ls,ov){const po=poolOptions(D,S,uid,tid,ls,ov);if(!po.ok)return [];const W=weaponsOf(D,S.units[uid]);const out=[];const seen=new Set();
 const dsc=w=>{const d=W[w].dice||{};return (d.red||0)*3+(d.black||0)*2+(d.white||0)};
 const ksc=w=>dsc(w)+1.6*((W[w].kw||[]).length);
 const mk=(lbl,pickf)=>{const ch=[],used={};for(const el of po.eligible){const ws=el.weapons.filter(w=>!(W[w].one&&used[w]));const w=pickf(ws,el);if(w!==null&&w!==undefined){if(W[w].one)used[w]=1;ch.push({mini:el.mini,weapon:w})}}
  if(!ch.length)return;const k=JSON.stringify(ch);if(seen.has(k))return;seen.add(k);out.push({lbl,choices:ch})};
 mk('max',ws=>ws.slice().sort((a,b)=>dsc(b)-dsc(a))[0]);
 mk('kw',ws=>ws.slice().sort((a,b)=>ksc(b)-ksc(a))[0]);
 mk('save',ws=>{const f=ws.filter(w=>!(W[w].one||W[w].ex));return f.length?f.sort((a,b)=>dsc(b)-dsc(a))[0]:null});
 mk('alt',ws=>{const o=ws.slice().sort((a,b)=>dsc(b)-dsc(a));return o.length>1?o[1]:o[0]});
 mk('half',(ws,el)=>po.eligible.indexOf(el)%2===0?ws.slice().sort((a,b)=>dsc(b)-dsc(a))[0]:null);
 return out}
const API={yodaReady,weaponVariants,tfx,tfxL,courOf,gauntMove,guardians,inArc,losUnits,worldOf,woundUnit,woundOptions,wThr,optLabel,ASK,upHas,upReady,upExhaust,upRecover,weaponsOf,shMax,shActive,enraged,woundsOn,miniShape,hasK,ukw,replaceLeader,standbyOk,autoChoices,parseRange,poolOptions,resolve,isEngaged,kwVal,annulCands,isForceUp};
if(typeof module!=='undefined')module.exports=API;else root.Attack=API;
})(this);
