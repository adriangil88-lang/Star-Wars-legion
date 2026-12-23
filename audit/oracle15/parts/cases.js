const BL=n=>Array(n).fill('blank');
const good=f=>f==='hit'||f==='crit';
// ===== R1 Aim / Precise X / Observation: rerolls de dados de ataque =====
// Aim: por ficha gastada se relanzan hasta 2 dados a la vez (+X con Precise X); Observation del defensor: 1 dado por ficha; los relanzados salen del guion (siempre impacto)
for(const pat of [['blank','blank','blank','hit'],['surge','blank','crit','blank','blank'],['hit','hit','hit'],['blank','blank','blank','blank','blank','blank']])for(const aim of [0,1,2,3])for(const sp of [0,1,2,3])for(const P of [0,1,2])for(const ob of [0,1,3]){
 if(sp>aim||(sp===0&&P))continue;if(sp>0&&aim===0)continue;
 const r=rng({atk:pat.concat(Array(12).fill('hit')),spend:sp,aim,aover:P?{kw:['Precise '+P]}:undefined,w:{dice:{red:pat.length},kw:[]},pre:ob?(T,X,EN)=>{T.units[EN].tokens.observation=ob}:undefined});if(!r||!r.sum){V('REROLL','sin resultado');continue}
 const bad=pat.filter(f=>!good(f)).length;const rr=sp*(2+P)+ob;const want=pat.filter(good).length+Math.min(rr,bad);
 chk('REROLL',wd(r)===want,'dados '+pat.join(',')+' Aim gastadas '+sp+' Precise '+P+' Observation '+ob+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== R2 fichas de Surge: el atacante convierte 1 surge en impacto por ficha (sin gráfico del carné => Blank); el defensor 1 surge en bloqueo por ficha =====
for(const n of [1,3,5])for(const t of [0,1,2,3,6])for(const chart of [undefined,'hit','crit']){
 const r=rng({atk:Array(n).fill('surge'),aover:chart?{atk_surge:chart}:undefined,w:{dice:{red:n},kw:[]},pre:(T,X)=>{T.units[X].tokens.surge=t}});if(!r||!r.sum){V('SURGETK','sin resultado');continue}
 const want=chart?n:Math.min(t,n);chk('SURGETK',wd(r)===want,'ataque: '+n+' surge, gráfico '+(chart||'-')+', '+t+' ficha(s) Surge: esperado '+want+' Heridas, motor '+wd(r));
 if(!chart)chk('SURGETK',r.sum.hits===want&&r.sum.crits===0,'las fichas de Surge convierten en impacto (no crítico): motor '+r.sum.hits+'/'+r.sum.crits)}
for(const n of [1,3,5])for(const t of [0,1,2,6])for(const ch of [undefined,'block']){
 const r=rng({atk:Array(n).fill('hit'),def:Array(n).fill('surge').concat(BL(8)),dover:ch?{surge_def:ch}:undefined,w:{dice:{red:n},kw:[]},pre:(T,X,EN)=>{T.units[EN].tokens.surge=t}});if(!r||!r.sum){V('SURGETK','sin resultado def');continue}
 const want=ch?0:n-Math.min(t,n);chk('SURGETK',wd(r)===want,'defensa: '+n+' surge, gráfico '+(ch||'-')+', '+t+' ficha(s) Surge: esperado '+want+' Heridas, motor '+wd(r))}
// ===== R3 Armor X e Impact X: Impact convierte hasta X impactos en críticos (atacante, antes); Armor cancela hasta X impactos (defensor), nunca críticos =====
for(const A of [0,1,2,5])for(const Imp of [0,1,2])for(const atk of [['hit','hit','hit','hit'],['crit','crit','hit'],['crit','hit','hit']]){
 const r=rng({atk,dkw:A?['Armor '+A]:[],dtype:'Ground Vehicle',w:{dice:{red:atk.length},kw:Imp?['Impact '+Imp]:[]},def:BL(10)});if(!r||!r.sum){V('ARMOR','sin resultado');continue}
 let h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;if(A&&Imp){const k=Math.min(Imp,h);h-=k;c+=k}const cn=Math.min(A,h);h-=cn;
 chk('ARMOR',wd(r)===h+c&&r.sum.crits===c,'Armor '+A+' Impact '+Imp+' dados '+atk.join(',')+': esperado '+h+' impactos y '+c+' críticos, motor '+r.sum.hits+'/'+r.sum.crits)}
// ===== R4 Anti-Materiel X / Anti-Personnel X: mejora X dados contra Vehículo / Trooper; Cumbersome: baja cada dado si la unidad se movió =====
const rs=cols=>cols.reduce((t,c)=>t+({white:1,black:2,red:3})[c],0);const base=d=>rs([].concat(...Object.keys(d).map(c=>Array(d[c]).fill(c))));
for(const dice of [{white:3},{black:2,white:1},{red:2},{white:1,black:1,red:1}])for(const X of [1,2])for(const [kw,tp,hit] of [['Anti-Materiel','Ground Vehicle',true],['Anti-Materiel','Trooper',false],['Anti-Personnel','Trooper',true],['Anti-Personnel','Ground Vehicle',false]]){
 const r=rng({atk:BL(10),dtype:tp,w:{dice,kw:[kw+' '+X]}});const cols=r&&r.roll[0]&&r.roll[0].col;if(!cols){V('ANTIMAT','sin tirada');continue}
 const nonRed=(dice.white||0)+(dice.black||0);const want=base(dice)+(hit?Math.min(X,nonRed):0);chk('ANTIMAT',rs(cols)===want,kw+' '+X+' dados '+JSON.stringify(dice)+' contra '+tp+': esperado '+want+', motor '+rs(cols))}
for(const dice of [{white:3},{black:2},{red:2},{red:1,black:1,white:1}])for(const mv of [false,true]){
 const r=rng({atk:BL(10),w:{dice,kw:['Cumbersome']},pre:(T,X)=>{T.cur=T.cur||{};if(mv)T.cur.moved=true}});const cols=r&&r.roll[0]&&r.roll[0].col;if(!cols){V('CUMBER','sin tirada');continue}
 const n=Object.values(dice).reduce((a,b)=>a+b,0);const RK={white:1,black:2,red:3};const down=cols0=>cols0.map(c=>c==='red'?'black':c==='black'?'white':'white');
 const bs=[].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c)));const want=rs(mv?down(bs):bs);chk('CUMBER',rs(cols)===want,'Cumbersome '+JSON.stringify(dice)+(mv?' tras mover':' sin mover')+': esperado '+want+', motor '+rs(cols))}
// ===== R5 Unconcerned e Immune: Melee =====
for(const un of [false,true]){const r=rng({atk:Array(4).fill('hit'),def:['block','block','block','surge','blank','blank','blank'],dkw:['Cover 2'].concat(un?['Unconcerned']:[]),w:{dice:{red:4},kw:[]}});if(!r||!r.sum){V('UNCONC','sin resultado');continue}
 const cv=r.ev.find(e=>e.t==='cover');chk('UNCONC',un?(!cv||cv.cover==='none'):(cv&&cv.cover==='heavy'),'Unconcerned='+un+': cobertura motor '+(cv&&cv.cover))}
{const r=melS({atk:Array(3).fill('hit'),dkw:['Immune: Melee'],w:{dice:{red:3},kw:[]}});chk('IMMMEL',!r||r.err||!r.sum,'Immune: Melee: no puede ser objetivo de ataques cuerpo a cuerpo (motor: '+(r&&r.sum?wd(r)+' Heridas':'rechaza')+')')}
{const r=rng({atk:Array(3).fill('hit'),dkw:['Immune: Melee'],dx:2*R_SMALL,choices:[{mini:0,weapon:1}],w:{dice:{red:3},kw:[]}});chk('IMMMEL',r&&r.sum&&wd(r)===3&&r.sum.ranged===true,'Immune: Melee: se pueden usar armas a distancia aunque haya contacto (motor: '+(r&&(r.err||(r.sum&&wd(r))))+')')}
{const r=rng({atk:Array(3).fill('hit'),dkw:[],dx:2*R_SMALL,choices:[{mini:0,weapon:1}],w:{dice:{red:3},kw:[]}});chk('IMMMEL',!r||r.err||!r.sum,'sin Immune: Melee no se puede disparar en contacto (Melee)')}
