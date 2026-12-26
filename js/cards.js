(function(root){
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const Mission=(typeof require!=='undefined')?require('./mission.js'):root.Mission;
// =====================================================================================
// Cartas de misión: Secundarias (objective) y Ventajas (condition) + utilidades de decisión.
// Todo lo que requiere elección del jugador entra en la cola S.pend; el motor solo acepta 'decide' mientras haya pendientes.
// =====================================================================================
const alive=(S,p)=>S.players[p].units.filter(id=>!S.units[id].defeated);
const rankOf=(D,u)=>u.rank||D.units[u.def].rank;
const kwList=(D,u)=>(D.units[u.def].kw||[]).concat(u.kwAdd||[]);
const hasKw=(D,u,re)=>kwList(D,u).some(k=>re.test(k));
const typeOf=(D,u)=>(D.units[u.def].type||'').trim();
const isTrooper=(D,u)=>/Trooper$/.test(typeOf(D,u));
const isVehicle=(D,u)=>/Vehicle$/.test(typeOf(D,u));
const FAC={EMPIRE:'EMPIRE',REBEL:'REBEL',REPUBLIC:'GAR',SEPARATIST:'CIS',MERCENARY:'MERC'};
// Ventajas: facción exigida (null = genérica)
const ADV={'ADVANCED INTEL':null,'CUNNING DEPLOYMENT':null,'FORTIFIED POSITION':null,'GARRISON':null,'ORDNANCE':null,'STRAFING RUN':null,
 'BLACK OPS':'EMPIRE','EXTREME DISCIPLINE':'EMPIRE','COORDINATED STRIKE':'GAR','RAPID DEPLOYMENT':'GAR','COMMAND OVERRIDE':'CIS','ARMORED ASSAULT':'CIS','NO TIME TO LOSE':'REBEL','SCRAMBLED ORDERS':'REBEL'};
const SECONDARIES=['RECON MISSION','ALIGN THE RELAY','DESTROY ENEMY BASE','SUPPLY RUN','SWEEP AND CLEAR','MARKED TARGETS','BRING THEM TO HEEL','FAILED NEGOTIATIONS','SURFACE SCAN','RETRIEVE THE DATA'];
const advAllowed=(name,faction)=>{const f=ADV[name];return f===null||f===undefined||FAC[(faction||'').toUpperCase()]===f};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mini0=u=>u.minis.find(m=>!m.dead)||null;
function leaderShape(D,u){const m=mini0(u);if(!m)return null;return Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang)}
// distancia (hueco) mínima entre cualquier miniatura viva de la unidad y un punto/ficha
function gapUnitTo(D,u,x,y,r){let best=1e9;for(const m of u.minis){if(m.dead||m.x===null)continue;best=Math.min(best,Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang),{t:'c',x,y,r:r||0.01}))}return best}
// ---------- cola de decisiones ----------
function duelFilter(S,d){ // Seize Your Destiny — Dueling Ground: una unidad que Contesta no puede ser elegida por efectos de una unidad enemiga que no Contesta. Devuelve true si el pend queda sin candidatos.
 if(!S.mission||S.mission.name!=='tp:SEIZE YOUR DESTINY'||!d.data)return false;
 const isU=d.k==='units'&&Array.isArray(d.cand),isC=d.k==='choice'&&Array.isArray(d.opts);if(!isU&&!isC)return false;
 const src=d.data.src||d.data.uid||d.data.cid||d.uid;const U=S.units[src];if(!U)return false;let Ms;try{Ms=require('./mission.js')}catch(e){return false}const D=Ms.curD&&Ms.curD();if(!D||!Ms.duelProtected)return false;
 const bad=t=>!!(S.units[t]&&S.units[t].owner!==U.owner&&Ms.duelProtected(D,S,src,t));
 if(isU){const n0=d.cand.length;d.cand=d.cand.filter(t=>!bad(t));return n0>0&&d.cand.length===0}
 const n0=d.opts.length;d.opts=d.opts.filter(o=>!bad(String(o).replace(/^atk:/,'')));if(d.opts.length===n0)return false;return d.opts.every(o=>o==='skip'||o==='none')}
let PF=null;const setPushFilter=f=>{PF=f}; // filtro de decisiones empujadas (restricciones de objetivo de ataque: CardFx.atkOptFilter)
function push(S,d){if(duelFilter(S,d))return d;if(PF)PF(S,d);S.pend=S.pend||[];d.id=(S.pendSeq=(S.pendSeq||0)+1);S.pend.push(d);return d}
function unshiftMany(S,arr){S.pend=S.pend||[];arr.forEach(d=>d.id=(S.pendSeq=(S.pendSeq||0)+1));S.pend.unshift(...arr)}
// ---------- colocación ----------
// Comprueba que una ficha (radio r) pueda colocarse en (x,y). c: {terr:'contested'|'allied'|'alliedOrContested', p, edge:n (distancia mínima a CADA borde),
// near:{names:[...],d}(no más cerca que d de otra ficha de esos nombres), lineY:true, shortEdge:n, within:{x,y,d}, noUnits:true}
function placeOk(D,S,x,y,r,c){c=c||{};const [W,H]=Geo.FIELD[S.format];
 if(x-r<0||y-r<0||x+r>W||y+r>H)return false;
 if(c.edge!==undefined&&(x-r<=c.edge||y-r<=c.edge||W-x-r<=c.edge||H-y-r<=c.edge))return false;
 if(c.shortEdge!==undefined&&(x-r<=c.shortEdge||W-x-r<=c.shortEdge))return false;
  if(c.half!==undefined&&(c.half===0?y>H/2:y<H/2))return false;
 if(c.longEdgeWithin!==undefined&&(y-r>c.longEdgeWithin||H-y-r>c.longEdgeWithin))return false;
 const cell=Mission.cell(S,x,y);
 if(c.terr==='contested'&&cell!=='.')return false;
 if(c.terr==='allied'&&cell!==Mission.colorOf(S,c.p))return false;
 if(c.terr==='alliedOrContested'&&cell!=='.'&&cell!==Mission.colorOf(S,c.p))return false;
 if(c.within&&dist({x,y},c.within)>c.within.d)return false;
 const me={t:'c',x,y,r};
 // no solapar miniaturas
 for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated)continue;for(const m of u.minis){if(m.dead)continue;if(Geo.gap(me,Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang))<=0)return false}}
 // no solapar otras fichas
 for(const o of allObjs(S)){if(o.holder||o.x===undefined)continue;if(dist(o,{x,y})<o.r+r)return false;
  if(c.near&&c.near.names.includes(o.name)&&dist(o,{x,y})-o.r-r<=c.near.d)return false}
 for(const t of S.terrain||[])if(t.barricade){const bx=t.cx,by=t.cy;if(dist({x:bx,y:by},{x,y})<r+1.6)return false}
 return true}
function allObjs(S){return (S.mission&&S.mission.poi?S.mission.poi.filter(q=>!q.destroyed).map(q=>({...q,name:'POI',r:1})):[]).concat(S.objs||[])}
// muestrea un punto válido al azar (para la IA)
function samplePlace(D,S,rnd,r,c,tries){const [W,H]=Geo.FIELD[S.format];for(let i=0;i<(tries||400);i++){const x=Math.round((r+rnd()*(W-2*r))*2)/2,y=Math.round((r+rnd()*(H-2*r))*2)/2;if(placeOk(D,S,x,y,r,c))return {x,y}}
 for(let y=r;y<=H-r;y+=1)for(let x=r;x<=W-r;x+=1)if(placeOk(D,S,x,y,r,c))return {x,y};return null}
// formación de las miniaturas en anillos alrededor del líder
function formation(D,u,cx,cy,ang){const def=D.units[u.def],r=(Geo.baseShape(Geo.baseKey(def),0,0,0).r||1.2)+0.12,out=[];let k=0;
 for(let i=0;i<u.minis.length;i++){if(u.minis[i].dead){out.push({x:cx,y:cy,ang});continue}
  if(k===0){out.push({x:cx,y:cy,ang});k++;continue}
  const ring=Math.ceil(k/6),idx=(k-1)%6,a=ang+Math.PI+idx*Math.PI/3+ring*0.3;
  out.push({x:cx+Math.cos(a)*2*r*ring,y:cy+Math.sin(a)*2*r*ring,ang});k++}
 return out}
const API={setPushFilter,alive,rankOf,kwList,hasKw,typeOf,isTrooper,isVehicle,FAC,ADV,SECONDARIES,advAllowed,dist,push,unshiftMany,placeOk,allObjs,samplePlace,formation,leaderShape,mini0,gapUnitTo};
if(typeof module!=='undefined')module.exports=API;else root.Cards=API;
})(this);
