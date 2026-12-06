// Modo «Entornos Peligrosos» (SWK23): Calamity Cards + fichas Advantage del campo. Tirada de dado rojo de defensa al inicio de cada Ronda.
(function(root){
const Attack=(typeof require!=='undefined')?require('./attack.js'):root.Attack;
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const SEG=Geo.SEG||6;
// fila 1 = blank, fila 2 = surge, fila 3 = block (iconos verificados en la carta)
const CARDS={
 weather:{name:'Severe Weather',blank:'Reduced Visibility',surge:'Storm Shelter',block:'Flying Debris'},
 fusion:{name:'Fusion Bombed Planet',blank:'Radiation Storm',surge:'Glassed Surface',block:'Magnetic Field Disruptions'},
 fauna:{name:'Fearsome Fauna',blank:'Incoming Stampede',surge:'Grazing Herd',block:'Apex Predator'},
 base:{name:'Flying Base',blank:'In the Clouds',surge:'Transit System',block:'Buckle Up'}};
const TXT={
 'Reduced Visibility':'Esta Ronda, cuando una unidad que no está a Range 2 de una ficha Advantage ataca, no puede declarar como defensora a una unidad más allá de Range 2 de su líder.',
 'Storm Shelter':'Esta Ronda, cuando una unidad empieza su activación a Range 1 de una ficha Advantage, retira 1 ficha de Supresión y puede enderezar 1 de sus cartas de mejora agotadas.',
 'Flying Debris':'Tira un dado rojo de defensa por cada unidad del campo. Con Surge, esa unidad gana 1 Supresión. Después, si la unidad no está a Range 1 de una ficha Advantage, gana 1 Supresión.',
 'Radiation Storm':'Esta Ronda, cuando una unidad termina su activación, si no está a Range 1 de una ficha Advantage sufre 1 Herida.',
 'Glassed Surface':'Esta Ronda, cuando una unidad empieza un Movimiento, si su líder no está a Range 1 de una ficha Advantage trata todo el terreno abierto como difícil durante ese movimiento. Una unidad puede ganar 1 Supresión para ignorar este efecto.',
 'Magnetic Field Disruptions':'Al dar órdenes esta Ronda, solo pueden darse a unidades a Range 1 de una ficha Advantage.',
 'Incoming Stampede':'Esta Ronda, cuando una unidad Trooper o Vehículo terrestre empieza un Movimiento, si su líder está a Range 1 de una ficha Advantage reduce su velocidad máxima en 1 (mínimo 1) en ese movimiento. Si es Trooper, gana 1 Dodge tras resolver el movimiento.',
 'Grazing Herd':'Esta Ronda, mientras una unidad Trooper está a Range 1 de una ficha Advantage gana Low Profile. Al final de la Fase Final, empezando por Azul, cada jugador coloca 1 de las fichas Advantage a Range 1 de su posición actual (cada ficha solo una vez por Ronda).',
 'Apex Predator':'Cada unidad a Range 1 de una ficha Advantage gana 1 Supresión y su jugador tira 3 dados rojos de defensa; por cada Block o Blank, la unidad sufre 1 Herida.',
 'In the Clouds':'Esta Ronda, las unidades defensoras cuyo líder no está a Range 1 de una ficha Advantage mejoran en 1 su Cobertura al Determinar Cobertura. Además, si el líder atacante no está a Range 1 de una ficha, la unidad defensora mejora su Cobertura en 1.',
 'Transit System':'Esta Ronda, mientras una unidad está a Range 1 de una ficha Advantage gana Jump 2 y su velocidad máxima es 3.',
 'Buckle Up':'Esta Ronda, tras un Movimiento, si el líder de la unidad no está a Range 1 de una ficha Advantage, su jugador tira un dado rojo de defensa. Con Block, el rival puede hacer con esa unidad un Movimiento de velocidad 1 (una vez por unidad y Ronda).'};
const ORDER=['weather','fusion','fauna','base'];
function init(S,key){if(!CARDS[key])return false;S.cal={key,toks:[],res:null,rd:0,used:{}};return true}
// efecto activo esta Ronda
function active(S){if(!S.cal||!S.cal.res||S.cal.rd!==S.round)return null;return CARDS[S.cal.key][S.cal.res]}
function leaderShape(D,S,uid){const u=S.units[uid];if(!u||u.defeated||!u.deployed)return null;const i=u.minis.findIndex(m=>!m.dead);return i<0?null:Attack.miniShape(D,u,i).shape}
// ¿el líder de la unidad está a Range r (r×6") de alguna ficha Advantage?
// leaderOnly=true: la carta dice «unit leader»; si no, vale cualquier miniatura viva de la unidad
function nearTok(D,S,uid,r,leaderOnly){if(!S.cal)return false;const u=S.units[uid];if(!u||u.defeated||!u.deployed)return false;
 const idx=[];u.minis.forEach((m,i)=>{if(!m.dead)idx.push(i)});const use=leaderOnly?idx.slice(0,1):idx;
 return use.some(i=>{const sh=Attack.miniShape(D,u,i).shape;return S.cal.toks.some(t=>Geo.gap(sh,{t:'c',x:t.x,y:t.y,r:0})<=r*SEG+1e-3)})}
const is=(S,n)=>active(S)===n;
// órdenes: Magnetic Field Disruptions
function orderOk(D,S,uid){return !is(S,'Magnetic Field Disruptions')||nearTok(D,S,uid,1)}
// inicio de activación: Storm Shelter
function actStart(D,S,uid,ev,push){if(!is(S,'Storm Shelter')||!nearTok(D,S,uid,1))return;const u=S.units[uid];
 if((u.tokens.suppression||0)>0){u.tokens.suppression--;ev.push({t:'cmdfx',card:'Storm Shelter',unit:uid,txt:'a Range 1 de una ficha Advantage: retira 1 Supresión'})}
 const ex=Object.keys(u.upx||{}).filter(k=>u.upx[k]==='x');
 if(ex.length)push(S,{k:'choice',p:u.owner,eff:'calReady',opts:['none'].concat(ex),data:{uid,txt:'Storm Shelter: puedes enderezar 1 carta de mejora agotada',optl:Object.assign({none:'Ninguna'},Object.fromEntries(ex.map(k=>[k,k])))}})}
// fin de activación: Radiation Storm
function actEnd(D,S,uid,ev){if(!is(S,'Radiation Storm'))return;const u=S.units[uid];if(!u||u.defeated||nearTok(D,S,uid,1))return;
 ev.push({t:'cmdfx',card:'Radiation Storm',unit:uid,txt:'termina su activación fuera de Range 1 de una ficha Advantage: sufre 1 Herida'});Attack.woundUnit(D,u,1,ev,uid,null,'cal')}
// colocación: no a Range 2 de un borde ni a Range 2 de otra ficha
function placeErr(S,x,y,W,H){const m=2*SEG;if(x<m||y<m||x>W-m||y>H-m)return 'una ficha Advantage no puede estar a Range 2 de un borde del campo';
 for(const t of S.cal.toks)if(Math.hypot(t.x-x,t.y-y)<=m+1e-6)return 'una ficha Advantage no puede estar a Range 2 de otra ficha Advantage';return null}

const CardFx=(typeof require!=='undefined')?require('./cardfx.js'):root.CardFx;
const ES={blank:'Blank',surge:'Surge',block:'Block'};
function redDie(rnd){const r=Math.floor(rnd()*6);return r<3?'block':r<4?'surge':'blank'}
// inicio de cada Ronda: tirada + popup informativo (la tabla se muestra ANTES de aplicar el efecto)
function roundStart(D,S,ev,H){if(!S.cal)return;const res=H.rollRedDef();S.cal.res=res;S.cal.rd=S.round;S.cal.used={};S.cal.herd=null;
 const card=CARDS[S.cal.key],eff=card[res];ev.push({t:'calamity',round:S.round,card:card.name,res,eff});
 const tab=['blank','surge','block'].map(k=>(k===res?'▶ ':'   ')+ES[k]+': '+card[k]).join('\n');
 H.push(S,{k:'choice',p:S.blue,eff:'calAck',opts:['ok'],data:{eff,res,txt:card.name+' — Ronda '+S.round+'\nDado rojo: '+ES[res]+'\n\n'+tab+'\n\n'+eff+': '+TXT[eff],optl:{ok:'OK'}}})}
const H={
 calBuckleMove:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;ev.push({t:'cmdfx',card:'Buckle Up',unit:pd.uid,txt:'el rival mueve la unidad (velocidad 1)'});X.moveFree(D,S,pd.uid,ans,1,ev)},
 calHerdPick:(D,S,X,pd,ans,ev)=>{const k=ans.choice;if(k==='none'||k===undefined){herdNext(S,CardFx.push);return}const i=+k;const t=S.cal.toks[i];if(!t||(S.cal.herd&&S.cal.herd[i])){herdNext(S,CardFx.push);return}S.cal.herd=S.cal.herd||{};S.cal.herd[i]=1;
  CardFx.push(S,{k:'place',p:pd.p,eff:'calHerdPlace',r:0,c:{},data:{idx:i,ox:t.x,oy:t.y,txt:'Grazing Herd: coloca la ficha Advantage '+(i+1)+' a Range 1 de su posición actual'}})},
 calHerdPlace:(D,S,X,pd,ans,ev)=>{const t=S.cal.toks[pd.data.idx];t.x=ans.x;t.y=ans.y;ev.push({t:'cmdfx',card:'Grazing Herd',txt:'recoloca la ficha Advantage '+(pd.data.idx+1)});herdNext(S,CardFx.push)},
 calReady:(D,S,X,pd,ans,ev)=>{const k=ans.choice;if(!k||k==='none')return;const u=S.units[pd.data.uid];if(u&&u.upx&&u.upx[k]==='x'){delete u.upx[k];ev.push({t:'cmdfx',card:'Storm Shelter',unit:pd.data.uid,txt:'endereza «'+k+'»'})}},
 calAck:(D,S,X,pd,ans,ev)=>{const eff=pd.data.eff,rnd=X.rnd;const alive=p=>Object.keys(S.units).filter(id=>S.units[id].owner===p&&!S.units[id].defeated&&S.units[id].deployed);
  if(eff==='Flying Debris'){for(const p of [S.blue,1-S.blue])for(const id of alive(p)){const d=redDie(rnd);if(d==='surge'){CardFx.addSupp(D,S,id,1,ev);ev.push({t:'cmdfx',card:'Flying Debris',unit:id,txt:'dado rojo: Surge → 1 Supresión'})}
    if(!nearTok(D,S,id,1)){CardFx.addSupp(D,S,id,1,ev);ev.push({t:'cmdfx',card:'Flying Debris',unit:id,txt:'no está a Range 1 de una ficha Advantage → 1 Supresión'})}}}
  else if(eff==='Apex Predator'){for(const p of [S.blue,1-S.blue])for(const id of alive(p)){if(!nearTok(D,S,id,1))continue;CardFx.addSupp(D,S,id,1,ev);let w=0;for(let i=0;i<3;i++)if(redDie(rnd)!=='surge')w++;
    ev.push({t:'cmdfx',card:'Apex Predator',unit:id,txt:'1 Supresión y '+w+' Herida(s) (3 dados rojos: Block/Blank hieren)'});if(w>0)Attack.woundUnit(D,S.units[id],w,ev,id,null,'cal')}}}};
if(CardFx&&CardFx.effects)Object.assign(CardFx.effects,H);
const isTrooperT=(D,u)=>/Trooper/.test((D.units[u.def].type||''));
const isGroundV=(D,u)=>/Ground Vehicle/.test((D.units[u.def].type||''));
// palabras clave dinámicas (Jump 2 / Low Profile): se recalculan tras cada acción
function refresh(D,S){if(!S.cal)return;const A=active(S);for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed){if(u.calKw)delete u.calKw;continue}
 let k=[];if(A==='Transit System'&&nearTok(D,S,id,1))k=['Jump 2'];else if(A==='Grazing Herd'&&isTrooperT(D,u)&&nearTok(D,S,id,1))k=['Low Profile'];
 if(k.length)u.calKw=k;else if(u.calKw)delete u.calKw}}
// al empezar un Movimiento
function moveStart(D,S,u,uid,utype){const A=active(S);if(!A)return null;const r={A,startNearLeader:nearTok(D,S,uid,1,true),startNear:nearTok(D,S,uid,1)};
 if(A==='Incoming Stampede'&&r.startNearLeader&&(isTrooperT(D,u)||isGroundV(D,u))){r.dec=1}
 if(A==='Transit System'&&r.startNear)r.set=3;
 if(A==='Glassed Surface'&&!r.startNearLeader)r.glass=true;
 return r}
// tras resolver el Movimiento
function moveEnd(D,S,uid,st,ev,push,roll){const u=S.units[uid];
 if(st.A==='Buckle Up'){if(!S.cal.used[uid]&&!nearTok(D,S,uid,1,true)){const d=roll();ev.push({t:'cmdfx',card:'Buckle Up',unit:uid,txt:'dado rojo de defensa: '+ES[d]});
  if(d==='block'){S.cal.used[uid]=1;push(S,{k:'place',p:1-u.owner,eff:'calBuckleMove',uid,r:0,optional:true,c:{},data:{speed:1,txt:'Buckle Up: puedes hacer un Movimiento de velocidad 1 con '+D.units[u.def].name+' (unidad rival)'}})}}}
 if(st.A==='Incoming Stampede'&&st.dec&&isTrooperT(D,u)){u.tokens.dodge=(u.tokens.dodge||0)+1;ev.push({t:'cmdfx',card:'Incoming Stampede',unit:uid,txt:'Trooper: gana 1 Dodge tras el movimiento'})}}
// Reduced Visibility: atacante que no está a Range 2 de una ficha no puede declarar defensor más allá de Range 2 de su líder
function attackBlocked(D,S,atk,gapLeader){return is(S,'Reduced Visibility')&&!nearTok(D,S,atk,2)&&gapLeader>2*SEG+1e-3}
// In the Clouds: +1 cobertura si el líder defensor no está a R1; +1 más si el líder atacante no está a R1
function coverBonus(D,S,atk,def){if(!is(S,'In the Clouds'))return 0;return (nearTok(D,S,def,1,true)?0:1)+(nearTok(D,S,atk,1,true)?0:1)}
// Grazing Herd: al final de la Fase Final, empezando por Azul, cada jugador recoloca 1 ficha a Range 1 de su posición (cada ficha una vez por Ronda)
function herdAsk(S,p,push){const opts=S.cal.toks.map((t,i)=>i);const optl=Object.fromEntries(opts.map(i=>[i,'Ficha '+(i+1)+' ('+Math.round(S.cal.toks[i].x)+'",'+Math.round(S.cal.toks[i].y)+'")']));optl.none='No mover ninguna';
 push(S,{k:'choice',p,eff:'calHerdPick',opts:opts.map(String).concat(['none']),data:{txt:'Grazing Herd: elige una ficha Advantage para colocarla a Range 1 de su posición actual (cada ficha solo una vez por Ronda)',optl}})}
function herdNext(S,push){const q=S.cal.herdQ;if(q&&q.length)herdAsk(S,q.shift(),push)}
function endRound(D,S,ev,push){if(!is(S,'Grazing Herd'))return;S.cal.herd={};S.cal.herdQ=[1-S.blue];herdAsk(S,S.blue,push)}
function glassPrompt(D,S,uid){const u=S.units[uid];return !!u&&u.deployed&&is(S,'Glassed Surface')&&!nearTok(D,S,uid,1,true)}
const API={glassPrompt,endRound,attackBlocked,coverBonus,refresh,moveStart,moveEnd,orderOk,actStart,actEnd,roundStart,CARDS,TXT,ORDER,init,active,nearTok,placeErr,leaderShape,SEG};
if(typeof module!=='undefined')module.exports=API;else root.Calamity=API;
})(typeof window!=='undefined'?window:globalThis);
