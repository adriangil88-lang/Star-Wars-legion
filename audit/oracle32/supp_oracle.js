// Oráculo 16 (palabras clave de unidad y acciones de carta): Inspire X, Incognito, Primitive, Take Cover X, Repair/Treat X: Capacity Y, Observe X, Distract; expectativas desde el glosario (p.50-70).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const AT=require(J+'/attack.js');
const UNVERIFIED=[];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47];
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const clone=o=>JSON.parse(JSON.stringify(o));
const R_SMALL=27/25.4/2;
// ====== escena: X (jugador f, activada, con sus acciones) frente a E (rival, Standby) a distancia exacta ======
function actGame(seed){const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
const BASE=[];for(const sd of [5,6,7,8]){const T=actGame(sd);if(T.phase==='activation'&&T.sub==='choose')BASE.push(T)}
if(!BASE.length){console.log('no se pudo construir la partida base');process.exit(2)}
const BASEN=D.units.length;
// Escena: unidad X (activa, orden boca arriba) de un tipo sintético T (clon de «Rebel Troopers» con type/size/kw cambiados) y rival EN
function synth(over,src){const b=D.units.find(u=>u.name===(src||'Rebel Troopers')&&!u.dup_of&&u.img);const s=JSON.parse(JSON.stringify(b));s.name='O28_'+(over.type||'x');Object.assign(s,over);D.units.push(s);return D.units.length-1}
function scene(b,def,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;
 const u=T.units[X];u.tokens.suppression=0;u.def=def;
 const nm=D.units[def].nmini;while(u.minis.length>nm)u.minis.pop();while(u.minis.length<nm)u.minis.push(Object.assign({},u.minis[0],{x:0,y:0}));
 let k=0;for(const id in T.units){const q=T.units[id];if(id===X||id===EN)continue;q.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 u.minis.forEach((m,j)=>{m.dead=false;m.x=10+j*(opt.sp||2.2);m.y=14;m.ang=opt.ang||0});
 const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=false;m.x=(opt.ex!==undefined?opt.ex:30);m.y=14+j*1.15;m.ang=0});
 if(opt.pre)opt.pre(T,X,EN);
 const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}

const Dice=require(J+'/dice.js'),ATm=require(J+'/attack.js');let QA=[],QD=[],ca=0,cd_=0;const _rd=Dice.rollDie;
Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd_<QD.length)return {color:c,face:QD[cd_++]};cd_++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const _res=ATm.resolve;ATm.resolve=function(){ca=0;cd_=0;return _res.apply(this,arguments)};
// ORÁCULO 32 — Supresión, Pánico, Rally, Valor y Comandantes (pp.23-24 del reglamento 2026 + «Assign Suppression Token to Defender»).
const cs={n:0};const ck=(id,c,m)=>{cs.n++;if(!c)V(id,m)};
const TXT=fs.readFileSync(__dirname+'/supp_rules.txt','utf8').replace(/•/g,' ').replace(/\s+/g,' ');
const must=(id,re)=>ck(id,re.test(TXT),'el texto del reglamento no contiene '+re);
must('X1',/Vehicles do not su..er Suppression/);
must('X2',/When a unit has a number of Suppression tokens equal to or greater than its .{1,3}, it is Suppressed\. If a unit has a number of Suppression tokens that is equal to or greater than double its .{1,3}, it is Panicked/);
must('X3',/If a unit begins its Make Actions step while Panicked, it cannot make any actions or free actions\. .{1,4}, if a unit did not make any actions or free actions due to Panic, at the end of the unit.s Activation, it removes Suppression tokens equal to its/);
must('X4',/rolls 1 white defense die for each Suppression token the unit has\. .{1,4} its controlling player removes 1 Suppression token for each d or ?e result rolled/);
must('X5',/if there were any a or b results in the Attack Pool during the Roll Attack Dice step of the attack sequence and the attack was a Ranged attack, if the defending unit was not defeated, it gains 1 Suppression token/);
must('X6',/it uses the highest of those .{1,3} instead of its own/);
must('X7',/These units can never gain or be assigned Suppression tokens and cannot be Suppressed or Panicked|Th?ese units can never gain or be assigned Suppression tokens and cannot be Suppressed or Panicked/);
must('X8',/If a unit makes a Move, an attack, an action, or gains 1 or more Suppression tokens, it removes any Standby tokens it has/);
const mk=(extra)=>synth(Object.assign({type:'Trooper',size:'small',nmini:1,kw:[],speed:2,courage:1,weapons:[{n:'Blade',rng:'melee',dice:{black:1}},{n:'Rifle',rng:'1-3',dice:{red:1}}]},extra||{}));
const set=(T,id,def,x,y,n)=>{const u=T.units[id];u.def=def;const nm=D.units[def].nmini;while(u.minis.length>nm)u.minis.pop();while(u.minis.length<nm)u.minis.push(Object.assign({},u.minis[0]));u.minis.forEach((m,j)=>{m.dead=false;m.x=x+j*1.2;m.y=y;m.ang=0})};
const BL=Array(12).fill('blank');
// El Rally del motor usa su propio PRNG (S.rng): se busca una semilla cuya secuencia de dados blancos produzca las caras pedidas (blanco: 1 block, 1 surge, 4 blank).
const FACE=r=>r<1/6?'block':r<2/6?'surge':'blank';
function seq(seed,n){let st=seed,o=[];for(let i=0;i<n;i++){let t=(st+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);o.push(FACE(((t^(t>>>14))>>>0)/4294967296))}return o}
const SEEDS={};function seedFor(faces){const k=faces.join(',');if(SEEDS[k]!==undefined)return SEEDS[k];for(let sd=1;sd<8e6;sd++){const q=seq(sd*7919,faces.length);if(q.every((f,i)=>f===faces[i]))return SEEDS[k]=sd*7919}throw new Error('sin semilla para '+k)}
function actScene(def,supp,rallyFaces,pre){const faces=(rallyFaces&&rallyFaces.length===supp?rallyFaces:Array(supp).fill('blank'));const s=scene(0,def,{ex:60,pre:(T,X,EN)=>{T.terrain=[];T.units[X].tokens.suppression=supp;if(supp>0)T.rng=seedFor(faces);if(pre)pre(T,X,EN)}});return s}
// ---- 1. Suppressed / Panicked: número de acciones y fichas retiradas al final ----
for(const c of [1,2,3]){for(let s=0;s<=7;s++){const sc=actScene(mk({courage:c}),s);if(!sc){V('S0','escena c'+c+' s'+s);continue}
 const panic=s>=2*c,supd=s>=c;const exp=panic?0:supd?1:2;const got=sc.T.cur?sc.T.cur.actions:null;
 ck('A1',got===exp,'Valor '+c+' con '+s+' fichas tras Rally fallido: acciones esperadas '+exp+(panic?' (Pánico)':supd?' (Suprimida)':'')+', motor '+got);
 if(panic&&sc.T.cur){const r=ap(sc.T,{t:'endActivation',p:sc.f,uid:sc.X});if(r.error)V('A2','endActivation: '+r.error);else{const T2=settle(r.state);ck('A2',T2.units[sc.X].tokens.suppression===s-c,'Pánico: al final de la activación quita fichas = Valor ('+c+'): de '+s+' quedan '+T2.units[sc.X].tokens.suppression+', esperado '+(s-c))}}
 if(!panic&&sc.T.cur){const r=ap(sc.T,{t:'endActivation',p:sc.f,uid:sc.X});if(!r.error){const T2=settle(r.state);ck('A3',T2.units[sc.X].tokens.suppression===s,'sin Pánico no se retiran fichas al terminar ('+s+' → '+T2.units[sc.X].tokens.suppression+')')}}}}
// ---- 2. Rally: 1 dado blanco por ficha; se quita 1 ficha por Block o Defense Surge ----
for(const[faces,exp,nm]of[[['block','block','block'],3,'3 blocks'],[['surge','surge','surge'],3,'3 surges'],[['blank','blank','blank'],0,'3 blancos'],[['block','surge','blank'],2,'block+surge+blank'],[['block','blank','blank'],1,'1 block']]){
 const sc=actScene(mk({courage:9}),3,faces);if(!sc){V('R0','escena rally');continue}
 ck('R1',sc.T.units[sc.X].tokens.suppression===3-exp,'Rally con '+nm+': esperadas '+(3-exp)+' fichas, motor '+sc.T.units[sc.X].tokens.suppression)}
{const sc=actScene(mk({courage:9}),0,[]);ck('R2',sc&&sc.T.units[sc.X].tokens.suppression===0,'sin fichas no hay Rally negativo');
}
// ---- 3. Asignar Supresión al defensor ----
function shot(defDef,atkFaces,defFaces,o){o=o||{};QA=atkFaces;QD=defFaces||[];const s=scene(0,mk({nmini:1,courage:2}),{ex:22,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);set(T,EN,defDef,22,14);if(o.pre)o.pre(T,X,EN)}});if(!s){QA=[];QD=[];return null}
 const r=ap(s.T,{t:'attack',p:s.f,uid:s.X,target:s.EN,choices:[{mini:0,weapon:o.weapon===undefined?1:o.weapon}]});QA=[];QD=[];if(r.error)return {error:r.error};const T2=drive(r).state;return {T:T2,EN:s.EN,u:T2.units[s.EN]}}
const rest=(T,X,EN)=>{for(const p of[0,1])for(const id of T.players[p].units)if(id!==X&&id!==EN){const q=T.units[id];q.minis.forEach((m,j)=>{m.x=60+j;m.y=3+(p?25:0)+j*0.1})}};
function drive(r){let S=r.state,g=0;while(S&&S.pend&&S.pend.length&&g++<25){const q=S.pend.find(x=>x.eff!=='standby');if(!q)break;const a=q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)};const r2=ap(S,a);if(r2.error)break;S=r2.state}return {state:S}}
const big=mk({nmini:4,courage:3,size:'small'});
let g;
g=shot(big,['hit'],['blank']);ck('P1',g&&!g.error&&g.u.tokens.suppression===1,'ataque a distancia con un Hit, el defensor no es destruido: gana 1 Supresión ('+(g&&(g.error||g.u.tokens.suppression))+')');
g=shot(big,['crit'],['blank']);ck('P2',g&&!g.error&&g.u.tokens.suppression===1,'con un Crit también: '+(g&&(g.error||g.u.tokens.suppression)));
g=shot(big,['hit'],['block']);ck('P3',g&&!g.error&&g.u.tokens.suppression===1,'aunque el Hit sea bloqueado se gana 1 Supresión: '+(g&&(g.error||g.u.tokens.suppression)));
g=shot(big,['surge'],['blank']);ck('P4',g&&!g.error&&g.u.tokens.suppression===0,'solo Surge de ataque: sin Supresión: '+(g&&(g.error||g.u.tokens.suppression)));
g=shot(big,['blank'],['blank']);ck('P5',g&&!g.error&&g.u.tokens.suppression===0,'solo Blank: sin Supresión: '+(g&&(g.error||g.u.tokens.suppression)));
{QA=['hit'];QD=['blank'];const sm=scene(0,mk({nmini:1,courage:2}),{ex:10+2*(27/25.4/2)+0.01,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);set(T,EN,big,10+2*(27/25.4/2)+0.01,14)}});if(sm){const r=ap(sm.T,{t:'attack',p:sm.f,uid:sm.X,target:sm.EN,choices:[{mini:0,weapon:0}]});QA=[];QD=[];ck('P6',!r.error&&(drive(r).state.units[sm.EN].tokens.suppression||0)===0,'un ataque de Melee no asigna Supresión: '+(r.error||''))}else{QA=[];QD=[];V('P6','escena')}}
g=shot(mk({nmini:1,courage:3}),['hit'],['blank']);ck('P7',g&&!g.error&&(g.u.defeated||g.u.minis.every(m=>m.dead)),'defensor de 1 miniatura con Hit sin bloquear es destruido (para comprobar P8)');
g=shot(synth({type:'Ground Vehicle',size:'medium',nmini:1,kw:[],speed:2,courage:null,weapons:[{n:'x',rng:'1-3',dice:{red:1}}],wounds:9,resilience:9}),['hit'],['blank']);ck('P8',g&&!g.error&&(g.u.tokens.suppression||0)===0,'los Vehículos no sufren Supresión: '+(g&&(g.error||g.u.tokens.suppression)));
g=shot(mk({nmini:4,courage:'-'}),['hit'],['blank']);ck('P9',g&&!g.error&&(g.u.tokens.suppression||0)===0,'Valor nulo: no puede ganar Supresión: '+(g&&(g.error||g.u.tokens.suppression)));
// ---- 4. Standby: se pierde al ganar Supresión ----
g=shot(big,['hit'],['blank'],{pre:(T,X,EN)=>{T.units[EN].tokens.standby=1}});ck('ST1',g&&!g.error&&(g.u.tokens.standby||0)===0,'una unidad con Standby que gana Supresión pierde el token: '+(g&&(g.error||g.u.tokens.standby)));
g=shot(big,['blank'],['blank'],{pre:(T,X,EN)=>{T.units[EN].tokens.standby=1}});ck('ST2',g&&!g.error&&g.u.tokens.standby===1,'sin ganar Supresión conserva Standby: '+(g&&(g.error||g.u.tokens.standby)));
{const s=scene(0,mk(),{ex:60,pre:(T,X)=>{T.terrain=[];T.units[X].tokens.standby=1}});if(s){const r=ap(s.T,{t:'aim',p:s.f,uid:s.X});ck('ST3',!r.error&&(r.state.units[s.X].tokens.standby||0)===0,'una unidad que hace una acción pierde su token de Standby (Aim): '+(r.error||r.state.units[s.X].tokens.standby))}}
// ---- 5. Comandantes y Pánico ----
function cmdScene(supp,courage,cmdDef,dist){return actScene(mk({courage,nmini:1}),supp,BL.slice(),(T,X)=>{const z=T.players[T.units[X].owner].units.find(id=>id!==X&&!T.units[id].defeated);set(T,z,cmdDef,10+dist,14);T.units[z].minis.forEach(m=>{m.dead=false})})}
const cdr=(c)=>mk({rank:'Commander',courage:c,nmini:1});
for(const[supp,c,cc,dist,exp,nm]of[
 [3,1,2,2,1,'Comandante Valor 2 a 2" (3 fichas, Valor 1: 3<4 no Pánico; sí Suprimida): 1 acción'],
 [3,1,'-',2,1,'Comandante con Valor nulo (-): nunca Pánico; sigue Suprimida'],
 [3,1,1,2,0,'Comandante con Valor igual: usa el suyo: Pánico'],
 [3,1,2,40,0,'Comandante lejos (40"): no ayuda: Pánico'],
 [2,1,3,2,1,'Valor 3 del Comandante: 2 fichas solo Suprimida? (2<3 → no Suprimida→ 2 acciones)'],
]){if(exp===1&&supp===2)continue;const sc=cmdScene(supp,c,cdr(cc),dist);if(!sc){V('C0','escena cmd');continue}const got=sc.T.cur?sc.T.cur.actions:null;ck('C1',got===exp,nm+': motor '+got+' esperado '+exp)}
// Comandante de Valor mayor: la Supresión 2 con Valor 3 (usa el mayor) no es ni Suprimida (2<3)
{const sc=cmdScene(2,1,cdr(3),2);ck('C2',sc&&sc.T.cur&&sc.T.cur.actions===1,'Comandante de Valor 3 cerca: con 2 fichas la unidad sigue Suprimida con su propio Valor (1) pero no entra en Pánico ('+(sc&&sc.T.cur&&sc.T.cur.actions)+')')}
D.units.length=BASEN;
UNVERIFIED.length=0;UNVERIFIED.push(
 'Distancia «within 3» para el Valor del Comandante (el símbolo de rango no aparece en el texto extraído): solo se prueban 2" (dentro) y 40" (fuera).',
 'Un Comandante de Valor nulo («-»): el texto dice que las unidades aliadas nunca entran en Pánico; no queda claro si también ignoran la condición de Suprimida: se prueba solo que no sufren Pánico.',
 'Self-Preservation (ignora el Valor de Comandantes de otra Afiliación) y Dauntless/Droid (sin pérdida de acción): oráculos 11 y 28.',
 'Supresión por efectos de cartas (Suppressive, Guardian, Cumbersome…): cubierta por los oráculos de cartas y mejoras.',
 'Reducción de la Cobertura por Supresión (Sharpshooter/Suppressive): oráculo 5.');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 32 Supresión, Pánico y Rally (pp.23-24): '+cs.n+' comprobaciones');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);const gg={};viol.forEach(v=>{const k=v.split(':')[0];(gg[k]=gg[k]||[]).push(v)});Object.keys(gg).forEach(k=>{console.log(' '+k+' ×'+gg[k].length);gg[k].slice(0,5).forEach(l=>console.log('   '+l.slice(0,250)))})}
