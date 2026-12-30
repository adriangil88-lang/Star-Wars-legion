(function(root){
const cbase=(D,u)=>{const c_=D.units[u.def].courage,T_=u.tours;if(c_==null||c_==='-'||c_==='')return T_&&T_.dsc?1:c_;return c_+((T_&&T_.cour)||0)}; // Coraje base (+Tours); Scrambled: un Droid Trooper puede estar Suprimido (Coraje 1)
const Dice=(typeof require!=='undefined')?require('./dice.js'):root.Dice;
const Los=(typeof require!=='undefined')?require('./los.js'):root.Los;
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const POI_R=1; // base de 2"
// ---------- orientación del mapa ----------
// Los mapas están dibujados con su orientación de carta. Se normalizan a "azul arriba" (y pequeña = jugador 0) y se gira 180° si el azul es el jugador 1.
function rot180(rows,poi,W,H){return {rows:rows.slice().reverse().map(r=>r.split('').reverse().join('')),poi:poi.map(([x,y])=>[W-x,H-y])}}
function blueCentroid(rows){let sx=0,sy=0,n=0;rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='B'){sx+=i*3+1.5;sy+=j*3+1.5;n++}});return n?[sx/n,sy/n]:[0,0]}
function orient(m,blueTop){let rows=m.t.slice(),poi=m.poi.map(p=>p.slice());const W=m.W,H=m.H;
 let [cx,cy]=blueCentroid(rows);
 if(W===H&&Math.abs(cx-W/2)>Math.abs(cy-H/2)){const n=rows.length,g=Array.from({length:n},()=>Array(n));rows.forEach((r,j)=>{for(let i=0;i<n;i++)g[n-1-i][j]=r[i]});rows=g.map(r=>r.join(''));poi=poi.map(([x,y])=>[y,W-x]);[cx,cy]=blueCentroid(rows)}
 if(cy>H/2){const r=rot180(rows,poi,W,H);rows=r.rows;poi=r.poi}
 if(!blueTop){const r=rot180(rows,poi,W,H);rows=r.rows;poi=r.poi}
 return {rows,poi}}
const colorOf=(S,p)=>p===S.blue?'B':'R';
function cell(S,x,y){const M=S.mission;if(!M)return '.';const i=Math.floor(x/3),j=Math.floor(y/3);const r=M.t[j];return r&&r[i]?r[i]:'.'}
function baseTerr(S,p,sh){const M=S.mission;if(!M||!M.t)return {any:false,all:false};const col=colorOf(S,p),e=0.001;let pts=sh.t==='c'?[[sh.x-sh.r,sh.y-sh.r],[sh.x+sh.r,sh.y+sh.r]]:sh.pts;const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);let any=false,all=true,hit=false;for(let j=Math.max(0,Math.floor(Math.min(...ys)/3));j<=Math.floor(Math.max(...ys)/3);j++)for(let i=Math.max(0,Math.floor(Math.min(...xs)/3));i<=Math.floor(Math.max(...xs)/3);i++){const r=M.t[j];const c=r&&r[i]?r[i]:null;if(c===null)continue;const rect={t:'p',pts:[[i*3+e,j*3+e],[i*3+3-e,j*3+e],[i*3+3-e,j*3+3-e],[i*3+e,j*3+3-e]],x:i*3+1.5,y:j*3+1.5};if(Geo.gap(sh,rect)<1e-9){hit=true;if(c===col)any=true;else all=false}}return {any:any,all:hit&&all}} /* «within» = alguna parte de la peana; «completely within» = toda la peana (reglamento p.12) */
const inAllied=(S,p,x,y)=>cell(S,x,y)===colorOf(S,p);
// POI respecto a un jugador: 'ally' (alguna parte dentro de su Territorio) | 'enemy' (alguna parte en el del rival) | 'contested' (por completo en Disputado); «within» = alguna parte, «completely within» = por completo
function terrOfPoi(S,poi,p){const cs=poiCells(S,poi),col=colorOf(S,p);if(cs.length){if(cs.some(x=>x===col))return 'ally';if(cs.some(x=>x!=='.'))return 'enemy';return 'contested'}const c=cell(S,poi.x,poi.y);return c==='.'?'contested':c===colorOf(S,p)?'ally':'enemy'}
function poiCells(S,poi){const M=S.mission,out=[];if(!M||!M.t)return out;const r=POI_R;for(let i=Math.floor((poi.x-r)/3);i<=Math.floor((poi.x+r)/3);i++)for(let j=Math.floor((poi.y-r)/3);j<=Math.floor((poi.y+r)/3);j++){const dx=Math.max(i*3-poi.x,0,poi.x-(i+1)*3),dy=Math.max(j*3-poi.y,0,poi.y-(j+1)*3);if(dx*dx+dy*dy<r*r+1e-9){const row=M.t[j];out.push(row&&row[i]?row[i]:'.')}}return out}
function fullyContested(S,poi){const c=poiCells(S,poi);return c.length>0&&c.every(x=>x==='.')}
// 'within' = alguna parte del POI dentro del territorio de ese tipo
function partsIn(S,poi,p){const c=poiCells(S,poi),col=colorOf(S,p);return {ally:c.some(x=>x!=='.'&&x===col),enemy:c.some(x=>x!=='.'&&x!==col),cont:c.some(x=>x==='.')}}
// Coraje efectivo para comprobar Pánico (p.24): si hay unidades aliadas de rango Commander con más coraje a Range 3, usa el mayor; Commander con coraje nulo => nunca Pánico.
const tf_=(u,n)=>{const T=u&&u.tours;return !!T&&((T.comm||[]).includes(n)||T.high===n||(T.sb||[]).includes(n)||T.atrait===n||T.trait===n)};
function panicCourage(D,u,S,own){const c=(u.courDash?'-':cbase(D,u));if(c===null||c===undefined||c===''||c==='-')return null;let best=c+(u.cbonus||0);
 if(S&&S.mission&&S.mission.name==='tp:DARING RESCUE'&&u.deployed&&!u.defeated){const M_=S.mission;const vip=M_.poi.find(q=>q.type==='VIP');let up=vip&&vip.holder&&S.units[vip.holder]===u;
  if(!up)for(const q of M_.poi){if(q.type!=='Holding Cell'||q.destroyed)continue;if(u.minis.some((m,i)=>!m.dead&&m.x!=null&&Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang),{t:'c',x:q.x,y:q.y,r:POI_R})<=3.001)){up=true;break}}
  if(up)best+=1}
 if(!own&&S&&u.deployed&&!tf_(u,'Self-Serving')&&!tf_(u,'Faltering Loyalty')){const li=u.minis.findIndex(x=>!x.dead);if(li>=0){const L=u.minis[li],ls=Geo.baseShape(Geo.baseKey(D.units[u.def]),L.x,L.y,L.ang);
  for(const id in S.units){const V=S.units[id];if(V===u||V.owner!==u.owner||V.defeated||!V.deployed)continue;if(S.players[u.owner].bf==='irreg')continue;if(tf_(V,'Feared Not Respected')||tf_(V,'Faltering Loyalty'))continue;const dv=D.units[V.def];const fc0=((dv.kw||[]).concat(V.kwAdd||[])).some(k=>/^Field Commander/.test(k))&&!(V.kwLost||[]).includes('Field Commander');const cvk=((dv.kw||[]).concat(V.kwAdd||[])).map(k=>/^Command Vehicle (\d+)/i.exec(k)).find(Boolean);const du_=D.units[u.def];const sameAF=du_.faction===dv.faction||((u.aff||du_.aff||null)&&(u.aff||du_.aff||null)===(V.aff||dv.aff||null));const fc=fc0&&!!V.cmdTok&&sameAF; // Nov-2026: con Commander token, las unidades aliadas a Range 3 de su misma Facción/Afiliación lo tratan como Commander con Coraje 2
  const gb=(V.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].name==='Gang Boss');const cvOk=!!cvk&&sameAF&&!(gb&&(u.aff||du_.aff)!=='Raiders'); // Command Vehicle X: trata a esa unidad como un Commander con Coraje X para el Pánico de aliadas de su Afiliación/Facción a Range 3
  const hondo=S.players[u.owner].bf==='ohnaka'&&dv.name==='Hondo Ohnaka'&&(u.aff||du_.aff)==='Raiders'; // Ohnaka Gang: las unidades Raiders a Range 3 de Hondo usan su Coraje
  const ipV=(V.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].name==='Inspiring Presence'&&!(V.upx&&V.upx['Inspiring Presence']==='D')); /* Inspiring Presence (Command): cualquier portadora (Operative incluida) comparte su Coraje a Range 4 */ if((V.rank||dv.rank)!=='Commander'&&!fc&&!cvOk&&!hondo&&!ipV)continue;if(((D.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Self-Preservation$/i.test(k))&&(u.aff||D.units[u.def].aff||null)!==(V.aff||dv.aff||null))continue; // Self-Preservation: solo Coraje de unidades de su misma Afiliación
  
   let rngC=(V.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].name==='Inspiring Presence')?24.001:18.001;if(((dv.kw||[]).concat(V.kwAdd||[])).some(k=>/^Disgraced$/i.test(k)))rngC=Math.min(rngC,12.001); /* Inspiring Presence: «This range can be reduced by other effects» ⇒ Disgraced (Range 2) lo reduce, no lo anula */ // Disgraced (Tours): solo se usa su Coraje a Range 2 /* Inspiring Presence: Range 4 */
  if(S.players[u.owner].bf==='remnant')rngC=Math.min(rngC,12.001); // Imperial Remnant: no puede usarse el Coraje de una unidad aliada a más de Range 2
   if(!V.minis.some(x=>!x.dead&&Geo.gap(ls,Geo.baseShape(Geo.baseKey(dv),x.x,x.y,x.ang))<=rngC))continue;
   let vc=(V.courDash?'-':cbase(D,V));if(fc&&(V.rank||dv.rank)!=='Commander')vc=2;if(cvOk&&!fc)vc=+cvk[1]; /* FAQ Command Vehicle X: se trata como Commander con Coraje X aunque su rango ya sea Commander con Coraje nulo (Obi-Wan, Jedi Knight, Grievous) */if(vc===null||vc===undefined||vc===''||vc==='-')return Infinity;if(vc>best)best=vc}}}
 return best}
function panicked(D,u,S){ // atajo exacto: el Coraje efectivo solo sube respecto al base (o es Infinity/null), así que con supresión < 2×base no hay Pánico sin recorrer las unidades aliadas
 const c0=(u.courDash?'-':cbase(D,u));if(c0===null||c0===undefined||c0===''||c0==='-')return false;if(u.tokens.suppression<2*(c0+(u.cbonus||0)))return false;
 const c=panicCourage(D,u,S);return c!==null&&u.tokens.suppression>=2*c}
function leaderShape(D,u){const i=u.minis.findIndex(m=>!m.dead);if(i<0)return null;const m=u.minis[i];return Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang)}
// FAQ: I'm Part of the Squad Too -> el líder Contesta a Range 1 en lugar de Half-Range (solo mientras la miniatura de la mejora siga viva, como Counterpart)
function squadToo(D,u){return (u.upgrades||[]).some(i=>{const x=D.upgrades[i];if(!x||!/I.m Part of the Squad Too/i.test(x.txt||''))return false;if(u.upx&&u.upx[x.name]==='D')return false;if((/Add \d+ /.test(x.txt||'')||x.cpw)&&!u.minis.some(m=>m.up===i&&!m.dead))return false;return true})}
// unidades que Contestan una POI (líder a <= Half-Range y no Panicked)
function contesting(D,S,poi){const res=[[],[]];
 for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated||panicked(D,u,S)||(!u.incogLost&&((D.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Incognito$/.test(k))))continue;const sh=leaderShape(D,u);if(!sh)continue;
  if(poi.type==='Dueling Ground'){ // Seize Your Destiny: solo unidades Commander; líder con LOS y a Range 1 (6")
   if((u.rank||D.units[u.def].rank)!=='Commander'||Geo.gap(sh,{t:'c',x:poi.x,y:poi.y,r:POI_R})>6.001)continue;
   const At=(typeof require!=='undefined')?require('./attack.js'):root.Attack;const li=u.minis.findIndex(x=>!x.dead);const lm=At.miniShape(D,u,li);const W=At.worldOf(D,S);
   if(Los.hasLOS(lm,{shape:{t:'c',x:poi.x,y:poi.y,r:POI_R},x:poi.x,y:poi.y},W))res[u.owner].push(id);continue}
  if(poi.type==='Landmark'){ // Seize Your Destiny: líder con LOS al Landmark y a Range 2 (12") en lugar de Half-Range
   if(Geo.gap(sh,{t:'c',x:poi.x,y:poi.y,r:POI_R})>12.001)continue;
   const At=(typeof require!=='undefined')?require('./attack.js'):root.Attack;const li=u.minis.findIndex(x=>!x.dead);const lm=At.miniShape(D,u,li);const W=At.worldOf(D,S);
   if(Los.hasLOS(lm,{shape:{t:'c',x:poi.x,y:poi.y,r:POI_R},x:poi.x,y:poi.y},W))res[u.owner].push(id);continue}
  if(Geo.gap(sh,{t:'c',x:poi.x,y:poi.y,r:POI_R})<=(squadToo(D,u)?Geo.SEG:Geo.HALF)+0.001)res[u.owner].push(id)}
 return res}
const securedBy=c=>c[0].length>c[1].length?0:c[1].length>c[0].length?1:null;
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
// ---------- elección de carta de objetivo y preparación ----------
function available(D,fmt){const mode=fmt==='standard'?'standard':'skirmish';
 return D.battle.filter(c=>c.kind==='deployment'&&c.mode===mode&&mapFor(D,c.name,fmt)).map(c=>c.name)}
function mapFor(D,name,fmt){if(/^tp:/.test(name))return D.maps[name];return fmt==='standard'?D.maps[name]:D.maps['recon:'+name]}
function tpOf(D,name){return /^tp:/.test(name)?((D.tours&&D.tours.turning_points)||[]).find(t=>'tp:'+t.name.toUpperCase()===name):null}
function setup(D,S,rnd,name,swap){const names=available(D,S.format);if(!name||name===true)name=names[Math.floor(rnd()*names.length)];
 let m=mapFor(D,name,S.format);if(!m)return null;if(swap)m=Object.assign({},m,{t:m.t.map(r=>r.replace(/[BR]/g,c=>c==='B'?'R':'B'))});const o=orient(m,S.blue===0);
 const tp=tpOf(D,name);const poi=o.poi.map(([x,y],i)=>({id:'p'+i,x,y,wounds:0,destroyed:false,owner:null,type:tp&&tp.setup[i]?tp.setup[i].type:null}));
 const S0={blue:S.blue,mission:{t:o.rows}};
 // propietario (Bunker Assault): las 2 más lejanas del propio Territorio son del enemigo
 const dTerr=(p,q)=>{let best=1e9;o.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]===colorOf(S0,p))best=Math.min(best,Math.hypot(i*3+1.5-q.x,j*3+1.5-q.y))});return best};
 if(name==='tp:RUNNING OUT OF TIME')poi.forEach(q=>{if(q.type==='Stockpile')q.supp=Math.abs(q.x-m.W/2)<1?5:4});
 if(name==='tp:WIPE THEM OUT'){for(const id in S.units)if(S.units[id].owner!==S.blue){const u=S.units[id];(u.kwAdd=u.kwAdd||[]).push('Prepared Position');u.ppForced=true}}
 if(name==='tp:THE HAMMER FALLS'){poi.forEach(q=>{if(q.type==='Civilian')q.holder=null});for(const id in S.units)if(S.units[id].owner===S.blue)(S.units[id].kwAdd=S.units[id].kwAdd||[]).push('Reinforcements')}
 if(name==='tp:CAUGHT IN THE ACT'){poi.forEach(q=>{if(q.type==='Material Cache')q.tok={aim:1,dodge:1,surge:1}});for(const id in S.units)if(S.units[id].owner!==S.blue)S.units[id].bomb=1}
 if(name==='tp:DARING RESCUE'){poi.forEach(q=>{if(q.type==='Holding Cell')q.prisoner=true;else q.holder=null});const cells=poi.filter(q=>q.type==='Holding Cell');while(cells.length){const q=cells.splice(Math.floor(rnd()*cells.length),1)[0];let h=0;for(let i=0;i<3;i++){const f=Dice.rollDie(rnd,'atk','black').face;if(f==='hit'||f==='crit')h++}q.wounds+=h}}
 if(name==='BUNKER ASSAULT'){const idx=poi.map((q,i)=>({i,d0:dTerr(0,q),d1:dTerr(1,q)}));poi.forEach((q,i)=>{q.owner=idx[i].d0<=idx[i].d1?0:1})}
 return {name,t:o.rows,W:m.W,H:m.H,poi,bombs:[],bombRm:{},cdest:{},holos:[]}}
// ---------- puntuación de la Fase Final ----------
const sel={ // Cada función devuelve los VP del jugador p
 // Turning Point Missions (Tours of Duty)
 'tp:WIPE THEM OUT':(c,p)=>{const n=c.poi.filter(q=>c.sec[q.id]===p).length;return n+(p===c.blue?n:0)},
 'tp:CAUGHT IN THE ACT':(c,p)=>{const k=c.poi.filter(q=>c.cont[q.id][p].length>0).length;return k>=4?3:k===3?2:k===2?1:0},
 'tp:THE HAMMER FALLS':(c,p)=>{const n=c.poi.filter(q=>q.type==='Defense Cannon'&&c.sec[q.id]===p).length;if(p!==c.blue||!n)return n;let h=0;for(let i=0;i<n;i++){const f=Dice.rollDie(c.rnd,'atk','black').face;if(f==='hit'||f==='crit')h++}return n+(h>=2?1:0)},
 'tp:RUNNING OUT OF TIME':(c,p)=>{let n=0;for(const q of c.poi)if(q.type==='Cargo Container'&&c.sec[q.id]===p&&(q.supp||0)>=1)n+=1+((q.supp||0)>=3?1:0);return n},
 'tp:SEIZE YOUR DESTINY':(c,p)=>2*c.poi.filter(q=>q.type==='Landmark'&&c.sec[q.id]===p).length+c.poi.filter(q=>q.type==='Dueling Ground'&&c.sec[q.id]===p).length,
 'tp:GOLDEN OPPORTUNITY':(c,p)=>{if(p===c.blue)return c.all.filter(q=>q.type==='Military Equipment'&&q.destroyed).length;let n=0;for(const q of c.poi){if(c.sec[q.id]!==p)continue;if(q.type==='Military Equipment')n++;else if(q.type==='Cargo Ramp')n+=2}return n},
 'tp:STAKE YOUR CLAIM':(c,p)=>{const mine=c.poi.filter(q=>c.sec[q.id]===p);let n=mine.filter(q=>!(q.rubble>0)).length;const cnt=o=>c.poi.filter(q=>c.sec[q.id]===o&&partsIn(c.S,q,o).cont).length;const a=cnt(p),b=cnt(1-p);return n+(a>b?1:0)},
 'tp:BLOCK BY BLOCK':(c,p)=>{const sites=c.poi.filter(q=>q.type==='Evacuation Site');if(p!==c.blue){const k=sites.filter(q=>c.cont[q.id][p].length>0).length;return(k>=2?1:0)+(k>=3?1:0)+(k>=4?1:0)+(c.poi.some(q=>q.type==='Evacuee'&&c.sec[q.id]===p)?1:0)}let n=0;for(const q of sites){if(c.sec[q.id]!==p)continue;const pt=partsIn(c.S,q,p);n+=pt.enemy?3:pt.ally?1:2}return n},
 'tp:DARING RESCUE':(c,p)=>{let n=0;const hold=c.poi.filter(q=>q.type==='Holding Cell');if(p===c.blue){for(const id in c.S.units){const u=c.S.units[id];if(u.owner===p&&!u.defeated&&u.prisoner)n++}}else n+=hold.filter(q=>c.sec[q.id]===p).length;const vip=c.poi.find(q=>q.type==='VIP');if(vip&&vip.holder&&c.S.units[vip.holder]&&!c.S.units[vip.holder].defeated&&c.S.units[vip.holder].owner===p)n++;return n},
 'tp:THE BIG ONE':(c,p)=>{let n=0;for(const q of c.poi)if(c.sec[q.id]===p){const v=q.type==='Command Center'?2:1;n+=v+(p===c.blue?1:0)}return n},
 'BREAKTHROUGH':(c,p)=>{let n=0;for(const q of c.poi){const t=c.terr(q,p);if(t==='ally'&&c.cont[q.id][1-p].length===0)n++;if(t==='enemy'&&c.sec[q.id]===p)n+=2}return n},
 'CONTACT, CONTACT!':(c,p)=>{let n=0;for(const q of c.poi)if(c.sec[q.id]===p)n+=c.terr(q,p)==='enemy'?2:1;return n},
 'OUTFLANK':(c,p)=>{const mine=c.poi.filter(q=>c.sec[q.id]===p);const vg=new Set();mine.forEach(q=>c.cont[q.id][p].forEach(id=>{if(c.vg(id))vg.add(id)}));return mine.length+(vg.size>=2?1:0)},
 'SHIFTING PRIORITIES':(c,p)=>c.poi.filter(q=>c.sec[q.id]===p).length,
 'INTERCEPT SIGNALS':(c,p)=>c.poi.filter(q=>c.terr(q,p)!=='ally'&&(c.sec[q.id]===p||c.cont[q.id][p].some(id=>c.intel(id)))).length,
 'PAYLOAD':(c,p)=>c.poi.filter(q=>c.sec[q.id]===p).length, // los 2 VP por carro en territorio enemigo se puntúan tras recolocar (payloadBonus)
 'CAULDRON':(c,p)=>{let n=0;const mine=c.poi.filter(q=>c.sec[q.id]===p);
  for(const q of mine){if(c.terr(q,p)==='ally')n++;else if(c.full[q.id]&&mine.some(o=>o!==q&&dist(q,o)<=12+2*POI_R+0.001))n++} // Range 2 entre bordes de las fichas (base de 2")
  const cc=c.poi.filter(q=>c.full[q.id]);if(cc.length>=2&&cc.every(q=>c.sec[q.id]===p))n++;return n},
 'RECOVER THE RESEARCH':(c,p)=>{const k=c.poi.filter(q=>c.cont[q.id][p].length>0).length;return k>=4?3:k===3?2:k===2?1:0},
 'BUNKER ASSAULT':(c,p)=>c.poi.filter(q=>c.sec[q.id]===p).length+3*(c.destroyed[p]||0),
 'CLOSE THE POCKET':(c,p)=>{let n=0;const cx=S_W(c)/2,cy=S_H(c)/2;const center=c.poi.slice().sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0];
  for(const q of c.poi)if(c.sec[q.id]===p)n+=q===center?2:1;return n}};
const S_W=c=>c.W,S_H=c=>c.H;
// Se llama al inicio de la Fase Final (antes de quitar fichas). Devuelve eventos de VP.
function scoreEndPhase(D,S,ev){const M=S.mission;if(M&&M.name==='tp:WIPE THEM OUT'&&((M.capt||{})[S.round]||0)>0){S.vp[S.blue]++;M.secVp=M.secVp||[0,0];M.secVp[S.blue]++;if(M.secVp[S.blue]>=3){S.spBonus=S.spBonus||[0,0];S.spBonus[S.blue]=2}ev.push({t:'vp',p:S.blue,n:1,why:'WIPE THEM OUT (capturas)'})}
 if(M&&M.name==='tp:DARING RESCUE')drSecondary(D,S,ev);if(!M||S.round<2)return;
 const order=[S.blue,1-S.blue];const destroyed=[0,0];
 if(M.name==='BUNKER ASSAULT'){ // 1 herida por búnker enemigo asegurado (+1 si contesta Comandante/Operative/Special Forces), 3 heridas = destruido
  for(const p of order)for(const q of M.poi){if(q.destroyed||q.owner===p)continue;const c=contesting(D,S,q);if(securedBy(c)!==p)continue;
   let w=1;if(c[p].some(id=>['Commander','Operative','Special Forces'].includes(D.units[S.units[id].def].rank)))w++;q.wounds+=w;ev.push({t:'bunkerWound',poi:q.id,n:w})}
  for(const q of M.poi)if(!q.destroyed&&q.wounds>=3){q.destroyed=true;const c=contesting(D,S,q);const w=1-q.owner;destroyed[w]++;ev.push({t:'bunkerDestroyed',poi:q.id})}}
 const live=M.poi.filter(q=>!q.destroyed);const ctx={blue:S.blue,poi:live,cont:{},sec:{},full:{},terr:(q,p)=>terrOfPoi(S,q,p),vg:id=>!!S.units[id].vanguard,intel:id=>!!S.units[id].intel,destroyed,S,all:M.poi,W:M.W,H:M.H,rnd:()=>{let t=(S.rng+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 for(const q of live){ctx.cont[q.id]=contesting(D,S,q);ctx.sec[q.id]=securedBy(ctx.cont[q.id]);ctx.full[q.id]=fullyContested(S,q)}
 if(M.name==='tp:THE HAMMER FALLS'){civDrop(S);M.civVp=M.civVp||[0,0];S.spBonus=S.spBonus||[0,0];for(const p of [S.blue,1-S.blue]){const hold=new Set(M.poi.filter(q=>q.type==='Civilian'&&q.holder&&S.units[q.holder]&&S.units[q.holder].owner===p).map(q=>q.holder));const n=hold.size;if(n){S.vp[p]+=n;M.civVp[p]+=n;ev.push({t:'vp',p,n,why:'THE HAMMER FALLS (civiles)'})}if(M.civVp[p]>=3)S.spBonus[p]=2}}
 if(M.name==='tp:CAUGHT IN THE ACT'){const b=M.bombRm[S.round]||0,cd=M.cdest[S.round]||0;if(b){S.vp[S.blue]+=b;ev.push({t:'vp',p:S.blue,n:b,why:'CAUGHT IN THE ACT (bombas retiradas)'})}if(cd){S.vp[1-S.blue]+=2*cd;ev.push({t:'vp',p:1-S.blue,n:2*cd,why:'CAUGHT IN THE ACT (cachés destruidos)'})}}
 if(M.name==='tp:GOLDEN OPPORTUNITY'){if(M.escRound===S.round){S.vp[S.blue]++;ev.push({t:'vp',p:S.blue,n:1,why:'GOLDEN OPPORTUNITY (Escape)'})}if(((M.bdef||{})[S.round]||0)>=2){S.vp[1-S.blue]+=2;ev.push({t:'vp',p:1-S.blue,n:2,why:'GOLDEN OPPORTUNITY (bajas azules)'})}}
 if(M.name==='tp:STAKE YOUR CLAIM')for(const p of order){let g1=false,g2=false;for(const q of live){if(q.type!=='Dig Site'||ctx.sec[q.id]!==p||q.rubble>0)continue;if(!ctx.cont[q.id][p].some(id=>['Commander','Operative'].includes(D.units[S.units[id].def].rank)))continue;const pt=partsIn(S,q,p);if(!pt.ally)g1=true;if(pt.enemy)g2=true}
  const n=(g1?1:0)+(g2?1:0);if(n>0){S.vp[p]+=n;ev.push({t:'vp',p,n,why:'STAKE YOUR CLAIM (secundaria: Comandante/Operativo en Dig Site asegurado)'})}}
 const f=sel[M.name];if(!f)return;
 for(const p of order){const n=f(ctx,p);if(n>0){S.vp[p]+=n;ev.push({t:'vp',p,n,why:M.name})}}
 // tras puntuar: el Azul retira los POI que Asegura (Wipe Them Out: todos; The Big One: solo Supply Stockpile)
 if(M.name==='tp:WIPE THEM OUT'||M.name==='tp:THE BIG ONE'||M.name==='tp:BLOCK BY BLOCK')for(const q of live)if(ctx.sec[q.id]===S.blue&&(M.name!=='tp:THE BIG ONE'||q.type==='Supply Stockpile')&&(M.name!=='tp:BLOCK BY BLOCK'||q.type==='Evacuation Site')){q.destroyed=true;ev.push({t:'poiRemoved',poi:q.id});if(M.name==='tp:BLOCK BY BLOCK'){for(const e of M.poi)if(e.type==='Evacuee'&&!e.destroyed&&Math.hypot(e.x-q.x,e.y-q.y)<=3+2*POI_R+0.001){e.destroyed=true;S.vp[S.blue]+=2;ev.push({t:'evacRemoved',poi:e.id},{t:'vp',p:S.blue,n:2,why:'BLOCK BY BLOCK (Evacuado)'})}}}}


// Daring Rescue - secundaria: el Rojo hiere las celdas que Asegura y destruye las de 3+ Heridas; el Azul las cura y puntúa por celdas limpias
function drSecondary(D,S,ev){const M=S.mission,red=1-S.blue,blue=S.blue;vipDrop(S);const cells=()=>M.poi.filter(q=>!q.destroyed&&q.type==='Holding Cell');
 for(const q of cells())if(securedBy(contesting(D,S,q))===red){q.wounds++;ev.push({t:'cellWound',poi:q.id,n:q.wounds})}
 if(S.round>=2)for(const q of cells())if(q.wounds>=3&&securedBy(contesting(D,S,q))===red){q.destroyed=true;q.prisoner=false;S.vp[red]+=2;ev.push({t:'cellRemoved',poi:q.id},{t:'vp',p:red,n:2,why:'DARING RESCUE'})}
 let clean=0;for(const q of cells())if(securedBy(contesting(D,S,q))===blue){if(q.wounds>0)q.wounds--;if(q.wounds===0)clean++}
 if(clean>=2){S.vp[blue]+=1;ev.push({t:'vp',p:blue,n:1,why:'DARING RESCUE (celdas limpias)'})}}
function leaderPos_(u){return (u.defeated&&u.lastDown&&u.lastDown.x!=null)?{x:u.lastDown.x,y:u.lastDown.y}:(()=>{const m=u.minis.find(x=>!x.dead&&x.x!=null)||u.minis.find(x=>x.x!=null);return m?{x:m.x,y:m.y}:null})()}
// Reglas (Asset tokens): al Entrar en Pánico o ser derrotada, la unidad suelta sus fichas; el oponente del controlador las coloca a Range ½ del líder.
function collectDrops(D,S){const M=S&&S.mission;if(!M)return [];const out=[];const gone=u=>!u||u.defeated||panicked(D,u,S);
 for(const q of M.poi)if((q.type==='Civilian'||q.type==='VIP')&&q.holder){const u=S.units[q.holder];if(gone(u)){const f=u&&leaderPos_(u);q.holder=null;if(f){q.x=f.x;q.y=f.y;out.push({kind:'poi',id:q.id,p:1-u.owner,from:f})}}}
 for(const h of M.holos||[])if(h.holder){const u=S.units[h.holder];if(gone(u)){const f=u&&leaderPos_(u);h.holder=null;if(f){h.x=f.x;h.y=f.y;out.push({kind:'holo',id:h.id,p:1-u.owner,from:f})}}}
 if(M.name==='tp:CAUGHT IN THE ACT'){M.bombs=M.bombs||[];for(const id in S.units){const u=S.units[id];if(!u.bomb||!gone(u))continue;const f=leaderPos_(u);u.bomb=0;if(f){const b={id:'b'+M.bombs.length+'_'+id,x:f.x,y:f.y};M.bombs.push(b);out.push({kind:'bomb',id:b.id,p:1-u.owner,from:f})}}}
 if(M.name==='tp:DARING RESCUE'){M.prisoners=M.prisoners||[];for(const id in S.units){const u=S.units[id];if(!u.prisoner||!gone(u))continue;const f=leaderPos_(u);u.prisoner=false;if(f){const b={id:'pr'+M.prisoners.length+'_'+id,x:f.x,y:f.y};M.prisoners.push(b);out.push({kind:'prisoner',id:b.id,p:1-u.owner,from:f})}}}
 M.assets=M.assets||[];for(const id in S.units){const u=S.units[id];if(!(u.assets&&u.assets.length)||!gone(u))continue;const f=leaderPos_(u);if(f)for(const t of u.assets){const a={id:'as'+id+t+(M.assets.length),type:t,x:f.x,y:f.y};M.assets.push(a);out.push({kind:'asset',id:a.id,p:1-u.owner,from:f})}u.assets=[]}
 return out}
function civDrop(S){for(const q of S.mission.poi)if(q.type==='Civilian'&&q.holder&&(!S.units[q.holder]||S.units[q.holder].defeated)){const u=S.units[q.holder];const mm=u&&u.minis.find(x=>x.x!=null);if(mm){q.x=mm.x;q.y=mm.y}q.holder=null}}
function assetDrop(S){const M=S.mission;if(!M)return;M.assets=M.assets||[];for(const id in S.units){const u=S.units[id];if(!(u.assets&&u.assets.length)||!u.defeated)continue;const mm=u.minis.find(x=>x.x!=null);if(mm)for(const t of u.assets)M.assets.push({id:'as'+id+t,type:t,x:mm.x,y:mm.y});u.assets=[]}}
function vipDrop(S){const q=S.mission.poi.find(x=>x.type==='VIP');if(q&&q.holder&&(!S.units[q.holder]||S.units[q.holder].defeated)){const u=S.units[q.holder];const mm=u&&u.minis.find(x=>x.x!=null);if(mm){q.x=mm.x;q.y=mm.y}q.holder=null}}

// Tras cada acción: Running Out of Time - Grab the Goods (1 VP al enemigo de la unidad derrotada que llevaba Treasure)
function cacheRefill(S){const M=S.mission;if(!M||M.name!=='tp:CAUGHT IN THE ACT')return;for(const q of M.poi)if(!q.destroyed&&q.type==='Material Cache'&&!(q.tok.aim||q.tok.dodge||q.tok.surge))q.tok={aim:1,dodge:1,surge:1}}
function wtoInside(D,S,u){const M=S.mission;if(!u.deployed||u.defeated)return false;const live=u.minis.filter(m=>!m.dead&&m.x!=null);if(!live.length)return false;
 return M.poi.some(q=>!q.destroyed&&q.type==='Defensive Position'&&live.every(m=>farMax_(baseSh_(D,u,m),q.x,q.y)-POI_R<=3.001))}
function wtoSync(D,S){const M=S&&S.mission;if(!M||M.name!=='tp:WIPE THEM OUT')return;for(const id in S.units){const u=S.units[id];if(u.owner===S.blue)continue;const ins=wtoInside(D,S,u);
  if(ins&&!u.wtoK){u.wtoK=true;u.kwAdd=(u.kwAdd||[]).concat(['Cover 2','Low Profile']);u.cbonus=(u.cbonus||0)+1}
  else if(!ins&&u.wtoK){u.wtoK=false;const rm=['Cover 2','Low Profile'];u.kwAdd=(u.kwAdd||[]).filter(k=>{const i=rm.indexOf(k);if(i>=0){rm.splice(i,1);return false}return true});u.cbonus=(u.cbonus||0)-1}}}
const baseSh_=(D,u,m)=>Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang);
function within1(D,A,Vold,last){const am=A.minis.filter(m=>!m.dead&&m.x!=null);const vm=last&&last.x!=null?[last]:Vold.minis.filter(m=>!m.dead&&m.x!=null);return am.some(a=>vm.some(v=>Geo.gap(baseSh_(D,A,a),baseSh_(D,Vold,v))<=6.001))}
const farMax_=(sh,cx,cy)=>sh.t==='c'?Math.hypot(sh.x-cx,sh.y-cy)+sh.r:Math.max(...sh.pts.map(p=>Math.hypot(p[0]-cx,p[1]-cy)));
function afterAction(D,S0,S,ev){if(S&&S.mission){const dr=collectDrops(D,S);if(dr.length){S.mission.dropQ=(S.mission.dropQ||[]).concat(dr)}}
 const M=S&&S.mission;wtoSync(D,S);if(M&&S0&&S0.units&&M.name==='tp:DARING RESCUE'&&S.cur){M.drEv=M.drEv||[];const at=S.units[S.cur.uid];for(const id in S.units){const U=S.units[id],U0=S0.units[id];if(U&&U0&&U.defeated&&!U0.defeated&&U0.prisoner&&!U.escaped&&at&&at.owner!==S.blue&&U.owner===S.blue)M.drEv.push({killer:S.cur.uid,victim:id})}}
 if(M&&S0&&S0.units&&M.name==='tp:WIPE THEM OUT'&&S.cur){const at=S.units[S.cur.uid];const aoa=(ev||[]).some(e=>e.t==='roll');if(at&&at.owner===S.blue)for(const id in S.units){const U=S.units[id],U0=S0.units[id];if(!U||!U0||!U.defeated||U0.defeated||U.escaped||U.owner===S.blue)continue;if(aoa&&within1(D,at,U0,U.lastDown)){(M.capt=M.capt||{});M.capt[S.round]=(M.capt[S.round]||0)+1;U.captured=true;ev.push({t:'captured',uid:id})}}}
 if(M&&S0&&S0.units&&M.name==='tp:GOLDEN OPPORTUNITY'){for(const id in S.units){const U=S.units[id],U0=S0.units[id];if(U&&U0&&U.defeated&&!U0.defeated&&!U.escaped&&U.owner===S.blue){(M.bdef=M.bdef||{});M.bdef[S.round]=(M.bdef[S.round]||0)+1}}}
 if(M&&S0&&S0.units&&M.name==='tp:BLOCK BY BLOCK'&&M.defRound!==S.round){for(const id in S.units){const U=S.units[id],U0=S0.units[id];if(!U||!U0||!U.defeated||U0.defeated||U.owner!==S.blue)continue;
   const near=M.poi.some(q=>q.type==='Evacuee'&&!q.destroyed&&U0.minis.some(mm=>mm.x!=null&&Geo.gap(Geo.baseShape(Geo.baseKey(D.units[U0.def]),mm.x,mm.y,mm.ang),{t:'c',x:q.x,y:q.y,r:POI_R})<=6.001));
   if(near){M.defRound=S.round;S.vp[1-S.blue]++;ev.push({t:'vp',p:1-S.blue,n:1,why:'BLOCK BY BLOCK (derrota junto a un Evacuado)'});break}}}
 if(!M||M.name!=='tp:RUNNING OUT OF TIME'||!S0||!S0.units)return;
 for(const id in S.units){const U=S.units[id],U0=S0.units[id];if(U&&U0&&U.defeated&&!U0.defeated&&(U0.treasure||0)>0){const w=1-U.owner;S.vp[w]++;ev.push({t:'vp',p:w,n:1,why:'Grab the Goods'})}}}

// ---------- The Big One: Holorecorder y ventaja Azul ----------
const At_=()=>(typeof require!=='undefined')?require('./attack.js'):root.Attack;
function paragonOf(S,p){const P=S.players[p];const id=P.units.find(i=>S.units[i]&&!S.units[i].defeated&&S.units[i].tours&&S.units[i].tours.paragon);return id||P.commander||null}
function holoDrop(S){const M=S.mission;if(!M.holos)return;for(const h of M.holos)if(h.holder&&(!S.units[h.holder]||S.units[h.holder].defeated)){const u=S.units[h.holder];const mm=u&&u.minis.find(x=>x.x!=null);if(mm){h.x=mm.x;h.y=mm.y}h.holder=null}}
// Ventaja Azul (The Big One): a Range 1 y con LOS del Paragon azul (no en Pánico): aliados +1 dado de Rally, enemigos -1 (mín. 1, lo aplica el llamador)
function rallyDelta(D,S,uid){const M=S.mission;if(!M||M.name!=='tp:THE BIG ONE')return 0;const pg=paragonOf(S,S.blue);if(!pg||pg===uid)return 0;const P=S.units[pg],u=S.units[uid];if(!P||P.defeated||!P.deployed||panicked(D,P,S))return 0;
 const a=leaderShape(D,P),b=leaderShape(D,u);if(!a||!b||Geo.gap(a,b)>6.001)return 0;if(!At_().losUnits(D,S,pg,uid))return 0;return u.owner===S.blue?1:-1}
function holoActivationEnd(D,S,uid,ev){const M=S.mission;if(!M||M.name!=='tp:THE BIG ONE'||S.round<2)return;holoDrop(S);const u=S.units[uid];if(!u||u.defeated||!(M.holos||[]).some(h=>h.holder===uid))return;
 M.holoVp=M.holoVp||[0,0];if(M.holoVp[u.owner]>=2)return;const a=leaderShape(D,u);if(!a)return;
 for(const id in S.units){const e=S.units[id];if(e.owner===u.owner||e.defeated||!e.deployed)continue;const rk=D.units[e.def].rank;if(rk!=='Commander'&&rk!=='Operative')continue;if(!e.minis.some((m,i)=>!m.dead&&m.x!=null&&Geo.gap(a,baseSh_(D,e,m))<=6.001))continue;if(!At_().losUnits(D,S,uid,id))continue;
  S.vp[u.owner]+=2;M.holoVp[u.owner]+=2;ev.push({t:'vp',p:u.owner,n:2,why:'THE BIG ONE (Identify the Leaders)'});return}}
function finalize(D,S,ev){const M=S.mission;if(!M)return;S.spBonus=S.spBonus||[0,0];S.xpBonus=S.xpBonus||{};
 if(M.name==='tp:THE BIG ONE'){holoDrop(S);for(const h of M.holos||[]){if(!h.holder)continue;const u=S.units[h.holder];if(!u||u.defeated)continue;if((M.holoVp||[0,0])[u.owner]>0)S.spBonus[u.owner]=2;if(h.owner!==u.owner&&(M.holoVp||[0,0])[h.owner]>0)S.xpBonus[h.holder]=2}}}
// ---------- acciones y efectos propios de las misiones Turning Point ----------
const isTr_=(D,u)=>/Trooper$/.test(String(D.units[u.def].type||'').trim());
function actions(D,S,uid){const M=S.mission,u=S.units[uid],out=[];if(!M||!u||u.defeated||!u.deployed||!/^tp:/.test(M.name)||panicked(D,u,S))return out;
 const sh=leaderShape(D,u);if(!sh)return out;const near=q=>Geo.gap(sh,{t:'c',x:q.x,y:q.y,r:POI_R})<=Geo.HALF+0.001;
 if(M.name==='tp:STAKE YOUR CLAIM'&&isTr_(D,u)){assetDrop(S);const hasDig=(u.assets||[]).includes('dig');for(const q of M.poi)if(!q.destroyed&&q.type==='Dig Site'&&q.rubble>0&&near(q))out.push({name:'m:clearRubble',obj:q.id,cost:hasDig?0:1,label:hasDig?'Clear Rubble (Digging Equipment, gratuita)':'Clear Rubble'});
  const want=u.owner===S.blue?'dig':'ppe';const mobBlock=S.cur&&S.cur.uid===uid&&(S.cur.nonCompMoves||0)>1&&((typeof require!=='undefined')?require('./attack.js'):root.Attack).hasK(D,u,/^(Mobile|Speeder( \d+)?)$/i);if(!(u.assets||[]).length&&!mobBlock)for(const t of M.assets||[])if(t.type===want&&Geo.gap(sh,{t:'c',x:t.x,y:t.y,r:0.5})<=Geo.HALF+0.001)out.push({name:'m:claimAsset',obj:t.id,cost:0,label:'Claim: '+(want==='dig'?'Digging Equipment':'Personal Protective Equipment')})}
 if(M.name==='tp:GOLDEN OPPORTUNITY'&&u.owner===S.blue){const ramp=M.poi.find(q=>q.type==='Cargo Ramp');const At=(typeof require!=='undefined')?require('./attack.js'):root.Attack;if(ramp&&near(ramp)&&!At.isEngaged(D,S,u))out.push({name:'m:escape',obj:ramp.id,cost:1,label:'Escape'})}
 if(M.name==='tp:THE HAMMER FALLS'&&isTr_(D,u)){civDrop(S);for(const q of M.poi)if(!q.destroyed&&q.type==='Civilian'&&!q.holder&&near(q))out.push({name:'m:claimCiv',obj:q.id,cost:0,label:'Claim: Civilian'})}
 if(M.name==='tp:THE BIG ONE'){holoDrop(S);for(const h of M.holos||[])if(!h.holder&&Geo.gap(sh,{t:'c',x:h.x,y:h.y,r:0.5})<=Geo.HALF+0.001)out.push({name:'m:claimHolo',obj:h.id,cost:0,label:'Claim (Holorecorder)'})}
 if(M.name==='tp:CAUGHT IN THE ACT'){if(!u.bomb)for(const b of M.bombs||[])if(Geo.gap(sh,{t:'c',x:b.x,y:b.y,r:0.5})<=Geo.HALF+0.001)out.push({name:'m:claimBomb',obj:b.id,cost:0,label:'Claim (Bomb)'});
  if(u.bomb&&u.owner===S.blue)out.push({name:'m:protect',obj:'bomb',cost:1,label:'Protect the Caches'})}
 if(M.name==='tp:BLOCK BY BLOCK'&&u.owner===S.blue)for(const q of M.poi)if(!q.destroyed&&q.type==='Evacuee'&&near(q)&&securedBy(contesting(D,S,q))===S.blue)out.push({name:'m:guide',obj:q.id,cost:0,label:'Guide Evacuee'});
 if(M.name==='tp:RUNNING OUT OF TIME'){const done=(S.cur&&S.cur.done)||[];
  for(const q of M.poi){if(q.destroyed)continue;const cs=contesting(D,S,q)[u.owner].includes(uid);if(!cs)continue;
   if((q.supp||0)>=1&&!done.includes('card:m:stash'))out.push({name:'m:seize',obj:q.id,cost:0,label:'Seize the Goods'});
   if(q.type==='Cargo Container'&&(u.treasure||0)>=1&&!done.includes('card:m:seize'))out.push({name:'m:stash',obj:q.id,cost:0,label:'Stash the Goods'})}}
 if(M.name==='tp:DARING RESCUE'){vipDrop(S);
  const vip=M.poi.find(x=>x.type==='VIP');if(vip&&!vip.holder&&near(vip)&&!panicked(D,u,S)&&true)out.push({name:'m:claimVip',obj:vip.id,cost:1,label:'Claim: VIP'});
  if(u.owner===S.blue&&!u.prisoner&&!panicked(D,u,S))for(const b of M.prisoners||[])if(Geo.gap(sh,{t:'c',x:b.x,y:b.y,r:0.5})<=Geo.HALF+0.001)out.push({name:'m:claimPrisoner',obj:b.id,cost:1,label:'Claim: Prisoner'});
  if(u.owner===S.blue&&!u.prisoner)for(const q of M.poi)if(!q.destroyed&&q.type==='Holding Cell'&&q.prisoner&&near(q)){const sec=securedBy(contesting(D,S,q))===u.owner;out.push({name:'m:rescue',obj:q.id,cost:sec?0:1,label:'Rescue'+(sec?' (gratis)':'')})}}
 return out}
function actionRun(D,S,a,ev){const q=S.mission.poi.find(x=>x.id===a.obj);
 if(a.name==='m:claimHolo'){const h=S.mission.holos.find(x=>x.id===a.obj);h.holder=a.uid;ev.push({t:'claimHolo',uid:a.uid})}
 if(a.name==='m:claimCiv'){q.holder=a.uid;ev.push({t:'claimCiv',uid:a.uid,poi:q.id})}
 if(a.name==='m:claimBomb'){const M=S.mission;M.bombs=M.bombs.filter(b=>b.id!==a.obj);S.units[a.uid].bomb=1;ev.push({t:'claimBomb',uid:a.uid})}
 if(a.name==='m:protect'){const M=S.mission;S.units[a.uid].bomb=0;M.bombRm[S.round]=(M.bombRm[S.round]||0)+1;ev.push({t:'bombRemoved',uid:a.uid})}
 if(a.name==='m:escape'){const u=S.units[a.uid];u.escaped=true;u.tfxDefSeen=true;u.defeated=true;u.order=null;u.minis.forEach(mm=>{mm.dead=true});S.mission.escRound=S.round;ev.push({t:'escape',uid:a.uid})}
 if(a.name==='m:guide'){ev.push({t:'guide',uid:a.uid,poi:q.id});return {p:S.units[a.uid].owner,data:{poi:q.id,from:{x:q.x,y:q.y},max:6,goal:(()=>{const s=S.mission.poi.filter(z=>z.type==='Evacuation Site'&&!z.destroyed).sort((u,v)=>Math.hypot(u.x-q.x,u.y-q.y)-Math.hypot(v.x-q.x,v.y-q.y))[0];return s?{x:s.x,y:s.y}:null})(),txt:'Guide Evacuee: mueve el Evacuado hasta Range 1 de su posición actual'}}}
 if(a.name==='m:seize'){q.supp--;S.units[a.uid].treasure=(S.units[a.uid].treasure||0)+1;ev.push({t:'seize',uid:a.uid,poi:q.id,n:q.supp})}
 if(a.name==='m:stash'){q.supp=(q.supp||0)+1;S.units[a.uid].treasure--;ev.push({t:'stash',uid:a.uid,poi:q.id,n:q.supp})}
 if(a.name==='m:claimVip'){q.holder=a.uid;S.units[a.uid].tokens.dodge++;ev.push({t:'claimVip',uid:a.uid})}
 if(a.name==='m:claimPrisoner'){const M=S.mission;M.prisoners=(M.prisoners||[]).filter(x=>x.id!==a.obj);S.units[a.uid].prisoner=true;S.units[a.uid].tokens.dodge++;ev.push({t:'claimPrisoner',uid:a.uid});return}
 if(a.name==='m:rescue'){q.prisoner=false;S.units[a.uid].prisoner=true;S.units[a.uid].tokens.dodge++;ev.push({t:'rescue',uid:a.uid,poi:q.id})}
 if(a.name==='m:claimAsset'){const M=S.mission;const t=M.assets.find(x=>x.id===a.obj);M.assets=M.assets.filter(x=>x!==t);(S.units[a.uid].assets=S.units[a.uid].assets||[]).push(t.type);ev.push({t:'claimAsset',uid:a.uid,type:t.type})}
 if(a.name==='m:clearRubble'){q.rubble=Math.max(0,(q.rubble||0)-1);ev.push({t:'rubble',poi:q.id,n:q.rubble,why:'Clear Rubble'})}}
// Fin de Ronda: Stake Your Claim - Escombros (3 dados negros por Dig Site sin Escombros; cada Escombro nuevo hiere a 1 unidad aliada distinta que Contesta el sitio, de cada jugador)
function endRoundFx(D,S,ev,woundFn,rnd,pushPend){const M=S.mission;try{return endRoundFx0(D,S,ev,woundFn,rnd,pushPend)}finally{const dr=collectDrops(D,S);if(dr.length)S.mission.dropQ=(S.mission.dropQ||[]).concat(dr)}}
function endRoundFx0(D,S,ev,woundFn,rnd,pushPend){const M=S.mission;if(M&&M.name==='tp:STAKE YOUR CLAIM')assetDrop(S);if(M&&M.name==='tp:CAUGHT IN THE ACT')return;
 if(M&&M.name==='tp:DARING RESCUE'){M.prisoners=[];for(const id in S.units){if(S.units[id].prisoner)S.units[id].prisoner=false}for(const q of M.poi)if(q.type==='Holding Cell'&&!q.destroyed)q.prisoner=true;return}if(!M||M.name!=='tp:STAKE YOUR CLAIM')return;
 for(const q of M.poi){if(q.destroyed||q.type!=='Dig Site'||q.rubble>0)continue;let n=0;for(let i=0;i<3;i++){const f=Dice.rollDie(rnd,'atk','black').face;if(f==='hit'||f==='crit')n++}
  if(!n)continue;q.rubble=(q.rubble||0)+n;ev.push({t:'rubbleFall',poi:q.id,n});
  const c=contesting(D,S,q);const used=[[],[]];
  for(const p of [0,1]){const cand=c[p].filter(i=>!S.units[i].defeated);const k=Math.min(n,cand.length);if(!k)continue;
   if(cand.length<=k||!pushPend){cand.slice(0,k).forEach(id=>{ev.push({t:'rubbleHit',poi:q.id,unit:id,ppe:(S.units[id].assets||[]).includes('ppe')});if(!(S.units[id].assets||[]).includes('ppe'))woundFn(id)})}
   else pushPend({k:'units',p,eff:'rubbleWound',cand,min:k,max:k,data:{poi:q.id,txt:'Escombros en '+q.id+': elige '+k+' unidad(es) aliada(s) distinta(s) que Contesten el Dig Site; cada una sufre 1 Herida (salvo Personal Protective Equipment)'}})}}}
// Puntos del borde del campo dentro del Territorio aliado de p (inicio de la plantilla de despliegue)
function edgePoints(S,p){const [W,H]=Geo.FIELD[S.format],out=[],col=colorOf(S,p),ok=(x,y)=>cell(S,x,y)===col;
 for(let x=0.25;x<W;x+=0.5){if(ok(x,0.2))out.push({x,y:0});if(ok(x,H-0.2))out.push({x,y:H})}
 for(let y=0.25;y<H;y+=0.5){if(ok(0.2,y))out.push({x:0,y});if(ok(W-0.2,y))out.push({x:W,y})}
 return out}
function bbRallyReroll(D,S,uid){const M=S.mission;return !!(M&&M.name==='tp:BLOCK BY BLOCK'&&S.units[uid].owner===S.blue&&M.poi.some(q=>!q.destroyed&&(q.type==='Evacuation Site'||q.type==='Evacuee')&&contesting(D,S,q).some(a=>a.includes(uid))))}
let _curD=null;const curD=()=>_curD,setD=D=>{_curD=D};
function duelProtected(D,S,atkId,tgtId){const M=S.mission;if(!M||M.name!=='tp:SEIZE YOUR DESTINY')return false;const dg=M.poi.find(q=>q.type==='Dueling Ground');if(!dg)return false;const c=contesting(D,S,dg);const all=c[0].concat(c[1]);return all.includes(tgtId)&&!all.includes(atkId)}
function contestingPoi(D,S,uid){return S.mission.poi.some(q=>!q.destroyed&&contesting(D,S,q).some(a=>a.includes(uid)))}
function payloadBonus(D,S,ev){const M=S.mission;if(!M||M.name!=='PAYLOAD'||S.round<2)return;
 for(const p of [S.blue,1-S.blue]){const n=M.poi.filter(q=>!q.destroyed&&terrOfPoi(S,q,p)==='enemy').length;if(n>0){S.vp[p]+=2*n;ev.push({t:'vp',p,n:2*n,why:'PAYLOAD'})}}}
// OUTFLANK: porción del Territorio de p que toca los bordes cortos (componentes conexos de celdas aliadas que tocan x=0 o x=W)
function shortPortion(S,p){const M=S.mission;const rows=M.t,n=rows.length,w=rows[0].length,col=colorOf(S,p),seen=new Set(),inP=new Set();
 for(let j=0;j<n;j++)for(let i=0;i<w;i++){if(rows[j][i]!==col||seen.has(j*w+i))continue;const comp=[],st=[[i,j]];seen.add(j*w+i);let touch=false;
  while(st.length){const [a,b]=st.pop();comp.push([a,b]);if(a===0||a===w-1)touch=true;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+dx,y=b+dy;if(x<0||y<0||x>=w||y>=n||rows[y][x]!==col||seen.has(y*w+x))continue;seen.add(y*w+x);st.push([x,y])}}
  if(touch)comp.forEach(([a,b])=>inP.add(b*w+a))}
 return inP}
function inShortPortion(S,p,x,y){const M=S.mission;const w=M.t[0].length;const i=Math.floor(x/3),j=Math.floor(y/3);return shortPortion(S,p).has(j*w+i)}
// ¿unidades que contestan un Waypoint de Cauldron? (menos 1 supresión retirada)
// «Contesting or Holding 1 or more Objective tokens» (Eyes and Ears): Contesting = líder a Half-Range de una ficha de Objetivo (POI, Asset, Holorecorder, ficha secundaria, bomba, prisionero) sin Pánico; Holding = la unidad tiene fichas de Asset sobre su carta.
function objTouch(D,S,uid){const u=S.units[uid];if(!u||u.defeated||!u.deployed)return false;
 if((u.assets&&u.assets.length)||(u.holds&&u.holds.length)||u.bomb||u.prisoner||(S.mission&&(S.mission.holos||[]).some(h=>h.holder===uid)))return true;
 if(!S.mission)return false;if(contestingPoi(D,S,uid))return true;
 if(panicked(D,u,S)||(!u.incogLost&&((D.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Incognito$/.test(k))))return false;
 const sh=leaderShape(D,u);if(!sh)return false;const M=S.mission;
 const near=(t,r)=>Geo.gap(sh,{t:'c',x:t.x,y:t.y,r:r||0.5})<=Geo.HALF+0.001;
 return [].concat(M.assets||[],(M.holos||[]).filter(h=>!h.holder),M.bombs||[],M.prisoners||[],(S.objs||[]).filter(o=>!o.holder&&o.x!==undefined)).some(t=>t.x!==undefined&&near(t,t.r));}
function contestingAny(D,S,uid){const M=S.mission;if(!M||M.name!=='CAULDRON')return false;return M.poi.some(q=>contesting(D,S,q).some(a=>a.includes(uid)))}
function cellsOf(S,p){const out=[];const M=S.mission;M.t.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]===colorOf(S,p))out.push([i*3+1.5,j*3+1.5])});return out}
const API={baseTerr,cacheRefill,collectDrops,curD,setD,duelProtected,wtoSync,bbRallyReroll,rallyDelta,holoActivationEnd,finalize,paragonOf,afterAction,actions,actionRun,endRoundFx,edgePoints,contestingPoi,objTouch,payloadBonus,shortPortion,inShortPortion,orient,setup,available,scoreEndPhase,contesting,securedBy,inAllied,cell,colorOf,terrOfPoi,contestingAny,cellsOf,poiCells,panicked,panicCourage,POI_R};
if(typeof module!=='undefined')module.exports=API;else root.Mission=API;
})(this);
