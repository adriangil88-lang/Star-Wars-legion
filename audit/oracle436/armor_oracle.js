// ORÁCULO 436: ARMOR X / IMPACT X / RAM X (FAQ). Modificar dados de ataque: Impact X (si el defensor tiene Armor: hasta X impactos → críticos), Ram X (hasta X impactos → críticos si la unidad se movió en la activación),
//  después Armor X (el defensor cancela hasta X IMPACTOS —nunca críticos—; Armor sin número cancela todos los impactos). Se compara el atkSum (hits/crits finales) con el cálculo esperado a partir de la MISMA tirada
//  (mismo RNG) de la reserva sin Armor ni Impact/Ram: H0,C0 → Ram: r=min(X,H0) → H1=H0-r,C1=C0+r → Impact(solo con Armor): i=min(I,H1) → … → Armor: cut=min(A,H1) (A=0 ⇒ todos) → hits=H1-cut, crits=C1.
//  Casos: Armor 1/2/«0» con Impact 0/1/2 a distancia; Ram 1/2 en melee con S.cur.moved. Cobertura inexistente (campo abierto) y sin Aim/Dodge.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%43===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||60;let tested=0;
const run=(o,sd)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],sd*41,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=(o.melee?20.9:26)+i*.3;m.y=18;m.dead=false});
 const wk=[];if(o.impact)wk.push('Impact '+o.impact);if(o.ram)wk.push('Ram '+o.ram);if(wk.length)X.wkRound=wk;if(o.armor!==undefined)Y.kwAdd=[o.armor===0?'Armor':'Armor '+o.armor];
 if(o.ram){S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:x,actions:1,done:[],moved:true,fullMove:true}}
 const po=At.poolOptions(D,S,x,y);if(!po.ok||!!po.melee!==!!o.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*17+3),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;const sm=(r.events||[]).find(e=>e.t==='atkSum');return sm?{h:sm.hits,c:sm.crits,w:r.wounds}:null};
for(let sd=1;sd<=SEEDS;sd++){
 for(const armor of [1,2,0])for(const impact of [0,1,2]){const b=run({},sd),a=run({armor,impact},sd);if(!b||!a)continue;tested++;
  const i=Math.min(impact,b.h);const H1=b.h-i,C1=b.c+i;const cut=armor===0?H1:Math.min(armor,H1);
  chk('Armor '+(armor||'(sin X)')+' Impact '+impact+' s'+sd+': hits '+a.h+' crits '+a.c+' (esperado '+(H1-cut)+'/'+C1+' desde '+b.h+'/'+b.c+')',a.h===H1-cut&&a.c===C1)}
 for(const ram of [1,2]){const b=run({melee:true},sd),a=run({melee:true,ram},sd);if(!b||!a)continue;tested++;const r=Math.min(ram,b.h);
  chk('Ram '+ram+' melee (se movió) s'+sd+': hits '+a.h+' crits '+a.c+' (esperado '+(b.h-r)+'/'+(b.c+r)+')',a.h===b.h-r&&a.c===b.c+r);
  const ar=run({melee:true,ram,armor:1},sd);if(ar){const H1=b.h-r,C1=b.c+r;const cut=Math.min(1,H1);chk('Ram '+ram+' + Armor 1 s'+sd+': hits '+ar.h+' crits '+ar.c+' (esperado '+(H1-cut)+'/'+C1+')',ar.h===H1-cut&&ar.c===C1)}}}
chk('cobertura ('+tested+')',tested>=200);
console.log('ORÁCULO 436 (Armor / Impact / Ram) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (un solo atacante/defensor; Ram en base con muesca —Vehículo— y movimiento completo a Velocidad no probados; Impact+Weak Point y Primitive no probados)');
