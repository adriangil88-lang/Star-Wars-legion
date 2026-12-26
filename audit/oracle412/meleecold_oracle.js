// ORÁCULO 412: dos reglas de «cualquier ataque» que solo cumplía el ataque básico: (1) Melé: tras un ataque cuerpo a cuerpo las miniaturas que pierden contacto avanzan (meleeContacts antes / meleeAdvance después);
//  (2) Cold Blooded (Bossk): «un ataque Ranged contra esa unidad durante esta Activación» (S.cur.rngTgt) también con ataques gratuitos de carta (fallo #81).
//  (A) estático: `rngTgt` y `meleeAdvance(` solo se manejan en CardFx.meleeAfter/rngNote y en la definición de state.js (coldTrigger lee rngTgt); los ataques gratuitos (freeRes, cardcmd withWeapon) guardan prevC y killHooks llama a meleeAfter/rngNote;
//  (B) dinámico: CardFx.killHooks con un resultado Ranged durante la activación anota el objetivo; con prevC llama a X.meleeAdvance para atacante y defensor; sin prevC no.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const rd=f=>fs.readFileSync(R0+'js/'+f,'utf8');const st=rd('state.js'),cf=rd('cardfx.js'),cc=rd('cardcmd.js');
chk('A state.js escribe rngTgt solo vía CardFx.rngNote',(st.match(/rngTgt=S\.cur\.rngTgt\|\|\[\]/g)||[]).length===0&&/CardFx\.rngNote\(/.test(st));
chk('A state.js no llama directamente a meleeAdvance tras el ataque (usa CardFx.meleeAfter)',/CardFx\.meleeAfter\(/.test(st)&&!/prevC\[a\.uid\],ev\)/.test(st));
chk('A freeRes guarda prevC (contactos de melé previos) del ataque gratuito',/function freeRes\([^\n]*meleePre\([^\n]*prevC=pc/.test(cf));
chk('A cardcmd withWeapon (arma de carta) guarda prevC',/rr\.prevC=pc/.test(cc));
chk('A killHooks llama a meleeAfter y rngNote',/function killHooks[\s\S]{0,900}rngNote\([\s\S]{0,80}meleeAfter\(/.test(cf));
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img),EMP=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&u.img);
const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB}],hand:[]},{faction:'Empire',units:[{id:EMP}],hand:[]}],3,{mission:true});
const [a]=S.players[0].units,[b]=S.players[1].units;S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));
let calls=[];const X={rnd:()=>0.5,meleeAdvance:(D_,S_,uid,prev)=>{calls.push(uid)}};
S.cur={uid:a,actions:1,done:[]};
CF.killHooks(D,S,a,{ranged:true,events:[{t:'atkSum',atk:a,def:b,ranged:true}]},[],X);chk('B ataque gratuito Ranged durante la Activación: rngTgt anota al defensor (Cold Blooded)',(S.cur.rngTgt||[]).includes(b));
S.cur.rngTgt=[];CF.killHooks(D,S,a,{ranged:false,events:[{t:'atkSum',atk:a,def:b,ranged:false}]},[],X);chk('B ataque Melee no anota rngTgt',!(S.cur.rngTgt||[]).length);
S.cur.rngTgt=[];S.cur.uid='otro';CF.killHooks(D,S,a,{ranged:true,events:[{t:'atkSum',atk:a,def:b,ranged:true}]},[],X);chk('B ataque fuera de la Activación de la unidad no anota rngTgt',!(S.cur.rngTgt||[]).length);
calls=[];CF.killHooks(D,S,a,{prevC:{[a]:[b],[b]:[a]},events:[{t:'atkSum',atk:a,def:b,ranged:false}]},[],X);chk('B ataque gratuito Melee con prevC: avanzan atacante y defensor ('+calls.join(',')+')',calls.includes(a)&&calls.includes(b));
calls=[];CF.killHooks(D,S,a,{events:[{t:'atkSum',atk:a,def:b,ranged:false}]},[],X);chk('B sin prevC (no fue Melee): no avanza nadie',calls.length===0);
console.log('ORÁCULO 412 (Melé Advance y Cold Blooded en todas las rutas de ataque) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (no se ejecuta un ataque gratuito Melee real con reposicionamiento de miniaturas; la geometría de meleeAdvance se cubre en los tests de melé del ataque básico)');
