// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Cobertura de datos: cada keyword distinto de data.json (nombre base sin números ni sufijos) debe aparecer como texto en js/*.js (soporte en el motor/IA/UI).
const fs=require('fs');const src=fs.readdirSync(J).filter(f=>/\.js$/.test(f)&&!/test/.test(f)).map(f=>fs.readFileSync(J+f,'utf8')).join('\n').toLowerCase();
const base=k=>k.replace(/\s*\((free )?(card )?action\)/i,'').replace(/:.*$/,'').replace(/\s+\d+$/,'').replace(/\s+X$/,'').trim();
const set=new Map();D.units.forEach((u,i)=>{for(const k of u.kw||[]){const b=base(String(k));if(!set.has(b))set.set(b,[i,k])}});
const missing=[];for(const [b,[i,k]] of set){tick('kw');const bl=b.toLowerCase();const ok=src.includes(bl)||(/'/.test(bl)&&src.includes(bl.replace(/'/g,'.')));if(!ok)missing.push(b+' (ej. '+D.units[i].name+': '+k+')');chk('keyword «'+b+'» (ej. '+D.units[i].name+') con soporte en js/',ok)}

// Acciones de carta CONCEDIDAS POR MEJORAS («This unit gains [card action] X»): la unidad equipada debe tener la acción.
const F=n=>n[0]+n.slice(1).toLowerCase();
const UPS=[[2,'Jedi Knight','Guidance'],[60,u=>u.type.trim()==='Droid Trooper'&&u.faction==='SEPARATIST','Observe'],[185,'Super Tactical Command Droid','Strategize'],[265,'Jedi Knight General','Bolster'],[315,'Rebel Officer','Quick Thinking'],[321,u=>u.type.trim()==='Trooper'&&u.faction==='REBEL'&&u.rank==='Corps','Take Cover'],[369,u=>u.type.trim()==='Trooper'&&u.faction==='REBEL'&&u.rank==='Corps','Spotter']];
for(const [ui,sel,nm] of UPS){const id=D.units.findIndex(typeof sel==='string'?(u=>u.name===sel):sel);if(id<0){chk('unidad para mejora '+ui,false);continue}const fac=D.units[id].faction;
 const ally=D.units.findIndex(u=>u.faction===fac&&u.type.trim()==='Trooper'&&u.rank==='Corps'),eq=fac==='EMPIRE'?47:60;
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]},{id:ally,upgrades:[]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:eq,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=1;S.adv=[null,null];
 const [uid,al]=S.players[0].units;const en=S.players[1].units[0];for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0})}
 const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.4;m.y=y});pl(uid,10,18);pl(al,15,18);pl(en,10,10);
 const U=S.units[uid];S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name:nm});tick('upg');
 chk('mejora '+ui+' '+D.upgrades[ui].name+' concede «'+nm+'» a '+D.units[id].name+' ('+(r.error||'ok')+')',!r.error||!/no tiene esa acci/.test(r.error))}
chk('cobertura mejoras',(cnt.upg||0)>=7);
chk('cobertura kw distintos',(cnt.kw||0)>100);
console.log('ORÁCULO 804 (cobertura keywords):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v))
