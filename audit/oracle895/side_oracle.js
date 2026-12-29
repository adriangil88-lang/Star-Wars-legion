// ORÁCULO 895: Sidearm: Melee / Sidearm: Ranged (FAQ: la miniatura añadida por la mejora no puede añadir a la reserva armas Melee/Ranged distintas de las de la carta)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>n[0]==='#'?+n.slice(1):D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const RT=nm('Rebel Troopers');
function el(unit,upn,dy){const ui=D.upgrades.findIndex(u=>u.name===upn);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(unit)].faction).toUpperCase()],units:[{id:nm(unit),upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];
 S.units[a].minis.forEach((m,i)=>{m.x=20+i*0.05;m.y=20;m.ang=Math.PI/2});S.units[b].minis.forEach((m,i)=>{m.x=20+i*0.05;m.y=20+dy;m.ang=0});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const U=S.units[a];const nu=D.units[nm(unit)].weapons.length;let po;try{po=At.poolOptions(D,S,a,b)}catch(e){return {err:String(e)}}
 if(!po.ok)return {err:po.reason||'no ok',none:true,nu,U};const bymini={};for(const x of po.eligible){const id=+String(x.mini!==undefined?x.mini:x.id).split(':').pop();bymini[id]=x.weapons}return {by:bymini,nu,U,xw:(U.xw||[]).map(w=>[w.n,w.minis])}}
const cases=[['Clone Trooper Infantry','Shaak Ti'],['B1 Battle Droids','T-Series Tactical Droid'],['Weequay Pirates','Electrostaff Pirate'],['Clone Trooper Infantry','Jedi Guardian']];
const info=cases.map(([u,up])=>{const a=el(u,up,0.9),b=el(u,up,4);return {u,up,a,b}});
for(const c of info){chk(c.u+'+'+c.up+': sanidad (contacto '+(c.a.err||Object.keys(c.a.by))+'; distancia '+(c.b.err||Object.keys(c.b.by))+')',!!(c.a.xw||c.a.none)&&!!(c.b.xw||c.b.none));tick('sane')}
const J2=(x)=>JSON.stringify(x);
const [sk,ts,pi,jg]=info;const nu=2;
chk('Shaak Ti (Sidearm: Melee, Ranged): en contacto su miniatura sólo usa su sable (arma '+nu+') y no la melee de la unidad ('+J2(sk.a.by[0])+')',J2(sk.a.by[0])===J2([nu]));tick('sk1');
chk('Shaak Ti: a distancia su miniatura no aporta ninguna arma ('+J2(sk.b.by)+')',sk.b.by[0]===undefined);tick('sk2');
chk('Shaak Ti: el resto de miniaturas usa las armas de la unidad (melee 0 / a distancia 1) ('+J2(sk.a.by[1])+' '+J2(sk.b.by[1])+')',J2(sk.a.by[1])===J2([0])&&J2(sk.b.by[1])===J2([1]));tick('sk3');
chk('T-Series (Sidearm: Ranged): en contacto su miniatura puede usar la melee de la unidad ('+J2(ts.a.by[0])+')',J2(ts.a.by[0])===J2([0]));tick('ts1');
chk('T-Series: a distancia sólo su E-5 (arma '+nu+'), no el arma a distancia de la unidad ('+J2(ts.b.by[0])+')',J2(ts.b.by[0])===J2([nu]));tick('ts2');
chk('Electrostaff Pirate (Sidearm: Melee como keyword del ARMA): en contacto la miniatura sólo usa el Electrostaff (arma '+nu+') ('+J2(pi.a.by[4])+')',J2(pi.a.by[4])===J2([nu]));tick('pi1');
chk('Electrostaff Pirate: a distancia usa el arma a distancia de la unidad (1) ('+J2(pi.b.by[4])+')',J2(pi.b.by[4])===J2([1]));tick('pi2');
chk('Electrostaff Pirate: las demás miniaturas en contacto usan la melee de la unidad ('+J2(pi.a.by[0])+')',J2(pi.a.by[0])===J2([0]));tick('pi3');
chk('Jedi Guardian (Sidearm: Ranged): en contacto puede usar la melee de la unidad y la suya ('+J2(jg.a.by[0])+')',J2(jg.a.by[0])===J2([0,nu]));tick('jg1');
chk('Jedi Guardian: a distancia su miniatura no aporta armas (no tiene arma a distancia en la carta) ('+J2(jg.b.by)+')',jg.b.by[0]===undefined);tick('jg2');
console.log('ORÁCULO 895 (Sidearm) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
