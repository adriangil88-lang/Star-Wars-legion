// ORÁCULO 708: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(o.akw);if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sg!==undefined)S.units[a].tokens.surge=o.sg;if(o.fat)S.units[a].tours={fatigue:o.fat};if(o.obs!==undefined)S.units[t].tokens.observation=o.obs;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t,!!o.ls);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(o.atkr||0):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const L22={fac:'Rebel',id:22};
const cases=[
 ['Sin conversión: 3 Surge -> blancos (0 impactos, 0 críticos)',W('',3),0,false,{atkr:0.8,nosd:true},x=>x.hits===0&&x.crits===0],
 ['Surge: Hit del atacante: 3 impactos',W('',3),0,false,{atkr:0.8,sa:'hit'},x=>x.hits===3&&x.crits===0],
 ['Surge: Crit del atacante: 3 críticos',W('',3),0,false,{atkr:0.8,sa:'crit'},x=>x.hits===0&&x.crits===3],
 ['Critical 2 con 4 Surge: 2 críticos, el resto blanco',W('Critical 2',4),0,false,{atkr:0.8},x=>x.crits===2&&x.hits===0],
 ['Critical 2 con 1 Surge: 1 crítico',W('Critical 2',1),0,false,{atkr:0.8},x=>x.crits===1&&x.hits===0],
 ['Critical 2 + Surge: Hit con 4 Surge: 2 críticos + 2 impactos',W('Critical 2',4),0,false,{atkr:0.8,sa:'hit'},x=>x.crits===2&&x.hits===2],
 ['2 fichas Surge, 4 Surge, respuesta 2: 2 impactos y 0 fichas',W('',4),0,false,{atkr:0.8,sg:2,ans:{surge:'2'}},x=>x.hits===2&&x.sgLeft===0],
 ['2 fichas Surge, 4 Surge, respuesta 1: 1 impacto, queda 1 ficha',W('',4),0,false,{atkr:0.8,sg:2,ans:{surge:'1'}},x=>x.hits===1&&x.sgLeft===1],
 ['2 fichas Surge, 4 Surge, respuesta 0: 0 impactos, 2 fichas',W('',4),0,false,{atkr:0.8,sg:2,ans:{surge:'0'}},x=>x.hits===0&&x.sgLeft===2],
 ['2 fichas Surge, respuesta inválida: por defecto gasta el máximo (2)',W('',4),0,false,{atkr:0.8,sg:2,ans:{surge:'zz'}},x=>x.hits===2&&x.sgLeft===0],
 ['5 fichas Surge y solo 3 Surge: máximo 3 (respuesta 7 inválida -> 3)',W('',3),0,false,{atkr:0.8,sg:5,ans:{surge:'7'}},x=>x.hits===3&&x.sgLeft===2],
 ['Surge: Hit del atacante: no gasta fichas Surge',W('',3),0,false,{atkr:0.8,sa:'hit',sg:2,ans:{surge:'2'}},x=>x.hits===3&&x.sgLeft===2],
 ['Critical 2 + 2 fichas: Critical convierte primero, fichas convierten los demás Surge',W('Critical 2',4),0,false,{atkr:0.8,sg:2,ans:{surge:'2'}},x=>x.crits===2&&x.hits===2&&x.sgLeft===0],
 ['Jedi Hunter contra defensor con Force: Surge -> Crit, sin gastar fichas',W('',3),0,false,Object.assign({atkr:0.8,akw:'Jedi Hunter',sg:2,ans:{surge:'2'}},L22),x=>x.crits===3&&x.hits===0&&x.sgLeft===2],
 ['Jedi Hunter contra defensor sin Force: no actúa (0)',W('',3),0,false,{atkr:0.8,akw:'Jedi Hunter',nosd:true},x=>x.crits===0&&x.hits===0],
 ['Battle-Fatigue 2 con 4 impactos: quita 2 (2 impactos)',W('',4),0,false,{atkr:0,fat:2,defr:0.95},x=>x.hits===2],
 ['Battle-Fatigue 5 con 3 impactos: quita 3 (0)',W('',3),0,false,{atkr:0,fat:5,defr:0.95},x=>x.hits===0],
 ['Battle-Fatigue 2 con 3 críticos: no quita críticos (3)',W('',3),0,false,{atkr:0.7,fat:2,defr:0.95},x=>x.crits===3&&x.hits===0],
 ['Battle-Fatigue 1 con Surge: Hit del atacante (3 -> 2 impactos)',W('',3),0,false,{atkr:0.8,sa:'hit',fat:1,defr:0.95},x=>x.hits===2]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===19);
console.log('ORÁCULO 708 (Conversión de Surge del atacante, Critical, fichas Surge, Jedi Hunter, Battle-Fatigue): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Boring Conversation Anyway (necesita carta de mando jugada y Han & Chewie), fichas Surge clonadas/Tactical Download, fichas bloqueadas (lockA), Surge: Hit/Crit de Platoon Commander y Sneaky Scouting.');
