// ORÁCULO 413: eventos que devuelve Attack.resolve y que el motor consume SOLO en el ataque básico. FAQ Scatter: «cuando una unidad ataca a un Trooper de peana pequeña con una reserva con Scatter, tras el ataque puede colocar sus miniaturas no líder en Cohesión» (cualquier ataque) (fallo #82).
//  (A) estático: el bloque del ataque básico de state.js (líneas del bucle de reservas) solo consume los eventos 'defeated'/'suppress' (Advanced Rules, gestionados también en cada sitio de ataque gratuito); el resto de eventos del ataque
//      ('scatterOk', 'newLeader'…) se consumen únicamente en las funciones compartidas de CardFx (scatterAsk/meleeAfter), a las que llaman el ataque básico y killHooks; todo sitio de killHooks conserva el procesado de S.adv (onSuppressed/onDefeated);
//  (B) dinámico: killHooks con un evento 'scatterOk' abre la decisión «scatter» para el dueño del atacante (tr = unidad defendida); sin el evento no hay decisión.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const rd=f=>fs.readFileSync(R0+'js/'+f,'utf8');const st=rd('state.js'),cf=rd('cardfx.js'),cc=rd('cardcmd.js');
{const i=st.indexOf('for(let k=0;k<pools.length;k++){const pl=pools[k];');const j=st.indexOf('fin del bucle de pools',i);const blk=st.slice(i,j);const ev=[...new Set([...blk.matchAll(/e\.t===?'(\w+)'/g)].map(m=>m[1]))];
 chk('A el bucle de reservas del ataque básico consume solo defeated/suppress inline (consume: '+ev.join(',')+')',ev.every(x=>x==='defeated'||x==='suppress'||x==='newLeader'&&false)||ev.every(x=>['defeated','suppress'].includes(x)));
 chk('A el ataque básico usa CardFx.scatterAsk',/CardFx\.scatterAsk\(/.test(blk))}
chk('A killHooks llama a scatterAsk',/function killHooks[\s\S]{0,1200}scatterAsk\(/.test(cf));
for(const [f,s] of [['cardfx.js',cf],['cardcmd.js',cc]]){const re=/killHooks\(D,S,[\w.]+,r,ev,X\)/g;let m;while((m=re.exec(s))){if(s.slice(m.index-9,m.index)==='function ')continue;const ln=s.slice(0,m.index).split('\n').length;chk('A '+f+':'+ln+' sitio de ataque gratuito sin procesar S.adv (onSuppressed/onDefeated)',/onSuppressed/.test(s.slice(m.index,m.index+420)))}}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img),EMP=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&u.img);
const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB}],hand:[]},{faction:'Empire',units:[{id:EMP}],hand:[]}],3,{mission:true});
const [a]=S.players[0].units,[b]=S.players[1].units;S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));S.pend=S.pend||[];S.pend.length=0;
const X={rnd:()=>0.5,meleeAdvance(){}};
CF.killHooks(D,S,a,{events:[{t:'atkSum',atk:a,def:b,ranged:true},{t:'scatterOk',unit:b}]},[],X);const q=S.pend.find(x=>x.eff==='scatter');
chk('B ataque gratuito con Scatter: se abre la decisión «scatter»',!!q);chk('B la decisión es del dueño del atacante y apunta al defensor',!!q&&q.p===S.units[a].owner&&q.data.tr===b&&q.data.uid===a);
S.pend.length=0;CF.killHooks(D,S,a,{events:[{t:'atkSum',atk:a,def:b,ranged:true}]},[],X);chk('B sin evento scatterOk no hay decisión',!S.pend.some(x=>x.eff==='scatter'));
console.log('ORÁCULO 413 (eventos de ataque consumidos solo en el ataque básico: Scatter) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (no se ejecuta un ataque gratuito real con un arma Scatter y la colocación posterior; los ataques de unidades-ficha y overrun siguen sin los hooks de killHooks)');
