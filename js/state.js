(function(root){
const cbase=(D,u)=>{const c_=D.units[u.def].courage,T_=u.tours;if(c_==null||c_==='-'||c_==='')return T_&&T_.dsc?1:c_;return c_+((T_&&T_.cour)||0)}; // Coraje base (+Tours); Scrambled: un Droid Trooper puede estar Suprimido (Coraje 1)
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const Attack=(typeof require!=='undefined')?require('./attack.js'):root.Attack;
const Mission=(typeof require!=='undefined')?require('./mission.js'):root.Mission;
const CardFx=(typeof require!=='undefined')?require('./cardfx.js'):root.CardFx;
const CardCmd=(typeof require!=='undefined')?require('./cardcmd.js'):root.CardCmd;
const Dice=(typeof require!=='undefined')?require('./dice.js'):root.Dice;
const Terrain=(typeof require!=='undefined')?require('./terrain.js'):root.Terrain;
const TFX=(typeof require!=='undefined')?require('./tfx.js'):root.TFX;
const Calamity=(typeof require!=='undefined')?require('./calamity.js'):root.Calamity;
const LosM=(typeof require!=='undefined')?require('./los.js'):root.Los;
if(typeof require!=='undefined'){try{CardFx.setSec(require('./cardsec.js'))}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}}else if(root.CardsSec)CardFx.setSec(root.CardsSec);
const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'];
// ---------- RNG determinista (mulberry32); el estado guarda la semilla ----------
function rnd(S){let t=(S.rng+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
function rollRedDef(S){const r=Math.floor(rnd(S)*6);return r<3?'block':r<4?'surge':'blank'}   // rojo: 3 block,1 surge,2 blank
function rollWhiteDef(S){const r=Math.floor(rnd(S)*6);return r<1?'block':r<2?'surge':'blank'} // blanco: 1 block,1 surge,4 blank
function shuffle(S,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// "3 TROOPER UNITS" -> {n:3, filter:'TROOPER'}
const cardKey=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// Línea de órdenes de la carta: "N [filtro] UNITS", "NOMBRE", "NOMBRE & NOMBRE", "NOMBRE OR NOMBRE", "NOMBRE & N [filtro] UNITS"
function parseOrders(s){s=(s||'').replace(/\?/g,'').replace(/HAN\s*&\s*CHEWIE/ig,'HANCHEWIE').trim();const m=/^(\d+)\s*(.*?)\s*(?:UNITS?)?$/i.exec(s);
 if(m&&!/&|\?|\bAND\b/.test(s))return {n:+m[1],filter:m[2]?m[2].toUpperCase():null,named:[]};
 if(!s||/NO UNITS/i.test(s))return {n:0,filter:null,named:[]};
 if(/^EACH ELIGIBLE UNIT$/i.test(s))return {n:99,filter:null,named:[]};
 {const g=/^(\d+)\s+(.+?)(?:\s+UNITS?)?\s*(?:&|\bAND\b)\s*(\d+)\s+(?:(.+?)\s+)?UNITS?$/i.exec(s);if(g)return {n:+g[1]+ +g[3],filter:(g[4]?g[2]+' OR '+g[4]:'').toUpperCase(),named:[],groups:[{n:+g[1],f:g[2].toUpperCase()},{n:+g[3],f:(g[4]||'').toUpperCase()}]}}
 if(/\?/.test(s)||/^\d/.test(s)||/EACH/i.test(s))return {n:0,filter:null,named:[],unknown:true};
 const parts=s.split(/\s*&\s*/);let n=0,filter=null;const named=[];let any=false;
 for(const p of parts){const g=/^(\d+)\s*(.*?)\s*(UNITS?|TROOPERS)$/i.exec(p);
  if(g){n=+g[1];filter=(g[2]||(/TROOPERS/i.test(g[3])?'TROOPER':''))?(g[2]||'TROOPER').toUpperCase():null}
  else if(/\sOR\s/i.test(p)){any=true;p.split(/\s+OR\s+/i).forEach(x=>named.push(cardKey(x)))}
  else named.push(cardKey(p))}
 return {n,filter,named,any}}
// Quién puede ser nominado Commander (reglamento p.22 y Field Commander): la unidad nombrada por la carta; si no nombra ninguna, una unidad de rango Commander
// o con Field Commander. Si no hay ninguna (caso no cubierto por el reglamento), un Operative para no bloquear la partida.
/* Cartas con "You must nominate an X Commander": SPEC[carta].needCmd (icono Ewok verificado en las cartas: gota = Trooper con Afiliación Bright Tree) */
const NEED={ewok:(D,u)=>rankOf(D,u)==='Commander'&&/Trooper$/.test((D.units[u.def].type||'').trim())&&(u.aff||D.units[u.def].aff)==='Bright Tree'};
function cardNeed(D,card){const sp=card&&CardCmd.SPEC[card.name];return sp&&sp.needCmd?NEED[sp.needCmd]:null}
function nominees(D,S,p){const P=S.players[p];const nd=P.played!==null?cardNeed(D,D.commands[P.played]):null;const r=nominees0(D,S,p);return nd?r.filter(id=>nd(D,S.units[id])):r}
function nominees0(D,S,p){const P=S.players[p];const card=P.played!==null?D.commands[P.played]:null;const nu=card?namedUnits(D,S,p,parseOrders(card.units)):[];if(nu.length)return nu;
 return nomTier(D,S,p)}
// unidades vivas del jugador nombradas por la carta
// órdenes que puede emitir p con su carta jugada, aplicando límites impuestos por la carta rival (Sabotaged Communications: solo 1 Orden)
function ordersFor(D,S,p){const o=parseOrders(D.commands[S.players[p].played].units);const oc=S.players[1-p].played;
 if(oc!==null&&oc!==undefined&&D.commands[oc].name==='Sabotaged Communications'){if(o.named&&o.named.length){o.any=true;o.n=0;o.groups=null}else if(o.groups){o.filter=o.groups.map(g=>g.f).join(' OR ');o.groups=null;o.n=1}else o.n=Math.min(1,o.n);o.limited=true}
 {const cut=(S.ordersCut&&S.ordersCut[p])||0;if(cut&&o.n)o.n=Math.max(0,o.n-cut)}
 return o}
function namedUnits(D,S,p,o){if(!o.named||!o.named.length)return [];return alive(S,p).filter(id=>o.named.includes(cardKey(D.units[S.units[id].def].name))||(o.named.includes('PARAGON')&&S.units[id].tours&&S.units[id].tours.paragon))}
function matchesFilter(def,f){if(!f)return true;
 // "A OR B": basta con cumplir una de las alternativas
 return f.split(/,\s*(?:OR\s+)?|\s+OR\s+/).filter(x=>x.trim()).some(part=>{part=part.replace(/\bUNITS?\b/g,'').replace(/^\d+\s*/,'').trim();if(!part)return true;const ty=(def.type||'').trim();let ok=true,known=false;
  if(/MANDALORIAN HUNTER/.test(part)){return def.name==='Mandalorian Hunter'} /* No Escape «1 Mandalorian Hunter»: es la unidad llamada Mandalorian Hunter, no cualquier Trooper Mandaloriano */
  if(/COMMANDER/.test(part)){known=true;ok=ok&&def.rank==='Commander'} if(/OPERATIVE/.test(part)){known=true;ok=ok&&def.rank==='Operative'}
  if(/CORPS/.test(part)){known=true;ok=ok&&def.rank==='Corps'} if(/SPECIAL/.test(part)){known=true;ok=ok&&def.rank==='Special Forces'}
  if(/SUPPORT/.test(part)){known=true;ok=ok&&def.rank==='Support'} if(/HEAVY/.test(part)){known=true;ok=ok&&def.rank==='Heavy'}
  if(/TROOPER/.test(part)){known=true;ok=ok&&/Trooper$/.test(ty)} if(/VEHICLE/.test(part)){known=true;ok=ok&&/Vehicle$/.test(ty)}
  if(/GALACTIC EMPIRE/.test(part)){known=true;ok=ok&&def.faction==='EMPIRE'}
  for(const [re,t] of [[/MANDALORIAN/,/Mandalorian/],[/DROID/,/Droid/],[/CLONE/,/Clone/],[/WOOKIEE/,/Wookiee/]])if(re.test(part)){known=true;ok=ok&&t.test(ty+' '+(def.name||''))}
  if(/EWOK/.test(part)){known=true;ok=ok&&/Trooper$/.test(ty)&&def.aff==='Bright Tree'}
  for(const [re,a] of [[/CLAN KRYZE/,'Clan Kryze'],[/CLAN WREN/,'Clan Wren'],[/CLAN SAXON/,'Clan Saxon'],[/CHILDREN OF THE WATCH/,'Children of the Watch']])if(re.test(part)){known=true;ok=ok&&def.aff===a}
  if(/\bAI\b/.test(part)){known=true;ok=ok&&(def.kw||[]).some(k=>/^AI(:|$)/.test(k))}
  return known?ok:true})}
// ---------- mejoras equipadas ----------
// Efectos estructurales de las cartas de mejora: miniaturas añadidas ("Add N … miniature"), armas de la carta y keywords ("This unit gains …").
// Solo se aplican armas con dados conocidos; el texto restante de la carta (Exhaust, acciones…) no se automatiza aquí.
function upDice(s){if(!s||/\?/.test(s))return null;const d={};for(const p of s.split(',')){const m=/^(red|black|white)(\d)$/.exec(p.trim());if(!m)return null;d[m[1]]=(d[m[1]]||0)+ +m[2]}return d}
const KWOK=/^(We Fight for Our Family|Vicious \d|Self-Destruct \d|Mandalorians Are Stronger Together|Indomitable|Immune: [A-Za-z ]+|Field Commander|Sharpshooter \d|Demoralize \d|Charge|Precise \d|Shielded \d|Recharge \d|Inspire \d|Compel|Immune: Pierce|Scout \d|Reliable \d|Block|Independent: [A-Za-z]+ \d|Guardian \d|Gunslinger|Bounty|Outmaneuver|Disciplined \d|Allies of Convenience|Tactical \d|Agile \d|Target \d|Defend \d|Nimble|Steady|Relentless|Duelist|Deflect|Low Profile|Secret Mission|Danger Sense \d|Dauntless|Disengage|Impervious|Sentinel|Marksman|Jedi Hunter|Uncanny Luck \d|Unconcerned|Cover \d|Armor( \d)?|Infiltrate|Incognito|Prepared Position|Spotter \d|Observe \d|Take Cover \d|Bolster \d|Strategize \d|Calculate Odds|Distract|Enrage \d|Weak Point.*|Teamwork: .+|Ruthless|Inconspicuous|Spur|Direct: .+|Retinue: .+|Victory or Death|This Is the Way: .+|AI: .+|Jump \d|Exemplar|Cunning|Arsenal \d|Guardian \d: .+|Independent: .+|Coordinate: .+|Unhindered|Scale|Expert Climber|Death From Above|Fire Support|Aid: .+|Guidance: .+|Mechanized Infantry|Command Vehicle \d|Compel: .+|Self-Preservation|Reposition|Full Pivot|Plodding|Barrage|Quick Thinking|Tough|Latent Power|Hunted)$/;
/* Cartas de dos caras: en los datos cada cara es una carta; voltear = cambiar una por la otra en la unidad */
const FLIP=[['A280, Pistol Config','A280, Rifle Config'],['E-11D Grenade Launcher Config','E-11D Focused Fire Config'],['Battle Shield Wookiee (Defensive)','Battle Shield Wookiee (Offensive)'],['Offensive Stance','Defensive Stance'],['DC-17m ICWS Config','DC-17m ICWS Sniper Config'],['Force Pike Warrior','Force Pike Warrior (Attack)'],['Cassian Andor (Sniper Config)','Cassian Andor (Black Ops)'],['J-19 Bo-Rifle Staff','J-19 Bo-Rifle Blaster']];
function flipPartner(D,name){const p=FLIP.find(x=>x.includes(name));if(!p)return -1;const o=p[0]===name?p[1]:p[0];return D.upgrades.findIndex(x=>x.name===o&&!x.retired)}
function flipUp(D,u,name){const j=flipPartner(D,name);const pos=(u.upgrades||[]).findIndex(i=>D.upgrades[i]&&D.upgrades[i].name===name);if(j<0||pos<0)return null;const i=u.upgrades[pos],oldU=D.upgrades[i],nu=D.upgrades[j];
 u.upgrades[pos]=j;const mine=[];u.minis.forEach((m,k)=>{if(m.up===i){m.up=j;mine.push(k)}if(m.sideUp===i)m.sideUp=j});
 const had=(u.xw||[]).find(w=>w.up===i);const ms=had?had.minis:(mine.length?mine:null);u.xw=(u.xw||[]).filter(w=>w.up!==i);
 for(const w of nu.weapons||[]){const dice=upDice(w[2]);if(!dice||/legacy/i.test(w[0]))continue;u.xw.push({n:w[0],rng:w[1],dice,kw:(w[3]||'').split(/,\s*/).filter(Boolean),up:j,upName:nu.name,ex:nu.wex||null,cycle:false,minis:ms?ms.slice():null,one:false})}
 const kwsOf=x=>{const out=[];for(const g of String(x.txt||'').matchAll(/((?<=^|[.\]]\s*))[Tt]his unit (?:gains|has) ([^.]+)\./g))for(const k of g[2].split(/,\s*(?:and\s+)?|\s+and\s+/))if(KWOK.test(k.trim()))out.push(k.trim());return out};
 for(const k of kwsOf(oldU)){const q=(u.kwAdd||[]).indexOf(k);if(q>=0)u.kwAdd.splice(q,1)}u.kwUp=(u.kwUp||[]).filter(e=>e.up!==i);
 for(const k of kwsOf(nu)){(u.kwAdd=u.kwAdd||[]).push(k);if(mine.length)u.kwUp.push({k,up:j})}
 {const cb=x=>/increases its (?:Courage|\[courage icon\])(?: value)? by 1|Increase this unit's Courage by 1/i.test(x.txt||'')?1:0;u.cbonus=Math.max(0,(u.cbonus||0)-cb(oldU)+cb(nu));u.courDash=/changes its (?:Courage|\[courage icon\]) to "-"/i.test(nu.txt||'')}
 const sp=x=>/reduces its maximum Speed by 1/i.test(x.txt||'')?-1:0;u.speedAdd=(u.speedAdd||0)-sp(oldU)+sp(nu);if(u.upx&&u.upx[name]){u.upx[nu.name]=u.upx[name];delete u.upx[name]}
 return nu.name}
function applyUpgrades(D,u){const def=D.units[u.def];
 for(const k of def.kw||[]){const g=/^(Repair|Treat) (\d): Capacity (\d)(?: \((free )?action\))?$/.exec(k);if(g&&!(u.caps||[]).some(c=>c.name===k))(u.caps=u.caps||[]).push({kind:g[1],x:+g[2],cap:+g[3],used:0,name:k,up:null,free:!!g[4]})} // Repair/Treat X: Capacity Y impresa en la carta de unidad (R2-D2, Geonosian Warriors): Card action (cuesta 1 acción) o Free Card action
 for(const ui of u.upgrades||[]){const up=D.upgrades[ui];if(!up)continue;const txt=up.txt||'';
  const add=[];const m=/Add (\d+) [^.]*?miniatures?/.exec(txt)||(!up.retired?/Add (\d+) [^.]*?\bmini\b/.exec(txt):null); /* cartas LEGACY activas (DC-15 Phase I Trooper) escriben «mini» */if(m){for(let k=0;k<+m[1];k++){add.push(u.minis.length);u.minis.push({x:null,y:null,ang:0,wounds:0,up:ui})}}
  if(up.cpw){add.push(u.minis.length);u.minis.push({x:null,y:null,ang:0,wounds:0,up:ui,cp:true,wt:up.cpw,small:/(^|[.\]] )Small\./.test(up.txt||'')})} // Counterpart: miniatura añadida a la unidad con el umbral de Heridas de su carta
  // Heavy Weapon Team: la miniatura añadida por la mejora Heavy Weapon pasa a ser el líder de la unidad
  if(add.length&&(/(^|\s)Leader\./.test(txt)||up.type==='Heavy Weapon'&&(def.kw||[]).some(k=>/^Heavy Weapon Team$/i.test(k)))){ // también las mejoras con la palabra clave Leader
  const j=add[0];const t=u.minis[0];u.minis[0]=u.minis[j];u.minis[j]=t;add[0]=0}
  for(const w of up.weapons||[]){const dice=upDice(w[2]);if(!dice||/legacy/i.test(w[0]))continue;
   (u.xw=u.xw||[]).push({n:w[0],rng:w[1],dice,kw:(w[3]||'').split(/,\s*/).filter(Boolean),up:ui,upName:up.name,ex:up.wex||null,cycle:/(^|\s)Cycle\./.test(txt),minis:add.length?add.slice():null,one:!add.length&&/^(Grenades|Gear)$/.test(up.type)})} // p.17: arma de mini añadida solo la usa esa mini; Armament/Crew/Generator/Ordnance/Hardpoint cualquier mini; Grenades solo 1 mini por ataque (Gear: no especificado -> 1 mini)
  if(up.type==='Force')(u.forceUps=u.forceUps||[]).push(up.name);if(['Heavy Weapon','Armament','Ordnance'].includes(up.type))(u.bmUps=u.bmUps||[]).push(up.name);if(up.name==='Battlemaster')u.battlemaster=true;if(up.name==='Jedi Training, Force Adept')u.faAdept=true; // Force Adept: gastar (expend) mejoras de Fuerza -> agotarlas
  // Sidearm / Noncombatant en la miniatura añadida; Coraje y Velocidad modificados por la carta
  {const sd=/Sidearm: ([A-Za-z, ]+?)(?:\.|\s*\()/.exec(txt)||(up.weapons||[]).map(w=>/Sidearm: (Melee|Ranged)/.exec(w[3]||'')).find(Boolean);if(sd)(add.length?add:[0]).forEach(i=>{u.minis[i].sidearm=sd[1].toLowerCase();u.minis[i].sideUp=ui});if(/(^|\s)Noncombatant\./.test(txt)&&add.length)add.forEach(i=>{u.minis[i].nc=true});
   if(/Increase this unit's Courage by 1|courage is increased by 1|increases its \[courage icon\] by 1|increases its Courage(?: value)? by 1/i.test(txt))u.cbonus=(u.cbonus||0)+1;
   {const g2=/(?:increases its Courage(?: value)? by 1|loses AI) and gains ([^.]+)\./i.exec(txt);if(g2)for(const k of g2[1].split(/,\s*(?:and\s+)?|\s+and\s+/))if(KWOK.test(k.trim()))(u.kwAdd=u.kwAdd||[]).push(k.trim())}
   if(up.name==='Double-Bladed Lightsaber'){const hasC=((def.kw||[]).concat(u.kwAdd||[])).some(k=>/^Charge$/.test(k));(u.kwAdd=u.kwAdd||[]).push(hasC?'Tactical 1':'Charge')}
   {const c2=/Cache: (Aim|Dodge|Surge) \d and (Aim|Dodge|Surge) (\d)/.exec(txt);if(c2){const t=c2[2].toLowerCase(),n=+c2[3];u.cache=u.cache||{};u.cache[t]=(u.cache[t]||0)+n;u.tokens[t]=(u.tokens[t]||0)+n}}
   if(/changes its (?:Courage|\[courage icon\]) to "-"/i.test(txt))u.courDash=true;
   if(up.name!=='Trusted Agent'&&/regardless of Affiliation|even if they do not have the same Affiliation/i.test(txt)){ /* Trusted Agent: la carta permite EMITIR una Orden (no recibirla): se aplica solo al Comandante elegido (cardfx) */ const mAny=/Allied (Corps|\[faction icon\]) units (?:may|can) issue (?:this unit )?Orders?(?: to this unit)?|Allied (Corps|\[faction icon\]) units can issue this unit Orders/i.exec(txt);u.anyOrders=mAny?((mAny[1]||mAny[2])==='Corps'?{rank:'Corps'}:{fac:1}):true} // Tristan Wren: solo unidades Corps aliadas; Shaak Ti: solo unidades aliadas de su Facción; (Trusted Agent y similares: cualquiera)
   if(/(^|\s)Treat this unit's rank as Commander\./.test(txt))u.rank='Commander';
   if(/^Jedi Training, Master Duelist$/.test(up.name)){const hasB=((def.kw||[]).concat(u.kwAdd||[])).some(k=>/^Block$/.test(k));(u.kwAdd=u.kwAdd||[]).push(hasB?'Outmaneuver':'Block')}
   {const am=/changes its Affiliation to \[([^\]]+?)(?: icon)?\]/.exec(txt);if(am)u.aff=/hammer/i.test(am[1])?'Children of the Watch':am[1]}
   if(/Increase this unit's Speed by 1/i.test(txt))u.speedAdd=(u.speedAdd||0)+1;if(/increases its maximum Speed by 1/i.test(txt))u.speedAdd=(u.speedAdd||0)+1;
   {const cr=/gains the \[?(Pyke Syndicate|Black Sun)(?: icon)?\]? Affiliation/.exec(txt);if(cr)u.aff=cr[1]}
   if(/Reduce your maximum speed by 1|reduces its maximum Speed by 1|Reduce this unit's maximum Speed by 1/i.test(txt))u.speedAdd=(u.speedAdd||0)-1}
  /* Repair X: Capacity Y / Treat X: Capacity Y: contador de usos en la unidad */
  for(const g of txt.matchAll(/(Repair|Treat) (\d): Capacity (\d)/g))(u.caps=u.caps||[]).push({kind:g[1],x:+g[2],cap:+g[3],used:0,name:up.name,up:ui});
  // Cache: X N — fichas sobre la carta que la unidad puede gastar (persisten entre rondas hasta gastarse)
  for(const g of txt.matchAll(/Cache: (Aim|Dodge|Surge) (\d)/g)){const t=g[1].toLowerCase(),n=+g[2];u.cache=u.cache||{};u.cache[t]=(u.cache[t]||0)+n;u.tokens[t]=(u.tokens[t]||0)+n}
  for(const g of txt.matchAll(/(?:[Tt]his unit|\band) loses ([^.]+)\./g)){if(/Affiliation|until/i.test(g[1]))continue;const part=g[1].split(/\s+and gains\s/)[0].trim();(u.kwLost=u.kwLost||[]).push(/^AI(: .+)?$/.test(part)?part:part)}
  if(/^Combat Armor/.test(up.name)){u.defCol='red';u.noSurgeDef=true} // icono verificado en la carta: dado de defensa rojo (relleno) en lugar de blanco (contorno); pierde Surge: block
  // acciones de carta escritas sin «This unit gains» (p. ej. Imperial Probe Droid: «[free action] Observe 1.»); no para Counterpart ni cartas con miniatura propia de contrapartida
  if(!up.cpw&&!/Counterpart:/.test(txt))for(const g of txt.matchAll(/(?:^|\.\s+)\[(free|card) action\] (Observe|Spotter|Bolster|Strategize|Quick Thinking|Take Cover) ?(\d)?\s*\./g)){const k=g[2]+(g[3]?' '+g[3]:'')+(g[1]==='free'?' (free action)':' (action)');if(!(u.kwAdd||(u.kwAdd=[])).includes(k))u.kwAdd.push(k)}
  // tablas de surge concedidas por la carta
  {const ms=/[Tt]his unit gains[^.]*Surge: ?(crit|hit)/.exec(txt);if(ms&&!/While this weapon/.test(txt))u.surgeAtk=ms[1];if(/[Tt]his unit gains[^.]*Surge: ?block/.test(txt))u.surgeDef='block'}
  for(const tx_ of [txt].concat(up.cpw?['This unit gains '+txt.split(/\.\s+/).filter(x=>x&&!/^(Counterpart:|\[Counterpart|\[counterpart)/i.test(x.trim())).map(x=>x.trim().replace(/\.$/,'')).join(', ')+'.']:[]))for(const g of tx_.matchAll(/((?<=^|[.\]]\s*))[Tt]his unit (?:gains|has) ([^.]+)\./g)){for(let k of (()=>{const ai=[];const rest=g[2].replace(/AI: ([A-Za-z]+(?:,\s*[A-Za-z]+)*)/g,(m_)=>{ai.push(m_);return ''});return ai.concat(rest.split(/,\s*(?:and\s+)?|\s+and\s+/).filter(x=>x.trim()))})()){const pre=/^\[([^\]]+)\]\s*/.exec(k.trim());k=k.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(KWOK.test(k)){
     // acciones de carta concedidas: mismo formato que en las cartas de unidad ("X (action)" / "X (free action)")
     if(pre&&/action/i.test(pre[1])&&/^(Jump|Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Master Storyteller|Distract)/.test(k))k+=/free/i.test(pre[1])?' (free action)':' (action)';
     (u.kwAdd=u.kwAdd||[]).push(k);if(add.length&&!/has (?:this keyword|these rules) even if/i.test(txt))(u.kwUp=u.kwUp||[]).push({k,up:ui})}}}}}
// ---------- creación ----------
function newGame(D,specs,seed,opts){opts=opts||{};
 const S={v:1,rng:seed>>>0,round:1,phase:'command',sub:'select',format:opts.format||'standard',blue:opts.blue||0,priority:null,turn:null,
  players:[],units:{},log:[],terrain:opts.terrain||[],cur:null,passed:[false,false],vp:[0,0]};
 let uid=1;
 specs.forEach((sp,p)=>{const P={name:sp.name||('Jugador '+(p+1)),faction:sp.faction,assets:(sp.assets||[]).slice(),hand:sp.hand.slice(),bf:sp.bf||null,creed:sp.creed||null,traits:sp.traits||null,played:null,discard:[],pool:[],pass:0,orderedBy:[],commander:null,units:[]};
  for(const e of sp.units){const def=D.units[e.id];const id='u'+(uid++);
   S.units[id]={uid:id,owner:p,def:e.id,upgrades:(e.upgrades||[]).slice(),minis:Array.from({length:def.nmini===0?0:(def.nmini||1)},()=>({x:null,y:null,ang:0,wounds:0})),
    deployed:false,defeated:false,tokens:{suppression:0,aim:0,dodge:0,surge:0,standby:0},order:null,activated:false};applyUpgrades(D,S.units[id]);if(!S.units[id].minis.length)S.units[id].minis.push({x:null,y:null,ang:0,wounds:0});if(e.tours&&e.tours.kw&&e.tours.kw.length)S.units[id].kwAdd=(S.units[id].kwAdd||[]).concat(e.tours.kw);if(e.tours&&e.tours.wt)for(const m of S.units[id].minis)m.wt=(def.w||1)+e.tours.wt;if(e.tours){S.units[id].tours={dossier:e.tours.dossier,comm:(e.tours.comm||[]).slice(),fatigue:e.tours.fatigue||0,shaken:e.tours.shaken||0,cour:e.tours.cour||0,res:e.tours.res||0,used:{},trait:e.tours.trait||null,high:e.tours.high||null,atrait:e.tours.atrait||null,atRank:e.tours.atRank||null,sb:(e.tours.sb||[]).slice(),wound:e.tours.wound||0,dsc:!!e.tours.dsc,resDash:!!e.tours.resDash,paragon:!!e.tours.paragon,dossier:e.tours.dossier==null?null:e.tours.dossier};if(e.tours.courDash)S.units[id].courDash=true;for(const kp of (e.tours.kwSwap||[])){S.units[id].kwLost=(S.units[id].kwLost||[]).concat([kp[0]]);(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(kp[1])}}P.units.push(id)}
  S.players.push(P)});
 CardFx.bfSetup(D,S);
 // Flawed (cartas Flaw): cada unidad con Flawed añade su carta Flaw a la mano del oponente (no es carta de mando). Se juega al inicio de la Fase de Mando.
 {const FL={'Not A Story The Jedi Would Tell':['Anakin Skywalker'],'Developing Sympathies':['Agent Kallus'],"I've Altered The Deal":['Lando Calrissian']};
  for(const id in S.units){const u=S.units[id],nm=D.units[u.def].name;for(const f in FL)if(FL[f].includes(nm)){const up=D.upgrades.findIndex(x=>x&&x.name===f);if(up>=0)(S.players[1-u.owner].flaws=S.players[1-u.owner].flaws||[]).push({id:up,name:f,src:id,used:false})}}}
 if(opts.mission&&/^tp:/.test(String(opts.mission))&&opts.blue===undefined){opts=Object.assign({},opts,{blue:opts.tpOwner||0});S.blue=opts.blue} // Turning Point: el dueño del Story Arc es el jugador Azul
 if(opts.mission){ // Determinar azul: 4 dados de ataque negros (más Crits, luego Hits, luego Surges; repetir si empata)
  if(opts.blue===undefined&&S.format==='recon'){const d=rollRedDef(S);S.blueRoll=d;S.blue=d==='block'?0:1} // Recon (DOC13, Setup 5): un jugador tira 1 dado rojo de defensa; con Block es el Azul, si no es el Rojo (el otro es el Azul)
  else if(opts.blue===undefined){const roll=()=>{let h=0,c=0,su=0;for(let i=0;i<4;i++){const r=Math.floor(rnd(S)*8);if(r<3)h++;else if(r===3)c++;else if(r===4)su++}return [c,h,su]};
   let a,b;do{a=roll();b=roll()}while(a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]);S.blue=(a[0]!==b[0]?a[0]>b[0]:a[1]!==b[1]?a[1]>b[1]:a[2]>b[2])?0:1}
  S.mission=Mission.setup(D,S,()=>rnd(S),opts.mission);
  if(opts.calamity&&Calamity.init(S,opts.calamity))opts=Object.assign({},opts,{advantage:[null,null]}); // Entornos Peligrosos: sin Advantage Cards
  if(opts.cards!==false&&S.mission){CardFx.setup(D,S,mkX(S),opts);settle(D,S,[])}}
 return S}
const rankOf=(D,u)=>u.rank||D.units[u.def].rank;
const alive=(S,p)=>S.players[p].units.filter(id=>!S.units[id].defeated);
// Nov-2026 (legion.takras.net/issue_order): se nomina 1) una unidad de rango Commander; si no hay, 2) un Operative o una unidad con Field Commander; si no hay, 3) una unidad Trooper; si no hay ninguna, no se nomina Commander (Promote ya no existe)
const nomTier=(D,S,p)=>{const al=alive(S,p);let c=al.filter(id=>rankOf(D,S.units[id])==='Commander');if(c.length)return c;c=al.filter(id=>rankOf(D,S.units[id])==='Operative'||(Attack.hasK(D,S.units[id],/^Field Commander/)&&!(S.units[id].kwLost||[]).includes('Field Commander')));if(c.length)return c;return al.filter(id=>/Trooper/.test(D.units[S.units[id].def].type||''))};
const hasCommander=(S,D,p)=>nomTier(D,S,p).length>0;
// ---------- reductor ----------
function badCoord(o,d){if(!o||typeof o!=='object'||d>8)return false;for(const k of ['x','y','ang']){const v=o[k];if(v!==undefined&&v!==null&&typeof v!=='number')return true}for(const k in o){if(o[k]&&typeof o[k]==='object'&&badCoord(o[k],d+1))return true}return false}
function nonFinite(o,d){if(typeof o==='number')return !isFinite(o);if(typeof o==='function')return true;if(o&&typeof o==='object'&&d<12){for(const k in o)if(nonFinite(o[k],d+1))return true}return false}
function apply(D,S0,a){CardFx.setD(D);try{return apply_(D,S0,a)}catch(e){return {error:'acción malformada: '+String(e&&e.message||e).slice(0,80)}}}
function apply_(D,S0,a){if(!a||typeof a!=='object'||Array.isArray(a))return {error:'acción inválida'};if(nonFinite(a,0))return {error:'acción con número no finito'};if(badCoord(a,0))return {error:'acción con coordenada o ángulo no numérico'};if(a.p!==undefined&&a.p!==0&&a.p!==1)return {error:'jugador inválido'};Mission.setD(D);
 // respuesta a una elección del defensor dentro de un ataque: se repite la acción original con la respuesta anotada
 const p0=S0.pend&&S0.pend[0];
 if(a.t==='decide'&&p0&&p0.eff==='atkAsk'){if(a.p!==p0.p)return {error:'no te toca decidir'};if(!p0.opts.includes(a.choice))return {error:'opción no válida'};
  const S1=JSON.parse(JSON.stringify(S0));S1.pend.shift();S1.atkAns=Object.assign({},S1.atkAns,{[p0.data.key]:a.choice});const r=apply(D,S1,p0.data.a);
  return r}
 Attack.ASK.seq=0;let r;
 try{r=apply0(D,S0,a);if(r.error)return r;settle(D,r.state,r.events)}
 catch(e){if(!e||!e.ask)throw e;const q=e.ask;const S1=JSON.parse(JSON.stringify(S0));S1.pend=S1.pend||[];
  S1.pend.unshift({k:'choice',p:q.p,eff:'atkAsk',opts:q.opts,data:Object.assign({a,key:q.key,kind:q.kind},q.data)});
  return {state:S1,events:q.events.filter(x=>!x.seen).concat([{t:'atkAsk',kind:q.kind,unit:q.data.unit,p:q.p}])}}
 aidCheck(D,S0,r.state);teamCheck(D,S0,r.state,r.events);acnCheck(D,S0,r.state,r.events);vodCheck(D,r.state,r.events);Mission.afterAction(D,S0,r.state,r.events);CardFx.dropFx(D,r.state,mkX(r.state),r.events);CardFx.drAdvFx(D,r.state,mkX(r.state),r.events);CardCmd.tokWatch(D,S0,r.state,r.events);CardCmd.questionCheck&&CardCmd.questionCheck(D,S0,r.state,r.events);
 if(r.state.phase!=='over'&&r.state.phase!=='setup'&&r.state.phase!=='deploy'){const lf=r.state.players.map((_,i)=>alive(r.state,i).length);if(lf[0]===0||lf[1]===0){r.state.phase='over';r.state.sub=null;r.state.winner=lf[0]?0:(lf[1]?1:null);r.events.push({t:'gameOver',winner:r.state.winner})}} // p.5: si en cualquier momento solo un jugador tiene unidades sin derrotar, la partida termina
 delete r.state.atkAns;r.events=r.events.filter(x=>!x.seen);return r}

/* Adaptive Combat Network: cuando OTRA unidad equipada con la carta sufre >=1 Heridas, el jugador puede agotar esta carta; si lo hace, su unidad gana 1 Aim. */
function acnCheck(D,S0,S,ev){if(!S||!S.units||!S0.units)return;const eq=Object.keys(S.units).filter(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed&&Attack.upHas(D,u,'Adaptive Combat Network')});if(eq.length<2&&!Object.keys(S.units).some(id=>Attack.upHas(D,S.units[id],'Adaptive Combat Network')))return;
 for(const w of Object.keys(S.units)){const U=S.units[w],U0=S0.units[w];if(!U||!U0||!Attack.upHas(D,U,'Adaptive Combat Network'))continue;if(!(Attack.woundsOn(U)>Attack.woundsOn(U0)||(U.defeated&&!U0.defeated)))continue;
  for(const y of eq){if(y===w||S.units[y].owner!==U.owner||!Attack.upReady(D,S.units[y],'Adaptive Combat Network'))continue;
   CardFx.push(S,{k:'choice',p:U.owner,eff:'acnUse',opts:['use','skip'],data:{uid:y,src:w,txt:'Adaptive Combat Network: '+D.units[U.def].name+' sufre Heridas. ¿Agotar la carta de '+D.units[S.units[y].def].name+' para que gane 1 Aim?',optl:{use:'Agotar la carta y ganar 1 Aim',skip:'No usar'}}})}}}
/* Victory or Death (FAQ): cuando una unidad aliada con la keyword sufre 1+ Heridas de un ataque enemigo, tras resolver el ataque puede ganar 1 Supresión; si lo hace, puede ganar 1 Aim o 1 Dodge. Se pregunta al jugador (supp = solo la Supresión). */
function vodCheck(D,S,ev){if(!S||!S.units||!ev)return;const seen={};for(const e of ev){if(e.t!=='atkSum'||!(e.wounds>0)||seen[e.def])continue;const U=S.units[e.def],A=S.units[e.atk];if(!U||!A||U.owner===A.owner||U.defeated||!U.deployed||!Attack.hasK(D,U,/^Victory or Death$/i))continue;seen[e.def]=1;
  CardFx.push(S,{k:'choice',p:U.owner,eff:'vod',opts:['skip','aim','dodge','supp'],data:{uid:e.def,txt:'Victory or Death: '+D.units[U.def].name+' ha sufrido Heridas de un ataque. ¿Ganar 1 Supresión (y entonces 1 Aim o 1 Dodge)?',optl:{skip:'No',aim:'Ganar 1 Supresión y 1 Aim',dodge:'Ganar 1 Supresión y 1 Dodge',supp:'Ganar solo 1 Supresión'}}})}}
/* Aid: Afiliación/tipo (p.46): cada ficha de Aim, Dodge o Surge que gane la unidad puede ir a otra unidad aliada indicada a Range 2 y en LOS; la unidad con Aid gana 1 Supresión. Elige el jugador ficha a ficha. */
/* Teamwork: Nombre — si una de las dos unidades gana Aim/Dodge estando a Range 2 de la otra, la otra gana 1 ficha del mismo tipo (automático, se anuncia) */
function teamCheck(D,S0,S,ev){if(!S||!S.units||!S0.units||S.over)return;const gains=[];
 for(const id in S.units){const u=S.units[id],o=S0.units[id];if(!o||u.defeated||!u.deployed)continue;for(const tok of ['aim','dodge']){const g=(u.tokens[tok]||0)-(o.tokens[tok]||0)-((u.twRecv&&u.twRecv[tok])||0);if(g>0)gains.push([id,tok,g])}}
 for(const id in S.units)delete S.units[id].twRecv;
 const give=(from,tok,n)=>{const u=S.units[from];const nm=D.units[u.def].name;const ks=Attack.ukw(D,u).filter(k=>/^Teamwork: /.test(k)).map(k=>k.slice(10).trim());
  for(const pid of withinAllies(D,S,from,12)){const V=S.units[pid];const vn=D.units[V.def].name;const vk=Attack.ukw(D,V).filter(k=>/^Teamwork: /.test(k)).map(k=>k.slice(10).trim());
   if(ks.includes(vn)||vk.includes(nm)){V.tokens[tok]=(V.tokens[tok]||0)+n;V.twRecv=V.twRecv||{};V.twRecv[tok]=(V.twRecv[tok]||0)+n;ev.push({t:'upfx',unit:pid,up:'Teamwork',txt:'gana '+n+' '+tok+' porque '+nm+' ganó '+tok});}}};
 for(const [id,tok,n] of gains)give(id,tok,1); /* Teamwork: «the other unit gains 1 token of the same type» = SIEMPRE 1, aunque la unidad haya ganado varias */for(const id in S.units)delete S.units[id].twRecv}
function aidCheck(D,S0,S){if(!S||!S.units||!S0.units||S.over)return;for(const id in S.units){const u=S.units[id],o=S0.units[id];if(!o)continue;const rc=u.aidRecv||{};delete u.aidRecv;if(u.defeated||!u.deployed)continue;if(CardCmd.sState&&CardCmd.sState(D,S,id).sup)continue; /* FAQ Aid: «if it is not Suppressed» */
  const ks=Attack.ukw(D,u).filter(k=>/^Aid:/i.test(k));if(!ks.length)continue;const specs=ks.map(k=>k.replace(/^Aid:\s*/i,'').replace(/\s+units?$/i,'').trim().toLowerCase());
  const cand=Object.keys(S.units).filter(x=>{const V=S.units[x];if(x===id||V.owner!==u.owner||V.defeated||!V.deployed)return false;const dv=D.units[V.def],t=dv.type.trim().toLowerCase(),af=String(V.aff||dv.aff||'').toLowerCase(),nm=dv.name.toLowerCase();
   return specs.some(sp=>t===sp||t.endsWith(' '+sp)||af===sp||nm===sp||(sp==='ewok trooper'&&af==='bright tree'&&/trooper$/.test(t))||(/^non-/.test(sp)&&String(dv.faction||'').toLowerCase()!==sp.slice(4)))&&Attack.standbyOk(D,S,id,x,12.001)});if(!cand.length)continue;
  for(const tok of ['aim','dodge','surge']){const g=(u.tokens[tok]||0)-(o.tokens[tok]||0)-(rc[tok]||0);for(let i=0;i<g;i++)CardFx.push(S,{k:'choice',p:u.owner,eff:'aid',opts:cand.concat(['keep']),data:{uid:id,tok,txt:'Aid: '+D.units[u.def].name+' gana 1 '+tok+'. ¿Dársela a otra unidad aliada (y ganar 1 Supresión)?',optl:{keep:'Quedársela'}}})}}}
// Contexto para las cartas (RNG del estado, movimientos libres)
function decidePriority(D,S,ev){ // Revelar cartas → (Command and Control Uplink) → determinar prioridad; las cartas con Uplink cuentan 1 pip menos hasta el final de la Ronda
   const adj=S.pipAdj||[0,0];const pips=S.players.map((q,i)=>q.played===null?99:Math.max(0,D.commands[q.played].pip-(adj[i]||0)));
   for(const id in S.units){const U=S.units[id];if(U.defeated||!(D.units[U.def].kw||[]).includes('My Mood Is Based On Profit'))continue;const q=S.players[U.owner];if(q.played===null)continue;const x=Math.max(1,(D.commands[q.played].pip||0)-(adj[U.owner]||0));if(U.xval!==x){U.cbonus=(U.cbonus||0)-(U.xcb||0)+(x-1);U.xcb=x-1;U.xval=x;ev.push({t:'upfx',unit:id,up:'My Mood Is Based On Profit',txt:'X = '+x+' (pips de la carta de mando)'})}}
   // One Step Ahead (glosario): tras revelar las cartas y antes de resolver sus efectos, un Movimiento de Velocidad 1 (si los pips no coinciden: una unidad con la palabra clave; si coinciden: cualquier unidad aliada en el campo)
   {const pr=S.players.map(q=>q.played===null?null:D.commands[q.played].pip);if(pr[0]!==null&&pr[1]!==null)for(const p of [S.blue,1-S.blue]){const dep=alive(S,p).filter(id=>S.units[id].deployed&&!S.units[id].defeated);const osa=dep.filter(id=>Attack.hasK(D,S.units[id],/^One Step Ahead$/i));if(!osa.length)continue;
     const o=(pr[0]===pr[1]?dep:osa);CardFx.push(S,{k:'choice',p,eff:'osa',opts:o.concat(['skip']),data:{txt:'One Step Ahead: '+(pr[0]===pr[1]?'los pips coinciden: elige una unidad aliada para que haga un Movimiento de Velocidad 1':'los pips no coinciden: una unidad con One Step Ahead puede hacer un Movimiento de Velocidad 1')}})}}
   CardFx.bfRevealed(D,S,S.players.map(q=>q.played===null?null:D.commands[q.played].pip));
   // Determinar prioridad (Nov-2026, legion.takras.net/command_phase): el jugador con MENOS pips ELIGE qué jugador tiene prioridad; empate: dado rojo (bloqueo: lo elige quien tiró; otro resultado: el otro jugador); sin carta jugable: el otro jugador tiene prioridad automáticamente
   // Cunning / Interrogate (takras): en un empate el controlador queda Favored; un jugador Favored puede repetir el dado; si ambos son Favored ninguno puede
   const none=[0,1].filter(i=>S.players[i].played===null);
   let first,chooser=null,auto=false;
   if(none.length===1){first=1-none[0];auto=true}
   else if(none.length===2){first=rollRedDef(S)==='block'?S.blue:1-S.blue;auto=true;ev.push({t:'tiebreak',winner:first})}
   else if(pips[0]!==pips[1])chooser=pips[0]<pips[1]?0:1;
   else{chooser=rollRedDef(S)==='block'?S.blue:1-S.blue;ev.push({t:'tiebreak',winner:chooser})}
   if(chooser!==null){first=chooser;S.prioPend=chooser;
    if(pips[0]===pips[1]){const fav=[0,1].map(pi=>alive(S,pi).some(id=>{const U=S.units[id];return Attack.hasK(D,U,/^Cunning$/i)||(U.deployed&&Attack.hasK(D,U,/^Interrogate$/i)&&Object.keys(S.units).some(fid=>{const V=S.units[fid];return V.owner!==U.owner&&!V.defeated&&V.deployed&&(rankOf(D,V)==='Commander'||Attack.hasK(D,V,/^Field Commander$/i))&&unitWithin(D,S,id,fid,6)}))}));
     if(fav[0]!==fav[1]){const fp=fav[0]?0:1;if(chooser!==fp){ev.push({t:'cunning',winner:fp});CardFx.push(S,{k:'choice',p:fp,eff:'favRoll',opts:['reroll','keep'],data:{fav:fp,chooser,txt:'Estás Favored (Cunning/Interrogate): ¿repites el dado rojo que decide la prioridad? (ahora elige el rival)',optl:{reroll:'Repetir el dado',keep:'Mantener'}}})}}}
    if(!(S.pend||[]).some(x=>x.eff==='favRoll'))CardFx.push(S,{k:'choice',p:chooser,eff:'prioChoice',opts:['me','opp'],data:{chooser,txt:'Prioridad: eliges qué jugador tiene prioridad esta Ronda (activa primero)',optl:{me:'Tengo prioridad yo',opp:'Tiene prioridad el rival'}}})}
   S.priority=first;S.sub='nominate';S.turn=first;ev.push({t:'reveal',priority:first});CardCmd.onReveal(D,S,mkX(S),ev);TFX.onReveal(D,S,ev);TFX.onCardPlayed(D,S,ev)}
function mkX(S){return {rollRed:S2=>rollRedDef(S2),reorient:(D2,S2,swap)=>{S2.mission=Mission.setup(D2,S2,()=>0,S2.mission.name,swap)},meleeAdvance:(D,S2,uid,prev,ev)=>meleeAdvance(D,S2,uid,prev,ev),meleeContacts:(D,S2)=>meleeContacts(D,S2),flipUp:(D,u,n)=>flipUp(D,u,n),withinFoes:(D,S2,uid,d)=>withinFoes(D,S2,uid,d),rnd:()=>rnd(S),applyIndep:(D,S2,id,ev,U,t)=>applyIndep(D,S2,id,ev,U,t),rangedOnly:(D,S2,uid,ch)=>rangedOnly(D,S2,uid,ch),moveFree:(D,S2,uid,pt,speed,ev,opt)=>moveFree(D,S2,uid,pt,speed,ev,opt),testFree:(D,S2,uid,pt,speed,opt)=>testFree(D,S2,uid,pt,speed,opt),upActTgt:(D,S2,uid,name)=>pushUpActTgt(D,S2,uid,name),upActRun:(D,S2,uid,name,ev)=>runUpAct(D,S2,uid,name,ev)}}
// Se ejecuta tras cada acción: cuando la cola de decisiones queda vacía, continúa lo que estaba en espera
const speedOf=(D,u)=>u.speedRound||Math.max(0,D.units[u.def].speed+(u.speedAdd||0)); // velocidad máxima efectiva (Burst of Speed...)
function withinAllies(D,S,uid,d){const u=S.units[uid];const um=u.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,u,i).shape).filter(Boolean);return Object.keys(S.units).filter(id=>{const V=S.units[id];return id!==uid&&V.owner===u.owner&&!V.defeated&&V.deployed&&V.minis.some((m,i)=>!m.dead&&um.some(s=>Geo.gap(s,Attack.miniShape(D,V,i).shape)<=d+0.001))})}
function vehicleDamage(D,S,ev){for(const id in S.units){const u=S.units[id];if(u.vdmgDone||u.defeated)continue;const d=D.units[u.def];if(!/Vehicle$/.test((d.type||'').trim()))continue;const res=parseInt(d.res,10)+((u.tours&&u.tours.res)||0);if(!(res>0)||(u.tours&&u.tours.resDash))continue;
  if(Attack.woundsOn(u)>=res){u.vdmgDone=true;u.tokens.vdmg=1;ev.push({t:'vdmg',unit:id})}}}
// p.18: si todas las minis añadidas por una carta de Mejora caen, la unidad deja de beneficiarse de las reglas de esa carta (palabras clave incluidas)
function lostUpgrades(D,S,ev){for(const id in S.units){const u=S.units[id];if(!u.kwUp||!u.kwUp.length)continue;const keep=[];for(const e of u.kwUp){if(u.minis.some(m=>m.up===e.up&&!m.dead)){keep.push(e);continue}
   const j=(u.kwAdd||[]).indexOf(e.k);if(j>=0)u.kwAdd.splice(j,1);ev.push({t:'upLost',unit:id,kw:e.k,up:e.up})}u.kwUp=keep}}
function newLeaderAsk(D,S,ev){const seen={};for(const e of ev){if(e.t!=='newLeader'||e.done||seen[e.unit])continue;seen[e.unit]=1;const U=S.units[e.unit];if(!U||U.defeated||S.pend.some(x=>x.eff==='newLeader'&&x.data.uid===e.unit))continue;
  let live=U.minis.map((m,i)=>m.dead||m.cp?-1:i).filter(i=>i>=0);if(live.some(i=>!U.minis[i].nc))live=live.filter(i=>!U.minis[i].nc);if(live.length<2)continue;const optl={};live.forEach(i=>{const m=U.minis[i];optl[i]='Miniatura '+(i+1)+' ('+Math.round(m.x*10)/10+', '+Math.round(m.y*10)/10+')'+((m.wounds||0)?' · '+m.wounds+' heridas':'')});
  CardFx.push(S,{k:'choice',p:U.owner,eff:'newLeader',opts:live.map(String),data:{uid:e.unit,optl,name:D.units[U.def].name+': el líder fue derrotado; elige la nueva miniatura líder'}})}}
// Cartas que se pueden voltear cuando miniaturas de la unidad son derrotadas (Cassian Andor): el jugador decide
function defeatFlipAsk(D,S,ev){const seen={};for(const e of ev){if(e.t!=='down'||e.dfDone||seen[e.unit])continue;seen[e.unit]=1;const U=S.units[e.unit];if(!U||U.defeated)continue;
  for(const i_ of U.upgrades||[]){const x_=D.upgrades[i_];if(x_&&/When 1 or more miniatures in this unit are defeated, you may flip this card/.test(x_.txt||'')&&flipPartner(D,x_.name)>=0&&!S.pend.some(q=>q.eff==='upFlip'&&q.data.uid===e.unit&&q.data.up===x_.name))
   CardFx.push(S,{k:'choice',p:U.owner,eff:'upFlip',opts:['skip','flip'],data:{uid:e.unit,up:x_.name,txt:'Miniatura derrotada: ¿voltear «'+x_.name+'» a «'+D.upgrades[flipPartner(D,x_.name)].name+'»?',optl:{flip:'Voltear',skip:'No'}}})}
  e.dfDone=true}}
// Wingman: Unit Name/Unit Type — una vez por Turno, cuando la unidad gana una ficha de Aim o Dodge, una unidad aliada con ese nombre/tipo gana una ficha del mismo tipo (la ganada por Wingman no activa otro Wingman). Detecta la ganancia comparando con la foto de fichas anterior.
function wingmanScan(D,S,ev){const first=!S.wmSnap;const snap=S.wmSnap||(S.wmSnap={});
 if(!first)for(const id in S.units){const U=S.units[id];const sn=snap[id]||{aim:0,dodge:0};const g=[];if((U.tokens.aim||0)>sn.aim)g.push('aim');if((U.tokens.dodge||0)>sn.dodge)g.push('dodge');
  if(g.length&&!U.defeated&&U.deployed&&U.wmTurn!==(S.tseq||0)){const k=Attack.ukw(D,U).find(x=>/^Wingman: /.test(x));if(k){const nm=k.replace(/^Wingman: /,'').trim().toLowerCase();
   const cand=Object.keys(S.units).filter(i=>{const V=S.units[i];if(i===id||V.owner!==U.owner||V.defeated||!V.deployed)return false;const dv=D.units[V.def];return dv.name.toLowerCase()===nm||String(dv.type||'').trim().toLowerCase()===nm});
   if(cand.length){U.wmTurn=S.tseq||0;ev.push({t:'kwtok',unit:id,kw:k,n:1,tok:'una unidad aliada gana una ficha del mismo tipo'});
    if(g.length>1)CardFx.push(S,{k:'choice',p:U.owner,eff:'wingType',opts:g,data:{uid:id,cand,txt:k+': has ganado Aim y Dodge a la vez; ¿qué ficha gana la unidad aliada?',optl:{aim:'Aim',dodge:'Dodge'}}});
    else CardFx.push(S,{k:'units',p:U.owner,eff:'wingman',cand,min:1,max:1,data:{uid:id,tok:g[0],txt:k+': elige la unidad aliada que gana 1 ficha de '+g[0]}})}}}}
 if(S.pend&&S.pend.length)return;for(const id in S.units){const U=S.units[id];snap[id]={aim:U.tokens.aim||0,dodge:U.tokens.dodge||0}}}
function settle(D,S,ev){if(S.cal)Calamity.refresh(D,S);try{CardCmd.noteDefeats(D,S,ev)}catch(e){}wingmanScan(D,S,ev);if(TFX)TFX.settleFx(D,S,ev);newLeaderAsk(D,S,ev);defeatFlipAsk(D,S,ev);vehicleDamage(D,S,ev);lostUpgrades(D,S,ev);CardCmd.refreshDyn(D,S);let guard=0;
 while(guard++<20){
  if(S.pend&&S.pend.length)return;
  if(S.phase==='setup'){const r=CardFx.afterPend(D,S,mkX(S));if(S.pend&&S.pend.length)continue;if(r==='startGame'){startCommand(S,D,ev);continue}return}
  if(S.afterIssue){const ai=S.afterIssue;S.afterIssue=null;if(ai.done)createPools(S,D,ev);else{S.turn=ai.next;if(S.adv)CardFx.beginIssue(D,S,mkX(S),S.turn,ev)}continue}
  if(S.cur&&S.cur.needRally){S.cur.needRally=false;doRally(D,S,ev);continue}
  if(S.cur&&S.cur.rally2){S.cur.rally2=false;doRally2(D,S,ev);continue}
  if(S.phase==='end'){endPhase2(S,D,ev);continue}
  if(S.ttwDraw&&!(S.pend&&S.pend.length)){const t=S.ttwDraw;S.ttwDraw=null;const PP=S.players[t.p];let rk=t.rank;if(rk!==null&&rk!==undefined){const ix=PP.pool.indexOf(rk);if(ix>=0)PP.pool.splice(ix,1);else rk=null}if(rk===null||rk===undefined){if(!PP.pool.length)continue;rk=PP.pool.splice(Math.floor(rnd(S)*PP.pool.length),1)[0]}finishDraw(D,S,t.p,rk,ev);continue}
  if(S.phase==='command'&&S.sub==='aceWait'&&!(S.pend&&S.pend.length)){revealRest(D,S,ev);continue}
  if(S.phase==='command'&&S.sub==='uplinkWait'&&!(S.pend&&S.pend.length)){decidePriority(D,S,ev);continue}
  if(S.phase==='end3'){endPhase3(S,D,ev);continue}
  return}}
function apply0(D,S0,a){const S=JSON.parse(JSON.stringify(S0));const ev=[];const err=m=>({error:m});
 const P=a.p!==undefined?S.players[a.p]:null;
 if(S.pend&&S.pend.length&&a.t!=='decide'&&a.t!=='prepPick')return err('decisión pendiente');
 switch(a.t){
 case 'setGuardian':{S.noGuardian=S.noGuardian||[false,false];S.noGuardian[a.p]=!a.on;return {state:S,events:[]}}
 case 'prepPick':{ // el jugador elige qué unidad con Prepared Position despliega ahora (intercambia el turno de despliegue entre sus propias unidades)
  const pd=S.pend&&S.pend[0];if(!pd||pd.eff!=='prepDeploy'||pd.p!==a.p)return err('no hay despliegue pendiente');
  const j=S.pend.findIndex((q,i)=>i>0&&q.eff==='prepDeploy'&&q.p===a.p&&q.uid===a.uid);
  if(pd.uid===a.uid)return {state:S,events:[]};if(j<0)return err('esa unidad no se despliega ahora');
  const q=S.pend[j];[pd.uid,q.uid]=[q.uid,pd.uid];[pd.optional,q.optional]=[q.optional,pd.optional];return {state:S,events:[]}}
 case 'decide':{
  if(!S.pend||!S.pend.length)return err('sin decisión pendiente');const pd=S.pend[0];if(pd.p!==a.p)return err('no es su decisión');
  const r=CardFx.resolve(D,S,mkX(S),pd,a,ev);if(r.error)return err(r.error);break}
 case 'selectCard':{
  if(S.phase!=='command'||S.sub!=='select')return err('fase');
  if(P.played!==null)return err('ya elegida');
  if(!P.hand.includes(a.card))return err('carta no en mano');
  if(!hasCommander(S,D,a.p)&&!a.force)return err('sin Commander/Operative: no puede jugar carta');
  {const nd=cardNeed(D,D.commands[a.card]);if(nd&&!a.force&&!alive(S,a.p).some(id=>nd(D,S.units[id])))return err('esa carta exige nominar a un Commander que no tienes en juego')}
  {const o=parseOrders(D.commands[a.card].units);if(o.named.length&&!a.force){const ks=alive(S,a.p).map(id=>cardKey(D.units[S.units[id].def].name));const ok=o.any?o.named.some(k=>ks.includes(k)):o.named.every(k=>ks.includes(k));if(!ok)return err('esa carta pertenece a una unidad que no está en tu ejército o ha sido derrotada')}}
  if(S.round===1&&!a.force){const mu=P.hand.filter(c=>{const w=CardCmd.MUST1[D.commands[c].name];return w&&c!==a.card&&CardCmd.byName(D,S,a.p,w).length>0});if(mu.length)return err('«'+D.commands[mu[0]].name+'» debe elegirse en la Ronda 1')}
  if(S.round===1&&!a.force&&D.commands[a.card].name==='You Have Something I Want')return err('«You Have Something I Want» no puede elegirse en la Ronda 1');
  {const sb=CardCmd.selectBlocked(D,S,a.p,a.card);if(sb&&!a.force)return err(sb)}
  if(D.commands[a.card].name==='The Hand Thing'&&!a.force)return err('«The Hand Thing» no puede elegirse en la Fase de Mando');
  if(P.noLando===S.round&&!a.force&&/LANDO CALRISSIAN/i.test(D.commands[a.card].units||''))return err("I've Altered The Deal: no puedes usar cartas de mando de Lando Calrissian esta Ronda");
  if((P.noSel||[]).includes(a.card)&&!a.force)return err('esa carta fue devuelta por Change of Plans y no puede elegirse ahora');
  P.played=a.card;
  {const OP=S.players[1-a.p];if(OP.isb&&OP.isb.round<S.round){P.hand=P.hand.concat(P.aside||[]);P.aside=[];OP.discard.push(OP.isb.card);OP.isb=null}}
  if(S.players.every(q=>q.played!==null||!hasCommander(S,D,S.players.indexOf(q)))){ // revelar
   S.pipAdj=[0,0];{const aces=[];for(const p_ of[0,1]){const Q=S.players[p_];if(Q.played!==null&&D.commands[Q.played].name==='Change of Plans'&&CardCmd.byName(D,S,p_,'Han Solo').length)aces.push([p_,null]);if(Q.played===null||D.commands[Q.played].name==='Ace Up His Sleeve')continue;const ai_=Q.hand.find(i=>D.commands[i].name==='Ace Up His Sleeve');if(ai_!==undefined&&CardCmd.byName(D,S,p_,'Lando Calrissian').length)aces.push([p_,ai_])}
    if(aces.length){S.sub='aceWait';S.turn=null;for(const [p_,ai_] of aces)if(ai_===null)CardFx.push(S,{k:'choice',p:p_,eff:'changePlans',opts:['use','skip'],data:{txt:'Change of Plans: ¿descartas esta carta para devolver la carta de mando del rival a su mano y volver a elegir carta? (el rival no podrá elegir esa carta)',optl:{use:'Descartar y volver a elegir',skip:'No'}}});else CardFx.push(S,{k:'choice',p:p_,eff:'aceSwap',opts:['use','skip'],data:{card:ai_,txt:'Ace Up His Sleeve: ¿devuelves tu carta revelada a tu mano y juegas esta carta en su lugar?',optl:{use:'Jugar Ace Up His Sleeve',skip:'No'}}})}else revealRest(D,S,ev)}}
  break}
 case 'nominate':{
  if(S.sub!=='nominate')return err('fase');
  if(P.commander)return err('ya nominado');
  const u=S.units[a.uid];if(!u||u.owner!==a.p||u.defeated||!nominees(D,S,a.p).includes(a.uid))return err('Commander inválido');
  const card=D.commands[P.played];{const nu=namedUnits(D,S,a.p,parseOrders(card.units));if(nu.length&&!nu.includes(a.uid))return err('la carta exige nominar a una de sus unidades')}
  P.commander=a.uid;CardFx.bfNominate(D,S,a.uid,ev);CardFx.afterNominate(D,S,mkX(S),a.p,card,ev);
  if(S.players.every((q,i)=>q.commander||q.played===null)){S.sub='issue';S.turn=S.priority;if(S.adv)CardFx.beginIssue(D,S,mkX(S),S.turn,ev)}
  break}
 case 'issue':{
  if(S.sub!=='issue'||S.turn!==a.p)return err('turno');
  const card=D.commands[P.played],o=ordersFor(D,S,a.p);
  const uids=a.uids||[];const nu=namedUnits(D,S,a.p,o).filter(id=>!S.units[id].order&&CardFx.canBeIssued(D,S,id));
  const nmNeed=o.any?Math.min(1,nu.length):nu.length;const got=uids.filter(id=>nu.includes(id));
  if(new Set(uids).size<uids.length)return err('unidad repetida');
  if(got.length<nmNeed||(o.any&&got.length>1))return err('debe emitir la orden a la unidad nombrada por la carta');
  const selfIds=CardCmd.selfIssue(D,S,a.p,card);const rest=uids.filter(id=>!got.includes(id)&&!selfIds.includes(id));if(rest.length>o.n)return err('demasiadas órdenes');
  for(const id of uids){const u=S.units[id];if(!u||u.owner!==a.p||u.defeated||u.order||!CardFx.canBeIssued(D,S,id))return err('unidad no elegible '+id)}
  for(const id of rest){if(!matchesFilter(D.units[S.units[id].def],o.filter))return err('tipo no válido '+id)}
  if(o.groups){const grp=id=>o.groups.findIndex(g=>matchesFilter(D.units[S.units[id].def],g.f));const pool=alive(S,a.p).filter(id=>!S.units[id].order&&!got.includes(id)&&CardFx.canBeIssued(D,S,id));
   for(let gi=0;gi<o.groups.length;gi++){const c=rest.filter(id=>grp(id)===gi).length,av=pool.filter(id=>grp(id)===gi).length;if(c>o.groups[gi].n)return err('demasiadas órdenes del tipo '+o.groups[gi].f);if(c<Math.min(o.groups[gi].n,av))return err('debe emitir todas las órdenes posibles ('+o.groups[gi].f+')')}}
  // el Commander debe emitir todas las que pueda
  const elig=alive(S,a.p).filter(id=>!S.units[id].order&&!got.includes(id)&&matchesFilter(D.units[S.units[id].def],o.filter)&&CardFx.canBeIssued(D,S,id));
  if(!o.groups&&rest.length<Math.min(o.n,elig.length)-CardCmd.skipMax(card))return err('debe emitir todas las órdenes posibles');
  uids.forEach(id=>{S.units[id].order={rank:rankOf(D,S.units[id]),faceup:true};CardFx.orderFx(D,S,id,ev)});
  CardCmd.onIssue(D,S,mkX(S),a.p,card,uids,ev);TFX.onIssue(D,S,a.p,card,uids,ev);
  if(CardCmd.skipMax(card)){const sk=Math.min(CardCmd.skipMax(card),Math.max(0,Math.min(o.n,elig.length)-rest.length));CardCmd.afterSkip(D,S,a.p,card,sk,ev)}
  P.issued=true;
  S.afterIssue={done:S.players.every(q=>q.issued||q.played===null),next:1-a.p};
  if(S.adv)uids.forEach(id=>CardFx.afterIssued(D,S,mkX(S),id,ev));
  CardFx.issueStep(D,S,mkX(S),a.p,ev);
  uids.forEach(id=>CardCmd.chainIssued(D,S,id,true));
  break}
 case 'drawToken':{S.freePass=null; // sacar al azar del pool
  if(S.forced)return err('debe activarse la unidad indicada por la carta');
  if(S.phase!=='activation'||S.sub!=='choose'||S.turn!==a.p)return err('turno');
  const ct=P.ctok||[];if(a.from!==undefined&&!(a.from>=0&&a.from<ct.length))return err('ficha de carta inexistente');
  if(!P.pool.length&&!ct.length)return err('pool vacío');if(a.from===undefined&&!P.pool.length)return err('pool vacío');
  {const tt=(S.cmdRound||[]).find(r=>r.ttw&&!r.used&&r.p!==a.p);if(tt&&a.from===undefined&&P.pool.length){tt.used=true;const rks=[...new Set(P.pool)];CardFx.push(S,{k:'choice',p:tt.p,eff:'ttwRank',opts:rks.concat(['skip']),data:{drawer:a.p,card:tt.card,txt:tt.card+': el rival va a robar una ficha de Orden. ¿Le obligas a robar una de un rango concreto?'}});break}}
  let rank;if(a.from!==undefined)rank=ct.splice(a.from,1)[0];else{const i=Math.floor(rnd(S)*P.pool.length);rank=P.pool.splice(i,1)[0]}
  finishDraw(D,S,a.p,rank,ev);break}
 case 'drawnNoneContinue':{ // sin unidad del rango sacado: pierde el turno (Pasa sin gastar ficha)
  if(S.phase!=='activation'||S.sub!=='drawnNone'||S.turn!==a.p)return err('no hay ficha sin unidad que continuar para ti');
  S.sub='choose';S.drawn=null;
  if(hasPlay(S,D,a.p)){S.freePass=a.p;ev.push({t:'noneDrawn',p:a.p});break} // Reglamento p.23: «that player may Pass. If they do not Pass and still have units to activate, they must choose to either activate an allied unit with a faceup Order token or to draw another Order token»
  S.lastPass[a.p]=true;ev.push({t:'pass',p:a.p});S.turn=1-a.p;if(!hasPlay(S,D,S.turn)&&hasPlay(S,D,a.p))S.turn=a.p;checkEndActivation(S,D,ev);break} // el jugador decide pasar/elegir de nuevo con 'pass' o 'activate'
 case 'activate':{S.freePass=null;
  if(S.phase!=='activation'||S.turn!==a.p)return err('turno');
  if(S.forced&&(S.forced.p!==a.p||S.forced.uid!==a.uid))return err('debe activarse la unidad indicada por la carta');
  const u=S.units[a.uid];if(!u||u.owner!==a.p||u.defeated||(u.activated&&!(S.sub==='drawn'&&isUnst(D,u)))||(isUnst(D,u)&&(u.actN||0)>=2))return err('no activable');
  if(S.sub==='choose'){const ae=CardCmd.archCheck(D,S,a.p,a.uid);if(ae)return err(ae)}
  S.tseq=(S.tseq||0)+1; for(const k_ in S.units)S.units[k_].waxUsed=false; // contador de Turnos (para efectos "una vez por Turno")
  if(S.sub==='drawn'){if(!drawOk(D,S,a.uid,S.drawn))return err('rango del token');}
  else if(S.sub==='choose'){if(!(u.order&&u.order.faceup)&&!(S.forced&&S.forced.free&&S.forced.uid===a.uid))return err('sin orden boca arriba')}
  else return err('estado');
  CardCmd.archNote(D,S,a.p,a.uid);
  S.smokeFree=null;const frcd=S.forced;S.forced=null;
  S.cur={uid:a.uid,actions:2+((Attack.hasK(D,S.units[a.uid],/^Juyo Mastery$/i)&&Attack.woundsOn(S.units[a.uid])>0)?1:0),done:[],suppressed:false,needRally:true,fromPool:S.sub==='drawn'};if(frcd&&frcd.sith)S.cur.sith={had:!!u.order};S.sub='acting';S.drawn=null;S.lastPass[a.p]=false;
  CardCmd.onAct(D,S,mkX(S),a.uid,'start',ev);TFX.actStart(D,S,a.uid,ev);if(S.cal)Calamity.actStart(D,S,a.uid,ev,CardFx.push);
  for(const id of withinFoes(D,S,a.uid,6)){const F=S.units[id];if(Attack.upHas(D,F,'Into The Fray'))CardFx.push(S,{k:'choice',p:F.owner,eff:'upActOpt',opts:['surge','skip'],data:{uid:id,name:'Into The Fray',txt:'Into The Fray: una unidad enemiga se activa a Range 1. ¿Ganar 1 Surge?',optl:{surge:'Ganar 1 Surge',skip:'No'}}})}
  /* Ruthless (FAQ): «When an allied Corps Trooper unit with a faceup Order token starts its Activation within 2 and in LOS of a unit with the Ruthless keyword, that allied unit may suffer 1 Wound to make 1 free action» (la propia unidad Ruthless cuenta a sí misma: p.12) */
  {const ur=S.units[a.uid],dr=D.units[ur.def];if(ur.deployed&&!ur.defeated&&ur.order&&ur.order.faceup&&dr.rank==='Corps'&&/Trooper$/.test((dr.type||'').trim())){const src=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner===ur.owner&&!V.defeated&&V.deployed&&Attack.hasK(D,V,/^Ruthless$/i)&&(id===a.uid||Attack.standbyOk(D,S,id,a.uid,12.001))});if(src.length)CardFx.push(S,{k:'choice',p:ur.owner,eff:'ruthless',opts:['use','skip'],data:{uid:a.uid,src:src[0],txt:'Ruthless: ¿sufrir 1 Herida para hacer 1 acción gratuita?'}})}}
  { // mejoras "At the start of this unit's Activation"
   if(Attack.upHas(D,u,'Plo Koon (Squad Leader)')&&u.upx&&u.upx['Plo Koon (Squad Leader)']==='x'){delete u.upx['Plo Koon (Squad Leader)'];ev.push({t:'upfx',unit:a.uid,up:'Plo Koon',txt:'se endereza'})}
   if(Attack.upHas(D,u,'Force Enhanced Defense')&&Attack.shMax(D,u)){Attack.shActive(D,u);if(u.sh<Attack.shMax(D,u))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:'Force Enhanced Defense',kind:'shield',noEx:true,txt:'Force Enhanced Defense: ¿voltear 1 ficha de Escudo inactiva?',optl:{use:'Voltear',skip:'No'}}})}
   for(const nm of ['Stormtrooper Captain','Weequay Captain','Rebel Trooper Captain'])if(Attack.upReady(D,u,nm)&&u.tokens.suppression>0)CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:nm,kind:'captain',txt:nm+': ¿agotar la carta? La unidad no quitará Supresión ni estará Suprimida en esta activación.'}});
   for(const nm of ['Force Absorb','Mission Objective'])if(Attack.upHas(D,u,nm)&&u.upx&&u.upx[nm]==='x'){delete u.upx[nm];ev.push({t:'upfx',unit:a.uid,up:nm,txt:'se endereza'})}
   if(Attack.upHas(D,u,'Unorthodox Tactician')){let n=0;const fs=[];for(let i=0;i<3;i++){const f=rollRedDef(S);fs.push(f);if(f!=='blank')n++}const c=withinAllies(D,S,a.uid,18);ev.push({t:'upfx',unit:a.uid,up:'Unorthodox Tactician',txt:'dados '+fs.join(', ')});if(n>0&&c.length)CardFx.push(S,{k:'units',p:a.p,eff:'cmdPick',cand:c,min:Math.min(n,c.length),max:Math.min(n,c.length),data:{tok:{aim:1},card:'Unorthodox Tactician'}})}
   for(const i_ of u.upgrades||[]){const x_=D.upgrades[i_];if(x_&&/At the start of this unit's Activation, (?:you|it) may flip this card/.test(x_.txt||'')&&flipPartner(D,x_.name)>=0)CardFx.push(S,{k:'choice',p:a.p,eff:'upFlip',opts:['skip','flip'],data:{uid:a.uid,up:x_.name,txt:'Inicio de la Activación: ¿voltear «'+x_.name+'» a «'+D.upgrades[flipPartner(D,x_.name)].name+'»?',optl:{flip:'Voltear',skip:'No'}}})}
   for(const nm of['Twin Blaster Cannons (ISP)','Twin Missile Pods'])if(Attack.upHas(D,u,nm))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:nm,kind:'halve',noEx:true,txt:nm+': ¿reducir a la mitad los dados y valores de keyword del arma hasta el final de la activación para ganar Gunslinger?'}})
   if(Attack.upReady(D,u,'Beskad Duelist'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:'Beskad Duelist',kind:'kwAct',kw:'Charge',txt:'Beskad Duelist: ¿agotar la carta para ganar Charge durante esta activación?'}});
   if(Attack.upReady(D,u,'Force Agility'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['skip','use'],data:{uid:a.uid,up:'Force Agility',kind:'kwRound',kw:'Disengage',expend:true,txt:'Force Agility: ¿GASTAR la carta (un solo uso) para ganar Disengage esta ronda?'}});
   if(Attack.upReady(D,u,'Burst Of Speed'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['skip','use'],data:{uid:a.uid,up:'Burst Of Speed',kind:'burst',expend:true,txt:'Burst of Speed: ¿GASTAR la carta para tener velocidad máxima 3 esta ronda? (En la Fase Final ganará 1 Inmovilización)'}});
   if(S.cur.fromPool&&Attack.upReady(D,u,'Emergency Transponder'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['skip','aim','dodge'].concat(u.tokens.suppression>0?['unsupp']:[]),data:{uid:a.uid,up:'Emergency Transponder',kind:'transponder',expend:true,txt:'Emergency Transponder: ¿GASTAR la carta? Elige el beneficio.'}});
   if(u.order&&u.order.faceup&&u.tokens.suppression>0&&alive(S,a.p).some(id=>Attack.upHas(D,S.units[id],'Strict Orders')))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['skip','strict'],data:{uid:a.uid,up:'Strict Orders',kind:'strict',noEx:true,txt:'Strict Orders: en el Rally, ¿quitar 1 Supresión en lugar de tirar dados?',optl:{strict:'Quitar 1 sin tirar',skip:'Tirar dados'}}});
   if(Attack.upReady(D,u,'B1 Security Droid'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:'B1 Security Droid',kind:'loseAI',txt:'B1 Security Droid: ¿agotar la carta? La unidad pierde AI: Attack hasta el final de su activación.',optl:{use:'Agotar y perder AI: Attack',skip:'No'}}});
   if((Attack.upHas(D,u,'Secret Ingredients')||Attack.upHas(D,u,'Logistical Prowess'))&&u.siCard)CardFx.siAsk(S,a.p,a.uid,Attack.upHas(D,u,'Secret Ingredients')?'Secret Ingredients':'Logistical Prowess');
   if(Attack.upReady(D,u,'Bo-Katan Kryze'))CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['use','skip'],data:{uid:a.uid,up:'Bo-Katan Kryze',kind:'bokatan',txt:'Bo-Katan Kryze: ¿agotar la carta? Quita cualquier número de fichas de Supresión y gana Charge durante esta activación.'}})}
  CardFx.bfValorStart(D,S,a.uid);
  if(CardFx.bfAsideAct(D,S,a.uid)){ev.push({t:'cmdfx',card:'Tempest Force',unit:a.uid,txt:'unidad apartada: se despliega en cohesión (no a Range 2 de enemigos) y cuenta como activada'})}else
  {const U0=S.units[a.uid],sx=Attack.kwVal(Attack.ukw(D,U0),'Scout');if(!U0.deployed&&sx)CardFx.push(S,{k:'choice',p:U0.owner,eff:'scout',opts:['use','skip'],data:{uid:a.uid,x:Math.min(3,sx)}})} // Scout X: despliegue con Move gratuito de velocidad X
  if(S.adv)CardFx.startActivation(D,S,mkX(S),a.uid,ev); // decisiones de inicio de activación; el Rally espera a que se resuelvan (settle)
  break}
 case 'pass':{if(S.forced)return err('debe activarse la unidad indicada por la carta');S.smokeFree=null;
  if(S.turn!==a.p||S.phase!=='activation')return err('turno');
  if(S.sub!=='choose')return err('estado');
  if(hasPlay(S,D,a.p)&&S.freePass!==a.p){ // solo se puede pasar gastando 1 Advantage del Pass Pool, si no se pasó en el turno anterior (salvo tras sacar una ficha sin unidad: p.23)
   if(P.pass<=0||S.lastPass[a.p])return err('no puede pasar: necesita una ficha Advantage y no haber pasado en su turno anterior');P.pass--}
  S.freePass=null;S.lastPass[a.p]=true;S.passed[a.p]=true;S.drawn=null;ev.push({t:'pass',p:a.p});
  S.turn=1-a.p;if(!hasPlay(S,D,S.turn)&&hasPlay(S,D,a.p))S.turn=a.p;checkEndActivation(S,D,ev);break}
 case 'endActivation':{
  if(S.sub!=='acting'||S.turn!==a.p)return err('estado');
  {const u1=S.units[S.cur.uid],Pq=S.players[u1.owner];if(Pq.played!==null&&D.commands[Pq.played].name==='Anti-Capture Protocols'&&u1.deployed&&!u1.defeated&&cardKey(D.units[u1.def].name)==='IG11'&&!S.cur.done.includes('ucard:Self-Destruct')){const sd=ucardActions(D,S,S.cur.uid).find(o=>o.name==='Self-Destruct');if(sd&&(sd.free||S.cur.actions>0||S.cur.freeGrant))return err('Anti-Capture Protocols: IG-11 debe hacer la acción Self-Destruct 4 durante su Activación')}}
  if((a.t==='attack'||a.t==='standby')&&S.cur&&S.cur.wdDone&&!S.cur.retreatWd&&!/Creature|Heavy/.test((D.units[S.units[a.uid].def]||{}).type||''))return err('no puede combinar Withdraw con ataque o Standby en la misma activación');
  if(S.cur.aiList&&S.cur.actions>0&&!S.cur.needRally){if(aiFeasible(D,S))return err('AI: la unidad debe hacer una de estas acciones: '+S.cur.aiList.join(', '));S.cur.aiList=null}
  {const u0=S.units[S.cur.uid];if(!S.cur.comp&&u0.deployed&&!u0.defeated&&!S.cur.panicked&&Attack.hasK(D,u0,/^(Speeder( \d+)?|Mobile)$/i)&&D.units[u0.def].speed-(u0.tokens.immobilize||0)>=1){ // movimiento obligatorio no hecho: se resuelve recto (completo; si no cabe, parcial)
    const li=u0.minis.findIndex(m=>!m.dead),m0=u0.minis[li],a0=m0.ang||0,L=Geo.templateLen(D.units[u0.def].speed,true);let done=false;
    for(const f of [1,0.8,0.6,0.4,0.2]){for(const b of [0,0.35,-0.35,0.7,-0.7]){const dir=a0+b/2,pos=CardFx.formation(D,u0,m0.x+Math.cos(dir)*L*f,m0.y+Math.sin(dir)*L*f,a0+b);const ev2=[];
      const r=doMove(D,S,{t:'move',p:a.p,uid:S.cur.uid,speed:D.units[u0.def].speed,pos,compulsory:true,atEnd:true},ev2,m=>({error:m}));if(!r.error){ev.push({t:'compAuto',unit:S.cur.uid},...ev2);done=true;break}}if(done)break}
    if(!done)ev.push({t:'compNone',unit:S.cur.uid});if(S.pend&&S.pend.length){S.cur.comp=true;return {state:S,events:ev}}}}
  const u=S.units[S.cur.uid];u.activated=true;u.actN=(u.actN||0)+1;u.rngPlus=false;CardFx.ctActEnd(D,S,S.cur.uid,ev);if(S.cal)Calamity.actEnd(D,S,S.cur.uid,ev);if(Attack.upHas(D,u,'Cold Blooded')&&!u.defeated){const wN=Attack.woundsOn(u);if(wN>0){const L=[];for(let q=Math.min(2,wN);q>=0;q--)L.push(String(q));CardFx.push(S,{k:'choice',p:u.owner,eff:'cbRemove',opts:L,data:{uid:S.cur.uid,txt:'Cold Blooded: ¿cuántas fichas de Herida retiras? (hasta 2)',optl:Object.fromEntries(L.map(q=>[q,q==='0'?'Ninguna':q+' Herida(s)']))}})}}if(u.flawKal===S.round&&S.cur.didAtk){u.flawKal=0;CardFx.addSupp(D,S,S.cur.uid,4,ev);ev.push({t:'cmdfx',card:'Developing Sympathies',unit:S.cur.uid,txt:'Agent Kallus ha atacado: gana 4 fichas de Supresión'})}
  if(u.upx){const cyc=new Set((u.xw||[]).filter(w=>w.cycle).map(w=>w.upName));for(const nm of cyc)if(u.upx[nm]==='x'&&!(S.cur.usedUp||[]).includes(nm)){delete u.upx[nm];ev.push({t:'upfx',unit:S.cur.uid,up:nm,txt:'Cycle: se endereza'})}}
  if(u.upx&&u.upx['Battlemind']==='x'&&Attack.upHas(D,u,'Battlemind')){delete u.upx['Battlemind'];ev.push({t:'upfx',unit:S.cur.uid,up:'Battlemind',txt:'se endereza'})}
  if(Attack.upHas(D,u,'Stuck In')&&!u.defeated&&S.mission&&Mission.contestingPoi(D,S,S.cur.uid)){u.tokens.dodge++;ev.push({t:'upfx',unit:S.cur.uid,up:'Stuck In',txt:'gana 1 Dodge'})}
  if(Attack.upHas(D,u,'Tyrannical Taskmaster')&&u.upx){const nm=(u.upgrades||[]).map(i=>D.upgrades[i]).filter(x=>x&&x.type==='Programming'&&u.upx[x.name]==='x').map(x=>x.name);if(nm.length===1){delete u.upx[nm[0]];ev.push({t:'upfx',unit:S.cur.uid,up:'Tyrannical Taskmaster',txt:'endereza '+nm[0]})}else if(nm.length>1){const optl={skip:'Ninguna'};nm.forEach(n=>{optl[n]=n});CardFx.push(S,{k:'choice',p:u.owner,eff:'tmReady',opts:nm.concat(['skip']),data:{uid:S.cur.uid,optl,txt:'Tyrannical Taskmaster: elige 1 mejora Programming agotada para enderezarla (o ninguna)'}})}}
  {const mx=Attack.kwVal(Attack.ukw(D,u),'Master of the Force');if(mx&&u.upx&&!u.defeated){const el=(u.upgrades||[]).map(i=>D.upgrades[i]).filter(x=>x&&x.type==='Force'&&u.upx[x.name]==='x').map(x=>x.name);if(el.length)CardFx.push(S,{k:'choice',p:u.owner,eff:'motf',opts:el.concat(['skip']),data:{uid:S.cur.uid,left:mx,el,txt:'Master of the Force: puedes enderezar hasta '+mx+' mejora(s) Force agotada(s). Elige una o ninguna.'}})}}
  if(u.speedAct){u.speedAdd=(u.speedAdd||0)-u.speedAct;u.speedAct=0}
  if(u.upx&&u.upx['Helping Hand']==='x')delete u.upx['Helping Hand']; // Helping Hand: se prepara al final de la activación de su unidad
  if(u.kwLostAct&&u.kwLostAct.length){u.kwLost=(u.kwLost||[]).filter(k=>!u.kwLostAct.includes(k));u.kwLostAct=[]}
  if(u.kwAct&&u.kwAct.length){for(const k of u.kwAct){const i=(u.kwAdd||[]).indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}u.kwAct=[]}
  {const gx=Attack.kwVal(Attack.ukw(D,u),'Regenerate');const w=Attack.woundsOn(u);if(gx&&w>0&&!u.defeated){let n=0;for(let i=0;i<Math.min(gx,w);i++)if(rollWhiteDef(S)!=='blank')n++;let left=n;for(const m of u.minis){if(m.dead||!left)continue;const k=Math.min(left,m.wounds||0);m.wounds-=k;left-=k}ev.push({t:'regen',unit:S.cur.uid,n:n-left})}}
  CardCmd.onAct(D,S,mkX(S),S.cur.uid,'end',ev);
  {const ix=Attack.kwVal(Attack.ukw(D,u),'Inspire');if(ix&&u.deployed&&!u.defeated){ // "remove UP TO X total" -> el jugador reparte (o no) ficha a ficha
    const lms=u.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,u,i).shape).filter(Boolean);const el=[];for(const id in S.units){const V=S.units[id];if(id===S.cur.uid||V.owner!==u.owner||V.defeated||!V.deployed||!(V.tokens.suppression>0))continue;
     if(V.minis.some((m,i)=>!m.dead&&lms.some(lm=>Geo.gap(lm,Attack.miniShape(D,V,i).shape)<=12.001)))el.push(id)}
    if(el.length){el.sort((x,y)=>S.units[y].tokens.suppression-S.units[x].tokens.suppression);CardFx.push(S,{k:'choice',p:u.owner,eff:'inspire',opts:el.concat(['skip']),data:{uid:S.cur.uid,left:ix,el}})}}}
  {const px=/Droid/.test(D.units[u.def].type||'')?0:(u.tokens.poison||0) /* Droid Troopers no ganan ni resuelven fichas de Poison */;u.tokens.poison=0;u.tokens.ion=0;u.tokens.immobilize=0;u.tokens.jink=0;if(px>0&&!u.defeated){CardFx.wound(D,S,S.cur.uid,px,ev,null);ev.push({t:'poison',unit:S.cur.uid,n:px})}}
  TFX.actEnd(D,S,S.cur.uid,ev);CardFx.upEndAct(D,S,mkX(S),S.cur.uid,ev);
 if(S.sec||S.mission)CardFx.endActivation(D,S,mkX(S),S.cur.uid,ev);
  u.rngPlus=false;if(u.order){if(!(isUnst(D,u)&&S.cur.fromPool&&u.order.faceup&&(u.actN||0)<2))u.order.faceup=false;else u.activated=false}else{u.order={rank:rankOf(D,u),faceup:false};if(S.cur.sith&&!S.cur.sith.had){const PP=S.players[u.owner],ix=PP.pool.indexOf(u.order.rank);if(ix>=0)PP.pool.splice(ix,1);for(let i=PP.pool.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[PP.pool[i],PP.pool[j]]=[PP.pool[j],PP.pool[i]]}ev.push({t:'cmdfx',card:'The Sith Will Rule',unit:S.cur.uid,txt:'recibe una Orden boca abajo de la reserva y se baraja la reserva'})}}
  if(u.defeated)u.order=null; // una unidad derrotada durante su propio final de activación (Poison, Regenerate…) no recibe Orden boca abajo
  if(S.cur.panicked){u.tokens.suppression=Math.max(0,u.tokens.suppression-((u.courDash?'-':cbase(D,u))==='-'?0:((u.courDash?'-':cbase(D,u))||0)+(u.cbonus||0)))}
  S.cur=null;S.sub='choose';S.turn=1-a.p;
  if(!hasPlay(S,D,S.turn)&&hasPlay(S,D,a.p))S.turn=a.p; // el rival no tiene nada: sigue el mismo jugador
  checkEndActivation(S,D,ev);break}
 case 'promote':{
  if(S.phase!=='promote'||S.turn!==a.p)return err('turno');
  const u=S.units[a.uid];if(!u||u.owner!==a.p||u.defeated||!/Trooper/.test(D.units[u.def].type)||['Commander','Operative'].includes(rankOf(D,u)))return err('no puede ascender');
  u.rank='Commander';ev.push({t:'promoted',uid:a.uid});S.promoQueue.shift();
  if(S.promoQueue.length)S.turn=S.promoQueue[0];else{S.promoQueue=null;startCommand(S,D,ev)}
  break}
 case 'move':case 'aim':case 'dodge':case 'standby':case 'recover':case 'attack':case 'card':case 'ucard':{
  {const U0=S.units[a.uid];if(U0&&U0.owner!==a.p)return err('esa unidad no es suya');if(a.free&&!(a.t==='move'&&U0&&U0.transportFrom!==undefined&&!U0.deployed)){a=Object.assign({},a);delete a.free}} // `free` es de uso interno del motor (moveFree); desde fuera solo vale para desplegar al pasajero de un Transport. Antes un cliente podía mover cualquier unidad, incluso del rival, sin activación
  if(S.cur&&S.cur.aiList&&S.cur.uid===a.uid&&S.sub==='acting'&&!S.cur.needRally){const k=a.t;if(!S.cur.aiList.includes(k)){if(aiFeasible(D,S))return err('AI: la unidad debe hacer primero una de estas acciones: '+S.cur.aiList.join(', '));S.cur.aiList=null;S.cur.actions=Math.max(0,S.cur.actions-1);ev.push({t:'aiNone',unit:S.cur.uid})}}
  // Cartas que se voltean al declarar una acción (Force Pike Warrior: Move antes de colocar la Herramienta; Attack antes de Declarar Defensores). El jugador decide con a.flip=[nombre de la carta]
  if(Array.isArray(a.flip)&&a.flip.length&&(a.t==='move'||a.t==='attack')){const uF=S.units[a.uid];if(!uF)return err('unidad');for(const nm of a.flip){const upF=(uF.upgrades||[]).map(i=>D.upgrades[i]).find(x=>x&&x.name===nm);const kind=a.t==='move'?'Move':'Attack';
   if(!upF||!new RegExp('When this unit makes an? '+kind+' action, you may flip this card').test(upF.txt||'')||flipPartner(D,nm)<0)return err('esa carta no se puede voltear al declarar esta acción');if(!flipUp(D,uF,nm))return err('no se puede voltear la carta');ev.push({t:'upfx',unit:a.uid,up:nm,txt:'se voltea al declarar la acción'})}}
  // Helping Hand: un Trooper aliado a Range 1 de la unidad con la carta puede hacer Jump 1 (+1 Dodge) en lugar de su Move
  let hh=null;if(a.t==='move'&&a.helpHand){const V=S.units[a.helpHand],M=S.units[a.uid];if(!V||!M||V===M||V.owner!==M.owner||V.defeated||!Attack.upReady(D,V,'Helping Hand')||!/Trooper$/.test(D.units[M.def].type.trim()))return err('Helping Hand: no disponible');
   if(!liveMinisOf(D,V).some(x=>liveMinisOf(D,M).some(y=>Geo.gap(x,y)<=6.001)))return err('Helping Hand: el Trooper debe estar a Range 1 de la unidad con la carta');(M.kwAdd=M.kwAdd||[]).push('Jump 1');a.jump=true;hh={V,M}}
  let R=a.t==='move'?doMove(D,S,a,ev,err):a.t==='ucard'?doUcard(D,S,a,ev,err):doAction(D,S,a,ev,err);
  if(hh){const k=hh.M.kwAdd.lastIndexOf('Jump 1');if(k>=0)hh.M.kwAdd.splice(k,1);if(!R.error){Attack.upExhaust(hh.V,'Helping Hand');hh.M.tokens.dodge=(hh.M.tokens.dodge||0)+1;ev.push({t:'upfx',unit:a.helpHand,up:'Helping Hand',txt:'se agota: el Movimiento pasa a ser un Jump 1 y la unidad gana 1 Dodge'})}}
  if(!R.error&&S.cur&&S.cur.aiList&&S.cur.uid===a.uid&&(a.t==='move'||a.t==='dodge'||a.t==='attack'))S.cur.aiList=null;if(!R.error&&S.cur&&S.cur.uid===a.uid&&a.t==='attack')S.cur.didAtk=true;if(!R.error&&S.cur&&a.t==='move'&&a.withdraw&&S.cur.uid===a.uid)S.cur.wdDone=true;if(!R.error&&S.cur&&a.t==='attack'&&a.target)(S.cur.attacked=S.cur.attacked||[]).push(a.target);
  return R}

 case 'loseIncog':{ // Incognito (FAQ): «al inicio de la Activación de esta unidad puede elegir perder Incognito»
  if(S.sub!=='acting'||S.turn!==a.p||!S.cur||S.cur.uid!==a.uid)return err('no es su activación');if(S.cur.needRally)return err('espere a resolver el inicio de la activación');
  const u=S.units[a.uid];if(!u||!u.deployed||u.defeated)return err('la unidad debe estar desplegada');
  if(!Attack.hasK(D,u,/^Incognito$/)||u.incogLost)return err('la unidad no tiene Incognito');
  if((S.cur.done&&S.cur.done.length)||S.cur.nMoves||S.cur.didAtk)return err('Incognito: solo se puede perder al inicio de la Activación');
  u.incogLost=true;const ev=[{t:'incogLost',unit:a.uid,txt:'pierde Incognito voluntariamente al inicio de su Activación'}];return {state:S,events:ev}}
 case 'graffiti':{ // Symbol of Rebellion: Sabine Wren gana la acción libre «coloca 1 ficha Graffiti a Range 1 y en LOS de Sabine, tocando terreno que no sea de área» (Graffiti: reglas p.64, Fichas Graffiti)
  if(S.sub!=='acting'||S.turn!==a.p||!S.cur||S.cur.uid!==a.uid)return err('no es su activación');if(S.cur.needRally)return err('espere a resolver el inicio de la activación');
  const u=S.units[a.uid];if(!u||!u.deployed||u.defeated)return err('la unidad debe estar desplegada');
  if(!grFree(D,S,a.uid))return err('Symbol of Rebellion no concede esta acción libre');if(S.cur.grDone)return err('la acción libre de Graffiti ya se hizo esta activación');
  const p=a.pos;if(!p||!isFinite(p.x)||!isFinite(p.y))return err('posición no válida');
  const li=u.minis.findIndex(m=>!m.dead),lead=Attack.miniShape(D,u,li),SR=0.5,W={terrain:S.terrain,blockers:[]};
  if(!Geo.inField({t:'c',x:p.x,y:p.y,r:SR},S.format))return err('la ficha de Graffiti debe estar dentro del campo');
  if(Geo.gap(lead.shape,{t:'c',x:p.x,y:p.y,r:0.01})>6.001)return err('la ficha de Graffiti debe estar a Range 1 de Sabine Wren');
  if(!LosM.hasLOS(lead,{shape:{t:'c',x:p.x,y:p.y,r:SR},id:'graffiti'},W))return err('la ficha de Graffiti debe estar en LOS de Sabine Wren');
  if(!Terrain.overlapHeights({terrain:S.terrain},{t:'c',x:p.x,y:p.y,r:SR+0.05}).length)return err('la ficha de Graffiti debe tocar una pieza de terreno que no sea de área');
  for(const o of S.objs||[])if(o.x!==undefined&&Math.hypot(o.x-p.x,o.y-p.y)<(o.r||0.5)+SR-1e-9)return err('la ficha de Graffiti no puede solaparse con otra ficha');
  (S.objs=S.objs||[]).push({id:'gr'+(S.grN=(S.grN||0)+1),name:'Graffiti',gr:true,kind:'adv',owner:a.p,x:p.x,y:p.y,r:SR});S.cur.grDone=true;
  ev.push({t:'cmdfx',card:'Symbol of Rebellion',unit:a.uid,txt:'Sabine Wren coloca 1 ficha Graffiti ('+(a.p===S.blue?'azul':'roja')+') en el campo'});break}
 case 'smoke':{ // Smoke X (core p.55): coloca X fichas de Humo completamente a Range 1 y en LOS del líder; sin solaparse con Objetivo/Ventaja/Carga/Humo; sobre superficie plana
  const cf=a.card==='Smoke Screen'; // Smoke Screen: acción libre Smoke 1 de R2-D2 al inicio de la Fase de Activación (fuera de activación)
  if(cf){if(S.sub!=='choose'||!S.smokeFree||S.smokeFree.p!==a.p||S.smokeFree.uid!==a.uid)return err('Smoke Screen: la acción libre de Humo no está disponible')}
  else if(S.sub!=='acting'||S.turn!==a.p||!S.cur||S.cur.uid!==a.uid)return err('no es su activación');if(!cf&&S.cur.needRally)return err('espere a resolver el inicio de la activación');
  const u=S.units[a.uid];if(!u||!u.deployed)return err('la unidad debe estar desplegada');
  const gren=a.up==='Smoke Grenades';let X;
  if(cf)X=1;else if(gren){if(!Attack.upReady(D,u,'Smoke Grenades'))return err('Smoke Grenades no está disponible');X=1}
  else{X=Attack.kwVal(Attack.ukw(D,u),'Smoke');if(!X)return err('la unidad no tiene Smoke X');if(S.cur.actions<=0&&!S.cur.freeGrant&&!(a.t==='card'&&/^m:/.test(a.name)&&(Mission.actions(D,S,a.uid).find(x=>x.name===a.name&&x.obj===a.obj)||{cost:1}).cost===0))return err('sin acciones');if(S.cur.done.includes('smoke'))return err('esa acción ya se hizo esta activación')}
  const pts=a.pts||[];if(pts.length!==X)return err('hay que colocar exactamente '+X+' ficha(s) de Humo');
  const li=u.minis.findIndex(m=>!m.dead);const lead=Attack.miniShape(D,u,li);const SR=0.5,W={terrain:S.terrain,blockers:[]};
  for(let k=0;k<pts.length;k++){const p=pts[k];if(!p||!isFinite(p.x)||!isFinite(p.y))return err('posición no válida');
   if(!Geo.inField({t:'c',x:p.x,y:p.y,r:SR},S.format))return err('la ficha de Humo debe estar dentro del campo');
   if(Geo.gap(lead.shape,{t:'c',x:p.x,y:p.y,r:0.01})+SR>6.001)return err('la ficha de Humo debe estar completamente a Range 1 del líder');
   if(!LosM.hasLOS(lead,{shape:{t:'c',x:p.x,y:p.y,r:SR},id:'smoke'},W))return err('la ficha de Humo debe estar en LOS del líder');
   if(Terrain.overlapHeights({terrain:S.terrain},{t:'c',x:p.x,y:p.y,r:SR}).length)return err('la ficha de Humo debe colocarse sobre una superficie plana (sin terreno)');
   for(const o of S.objs||[])if(Math.hypot(o.x-p.x,o.y-p.y)<(o.r||0.5)+SR-1e-9)return err('la ficha de Humo no puede solaparse con una ficha de Objetivo/Ventaja');
   for(const q of (S.smoke||[]).concat(pts.slice(0,k)))if(Math.hypot(q.x-p.x,q.y-p.y)<2*SR-1e-9)return err('las fichas de Humo no pueden solaparse entre sí')}
  S.smoke=S.smoke||[];for(const p of pts)S.smoke.push({x:p.x,y:p.y,r:SR,owner:a.p});
  if(cf){S.smokeFree=null;ev.push({t:'upfx',unit:a.uid,up:'Smoke Screen',txt:'R2-D2 hace una acción libre Smoke 1'})}else if(gren){Attack.upExhaust(u,'Smoke Grenades',true);ev.push({t:'upfx',unit:a.uid,up:'Smoke Grenades',txt:'se gasta: acción libre Smoke 1'})}else{spendAct(S,1);S.cur.done.push('smoke')}
  ev.push({t:'smoke',unit:a.uid,pts:pts.map(p=>({x:p.x,y:p.y}))});break}
 default:return err('acción desconocida '+a.t)}
 return {state:S,events:ev}}
// Symbol of Rebellion: Sabine Wren tiene la acción libre esta Ronda (carta de mando jugada por su dueño)
function grFree(D,S,uid){const u=S.units[uid];if(!u||u.defeated)return false;
 // Mejora «Sabine Wren» (carta 99): acción libre «si no hay fichas Graffiti aliadas en el campo, coloca 1» (la unidad tiene la mejora)
 if((u.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].name==='Sabine Wren')&&!(S.objs||[]).some(o=>o.gr&&o.owner===u.owner))return true;
 if(D.units[u.def].name!=='Sabine Wren')return false;const P=S.players[u.owner];return P.played!==null&&D.commands[P.played].name==='Symbol of Rebellion'}
// Fichas Graffiti: en el Rally, +1 dado con ficha aliada y -1 con ficha enemiga a Range 2 y en LOS (mínimo 1); ambos se anulan
function grDelta(D,S,uid){const u=S.units[uid];let al=false,en=false;const W={terrain:S.terrain,blockers:[]};
 for(const o of S.objs||[]){if(!o.gr||(o.owner===u.owner?al:en))continue;
  for(let i=0;i<u.minis.length;i++){if(u.minis[i].dead)continue;const sh=Attack.miniShape(D,u,i);if(Geo.gap(sh.shape,{t:'c',x:o.x,y:o.y,r:0.01})>12.001)continue;if(!LosM.hasLOS(sh,{shape:{t:'c',x:o.x,y:o.y,r:o.r||0.5},id:o.id},W))continue;if(o.owner===u.owner)al=true;else en=true;break}}
 return (al?1:0)-(en?1:0)+Mission.rallyDelta(D,S,uid)}
function doRally(D,S,ev){const u=S.units[S.cur.uid];
 if(CardCmd.eminence&&CardCmd.eminence(D,S,S.cur.uid,ev))S.cur.noSupp=true; // His Eminence: salta Rally y no puede ser Suprimida ni Entrar en Pánico
 if(CardCmd.noSupp(D,S,S.cur.uid))S.cur.noSupp2=true; // Rebellions Are Built on Hope: hace el Rally, pero con Orden boca arriba no está Suprimida ni Entra en Pánico
 let ionLoss=0;if((u.tokens.ion||0)>0){let bl=false;for(let i=0;i<u.tokens.ion;i++)if(rollWhiteDef(S)==='blank')bl=true;if(bl){ionLoss=1;ev.push({t:'ion',unit:S.cur.uid})}}

 let rem=0;const rr=Attack.hasK(D,u,/^Indomitable$/i)?rollRedDef:rollWhiteDef;
 if(S.cur.strict){rem=Math.min(1,u.tokens.suppression)}else if(!S.cur.noSupp){const gd=u.tokens.suppression>0?grDelta(D,S,S.cur.uid):0,nd=gd<0?Math.max(1,u.tokens.suppression+gd):u.tokens.suppression+gd;if(gd)ev.push({t:'cmdfx',card:'Graffiti',unit:S.cur.uid,txt:(S.mission&&S.mission.name==='tp:THE BIG ONE'?'Ventaja del Paragon azul':'Graffiti')+': '+(gd>0?'+1 dado':'-1 dado')+' en el Rally'});const bbR=Mission.bbRallyReroll(D,S,S.cur.uid);let bbN=0;for(let i=0;i<Math.max(0,nd+TFX.rallyAdj(D,S,S.cur.uid,ev));i++){let r=rr(S);if(r==='blank'&&bbR){r=rr(S);bbN++}if(r!=='blank')rem++}if(bbN)ev.push({t:'cmdfx',card:'Block by Block',unit:S.cur.uid,txt:'Ventaja Azul: relanza '+bbN+' dado(s) del Rally (solo los fallidos, la única elección útil)'});rem=Math.min(rem,u.tokens.suppression)} // noSupp (Capitanes): no quita Supresión ni está Suprimida esta activación
 if((S.cmdRound||[]).some(r=>r.rallyCap!==undefined&&r.p!==u.owner))rem=Math.min(rem,1); // Unrelenting Fire
 u.tokens.suppression-=rem;ev.push({t:'rally',removed:rem});{const T_=u.tours;if(T_&&T_.shaken&&!u.defeated&&!/Vehicle$/.test((D.units[u.def].type||'').trim())&&(D.units[u.def].nmini||1)>1){const c_=Attack.courOf(D,u);if(typeof c_==='number'&&u.tokens.suppression>c_+(u.cbonus||0)){ev.push({t:'upfx',unit:S.cur.uid,up:'Battle-Shaken',txt:'Supresión mayor que Coraje: sufre '+T_.shaken+' Herida(s)'});Attack.woundUnit(D,u,T_.shaken,ev,S.cur.uid,null,'bs')}}}
 S.cur.ionLoss=ionLoss;{let inc=false;const dsX=Attack.kwVal(Attack.ukw(D,u),'Danger Sense'),isInc=Attack.hasK(D,u,/^Inconspicuous$/i);if(rem>0&&u.deployed&&!u.defeated&&(isInc||dsX!==null)){const L=[],optl={};const lo=isInc?0:Math.max(0,rem-(dsX||1));for(let n=rem;n>=lo;n--){L.push('rm'+n);optl['rm'+n]='Quitar '+n+' ficha(s) de Supresión'}CardFx.push(S,{k:'choice',p:u.owner,eff:'inconsp',opts:L,data:{uid:S.cur.uid,rem,txt:(isInc?'Inconspicuous: puedes elegir no quitar ninguna cantidad de fichas de Supresión':'Danger Sense '+(dsX||1)+': puedes conservar hasta '+(dsX||1)+' ficha(s) de Supresión')+' en el Rally (el dado quitó '+rem+')',optl}});inc=true}
  const tq=tranqAsk(D,S,ev);if(inc||tq){S.cur.rally2=true;return}}
 doRally2(D,S,ev)}
// Tranquility: tras el Rally de otra unidad aliada a Range 2 y ANTES de su paso Make Actions (la Supresión/Pánico se evalúan al empezar Make Actions, p.23)
function tranqAsk(D,S,ev){const rid=S.cur.uid,r=S.units[rid];let any=false;
 for(const id of withinAllies(D,S,rid,12)){const V=S.units[id];if(!Attack.upReady(D,V,'Tranquility'))continue;const c=V.courDash?null:cbase(D,V);if(typeof c!=='number')continue;if(!(r.tokens.suppression>0||V.tokens.suppression>0))continue;
  CardFx.push(S,{k:'choice',p:V.owner,eff:'tranq',opts:['skip','exhaust','expend'],data:{uid:id,ally:rid,txt:'Tranquility: ¿agotar la carta (dados blancos) o gastarla (dados rojos)? Tiras tantos dados como Coraje ('+(c+(V.cbonus||0))+'); cada bloqueo o surge quita 1 Supresión a esta unidad y a la aliada',optl:{skip:'No',exhaust:'Agotar (dados blancos)',expend:'Gastar (dados rojos)'}}});any=true}
 if(any)S.cur.rally2=true;return any}
function doRally2(D,S,ev){const u=S.units[S.cur.uid],ionLoss=S.cur.ionLoss||0;delete S.cur.ionLoss;
 const cou=Attack.enraged(D,u)?null:(u.courDash?'-':cbase(D,u)),sup=u.tokens.suppression;
 if(!S.cur.noSupp&&!S.cur.noSupp2&&cou!==null&&cou!==undefined&&cou!==''&&cou!=='-'){const cb=cou+(u.cbonus||0);const pc=Mission.panicCourage(D,u,S);if(sup>=2*pc){S.cur.actions=0;S.cur.panicked=true;CardCmd.onPanic(D,S,S.cur.uid,ev);if(S.sec)CardFx.onPanic(D,S,S.cur.uid,ev)}else if(sup>=cb&&!/Droid/.test(D.units[u.def].type))S.cur.actions=Math.max(0,S.cur.actions-1)} /* regla: una unidad Suprimida hace 1 acción MENOS (Juyo Mastery: 3→2), no se queda en 1 */ // p.39: los Droid Trooper no pierden acción por estar Suprimidos
 if(ionLoss)S.cur.actions=Math.max(0,S.cur.actions-1);
 // p.40 Resiliency: Vehículo (sin AI) con ficha de Daño de Vehículo tira 1 dado blanco de defensa; en blanco hace 1 acción menos
 if(u.tokens.vdmg&&/Vehicle$/.test(D.units[u.def].type.trim())&&!Attack.hasK(D,u,/^AI\b/))if(Attack.tfx(u,'Scrambled')){S.cur.actions=Math.max(0,S.cur.actions-1);ev.push({t:'upfx',unit:S.cur.uid,up:'Scrambled',txt:'Vehículo con ficha de Daño: no tira el dado blanco, hace 1 acción menos'})}else{const r=rollWhiteDef(S);ev.push({t:'vdmgRoll',unit:S.cur.uid,face:r});if(r==='blank')S.cur.actions=Math.max(0,S.cur.actions-1)}
 // AI: Action — sin Orden boca arriba y (Suprimida sin Pánico / Daño de Vehículo / Vehículo con la mitad de minis caídas) debe hacer una de sus acciones AI
 {const aik=Attack.ukw(D,u).find(k=>/^AI: /.test(k));const ty0=(D.units[u.def].type||'').trim();
  if(aik&&u.deployed&&!(u.order&&u.order.faceup)&&!S.cur.panicked){const cou3=Attack.enraged(D,u)?null:(u.courDash?'-':cbase(D,u));const supd3=!S.cur.noSupp&&!S.cur.noSupp2&&typeof cou3==='number'&&u.tokens.suppression>=cou3+(u.cbonus||0);const dead=u.minis.filter(m=>m.dead).length;
   const cond=supd3||(u.tokens.vdmg||0)>0||(/Vehicle$/.test(ty0)&&dead*2>=u.minis.length&&dead>0);
   if(cond){const list=aik.slice(4).split(/\s*,\s*/).map(x=>x.trim().toLowerCase());S.cur.aiList=list;
    const ovs=withinAllies(D,S,S.cur.uid,18).filter(id=>Attack.hasK(D,S.units[id],/^Override$/i)&&!isPanicked(D,S,id));
    if(ovs.length)CardFx.push(S,{k:'choice',p:u.owner,eff:'aiOverride',opts:['skip'].concat(ovs),data:{uid:S.cur.uid,txt:'Override: elige una unidad aliada con Override (no Pánico) que gane 1 Supresión para que esta unidad ignore su keyword AI en esta activación'}});
}}}
 // Demoralize X: tras el Rally, hasta X Supresión en total a unidades enemigas a Range 2
 {const dm=Attack.kwVal(Attack.ukw(D,u),'Demoralize');if(dm&&u.deployed&&withinFoes(D,S,S.cur.uid,12).length)CardFx.push(S,{k:'choice',p:u.owner,eff:'demoralize',opts:withinFoes(D,S,S.cur.uid,12).concat(['skip']),data:{uid:S.cur.uid,left:dm}})}
 // Dauntless: Suppressed pero no Panicked, Trooper no Droide: puede ganar 1 Supresión para un Move gratuito
 {const ty=(D.units[u.def].type||'').trim();const cou2=Attack.enraged(D,u)?null:(u.courDash?'-':cbase(D,u));const supd=!S.cur.noSupp&&!S.cur.noSupp2&&typeof cou2==='number'&&u.tokens.suppression>=cou2+(u.cbonus||0);
  if((Attack.hasK(D,u,/^Dauntless$/i)||withinAllies(D,S,S.cur.uid,6).some(id=>Attack.upHas(D,S.units[id],'Frontline Commander')))&&/Trooper$/.test(ty)&&!/Droid/.test(ty)&&supd&&!S.cur.panicked&&u.deployed)CardFx.push(S,{k:'choice',p:u.owner,eff:'dauntless',opts:['use','skip'],data:{uid:S.cur.uid}})}
 // Compel: Rango/Tipo (glosario): tras el Rally de otra unidad aliada Trooper no Droide del Rango o tipo indicado, a Range 2 de una unidad aliada con Compel, Suprimida pero no en Pánico, al empezar su paso Make Actions puede ganar 1 Supresión para un Move gratuito. Dauntless no se ve afectada
 {const ty=(D.units[u.def].type||'').trim();const cou2=Attack.enraged(D,u)?null:(u.courDash?'-':cbase(D,u));const supd=!S.cur.noSupp&&!S.cur.noSupp2&&typeof cou2==='number'&&u.tokens.suppression>=cou2+(u.cbonus||0);
  if(/Trooper$/.test(ty)&&!/Droid/.test(ty)&&supd&&!S.cur.panicked&&u.deployed&&!Attack.hasK(D,u,/^Dauntless$/i)){
   const cd=withinAllies(D,S,S.cur.uid,12).filter(id=>id!==S.cur.uid&&S.units[id].deployed&&!S.units[id].defeated&&compelMatch(D,S,id,S.cur.uid));
   if(cd.length)CardFx.push(S,{k:'choice',p:u.owner,eff:'compel',opts:['use','skip'],data:{uid:S.cur.uid,src:cd[0]}})}}}
function compelMatch(D,S,srcId,uid){const sv=S.units[srcId],u=S.units[uid],du=D.units[u.def];const t=(du.type||'').trim().toLowerCase(),fc=String(u.facOv||du.faction||'').toLowerCase(),rk=String(du.rank||'').toLowerCase(),af=String(u.aff||du.aff||'').toLowerCase();
 for(const k of Attack.ukw(D,sv)){const m=/^Compel(?::\s*(.+))?$/i.exec(k);if(!m)continue;let sp=(m[1]||'').replace(/\(action\)/i,'').trim().toLowerCase().replace(/\s+units?$/,'').replace(/\s*trooper$/,'').trim();if(!sp)return true;
  let need=null;for(const r of ['special forces','corps','commander','operative','support','heavy'])if(sp===r||sp.startsWith(r+' ')){need=r;sp=sp.slice(r.length).trim();break}
  if(need&&need!==rk)continue;if(!sp||sp===fc||t.split(' ').includes(sp)||t.startsWith(sp+' ')||(sp==='ewok'&&af==='bright tree')||sp===af)return true} /* «Compel: Ewok Trooper» (C-3PO): Ewok = Afiliación Bright Tree (los Ewoks son Trooper de esa Afiliación, no un tipo de unidad) */
 return false}
function isPanicked(D,S,id){const U=S.units[id];if(CardCmd.noSupp(D,S,id))return false;const c=Attack.enraged(D,U)?null:(U.courDash?'-':cbase(D,U));if(c===null||c===undefined||c===''||c==='-')return false;const pc=Mission.panicCourage(D,U,S);return U.tokens.suppression>=2*pc}
let AIF_K=null,AIF_R=false;
function aiFeasible(D,S){const k=JSON.stringify([S.units,S.cur,S.round,S.pend&&S.pend.length,S.mission&&S.mission.name]); // misma posición -> mismo resultado (la IA prueba muchos candidatos desde el mismo estado)
 if(k===AIF_K)return AIF_R;const r=aiFeasible0(D,S);AIF_K=k;AIF_R=r;return r}
function aiFeasible0(D,S){const u=S.units[S.cur.uid],L=S.cur.aiList||[];
 if(L.includes('dodge'))return true;
 if(L.includes('move')&&!(u.tokens.immobilize>0)&&!Attack.hasK(D,u,/^Stationary$/i))return true;
 if(L.includes('attack')){for(const id of Object.keys(S.units)){const V=S.units[id];if(V.owner===u.owner||V.defeated||!V.deployed)continue;
   if(!unitWithin(D,S,S.cur.uid,id,40))continue; // más lejos que Range 6 (36") ningún arma alcanza (máx. Range 5 + Long Shot/Range+): ahorra el cálculo exacto de LOS
   let ch;try{ch=Attack.autoChoices(D,S,S.cur.uid,id)}catch(e){continue}
   const S2=JSON.parse(JSON.stringify(S));S2.cur.needRally=false;S2.cur.aiList=null;S2.pend=[];let R;try{R=apply0(D,S2,{t:'attack',p:u.owner,uid:S.cur.uid,target:id,choices:ch})}catch(e_){if(e_&&e_.ask)return true;throw e_} /* un ataque que pregunta al defensor es factible */if(!R.error)return true}}
 return false}
// "Within" a nivel de unidad (glosario p.12): basta 1 miniatura de cada unidad dentro del alcance
function unitWithin(D,S,a,b,d){const A=S.units[a],B=S.units[b];return A.minis.some((m,i)=>!m.dead&&B.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,A,i).shape,Attack.miniShape(D,B,j).shape)<=d+0.001))}
function withinFoes(D,S,uid,d){const u=S.units[uid];const li=u.minis.findIndex(m=>!m.dead);if(li<0)return [];if(!u.deployed||u.minis[li].x===null||u.minis[li].x===undefined)return [];
 // (una unidad aún fuera del campo, en reserva, no está a Range de nadie: antes se medía desde (0,0))
 const lms=u.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,u,i).shape).filter(Boolean); /* cualquier miniatura del origen (p.12) */
 return Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==u.owner&&!V.defeated&&V.deployed&&V.minis.some((m,i)=>!m.dead&&lms.some(lm=>Geo.gap(lm,Attack.miniShape(D,V,i).shape)<=d+0.001))})}
// Unstoppable (Nov-2026, legion.takras.net/unstoppable): puede activarse con 1 o menos fichas de Orden, nunca más de 1 boca arriba, añade a la reserva una ficha extra de su Rango y cuenta como dos unidades para la Pass Pool
const isUnst=(D,u)=>Attack.hasK(D,u,/^Unstoppable$/i);
function drawOk(D,S,id,rank){const u=S.units[id];if(!u||u.defeated||rankOf(D,u)!==rank)return false;if(!u.activated&&!u.order)return true;return isUnst(D,u)&&(u.actN||0)<2&&!(u.order&&u.order.faceup&&u.activated)}
function finishDraw(D,S,p,rank,ev){const cand=alive(S,p).filter(id=>drawOk(D,S,id,rank));
 S.drawn=rank;ev.push({t:'drawn',rank,candidates:cand});
 if(!cand.length){S.sub='drawnNone'}else S.sub='drawn';CardFx.impOrdersAsk(D,S,p)}
function createPools(S,D,ev){ // Order Pool y Pass Pool
 S.players.forEach((q,i)=>{q.pool=shuffle(S,alive(S,i).filter(id=>!S.units[id].order).map(id=>rankOf(D,S.units[id])).concat(alive(S,i).filter(id=>isUnst(D,S.units[id])).map(id=>rankOf(D,S.units[id]))));q.pass=0});
 const cnt=i=>alive(S,i).reduce((t,id)=>t+(isUnst(D,S.units[id])?2:1),0);const n0=cnt(0),n1=cnt(1);if(n0!==n1){const w=n0<n1?0:1;S.players[w].pass=Math.abs(n0-n1)}
 S.players.forEach(q=>{if(q.played!==null&&q.played!==undefined&&D.commands[q.played].name==='Battlefield Reconnaissance')q.pass+=(S.round||1)}); // Battlefield Reconnaissance: Advantage extra = nº de Ronda // Nov-2026: la diferencia completa de unidades sin derrotar
 for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed)continue;const r=Attack.kwVal(Attack.ukw(D,U),'Reliable');if(r)U.tokens.surge+=r}
 independentStart(D,S,ev);CardFx.cardOrderTokens(D,S,mkX(S),ev);CardCmd.endCommand(D,S,ev);CardFx.cmdEndAdv(D,S,mkX(S),ev);
 S.phase='activation';S.sub='choose';S.turn=S.priority;S.passed=[false,false];S.lastPass=[false,false];S.cur=null;ev.push({t:'activationStart'});TFX.actPhase(D,S,ev);CardFx.actPhaseStart(D,S,mkX(S),ev);if(S.round===1)for(const id in S.units){const U=S.units[id];if(!U.tours||!U.tours.shaken||U.defeated||!U.deployed)continue;const dd=D.units[U.def];if(/Vehicle$/.test((dd.type||'').trim())||(dd.nmini||1)===1){ev.push({t:'upfx',unit:id,up:'Battle-Shaken',txt:'inicio de la 1ª Fase de Activación: sufre '+U.tours.shaken+' Herida(s)'});Attack.woundUnit(D,U,U.tours.shaken,ev,id,null,'bs0')}}
 CardFx.retinue(D,S,ev);
 for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed)continue;for(const [nm,f] of [['Weequay Crew',V=>{const a_=V.aff||D.units[V.def].aff;return a_==='Raiders'||(!a_&&/Pirate|Weequay|Hondo/.test(D.units[V.def].name))}],['Pyke Syndicate Crew',V=>(V.aff||D.units[V.def].aff)==='Pyke Syndicate'],['Black Sun Crew',V=>(V.aff||D.units[V.def].aff)==='Black Sun']]){
   if(Attack.upHas(D,U,nm)&&withinAllies(D,S,id,6).some(x=>f(S.units[x])))CardFx.push(S,{k:'choice',p:U.owner,eff:'upActOpt',opts:['aim','dodge'],data:{uid:id,name:nm,txt:nm+': elige 1 ficha',optl:{aim:'Ganar 1 Aim',dodge:'Ganar 1 Dodge'}}})}}
 for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed||!Attack.hasK(D,U,/^Mechanized Infantry$/i))continue;const cand=withinAllies(D,S,id,12).filter(x=>/Vehicle$/.test(String(D.units[S.units[x].def].type).trim()));if(cand.length)CardFx.push(S,{k:'units',p:U.owner,eff:'mechPick',cand,min:0,max:1,data:{src:id,txt:'Mechanized Infantry: elige una unidad Vehículo aliada a Range 2 (opcional); ambas ganan 1 Aim o 1 Dodge'}})}
 for(const id in S.units){const U=S.units[id];if(U.defeated||!Attack.upHas(D,U,'I Make the Rules Now'))continue;if(S.round===1&&!U.baneT)U.baneT=['here','smoke','kab'];if(U.baneT&&U.baneT.length&&U.deployed!==false){const L={here:'Here I Am: Gunslinger hasta el fin de la Ronda',smoke:'Smoke and Mirrors: Movimiento de Velocidad 2',kab:'Kablamo!: 1 acción de Ataque gratuita inmediata'};const o2={none:'No gastar ninguna ficha Bane'};U.baneT.forEach(k=>o2[k]=L[k]);CardFx.push(S,{k:'choice',p:U.owner,eff:'baneUp',opts:['none'].concat(U.baneT),data:{uid:id,txt:'I Make the Rules Now: ¿gastar 1 ficha Bane de '+D.units[U.def].name+'?',optl:o2}})}}
 if(S.round===1)for(const id in S.units){const U=S.units[id];if(!U.defeated&&Attack.upHas(D,U,'Forest Dwellers')){U.tokens.dodge++;ev.push({t:'upfx',unit:id,up:'Forest Dwellers',txt:'gana 1 Dodge'})}}
 if(S.round===1)for(const id in S.units){const U=S.units[id];if(!U.defeated&&Attack.upHas(D,U,'Veteran Operators')&&U.voAim===undefined){U.voAim=2;ev.push({t:'upfx',unit:id,up:'Veteran Operators',txt:'inicio de la primera Fase de Activación: 2 Aim en la carta'})}}
 CardFx.ctActStart(D,S,ev);
 CardFx.irrActStart(D,S,ev);
 CardCmd.actStart(D,S,mkX(S),ev);
 if(S.adv)CardFx.afterPools(D,S,mkX(S),ev)}
// Inicio de la Fase de Mando: si ningún jugador tiene Commander no hay cartas; prioridad por dado rojo (como un empate)
// Secret Mission (regla): ficha al inicio de la Fase de Mando si la unidad está COMPLETAMENTE dentro del Territorio enemigo; 1 VP en la Fase Final si está DENTRO del Territorio enemigo y el jugador retira la ficha
function terrRels(D,S,u,enemyOf){const M=S.mission;if(!M||!M.t)return null;const col=Mission.colorOf(S,enemyOf),def=D.units[u.def];let any=false,all=true,n=0;
 for(const m of u.minis){if(m.dead||m.x===null||m.x===undefined)continue;n++;const B=Geo.baseShape(Geo.baseKey(def),m.x,m.y,m.ang||0);const R=1.5,e=0.001;let hitE=false,hitOther=false;
  const i0=Math.max(0,Math.floor((m.x-4)/3)),i1=Math.floor((m.x+4)/3),j0=Math.max(0,Math.floor((m.y-4)/3)),j1=Math.floor((m.y+4)/3);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const r=M.t[j];const c=r&&r[i]?r[i]:null;if(c===null)continue;const rect={t:'p',pts:[[i*3+e,j*3+e],[i*3+3-e,j*3+e],[i*3+3-e,j*3+3-e],[i*3+e,j*3+3-e]],x:i*3+R,y:j*3+R};
   if(Geo.gap(B,rect)<1e-9){if(c===col)hitE=true;else hitOther=true}}
  if(hitE)any=true;if(hitOther||!hitE)all=false}
 return n?{any,all}:{any:false,all:false}}
function secretMissionGain(D,S,ev){for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed||u.smEver)continue;if(!((D.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Secret Mission$/.test(k)))continue;
  const r=terrRels(D,S,u,1-u.owner);if(r&&r.all){u.smEver=true;u.smTok=1;ev.push({t:'upfx',unit:id,up:'Secret Mission',txt:'gana 1 ficha Secret Mission (completamente en Territorio enemigo)'})}}}
function secretMissionScore(D,S,ev){for(const id in S.units){const u=S.units[id];if(u.defeated||!u.smTok)continue;const r=terrRels(D,S,u,1-u.owner);if(r&&r.any)
  CardFx.push(S,{k:'choice',p:u.owner,eff:'smRemove',opts:['remove','keep'],data:{uid:id,txt:'Secret Mission: «'+D.units[u.def].name+'» está en Territorio enemigo. ¿Retirar su ficha y anotar 1 VP?',optl:{remove:'Retirar y anotar 1 VP',keep:'Conservar la ficha'}}})}}
function revealRest(D,S,ev){const ups=[];for(const p_ of S.priority===null?[0,1]:[S.priority,1-S.priority])for(const id in S.units){const U=S.units[id];if(U.owner===p_&&!U.defeated&&S.players[p_].played!==null&&Attack.upReady(D,U,'Command and Control Uplink'))ups.push([p_,id])}
    if(ups.length){S.sub='uplinkWait';S.turn=null;for(const [p_,id] of ups)CardFx.push(S,{k:'choice',p:p_,eff:'uplink',opts:['use','skip'],data:{uid:id,txt:'Command and Control Uplink: ¿gastar la carta para que tu carta de mando revelada cuente 1 pip menos hasta el final de la Ronda?',optl:{use:'Gastar y bajar 1 pip',skip:'No'}}})}else decidePriority(D,S,ev)}
const liveMinisOf=(D,u)=>u.minis.map((m,i)=>m.dead||m.x===null?null:Attack.miniShape(D,u,i).shape).filter(Boolean);
function startCommand(S,D,ev){S.players.forEach(q=>{q.noSel=[]});for(const p of [S.blue,1-S.blue]){ // Field Commander (Nov-2026): al inicio de cada Fase de Mando, sin Commander con vida ni Commander token aliado, la unidad con Field Commander gana un Commander token
  const al=alive(S,p);if(al.some(id=>rankOf(D,S.units[id])==='Commander'||S.units[id].cmdTok))continue;const fcs=al.filter(id=>Attack.hasK(D,S.units[id],/^Field Commander/)&&!(S.units[id].kwLost||[]).includes('Field Commander'));
  if(fcs.length===1){S.units[fcs[0]].cmdTok=1;ev.push({t:'upfx',unit:fcs[0],up:'Field Commander',txt:'gana el Commander token (las unidades aliadas a Range 3 de su Facción/Afiliación lo tratan como Commander con Coraje 2)'})}
  else if(fcs.length>1)CardFx.push(S,{k:'choice',p,eff:'fcTok',opts:fcs,data:{txt:'Field Commander: elige qué unidad gana el Commander token',optl:Object.fromEntries(fcs.map(id=>[id,D.units[S.units[id].def].name]))}})}
 secretMissionGain(D,S,ev);for(const id in S.units){const u=S.units[id];if(!u.defeated&&u.deployed&&Attack.upHas(D,u,'Secret Ingredients'))CardFx.push(S,{k:'choice',p:u.owner,eff:'siTok',opts:['aim','dodge'],data:{uid:id,txt:'Secret Ingredients: pon 1 ficha de Aim o de Dodge en la carta',optl:{aim:'Aim',dodge:'Dodge'}}})}for(const p of [S.blue,1-S.blue])for(const f of S.players[p].flaws||[]){if(f.used)continue;const U=S.units[f.src];if(!U||U.defeated||!U.deployed)continue;let ok=false;
  if(f.name==='Not A Story The Jedi Would Tell')ok=(U.tokens.suppression||0)>=1;else if(f.name==='Developing Sympathies')ok=U.minis.some(m=>!m.dead&&(m.wounds||0)>0);else ok=S.players[U.owner].discard.length>=3;
  if(ok)CardFx.push(S,{k:'choice',p,eff:'flawPlay',opts:['play','skip'],data:{fid:f.id,fname:f.name,src:f.src,txt:'Carta Flaw «'+f.name+'»: ¿la juegas ahora contra '+D.units[U.def].name+'? ('+D.upgrades[f.id].txt+')',optl:{play:'Jugar la carta Flaw',skip:'No jugarla'}}})}
 for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed||!Attack.upHas(D,u,'War Grove Wookiee Chieftain'))continue;const cr=Attack.courOf(D,u);if(typeof cr==='number'&&(u.tokens.suppression||0)>=cr+(u.cbonus||0)){u.tokens.aim=(u.tokens.aim||0)+1;u.tokens.dodge=(u.tokens.dodge||0)+1;ev.push({t:'upfx',unit:id,up:'War Grove Wookiee Chieftain',txt:'Suprimida al inicio de la Fase de Mando: gana 1 Aim y 1 Dodge'})}}
 CardCmd.baneRound(D,S,ev);S.phase='command';S.sub='select';S.turn=null;S.priority=null;
 Calamity.roundStart&&Calamity.roundStart(D,S,ev,{rollRedDef:()=>rollRedDef(S),push:CardFx.push,addSupp:CardFx.addSupp,alive:p=>alive(S,p)});
 if(!hasCommander(S,D,0)&&!hasCommander(S,D,1)){const first=rollRedDef(S)==='block'?S.blue:1-S.blue;S.priority=first;ev.push({t:'noCommanders',priority:first});createPools(S,D,ev)}}
// Ascenso (Fase Final, paso 5): si un jugador no tiene Commander y tiene Troopers, debe ascender uno (elige el jugador)
function promotionNeeds(S,D){const order=S.priority===null?[0,1]:[S.priority,1-S.priority];
 return order.filter(p=>!hasCommander(S,D,p)&&!alive(S,p).some(id=>(D.units[S.units[id].def].kw||[]).some(k=>/^Field Commander/i.test(k))&&S.units[id].commander)&&alive(S,p).some(id=>/Trooper/.test(D.units[S.units[id].def].type)&&!['Commander','Operative'].includes(rankOf(D,S.units[id]))))}
function hasPlay(S,D,p){const P=S.players[p];return P.pool.length>0||alive(S,p).some(id=>{const u=S.units[id];return !u.activated&&u.order&&u.order.faceup&&!(isUnst(D,u)&&(u.actN||0)>=2)})}
function checkEndActivation(S,D,ev){
 const done=[0,1].every(p=>!hasPlay(S,D,p)||S.passed[p]&&false);
 if([0,1].every(p=>!hasPlay(S,D,p))){endPhase(S,D,ev)}}
function endPhase(S,D,ev){ // Fase Final, paso 1: efectos de inicio (pueden generar decisiones); el resto lo ejecuta settle -> endPhase2
 for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed||!Attack.upHas(D,u,'Focused on the Kill'))continue;const i=u.minis.findIndex(m=>!m.dead);if(i<0)continue;const m=u.minis[i];if((m.wounds||0)>=Attack.wThr(D,u,i)){m.dead=true;u.lastDown={x:m.x,y:m.y,ang:m.ang};ev.push({t:'down',unit:id,mini:i});if(u.minis.every(q=>q.dead)){u.defeated=true;u.order=null;ev.push({t:'defeated',unit:id},{t:'cmdfx',card:'Focused on the Kill',unit:id,txt:'ha alcanzado su umbral de Heridas: es derrotado al inicio de la Fase Final'});CardFx.onDefeated(null,D,S,id,null,ev)}}}
 S.phase='end';S.sub=null;S.cur=null;
 for(const id in S.units){const U_=S.units[id];if(U_.defeated||!U_.upx)continue;for(const nm of['Adaptive Combat Network','Imperial Probe Droid'])if(U_.upx[nm]==='x'&&Attack.upHas(D,U_,nm)){delete U_.upx[nm];ev.push({t:'upfx',unit:id,up:nm,txt:'se endereza al inicio de la Fase Final'})}} // Adaptive Combat Network / Imperial Probe Droid: «At the start of (each) End Phase, ready this card»
 for(const id in S.units){const U_=S.units[id];if(U_.upx&&U_.upx['Onward to Victory']==='x'){U_.upx['Onward to Victory']='D';ev.push({t:'upfx',unit:id,up:'Onward to Victory',txt:'se descarta al inicio de la Fase Final'})}} // Onward to Victory (carta PDF 2026): se descarta
 TFX.endAct(D,S,ev);CardCmd.endStart(D,S,ev);
 if(S.adv)CardFx.startEnd(D,S,mkX(S),ev)}
function endPhase2(S,D,ev){CardCmd.focusEnd(D,S,ev); // Fase Final (1): puntuar VP del Objetivo y la Secundaria; recolocaciones (Shifting Priorities, Payload) e Intel
 S.phase='end3';
 Mission.scoreEndPhase(D,S,ev);
 if(S.adv)CardFx.endScore(D,S,mkX(S),ev);
 if(S.adv)CardFx.primaryAfter(D,S,mkX(S),ev);
 secretMissionScore(D,S,ev);
 CardFx.keepTokens(D,S,mkX(S),ev);
 if(S.adv)CardFx.goRecover(D,S,mkX(S))} // Golden Opportunity (Rojo): al inicio del paso Quitar fichas
function tourReport(D,S,p){const ds=[],def=[],objs=[],bonus={};if(!S||S.phase!=='over')return null;
 for(const id in S.units){const u=S.units[id];if(u.owner!==p||!u.tours||!u.tours.dossier)continue;const dos=u.tours.dossier;ds.push(dos);
  if((u.defeated&&!u.escaped)||u.casualtyRoll||u.captured)def.push(dos);
  if(S.mission&&u.deployed&&!u.defeated&&Mission.contestingPoi&&Mission.contestingPoi(D,S,id))objs.push(dos);
  if(S.xpBonus&&S.xpBonus[id])bonus[dos]=S.xpBonus[id]}
 if(!ds.length)return null;return{p,won:S.winner===p,draw:!!S.draw,part:ds,def,objs,bonus,sp:(S.spBonus||[0,0])[p]||0,mission:S.mission?S.mission.name:null,escaped:Object.keys(S.units).filter(i=>S.units[i].owner===p&&S.units[i].escaped&&S.units[i].tours).map(i=>S.units[i].tours.dossier)}}
function endPhase3(S,D,ev){TFX.endRound(D,S); // Fase Final (2): bonus de Payload, quitar fichas, -1 supresión, comprobar fin, nueva ronda
 S.smoke=[]; // las fichas de Humo se retiran en el paso Quitar fichas de la Fase Final
 Mission.payloadBonus(D,S,ev);
 Mission.endRoundFx(D,S,ev,id=>{const U=S.units[id];Attack.woundUnit(D,U,1,ev,id,null,'d')},()=>rnd(S),pd=>CardFx.push(S,pd));CardFx.dropFx(D,S,mkX(S),ev);
 for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed||!(U.tokens.suppression>0)||!S.mission||!/Trooper$/.test(String(D.units[U.def].type).trim()))continue;const P=S.players[U.owner];if(P.played!==null&&D.commands[P.played].name==='In the Trenches'&&Mission.contestingPoi(D,S,id)){U.tokens.suppression--;ev.push({t:'cmdfx',card:'In the Trenches',unit:id,txt:'Trooper Contesting un POI: quita 1 Supresión adicional'})}}
 for(const id in S.units){const U=S.units[id];if(!U.defeated&&U.tokens.suppression>0&&Attack.upHas(D,U,'Endurance')){U.tokens.suppression--;ev.push({t:'upfx',unit:id,up:'Endurance',txt:'quita 1 Supresión'})}}
 for(const id in S.units){const U=S.units[id];if(U.defeated||!U.upx)continue;for(const nm of['Veteran Clone Pilot','Protector'])if(U.upx[nm]==='x'&&Attack.upHas(D,U,nm)){delete U.upx[nm];ev.push({t:'upfx',unit:id,up:nm,txt:'se endereza en la Fase Final'})}}
 const hold=S.mission?new Set(Object.keys(S.units).filter(id=>Mission.contestingAny(D,S,id))):new Set(); // Cauldron: 1 supresión menos retirada
 for(const id in S.units){const u=S.units[id];const keep={};if(u.cache)for(const t in u.cache){u.cache[t]=Math.min(u.cache[t],u.tokens[t]||0);keep[t]=u.cache[t]} // Cache: las fichas no gastadas siguen en la carta (se asume que se gastan antes las normales)
  if(u.keepTok){for(const t in u.keepTok)keep[t]=Math.min(u.tokens[t]||0,(keep[t]||0)+u.keepTok[t]);delete u.keepTok}const ks_=u.keepSupp;delete u.keepSupp;if(CardCmd.reconKeep(D,S,id)){keep.observation=u.tokens.observation;ev.push({t:'cmdfx',card:'Recon Division',unit:id,txt:'conserva sus fichas de Observation (tiene LOS a una unidad aliada del jugador de Recon Division)'})}
  u.tokens.aim=u.tokens.dodge=u.tokens.surge=u.tokens.standby=u.tokens.observation=u.tokens.patience=0;if(u.baneGS){const i_=(u.kwAdd||[]).indexOf('Gunslinger');if(i_>=0)u.kwAdd.splice(i_,1);u.baneGS=0}for(const t in keep)u.tokens[t]=keep[t];u.incogLost=false;u.carnage=null;if(u.kwLostRound&&u.kwLostRound.length){u.kwLost=(u.kwLost||[]).filter(k=>{const i=u.kwLostRound.indexOf(k);if(i>=0){u.kwLostRound.splice(i,1);return false}return true})}if(!hold.has(id)&&!ks_&&!TFX.losingFaith(D,S,id)&&!CardFx.bfNoSupp(D,S,id))u.tokens.suppression=Math.max(0,u.tokens.suppression-1);u.activated=false;u.actN=0;u.order=null;delete u.wkRound;delete u.wkRoundR;u.wheel=false;if(u.kwRound){u.kwAdd=(u.kwAdd||[]).filter(k=>{const i=u.kwRound.indexOf(k);if(i>=0){u.kwRound.splice(i,1);return false}return true});u.kwRound=[]}}
 S.players.forEach(q=>{if(q.played!==null){if(CardCmd.isPerm(D.commands[q.played].name))(q.perm=q.perm||[]).push(q.played);else if(D.commands[q.played].name==='ISB Investigation'&&q.isb&&q.isb.card===q.played){}else if(!/^Standing Orders/.test(D.commands[q.played].name))q.discard.push(q.played);q.hand=q.hand.filter(c=>c!==q.played||D.commands[c].name==='Standing Orders'||D.commands[c].name==='Standing Orders (Paragon)');q.played=null}q.issued=false;q.commander=null;q.pool=[];q.ctok=[];q.pass=0;S.ordersCut=[0,0]});
 for(const id in S.units)for(const m of S.units[id].minis)if(m.dead)m.old=true;
 for(const id in S.units){const U=S.units[id];if(!U.defeated&&!U.shUsed&&['Saxon\'s Combat Shield','Sabine\'s Combat Shield','Personal Combat Shield'].some(n=>Attack.upHas(D,U,n))&&Attack.shMax(D,U)){Attack.shActive(D,U);if(U.sh<Attack.shMax(D,U)){U.sh++;ev.push({t:'upfx',unit:id,up:'Escudo de combate',txt:'voltea 1 ficha de Escudo'})}}U.shUsed=false}
 for(const id in S.units){const u=S.units[id];if(u.speedRound){delete u.speedRound;if(u.burst&&!u.defeated){u.tokens.immobilize=(u.tokens.immobilize||0)+1;delete u.burst}}}
 CardCmd.ednfVp(D,S,ev);CardCmd.endRound(S);
 ev.push({t:'endRound',round:S.round});
 const [a,b]=S.vp;
 if((a>=12&&a>b)||(b>=12&&b>a)){S.phase='over';S.sub=null;S.winner=a>b?0:1;S.reason='12 VP';Mission.finalize(D,S,ev);ev.push({t:'gameOver',winner:S.winner});return}
 if(S.round>=5){S.phase='over';S.sub=null;S.reason='ronda 5';
  if(a!==b)S.winner=a>b?0:1;else{const lost=[0,1].map(p=>S.players[p].units.filter(id=>S.units[id].defeated).reduce((t,id)=>t+(D.units[S.units[id].def].points||0),0));
   S.winner=lost[0]!==lost[1]?(lost[0]<lost[1]?0:1):null;S.reason='desempate por puntos derrotados';if(S.winner===null)S.draw=true}
  Mission.finalize(D,S,ev);ev.push({t:'gameOver',winner:S.winner});return}
 if(S.cal)Calamity.endRound(D,S,ev,CardFx.push);
 S.round++;
 const needs=[]; // Nov-2026: Promote eliminado
 if(needs.length){S.phase='promote';S.sub='choose';S.turn=needs[0];S.promoQueue=needs;ev.push({t:'promoteNeeded',players:needs})}
 else startCommand(S,D,ev)}
// Melee: tras un ataque cuerpo a cuerpo, las miniaturas que dejaron de estar en contacto/Cohesión avanzan a la Melé (atacante primero, luego defensor). Solo bases circulares.
function meleeContacts(D,S){const m={};for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed)continue;const set=[];
  for(const jd in S.units){const O=S.units[jd];if(O.owner===U.owner||O.defeated||!O.deployed)continue;
   if(U.minis.some((a,i)=>!a.dead&&O.minis.some((b,j)=>!b.dead&&Geo.inContact(Attack.miniShape(D,U,i).shape,Attack.miniShape(D,O,j).shape))))set.push(jd)}
  if(set.length)m[id]=set}return m}
function meleeAdvance(D,S,uid,prev,ev){const U=S.units[uid];if(!U||U.defeated||!prev)return;const key=Geo.baseKey(D.units[U.def]);const probe=Geo.baseShape(key,0,0,0);if(probe.t!=='c')return;
 const enemies=prev.map(id=>S.units[id]).filter(E=>E&&!E.defeated);if(!enemies.length)return;
 const shapesOf=(V)=>V.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,V,i).shape);
 const others=()=>{const o=[];for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed)continue;V.minis.forEach((m,i)=>{if(!m.dead)o.push({u:id,i,sh:Attack.miniShape(D,V,i).shape})})}return o};
 const touchesEnemy=(sh)=>S.units&&Object.values(S.units).some(E=>E.owner!==U.owner&&!E.defeated&&E.deployed&&shapesOf(E).some(es=>es&&Geo.inContact(sh,es)));
 const live=U.minis.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);if(!live.length)return;const L=live[0];
 const place=(i,needNear)=>{const m=U.minis[i];const all=others();let best=null,bd=1e9;
  for(const E of enemies)E.minis.forEach((em,j)=>{if(em.dead)return;const es=Attack.miniShape(D,E,j).shape;if(es.t!=='c')return;
   for(let k=0;k<36;k++){const a=k*Math.PI/18,d=probe.r+es.r+0.01;const x=es.x+Math.cos(a)*d,y=es.y+Math.sin(a)*d;const sh=Geo.baseShape(key,x,y,0);
    if(!Geo.inField(sh,S.format))continue;if(all.some(o=>!(o.u===uid&&o.i===i)&&Geo.overlap(sh,o.sh)))continue;
    if(needNear&&!(Geo.cohFull(D,U)?Geo.withinRange(Geo.baseShape(key,U.minis[L].x,U.minis[L].y,0),sh,1):Geo.withinHalf(Geo.baseShape(key,U.minis[L].x,U.minis[L].y,0),sh)))continue;
    const dd=Math.hypot(x-m.x,y-m.y);if(dd<bd){bd=dd;best={x,y}}}});
  if(best){m.x=best.x;m.y=best.y;return true}return false};
 const sh0=Attack.miniShape(D,U,L).shape;if(!touchesEnemy(sh0)){if(place(L,false))ev.push({t:'meleeAdvance',unit:uid,mini:L})}
 const lsh=Attack.miniShape(D,U,L).shape;
 for(const i of live){if(i===L)continue;const sh=Attack.miniShape(D,U,i).shape;if((Geo.cohFull(D,U)?Geo.withinRange(lsh,sh,1):Geo.withinHalf(lsh,sh))&&touchesEnemy(sh))continue;if(place(i,true))ev.push({t:'meleeAdvance',unit:uid,mini:i})}}
// Spur: keyword propio o aura de Frontal Assault (Trooper a Range 2 de la unidad con la mejora, o ella misma)
function canSpur(D,S,uid){const u=S.units[uid];if(!u||u.defeated)return false;return Attack.hasK(D,u,/^Spur$/i)||(/Trooper$/.test((D.units[u.def].type||'').trim())&&[uid].concat(withinAllies(D,S,uid,12)).some(i=>S.units[i]&&!S.units[i].defeated&&Attack.upHas(D,S.units[i],'Frontal Assault')))}
// Overrun X (Nov-2026, legion.takras.net/overrun_x): si la Velocidad de la unidad es >1, puede reducirla en 1 en ese Move; tras moverse elige una unidad enemiga a Half-Range (3") de su líder y la ataca con UNA sola arma Overrun (ni a distancia ni cuerpo a cuerpo); máx. X por activación y una por acción Move. Un ataque Overrun no es una acción de ataque.
function overrunTrigger(D,S,uid,ev,startL,speedUsed){const U=S.units[uid];if(!U||U.defeated)return;const wi=Attack.weaponsOf(D,U).findIndex(w=>(w.kw||[]).some(k=>/^Overrun/.test(k)));if(wi<0)return;
 const X=Attack.kwVal(Attack.weaponsOf(D,U)[wi].kw,'Overrun')||1;S.cur.overruns=S.cur.overruns||0;if(S.cur.overruns>=X)return;
 if(!(speedOf(D,U)>1&&speedUsed<=speedOf(D,U)-1))return; // Velocidad >1 y el Move se hizo con 1 menos
 const li=U.minis.findIndex(m=>!m.dead);const lsh=Attack.miniShape(D,U,li).shape;
 for(const id in S.units){const E=S.units[id];if(E.owner===U.owner||E.defeated||!E.deployed)continue;if(/Flying Vehicle/.test(D.units[E.def].type))continue;
  const hit=E.minis.some((m,i)=>!m.dead&&Geo.gap(lsh,Attack.miniShape(D,E,i).shape)<=3.001);
  if(!hit)continue;if(!Attack.autoChoices(D,S,uid,id,false,true))continue;
  CardFx.push(S,{k:'choice',p:U.owner,eff:'overrun',opts:['attack','skip'],data:{uid,tr:id,txt:'Overrun: ¿atacar con el arma Overrun a '+D.units[E.def].name+' (a Half-Range del líder)?'}});return}}
// Relentless / Steady: tras una acción Move, ataque gratuito (Steady: solo armas a distancia)
function rangedOnly(D,S,uid,ch){const w=Attack.weaponsOf(D,S.units[uid]);const f=ch.filter(c=>!/melee/.test(w[c.weapon].rng)&&Attack.parseRange(w[c.weapon].rng).max>0);return f.length?f:null}
function freeAtkTrigger(D,S,uid,ev){const U=S.units[uid];if(!U||U.defeated||!S.cur||S.cur.uid!==uid)return;const rel=Attack.hasK(D,U,/^Relentless$/),st=Attack.hasK(D,U,/^Steady$/);if(!rel&&!st)return;
 const opts=[];for(const id in S.units){const E=S.units[id];if(E.owner===U.owner||E.defeated||!E.deployed)continue;let ch=Attack.autoChoices(D,S,uid,id);if(ch&&!rel)ch=rangedOnly(D,S,uid,ch);if(ch)opts.push('atk:'+id)}
 if(opts.length)CardFx.push(S,{k:'choice',p:U.owner,eff:'freeatk',opts:opts.concat('skip'),data:{uid,steady:!rel}})}
// Charge: tras un Move que deja una mini en contacto de base con una mini enemiga, ataque cuerpo a cuerpo gratuito contra esa unidad
function chargeTrigger(D,S,uid,ev){const U=S.units[uid];if(!U||U.defeated||!Attack.hasK(D,U,/^Charge$/))return;
 const mine=U.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,U,i)).filter(Boolean);
 for(const id in S.units){const E=S.units[id];if(E.owner===U.owner||E.defeated||!E.deployed)continue;
  const th=E.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,E,i)).filter(Boolean);
  if(!mine.some(a=>th.some(b=>Geo.inContact(a.shape,b.shape))))continue;
  if(!Attack.autoChoices(D,S,uid,id))continue;
  CardFx.push(S,{k:'choice',p:U.owner,eff:'charge',opts:['attack','skip'],data:{uid,tr:id}});return}}
// Cold Blooded (Bossk): al terminar un Move Engaged con una unidad enemiga contra la que hizo un ataque a distancia en esta Activación, puede hacer una acción de Ataque gratuita (aunque ya haya atacado)
function coldTrigger(D,S,uid,ev){const U=S.units[uid];if(!U||U.defeated||!U.deployed||!S.cur||S.cur.uid!==uid||!Attack.upHas(D,U,'Cold Blooded')||!(S.cur.rngTgt||[]).length)return;
 const mine=U.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,U,i)).filter(Boolean);
 for(const id of S.cur.rngTgt){const E=S.units[id];if(!E||E.owner===U.owner||E.defeated||!E.deployed)continue;const th=E.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,E,i)).filter(Boolean);
  if(!mine.some(a=>th.some(b=>Geo.inContact(a.shape,b.shape)))||!Attack.autoChoices(D,S,uid,id))continue;
  CardFx.push(S,{k:'choice',p:U.owner,eff:'charge',opts:['attack','skip'],data:{uid,tr:id,txt:'Cold Blooded: terminas un Move Engaged con '+D.units[E.def].name+' (atacada a distancia esta Activación); ¿acción de Ataque gratuita contra ella?',optl:{attack:'Ataque gratuito',skip:'No'}}})}}
// Standby: tras Move/ataque/acción de la unidad uid, las unidades enemigas con ficha pueden reaccionar (<= Range 2 y LOS)
function standbyTrigger(D,S,uid,ev){const X=S.units[uid];if(!X||X.defeated||!X.deployed)return;
 for(const id in S.units){const E=S.units[id];if(E.owner===X.owner||E.defeated||!E.deployed||!(E.tokens.standby>0))continue;
  if(!Attack.standbyOk(D,S,id,uid)||CardCmd.tokLocked(D,S,id))continue;
  const opts=[];if(Attack.autoChoices(D,S,id,uid))opts.push('attack');opts.push('move','skip');
  CardFx.push(S,{k:'choice',p:E.owner,eff:'standby',opts,data:{sb:id,trig:uid}})}}
function doMove(D,S,a,ev,err){
 if(!a.free){if(S.sub!=='acting'||S.turn!==a.p||S.cur.uid!==a.uid)return err('no es su activación');
 if(S.cur.actions<=0&&!a.compulsory&&!S.cur.freeGrant)return err('sin acciones');
 if(S.cur.needRally)return err('espere a resolver el inicio de la activación');
 if(S.cur.done.includes('infiltrate'))return err('ya se desplegó')}
 const u=S.units[a.uid],def=D.units[u.def],key=Geo.baseKey(def);const notched=key!=='small',utype=(def.type||'').trim();
 const juyo=Attack.hasK(D,u,/^Juyo Mastery$/i)&&S.cur&&S.cur.uid===a.uid;if(juyo&&(S.cur.juyoMoves||0)>=2)return err('Juyo Mastery: solo puede hacer 2 acciones de Movimiento por activación (incluidas las gratuitas)');
 const engaged=u.deployed&&Attack.isEngaged(D,S,u)&&!Attack.gauntMove(D,S,u);const wasDep=u.deployed;
 const speeder=Attack.hasK(D,u,/^(Speeder( \d+)?|Mobile)$/i); // Speeder X / Mobile: sin giro previo, movimiento obligatorio gratuito al inicio o al final
 if(Attack.hasK(D,u,/^Stationary$/i)&&!a.pivot&&u.deployed)return err('Stationary: solo puede pivotar');
 if(!a.pivot&&S.units[a.uid].noMoveRd===S.round)return err('Size Matters Sometimes: Yoda no puede hacer Moves esta Ronda');
 if(!a.pivot&&CardCmd.pivotOnly(D,S,a.uid))return err('Face Me!: una unidad Engaged con Agent Kallus solo puede Pivotar');
 if(!a.free&&!a.compulsory&&!a.pivot&&Attack.hasK(D,u,/^Plodding$/i)&&S.cur.done.includes('move'))return err('Plodding: solo 1 acción de Movimiento por activación');
 if(!a.compulsory&&!a.pivot&&S.cur&&S.cur.uid===a.uid&&(S.cur.nonCompMoves||0)>=1&&(u.assets||[]).length&&Attack.hasK(D,u,/^(Mobile|Speeder( \d+)?)$/i))return err('Mobile/Speeder: una unidad que ha reclamado un Asset solo puede hacer 1 acción de Movimiento no obligatoria por Activación');
 if(a.compulsory){if(a.free||a.pivot||a.reverse||a.withdraw||a.jump)return err('movimiento obligatorio: debe ser un Movimiento estándar');if(!speeder||!u.deployed)return err('la unidad no tiene movimiento obligatorio');if(S.cur.comp)return err('movimiento obligatorio ya hecho');
  if(S.cur.done.length&&!a.atEnd)return err('movimiento obligatorio: al inicio o al final de sus acciones')}
 if(a.pivot){ // p.39: Pivot en lugar de otro movimiento: girar el líder hasta 90° sin mover el centro; todas las minis con la misma orientación
  if(a.free)return err('Pivot: solo como acción de Movimiento');
  // Reposition: Pivot gratuito antes o después de un Movimiento estándar (uno por movimiento)
  if(a.repos){if(!Attack.hasK(D,u,/^Reposition$/i))return err('la unidad no tiene Reposition');if(!(S.cur.reposAfter||(!S.cur.reposBefore&&S.cur.actions>0)))return err('Reposition: solo antes o después de un Movimiento estándar')}if(!notched||!u.deployed)return err('Pivot: solo unidades desplegadas con peana con muesca');
  if(engaged&&!/^(Creature|Emplacement|Heavy)( Droid)? Trooper$/.test(utype))return err('Engaged: no puede pivotar');
  const li0=u.minis.findIndex(m=>!m.dead);const dA=Geo.wrapA((+a.ang||0)-(u.minis[li0].ang||0));if(Math.abs(dA)>Math.PI/2+0.02&&!Attack.hasK(D,u,/^Full Pivot$/i))return err('Pivot: máximo 90°');
  const sh=u.minis.map(m=>m.dead?null:Geo.baseShape(key,m.x,m.y,+a.ang||0));
  for(const id in S.units){if(id===a.uid)continue;const o=S.units[id];if(!o.deployed||o.defeated)continue;for(const m of o.minis){if(m.dead)continue;const os=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);if(sh.some(x=>x&&Geo.overlap(x,os)))return err('Pivot: solape con '+id)}}
  u.minis.forEach(m=>{if(!m.dead)m.ang=+a.ang||0});CardCmd.standbyGone(D,S,a.uid,ev);u.tokens.standby=0;if(a.repos){if(S.cur.reposAfter)S.cur.reposAfter=false;else S.cur.reposBefore=true}else{spendAct(S,1);S.cur.done.push('move')}ev.push({t:'pivot',uid:a.uid,repos:!!a.repos});standbyTrigger(D,S,a.uid,ev);return {state:S,events:ev}}
 if(a.strafe){if(a.strafe!==1&&a.strafe!==-1)return err('Strafe: lado no válido');if(!notched||!u.deployed||!Attack.hasK(D,u,/^Hover: /i))return err('Strafe Move: solo unidades con Hover: Ground/Air X y peana con muescas laterales');if(a.free||a.withdraw||a.jump||a.pivot||a.reverse||a.compulsory||a.climb)return err('Strafe Move: solo como Movimiento estándar (no Reverse, Pivot, Withdraw, obligatorio ni libre)')}
 if(a.reverse){if(a.free||a.withdraw||a.jump)return err('Reverse: solo como Movimiento estándar');if(!notched||!u.deployed)return err('Reverse: solo peanas con muesca');
  if(!/^(Creature|Emplacement|Heavy)( Droid)? Trooper$|^Ground Vehicle$/.test(utype)&&!Attack.hasK(D,u,/^Hover: /i))return err('Reverse: este tipo de unidad no puede retroceder');if(Attack.hasK(D,u,/^Mobile$/i))return err('Mobile: no puede retroceder')}
 const diseng=engaged&&Attack.hasK(D,u,/^Disengage$/i)&&/Trooper$/.test((def.type||'').trim())&&(meleeContacts(D,S)[a.uid]||[]).length===1;
 if(engaged&&!a.free&&!a.withdraw&&!diseng)return err('Engaged: solo puede hacer Withdraw');
 if(a.withdraw){if(!engaged)return err('Withdraw: la unidad no está Engaged');if(def.speed<1)return err('Withdraw: Speed 0');
  if(S.cur.uid===a.uid&&(S.cur.done.includes('standby')||(S.cur.done.includes('attack')&&!S.cur.retreatWd&&!/Creature|Heavy/.test(def.type))))return err('no puede combinar Withdraw con ataque o Standby en la misma activación')}
 let maxSpeed=a.withdraw?1-(u.tokens.immobilize||0):speedOf(D,u)-(u.tokens.immobilize||0); /* Withdraw: la Velocidad pasa a 1 antes de aplicar efectos que la aumenten o reduzcan (Immobilize −1 por ficha → 0 no puede Moverse) */const calStart=S.cal?Calamity.moveStart(D,S,u,a.uid,utype):null;if((a.reverse||a.strafe)&&maxSpeed>=1)maxSpeed=Math.max(1,maxSpeed-1);const immN=u.tokens.immobilize||0; // FAQ (Spur/Immobilize): primero se aplican los efectos que AUMENTAN la Velocidad y después los que la REDUCEN: la Velocidad base+aumentos−Immobilize decide si puede moverse (0 → no puede)
 if(Attack.upHas(D,u,'Imperial March')&&S.cur&&S.cur.uid===a.uid&&(S.cur.nMoves||0)>=1&&!a.pivot&&!a.jump&&!a.withdraw)maxSpeed+=1; // Imperial March: segundo Move de la activación +1 Velocidad
 if(u.advSpd&&!a.withdraw&&!a.pivot&&!a.jump){maxSpeed=Math.max(1,Math.min(3,maxSpeed+immN+u.advSpd))-immN;u.advSpd=0} // Advantage: +/-1 de Velocidad en un Movimiento
 if(calStart&&!a.withdraw&&u.deployed){if(calStart.dec)maxSpeed=Math.max(1,maxSpeed-1);if(calStart.set)maxSpeed=calStart.set} // Entornos Peligrosos
 let marchUsed=false;if(a.march){if(!Attack.upReady(D,u,'Imperial March')||a.withdraw||a.jump||a.pivot||a.climb)return err('Imperial March: no disponible para este Movimiento');marchUsed=true}
 let spurUsed=false;if(a.spur){if(!canSpur(D,S,a.uid)||a.free||a.withdraw||a.jump||a.pivot)return err('Spur: no disponible para este Movimiento');maxSpeed=Math.max(maxSpeed,Math.min(3,maxSpeed+immN+1)-immN);if(maxSpeed<1)return err('Spur: su Velocidad seguiría siendo 0');spurUsed=true}
 let agileUsed=false;let ryderUsed=false;if(a.ryder){if((a.ryder!==1&&a.ryder!==-1)||!Attack.upReady(D,u,'Ryder Azadi')||a.withdraw||a.jump||a.pivot||a.reverse||a.climb)return err('Ryder Azadi: no disponible para este Movimiento');maxSpeed+=a.ryder;if(maxSpeed<1)return err('Ryder Azadi: la Velocidad máxima quedaría en 0');ryderUsed=true}
 let wookClimb=false;let turboUsed=false;if(a.turbo){if(!Attack.upReady(D,u,'Turbo-Charge')||a.withdraw||a.jump||a.pivot||a.reverse||a.climb)return err('Turbo-Charge: no disponible para este Movimiento');maxSpeed=Math.max(maxSpeed,3-(u.tokens.immobilize||0));turboUsed=true}
 if(a.jump&&Attack.hasK(D,u,/^Weighed Down$/i)&&((S.objs||[]).some(o=>o.holder===a.uid)||(u.holds&&u.holds.length)))return err('Weighed Down: no puede usar Jump mientras lleva fichas de Objetivo');const jumpX=a.jump?Attack.kwVal(Attack.ukw(D,u),'Jump'):null;if(a.jump&&jumpX===null)return err('la unidad no tiene Jump X');if(a.jump&&!a.free){const jk=Attack.ukw(D,u).find(k=>/^Jump\b/i.test(k));if(jk&&/\(free action\)/i.test(jk)){if(S.cur.jumpFreeUsed)return err('Jump (free action): ya se ha usado en esta activación');a.free=true;S.cur.jumpFreeUsed=true}} // glosario: «Jump X (free action)» es una Acción de carta libre: no gasta acción (una vez por activación)
  if(a.jump&&(a.withdraw||engaged&&!a.free))return err('Jump no puede usarse para Withdraw');
 if(!a.free&&maxSpeed<1)return err('inmovilizada: no puede moverse');
 let speed=a.withdraw?1:((a.speed&&!(a.speed===def.speed&&maxSpeed>def.speed&&!a.reverse&&!a.strafe))?a.speed:maxSpeed); // con velocidad aumentada (Burst of Speed) la velocidad base pedida se sube al máximo
 if(speed<1||(speed>maxSpeed&&!a.free))return err('velocidad');
 if(!Array.isArray(a.pos)||a.pos.length!==u.minis.length||a.pos.some(q=>!q||typeof q!=='object'))return err('posiciones');
 const shapes=a.pos.map(p=>Geo.baseShape(key,p.x,p.y,p.ang||0));
 const live=u.minis.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);const li=live[0];const leader=shapes[li];
 if(!live.every(i=>Geo.inField(shapes[i],S.format)))return err('fuera del campo');
 { // terreno: difícil, impasable, obstáculos y Climb (pp.13, 26-28)
  const climbVeh=Attack.hasK(D,u,/^Climbing Vehicle$/i),trooperT=/Trooper$/.test(utype);const canClimb=(!notched&&trooperT)||climbVeh;
  if(a.climb){if(!canClimb)return err('Climb: las peanas con muesca (y los vehículos sin Climbing Vehicle) no pueden hacer Climb');if(a.free||a.reverse||a.withdraw||a.jump||a.spur||a.pivot||!wasDep)return err('Climb: debe ser una acción de Movimiento normal de una unidad desplegada');speed=1;if(/Wookiee/.test(utype)&&!(S.cur&&S.cur.wookClimb)&&!a.agile){speed=Math.max(1,(a.speed&&a.speed<=maxSpeed)?a.speed:maxSpeed);wookClimb=true} /* p.40: Wookiee Trooper conserva su Velocidad en el primer Climb de la activación */if(a.agile){if(!Attack.upReady(D,u,'Agile Climber'))return err('Agile Climber: no disponible');speed=Math.max(1,maxSpeed);agileUsed=true}}else if(a.agile)return err('Agile Climber: solo al empezar un Climb')
  const climbMax=canClimb?(Attack.hasK(D,u,/^(Expert Climber|Scale)$/i)?2:1):null;
  const m0=wasDep&&u.minis[li]?u.minis[li]:null;
  const st0=m0?{shape:Geo.baseShape(key,m0.x,m0.y,m0.ang),minis:u.minis.filter(m=>!m.dead).map(m=>Geo.baseShape(key,m.x,m.y,m.ang))}:null;
  const spdX=Attack.kwVal(Attack.ukw(D,u),'Speeder')||0,hovX=(Attack.ukw(D,u).map(k=>/^Hover: Air (\d+)$/.exec(k)).find(Boolean)||[0,0])[1]|0;const passSeg=Math.max(spdX,hovX);
  const ignoreDiff=!!(a.jump||a.ignoreDiff||u.ignoreDiffOnce||Attack.hasK(D,u,/^(Unhindered|Scale)$/i));
  const TR=Terrain.analyze(D,S,u,{a,shapes,live,start:st0,jumpX:a.jump?Attack.kwVal(Attack.ukw(D,u),'Jump'):null,climbMax,ignoreDiff,passSeg,hoverAir:hovX>0,repulsor:utype==='Repulsor Vehicle',cls:utype==='Repulsor Vehicle'?'r':/Ground Vehicle/.test(utype)?'g':null,trooper:trooperT});
  if(TR.error)return err(TR.error);
  if(calStart&&calStart.glass&&!TR.diff&&u.deployed&&!a.free){if(a.calIgnore){CardFx.addSupp(D,S,a.uid,1,ev);ev.push({t:'cmdfx',card:'Glassed Surface',unit:a.uid,txt:'gana 1 Supresión para ignorar el terreno difícil'})}else TR.diff=true}
  if(TR.diff&&speed>1){speed=Math.max(1,speed-1);ev.push({t:'difficult',unit:a.uid,speed})}
  if(a.climb){ev.push({t:'climb',unit:a.uid});if(wookClimb&&S.cur)S.cur.wookClimb=true}}
 if(!u.deployed&&a.fromTank){const T1=S.units[a.fromTank];if(!(S.players[u.owner].bf==='ohnaka'&&def.name==='Hondo Ohnaka'&&T1&&T1.owner===u.owner&&T1.deployed&&!T1.defeated&&D.units[T1.def].name==='WLO-5 Speeder Tank'))return err('Hondo: solo puede desplegar desde la peana de un WLO-5 aliado en el campo');if(speed>1)return err('Hondo: el Movimiento de despliegue es de Velocidad 1');u.transportFrom=a.fromTank} // Ohnaka Gang: Hondo despliega con un Movimiento de Velocidad 1 desde un WLO-5
 if(!u.deployed&&u.transportFrom){const T0=S.units[u.transportFrom];const tm=T0.minis.findIndex(m=>!m.dead);const tsh=Geo.baseShape(Geo.baseKey(D.units[T0.def]),T0.minis[tm].x,T0.minis[tm].y,T0.minis[tm].ang);if(Geo.gap(tsh,leader)>Geo.templateLen(1,false)+1e-6)return err('Transport: debe desplegar con un Movimiento Speed-1 medido desde la unidad con Transport');delete u.transportFrom}
 else if(!u.deployed){ // despliegue: dentro del Territorio aliado (si hay misión) o cerca del borde propio
  if(S.mission){if(!live.every(i=>a.infiltrate?Mission.baseTerr(S,a.p,shapes[i]).all:Mission.inAllied(S,a.p,a.pos[i].x,a.pos[i].y)))return err(a.infiltrate?'Infiltrate: el líder y el resto de miniaturas deben quedar COMPLETAMENTE dentro del Territorio aliado':'fuera del Territorio aliado');if(u.trenchDep&&!u.deployed&&!CardFx.trenchDeployOk(D,S,u,live.map(i=>a.pos[i])))return err('224th Armored Division: debe desplegar completamente a Range ½ de una ficha Trench aliada');
  if(a.infiltrate){if(!Attack.hasK(D,u,/^Infiltrate$/))return err('la unidad no tiene Infiltrate');if(S.cur&&S.cur.done&&S.cur.done.length)return err('Infiltrate: solo al inicio de la activación')}
  else{const L=Geo.templateLen(speed,key!=='small');if(!Mission.edgePoints(S,a.p).some(e=>Geo.gap({t:'c',x:e.x,y:e.y,r:0.01},leader)<=L+1e-6))return err('despliegue: la plantilla debe empezar en el borde del campo dentro del Territorio aliado')}
  if(S.mission.name==='OUTFLANK'&&!u.deployed){const inP=live.map(i=>Mission.inShortPortion(S,a.p,a.pos[i].x,a.pos[i].y));if(u.vanguard?!inP.every(x=>x):inP.some(x=>x))return err(u.vanguard?'las unidades con Vanguard deben desplegar en la porción de Territorio junto a los bordes cortos':'solo las unidades con Vanguard pueden desplegar en la porción junto a los bordes cortos')}}
  else{const edgeY=a.p===0?0:Geo.FIELD[S.format][1];
  if(Math.abs(a.pos[li].y-edgeY)>Geo.templateLen(speed,key!=='small')+(leader.r||1))return err('fuera de alcance de despliegue')}
 }else{const st=Geo.baseShape(key,u.minis[li].x,u.minis[li].y,u.minis[li].ang);if(!Geo.canMoveTo(st,leader,speed,0,key!=='small'))return err('plantilla de velocidad insuficiente')
  if(notched&&!a.free){const m0=u.minis[li],dx=a.pos[li].x-m0.x,dy=a.pos[li].y-m0.y;const aF=a.pos[li].ang||0;
   if(Math.hypot(dx,dy)>0.05){const dir=Math.atan2(dy,dx)+(a.reverse?Math.PI:0);if(!(a.strafe?Geo.notchedOk((m0.ang||0)+a.strafe*Math.PI/2,dir,aF+a.strafe*Math.PI/2,false):Geo.notchedOk(m0.ang||0,dir,aF,speeder)))return err(a.strafe?'Strafe Move: el eje de las muescas laterales debe quedar alineado con la herramienta (giro previo máx. 90°)':speeder&&!a.reverse?'Speeder/Mobile: sin giro previo, solo el codo de la herramienta':a.reverse?'Reverse: la herramienta sale de la muesca trasera (giro previo máx. 90°)':'peana con muesca: giro previo máx. 90° y la peana acaba alineada con la herramienta')}
   else if(a.strafe||Math.abs(Geo.wrapA(aF-(m0.ang||0)))>0.02)return err(a.strafe?'Strafe Move: debe desplazarse':'para girar sin moverse use Pivot');
   if(!live.every(i=>Math.abs(Geo.wrapA((a.pos[i].ang||0)-aF))<0.02))return err('peanas con muesca: todas las miniaturas con la orientación del líder')}}
 if(!Geo.cohesionOk(leader,live.slice(1).map(i=>shapes[i]),Geo.cohFull(D,u)))return err('cohesión');
 for(let q1=0;q1<live.length;q1++)for(let q2=q1+1;q2<live.length;q2++)if(Geo.overlap(shapes[live[q1]],shapes[live[q2]]))return err('solape entre miniaturas de la misma unidad'); // las peanas no pueden quedar solapadas
 for(const o of S.objs||[])if(o.bane&&!o.revealed&&live.some(i=>Geo.overlap(shapes[i],{t:'c',x:o.x,y:o.y,r:o.r||0.5})))return err('no puede terminar solapando una ficha Bane')
 // sin solapes con otras unidades
 const contactU=new Set(); // p.31: una miniatura nunca puede quedar en contacto de base con varias unidades enemigas
 for(const id in S.units){if(id===a.uid)continue;const o=S.units[id];if(!o.deployed)continue;const ok=D.units[o.def];
  if(o.owner!==u.owner&&!o.defeated){const sh0=o.minis.filter(m=>!m.dead).map(m=>Geo.baseShape(Geo.baseKey(ok),m.x,m.y,m.ang));if(live.some(i=>sh0.some(x=>Geo.inContact(shapes[i],x))))contactU.add(id)}
  for(const m of o.minis){if(m.dead)continue;const sh=Geo.baseShape(Geo.baseKey(ok),m.x,m.y,m.ang);if(live.some(i=>Geo.overlap(shapes[i],sh)))return err('solape con '+id);
   if(a.withdraw&&o.owner!==u.owner&&live.some(i=>Geo.inContact(shapes[i],sh)))return err('Withdraw: no puede terminar en Melee');
   if(o.owner!==u.owner&&!a.withdraw&&!Attack.weaponsOf(D,u).some(w=>w.rng==='melee'||/^melee-/.test(w.rng))&&live.some(i=>Geo.inContact(shapes[i],sh)))return err('Mover a Melee (p.29): solo una unidad con un arma de Melee puede acabar en contacto con una miniatura enemiga')}}
 if(contactU.size>1)return err('Melee (p.31): no puede acabar en contacto de base con varias unidades enemigas');
 // p.20: las miniaturas no pueden solapar un POI
 if(S.mission&&S.mission.poi)for(const q of S.mission.poi){if(q.destroyed)continue;if(live.some(i=>Geo.overlap(shapes[i],{t:'c',x:q.x,y:q.y,r:1})))return err('no puede terminar sobre un Punto de Interés')}
 if(/Trooper$/.test((def.type||'').trim()))for(const t of S.terrain||[])if(t.barricade&&!(a.jump&&jumpX>=(t.h||1))&&live.some(i=>Geo.gap(shapes[i],{t:'p',pts:t.poly,x:t.cx,y:t.cy})<=0.001))return err('una miniatura Trooper no puede terminar sobre una barricada')
 const startL=wasDep&&u.minis[li]?{x:u.minis[li].x,y:u.minis[li].y}:null;
 if(marchUsed){Attack.upExhaust(u,'Imperial March',true);(u.kwAdd=u.kwAdd||[]).push('Charge');(u.kwAct=u.kwAct||[]).push('Charge');ev.push({t:'upfx',unit:a.uid,up:'Imperial March',txt:'se gasta: gana Charge hasta el final de su activación'})}
 if(S.cur&&S.cur.uid===a.uid)S.cur.nMoves=(S.cur.nMoves||0)+1;CardFx.bfThirdMove(D,S,a.uid,ev);if(S.cur&&S.cur.uid===a.uid&&!a.compulsory&&!a.pivot)S.cur.nonCompMoves=(S.cur.nonCompMoves||0)+1; // Mobile: Moves no obligatorios de la Activación (Asset tokens)
 u.prevPos=u.minis.map(m=>({x:m.x,y:m.y}));u.minis.forEach((m,i)=>{m.x=a.pos[i].x;m.y=a.pos[i].y;m.ang=a.pos[i].ang||0});u.deployed=true;if(u.prevPos[0]&&u.prevPos[0].x===null&&Attack.upHas(D,u,'Force Lift'))CardFx.push(S,{k:'place',p:a.p,eff:'flBar',r:1.5,optional:true,c:{},data:{uid:a.uid,txt:'Force Lift: al desplegar, puedes colocar una barricada a Range 1'}});delete u.ignoreDiffOnce;if(juyo)S.cur.juyoMoves=(S.cur.juyoMoves||0)+1;CardCmd.standbyGone(D,S,a.uid,ev);u.tokens.standby=0;if(agileUsed){Attack.upExhaust(u,'Agile Climber');ev.push({t:'upfx',unit:a.uid,up:'Agile Climber',txt:'se agota: usa la herramienta de su Velocidad en el Climb'})}if(ryderUsed){Attack.upExhaust(u,'Ryder Azadi');ev.push({t:'upfx',unit:a.uid,up:'Ryder Azadi',txt:'se agota: Velocidad máxima '+(a.ryder>0?'+1':'-1')+' en este Movimiento'})}if(turboUsed){Attack.upExhaust(u,'Turbo-Charge',true);ev.push({t:'upfx',unit:a.uid,up:'Turbo-Charge',txt:'se gasta: Velocidad 3 durante este Movimiento'})}if(spurUsed){CardFx.addSupp(D,S,a.uid,1,ev);ev.push({t:'kwtok',unit:a.uid,kw:'Spur',n:1,tok:'Supresión'})}if(!a.free&&wasDep&&!a.withdraw&&!a.jump){S.cur.reposAfter=!S.cur.reposBefore;S.cur.reposBefore=false}if(!a.free){if(a.compulsory){S.cur.comp=true;S.cur.done.push('comp');if(a.atEnd)S.cur.actions=0}else{spendAct(S,1);S.cur.done.push('move')}S.cur.moved=true;if(speed>=def.speed)S.cur.fullMove=true}ev.push({t:'moved',uid:a.uid});CardCmd.onMoveEnd(D,S,mkX(S),a.uid,ev);
 if(Attack.upHas(D,u,'Astromech')&&S.mission&&(S.mission.poi||[]).concat(S.objs||[]).some(q=>!q.destroyed&&q.x!==undefined&&live.some(i=>Geo.gap(shapes[i],{t:'c',x:q.x,y:q.y,r:q.r||1})<=6.001))){u.tokens.dodge++;ev.push({t:'upfx',unit:a.uid,up:'Astromech',txt:'gana 1 Dodge'})}
 if(!a.withdraw){const ag=Attack.kwVal(Attack.ukw(D,u),'Agile'),tc=Attack.kwVal(Attack.ukw(D,u),'Tactical');if(ag){u.tokens.dodge+=ag;ev.push({t:'kwtok',unit:a.uid,kw:'Agile',n:ag,tok:'Dodge'})}if(tc){u.tokens.aim+=tc;ev.push({t:'kwtok',unit:a.uid,kw:'Tactical',n:tc,tok:'Aim'})}}
 if(!wasDep&&u.transport){const C=S.units[u.transport];if(C&&!C.deployed&&!C.defeated){C.transportFrom=a.uid;ev.push({t:'upfx',unit:a.uid,up:'Transport',txt:'la unidad transportada despliega con un Movimiento Speed-1 desde su peana'});CardFx.push(S,{k:'place',p:C.owner,eff:'cmdMove',uid:u.transport,r:0,optional:false,c:{},data:{speed:1,card:'Transport'}})}}
 if(!a.free&&wasDep)standbyTrigger(D,S,a.uid,ev);
 if(!a.free)chargeTrigger(D,S,a.uid,ev);
 if(a.withdraw&&S.cur)S.cur.wdDone=true; // p.30: no puede hacer Standby ni atacar en la misma activación en que hace Withdraw (Creature/Heavy exentos)
 if(!a.withdraw)coldTrigger(D,S,a.uid,ev);
 if(!a.free&&!a.withdraw)freeAtkTrigger(D,S,a.uid,ev);
 if(!a.free&&startL&&!a.withdraw)overrunTrigger(D,S,a.uid,ev,startL,speed);if(calStart&&u.deployed)Calamity.moveEnd(D,S,a.uid,calStart,ev,CardFx.push,()=>rollRedDef(S));
 return {state:S,events:ev}}
// Movimiento gratuito (Reinforcements): Speed-n desde la posición actual hacia pt, con formación automática
function freePos(D,S,uid,pt,speed){const u=S.units[uid];if(pt.pos&&pt.pos.length===u.minis.length)return pt.pos; // el jugador coloca las miniaturas en Cohesión (ans.pos); si no, formación propuesta
 const m=u.minis.find(x=>!x.dead);const ang=m.x===null?(u.owner===0?Math.PI/2:-Math.PI/2):Math.atan2(pt.y-m.y,pt.x-m.x);return CardFx.formation(D,u,pt.x,pt.y,ang)}
/* FAQ Immobilize: «When a unit makes a Move, its Speed is reduced by 1 for each Immobilize token… if Speed is 0 it cannot make Moves of any kind» (también Moves gratuitos/de carta) */
function immSpd(u,speed){const n=(u&&u.deployed&&u.tokens&&u.tokens.immobilize)||0;return n>0?speed-n:speed}
function moveFree(D,S,uid,pt,speed,ev,opt){const u=S.units[uid];speed=immSpd(u,speed);if(speed<1)return {error:'inmovilizada: no puede moverse'};const r=doMove(D,S,Object.assign({t:'move',p:u.owner,uid,speed,pos:freePos(D,S,uid,pt,speed),free:true},opt||{}),ev,m=>({error:m}));return r}
function testFree(D,S,uid,pt,speed,opt){const S2=JSON.parse(JSON.stringify(S));const u=S2.units[uid];speed=immSpd(u,speed);if(speed<1)return false;const r=doMove(D,S2,Object.assign({t:'move',p:u.owner,uid,speed,pos:freePos(D,S2,uid,pt,speed),free:true},opt||{}),[],m=>({error:m}));return !r.error}
// Independent: al empezar la Fase de Activación, una unidad sin ficha de Orden gana los tokens indicados (o elige entre opciones "A or B")
const INDTOK={Aim:'aim',Dodge:'dodge',Surge:'surge',Standby:'standby'};
function applyIndep(D,S,id,ev,U,txt){for(const part of txt.split(/ and /)){const m=/^(Aim|Dodge|Surge|Standby|Recover)(?: (\d+|X))?$/.exec(part.trim());if(!m)continue;const n=m[2]&&m[2]!=='X'?+m[2]:1;if(m[1]==='Recover'){CardFx.recoverFx(D,S,id,ev,U.owner)}else U.tokens[INDTOK[m[1]]]=(U.tokens[INDTOK[m[1]]]||0)+n}}
function independentStart(D,S,ev){for(const id in S.units){const U=S.units[id];const rem=S.players[U.owner].bf==='remnant';if(U.defeated||(!U.deployed&&!rem)||U.order)continue;
  let k=Attack.ukw(D,U).find(x=>/^Independent: /.test(x));if(!k&&rem&&(!U.deployed||!alive(S,U.owner).some(x=>x!==id&&S.units[x].deployed&&rankOf(D,S.units[x])==='Commander'&&U.deployed&&unitWithin(D,S,id,x,12))))k='Independent: Aim 1 or Dodge 1'; // Imperial Remnant
  if(!k)continue;const txt=k.replace(/^Independent: /,'');if(/^Move/.test(txt)){if(U.deployed&&!Attack.isEngaged(D,S,U))CardFx.push(S,{k:'place',p:U.owner,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:D.units[U.def].speed,card:'Independent: Move'}});continue}
  const opts=txt.split(/ or /);if(opts.length===1){applyIndep(D,S,id,ev,U,txt);ev.push({t:'independent',unit:id,what:txt})}
  else CardFx.push(S,{k:'choice',p:U.owner,eff:'indep',opts,data:{uid:id}})}}
// Acciones de carta propias de keywords: Observe X, Spotter X, Bolster X, Strategize X, Calculate Odds, Quick Thinking ("(action)" o "(free action)")
// Acciones de carta de MEJORAS: icono [agotar][acción de carta gratuita] (verificado en las cartas oficiales: Force Choke, Wedge Antilles, Clone Specialist).
// tgt: 'foe'|'ally'|null; d: pulgadas; los; filtro; max; ef: efecto
const noCmdOp=(D,V)=>/Trooper$/.test(D.units[V.def].type.trim())&&!['Commander','Operative'].includes(rankOf(D,V));
const trooper=(D,V)=>/Trooper$/.test(D.units[V.def].type.trim());
const UPACT={
 'Force Choke':{tgt:'foe',d:6,f:noCmdOp,max:1,ef:'wound1'},
 'Jedi Mind Trick':{tgt:'foe',d:12,f:noCmdOp,max:1,ef:'supp2'},
 'Electro Grappling Line':{cost:1,free:false,tgt:'foe',d:6,los:true,f:trooper,max:1,ef:'immob2supp2'},
 'Sliced Comms':{tgt:'foe',d:12,los:true,max:1,ef:'supp2order'},
 'Force Guidance':{tgt:'ally',d:12,max:2,ef:'surge1'},
 'Force Push':{tgt:'foe',d:6,f:trooper,max:1,ef:'push'},
 'Clone Specialist':{tgt:null,ef:'chooseTok'},
 /* doble galón sin flecha = acción de carta gratuita SIN agotar; flecha simple = acción de carta (cuesta acción). Verificado en carta: Pryce, Shriv, Hunter, Rebel Marksman, Backworld Medic */
 'Governor Pryce':{exhaust:false,tgt:'ally',d:12,f:trooper,max:1,ef:'toks',tok:{aim:1},supp:1},
 'Shriv Suurgav':{exhaust:false,tgt:'ally',d:12,f:trooper,max:1,ef:'toks',tok:{dodge:1},may:['supp','skip']},
 'Clone Commander Fox':{exhaust:false,tgt:'ally',d:12,f:trooper,max:1,ef:'toks',tok:{surge:1},may:['unsupp','skip']},
 'Pirate Captain':{exhaust:false,tgt:'ally',d:6,f:(D,V)=>(V.aff||D.units[V.def].aff)==='Pyke Syndicate',max:1,ef:'toks',tok:{},may:['unsupp','dodge']},
 'Hunter':{exhaust:false,tgt:'foe',d:6,los:true,f:noCmdOp,max:1,ef:'die',die:'black',on:['hit','crit'],wound:1},
 'Rebel Marksman':{exhaust:false,free:false,tgt:'foe',d:999,los:true,f:(D,V,S)=>trooper(D,V)&&!Attack.isEngaged(D,S,V),f0:(D,U,S)=>!Attack.isEngaged(D,S,U),max:1,ef:'die',die:'red',on:['crit','surge'],wound:1,supp:1},
 'Stormtrooper Marksman':{exhaust:false,free:false,tgt:'foe',d:999,los:true,f:(D,V,S)=>trooper(D,V)&&!Attack.isEngaged(D,S,V),f0:(D,U,S)=>!Attack.isEngaged(D,S,U),max:1,ef:'die',die:'red',on:['hit','surge'],wound:1,supp:1},
 'Whipcord Launcher':{expend:true,tgt:'foe',d:6,los:true,max:1,ef:'immob2supp2'},
 'Herbal Medicine':{tgt:'ally',d:6,los:true,f:(D,V)=>trooper(D,V)&&(V.aff||D.units[V.def].aff)==='Bright Tree',max:1,ef:'medic'},
 'Overclock':{other:true,tgt:'ally',d:12,f:(D,V)=>Attack.hasK(D,V,/^AI\b/),max:1,ef:'overclock'},
 'Limiter Override':{other:true,tgt:'ally',d:12,f:(D,V)=>Attack.hasK(D,V,/^AI\b/),max:1,ef:'limiter'},
 'Agent Kallus':{tgt:'foe',d:1,f:(D,V,S,U)=>engagedPair(D,U,V),max:1,ef:'immob2'}, // [agotar][acción de carta gratuita] (icono verificado con la imagen de la carta, 23-nov; antes se leyó como acción doble sin agotar): enemigo Engaged con esta unidad gana 2 Inmovilización
 'Backworld Medic':{exhaust:false,free:true,tgt:'ally',d:6,los:true,f:(D,V)=>trooper(D,V)&&!/Droid/.test(D.units[V.def].type),max:1,ef:'medic'},
 'Caught in a Web':{exhaust:false,free:false,twice:true,tgt:'foe',d:30,los:true,max:2,ef:'ploy'}, // Admiral Trench: [card action x1] hasta 2 enemigos a Range 5 y LOS ganan 1 ficha Ploy; 2 veces por Activación
 'Hatred':{exhaust:false,tgt:null,ef:'hatred'},
 'Offensive Push':{tgt:null,ef:'self',kwAct:['Tactical 1']},
 'Targeting Relay':{tgt:null,ef:'relay'},
 'Lok Durd':{tgt:null,ef:'wkw',wkw:['Suppressive']},
 'Stormtrooper Specialist':{tgt:null,ef:'chooseTok',opts:['aim','surge']},
 'Rebel Trooper Specialist':{tgt:null,ef:'chooseTok',opts:['dodge','surge']},
 'Force Reflexes':{tgt:null,ef:'self',tok:{dodge:1}},
 'Call to Arms':{tgt:null,ef:'self',kwRound:['Charge'],supp:1},
 'Plo Koon':{tgt:null,ef:'self',kwAct:['Agile 2']},
 'Ascension Cables':{tgt:null,ef:'self',kwAct:['Scale']},
 'Ki-Adi-Mundi':{other:true,tgt:'ally',d:6,max:1,ef:'kiadi'},
 'Force Drain':{tgt:'foe',d:0.05,max:1,ef:'drain'},
 'Insatiable Curiosity':{expend:true,free:true,tgt:'foe',d:0.05,f:(D,V)=>trooper(D,V)&&(V.upgrades||[]).some(i=>/^(Heavy Weapon|Personnel)$/.test(D.upgrades[i].type)&&!(D.upgrades[i].bul===1)&&!(V.upx&&V.upx[D.upgrades[i].name]==='D')),max:1,ef:'curio'},
 'C-3PO Human Cyborg Relations':{exhaust:false,tgt:'foe',d:12,los:true,f:trooper,max:1,ef:'distract'},
 'C-3PO Human Cyborg Relations (GAR)':{exhaust:false,tgt:'foe',d:12,los:true,f:trooper,max:1,ef:'distract'},
 'C-3PO':{exhaust:false,tgt:'foe',d:12,los:true,f:trooper,max:1,ef:'distract'},
 'Wedge Antilles':{tgt:null,ef:'pivot',f0:(D,U)=>Geo.baseKey(D.units[U.def])!=='small'},
 'Din\'s Amban Rifle':{cost:2,free:false,exhaust:false,mv:1,tgt:'foe',d:999,los:true,max:1,ef:'die',die:'red',on:['hit','crit'],wound:1,supp:1} // [card action x2]: si no está Engaged puede hacer un Move de Velocidad 1; luego elige enemigo en LOS y tira 1 dado rojo de ataque: hit/crit → 1 Herida y 1 Supresión
};
// Acción gratuita concedida (p.ej. Clone Captain Rex): la siguiente acción de cualquier tipo no gasta acciones (los límites de repetición de acciones siguen aplicándose)
function spendAct(S,n){if(S.cur.freeGrant>0){S.cur.freeGrant--;return}S.cur.actions-=n}
function engagedPair(D,U,V){const tr=x=>/Trooper$/.test(D.units[x.def].type.trim());if(!tr(U)||!tr(V))return false;for(let i=0;i<U.minis.length;i++){if(U.minis[i].dead)continue;const a=Attack.miniShape(D,U,i).shape;for(let j=0;j<V.minis.length;j++){if(V.minis[j].dead)continue;if(Geo.inContact(a,Attack.miniShape(D,V,j).shape))return true}}return false}
function upActCands(D,S,uid,sp){const U=S.units[uid];const um=U.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,U,i).shape).filter(Boolean);return Object.keys(S.units).filter(id=>{const V=S.units[id];if(V.defeated||!V.deployed)return false;if(id===uid&&(sp.tgt!=='ally'||sp.other))return false /* reglamento «Allied and Enemy»: la propia unidad es aliada y está siempre a cualquier Range de sí misma; solo se excluye cuando la carta dice «another/other» (sp.other) */;if((V.owner===U.owner)!==(sp.tgt==='ally'))return false;if(sp.f&&!sp.f(D,V,S,U))return false;
  if(!V.minis.some((m,i)=>!m.dead&&um.some(s=>Geo.gap(s,Attack.miniShape(D,V,i).shape)<=sp.d+0.001)))return false;if(sp.los&&id!==uid&&!Attack.standbyOk(D,S,uid,id,99))return false;return true})}
// Repair: Droid Trooper o Vehículo aliado; Treat: Trooper no droide aliado; a Range 1 y con LOS, con algo que quitar o miniaturas derrotadas esta ronda
function capCands(D,S,uid,c){const U=S.units[uid];const um=U.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,U,i).shape).filter(Boolean);return Object.keys(S.units).filter(id=>{const V=S.units[id];if(V.owner!==U.owner||V.defeated||!V.deployed)return false;const ty=D.units[V.def].type.trim();
  const okT=c.kind==='Repair'?(/Droid Trooper$/.test(ty)||/Vehicle$/.test(ty)):(/Trooper$/.test(ty)&&!/Droid/.test(ty));if(!okT)return false;
  const unc=Attack.hasK(D,V,/^Unconcerned$/);if(unc&&c.kind==='Repair')return false;const need=Attack.woundsOn(V)>0||(c.kind==='Repair'?(V.tokens.ion>0||V.tokens.vdmg>0):V.tokens.poison>0)||(!unc&&V.minis.some(m=>m.dead&&!m.old));if(!need)return false;
  if(id!==uid&&!V.minis.some((m,i)=>!m.dead&&um.some(s=>Geo.gap(s,Attack.miniShape(D,V,i).shape)<=6.001)))return false;if(id!==uid&&!Attack.standbyOk(D,S,uid,id,99))return false;return true})}
function ucardActions(D,S,uid){const U=S.units[uid];if(!U||U.defeated||!U.deployed)return [];const out=[];
 for(const c of U.caps||[]){if(c.used>=c.cap)continue;if(c.up!==null&&/Add \d+ /.test(D.upgrades[c.up].txt||'')&&!U.minis.some(m=>m.up===c.up&&!m.dead))continue;if(!capCands(D,S,uid,c).length)continue;if(!out.some(o=>o.key==='cap:'+c.name))out.push({name:c.kind+' '+c.x+' ('+c.name+')',x:c.x,free:c.free!==false,key:'cap:'+c.name,cap:c.name})}
 for(const nm in UPACT){const sp=UPACT[nm];if(!(sp.exhaust===false&&!sp.expend?Attack.upHas(D,U,nm):Attack.upReady(D,U,nm)))continue;if(sp.f0&&!sp.f0(D,U,S))continue;if(sp.tgt&&!sp.mv&&!upActCands(D,S,uid,sp).length)continue;if(sp.cost&&(S.cur&&S.cur.uid===uid)&&S.cur.actions<sp.cost&&sp.free===false)continue;out.push({name:nm,x:1,cost:sp.cost||1,free:sp.free!==false,key:'up:'+nm,up:true,twice:!!sp.twice})}
 for(const k of Attack.ukw(D,U)){const m=/^(Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Master Storyteller)(?: (\d+))?(?:: [^(]+)? \((free )?(?:card )?action\)$/i.exec(k);if(m)out.push({name:m[1],x:m[2]?+m[2]:1,free:!!m[3],key:'ucard:'+m[1]})}
 if(Attack.hasK(D,U,/^Hard Break$/i)&&U.deployed&&!U.defeated)out.push({name:'Hard Break',x:1,free:false,key:'ucard:Hard Break'}); // Card action o Free Card action: gira la peana del líder hasta 90° a izquierda o derecha, sin mover su centro
 for(const k of Attack.ukw(D,U)){const m=/^Self-Destruct (\d+)(?: \(free action\))?$/i.exec(k);if(m&&Attack.woundsOn(U)>=Math.ceil((+(U.minis[0]&&U.minis[0].wt||D.units[U.def].w)||1)/2))out.push({name:'Self-Destruct',x:+m[1],free:/free action/i.test(k),key:'ucard:Self-Destruct'})}
 for(const k of Attack.ukw(D,U)){const m=/^Guidance: (.+)$/i.exec(k);if(m)out.push({name:'Guidance',x:1,free:false,key:'ucard:Guidance',spec:m[1]})}
 for(const k of Attack.ukw(D,U)){if(/^Distract(?: \(free action\))?$/i.test(k)&&!out.some(o=>o.key==='ucard:Distract'))out.push({name:'Distract',x:1,free:true,key:'ucard:Distract'})} // glosario: Free Card action, enemigo Trooper a Range 2 y en LOS
 for(const k of Attack.ukw(D,U)){const m=/^Pulling the Strings(?:: (.+?))?(?: \(action\))?$/i.exec(k);if(m&&!out.some(o=>o.key==='ucard:Pulling the Strings'))out.push({name:'Pulling the Strings',x:1,free:false,key:'ucard:Pulling the Strings',spec:m[1]||'Trooper'})} // glosario: Card action, otro Trooper aliado a Range 2: Attack o Move gratuito
 {const ao=CardFx.advSpendOpts(D,S,uid);if(ao)out.push({name:'Advantage',x:1,free:true,key:'ucard:Advantage',adv:ao})}
 {const Pp=S.players[U.owner];if(Pp.played!==null&&D.commands[Pp.played].name==='Vader\'s Might'&&cardKey(D.units[U.def].name)==='DARTHVADER'&&vmCands(D,S,uid).length)out.push({name:'Vader\'s Might',x:1,free:true,key:'ucard:Vaders Might'});
  if(S.cur&&S.cur.uid===uid&&Pp.played!==null&&D.commands[Pp.played].name==='Whipcord Launcher'&&cardKey(D.units[U.def].name)==='BOBAFETT'&&!S.cur.done.includes('ucard:WCL')&&wclCands(D,S,uid).length)out.push({name:'Whipcord Launcher (carta de mando)',x:1,free:true,key:'ucard:WCL'}); // Free Card action de la carta de mando (no el aditamento del mismo nombre)
  if(Pp.played!==null&&D.commands[Pp.played].name==='You Serve Your Master Well'&&cardKey(D.units[U.def].name)==='LUKESKYWALKER'&&ysmCands(D,S,uid).length)out.push({name:'You Serve Your Master Well',x:1,free:true,key:'ucard:YSMW'});
  if(S.cur&&S.cur.uid===uid&&!S.cur.done.includes('ucard:ArmT')&&S.cur.actions>0&&CardCmd.expArmOk(D,S,uid))out.push({name:'Arm 2: Thermal Charge',x:1,free:false,key:'ucard:ArmT'});
  if(S.cur&&S.cur.uid===uid&&!S.cur.done.includes('ucard:Arm')&&S.cur.actions>0&&CardCmd.mmArmOk(D,S,uid))out.push({name:'Arm 1: Dioxis Charge',x:1,free:false,key:'ucard:Arm'});
  if(S.cur&&S.cur.uid===uid&&S.cur.wb&&Pp.played!==null&&D.commands[Pp.played].name==='Whistling Birds'&&wbCands(D,S,uid).length)out.push({name:'Whistling Birds',x:1,free:false,key:'ucard:Whistling Birds'});
  if(S.cur&&S.cur.uid===uid&&Attack.upReady(D,U,'Force Lift')&&!S.cur.done.includes('ucard:Force Lift')&&flCands(D,S,uid).length)out.push({name:'Force Lift',x:1,free:true,key:'ucard:Force Lift'});
  if(Pp.played!==null&&D.commands[Pp.played].name==='Incapacitate'&&cardKey(D.units[U.def].name)==='IDENVERSIO'&&incapCands(D,S,uid).length)out.push({name:'Incapacitate',x:1,free:true,key:'ucard:Incapacitate'})}
 return out}
function ysmCands(D,S,uid){const U=S.units[uid];return Object.keys(S.units).filter(id=>{const V=S.units[id];if(id===uid||V.defeated||!V.deployed||!/Trooper$/.test((D.units[V.def].type||'').trim()))return false;const rk=rankOf(D,V);if(rk==='Commander'||rk==='Operative')return false;if(!unitWithin(D,S,uid,id,6))return false;return V.owner===U.owner||CardCmd.sState(D,S,id).sup})}
function wclCands(D,S,uid){return Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==S.units[uid].owner&&!V.defeated&&V.deployed&&/Trooper$/.test((D.units[V.def].type||'').trim())&&unitWithin(D,S,uid,id,6)&&Attack.losUnits(D,S,uid,id)})}
function wbCands(D,S,uid){return Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==S.units[uid].owner&&!V.defeated&&V.deployed&&unitWithin(D,S,uid,id,6)&&Attack.losUnits(D,S,uid,id)})}
function vmCands(D,S,uid){return Object.keys(S.units).filter(id=>{const V=S.units[id];return id!==uid&&!V.defeated&&V.deployed&&/Trooper/.test(D.units[V.def].type)&&!/Vehicle/.test(D.units[V.def].type)&&unitWithin(D,S,uid,id,6)})}
function flCands(D,S,uid){const U=S.units[uid];return (S.terrain||[]).filter(t=>t.barricade&&U.minis.some((m,i)=>!m.dead&&m.x!==null&&Geo.gap(Attack.miniShape(D,U,i).shape,{t:'p',pts:t.poly})<=6.001))}
function incapCands(D,S,uid){const U=S.units[uid];const ci=U.minis.findIndex(m=>m.cp&&!m.dead&&m.x!==null&&D.upgrades[m.up]&&/ID10/i.test(D.upgrades[m.up].name));if(ci<0)return [];const W=Attack.worldOf(D,S),sh=Attack.miniShape(D,U,ci);const out=[];
 for(const id in S.units){const V=S.units[id];if(V.owner===U.owner||V.defeated||!V.deployed||!/Trooper$/.test(D.units[V.def].type.trim()))continue;
  let ok=false;V.minis.forEach((n,j)=>{if(ok||n.dead)return;const t=Attack.miniShape(D,V,j);if(Geo.gap(sh.shape,t.shape)<=6.001&&LosM.hasLOS(sh,t,W))ok=true});if(ok)out.push(id)}return out}
function pushUpActTgt(D,S,uid,name){const A_=UPACT[name];const cand=upActCands(D,S,uid,A_);if(!cand.length)return false;CardFx.push(S,{k:'units',p:S.units[uid].owner,eff:'upAct',cand,min:1,max:Math.min(A_.max,cand.length),data:{name,ef:A_.ef,uid,tok:A_.tok||null,supp:A_.supp||0,may:A_.may||null,die:A_.die||null,on:A_.on||null,wound:A_.wound||0}});return true}
function ucardCands(D,S,uid,name){const U=S.units[uid];const ally=id=>{const V=S.units[id];return id!==uid&&V.owner===U.owner&&!V.defeated&&V.deployed};const out=[];
 if(name==='Guidance'){const ks=Attack.ukw(D,U).filter(k=>/^Guidance: /i.test(k)).map(k=>k.slice(10).replace(/\s*\((?:free )?action\)\s*$/i,'').replace(/\s+units?$/i,'').trim().toLowerCase());for(const id in S.units){if(!ally(id))continue;const t=D.units[S.units[id].def].type.trim().toLowerCase();if(ks.some(sp=>t===sp||t.endsWith(' '+sp))&&Attack.standbyOk(D,S,uid,id,12.001,true))out.push(id)}return out}
 if(name==='Pulling the Strings'){const sp=(Attack.ukw(D,U).map(k=>/^Pulling the Strings(?:: (.+?))?(?: \(action\))?$/i.exec(k)).find(Boolean)||[])[1]||'Trooper';const FAC={imperial:'EMPIRE',rebel:'REBEL',republic:'REPUBLIC',separatist:'SEPARATIST'};const w=sp.trim().split(/\s+/)[0].toLowerCase();const fac=FAC[w];
  for(const id in S.units){if(!ally(id))continue;const d=D.units[S.units[id].def];if(!/Trooper$/.test((d.type||'').trim())||/Vehicle/.test(d.type))continue;if(fac&&(S.units[id].facOv||d.faction)!==fac)continue;if(Attack.standbyOk(D,S,uid,id,12.001,true))out.push(id)}return out}
 if(name==='Master Storyteller'){for(const id in S.units){const V=S.units[id];if(V.owner===U.owner&&!V.defeated&&V.deployed&&(V.aff||D.units[V.def].aff)==='Bright Tree'&&(id===uid||Attack.standbyOk(D,S,uid,id,12.001,true)))out.push(id)}return out} // FAQ: «hasta X unidades aliadas EWOK a Range 2» (Ewok = afiliación Bright Tree, como Onward to Victory)
 for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed||(id===uid&&!/^(Spotter|Bolster|Strategize|Take Cover|Calculate Odds)$/.test(name)))continue; /* reglamento «Allied and Enemy»: las unidades que controla un jugador son aliadas; «An object is always within any Range of itself»; la propia unidad puede elegirse (Logistical Prowess: «When this unit chooses itself as part of a Calculate Odds action») */
  if(name==='Distract'){if(V.owner!==U.owner&&/Trooper$/.test(D.units[V.def].type.trim())&&Attack.standbyOk(D,S,uid,id,12.001))out.push(id)}
  else if(name==='Observe'){if(V.owner!==U.owner&&Attack.standbyOk(D,S,uid,id,18.001))out.push(id)}
  else if(name==='Calculate Odds'){if((id===uid||ally(id))&&/Trooper$/.test(D.units[V.def].type.trim())&&(id===uid||Attack.standbyOk(D,S,uid,id,12.001)))out.push(id)}
  else if(name==='Spotter'||name==='Bolster'||name==='Strategize'||name==='Take Cover'){if((id===uid||ally(id))&&(id===uid||Attack.standbyOk(D,S,uid,id,12.001,true)))out.push(id)}}
 return out}
function runUpAct(D,S,uid,name,ev){const U=S.units[uid],A_=UPACT[name];
  if(A_.ef==='hatred')CardFx.push(S,{k:'choice',p:U.owner,eff:'upActOpt',opts:['w1','w2','w3','skip'],data:{uid:uid,name:name,optl:{w1:'Sufrir 1 Herida',w2:'Sufrir 2 Heridas',w3:'Sufrir 3 Heridas'}}});
  if(A_.mv){if(!Attack.isEngaged(D,S,U))CardFx.push(S,{k:'place',p:U.owner,eff:'upActMove',uid:uid,r:0,optional:true,c:{},data:{speed:A_.mv,name:name}});else pushUpActTgt(D,S,uid,name)}
  else if(A_.tgt){pushUpActTgt(D,S,uid,name)}
  else if(A_.ef==='chooseTok')CardFx.push(S,{k:'choice',p:U.owner,eff:'upActOpt',opts:(A_.opts||['aim','dodge','surge']).slice(),data:{uid:uid,name:name}});
  else if(A_.ef==='wkw'){S.cur.wkw=(S.cur.wkw||[]).concat(A_.wkw)}
  else if(A_.ef==='relay'){for(const id of withinFoes(D,S,uid,24)){if(Attack.standbyOk(D,S,uid,id,99)){S.units[id].tokens.observation=(S.units[id].tokens.observation||0)+1;ev.push({t:'upfx',unit:id,up:name,txt:'gana 1 Observación'})}}}
  else if(A_.ef==='self'){if(A_.tok)for(const k in A_.tok)U.tokens[k]=(U.tokens[k]||0)+A_.tok[k];for(const k of A_.kwAct||[]){(U.kwAdd=U.kwAdd||[]).push(k);(U.kwAct=U.kwAct||[]).push(k)}for(const k of A_.kwRound||[]){(U.kwAdd=U.kwAdd||[]).push(k);(U.kwRound=U.kwRound||[]).push(k)}if(A_.supp)CardFx.addSupp(D,S,uid,A_.supp,ev)}
  else if(A_.ef==='pivot'){const a0=(U.minis.find(m=>!m.dead)||{}).ang||0;CardFx.push(S,{k:'choice',p:U.owner,eff:'upActOpt',opts:['pv-90','pv-45','pv45','pv90','skip'],data:{uid:uid,name:name,a0,optl:{'pv-90':'Pivotar ⟲ 90°','pv-45':'Pivotar ⟲ 45°','pv45':'Pivotar ⟳ 45°','pv90':'Pivotar ⟳ 90°'}}})}
}
function doUcard(D,S,a,ev,err){
 if(S.sub!=='acting'||S.turn!==a.p||S.cur.uid!==a.uid)return err('no es su activación');if(S.cur.needRally)return err('espere a resolver el inicio de la activación');
 const U=S.units[a.uid];const sp=ucardActions(D,S,a.uid).find(x=>x.name===a.name);if(!sp)return err('la unidad no tiene esa acción');
 {const nD=S.cur.done.filter(k=>k===sp.key).length;if(nD&&!(sp.twice&&nD<2)&&!(U.cardDup&&(sp.free?U.cardDup.free:U.cardDup.cost)&&nD<2))return err('esa acción ya se hizo esta activación')}if(!sp.free&&S.cur.actions<(sp.cost||1)&&!S.cur.freeGrant)return err('sin acciones suficientes');
 const t=U.tokens;
 if(sp.cap){const c=U.caps.find(x=>x.name===sp.cap&&x.used<x.cap);const cand=capCands(D,S,a.uid,c);c.used++;ev.push({t:'upfx',unit:a.uid,up:c.name,txt:'usa '+c.kind+' '+c.x+' ('+c.used+'/'+c.cap+')'});
  CardFx.push(S,{k:'units',p:a.p,eff:'capTgt',cand,min:1,max:1,data:{kind:c.kind,x:c.x,name:c.name,src:a.uid}});if(!sp.free)spendAct(S,1);S.cur.done.push(sp.key);return {state:S,events:ev}}
 if(sp.up){const A_=UPACT[sp.name];if(A_.expend)Attack.upExhaust(U,sp.name,true);else if(A_.exhaust!==false)Attack.upExhaust(U,sp.name);if(!sp.free)spendAct(S,sp.cost||1);ev.push({t:'upfx',unit:a.uid,up:sp.name,txt:'usa la acción de la carta'+(A_.expend?' (se gasta)':A_.exhaust!==false?' (se agota)':'')});
  if(CardFx.isForceUp(D,sp.name)&&CardFx.annulGate(D,S,a.uid,sp.name,{k:'upAct',uid:a.uid,name:sp.name},ev)){S.cur.done.push(sp.key);return {state:S,events:ev}}
  runUpAct(D,S,a.uid,sp.name,ev);
  S.cur.done.push(sp.key);return {state:S,events:ev}}
 if(sp.key==='ucard:WCL'){S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardFx.push(S,{k:'units',p:a.p,eff:'wclTgt',cand:wclCands(D,S,a.uid),min:1,max:1,data:{card:'Whipcord Launcher',uid:a.uid,txt:'Whipcord Launcher: elige una unidad Trooper enemiga a Range 1 y en LOS: gana 2 Inmovilización y 2 Supresión'}});return {state:S,events:ev}}
 if(sp.name==='You Serve Your Master Well'){S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardFx.push(S,{k:'units',p:a.p,eff:'ysmTgt',cand:ysmCands(D,S,a.uid),min:1,max:1,data:{card:sp.name,uid:a.uid,txt:'You Serve Your Master Well: elige un Trooper aliado (no Commander/Operative) a Range 1, o uno enemigo con Supresión'}});return {state:S,events:ev}}
 if(sp.name==='Arm 2: Thermal Charge'){spendAct(S,1);S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardCmd.mmArm(D,S,a.uid,'Explosions!');return {state:S,events:ev}}
 if(sp.name==='Arm 1: Dioxis Charge'){spendAct(S,1);S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardCmd.mmArm(D,S,a.uid);return {state:S,events:ev}}
 if(sp.name==='Whistling Birds'){spendAct(S,1);S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardFx.push(S,{k:'units',p:a.p,eff:'wbTgt',cand:wbCands(D,S,a.uid),min:0,max:3,data:{card:'Whistling Birds',uid:a.uid,txt:'Whistling Birds: elige hasta 3 unidades enemigas a Range 1 y en LOS'}});return {state:S,events:ev}}
 if(sp.name==='Vader\'s Might'){S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardFx.push(S,{k:'units',p:a.p,eff:'vmTgt',cand:vmCands(D,S,a.uid),min:1,max:1,data:{card:'Vader\'s Might',txt:'Vader\'s Might: elige otra unidad (no Vehículo) a Range 1'}});return {state:S,events:ev}}
 if(sp.name==='Force Lift'){const cs=flCands(D,S,a.uid);if(!cs.length)return err('no hay barricada a Range 1');Attack.upExhaust(S.units[a.uid],'Force Lift');S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});
  if(cs.length===1)CardFx.push(S,{k:'place',p:a.p,eff:'flMove',r:1.5,optional:false,c:{},data:{uid:a.uid,bar:cs[0].id,txt:'Force Lift: mueve la barricada a Range 1 de su posición actual'}});
  else CardFx.push(S,{k:'choice',p:a.p,eff:'flPick',opts:cs.map(t=>t.id),data:{uid:a.uid,txt:'Force Lift: elige la barricada a Range 1',optl:Object.fromEntries(cs.map((t,i)=>[t.id,'Barricada '+(i+1)+' ('+Math.round(t.cx)+','+Math.round(t.cy)+')']))}});
  return {state:S,events:ev}}
 if(sp.name==='Advantage'){S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});const o={};sp.adv.opts.forEach(k=>o[k]=CardFx.ADVL[k]);CardFx.push(S,{k:'choice',p:a.p,eff:'advFx',opts:sp.adv.opts,data:{uid:a.uid,src:sp.adv.src,bf:sp.adv.bf,txt:sp.adv.bf+': gasta 1 ficha Advantage; elige el efecto',optl:o}});return {state:S,events:ev}}
 if(sp.name==='Incapacitate'){S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});CardFx.push(S,{k:'units',p:a.p,eff:'incapTgt',cand:incapCands(D,S,a.uid),min:1,max:1,data:{uid:a.uid,card:'Incapacitate',txt:'Incapacitate: elige una unidad Trooper enemiga a Range 1 y en LOS del Seeker Droid'}});return {state:S,events:ev}}
 if(sp.name==='Hard Break'){const li=U.minis.findIndex(m=>!m.dead&&m.x!==null&&m.x!==undefined);if(li<0)return err('sin líder en el campo');const deg=Math.max(-90,Math.min(90,+a.deg||0));if(!deg)return err('Hard Break: indica un giro de hasta 90° a izquierda o derecha');
  const m=U.minis[li],nsh=Geo.baseShape(Geo.baseKey(D.units[U.def]),m.x,m.y,(m.ang||0)+deg*Math.PI/180);
  for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed)continue;for(let j=0;j<V.minis.length;j++){if(V.minis[j].dead||(id===a.uid&&j===li))continue;if(Geo.overlap(nsh,Attack.miniShape(D,V,j).shape))return err('Hard Break: la peana giraría sobre otra miniatura')}}
  spendAct(S,1);S.cur.done.push(sp.key);m.ang=(m.ang||0)+deg*Math.PI/180;ev.push({t:'ucard',unit:a.uid,name:'Hard Break ('+(deg<0?'izquierda ':'derecha ')+Math.abs(deg)+'°)'});return {state:S,events:ev}}
 if(sp.name==='Self-Destruct'){ // glosario: por cada unidad a Range 1 y con LOS tira X dados negros de ataque; 1 Herida por Surge y Crítico, 1 Supresión por Hit; después esta unidad es derrotada
  if(!sp.free)spendAct(S,1);S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});
  for(const id of Object.keys(S.units)){const V=S.units[id];if(id===a.uid||V.defeated||!V.deployed||!unitWithin(D,S,a.uid,id,6)||!Attack.losUnits(D,S,a.uid,id))continue;
   const R=Dice.rollPool(()=>rnd(S),'atk',Array(sp.x).fill('black'));const h=R.filter(d=>d.face==='hit').length,w=R.filter(d=>d.face==='surge'||d.face==='crit').length;
   ev.push({t:'upfx',unit:id,up:'Self-Destruct',txt:'dados '+R.map(d=>d.face).join(', ')+': '+w+' Herida(s) y '+h+' Supresión'});if(w>0)CardFx.wound(D,S,id,w,ev,null);if(h>0&&!V.defeated)CardFx.addSupp(D,S,id,h,ev)}
  if(!U.defeated)CardFx.wound(D,S,a.uid,999,ev,null);return {state:S,events:ev}}
 if(sp.name==='Quick Thinking'){t.aim++;t.dodge++}
 else{if(sp.name==='Strategize')t.suppression++;
  const cand=ucardCands(D,S,a.uid,sp.name);const n=(sp.name==='Calculate Odds'||sp.name==='Observe')?1:sp.name==='Master Storyteller'?(S.round||1):sp.x;
  if(cand.length)CardFx.push(S,{k:'units',p:a.p,eff:'ucardTgt',cand,min:1,max:Math.min(n,cand.length),data:{name:sp.name,x:sp.x,src:a.uid}});else if(sp.name==='Guidance')ev.push({t:'compNone',unit:a.uid})}
 if(!sp.free)spendAct(S,1);S.cur.done.push(sp.key);ev.push({t:'ucard',unit:a.uid,name:sp.name});return {state:S,events:ev}}
function doAction(D,S,a,ev,err){
 if(S.sub!=='acting'||S.turn!==a.p||S.cur.uid!==a.uid)return err('no es su activación');
 if(S.cur.actions<=0&&!S.cur.freeGrant)return err('sin acciones');
 if(S.cur.needRally)return err('espere a resolver el inicio de la activación');
 const u=S.units[a.uid],def=D.units[u.def];
 if(!u.deployed)return err('la unidad debe Desplegar con un Move antes de hacer otra acción');
 if((a.t==='attack'||a.t==='standby')&&S.cur.wdDone&&!S.cur.retreatWd&&!/Creature|Heavy/.test(def.type||''))return err('no puede combinar Withdraw con ataque o Standby en la misma activación'); // p.30
 if(a.t==='attack'&&S.cur.mcNoRe&&(S.cur.attacked||[]).includes(a.target))return err('Mechanical Carnage: no puede atacar de nuevo a una unidad a la que ya atacó este Turno'); // texto de la mejora: hasta el final del Turno no ataca a una unidad ya atacada (antes la comprobación estaba en endActivation y nunca se ejecutaba)
 let cardInfo=null;if(a.t==='card'){if(!S.sec&&!/^m:/.test(a.name)&&a.name!=='destroyScr')return err('no hay carta de misión');cardInfo=CardFx.card(D,S,mkX(S),a);if(cardInfo.error)return err(cardInfo.error);if(S.cur.done.includes(cardInfo.key))return err('esa acción de carta ya se hizo esta activación');if(S.cur.actions<cardInfo.cost)return err('acciones insuficientes')}
 else if(S.cur.done.includes(a.t)&&!(a.t==='attack'&&(Attack.hasK(D,S.units[a.uid],/^(Double Attack|Ataru Mastery)$/i)||CardCmd.yabOK(D,S,a.uid)||Attack.hasK(D,S.units[a.uid],/^Barrage$/i)&&!S.cur.arsenalUsed)&&S.cur.done.filter(x=>x==='attack').length<2&&!(a.choices||[]).some((c,i,arr)=>arr.findIndex(z=>z.mini===c.mini)!==i)))return err('esa acción ya se hizo esta activación');
 if(a.t==='card'){cardInfo.run(ev)}
 else if(a.t==='aim'){CardFx.aimFx(D,S,a.uid,ev)}
 else if(a.t==='dodge'){CardFx.dodgeFx(D,S,a.uid,ev)}
 else if(a.t==='recover'){CardFx.recoverFx(D,S,a.uid,ev,a.p)
  // p.23: Recover = quita CUALQUIER número de fichas de Supresión + endereza mejoras agotadas; efectos (Recharge, Reconfigure, Baron Rudor) en CardFx.recoverFx (ruta única)
 }
 else if(a.t==='standby'){if(!/Trooper$|Ground Vehicle$/.test(def.type.trim())&&!Attack.hasK(D,u,/^Hover: /i))return err('Standby solo Trooper o Ground Vehicle');
  if(S.cur.done.includes('attack'))return err('no Attack + Standby');CardFx.standbyFx(D,S,a.uid,ev)}
 else if(a.t==='attack'){
  if(S.cur.done.includes('standby'))return err('no Attack + Standby');
  // p.33 Declarar defensor adicional: a.extra=[{target,choices}] forma reservas adicionales contra unidades distintas con armas/minis no usadas
  let pools=[{target:a.target,choices:a.choices||[]}].concat(Array.isArray(a.extra)?a.extra:[]);
  {const W0=Attack.weaponsOf(D,u);if(pools.some(pl=>!pl||typeof pl!=='object'||(pl.choices!==undefined&&!Array.isArray(pl.choices))||(pl.choices||[]).some(c=>!c||!Number.isInteger(c.mini)||c.mini<0||c.mini>=u.minis.length||!Number.isInteger(c.weapon)||c.weapon<0||c.weapon>=W0.length)))return err('elección de arma o miniatura inexistente')}
  const carn=u.carnage==='live'&&!S.cur.carnageUsed;
  if(carn){ // Mechanical Carnage: la primera acción de Ataque de esta Activación = 1 ataque contra cada unidad enemiga a Range 2 y en LOS
   const L_=u.minis.findIndex(m=>!m.dead);const lsh=Attack.miniShape(D,u,Math.max(0,L_)).shape;const lst=[];
   for(const id of Object.keys(S.units)){const t=S.units[id];if(t.owner===a.p||t.defeated||!t.deployed||!u.deployed)continue;if(!t.minis.some((m,i)=>!m.dead&&Geo.gap(lsh,Attack.miniShape(D,t,i).shape)<=12.001))continue;const ch=Attack.autoChoices(D,S,a.uid,id);if(!ch||!ch.length)continue;const given=pools.find(q=>q.target===id&&(q.choices||[]).length);lst.push({target:id,choices:given?given.choices:ch})}
   if(lst.length){pools=lst;S.cur.carnageUsed=true;u.carnage=null;ev.push({t:'cmdfx',card:'Mechanical Carnage',unit:a.uid,txt:'IG-11 hace 1 ataque contra cada unidad enemiga a Range 2 en LOS ('+lst.length+')'})}}
  {const me=CardCmd.mustTarget(D,S,a.uid,pools.map(pl=>pl.target));if(me)return err(me)}
  if((()=>{const all=[].concat(...pools.map(pl=>pl.choices||[]));return all.some((c,i)=>all.findIndex(z=>z.mini===c.mini)!==i)})()){if(S.cur.done.includes('attack')&&!Attack.hasK(D,u,/^Double Attack$/i))return err('Barrage: no puede usar Arsenal');S.cur.arsenalUsed=true}
  for(const dd of (S.distract||[]).filter(x=>x.tgt===a.uid)){const L_=S.units[dd.src];if(L_&&!L_.defeated&&L_.deployed&&!pools.some(q=>q.target===dd.src)&&Attack.autoChoices(D,S,a.uid,dd.src))return err('Distract: la unidad debe atacar a la que usó Distract si puede')} // keyword Distract (core.txt)
  {const W=Attack.weaponsOf(D,u),tg=new Set(),mn={},names={},ARS=Attack.kwVal(Attack.ukw(D,u),'Arsenal')||1;for(let k=0;k<pools.length;k++){const pl=pools[k];const t=S.units[pl.target];if(!t||t.owner===a.p||t.defeated||!t.deployed||!u.deployed)return err('objetivo no válido');
    if(tg.has(pl.target))return err('cada reserva de ataque debe tener un defensor distinto');tg.add(pl.target);
    if(Attack.hasK(D,t,/^Inconspicuous$/i)&&t.tokens.suppression>0&&Object.keys(S.units).some(id=>{const E_=S.units[id];return E_.owner!==a.p&&!E_.defeated&&E_.deployed&&id!==pl.target&&!pools.some(q=>q.target===id)&&Attack.autoChoices(D,S,a.uid,id)}))return err('Inconspicuous: la unidad está Suprimida; debes atacar a otra unidad si puedes',pl.target);if(k>0&&!(pl.choices||[]).length)return err('reserva adicional vacía');
    if(pl.gun){ // Gunslinger (FAQ): defensor adicional con una reserva formada SOLO por 1 arma a distancia ya aportada a otra reserva; 1 vez por ataque; no con Beam
     if(k===0)return err('Gunslinger: solo como defensor adicional');if(!Attack.hasK(D,u,/^Gunslinger$/i))return err('la unidad no tiene Gunslinger');
     const chs=pl.choices||[];if(chs.length!==1)return err('Gunslinger: la reserva solo puede contener 1 arma');
     if(pools.filter(q=>q.gun).length>1)return err('Gunslinger: solo una vez por ataque');if(pools.some(q=>q.beam))return err('Beam y Gunslinger no pueden usarse en el mismo ataque');
     if(!pools.slice(0,k).some(q=>!q.gun&&!q.beam&&(q.choices||[]).some(c=>c.weapon===chs[0].weapon&&c.mini===chs[0].mini)))return err('Gunslinger: el arma debe haber sido aportada a otra reserva');
     {const hs=(u.upgrades||[]).find(i=>D.upgrades[i]&&D.upgrades[i].name==='Han Solo, Reckless Smuggler');if(hs!==undefined&&!(u.minis[chs[0].mini]&&u.minis[chs[0].mini].up===hs))return err('Han Solo, Reckless Smuggler: solo su miniatura puede añadir armas a la reserva con Gunslinger')}
     if(Attack.poolOptions(D,S,a.uid,pl.target).melee)return err('Gunslinger: solo un arma a distancia');S.cur.gunslingerUsed=true;continue}
    if(pl.beam){ // Beam X: hasta X ataques adicionales solo con el arma Beam ya usada, contra unidades distintas a Range 1 del último defensor (con LOS, sin alcance máximo)
     if(k===0)return err('Beam: solo en ataques adicionales');const chs=pl.choices||[];const w0=chs[0]&&W[chs[0].weapon];const bx=w0&&Attack.kwVal(w0.kw||[],'Beam');if(!bx||chs.some(c=>c.weapon!==chs[0].weapon))return err('Beam: solo el arma con Beam X');
     if(!pools.slice(0,k).some(q=>!q.beam&&(q.choices||[]).some(c=>c.weapon===chs[0].weapon)))return err('Beam: el arma debe estar en una reserva de ataque');
     if(Attack.hasK(D,u,/^Gunslinger$/i)&&S.cur.gunslingerUsed)return err('Beam y Gunslinger no pueden usarse en el mismo ataque');
     if(pools.filter(q=>q.beam).indexOf(pl)>=bx)return err('Beam '+bx+': demasiados ataques adicionales');
     const prev=S.units[pools[k-1].target];const near=prev.minis.some((m,i)=>!m.dead&&t.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,prev,i).shape,Attack.miniShape(D,t,j).shape)<=6.001));if(!near)return err('Beam: el nuevo defensor debe estar a Range 1 del anterior');continue}
    const here={};for(const ch of pl.choices||[]){here[ch.mini]=(here[ch.mini]||0)+1;if((mn[ch.mini]||0)+here[ch.mini]>ARS)return err('una miniatura no puede aportar más armas que su Arsenal X ('+ARS+') entre todas las reservas'); /* FAQ Arsenal X: cada arma o combinación forma una reserva nueva, cada arma en 1 sola reserva */const nm=W[ch.weapon]&&W[ch.weapon].n;if(nm&&names[nm]!==undefined&&names[nm]!==k)return err('un arma con el mismo nombre ('+nm+') no puede estar en dos reservas');if(nm)names[nm]=k}
    for(const m in here)mn[m]=(mn[m]||0)+here[m]}}
  let ucp=false;
  for(let k=0;k<pools.length;k++){const pl=pools[k];const t=S.units[pl.target];if(u.defeated||t.defeated)continue;
   const prevC=Attack.poolOptions(D,S,a.uid,pl.target).melee?meleeContacts(D,S):null;
   const r=Attack.resolve(D,S,()=>rnd(S),a.uid,pl.target,pl.choices,{aim:a.aim,longShot:k===0&&a.longShot,guardian:!(S.noGuardian&&S.noGuardian[t.owner]),beam:!!pl.beam,single:pools.length===1});
   if(r.error)return err(r.error);
   CardFx.rngNote(S,a.uid,pl.target,r);
   if(r.ranged&&!u.defeated){const lms=u.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,u,i).shape).filter(Boolean);if(t.minis.some((m,i)=>lms.some(lm=>Geo.gap(lm,Attack.miniShape(D,t,i).shape)<=12.001)))ucp=true}
   if(k>0)ev.push({t:'extraPool',unit:a.uid,target:pl.target});ev.push(...r.events);
   CardFx.atkPost(D,S,a.uid,r,ev); // Veteran Operators / Eyes and Ears / Despair / Up Close and Personal: ruta única (CardFx.atkPost), también en ataques gratuitos
   if(prevC){r.prevC=prevC;CardFx.meleeAfter(D,S,mkX(S),a.uid,pl.target,r,ev)}
   if(S.cur&&S.cur.uid===a.uid&&Attack.upHas(D,u,'Clone Captain Rex')&&r.events.some(e=>e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==u.owner))S.cur.rexPend=true;
   if(r.events.some(e=>e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==u.owner))CardFx.bfKill(D,S,a.uid,ev);
   if(S.adv)for(const e of r.events){if(e.t==='suppress')CardFx.onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')CardFx.onDefeated(null,D,S,e.unit,a.uid,ev)}
   CardFx.scatterAsk(S,a.uid,r);
   CardCmd.afterAttack(D,S,mkX(S),a.p,a.uid,pl.target,r,ev);TFX.afterAttack(D,S,a.uid,r,ev);
   if(Attack.hasK(D,u,/^Swashbuckler$/i)&&!u.defeated&&(r.aimSpent||0)>0){u.tokens.dodge=(u.tokens.dodge||0)+1;ev.push({t:'kwtok',unit:a.uid,kw:'Swashbuckler',n:1,tok:'Dodge'})}
   } // fin del bucle de pools
  if(!a.free&&S.cur&&S.cur.uid===a.uid&&!u.defeated&&Attack.upHas(D,u,'Door Gunners')){const W_=Attack.weaponsOf(D,u);if(!pools.some(pl=>(pl.choices||[]).some(c_=>W_[c_.weapon]&&W_[c_.weapon].upName==='Door Gunners'))){const opts=[];for(const id in S.units){const E_=S.units[id];if(E_.owner===u.owner||E_.defeated||!E_.deployed)continue;if(CardFx.onlyUpChoices(D,S,a.uid,id,'Door Gunners'))opts.push('atk:'+id)}
    if(opts.length)CardFx.push(S,{k:'choice',p:a.p,eff:'freeatk',opts:opts.concat('skip'),data:{uid:a.uid,only:'Door Gunners',txt:'Door Gunners: ataque gratuito solo con el Mounted Blaster (elige objetivo u omite)'}})}}
  if(!a.free&&Attack.upHas(D,u,'327th Star Corps Elite Armor Pilots'))for(const tg of new Set(pools.map(pl=>pl.target))){const T=S.units[tg];if(T&&!T.defeated){T.tokens.observation=(T.tokens.observation||0)+1;ev.push({t:'upfx',unit:tg,up:'327th Star Corps',txt:'gana 1 Observación'})}}
  if(Attack.upReady(D,u,'Strike and Fade')&&!u.defeated)CardFx.push(S,{k:'choice',p:a.p,eff:'upStart',opts:['skip','use'],data:{uid:a.uid,up:'Strike and Fade',kind:'move',txt:'Strike and Fade: ¿agotar la carta para hacer una acción de Movimiento?'}});
  if(Attack.hasK(D,u,/^We Fight for Our Family$/i)&&!u.defeated){const c=withinAllies(D,S,a.uid,12).filter(id=>Attack.hasK(D,S.units[id],/^We Fight for Our Family$/i));if(c.length)CardFx.push(S,{k:'choice',p:a.p,eff:'upGive',opts:c,data:{tok:'dodge',up:'We Fight for Our Family',txt:'We Fight for Our Family: elige otra unidad aliada con la palabra clave a Range 2; gana 1 Dodge'}})}
  if(Attack.upHas(D,u,'Clone Shock Trooper Pilot')&&!u.defeated){const c=[a.uid].concat(withinAllies(D,S,a.uid,6)); /* «1 allied unit within Range 1 of this unit» (sin «other»): incluye a la propia unidad (p.12) */CardFx.push(S,{k:'choice',p:a.p,eff:'upGive',opts:c.concat(['skip']),data:{tok:'surge',up:'Clone Shock Trooper Pilot',txt:'Clone Shock Trooper Pilot: elige una unidad aliada a Range 1 (puede ser la propia) que gana 1 ficha de Surge'}})}}
 if(a.t!=='standby'){CardCmd.standbyGone(D,S,a.uid,ev);u.tokens.standby=0}; // cualquier otra acción quita Standby
 spendAct(S,cardInfo?cardInfo.cost:1);S.cur.done.push(cardInfo?cardInfo.key:a.t);
 if(S.cur.rexPend){S.cur.rexPend=false;if(!u.defeated){S.cur.freeGrant=(S.cur.freeGrant||0)+1;ev.push({t:'upfx',unit:a.uid,up:'Clone Captain Rex',txt:'ha derrotado a una unidad enemiga: puede hacer 1 acción gratuita (cualquier acción básica)'})}}
 if(a.t!=='standby'||true)standbyTrigger(D,S,a.uid,ev);
 const left=S.players.map((_,i)=>alive(S,i).length);
 if(left[0]===0||left[1]===0){S.phase='over';S.sub=null;S.winner=left[0]?0:(left[1]?1:null);ev.push({t:'gameOver',winner:S.winner})}
 return {state:S,events:ev}}
// Requisito de la carta de mando para incluirla en la mano: «Mercenary <rango> or <rango>» exige una unidad mercenaria de esos rangos en el ejército
const CMDBF={'212th attack battalion':'212','501st legion':'501','blizzard force':'blizzard','bright tree village':'brighttree','echo base defenders':'echo','experimental droids':'expdroids','imperial remnant':'remnant','mandalorian clans':'mando','ohnaka gang':'ohnaka','the ohnaka gang':'ohnaka','rapid interdiction force':'rrf','separatist invasion':'sepinv','shadow collective':'shadow','stormtrooper battalion':'stormbn','tempest force':'tempest','wookiee war grove':'wookiee','custom clone battalion':'custclone','224th armored division':'a224','irregulars':'irreg'};
// Reglamento («Command Cards»): algunas cartas de mando exigen una Battle Force (restricción impresa); solo pueden entrar en la mano si el ejército es esa Battle Force. Sin Battle Force (undefined/null) no entra ninguna.
// Resuelve el texto de restricción de una carta de mando a unidades del juego: {mode:'any'|'all',u:[[nombre,título?],...]} o null si no nombra unidades (facción, Battle Force, «Jedi Council»…)
function reqUnitsOf(D,r){r=String(r||'').trim();if(!r)return null;const names=new Map(),titles=new Set();for(const u of D.units){if(u.title)titles.add(cardKey(u.title));const k=cardKey(u.name);if(!names.has(k))names.set(k,new Set());names.get(k).add(cardKey(u.title||''))}
 const one=t=>{t=t.trim();if(names.has(cardKey(t)))return [t];const m=/^(.+?),\s*(.+)$/.exec(t);if(m&&names.has(cardKey(m[1]))&&names.get(cardKey(m[1])).has(cardKey(m[2])))return [m[1].trim(),m[2].trim()];if(titles.has(cardKey(t)))return [null,t];return null};
 const whole=one(r);if(whole)return {mode:'any',u:[whole]};
 let parts=r.split(/\s+OR\s+/i),mode='any';if(parts.length===1){parts=r.split(/\s*(?:&|\bAND\b)\s*/i);mode='all'}
 if(parts.length<2)return null;const u=parts.map(one);if(u.some(x=>!x))return null;return {mode,u}}
function cmdReqOk(D,card,defs,bf){const r=card&&card.req;if(!r)return true;
 {const id=CMDBF[String(r).trim().toLowerCase()];if(id&&(bf||null)!==id)return false}
 if(!(card.reqU&&card.reqU.length)){const q=reqUnitsOf(D,r);if(q){if(!defs)return false;const has1=e=>defs.some(i=>{const u=D.units[i];return u&&(e[0]===null||cardKey(u.name)===cardKey(e[0]))&&(!e[1]||cardKey(u.title||'')===cardKey(e[1]))});return q.mode==='all'?q.u.every(has1):q.u.some(has1)}} // restricción impresa que nombra unidades («or»: al menos una; «and»/«&»: todas) aunque la carta no las nombre en «units»
 if(card.reqU&&card.reqU.length){if(!defs)return false;const has=e=>defs.some(i=>{const u=D.units[i];return u&&cardKey(u.name)===cardKey(e[0])&&(!e[1]||cardKey(u.title||'')===cardKey(e[1]))});return card.reqMode==='all'?card.reqU.every(has):card.reqU.some(has)}
const m=/^Mercenary\s+(.+)$/i.exec(String(r).trim());if(!m)return true;
 const want=RANKS.filter(k=>new RegExp('\\b'+k+'\\b','i').test(m[1]));if(!want.length)return true;if(!defs)return false;
 return defs.some(i=>{const u=D.units[i];return u&&(u.faction==='MERCENARY'||(u.kw||[]).some(k=>/^Mercenary/i.test(k)))&&want.includes(u.rank)})}
// Compatibilidad de partidas guardadas: rellena los campos básicos que una versión anterior pudo no guardar y devuelve null si el estado es utilizable,
// o el motivo si no se puede reanudar (la interfaz descarta entonces esa partida guardada en vez de dejar la app rota).
function migrate(D,S){
 if(!S||typeof S!=='object'||Array.isArray(S))return 'estado no es un objeto';
 if(!S.units||typeof S.units!=='object'||!Object.keys(S.units).length)return 'sin unidades';
 if(!Array.isArray(S.players)||S.players.length!==2)return 'jugadores inválidos';
 if(typeof S.phase!=='string'||typeof S.round!=='number')return 'fase o ronda inválidas';
 if(S.format===undefined)S.format='standard';if(S.blue===undefined)S.blue=0;
 if(!Array.isArray(S.passed))S.passed=[false,false];if(!Array.isArray(S.lastPass))S.lastPass=[false,false];if(!Array.isArray(S.vp))S.vp=[0,0];
 if(!Array.isArray(S.log))S.log=[];if(!Array.isArray(S.terrain))S.terrain=[];if(!Array.isArray(S.pend))S.pend=[];if(!Array.isArray(S.objs))S.objs=[];
 if(S.turn===undefined){if(S.phase==='activation')return 'falta el turno en activación';S.turn=null}
 if(S.turn!==null&&S.turn!==0&&S.turn!==1)return 'turno inválido';
 if(typeof S.sub!=='string'&&!(S.sub===null&&(S.phase==='setup'||S.phase==='deploy'||S.phase==='over')))return 'falta la subfase';if(S.cur===undefined)S.cur=null;if(S.sub==='acting'&&!S.cur)return 'falta la unidad activa';if(S.drawn===undefined){if(S.sub==='drawn')return 'falta el token robado';S.drawn=null}
 for(const id in S.units){const u=S.units[id];if(!u||typeof u!=='object')return 'unidad '+id+' inválida';
  if(u.uid===undefined)u.uid=id;if(!D.units[u.def])return 'unidad '+id+': definición inexistente';if(u.owner!==0&&u.owner!==1)return 'unidad '+id+': dueño inválido';
  if(!Array.isArray(u.minis)||!u.minis.length)return 'unidad '+id+': sin miniaturas';
  for(const m of u.minis){if(!m||typeof m!=='object')return 'unidad '+id+': miniatura inválida';if(m.x===undefined)m.x=null;if(m.y===undefined)m.y=null;if(typeof m.ang!=='number')m.ang=0;if(typeof m.wounds!=='number')m.wounds=0}
  if(!Array.isArray(u.upgrades))u.upgrades=[];if(typeof u.deployed!=='boolean')u.deployed=!!u.minis.some(m=>m.x!==null);if(typeof u.defeated!=='boolean')u.defeated=u.minis.every(m=>m.dead);if(u.deployed&&!u.defeated&&u.minis.some(m=>!m.dead&&(m.x===null||m.y===null)))return 'unidad '+id+': miniatura desplegada sin posición';if(typeof u.activated!=='boolean')u.activated=false;if(u.order===undefined)u.order=null;
  u.tokens=Object.assign({suppression:0,aim:0,dodge:0,surge:0,standby:0},u.tokens&&typeof u.tokens==='object'?u.tokens:{})}
 for(let i=0;i<2;i++){const P=S.players[i];if(!P||typeof P!=='object')return 'jugador inválido';if(!Array.isArray(P.hand)||!Array.isArray(P.discard))return 'jugador '+i+': mano o descartes ausentes';if(P.played===undefined)P.played=null;if(!Array.isArray(P.pool))P.pool=[];if(typeof P.pass!=='number')P.pass=0;if(!Array.isArray(P.orderedBy))P.orderedBy=[];if(P.commander===undefined)P.commander=null;if(!Array.isArray(P.assets))P.assets=[];
  if(!Array.isArray(P.units))P.units=Object.keys(S.units).filter(id=>S.units[id].owner===i)}
 if(S.cur){if(!S.units[S.cur.uid])return 'la unidad activa no existe';if(!Array.isArray(S.cur.done))S.cur.done=[];if(typeof S.cur.actions!=='number')return 'faltan las acciones de la unidad activa'}
 if(S.mission){if(!Array.isArray(S.mission.poi))S.mission.poi=[];if(S.mission.t!==undefined&&!Array.isArray(S.mission.t))return 'mapa de misión inválido';if(S.mission.t===undefined&&/./.test(String(S.mission.name||'x')))return 'mapa de misión ausente'}
 return null}
// Vista del estado para un jugador remoto (modo en línea): oculta la mano del rival (se conserva su longitud), su carta elegida sin revelar y la semilla del azar (si no, el invitado podría prever los dados)
function redact(S,viewer){const R=JSON.parse(JSON.stringify(S));const o=1-viewer,P=R.players[o];if(P){if(Array.isArray(P.hand))P.hand=P.hand.map(()=>-1);if(R.phase==='command'&&R.sub==='select'&&P.played!==null&&P.played!==undefined)P.played=-1}R.rng=0;return R}
// ¿La acción reveló o consumió azar? (deshacer queda bloqueado). Un ataque que se detiene en una pregunta (atkAsk) NO avanza S.rng pero ya mostró tiradas: contarlo también.
function usedChance(S0,R){if(!R||R.error||!R.state)return false;if(R.state.rng!==S0.rng)return true;return (R.events||[]).some(e=>e&&(e.dice||e.t==='roll'||e.t==='defense'||e.t==='atkAsk'))}
CardFx.setFlipPartner(flipPartner);
const API={createPools:(D,S,ev)=>createPools(S,D,ev),teamCheck,usedChance,redact,migrate,wingmanScan,canSpur,coldTrigger,drawOk,independentStart,tourReport,grFree,grDelta,startCommand,acnCheck,endPhase3,lostUpgrades,freePos,newLeaderAsk,secretMissionGain,secretMissionScore,cmdReqOk,reqUnitsOf,reqBfOf:r=>CMDBF[String(r||'').trim().toLowerCase()]||null,cardNeed,speedOf,ordersFor,nominees,namedUnits,cardKey,newGame,apply,Mission,testFree,meleeAdvance,meleeContacts,ucardActions,applyIndep:(D,S2,id,ev,U,t)=>applyIndep(D,S2,id,ev,U,t),rangedOnly,mkX,rankOf,hasCommander,parseOrders,matchesFilter,rnd,alive,RANKS};
if(typeof module!=='undefined')module.exports=API;else root.Engine=API;
})(this);
