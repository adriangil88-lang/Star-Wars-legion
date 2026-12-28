// Tours of Duty (reglas efectivas 19.9.2025): Register, Dossiers, Experiencia/VR, Secuencia Post-Batalla, Peticiones de Ayuda, Condecoraciones, Contratiempos, Rasgos, Activos Estratégicos.
// Dados negros de ataque (1 crit, 3 hit, 1 surge, 3 blank) -> iconos del reglamento: a=hit, b=crit, c=surge. Dado rojo de defensa: block(d)=3, surge(e)=1, 2 vacías.
// Las cartas de Story Arc / Agenda / Turning Point no están en las fuentes: se llevan como nombre libre + progreso manual.
(function(root){
const VR_TABLE=[[0,4,0],[5,12,1],[13,24,2],[25,39,3],[40,49,4],[50,1e9,5]];
const MAXVR={Commander:5,Operative:4,Corps:3,'Special Forces':3,Support:3,Heavy:3};
const vrOf=xp=>{for(const [a,b,v] of VR_TABLE)if(xp>=a&&xp<=b)return v;return 0};
const BLACK=['crit','hit','hit','hit','surge','blank','blank','blank'];
const RED_DEF=['block','block','block','surge','blank','blank'];
const rollBlack=rnd=>BLACK[Math.min(7,Math.floor(rnd()*8))];
const WHITE_DEF=['block','surge','blank','blank','blank','blank'];const rollWhite=rnd=>WHITE_DEF[Math.min(5,Math.floor(rnd()*6))];
const rollRed=rnd=>RED_DEF[Math.min(5,Math.floor(rnd()*6))];
const blackTR=r=>({hit:'a',crit:'b',surge:'c',blank:'blank'}[r]);
const COMM=['Resilient','Veteran Leader','Special Munitions','Well-Stocked','One in a Million','Sterner Stuff','Strongpoint Expertise','Marksmanship Badge','Harsh Environments Gear','Advanced Drill','Forward Patrol','Extra Equipment','Field Modifications','Flexible Response','Recon Badge','Assault Badge','Personal Shields','Feats of Valor','Self-Sufficient','Fearsome','Urban Assault Experts','Expert Pilot'];

// Theater of War (cartas oficiales de Story Arc, DOC61_TOD_Cards): Condecoración / Contratiempo / Rasgo definitorio de cada arco
const ARC_FX={'Bring Peace to the Galaxy':{comm:'Failure Is Not an Option',setback:'Flat Footed',trait:'Conspicuous'},'Liberate the System':{comm:'Hopeful',setback:'Compromised',trait:'Weight of Responsibility'},'Peacekeeping Mission':{comm:'Unity',setback:'War Weary',trait:'Selfless Warden'},'Root Out the Corruption':{comm:'Well Supplied',setback:'Scrambled',trait:'Embittered'},'The Weekend War':{comm:'Rapid Response',setback:'Behind Schedule',trait:'On the Back Foot'},'Birth of a Legend':{comm:'Legendary',setback:'Losing Faith',trait:'Disillusioned'},"A Pirate's Life":{comm:'Go Where the Money Is',setback:'Self-Serving',trait:'Greedy'},'Claim Jumper':{comm:'Rock Hound',setback:'Played Out',trait:'Down on Their Luck'},'Rescue Mission':{comm:'Brothers in Arms',setback:'Depleted',trait:'Spread Thin'},'Scorched Earth':{comm:'Fighting Retreat',setback:'Faltering Loyalty',trait:'Feared Not Respected'}};
// Contratiempos de arco con «si una unidad gana este Contratiempo una segunda vez antes de retirarlo, es baja»
const SB_TWICE=['Flat Footed','Compromised','Scrambled'];
const SLOT_COMM={'Advanced Drill':{Training:1},'Forward Patrol':{Grenades:1},'Extra Equipment':{Gear:1,Comms:1},'Flexible Response':{Personnel:1}};
const arcOf=R=>ARC_FX[(R&&R.arc&&R.arc.name)||'']||null;
const ARC_REQ={'Failure Is Not an Option':(D,u,vr)=>vr>=4&&(u.rank==='Commander'||u.rank==='Operative'),'Unity':(D,u,vr)=>vr>=3&&/Clone Trooper/.test(u.type||''),'Legendary':(D,u,vr,isPar)=>isPar&&vr>=3,'Fighting Retreat':(D,u,vr)=>vr>=3&&isTrooper(u)};

// Mejoras únicas de tipo Leader/Personnel/Heavy Weapon/Crew/Pilot/Armament prohibidas en un Register (rulebook p.5)
const UBAN=/^(Leader|Personnel|Heavy Weapon|Crew|Pilot|Armament)$/;
const uniqBan=(D,up)=>!!(up&&UBAN.test(up.type||'')&&up.bul===1);
const isVeh=u=>/Vehicle/i.test(u.type||'');
// Mejoras iniciales del Dossier (p.5): Commander/Operative = 2 cualquiera; Trooper = 1 Heavy Weapon + 1 Personnel; Vehicle = 1 Comms (si puede)
function initQuota(D,d){const u=D.units[d.unit];if(u.rank==='Commander'||u.rank==='Operative')return{any:2};if(isVeh(u))return{Comms:1};return{'Heavy Weapon':1,Personnel:1}}
// modo: 'init' | 'reinf' (Request Reinforcements: Heavy Weapon o Personnel) | 'supply' (Supplies and Provisions: ni Heavy Weapon ni Personnel)
function canAddUpgrade(D,R,d,k,mode){const u=D.units[d.unit],up=D.upgrades[k];if(!up)return'mejora inexistente';if(up.retired)return'carta retirada';
 if(uniqBan(D,up))return'un Register no puede incluir mejoras únicas de ese tipo';
 if(!Object.keys(u.upgrades||{}).includes(up.type))return'la unidad no tiene ranura '+up.type+' en su carta';
 if(root.Army&&root.Army.upgradeAllowed){let ok=true;try{ok=root.Army.upgradeAllowed(up,u)}catch(e){}if(!ok)return'la unidad no puede equipar esa mejora'}
 if(d.upgrades.some(i=>D.upgrades[i]&&D.upgrades[i].name===up.name))return'ya tiene esa mejora';
 if(spent(D,R)+(up.points||0)>R.cp)return'Combat Potential insuficiente';
 const hp=up.type==='Heavy Weapon'||up.type==='Personnel';
 if(mode==='reinf'&&!hp)return'Request Reinforcements solo añade mejoras Heavy Weapon o Personnel';
 if(mode==='supply'&&hp)return'Supplies and Provisions no puede añadir mejoras Heavy Weapon ni Personnel';
 if(mode==='init'){const q=initQuota(D,d);d.init=d.init||[];if(q.any!==undefined){if(d.init.length>=q.any)return'máximo '+q.any+' mejoras iniciales'}else{if(!(up.type in q))return'un '+(isVeh(u)?'Vehicle':'Trooper')+' solo puede añadir inicialmente: '+Object.keys(q).join(' y ');if(d.init.filter(t=>t===up.type).length>=q[up.type])return'ya tiene su mejora inicial '+up.type}}
 return null}
function addUpgrade(D,R,id,k,mode){const d=dossier(R,id);if(!d)return{ok:false,err:'sin Dossier'};const e=canAddUpgrade(D,R,d,k,mode);if(e)return{ok:false,err:e};d.upgrades.push(k);if(mode==='init'){d.init=d.init||[];d.init.push(D.upgrades[k].type)}return{ok:true}}
function newRegister(name,faction){return{name:name||'Register',faction,cp:600,sp:5,rep:0,arc:{name:'',agendas:[{name:'',need:1,prog:0},{name:'',need:1,prog:0},{name:'',need:1,prog:0}]},assets:[],dossiers:[],games:0,nextId:1,log:[]}}
// Contratiempos acumulables («Battle-Fatigue N», «Downtrodden N» son N instancias del mismo Contratiempo): cada instancia cuenta como un Contratiempo
const SB_STACK=/^(Battle-Fatigue|Downtrodden) (\d+)$/;
const sbN=x=>{const m=SB_STACK.exec(x);return m?+m[2]:1};
const sbTotal=d=>d.setbacks.reduce((a,x)=>a+sbN(x),0);
const sbDrop=(d,i)=>{const x=d.setbacks[i],m=SB_STACK.exec(x);if(m&&+m[2]>1){d.setbacks[i]=m[1]+' '+(+m[2]-1);return m[1]+' 1'}return d.setbacks.splice(i,1)[0]};
const cost=(D,d)=>(D.units[d.unit].points||0)+(d.upgrades||[]).reduce((s,i)=>s+(D.upgrades[i]?D.upgrades[i].points||0:0),0);
const spent=(D,R)=>R.dossiers.reduce((s,d)=>s+(d.free?0:cost(D,d)),0);
const paragon=R=>R.dossiers[0]||null;
const dossier=(R,id)=>R.dossiers.find(d=>d.id===id);
const isUniqueUnit=u=>!!(u&&u.bul>=1);
const isTrooper=u=>!/Vehicle/i.test(u.type||''); // «Emplacement Trooper», «Creature Trooper»… son Trooper (solo Ground/Repulsor Vehicle son Vehicle)
const maxVR=(D,d)=>Math.min(5,(MAXVR[D.units[d.unit].rank]||3)+(d.vrBonus||0));
function vrNow(D,d){return Math.min(maxVR(D,d),Math.max(d.vrEarned||0,vrOf(d.xp)))}

// Añadir unidad al Register (edición). Devuelve {ok,err,dossier}
function addUnit(D,R,unitId,dossierName,opt){opt=opt||{};
 const u=D.units[unitId];if(!u)return{ok:false,err:'unidad inexistente'};
 if(isUniqueUnit(u))return{ok:false,err:'Un Register no puede incluir unidades únicas (solo con Activos Estratégicos)'};
 if(!opt.free&&spent(D,R)+(u.points||0)>R.cp)return{ok:false,err:'Combat Potential insuficiente'};
 const first=u.rank==='Commander'&&!R.dossiers.some(x=>D.units[x.unit].rank==='Commander'); // el primer Commander que se añade es el Paragon (rulebook p.5), aunque haya otras unidades antes
 if(!opt.free&&u.faction&&u.faction!=='MERCENARY'&&R.faction){const rf=String(R.faction).toUpperCase();if(u.faction.toUpperCase()!==rf&&R.dossiers.some(x=>{const f=D.units[x.unit].faction;return f&&f!=='MERCENARY'&&f.toUpperCase()===rf}))return{ok:false,err:'Todas las unidades con Facción deben compartir Facción'}}
 const d={id:R.nextId++,unit:unitId,name:dossierName||'',upgrades:[],xp:0,vrEarned:0,vrBonus:0,setbacks:[],comm:[],highComm:null,trait:null,traitGames:0,casualtyPending:false,slots:{upg:(u.rank==='Commander'||u.rank==='Operative')?2:(isTrooper(u)?2:1),used:0}};
 if((first||u.rank==='Commander'||u.rank==='Operative')&&!dossierName)return{ok:false,err:'Los Comandantes y Operativos necesitan nombre de Dossier'};
 if(opt.free)d.free=true;if(first)R.dossiers.unshift(d);else R.dossiers.push(d);return{ok:true,dossier:d};
}
// Compatibilidad de Registers guardados (localStorage) de versiones anteriores o corruptos: rellena los campos que una versión previa pudo no guardar.
// Devuelve null si el Register es utilizable o el motivo si no (la interfaz lo descarta en vez de romperse). Idempotente.
function migrate(R){
 if(!R||typeof R!=='object'||Array.isArray(R))return 'Register no es un objeto';
 if(!Array.isArray(R.dossiers))return 'sin Dossiers';
 if(typeof R.name!=='string')R.name='Register';
 for(const k of ['cp','sp','rep','games'])if(typeof R[k]!=='number'||!isFinite(R[k]))R[k]=({cp:600,sp:5,rep:0,games:0})[k];
 if(!R.arc||typeof R.arc!=='object')R.arc={name:'',agendas:[]};if(!Array.isArray(R.arc.agendas))R.arc.agendas=[];if(typeof R.arc.name!=='string')R.arc.name='';
 for(const a of R.arc.agendas){if(!a||typeof a!=='object')return 'Agenda inválida';if(typeof a.need!=='number')a.need=1;if(typeof a.prog!=='number')a.prog=0;if(typeof a.name!=='string')a.name=''}
 if(!Array.isArray(R.assets))R.assets=[];if(!Array.isArray(R.log))R.log=[];
 let mx=0;
 for(const d of R.dossiers){if(!d||typeof d!=='object')return 'Dossier inválido';if(typeof d.id!=='number'||typeof d.unit!=='number'&&typeof d.unit!=='string')return 'Dossier sin id o unidad';mx=Math.max(mx,d.id);
  for(const k of ['upgrades','setbacks','comm'])if(!Array.isArray(d[k]))d[k]=[];
  for(const k of ['xp','vrEarned','vrBonus','traitGames'])if(typeof d[k]!=='number'||!isFinite(d[k]))d[k]=0;
  if(d.trait===undefined)d.trait=null;if(d.highComm===undefined)d.highComm=null;if(typeof d.casualtyPending!=='boolean')d.casualtyPending=false;if(typeof d.name!=='string')d.name='';
  if(!d.slots||typeof d.slots!=='object')d.slots={upg:1,used:0}}
 if(typeof R.nextId!=='number'||R.nextId<=mx)R.nextId=mx+1;
 return null}
// Validación del Register (reglamento: ≥1 Comandante, ≥2 Corps, sin únicos, CP)
function validate(D,R){const e=[];const us=R.dossiers.map(d=>D.units[d.unit]);
 if(!us.some(u=>u.rank==='Commander'))e.push('El Register necesita al menos 1 Comandante');
 if(us.filter(u=>u.rank==='Corps').length<2)e.push('El Register necesita al menos 2 unidades Corps (añádelas con el Combat Potential restante)');
 if(spent(D,R)>R.cp)e.push('Combat Potential superado ('+spent(D,R)+'/'+R.cp+')');
 for(const d of R.dossiers){if(isUniqueUnit(D.units[d.unit]))e.push('Unidad única no permitida: '+D.units[d.unit].name);
  for(const i of d.upgrades||[]){const up=D.upgrades[i];if(up&&uniqBan(D,up))e.push('Mejora única no permitida: '+up.name)}}
 {const fs=new Set(R.dossiers.filter(d=>!d.free).map(d=>D.units[d.unit].faction).filter(f=>f&&f!=='MERCENARY'));if(fs.size>1)e.push('Todas las unidades con Facción deben compartir Facción')}
 return{ok:!e.length,errors:e}}
// Ejército desde el Register: Paragon obligatorio; Downtrodden suma +15 por instancia
function armyCost(D,R,ids){return ids.reduce((s,id)=>{const d=dossier(R,id);return s+cost(D,d)+15*d.setbacks.filter(x=>/^Downtrodden/.test(x)).reduce((a,x)=>a+sbN(x),0)},0)}
function validateArmy(D,R,ids){const e=[];const p=paragon(R);if(p&&!ids.includes(p.id))e.push('El Paragon debe incluirse en el ejército');return{ok:!e.length,errors:e}}
function reinforcementBonus(own,opp){return Math.max(0,(opp.rep||0)-(own.rep||0))*50}

// Secuencia post-batalla paso 3: SP
function awardSP(R,rnd,won){const r=rollRed(rnd);let g=2;if(r==='block')g++;else if(r==='surge'&&won)g++;const pg=R.dossiers[0];if(pg&&pg.trait==='Story Arc Defining Trait: Spread Thin')g=Math.max(0,g-1);R.sp+=g;return{gain:g,roll:r}}
// Paso 4: Casualty Check de una unidad derrotada. opts: medevac, reroll (Resilient/Dedicated)
function casualtyCheck(D,R,id,rnd,opts){opts=opts||{};const d=dossier(R,id);if(!d)return null;
 const n=Math.max(1,1+Math.max(0,sbTotal(d)-1));let dice=[];for(let i=0;i<n;i++)dice.push(rollBlack(rnd));
 // War Weary (Peacekeeping Mission): +1 dado negro, o si no, relanzar los resultados en blanco
 if(d.setbacks.includes('Story Arc Setback: War Weary')){if(opts.ww==='add'){dice.push(rollBlack(rnd))}else{for(let i=0;i<dice.length;i++)if(dice[i]==='blank')dice[i]=rollBlack(rnd)}}
 const hi=d.highComm==='Dedicated to the Cause'?2:(d.comm.includes('Resilient')?1:0);
 if(n>=2&&hi){const bad=x=>x==='surge';let k=hi;for(let i=0;i<dice.length&&k>0;i++)if(bad(dice[i])){dice[i]=rollBlack(rnd);k--}}
 const out={id,dice:dice.slice()};
 if(opts.medevac){out.result='medevac';return out}
 const has=t=>dice.includes(t);
 if(has('surge')){
  if(R.dossiers[0]===d){out.result='trait';applyTrait(R,d,rnd,out)}
  else if(opts.noCas){d.xp+=2;out.result='setback+2xp';out.setback=gainSetback(R,d,rnd);secondSb(R,d,out,rnd);out.daring=true}
  else{out.result='casualty';R.dossiers.splice(R.dossiers.indexOf(d),1)}
 }else if(has('crit')&&!has('hit')){d.xp+=2;out.result='setback+2xp';out.setback=gainSetback(R,d,rnd);secondSb(R,d,out,rnd)}
 else if(has('hit')){out.result='setback';out.setback=gainSetback(R,d,rnd);secondSb(R,d,out,rnd)}
 else{d.xp+=1;out.result='escaped'}
 return out}
// Contratiempo de arco ganado por segunda vez: la unidad es baja (el Paragon no puede: gana un Rasgo definitorio)
function secondSb(R,d,out,rnd){if(!d._second)return;const n=d._second;delete d._second;out.second=n;if(R.dossiers[0]===d){applyTrait(R,d,rnd,out);out.result='setback>trait'}else{R.dossiers.splice(R.dossiers.indexOf(d),1);out.result='casualty'}}
function gainSetback(R,d,rnd,arcSetback){let r=rollBlack(rnd);const an0=arcSetback||(arcOf(R)&&arcOf(R).setback)||'';
 // Rulebook 21.4.2026: si la unidad no puede ganar el Contratiempo sacado, se vuelve a tirar (Battle-Shaken no se repite; un Contratiempo de arco ya presente se repite salvo los de «segunda vez»)
 for(let g=0;g<50&&((r==='blank'&&d.setbacks.includes('Battle-Shaken'))||(r==='crit'&&an0&&!SB_TWICE.includes(an0)&&d.setbacks.includes('Story Arc Setback: '+an0)));g++)r=rollBlack(rnd);let s;
 if(r==='hit'){const n=d.setbacks.filter(x=>x.startsWith('Battle-Fatigue')).reduce((t,x)=>t+sbN(x),0)+1;s='Battle-Fatigue '+n;d.setbacks=d.setbacks.filter(x=>!x.startsWith('Battle-Fatigue'));d.setbacks.push(s)}
 else if(r==='blank'){s='Battle-Shaken';d.setbacks.push(s)}
 else if(r==='surge'){const n=d.setbacks.filter(x=>x.startsWith('Downtrodden')).reduce((t,x)=>t+sbN(x),0)+1;s='Downtrodden '+n;d.setbacks=d.setbacks.filter(x=>!x.startsWith('Downtrodden'));d.setbacks.push(s)}
 else{d.xp+=1;s='Story Arc Setback';const an=arcSetback||(arcOf(R)&&arcOf(R).setback)||'';
  if(an&&SB_TWICE.includes(an)&&d.setbacks.includes('Story Arc Setback: '+an))d._second=an; // segunda vez: baja
  else d.setbacks.push(s+(an?': '+an:''))}
 return s}
function applyTrait(R,d,rnd,out){const r=rollBlack(rnd);let t;
 if(r==='hit')t='Captious Command';else if(r==='blank')t='Unsure';else if(r==='surge')t='Tunnel Vision';else{d.xp+=1;t='Story Arc Defining Trait'+(arcOf(R)?': '+arcOf(R).trait:'')}
 d.trait=t;d.traitGames=0;if(out)out.trait=t;return t}
// Rasgo resuelto tras 2 partidas (Captious/Unsure/Tunnel Vision)
function tickTraits(R){const gone=[];for(const d of R.dossiers)if(d.trait){d.traitGames++;if(d.traitGames>=2){gone.push([d.id,d.trait]);d.trait=null;d.traitGames=0}}return gone}
// Selfless Warden (Peacekeeping Mission, rasgo del Paragon): al empezar Peticiones de Ayuda, 3 dados blancos de defensa; por cada bloqueo o surge pierdes 1 SP si puedes
function selflessWarden(R,rnd){const p=R.dossiers[0];if(!p||p.trait!=='Story Arc Defining Trait: Selfless Warden')return null;const dice=[0,1,2].map(()=>rollWhite(rnd));const n=dice.filter(x=>x!=='blank').length;const lost=Math.min(n,R.sp);R.sp-=lost;return{dice,lost}}
// Played Out (Claim Jumper): antes de gastar XP, 1 dado rojo de defensa por cada XP ganada en la batalla; cada blanco reduce la XP ganada en 1
function playedOut(R,id,xpGained,rnd){const d=dossier(R,id);if(!d||!d.setbacks.includes('Story Arc Setback: Played Out')||!(xpGained>0))return null;let lose=0;const dice=[];for(let i=0;i<xpGained;i++){const r=rollRed(rnd);dice.push(r);if(r==='blank')lose++}d.xp=Math.max(0,d.xp-lose);return{dice,lose}}
// Paso 5: experiencia. part = ids participantes; objs = ids con objetivo/Contesting; feared = id rival elegido por el oponente
function awardXP(D,R,part,objs,feared,opts){opts=opts||{};const before={};for(const d of R.dossiers)before[d.id]=vrNow(D,d);
 const add=(d,n)=>{if(!d)return;if(vrNow(D,d)>=maxVR(D,d)&&d.xp>=thresholdFor(maxVR(D,d)))return;d.xp+=n};
 for(const id of part)add(dossier(R,id),1);for(const id of objs||[])add(dossier(R,id),1);if(feared)add(dossier(R,feared),3);
 for(const k in (opts.bonus||{}))add(dossier(R,+k),opts.bonus[k]); // XP de cartas Paragon (Enemy Down!, Objective Complete!)
 const po=[];if(opts.start&&opts.rnd)for(const d of R.dossiers){const g=d.xp-(opts.start[d.id]!=null?opts.start[d.id]:d.xp);const r=playedOut(R,d.id,g,opts.rnd);if(r)po.push([d.id,r])} // Played Out (Claim Jumper): antes de gastar XP
 const up=[];for(const d of R.dossiers){const v=vrNow(D,d);d.vrEarned=Math.max(d.vrEarned||0,v);if(v>before[d.id])up.push(d.id)}
 up.playedOut=po;return up}
const thresholdFor=vr=>[0,5,13,25,40,50][vr];
// Condecoraciones disponibles
function commOptions(D,R,d,high){const u=D.units[d.unit];const vr=vrNow(D,d);const trooper=isTrooper(u);const out=[];
 const has=n=>d.comm.includes(n);
 if(!high){const req={'Well-Stocked':()=>has('Special Munitions')&&vr>=3,'Sterner Stuff':()=>vr>=3,'Advanced Drill':()=>trooper,'Forward Patrol':()=>trooper,'Extra Equipment':()=>trooper,'Field Modifications':()=>!trooper,'Flexible Response':()=>trooper&&u.rank==='Corps'&&vr>=2,'Recon Badge':()=>vr>=2,'Assault Badge':()=>vr>=2,'Personal Shields':()=>vr>=2,'Feats of Valor':()=>vr>=2,'Self-Sufficient':()=>vr>=2,'Fearsome':()=>trooper&&vr>=2,'Urban Assault Experts':()=>vr>=2,'Expert Pilot':()=>vr>=2&&(u.kw||[]).some(k=>/^Speeder \d+$/i.test(k))};
  for(const n of COMM)if(!has(n)&&(!req[n]||req[n]()))out.push(n);
  const af=arcOf(R);if(af&&!has(af.comm)&&(!ARC_REQ[af.comm]||ARC_REQ[af.comm](D,u,vr,R.dossiers[0]===d)))out.push(af.comm)}
 else if(!d.highComm){const o={'Dedicated to the Cause':has('Resilient')&&vr>=3,'Lucky Shot':has('One in a Million')&&vr>=3,'Implacable':has('Sterner Stuff')&&vr>=3,'Headhunters':u.rank==='Special Forces'&&vr>=2,'Veteran Gunners':!trooper&&vr>=3,'Born to Lead':R.dossiers[0]===d&&vr>=4};for(const n in o)if(o[n])out.push(n)}
 return out}
const COMM_OPT={'Go Where the Money Is':['Agile','Tactical'],'Self-Sufficient':['Aim','Dodge']};
function award(D,R,id,name,high,opt){const d=dossier(R,id);const o=commOptions(D,R,d,high);if(!o.includes(name))return false;if(COMM_OPT[name]){d.opt=d.opt||{};d.opt[name]=COMM_OPT[name].includes(opt)?opt:COMM_OPT[name][0]}if(high)d.highComm=name;else d.comm.push(name);return true}
// Paragon Command Cards (rulebook 21.4.2026): una por cada VR que alcanza el Paragon; se anotan en su Dossier
const pcardsAllowed=(D,R)=>{const p=paragon(R);return p?vrNow(D,p):0};
function pickPCard(D,R,idx){const p=paragon(R);if(!p)return false;p.pcards=p.pcards||[];if(p.pcards.includes(idx)||p.pcards.length>=pcardsAllowed(D,R)||!((D.tours&&D.tours.paragon_cards)||[]).includes(idx))return false;p.pcards.push(idx);return true}
// Peticiones de ayuda
const ASSETS={'Request Assistance':1,'Heroic Intervention':2,'Requisition Special Equipment':1,'Medevac':1,'Orbital Bombardment':1,'Combat Drop':1,'Authorized Extraordinary Use':1,'Contingency Plan':1};
function aid(D,R,req,ctx,rnd,used){ctx=ctx||{};used=used||{};const d=ctx.id!=null?dossier(R,ctx.id):null;const once=k=>{if(used[k])return false;return true};
 const pay=n=>{if(R.sp<n)return false;R.sp-=n;return true};
 switch(req){
 case'active_recruiting':if(!once(req)||!pay(ctx.free?0:1+((R.costPlus||{}).active_recruiting||0)))return{ok:false};used[req]=1;R.cp+=150;return{ok:true};
 case'medical_supplies':{if(!d||!d.setbacks.length)return{ok:false};const vr=Math.max(1,vrNow(D,d));if(!pay(vr))return{ok:false};const si=(ctx.setback!=null&&ctx.setback>=0&&ctx.setback<d.setbacks.length)?ctx.setback:d.setbacks.length-1;sbDrop(d,si);const k=sbTotal(d);let rem=0;for(let i=0;i<k;i++)if(rollRed(rnd)==='block')rem++;for(let i=0;i<rem&&d.setbacks.length;i++)sbDrop(d,d.setbacks.length-1);return{ok:true,removed:1+rem}}
 case'strategic_asset':{const n=ctx.asset;const dbl=/^(Request Assistance|Requisition Special Equipment)$/.test(n);if(!ASSETS[n]||R.assets.filter(x=>x===n).length>=(dbl?2:1)||(used['asset:'+n]>=(dbl?2:1)))return{ok:false};if(!pay(ASSETS[n]+((R.costPlus||{})[n]||0)))return{ok:false};used['asset:'+n]=(used['asset:'+n]||0)+1;R.assets.push(n);return{ok:true}}
 case'reinforcements':{if(!d)return{ok:false};const er=canAddUpgrade(D,R,d,ctx.upgrade,'reinf');if(er)return{ok:false,err:er};if(!pay(Math.max(1,vrNow(D,d))))return{ok:false};d.upgrades.push(ctx.upgrade);return{ok:true}}
 case'special_training':{if(!d||!once(req)||vrNow(D,d)<maxVR(D,d)||maxVR(D,d)>=5||!pay(1))return{ok:false};used[req]=1;d.vrBonus=(d.vrBonus||0)+1;return{ok:true}}
 case'supplies_provisions':{if(!d)return{ok:false};const er=canAddUpgrade(D,R,d,ctx.upgrade,'supply');if(er)return{ok:false,err:er};if(!ctx.free&&!pay(1))return{ok:false};d.upgrades.push(ctx.upgrade);return{ok:true}}
 case'reassign_unit':{if(!d||R.dossiers[0]===d||!pay(1))return{ok:false};R.dossiers.splice(R.dossiers.indexOf(d),1);return{ok:true}}
 }return{ok:false}}
// Paso 9: reputación al terminar el Story Arc
function endArc(R){const all=R.arc.agendas.every(a=>a.prog>=a.need);R.rep+=1;if(all){R.rep+=1;R.sp+=3}R.arc.agendas.forEach(a=>a.prog=0);return{allThree:all}}
function agendasDone(R){return R.arc.agendas.filter(a=>a.need>0&&a.prog>=a.need).length}
const COMM_KW={'Veteran Leader':['Inspire 2'],'Marksmanship Badge':['Precise 1'],'Harsh Environments Gear':['Unhindered'],'Recon Badge':['Scout 1'],'Assault Badge':['Tactical 1'],'Personal Shields':['Recharge 1','Shielded 1'],'Fearsome':['Demoralize 1'],'Strongpoint Expertise':['Prepared Position'],'Expert Pilot':['Nimble','Outmaneuver'],'Headhunters':['Bounty'],'Veteran Gunners':['Arsenal 1'],'Born to Lead':['One Step Ahead'],'Failure Is Not an Option':['Ruthless'],'Well Supplied':['Reliable 1']};
function armyEntries(D,R,ids){return ids.map(id=>{const d=dossier(R,id);const def=D.units[d.unit];const all=d.comm.concat(d.highComm?[d.highComm]:[]);const has=n=>all.includes(n);
 const kw=[],kwSwap=[],slots={};
 for(const c of all){for(const k of COMM_KW[c]||[])kw.push(k);const sc=SLOT_COMM[c];if(sc)for(const t in sc)slots[t]=(slots[t]||0)+sc[t]}
 if(has('Rapid Response'))kw.push(def.rank==='Commander'||def.rank==='Operative'?'Cunning':'Scout 1');
 if(has('Go Where the Money Is'))kw.push('Eyes on the Prize: '+((d.opt&&d.opt['Go Where the Money Is'])||'Agile')+' 1');
 if(has('Self-Sufficient')){const old=(def.kw||[]).find(k=>/^Independent: /.test(k));if(old)kwSwap.push([old,old.replace(/\d+/g,m=>String(+m+1))]);else kw.push('Independent: '+((d.opt&&d.opt['Self-Sufficient'])||'Aim')+' 1')}
 if(has('Flexible Response'))kw.push('Flexible Response '+(((def.upgrades||{}).Personnel||0)+(slots.Personnel||0)));
 const at=/^Story Arc Defining Trait: (.+)$/.exec(d.trait||'');const atrait=at?at[1]:null;let atRank=null;
 if(atrait==='Conspicuous'){kw.push('Advanced Targeting: Trooper 1');atRank=['Commander','Operative']}
 if(atrait==='Selfless Warden')kw.push('Inspire 2');
 for(const t of d.tpt||[])if(/^(Compel|Strategize 1|Uncanny Luck 1|Danger Sense 1|Demoralize 1|Eyes on the Prize: (Agile|Tactical) 1)$/.test(t))kw.push(t);
 const sb=d.setbacks.filter(x=>/^Story Arc Setback: /.test(x)).map(x=>x.slice('Story Arc Setback: '.length));
 const vehicle=/Vehicle$/.test((def.type||'').trim());const totW=(def.w||1)*(def.nmini||1);
 let cour=has('Feats of Valor')?1:0,res=has('Field Modifications')?1:0,courDash=false,resDash=false;
 if(has('Hopeful')){if(vehicle){res+=1;if(typeof (+def.res)==='number'&&!isNaN(+def.res)&&(+def.res)+res>=def.w)resDash=true}else{cour+=1;if(def.courage!=null&&def.courage!=='-'&&def.courage!==''&&(+def.courage)+cour>=totW)courDash=true}}
 return{id:d.unit,upgrades:d.upgrades.slice(),tours:{kw,kwSwap,slots,wt:has('Field Modifications')?1:0,res,cour,courDash,resDash,comm:d.comm.slice(),high:d.highComm||null,trait:d.trait||null,atrait,atRank,sb,wound:sb.includes('Depleted')?1:0,dsc:sb.includes('Scrambled')&&/Droid Trooper/.test(def.type||'')?1:0,dossier:d.id,paragon:R.dossiers[0]===d,shaken:d.setbacks.filter(x=>x==='Battle-Shaken').length,fatigue:d.setbacks.filter(x=>/^Battle-Fatigue/.test(x)).length?+d.setbacks.find(x=>/^Battle-Fatigue/.test(x)).split(' ')[1]:0}}})}

// ---- Agendas de Story Arc (cartas DOC61, páginas 9-11/18-19/27-28) ----
function agendaList(D,arc){return((D.tours&&D.tours.agendas)||[]).filter(a=>a.arc===arc)}
function agByName(D,arc,name){return agendaList(D,arc).find(a=>a.name===name)}
// Nº de veces que se progresa la Agenda en esta secuencia post-partida (tope: lo que falta para completarla). inp:{tokens,ex:{},num:{}}
function agProg(ag,inp,done){inp=inp||{};const t=+inp.tokens||0,e=inp.ex||{},m=inp.num||{};let n=0;const id=ag.id;
 if(id==='concentrated_efforts'){if((m.sec||0)>=3){n=1;if((m.sec||0)>(m.opp||0))n=2}}
 else if(id==='martial_prowess'){if(e.kill){n=1;if(e.killco)n=2}}
 else if(id==='protect_your_allies'){const u=m.undef||0;if(u>=2){n=1;if(u>=3)n=2}}
 else{for(const x of ag.th)if(t>=x)n++;
  if(id==='small_victories'&&n>=1&&e.lost)n++;
  if(id==='daring_defense'&&n>=1&&e.cont)n++;
  if(id==='against_all_odds'&&n>=1&&e.won&&e.fewer)n++}
 return Math.max(0,Math.min(n,ag.need-(done||0)))}
const rankOf=(D,d)=>D.units[d.unit].rank;
function removeAllSetbacks(d){const n=sbTotal(d);d.setbacks=[];return n}
function removeOneSetback(d,i){if(!d.setbacks.length)return null;const k=(i!=null&&i>=0&&i<d.setbacks.length)?i:d.setbacks.length-1;return sbDrop(d,k)}
// Ficha de Orden al azar: «randomize the Order tokens used by your army … draw 1» → rangos al azar sin repetición de las unidades que participaron
function drawOrderRanks(D,R,partIds,k,rnd){const pool=partIds.map(id=>dossier(R,id)).filter(Boolean).map(d=>rankOf(D,d));const out=[];while(out.length<k&&pool.length){out.push(pool.splice(Math.min(pool.length-1,Math.floor(rnd()*pool.length)),1)[0])}return out}
function agRed2(rnd){return[rollRed(rnd),rollRed(rnd)]}
function redAtk(rnd){return['crit','hit','hit','hit','hit','hit','surge','blank'][Math.min(7,Math.floor(rnd()*8))]}
const API={secondSb,migrate,redAtk,agendaList,agByName,agProg,rankOf,removeAllSetbacks,removeOneSetback,drawOrderRanks,agRed2,uniqBan,canAddUpgrade,addUpgrade,initQuota,pcardsAllowed,pickPCard,ARC_FX,SB_TWICE,SLOT_COMM,COMM_OPT,selflessWarden,playedOut,COMM_KW,armyEntries,VR_TABLE,MAXVR,COMM,ASSETS,vrOf,vrNow,maxVR,newRegister,addUnit,validate,validateArmy,armyCost,reinforcementBonus,awardSP,casualtyCheck,gainSetback,applyTrait,tickTraits,awardXP,commOptions,award,aid,endArc,agendasDone,cost,spent,paragon,dossier,rollBlack,rollRed};
if(typeof module!=='undefined')module.exports=API;else root.Tours=API;
})(this);
