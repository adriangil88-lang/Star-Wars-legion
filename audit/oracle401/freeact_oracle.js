// ORÁCULO 401: toda acción Aim/Dodge/Standby (básica o gratuita de carta: Guidance, This Is the Way) tiene los MISMOS efectos:
//  Aim: Offensive Stance (+2 en vez de 1); Dodge: Defensive Stance (+2); Standby: solo Trooper / Ground Vehicle / Hover, y Ready X (FAQ: «makes a Standby action, it gains X Aim»).
//  (A) estático: ningún `tokens.standby=1` / `tokens.aim++` en rutas de acción fuera de aimFx/dodgeFx/standbyFx salvo la lista KNOWN (ganancias de ficha que no son acción);
//  (B) dinámico: guidAct y twAct ejecutados con unidades con Stance/Ready/Hover y comparados con el resultado esperado del texto de las cartas.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
// (A) rutas de acción: líneas con eff de acción gratuita (guidAct/twAct) y la acción básica no pueden incrementar fichas a mano
for(const f of ['cardfx.js','state.js']){const L=fs.readFileSync(R0+'js/'+f,'utf8').split('\n');L.forEach((line,i)=>{
 if(/^ (guidAct|twAct):/.test(line)||/else if\(a\.t==='(aim|dodge|standby)'\)/.test(line)){chk('A '+f+':'+(i+1)+' acción Aim/Dodge/Standby incrementa fichas a mano',!/tokens\.(aim|dodge)\+\+|tokens\.standby=1/.test(line))}})}
const up=n=>D.upgrades.findIndex(u=>u.name===n);const OS=up('Offensive Stance'),DS=up('Defensive Stance');
const mk=(fac,uid)=>E.newGame(D,[{faction:fac,units:[{id:uid}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],21,{mission:true,secondary:true});
const run=(route,S,id,c)=>{const ev=[];const pd={data:{uid:id,act:c},p:S.units[id].owner,opts:[c]};
 if(route==='guidAct')CF.effects.guidAct(D,S,{},pd,{choice:c},ev);else CF.effects.twAct(D,S,{},pd,{uids:[id],choice:c},ev);return ev};
const cases=[
 {nm:'Death Troopers (Ready 1)',fac:'Empire',uid:99,tests:[['aim',[],u=>u.tokens.aim===1],['aim',[OS],u=>u.tokens.aim===2],['dodge',[],u=>u.tokens.dodge===1],['dodge',[DS],u=>u.tokens.dodge===2],['standby',[],u=>u.tokens.standby===1&&u.tokens.aim===1]]},
 {nm:'A-A5 Speeder (Hover: Ground)',fac:'Rebel',uid:15,tests:[['standby',[],u=>u.tokens.standby===1]]}];
for(const cs of cases)for(const route of ['guidAct','twAct'])for(const [c,ups,exp] of cs.tests){if(ups.some(x=>x<0)){unv.push('mejora no encontrada');continue}
 let S;try{S=mk(cs.fac,cs.uid)}catch(e){unv.push('newGame '+cs.nm+': '+e.message.slice(0,40));continue}
 const id=S.players[0].units[0],U=S.units[id];U.deployed=true;U.upgrades=ups.slice();U.upx={};U.tokens.aim=0;U.tokens.dodge=0;U.tokens.standby=0;S.pend=[];
 try{run(route,S,id,c)}catch(e){chk('B '+route+' '+cs.nm+' '+c+' lanza '+e.message.slice(0,50),false);continue}
 chk('B '+route+' '+cs.nm+' '+c+(ups.length?' con '+D.upgrades[ups[0]].name:'')+' (aim='+U.tokens.aim+' dodge='+U.tokens.dodge+' standby='+U.tokens.standby+')',exp(U))}
console.log('ORÁCULO 401 (acciones gratuitas Aim/Dodge/Standby = acción básica) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+2)+' (la acción básica de state.js comparte aimFx/dodgeFx/standbyFx pero no se ejecuta aquí; Standby restringido en unidades no Trooper/Ground/Hover sin ejemplo; '+unv.join(';')+')');
