// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Armas de mejoras (D.upgrades[].weapons): el motor las expone en u.xw con nombre, alcance, dados y keywords exactos.
const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const legal=(i,ui)=>!(Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]}).errors||[]).some(e=>/no permitida|retirada/.test(e));
const mk=(id,ui)=>{const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});return S.units[S.players[0].units[0]]};
const dice=s=>{const d={};for(const p of s.split(',')){const m=/^(red|black|white)(\d)$/.exec(p.trim());if(!m)return null;d[m[1]]=(d[m[1]]||0)+ +m[2]}return d};
let unk=0;
D.upgrades.forEach((up,ui)=>{if(!up||up.retired||!(up.weapons||[]).length)return;
 const id=D.units.findIndex((u,i)=>legal(i,ui));if(id<0){tick('skip');return}const U=mk(id,ui);const xw=(U.xw||[]).filter(x=>x.up===ui);tick('up');
 const exp=up.weapons.filter(w=>!/legacy/i.test(w[0])&&dice(w[2]));const bad=up.weapons.filter(w=>!/legacy/i.test(w[0])&&!dice(w[2]));unk+=bad.length;
 chk('«'+up.name+'» en '+D.units[id].name+': nº de armas '+xw.length+' (esperado '+exp.length+')',xw.length===exp.length);
 exp.forEach((w,i)=>{const x=xw[i];if(!x){return}chk('«'+up.name+'» arma «'+w[0]+'»: nombre/rango/dados/keywords',x.n===w[0]&&String(x.rng)===String(w[1])&&JSON.stringify(x.dice)===JSON.stringify(dice(w[2]))&&JSON.stringify(x.kw)===JSON.stringify((w[3]||'').split(/,\s*/).filter(Boolean)))})});
chk('armas con dados no interpretables (documentadas): '+unk,unk<=12);chk('cobertura',(cnt.up||0)>150);
console.log('ORÁCULO 813 (armas de mejoras):',nchk,'comprobaciones',JSON.stringify(cnt),'dados no interpretables',unk);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
