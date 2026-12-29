// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Ranuras concedidas por mejoras («This unit gains 1 X upgrade slot/icon»): con la mejora equipada, la unidad admite UNA mejora más de ese tipo y no dos.
const A=require(J+'army.js');
const parse=t=>{const out=[];for(const m of String(t||'').matchAll(/[Tt]his unit[^.]*?\bgains?\b([^.]*?upgrade (?:icon|slot)s?)/g)){const s=m[1];for(const g of s.matchAll(/(?:1|a|an) ((?:Heavy Weapon|Squad Leader|[A-Z][a-z]+))(?= upgrade| and (?:1|a|an) )/g))out.push(g[1])}return out};
let CUR='';const slotErr=r=>(r.errors||r.errs||[]).filter(e=>/ranuras/i.test(e)&&e.includes('ranuras '+CUR+' '));
let tested=0;
D.upgrades.forEach((up,ui)=>{if(!up||up.retired)return;const T=parse(up.txt);if(!T.length||/If this unit is a Corps unit/.test(up.txt))return;
 // unidades candidatas: la primera donde la mejora sea legal
 for(const ty of T){const base_=(uidx)=>(D.units[uidx].upgrades||{})[ty]||0;
  const units=D.units.map((u,i)=>i).filter(i=>{const r=A.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});return !(r.errors||r.errs||[]).some(e=>/no permitida|retirada/.test(e))});
  if(!units.length){continue}
  const uid=units[0];const cards=D.upgrades.map((x,i)=>i).filter(i=>{const x=D.upgrades[i];if(!x||x.retired||x.type!==ty||i===ui||/upgrade (icon|slot)/.test(x.txt||''))return false;const r=A.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:uid,upgrades:[ui,i]}]});return !(r.errors||r.errs||[]).some(e=>/no permitida|retirada/.test(e))});
  const b=base_(uid)+T.filter(x=>x===ty).length-(up.type===ty?1:0);const need=b;
  if(need<1||cards.length<need+1)continue;const mk=n=>A.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:uid,upgrades:[ui,...cards.slice(0,n)]}]});
  CUR=ty;tick('t');tested++;
  chk('«'+up.name+'» concede '+ty+': '+(need)+' mejoras '+ty+' caben en '+D.units[uid].name+' (base '+base_(uid)+')',slotErr(mk(need)).length===0)||0;if(slotErr(mk(need)).length)console.log('   ERR',JSON.stringify(slotErr(mk(need))),'cartas',cards.slice(0,need).map(i=>D.upgrades[i].name+'['+D.upgrades[i].type+']'),D.units[uid].upgrades);
  chk('«'+up.name+'» concede '+ty+': '+(need+1)+' mejoras NO caben en '+D.units[uid].name,slotErr(mk(need+1)).length>0)}});
chk('cobertura mejoras probadas',(cnt.t||0)>10);
console.log('ORÁCULO 805 (ranuras concedidas por mejoras):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
