// ORÁCULO 405: todas las rutas que asignan Heridas (woundUnit de attack.js, daño de combate, CardFx.wound, woundPick) aplican los mismos efectos de mejora:
//  - Focused on the Kill (IG-88): «no es derrotada cuando se le asignan Heridas iguales a su umbral» (derrota al inicio de la Fase Final);
//  - Yoda: «cuando una miniatura de esta unidad es derrotada, después de resolver el efecto, puedes enderezar esta carta».
//  (A) estático: cada `.wounds=(m.wounds||0)+take` contiene el tratamiento de Focused on the Kill y llama a yodaReady en la misma ruta;
//  (B) dinámico: CardFx.wound / woundUnit / woundPick con 50 Heridas sobre IG-88+Focused (no derrotado, Heridas = umbral) y sobre una unidad con Yoda agotada (la carta se endereza al caer una miniatura).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
for(const f of ['attack.js','cardfx.js']){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/\.wounds=\(m\.wounds\|\|0\)\+take/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const ctx=s.slice(Math.max(0,m.index-200),m.index+900);
  chk('A '+f+':'+ln+' ruta de Heridas sin tratamiento de Focused on the Kill',/Focused on the Kill/.test(ctx));
  chk('A '+f+':'+ln+' ruta de Heridas sin yodaReady',/yodaReady|upx\.Yoda/.test(s.slice(m.index,m.index+1100)))}}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),AT=require(R0+'js/attack.js');
const up=n=>D.upgrades.findIndex(u=>u.name===n);const ig=D.units.findIndex(u=>u.name==='IG-88'&&!u.retired&&u.img);
const FK=up('Focused on the Kill'),YO=up('Yoda');const clone=D.units.findIndex(u=>u.faction==='REPUBLIC'&&/Clone Trooper Infantry/.test(u.name)&&!u.retired&&u.img);
const mk=(fac,id,ups)=>E.newGame(D,[{faction:fac,units:[{id,upgrades:ups}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],5,{mission:true,secondary:true});
const routes={
 wound:(S,id,ev,n=50)=>{CF.wound(D,S,id,n,ev,null);let g=0;while(S.pend&&S.pend[0]&&S.pend[0].eff==='woundPick'&&g++<80){const pd=S.pend.shift();CF.effects.woundPick(D,S,{},pd,{choice:pd.opts[0]},ev)}},
 woundUnit:(S,id,ev,n=50)=>{AT.woundUnit(D,S.units[id],n,ev,id,null,'t')}};
if(ig<0||FK<0){unv.push('IG-88/Focused no encontrados')}else for(const [nm,fn] of Object.entries(routes)){let S;try{S=mk('Mercenary',ig,[FK])}catch(e){unv.push('newGame IG-88 '+e.message.slice(0,40));continue}
 const id=S.players[0].units[0],U=S.units[id];U.deployed=true;const ev=[];try{fn(S,id,ev)}catch(e){chk('B '+nm+' IG-88 lanza '+e.message.slice(0,50),false);continue}
 chk('B '+nm+': IG-88 con Focused on the Kill no es derrotada ni cae la miniatura (50 Heridas)',!U.defeated&&U.minis.every(m=>!m.dead));
 chk('B '+nm+': Heridas de IG-88 limitadas a su umbral',U.minis.every((m,i)=>(m.wounds||0)<=AT.wThr(D,U,i)))}
if(clone<0||YO<0){unv.push('unidad Clone/Yoda no encontrada')}else for(const [nm,fn] of Object.entries(routes)){let S;try{S=mk('Republic',clone,[YO])}catch(e){unv.push('newGame Yoda '+e.message.slice(0,40));continue}
 const id=S.players[0].units[0],U=S.units[id];U.deployed=true;U.upx={Yoda:'x'};const dead0=U.minis.filter(m=>m.dead).length;const ev=[];const nW=AT.wThr(D,U,0);try{fn(S,id,ev,nW)}catch(e){chk('B '+nm+' Yoda lanza '+e.message.slice(0,50),false);continue}
 if(U.minis.filter(m=>m.dead).length>dead0)chk('B '+nm+': Yoda se endereza al caer una miniatura',!(U.upx&&U.upx.Yoda==='x'));else unv.push(nm+': ninguna miniatura cayó con Yoda')}
console.log('ORÁCULO 405 (rutas de Heridas: Focused on the Kill y Yoda) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+1)+' (el daño de combate real (attack.js, defensor) se verifica solo por escaneo estático, no por ejecución; '+unv.join(';')+')');
