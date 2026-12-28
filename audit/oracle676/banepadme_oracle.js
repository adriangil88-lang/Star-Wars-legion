// ORÁCULO 676: (a) I'm in Control (Cad Bane): «por cada Supresión quitada, otra unidad a Range 2 gana 1 Supresión; cada vez que una unidad Trooper ENEMIGA gana Supresión así, si no tiene Inmovilización, gana 1». (b) Our Fate is in Your Hands (Padmé): «las Trooper aliadas a Range 2 pueden quitar cualquier número de Supresión; por cada una quitada Padmé gana 1 Supresión; por cada Supresión ganada gana 1 Dodge, máx. 2 fichas de Dodge». Efectos directos (CardFx.effects.ctrlN/ctrlTgt/fateSupp). Esperado a mano del texto. Plantilla 675.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CX=require(J+'cardfx.js'),CC=require(J+'cardcmd.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
// (a) Bane
function bane(tid,pre){const S=E.newGame(D,[{faction:'Rebel',units:[{id:238},{id:47}],hand:[]},{faction:'Empire',units:[{id:tid}],hand:[]}],5);
 const[b,al]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2});S.units[al].minis.forEach((m,i)=>{m.x=34;m.y=30+i*1.5});S.units[t].minis.forEach((m,i)=>{m.x=38;m.y=30+i*1.5});
 if(pre)S.units[t].tokens.immobilize=pre.imm||0;CX.setD(D);const ev=[];let err=null;
 const run=id=>{try{CX.effects.ctrlTgt(D,S,{},{p:0,data:{uid:b,card:"I'm in Control"}},{uids:[id]},ev)}catch(e){err=e.message}};
 return{S,al,t,run,err:()=>err,get:id=>({sup:S.units[id].tokens.suppression||0,imm:S.units[id].tokens.immobilize||0})}}
{tick('Q');const o=bane(103);o.run(o.t);const x=o.get(o.t);chk("Bane: Trooper enemigo sin Inmovilización gana 1 Supresión y 1 Inmovilización; motor "+JSON.stringify(x),!o.err()&&x.sup===1&&x.imm===1)}
{tick('Q');const o=bane(103,{imm:1});o.run(o.t);const x=o.get(o.t);chk("Bane: Trooper enemigo con 1 Inmovilización: +1 Supresión, sigue en 1 Inmovilización; motor "+JSON.stringify(x),x.sup===1&&x.imm===1)}
{tick('Q');const o=bane(103);o.run(o.al);const x=o.get(o.al);chk("Bane: unidad ALIADA gana 1 Supresión sin Inmovilización; motor "+JSON.stringify(x),x.sup===1&&x.imm===0)}
{tick('Q');const o=bane(67);o.run(o.t);const x=o.get(o.t);chk("Bane: Vehículo enemigo no es Trooper: sin Supresión ni Inmovilización; motor "+JSON.stringify(x),x.sup===0&&x.imm===0)}
{tick('Q');const o=bane(76);o.run(o.t);const x=o.get(o.t);chk("Bane: Trooper enemigo con Coraje «-» no gana Supresión → sin Inmovilización; motor "+JSON.stringify(x),x.sup===0&&x.imm===0)}
// (b) Padmé: Republic 113 + aliados 244 y 245
function padme(sups,dodge0,ks){const S=E.newGame(D,[{faction:'Republic',units:[{id:113},{id:244},{id:245}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 const[p,a1,a2]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[a1].tokens.suppression=sups[0];S.units[a2].tokens.suppression=sups[1];S.units[p].tokens.dodge=dodge0;
 CX.setD(D);const ev=[];let err=null;[[a1,ks[0]],[a2,ks[1]]].forEach(([u,k])=>{try{CX.effects.fateSupp(D,S,{},{data:{uid:u,padme:p,card:'Our Fate is in Your Hands'}},{choice:String(k)},ev)}catch(e){err=e.message}});
 return{psup:S.units[p].tokens.suppression||0,pdod:S.units[p].tokens.dodge||0,a1:S.units[a1].tokens.suppression,a2:S.units[a2].tokens.suppression,err}}
for(const[nm,args,f] of [
 ['Padmé: aliado con 3 quita 2 → él 1, Padmé 2 Supresión y 2 Dodge',[[3,0],0,[2,0]],x=>x.a1===1&&x.psup===2&&x.pdod===2],
 ['Padmé: dos aliados quitan 2 y 1 → Padmé 3 Supresión pero Dodge máx 2',[[3,2],0,[2,1]],x=>x.a1===1&&x.a2===1&&x.psup===3&&x.pdod===2],
 ['Padmé con 1 Dodge: quita 2 → gana 2 Supresión, Dodge solo hasta 2 (+1)',[[3,0],1,[2,0]],x=>x.psup===2&&x.pdod===2],
 ['Padmé: pide quitar 3 pero el aliado solo tiene 1 → quita 1 y Padmé gana 1',[[1,0],0,[3,0]],x=>x.a1===0&&x.psup===1&&x.pdod===1]]){tick('Q');const x=padme(...args);chk(nm+'; motor '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 676 (Cad Bane y Padmé): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: ctrlN (número a quitar), candidatos a Range 2 con LOS, Padmé con noSupp, Danger Sense 2 de Padmé.');
