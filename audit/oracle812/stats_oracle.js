// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Mejoras que cambian Velocidad / Coraje: speedAdd y umbral de Supresión (sState) de la unidad equipada.
const Army=require(J+'army.js');const CC=require(J+'cardcmd.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const legal=(i,ui)=>!(Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]}).errors||[]).some(e=>/no permitida|retirada/.test(e));
const mk=(id,ups)=>{const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:ups}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});for(const k in S.units){S.units[k].deployed=true;S.units[k].minis.forEach((m,i)=>{m.dead=false;m.x=10+i;m.y=10})}return {S,u:S.units[S.players[0].units[0]]}};
const spd=t=>{let d=0;if(/Increase this unit's Speed by 1|increases its maximum Speed by 1/i.test(t))d++;if(/Reduce your maximum speed by 1|reduces its maximum Speed by 1|Reduce this unit's maximum Speed by 1/i.test(t))d--;return d};
const cou=t=>/Increase this unit's Courage by 1|increases its (?:Courage|\[courage icon\])(?: value)? by 1/i.test(t)?1:0;
D.upgrades.forEach((up,ui)=>{if(!up||up.retired)return;const t=String(up.txt||'');const ds=spd(t),dc=cou(t),dash=/changes its (?:Courage|\[courage icon\]) to "-"/i.test(t);if(!ds&&!dc&&!dash)return;
 const id=D.units.findIndex((u,i)=>legal(i,ui)&&(u.courage!==undefined&&u.courage!==null&&u.courage!=='-'||!dc));if(id<0){tick('skip');return}
 const A=mk(id,[]),B=mk(id,[ui]);tick('up');
 if(ds)chk('«'+up.name+'» en '+D.units[id].name+': Velocidad máx. '+(B.u.speedAdd||0)+' (esperado '+ds+')',(B.u.speedAdd||0)-(A.u.speedAdd||0)===ds);
 if(dc){const c0=D.units[id].courage;const cb=B.u.cbonus||0;chk('«'+up.name+'»: Coraje +'+cb+' (esperado 1)',cb===1);
  const thr=c0+1;B.u.tokens.suppression=thr-1;const s1=CC.sState(D,B.S,B.S.players[0].units[0]);B.u.tokens.suppression=thr;const s2=CC.sState(D,B.S,B.S.players[0].units[0]);
  chk('«'+up.name+'»: Suprimida exactamente con '+thr+' fichas (Coraje '+c0+'+1): '+s1.sup+'/'+s2.sup,!s1.sup&&s2.sup)}
 if(dash){chk('«'+up.name+'»: Coraje «-» (courDash)',!!B.u.courDash)}});
chk('cobertura',(cnt.up||0)>=15);
console.log('ORÁCULO 812 (Velocidad/Coraje por mejoras):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
