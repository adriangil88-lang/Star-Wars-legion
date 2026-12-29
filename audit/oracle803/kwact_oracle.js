// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Cobertura de datos: toda unidad cuyo keyword es una acción de carta «(action)/(free action)» debe tener esa acción disponible (ucard), con candidatos cuando los hay.
const NAMES=['Spotter','Take Cover','Master Storyteller','Bolster','Calculate Odds','Observe','Quick Thinking','Guidance','Strategize','Pulling the Strings','Distract'];
const F=n=>n[0]+n.slice(1).toLowerCase();const find=(fac,f)=>D.units.findIndex(u=>u.faction===fac&&f(u));
const list=[];D.units.forEach((u,i)=>{for(const k of u.kw||[]){const nm=NAMES.find(n=>k.startsWith(n));if(nm&&/\((free )?(card )?action\)|^Guidance|^Pulling|^Distract/i.test(k))list.push([i,nm,k])}});
chk('hay unidades con acciones de carta',list.length>30);
for(const [id,nm,k] of list){const fac=D.units[id].faction;const tr=find(fac,u=>u.type.trim()==='Trooper'&&u.rank==='Corps'&&u.faction===fac);
 const ally=[tr,find(fac,u=>/Trooper/.test(u.type)&&u.rank==='Special Forces'),find(fac,u=>/Vehicle/.test(u.type)),find(fac,u=>u.aff==='Bright Tree')].filter(x=>x>=0&&x!==id);
 const eq=fac==='EMPIRE'?47:60;const ef=fac==='EMPIRE'?'Rebel':'Empire';
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[]},...[...new Set(ally)].map(i=>({id:i,upgrades:[]}))],hand:[]},{faction:ef,units:[{id:eq,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=1;S.adv=[null,null];
 const [uid,...al]=S.players[0].units;const en=S.players[1].units[0];for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0})}
 const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.4;m.y=y});pl(uid,10,18);al.forEach((q,i)=>pl(q,10+5+i*0,18+3*(i+1)*(i%2?-1:1)));pl(en,10,18-6);
 const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name:nm});tick('kw');
 chk('unidad '+id+' '+D.units[id].name+' keyword «'+k+'» → acción '+nm+' disponible ('+(r.error||'ok')+')',!r.error||!/no tiene esa acci/.test(r.error))}
chk('cobertura kw',(cnt.kw||0)>30);
console.log('ORÁCULO 803 (acciones de carta por keyword):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(v=>console.log(v))
