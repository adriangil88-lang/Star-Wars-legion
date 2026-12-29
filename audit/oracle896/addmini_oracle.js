// ORÁCULO 896: «Add N … mini(ature)» de las mejoras: el motor añade exactamente N miniaturas (todas las mejoras con restricción de unidad/tipo resolubles), Leader. deja la miniatura añadida en la posición 0, Noncombatant. la marca, y las armas de la mejora quedan asignadas a la miniatura añadida
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const RT=D.units.findIndex(x=>x.name==='Rebel Troopers'&&!x.dup_of);
/* Excepciones documentadas: texto «Add 1 … mini.» (no «miniature») en cartas LEGACY: 97 y 419 RETIRADAS (el army builder las rechaza; el motor no les añade miniatura). La 280 DC-15 Phase I Trooper es ACTIVA: añade su miniatura y su arma (DC-15 1-4 red2, Critical 1), como cualquier otra mejora (arreglado en state.js). */
const KNOWN=new Set([97,419]);const seen=new Set();
D.upgrades.forEach((u,i)=>{const t=u.txt||'';const m=/\bAdd (\d+) [^.]*?\bmini(?:ature)?s?\b/i.exec(t);if(!m)return;const exp=+m[1];
 const inc=(u.restr&&u.restr.include)||{};const cand=D.units.findIndex(x=>!x.dup_of&&((inc.unit&&inc.unit.includes(x.name))||(!inc.unit&&inc.type&&inc.type.includes(x.type))));if(cand<0)return;
 const un=D.units[cand];let S;try{S=E.newGame(D,[{faction:FAC[String(un.faction).toUpperCase()],units:[{id:cand,upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],3,{})}catch(e){chk(u.name+': newGame falla '+e,false);return}
 const U=S.units[S.players[0].units[0]];const got=U.minis.length-un.nmini;tick('cards');
 if(KNOWN.has(i)){seen.add(i);chk('excepción documentada '+i+' '+u.name+': sigue sin añadir miniatura (motor '+got+')',got===0);tick('known');return}
 chk(u.name+' ('+un.name+'): «Add '+exp+'» → motor añade '+got,got===exp);tick('add');
 if(/(^|\s)Leader\./.test(t)||(u.type==='Heavy Weapon'&&(un.kw||[]).some(k=>/^Heavy Weapon Team$/i.test(k)))){chk(u.name+': Leader. → la miniatura añadida es el líder (posición 0)',U.minis[0].up===i);tick('leader')}
 if(/(^|\s)Noncombatant\./.test(t)){chk(u.name+': Noncombatant. marca la miniatura añadida',U.minis.filter(x=>x.up===i).every(x=>x.nc));tick('nc')}
 const xw=(U.xw||[]).filter(w=>w.up===i);const wReal=(u.weapons||[]).filter(w=>!/legacy/i.test(w[0]));
 if(wReal.length&&got>0){chk(u.name+': sus armas ('+wReal.length+') quedan asignadas a la miniatura añadida',xw.length===wReal.length&&xw.every(w=>w.minis&&w.minis.every(k=>U.minis[k].up===i)));tick('weap')}});
chk('las 2 excepciones se han evaluado ('+[...seen]+')',seen.size===2);tick('cov');
console.log('ORÁCULO 896 (Add N miniaturas / Leader / Noncombatant) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
