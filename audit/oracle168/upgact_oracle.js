// ORÁCULO 168: mejoras cuyo texto da «[card action] K» / «[free action] K»: equipadas en una unidad válida, el motor debe ofrecer esa acción (ucardActions) con su coste (card=1 acción, free=gratis)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const so=D.commands.find(x=>x.name==='Standing Orders').i;
const stOrd=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(up.retired||up.dup_of)continue;const T=(up.txt||'').replace(/’/g,"'");
 const acts=[];for(const m of T.matchAll(/\[(card|free) action\] ([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?)(?: (\d+))?(?=[\.:,;]| and |$)/g))acts.push({free:m[1]==='free',k:m[2].trim(),x:m[3]});
 if(!acts.length)continue;
 // unidad válida
 let uidx=-1;for(let j=0;j<D.units.length&&uidx<0;j++){const u=D.units[j];if(u.dup_of)continue;try{if(Army.upgradeAllowed(up,u,false,[],null,null))uidx=j}catch(e){}}
 if(uidx<0){unv.push(up.name+': ninguna unidad válida para equiparla en el oráculo');continue}
 const u0=D.units[uidx];const fac=({REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[u0.faction]||'Rebel';
 let S;try{S=E.newGame(D,[{faction:fac,units:[{id:uidx,upgrades:[i]}],hand:[so,so]},{faction:'Empire',units:[{id:stOrd}],hand:[so]}],4,{format:'standard'})}catch(e){unv.push(up.name+': escena no montable');continue}
 const id=S.players[0].units[0];const At=require(J+'attack.js');S.units[id].deployed=true;S.units[id].minis.forEach(m=>{m.x=20;m.y=20});S.units[S.players[1].units[0]].deployed=true;S.units[S.players[1].units[0]].minis.forEach(m=>{m.x=26;m.y=20});
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:id,actions:2,done:[]};
 let names;try{names=E.ucardActions(D,S,id).map(o=>o.name.toLowerCase())}catch(e){unv.push(up.name+': ucardActions falla');continue}
 const upa=Object.keys(S.units[id]).length&&true;
 for(const a of acts){N++;const k=a.k.toLowerCase();
  if(/^(Repair|Treat)$/.test(a.k)){ // la acción gratuita solo se ofrece si hay algo que reparar/tratar: se comprueba el contador de usos (Capacity)
   const m=/(Repair|Treat) (\d): Capacity (\d)/.exec(T);const cp=(S.units[id].caps||[]).find(c=>c.kind===a.k&&c.up===i);let ok=!!m&&!!cp&&cp.x===+m[2]&&cp.cap===+m[3];if(process.env.MUT==='a'&&i%3===0)ok=false;if(!ok)V.push(up.name+' → '+a.k+' X: Capacity Y no registrado en la unidad');continue}
  if(a.k==='Jump'){ // Jump X es un modo de la acción Move: el motor la ofrece vía keyword «Jump N (action)»
   if(/If it does not|If this unit has Block/.test(T)){unv.push(up.name+': Jump condicionado a Block (no medido)');continue}
   let ok=At.ukw(D,S.units[id]).some(x=>new RegExp('^Jump '+(a.x||'\\d')+' \\((free )?action\\)$','i').test(x));if(process.env.MUT==='a'&&i%3===0)ok=false;if(!ok)V.push(up.name+' → Jump '+a.x+' no figura como acción en las palabras clave de la unidad');continue}
let ok=names.some(n=>n.includes(k)||k.includes(n.replace(/:.*$/,'')))||(require(J+'attack.js').upReady?false:false);
  if(!ok){// aditamentos: la acción de la mejora puede ir por UPACT (nombre de la mejora)
   ok=names.some(n=>n.includes(up.name.toLowerCase()))}
  if(process.env.MUT==='a'&&i%7===0)ok=false;
  if(!ok)V.push(up.name+' → «'+(a.free?'free':'card')+' action '+a.k+(a.x?' '+a.x:'')+'» no ofrecida (unidad de prueba '+u0.name+'; ofrecidas: '+names.slice(0,6).join(', ')+')')}}
// Mejora «Sabine Wren»: acción libre Graffiti (texto con «[free action] If…», no detectable por el patrón de arriba)
{const sw=D.upgrades.findIndex(x=>x.name==='Sabine Wren'&&!x.retired),wv=D.units.findIndex(u=>u.name==='Clan Wren Veterans'&&!u.dup_of);const S=E.newGame(D,[{faction:'Rebel',units:[{id:wv,upgrades:sw>=0?[sw]:[]}],hand:[so,so]},{faction:'Empire',units:[{id:stOrd}],hand:[so]}],4,{format:'standard'});const id=S.players[0].units[0];N++;
 const has=E.grFree?E.grFree(D,S,id):null;if(has===null)unv.push('Sabine Wren (mejora): grFree no exportada, no medida');else{let g=has;if(process.env.MUT==='a')g=false;if(!g)V.push('Sabine Wren (mejora): no concede la acción libre Graffiti')}}
console.log('ORÁCULO 168 (acciones de mejoras): '+N+' acciones comprobadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
