const BL=n=>Array(n).fill('blank');
const RK={white:1,black:2,red:3};const rankSum=cols=>cols.reduce((t,c)=>t+RK[c],0);
const colsOf=r=>r&&r.roll&&r.roll[0]?r.roll[0].col:null;
// ===== A1 Assault X: si el defensor está a Range 1 del líder atacante, mejora X dados del arma (blanco->negro->rojo) =====
for(const dice of [{white:3},{black:2,white:1},{red:2,black:1},{red:3},{white:1,black:1,red:1}])for(const X of [1,2,3])for(const near of [true,false])for(const kind of ['rng','mel']){
 const w={dice,kw:['Assault '+X]};const o={atk:BL(12),w,dx:near?(kind==='mel'?2*R_SMALL:6+2*R_SMALL):(kind==='mel'?2*R_SMALL:12)};const r=kind==='mel'?melS(Object.assign(o,{dx:undefined})):rng(o);
 if(kind==='mel'&&!near)continue;const cols=colsOf(r);if(!cols){V('ASSAULT','sin tirada');continue}
 const base=rankSum([].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c))));const nonRed=(dice.white||0)+(dice.black||0);const want=base+(near?Math.min(X,nonRed):0);
 chk('ASSAULT',rankSum(cols)===want&&cols.length===Object.values(dice).reduce((a,b)=>a+b,0),'Assault '+X+' dados '+JSON.stringify(dice)+' '+kind+' '+(near?'a Range 1':'lejos')+': esperado valor de dados '+want+', motor '+rankSum(cols)+' ('+cols.join(',')+')')}
// ===== A2 Sniper Team: si el pool tiene solo armas Sniper Team y no se movió, mejora todos los dados =====
for(const dice of [{white:2},{black:2},{red:2},{white:1,black:1}])for(const sn of [true,false]){
 const r=rng({atk:BL(8),w:{dice,kw:sn?['Sniper Team']:[]}});const cols=colsOf(r);if(!cols){V('SNIPER','sin tirada');continue}
 const base=rankSum([].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c))));const nonRed=(dice.white||0)+(dice.black||0);
 chk('SNIPER',rankSum(cols)===base+(sn?nonRed:0),'Sniper Team='+sn+' dados '+JSON.stringify(dice)+': esperado '+(base+(sn?nonRed:0))+', motor '+rankSum(cols))}
{const r=rng({atk:BL(8),w:{dice:{white:2},kw:['Sniper Team']},pre:(T,X)=>{T.units[X].moved=true}});/* S.cur.moved: ver abajo */}
{let ok=0;for(const mv of [false,true]){const r=rng({atk:BL(8),w:{dice:{white:2},kw:['Sniper Team']},pre2:null,pre:(T,X)=>{T.cur=T.cur||{};if(mv)T.cur.moved=true}});const cols=colsOf(r);if(!cols)continue;chk('SNIPER',rankSum(cols)===(mv?2:4),'Sniper Team '+(mv?'tras mover':'sin mover')+': esperado '+(mv?2:4)+', motor '+rankSum(cols))}}
// ===== A3 Low Profile: con Cobertura, la reserva de Cobertura tira 1 dado menos y añade 1 d automático =====
for(const lp of [false,true])for(const H of [1,2,5])for(const cvK of [1,2]){
 const r=rng({atk:Array(H).fill('hit'),def:BL(12),dkw:['Cover '+cvK].concat(lp?['Low Profile']:[]),w:{dice:{red:H},kw:[]}});if(!r||!r.sum){V('LOWPROF','sin resultado');continue}
 const want=H-(lp?1:0);chk('LOWPROF',wd(r)===want,'Low Profile='+lp+' Cover '+cvK+' con '+H+' impactos y dados en blanco: esperado '+want+' Heridas, motor '+wd(r))}
// ===== A4 Smoke: Trooper cuyo líder está a Range 1 de una ficha de Humo mejora su Cobertura en 1; si el atacante (Trooper) está a Range 1 de Humo, el defensor mejora 1; acumulativo y máx. 2; una ficha cuenta una vez =====
const smokeCase=(tag,smokes,expCover,o)=>{o=o||{};const r=rng(Object.assign({atk:Array(4).fill('hit'),def:BL(10),w:{dice:{red:4},kw:[]},pre:(T,X,EN)=>{const m=T.units[EN].minis[0],a=T.units[X].minis[0];T.smoke=smokes.map(s=>({x:(s.at==='d'?m.x:a.x)+(s.dx||0),y:(s.at==='d'?m.y:a.y)+(s.dy||0),r:0.5}))}},o));
 if(!r||!r.sum){V('SMOKE',tag+': sin resultado');return}const cv=r.ev.find(e=>e.t==='cover');chk('SMOKE',cv&&cv.cover===expCover,'Humo '+tag+': esperado cobertura '+expCover+', motor '+(cv&&cv.cover))};
smokeCase('sin fichas',[],'none');
smokeCase('1 ficha junto al defensor',[{at:'d',dx:2}],'light');
smokeCase('2 fichas junto al defensor',[{at:'d',dx:2},{at:'d',dy:3}],'heavy');
smokeCase('3 fichas (tope 2)',[{at:'d',dx:2},{at:'d',dy:3},{at:'d',dy:-3}],'heavy');
smokeCase('1 ficha junto al atacante',[{at:'a',dx:-2}],'light');
smokeCase('ficha lejos de ambos',[{at:'d',dx:30,dy:20}],'none');
smokeCase('ficha cerca de ambos (cuenta 1 vez)',[{at:'a',dx:3}],'light',{dx:3+2*R_SMALL+0.5});
smokeCase('ficha junto al defensor y otra junto al atacante',[{at:'d',dx:2},{at:'a',dx:-2}],'heavy');
// ===== A5 Jedi Hunter: contra unidades con icono de mejora Force, el atacante gana c:b (surge->crit) =====
for(const jh of [false,true])for(const force of [0,1,2])for(const sg of [1,3]){
 const r=rng({atk:Array(sg).fill('surge'),aover:{kw:jh?['Jedi Hunter']:[]},dover:{upgrades:force?{Force:force}:{}},w:{dice:{red:sg},kw:[]}});if(!r||!r.sum){V('JEDIH','sin resultado');continue}
 const want=(jh&&force>0)?sg:0;chk('JEDIH',wd(r)===want&&r.sum.crits===want,'Jedi Hunter='+jh+' defensor con Force '+force+' y '+sg+' surge: esperado '+want+' críticos, motor '+r.sum.crits)}
// Low Profile: la reserva de Cobertura tira 1 dado menos (los dados del guion se consumen en orden) y suma 1 d automático
for(const lp of [false,true])for(const cvK of [1,2])for(const H of [3,5])for(const QDx of [['blank','block','surge','block','blank','blank','blank'],['block','surge','block','surge','blank','blank','blank']]){
 const r=rng({atk:Array(H).fill('hit'),def:QDx.slice().concat(BL(10)),dkw:['Cover '+cvK].concat(lp?['Low Profile']:[]),w:{dice:{red:H},kw:[]}});if(!r||!r.sum){V('LOWPROF','sin resultado');continue}
 const nr=H-(lp?1:0);const pool=QDx.slice(0,nr);const cn=Math.min(H,pool.filter(f=>f==='block').length+(cvK===2?pool.filter(f=>f==='surge').length:0)+(lp?1:0));
 const ce=r.ev.find(e=>e.t==='coverCancel');chk('LOWPROF',ce&&ce.n===cn,'Low Profile='+lp+' Cover '+cvK+' '+H+' impactos dados '+QDx.slice(0,nr).join(',')+': esperado cancelar '+cn+', motor '+(ce&&ce.n));
 const rest=H-cn;const dd=QDx.slice(nr,nr+rest);const want=Math.max(0,rest-dd.filter(f=>f==='block').length);chk('LOWPROF',wd(r)===want,'Low Profile='+lp+' Cover '+cvK+' '+H+' impactos: esperado '+want+' Heridas, motor '+wd(r))}
