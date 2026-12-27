// ORÁCULO 453: SUPRESIÓN Y PÁNICO al inicio de la Activación (reglamento p.23-24/39): «Suprimida: Supresión ≥ Coraje → 1 acción menos (los Droid Trooper no pierden acción); Pánico: Supresión ≥ 2×Coraje → sin acciones y Pánico; Coraje «-»: nunca».
//  Se calcula desde los DATOS (courage de la carta) y la Supresión que queda tras el Rally (evento rally.removed): esp. actions = 0 (pánico) / 1 (suprimida, no Droid) / 2; panicked solo con 2×Coraje; coraje no numérico nunca suprimida.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const _seen={};const U0=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of&&/^(REBEL|EMPIRE)$/i.test(u.faction)&&!_seen[u.name]&&(_seen[u.name]=1)&&!(u.kw||[]).some(k=>/^(Danger Sense|Inconspicuous|Indomitable|Fearless|Enrage)/.test(k))).slice(0,45);
const mk=(idx,fac,sup,seed)=>{const S=E.newGame(D,[{faction:/^REBEL$/i.test(fac)?'Rebel':'Empire',units:[{id:idx}],hand:[]},{faction:/^REBEL$/i.test(fac)?'Empire':'Rebel',units:[{id:D.units.findIndex(u=>u.name===(/^REBEL$/i.test(fac)?'Stormtroopers':'Rebel Troopers')&&u.img&&!u.dup_of)}],hand:[]}],seed,{mission:true});
 const x=S.players[0].units[0],en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};place(x,10,18);place(en,40,18);S.units[x].tokens.suppression=sup;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});return R.error?null:{S:R.state,ev:R.events||[],x}};
let tested=0,sup_=0,pan_=0,nc=0;
for(const [u,idx] of U0)for(const sup of [0,1,2,3,4,5,6,8])for(let sd=1;sd<=2;sd++){const c=mk(idx,u.faction,sup,sd*29+sup);if(!c)continue;
 const rl=c.ev.find(e=>e.t==='rally');const rem=rl?rl.removed:0;const left=c.S.units[c.x].tokens.suppression;const cou=u.courage;const droid=/Droid/.test(u.type||'');
 const T=u.name+' sup'+sup+' s'+sd+' (Rally quitó '+rem+', Coraje '+cou+')';tested++;
 chk(T+': Rally no deja Supresión negativa/no sube ('+left+')',left>=0&&left<=sup);
 if(typeof cou!=='number'){nc++;chk(T+': Coraje no numérico no se suprime ni entra en pánico',c.S.cur.actions===2&&!c.S.cur.panicked);continue}
 const s2=left;const exp=s2>=2*cou?0:(s2>=cou&&!droid?1:2);
 chk(T+': acciones '+c.S.cur.actions+' (esperado '+exp+', Supresión '+s2+')',c.S.cur.actions===exp);chk(T+': pánico '+(!!c.S.cur.panicked)+' == '+(s2>=2*cou),!!c.S.cur.panicked===(s2>=2*cou));if(exp===1)sup_++;if(exp===0)pan_++}
chk('cobertura ('+tested+' casos, '+sup_+' suprimidas, '+pan_+' en pánico, '+nc+' sin Coraje)',tested>=300&&sup_>=20&&pan_>=20);
console.log('ORÁCULO 453 (Supresión y Pánico) : '+N+' comprobaciones, '+tested+' activaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (efectos del Pánico (movimiento forzado) no probados; unidades con Danger Sense/Inconspicuous/Indomitable/Fearless/Enrage excluidas; Coraje modificado por cartas/misión no probado)');
