// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// «Add N X miniature(s)»: nº de minis, Noncombatant («Noncombatant.») y Sidearm («Sidearm: Melee, Ranged.») de las miniaturas añadidas.
const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const legal=(i,ui)=>!(Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]}).errors||[]).some(e=>/no permitida|retirada/.test(e));
const mk=(id,ups)=>{const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:ups}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});return S.units[S.players[0].units[0]]};
D.upgrades.forEach((up,ui)=>{if(!up||up.retired)return;const t=String(up.txt||'');const m=/(?:^|\.\s+)Add (\d+|a|an) ([^.]*?) miniatures?\./.exec(t);if(!m)return;const n=m[1]==='a'||m[1]==='an'?1:+m[1];
 const id=D.units.findIndex((u,i)=>legal(i,ui));if(id<0){tick('skip');return}
 const U0=mk(id,[]),U1=mk(id,[ui]);tick('add');
 const live=U=>U.minis.length;
 const base0=D.units[id].nmini?live(U0):U0.minis.filter(x=>x.x===null&&x.up===undefined).length&&0;const addedN=U1.minis.filter(x=>x.up===ui).length;
 chk('«'+up.name+'» en '+D.units[id].name+': minis añadidas '+addedN+' (esperado '+n+')',addedN===n);
 const nc=/(^|\.\s+)Noncombatant\./.test(t);const added=U1.minis.filter(x=>x.up===ui);
 chk('«'+up.name+'»: Noncombatant '+(nc?'sí':'no'),added.every(x=>!!x.nc===nc));
 const sd=/Sidearm: ([A-Za-z, ]+)\./.exec(t);
 chk('«'+up.name+'»: Sidearm '+(sd?sd[1]:'ninguno'),sd?added.every(x=>String(x.sidearm||'')===sd[1].toLowerCase()):added.every(x=>!x.sidearm))});
chk('cobertura',(cnt.add||0)>40);
console.log('ORÁCULO 811 (miniaturas añadidas por mejoras):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
